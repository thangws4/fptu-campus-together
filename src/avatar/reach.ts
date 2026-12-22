import * as T from 'three'
import type { Seat } from '../interiors/types'

const elbowOpen = Math.cos(T.MathUtils.degToRad(12))
const elbowClosed = Math.cos(T.MathUtils.degToRad(145))
const easeTime = .25
export const palmHeight = .019
export const palmForward = .058

type Arm = { upper: T.Bone; lower: T.Bone; wrist: T.Bone; thigh: T.Bone; knee: T.Bone; side: -1 | 1 }

export class HandReach {
  private readonly arms: Arm[]
  private readonly shoulder = new T.Vector3()
  private readonly elbow = new T.Vector3()
  private readonly wrist = new T.Vector3()
  private readonly target = new T.Vector3()
  private readonly goal = new T.Vector3()
  private readonly direction = new T.Vector3()
  private readonly bend = new T.Vector3()
  private readonly from = new T.Vector3()
  private readonly to = new T.Vector3()
  private readonly parentRotation = new T.Quaternion()
  private readonly localTurn = new T.Quaternion()
  private readonly worldTurn = new T.Quaternion()
  private progress = 0
  private slide = 0
  private typing = false
  private lapProgress = 0

  constructor(rig: T.Group) {
    this.arms = ([-1, 1] as const).map(side => {
      const suffix = side < 0 ? 'L' : 'R'
      return { side, upper: rig.getObjectByName('UpperArm' + suffix) as T.Bone, lower: rig.getObjectByName('Forearm' + suffix) as T.Bone,
        wrist: rig.getObjectByName('Hand' + suffix) as T.Bone, thigh: rig.getObjectByName('Thigh' + suffix) as T.Bone,
        knee: rig.getObjectByName('Shin' + suffix) as T.Bone }
    })
  }

  restOnLap(model: T.Group, dt: number, active: boolean) {
    this.lapProgress = T.MathUtils.clamp(this.lapProgress + (active ? dt : -dt) / easeTime, 0, 1)
    if (!this.lapProgress || this.progress > 0) return
    const blend = T.MathUtils.smoothstep(this.lapProgress, 0, 1)
    model.updateWorldMatrix(true, true)
    for (const arm of this.arms) {
      arm.thigh.getWorldPosition(this.target)
      arm.knee.getWorldPosition(this.goal)
      model.worldToLocal(this.target.lerp(this.goal, .65))
      this.target.add(this.direction.set(arm.side * .038, .094, .052))
      model.localToWorld(this.target)
      this.solve(arm, blend)
      this.from.set(0, 1, 0).applyQuaternion(arm.wrist.getWorldQuaternion(this.worldTurn))
      this.to.set(0, -.21, 1).normalize().applyQuaternion(model.quaternion)
      this.turn(arm.wrist, blend)
    }
  }

  animate(model: T.Group, dt: number, time: number, active: boolean, pose?: Seat['pose'], reach?: Seat['reach']) {
    if (active) {
      this.typing = pose === 'laptop'
      this.goal.set(reach?.lateral ?? 0, reach?.height ?? (this.typing ? .32 : .30), reach?.forward ?? (this.typing ? .36 : .45))
    }
    this.progress = T.MathUtils.clamp(this.progress + (active ? dt : -dt) / easeTime, 0, 1)
    if (!this.progress) { this.slide = 0; return }
    const blend = T.MathUtils.smoothstep(this.progress, 0, 1)
    model.updateWorldMatrix(true, true)
    let required = 0
    if (active) for (const arm of this.arms) {
      arm.upper.getWorldPosition(this.shoulder)
      arm.lower.getWorldPosition(this.elbow)
      arm.wrist.getWorldPosition(this.wrist)
      const a = this.shoulder.distanceTo(this.elbow), b = this.elbow.distanceTo(this.wrist)
      model.worldToLocal(this.shoulder)
      const dx = (this.goal.x + arm.side * .075 - this.shoulder.x) * model.scale.x
      const dy = this.goal.y + palmHeight + (this.typing ? .009 : 0) - this.shoulder.y
      const available = Math.sqrt(Math.max(0, a*a + b*b + 2*a*b*elbowOpen - dx*dx - dy*dy))
      required = Math.max(required, this.goal.z - palmForward - this.shoulder.z - available)
    }
    this.slide = T.MathUtils.damp(this.slide, Math.min(.129, required) * blend, 23, dt)
    // Move just the figure toward the front of the cushion; the shared seat anchor and worktop stay fixed.
    model.position.add(this.direction.set(0, 0, this.slide).applyQuaternion(model.quaternion))
    model.updateWorldMatrix(true, true)
    for (const arm of this.arms) {
      const tap = this.typing ? .009 * (.5 + .5 * Math.sin(time * 31 + arm.side * 2)) : 0
      this.target.set(this.goal.x + arm.side * .075, this.goal.y + palmHeight + tap, this.goal.z - palmForward - this.slide)
      model.localToWorld(this.target)
      this.solve(arm, blend)
      // The wrist joint sits behind and above the target; aim the palm down
      // onto the keys instead of letting it follow the forearm's pitch.
      this.from.set(0, 1, 0).applyQuaternion(arm.wrist.getWorldQuaternion(this.worldTurn))
      this.to.set(0, -.13, 1).normalize().applyQuaternion(model.quaternion)
      this.turn(arm.wrist, blend)
    }
  }

  private solve(arm: Arm, blend: number) {
    const { upper, lower, wrist } = arm
    upper.getWorldPosition(this.shoulder); lower.getWorldPosition(this.elbow); wrist.getWorldPosition(this.wrist)
    const a = this.shoulder.distanceTo(this.elbow), b = this.elbow.distanceTo(this.wrist)
    this.direction.subVectors(this.target, this.shoulder)
    const distance = this.direction.length()
    if (distance < .001) return
    this.direction.divideScalar(distance)
    const limit = T.MathUtils.clamp(distance, Math.sqrt(a * a + b * b + 2 * a * b * elbowClosed), Math.sqrt(a * a + b * b + 2 * a * b * elbowOpen))
    const axis = (a * a - b * b + limit * limit) / (2 * limit)
    const width = Math.sqrt(Math.max(0, a * a - axis * axis))
    this.target.copy(this.shoulder).addScaledVector(this.direction, limit)
    this.from.subVectors(this.elbow, this.shoulder).normalize()
    // Keep the clip's elbow pole; don't decide a new bend direction as the hands near the keyboard.
    this.bend.copy(this.from).addScaledVector(this.direction, -this.from.dot(this.direction))
    if (this.bend.lengthSq() < .001) this.bend.set(0, -1, 0).addScaledVector(this.direction, this.direction.y)
    this.bend.normalize()
    this.to.copy(this.direction).multiplyScalar(axis).addScaledVector(this.bend, width).normalize()
    this.turn(upper, blend)
    lower.getWorldPosition(this.elbow); wrist.getWorldPosition(this.wrist)
    this.from.subVectors(this.wrist, this.elbow).normalize()
    this.to.subVectors(this.target, this.elbow).normalize()
    this.turn(lower, blend)
  }

  private turn(bone: T.Bone, blend: number) {
    bone.parent!.getWorldQuaternion(this.parentRotation)
    this.worldTurn.setFromUnitVectors(this.from, this.to)
    this.localTurn.copy(this.parentRotation).invert().multiply(this.worldTurn).multiply(this.parentRotation).multiply(bone.quaternion)
    bone.quaternion.slerp(this.localTurn, blend)
    bone.updateWorldMatrix(false, true)
  }
}
