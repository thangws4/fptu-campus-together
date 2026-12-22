import type { avatarModels } from './profile'
import { Bone, Group, MathUtils, Quaternion, Vector3 } from 'three'

const { smoothstep, lerp, clamp } = MathUtils
/** Shoe outline around the ankle: offsets along the foot, and its inner and outer edge (outward positive). */
type Sole = { readonly along: readonly number[]; readonly inner: number; readonly outer: number }
// Soles span z −68…+131 mm and x ±49 mm; the heel counter follows the bent shin
// back to about −95 mm. 35 mm spacing cannot step past a 39 mm tread nosing.
const femmeSole: Sole = { along: [-.1, -.065, -.03, .005, .04, .075, .11, .14], inner: -.055, outer: .055 }
// Mint's original soles relative to the ankle at (±78, 62, 0) mm.
// Measured z −55.2…121.5, outward x −45…66.6. Include heel and toe rims.
const mascSole: Sole = { along: [-.121, -.093, -.062, -.03, .002, .034, .066, .098, .13], inner: -.053, outer: .069 }
// The robot stands with staggered boots. Include both heel and toe extremes.
// The archer has splayed toes. Samples stay closer than the Delta stair nosing.
const robotSole: Sole = { along: [-.2, -.17, -.14, -.11, -.08, -.05, -.02, .01, .04, .07, .098], inner: -.127, outer: .15 }
const robotRight = [-.082, -.051, -.02, .011, .042, .073, .104, .135, .166, .197, .232]
const skeletonSole: Sole = { along: [-.124, -.094, -.064, -.034, -.004, .026, .056, .086, .116, .146, .18], inner: -.094, outer: .155 }
const soles = { wardrobe: femmeSole, mint: mascSole, robot: robotSole, skeleton: skeletonSole }
// Placement shifts along the walk, nearest first: a foot lands on one tread, not across a nosing.
// A planted foot travels 280 mm back past the hip, which leans forward; a longer
// backward shift would reach past the leg's 250 mm horizontal limit before toe-off.
const shifts = [0, .03, -.03, .06, -.06, .09] as const
// Steeper heel-to-toe differences, or heights off a straight line by more than
// `bend`, are a step edge: keep the foot level on the higher tread.
const maxSlope = .45, bend = .006
const up = new Vector3(0, 1, 0)
const lateral = new Vector3(1, 0, 0)
const forward = new Vector3(0, 0, 1)
const settleTime = .12

/** Rendered walk-surface heights: `out[i]` lies under (`xz[2i]`, `xz[2i + 1]`). */
export type Ground = (xz: readonly number[], out: number[]) => void

function makeLeg(rig: Group, side: number) {
  const bone = (name: string) => rig.getObjectByName(name + (side < 0 ? 'L' : 'R')) as Bone
  const thigh = bone('Thigh'), shin = bone('Shin'), foot = bone('Foot')
  const thighBind = thigh.getWorldQuaternion(new Quaternion())
  const shinBind = shin.getWorldQuaternion(new Quaternion())
  return {
    side, thigh, shin, foot, upper: shin.position.length(), lower: foot.position.length(),
    thighBind, shinBind, footBind: foot.getWorldQuaternion(new Quaternion()),
    upperAxis: up.clone().applyQuaternion(thighBind), lowerAxis: up.clone().applyQuaternion(shinBind),
    hip: new Vector3(), target: new Vector3(), world: new Vector3(), anchor: new Vector3(), takeoff: new Vector3(),
    planted: false, anchorYaw: 0, yaw: 0, pitch: 0, fromYaw: 0, fromPitch: 0, delay: 0,
    // Surface under the planted sole: sampled heights, the slope they imply, and the
    // foot's current tilt towards it. `floor` is the ground under the foot; `bearing`
    // how much the hips follow it (a swinging foot only as it nears its landing).
    soles: [] as number[], slope: 0, tilt: 0, fromTilt: 0, floor: 0, bearing: 1,
    // Swing: placement shift and ankle height at the predicted landing, found once per step.
    searched: false, shift: 0, landing: 0,
    // Stance after a stop, under the hip.
    rest: new Vector3(), restSlope: 0, restSoles: [] as number[],
  }
}
type Leg = ReturnType<typeof makeLeg>

// Root positions are already collision-resolved (or interpolated on remote clients).
// Only the skeleton moves vertically. No offset is ever added to the player's path.
export class LegMotion {
  private readonly root: Bone
  private readonly hips: Bone
  private readonly legs: Leg[]
  private readonly hipHeight: number
  private readonly direction = new Vector3()
  private readonly knee = new Vector3()
  private readonly axis = new Vector3()
  private readonly rotation = new Quaternion()
  private readonly parent = new Quaternion()
  private readonly ankleOrigin = new Vector3()
  private readonly soleY: number[] = []
  private readonly travel = new Vector3()
  private readonly origin = new Vector3()
  private readonly inverse = new Quaternion()
  private readonly ankleHeight: number
  private readonly sole: Sole
  private probe: number[] = []
  private chosen: number[] = []
  private points: number[] = []
  private readonly saved: { bone: Bone; rotation: Quaternion }[]
  private readonly level: Ground = (xz, out) => out.fill(this.origin.y, 0, xz.length / 2)
  private ground = this.level
  // Idle stance is resampled only when the avatar moved or turned.
  private readonly stanceAt = [NaN, NaN, NaN, NaN]
  private stanceUneven = false
  private rootY = 0
  private lastHeight = 0
  private applied = false
  private stride = 0
  private stop = Infinity
  private phase = 0
  private start = false
  private restarting = false
  private supportSide = -1
  private elapsed = 0

  private readonly compact: boolean

  constructor(rig: Group, profile: (typeof avatarModels)[keyof typeof avatarModels]['sole']) {
    this.compact = profile !== 'wardrobe'
    this.root = rig.getObjectByName('Root') as Bone
    this.hips = rig.getObjectByName('Hips') as Bone
    this.hipHeight = this.hips.position.y
    this.legs = [-1, 1].map(side => makeLeg(rig, side))
    this.saved = this.legs.flatMap(l => [l.thigh, l.shin, l.foot].map(bone => ({ bone, rotation: new Quaternion() })))
    this.ankleHeight = this.compact ? .062 : .0696
    this.sole = soles[profile]
    const count = 2 * this.sole.along.length
    this.probe = new Array<number>(count).fill(0)
    this.chosen = new Array<number>(count).fill(0)
    this.points = new Array<number>(2 * count).fill(0)
    for (const leg of this.legs) {
      leg.soles = new Array<number>(count).fill(0)
      leg.restSoles = new Array<number>(count).fill(0)
    }
    this.reset()
  }

  // The mixer skips writes for unchanged tracks. Undo the previous solve first.
  restore() {
    if (!this.applied) return
    this.root.position.y = this.rootY
    for (const { bone, rotation } of this.saved) bone.quaternion.copy(rotation)
    this.applied = false
  }

  reset() {
    this.stride = 0
    this.stop = Infinity
    this.stanceAt[0] = NaN
    this.stanceUneven = false
  }

  advance(dx: number, dz: number, dt: number) {
    const distance = Math.hypot(dx, dz), speed = distance / dt
    this.start = !this.stride
    this.elapsed = this.start ? dt : this.elapsed + dt
    this.travel.set(dx, 0, dz).divideScalar(distance)
    // The slow transfer overlaps both supports. At higher speeds length comes
    // from flight between contacts, not a longer reach of the planted leg.
    const stride = lerp(this.compact ? .38 : .52, .82 + .185 * speed, smoothstep(speed, 1.55, 2.9))
    this.stride = this.start ? stride : MathUtils.damp(this.stride, stride, 23, dt)
    if (this.start) {
      // Start from where the feet are: mid-stop, or fitted to uneven ground while idle.
      this.restarting = this.stop < 2 * settleTime || this.stanceUneven
      const [left, right] = this.legs
      this.supportSide = this.restarting && right.world.y - right.floor < left.world.y - left.floor ? 1 : -1
      this.phase = this.supportSide > 0 ? .5 : 0
    }
    this.phase = (this.phase + distance / this.stride) % 1
    this.stop = 0
    // The authored left arm moves forward as the left foot passes backwards.
    return (this.phase + .5) % 1
  }

  /**
   * `ground` reports the rendered surface. Without it the floor is the root
   * height, as in the avatar editor. Heights only reach the skeleton.
   */
  apply(model: Group, position: Vector3, previous: Vector3, dt: number, moving: boolean, ground?: Ground) {
    const settled = !moving && this.stop >= 2 * settleTime
    this.origin.copy(position).add(model.position)
    this.inverse.copy(model.quaternion).invert()
    this.ground = ground ?? this.level
    const yaw = model.rotation.y
    // Standing still: the authored idle pose already rests on level ground.
    // Fit the feet only where the surface under either sole is uneven.
    const standing = !moving && (this.stop === Infinity || settled)
    if (!standing) { this.stanceAt[0] = NaN; this.stanceUneven = false }
    const uneven = standing && !!ground && this.stance(yaw)
    if (!moving && this.stop === Infinity && !uneven) return
    this.applied = true
    this.rootY = this.root.position.y
    for (const { bone, rotation } of this.saved) rotation.copy(bone.quaternion)
    // Idle breath translates the entire skeleton up to 15 mm. After a stop,
    // cancel this translation at the root, keeping the authored joint pose.
    const resting = this.hipHeight - this.hips.position.y + .001
    if (settled || (!moving && this.stop === Infinity)) {
      if (settled) this.root.position.y = resting
      if (!uneven) return
    } else if (moving) {
      const run = smoothstep(this.stride, .52, 1.25)
      const sprint = smoothstep(this.stride, 1.45, 2.22)
      const bounce = Math.sin(2 * Math.PI * this.phase) ** 2
      const height = -.041 + bounce * (.009 + run * .038 + sprint * .014)
      this.root.position.y = this.lastHeight = height * smoothstep(this.elapsed, 0, .042)
      for (const leg of this.legs) this.step(leg, previous, yaw, run, sprint, dt)
    } else {
      if (this.stride) {
        const [left, right] = this.legs
        const lower = left.world.y - left.floor < right.world.y - right.floor ? left : right
        // Set the lower foot down first in flight. If it already supports
        // the body, keep it planted until the other leg has caught up.
        const first = lower.world.y - lower.floor >= this.ankleHeight + .02 ? lower
          : lower === left ? right : left
        for (const leg of this.legs) {
          leg.takeoff.copy(leg.world)
          leg.fromYaw = leg.yaw
          leg.fromPitch = leg.pitch
          leg.fromTilt = leg.tilt
          leg.delay = leg === first ? 0 : settleTime
        }
        this.stride = 0
      }
      this.stop += dt
      const landing = lerp(this.lastHeight, -.041, smoothstep(this.stop, 0, .09))
      this.root.position.y = lerp(landing, resting, smoothstep(this.stop, settleTime, 2 * settleTime))
      for (const leg of this.legs) {
        const u = clamp((this.stop - leg.delay) / settleTime, 0, 1)
        const blend = smoothstep(u, .09, .91)
        // Rest under the hip as the body finishes turning, so the idle pose takes over without a jump.
        leg.restSlope = this.stand(leg, yaw, leg.restSoles, leg.rest)
        leg.tilt = lerp(leg.fromTilt, leg.restSlope, blend)
        leg.world.copy(leg.rest).lerp(leg.takeoff, 1 - blend)
        this.sample(this.probe, leg.side, leg.world.x, leg.world.z, leg.yaw, leg.pitch + leg.tilt)
        leg.floor = this.ankle(leg.side, this.probe, leg.tilt) - this.ankleHeight
        leg.bearing = 1
        leg.world.y = Math.max(leg.world.y, leg.floor + this.ankleHeight + .045 * Math.sin(Math.PI * u))
        leg.yaw = lerp(leg.fromYaw, yaw, blend)
        leg.pitch = leg.fromPitch * (1 - blend)
      }
    }
    this.fitHips()
    for (const leg of this.legs) this.solve(leg, yaw)
  }

  // During a jump or emote the authored rotations own the legs. Keep the
  // shoe envelope above the rendered surface, retaining the full jump arc.
  // The offset is visual only and is recomputed from scratch on each frame.
  clearGround(model: Group, jump: number, ground?: Ground) {
    model.updateWorldMatrix(true, true)
    this.origin.setFromMatrixPosition(model.matrixWorld)
    let lift = 0
    for (const leg of this.legs) {
      leg.foot.getWorldPosition(this.ankleOrigin)
      leg.foot.getWorldQuaternion(this.rotation).multiply(this.parent.copy(leg.footBind).invert())
      let i = 0
      for (const z of this.soleOffsets(leg.side)) for (const x of [this.sole.inner, this.sole.outer]) {
        const p = this.direction.set(x * leg.side, -this.ankleHeight, z).applyQuaternion(this.rotation).add(this.ankleOrigin)
        this.points[2*i] = p.x
        this.points[2*i+1] = p.z
        this.soleY[i++] = p.y - jump - (this.sole === skeletonSole ? .012 : .003)
      }
      if (ground) ground(this.points, this.probe)
      else this.probe.fill(this.origin.y - jump)
      for (let j = 0; j < i; j++) lift = Math.max(lift, this.probe[j] - this.soleY[j])
    }
    model.position.y += lift
  }

  // Idle stance on the rendered surface. False when both soles rest level at the root height.
  private stance(yaw: number) {
    const at = this.stanceAt, { x: ox, y: oy, z: oz } = this.origin
    if (at[0] === ox && at[1] === oy && at[2] === oz && at[3] === yaw) return this.stanceUneven
    at[0] = ox; at[1] = oy; at[2] = oz; at[3] = yaw
    let uneven = false
    for (const leg of this.legs) {
      leg.slope = leg.tilt = this.stand(leg, yaw, leg.soles, leg.world)
      const shifted = Math.abs(leg.world.x - leg.thigh.position.x * Math.cos(yaw) - ox) + Math.abs(leg.world.z + leg.thigh.position.x * Math.sin(yaw) - oz) > 1e-9
      leg.floor = leg.world.y - this.ankleHeight
      leg.bearing = 1
      leg.yaw = yaw
      leg.pitch = 0
      uneven ||= shifted || Math.abs(leg.world.y - this.origin.y - this.ankleHeight) > .0005 || Math.abs(leg.tilt) > .002
    }
    return this.stanceUneven = uneven
  }

  // Standing position under the hip, shifted onto one tread if needed. Fills
  // `soles`, sets `at` to the ankle and returns the foot's slope.
  private stand(leg: Leg, yaw: number, soles: number[], at: Vector3) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw)
    const x = leg.thigh.position.x * fz + this.origin.x, z = -leg.thigh.position.x * fx + this.origin.z
    let shift = 0
    if (this.sole === robotSole) {
      // At rest, align the staggered boots over the same tread. Searching
      // each boot independently can leave them a full riser apart.
      this.sample(soles, leg.side, x, z, yaw)
      for (let i = 2; i < soles.length; i++) {
        if (Math.abs(soles[i] - soles[i - 2]) < .07) continue
        // On the ascent move the rounded toe past the tread lip.
        shift = -.064 * leg.side + (soles[i] > soles[i - 2] ? .025 : 0)
        this.sample(soles, leg.side, x + fx * shift, z + fz * shift, yaw)
        break
      }
    } else shift = this.place(soles, leg.side, x, z, yaw, fx, fz)
    at.set(x + fx * shift, 0, z + fz * shift)
    const slope = this.slopeOf(leg.side, soles)
    if (slope) this.sample(soles, leg.side, at.x, at.z, yaw, slope)
    at.y = this.ankle(leg.side, soles, slope)
    return slope
  }

  private step(leg: Leg, previous: Vector3, yaw: number, run: number, sprint: number, dt: number) {
    const phase = (this.phase + (leg.side > 0 ? .5 : 0)) % 1
    const offset = (phase > .5 ? phase - 1 : phase) * this.stride
    const halfStance = this.compact ? .105 : .14
    const u = clamp((phase * this.stride - halfStance) / (this.stride - 2 * halfStance), 0, 1)
    const arc = Math.sin(Math.PI * u)
    const firstSwing = this.compact ? 1 : leg.side !== this.supportSide ? smoothstep(this.elapsed, 0, .085) : 1
    const lift = (.059 + .09 * run + .04 * sprint) * arc * firstSwing * (this.compact ? .66 : 1)
    const support = Math.abs(offset) <= halfStance
    const x = leg.thigh.position.x, cos = Math.cos(yaw), sin = Math.sin(yaw)
    if (this.start) {
      if (this.restarting) {
        leg.anchor.copy(leg.world)
        leg.anchorYaw = leg.yaw
      } else {
        leg.anchor.set(x * cos, 0, -x * sin).add(previous)
        leg.anchorYaw = yaw
        leg.tilt = 0
      }
      this.plant(leg)
      leg.planted = leg.side === this.supportSide
    }
    // Lock horizontal position and heading before touchdown and keep both
    // through toe-off, including the first part of the lift on a sharp turn.
    const reach = support ? -offset : -halfStance * Math.cos(Math.PI * u)
      - (.035 + .065 * run + .04 * sprint) * Math.sin(2 * Math.PI * u) * (this.compact ? .55 : 1)
    leg.world.set(x * cos, 0, -x * sin).add(this.origin).addScaledVector(this.travel, reach)
    if (!leg.planted) {
      if (!leg.searched) {
        const ahead = halfStance + (1 - u) * (this.stride - 2 * halfStance)
        leg.shift = this.place(this.chosen, leg.side, x * cos + this.origin.x + this.travel.x * ahead,
          -x * sin + this.origin.z + this.travel.z * ahead, yaw, this.travel.x, this.travel.z)
        leg.landing = this.ankle(leg.side, this.chosen, 0)
        leg.searched = true
      }
      leg.world.addScaledVector(this.travel, leg.shift * smoothstep(u, .15, .7))
    }
    if (!leg.planted && (support || (u > .75 && lift < .016))) {
      leg.anchor.copy(leg.world)
      leg.anchorYaw = yaw
      this.plant(leg)
      leg.planted = true
    }
    if (!support && u < .75) leg.planted = false
    const free = leg.planted ? 0 : u > .75 ? 1 : smoothstep(lift, .016, .058)
    leg.world.lerp(leg.anchor, 1 - free)
    leg.yaw = lerp(leg.anchorYaw, yaw, free)
    leg.pitch = (.16 + .65 * run + .24 * sprint) * arc * arc * (1 - smoothstep(u, .35, .8)) * free
    // Long toes need a shallower swing to clear the floor without raising
    // the pelvis away from the opposite foot during stance.
    if (this.sole === robotSole || this.sole === skeletonSole) leg.pitch *= .24
    if (leg.planted) {
      // Roll onto a slope over 40 ms; the ankle keeps every sampled point on the surface.
      leg.tilt = MathUtils.damp(leg.tilt, leg.slope, 25, dt)
      leg.floor = this.ankle(leg.side, leg.soles, leg.tilt) - this.ankleHeight
      leg.bearing = 1
      leg.world.y = leg.floor + this.ankleHeight + lift
      return
    }
    // Swing over the surface: clear the ground under the moving sole and blend from
    // the takeoff to the landing tread, reaching it early on a step up.
    leg.tilt = MathUtils.damp(leg.tilt, 0, 25, dt)
    this.sample(this.probe, leg.side, leg.world.x, leg.world.z, leg.yaw, leg.pitch + leg.tilt)
    const below = this.ankle(leg.side, this.probe, leg.tilt + (this.compact ? leg.pitch : 0))
    const takeoff = this.ankle(leg.side, leg.soles, 0)
    leg.floor = Math.max(below, lerp(takeoff, leg.landing, smoothstep(u, .05, .6))) - this.ankleHeight
    leg.bearing = Math.max(1 - free, smoothstep(u, .4, .95))
    leg.world.y = leg.floor + this.ankleHeight + lift
  }

  private plant(leg: Leg) {
    this.sample(leg.soles, leg.side, leg.anchor.x, leg.anchor.z, leg.anchorYaw)
    leg.slope = this.slopeOf(leg.side, leg.soles)
    if (leg.slope) this.sample(leg.soles, leg.side, leg.anchor.x, leg.anchor.z, leg.anchorYaw, leg.slope)
    leg.searched = false
  }

  // Of the placement shifts along (fx, fz), the one whose sole rests most evenly,
  // nearest first. Leaves its heights in `out`.
  private place(out: number[], side: number, x: number, z: number, yaw: number, fx: number, fz: number) {
    let best = Infinity, choice = 0
    for (const shift of shifts) {
      this.sample(this.probe, side, x + fx * shift, z + fz * shift, yaw)
      let low = Infinity, high = -Infinity
      for (let i = 0; i < out.length; i++) { low = Math.min(low, this.probe[i]); high = Math.max(high, this.probe[i]) }
      const cost = high - low + .05 * Math.abs(shift)
      if (cost < best) {
        best = cost; choice = shift
        for (let i = 0; i < out.length; i++) out[i] = this.probe[i]
      }
      if (high - low < .004) break
    }
    return choice
  }

  private soleOffsets(side: number) {
    return this.sole === robotSole && side > 0 ? robotRight : this.sole.along
  }

  // Points along both edges of the shoe, for a foot facing `yaw` and pitched by
  // `tilt` about the ankle, which moves the heel back and the toe in.
  private sample(out: number[], side: number, x: number, z: number, yaw: number, tilt = 0) {
    const { inner, outer } = this.sole, soleAlong = this.soleOffsets(side)
    const fx = Math.sin(yaw), fz = Math.cos(yaw), sx = Math.cos(yaw) * side, sz = -Math.sin(yaw) * side
    const cos = Math.cos(tilt), sin = Math.sin(tilt), points = this.points
    for (let i = 0; i < soleAlong.length; i++) {
      const along = soleAlong[i] * cos - this.ankleHeight * sin, px = x + fx * along, pz = z + fz * along
      points[4 * i] = px + sx * inner; points[4 * i + 1] = pz + sz * inner
      points[4 * i + 2] = px + sx * outer; points[4 * i + 3] = pz + sz * outer
    }
    this.ground(points, out)
  }

  // Foot pitch matching a slope; positive turns the toe down.
  private slopeOf(side: number, soles: number[]) {
    const soleAlong = this.soleOffsets(side), last = soleAlong.length - 1, heel = Math.max(soles[0], soles[1])
    const rise = (Math.max(soles[2 * last], soles[2 * last + 1]) - heel) / (soleAlong[last] - soleAlong[0])
    if (Math.abs(rise) > maxSlope) return 0
    for (let i = 1; i < last; i++) {
      if (Math.abs(Math.max(soles[2 * i], soles[2 * i + 1]) - heel - rise * (soleAlong[i] - soleAlong[0])) > bend) return 0
    }
    return -Math.atan(rise)
  }

  // Lowest ankle height that keeps every sampled point on or above the surface.
  private ankle(side: number, soles: number[], tilt: number) {
    const cos = Math.cos(tilt), sin = Math.sin(tilt), soleAlong = this.soleOffsets(side)
    let best = -Infinity
    for (let i = 0; i < soles.length; i++) best = Math.max(best, soles[i] + this.ankleHeight * cos + soleAlong[i >> 1] * sin)
    return best
  }

  // The rig is tuned for soles at the root height. Lower the hips with a foot on
  // lower ground so that leg keeps its geometry; the higher one bends more.
  private fitHips() {
    let drop = 0
    for (const leg of this.legs) drop = Math.max(drop, (this.origin.y - leg.floor) * leg.bearing)
    if (this.compact) {
      // With short shins, dropping the pelvis a whole stair folds the
      // trailing leg into the tread. Transfer support to the upper step.
      const high = Math.max(this.legs[0].floor, this.legs[1].floor)
      drop = Math.min(drop, this.origin.y - high + .06)
    }
    // A 90 mm fore/aft reach costs about 19 mm of vertical extension.
    if (this.sole === robotSole && !this.stride && this.stanceUneven) drop += .02
    this.root.position.y -= drop
  }

  private solve(leg: Leg, yaw: number) {
    const { thigh, shin, foot, hip, target, upper, lower } = leg
    hip.copy(thigh.position).applyQuaternion(this.hips.quaternion).add(this.hips.position).add(this.root.position)
    target.subVectors(leg.world, this.origin).applyQuaternion(this.inverse)
    const axis = this.axis.subVectors(target, hip)
    // A sudden reversal can leave an old anchor behind the reachable circle.
    // Release it upwards rather than translating the shin or stretching a bone.
    const length = upper + lower - .0002
    const horizontal = Math.hypot(axis.x, axis.z)
    const limit = Math.min(.25, length * .84)
    if (horizontal > limit) {
      axis.x *= limit / horizontal
      axis.z *= limit / horizontal
    }
    if (this.compact && horizontal > limit && this.ground !== this.level) {
      // Clamping a trailing foot can move its toe across a riser. Probe the
      // achievable position, not just the original swing trajectory.
      this.direction.copy(hip).add(axis).applyAxisAngle(up, yaw).add(this.origin)
      this.sample(this.probe, leg.side, this.direction.x, this.direction.z, leg.yaw, leg.pitch + leg.tilt)
      axis.y = Math.max(axis.y, this.ankle(leg.side, this.probe, leg.pitch + leg.tilt) - this.origin.y - hip.y)
    }
    axis.y = Math.max(axis.y, -Math.sqrt(length ** 2 - axis.x ** 2 - axis.z ** 2))
    const distance = axis.length()
    target.copy(hip).add(axis)
    axis.divideScalar(distance)
    const along = (upper ** 2 - lower ** 2 + distance ** 2) / (2 * distance)
    const bend = Math.sqrt(Math.max(0, upper ** 2 - along ** 2))
    this.knee.copy(forward).addScaledVector(axis, -axis.z).normalize().multiplyScalar(bend).addScaledVector(axis, along)

    // Swing each bind axis to its solved direction, preserving the rig's twist.
    this.parent.copy(this.hips.quaternion).invert()
    this.rotation.setFromUnitVectors(leg.upperAxis, this.direction.copy(this.knee).normalize()).multiply(leg.thighBind)
    thigh.quaternion.multiplyQuaternions(this.parent, this.rotation)
    this.parent.copy(this.rotation).invert()
    this.direction.subVectors(target, hip).sub(this.knee).normalize()
    this.rotation.setFromUnitVectors(leg.lowerAxis, this.direction).multiply(leg.shinBind)
    shin.quaternion.multiplyQuaternions(this.parent, this.rotation)
    foot.quaternion.copy(this.rotation).invert().multiply(this.parent.setFromAxisAngle(up, leg.yaw - yaw))
      .multiply(this.rotation.setFromAxisAngle(lateral, leg.pitch + leg.tilt)).multiply(leg.footBind)
  }
}
