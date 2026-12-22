import { Bone, Quaternion, SkinnedMesh, Vector3 } from 'three'
import type { Ground } from './legs'

// Track the lower outline of a held tool or trailing cloth in joint space.
// Keep its motion independent of the player's position and foot contacts.
export class PropClearance {
  private readonly bone: Bone
  private readonly probes: Vector3[]
  private readonly saved = new Vector3()
  private readonly point = new Vector3()
  private readonly rotation = new Quaternion()
  private readonly heights: number[] = []
  private readonly coords: number[] = []
  private readonly floor: number[] = []
  private applied = false

  constructor(mesh: SkinnedMesh, joint: string) {
    const { bones, boneInverses } = mesh.skeleton
    const index = bones.findIndex(b => b.name === joint)
    this.bone = bones[index]
    const { position, skinIndex, skinWeight } = mesh.geometry.attributes
    const rim = new Map<number, Vector3>()
    for (let i = 0; i < position.count; i++) {
      if (skinIndex.getX(i) !== index || skinWeight.getX(i) < .7 || position.getY(i) > .25) continue
      const p = this.point.fromBufferAttribute(position, i)
      // A coarser cell can miss a tip of the cape at the back of a tread.
      const key = Math.round(p.x * 40) * 256 + Math.round(p.z * 100)
      // Preserve the backmost point in each strip. A lower point in the
      // same cell can lie on the next stair down.
      const back = 10_000 + Math.round(p.x * 40)
      if (p.z < (rim.get(back)?.z ?? Infinity)) rim.set(back, p.clone())
      if (p.y < (rim.get(key)?.y ?? Infinity)) rim.set(key, p.clone())
    }
    this.probes = Array.from(rim.values(), p => p.applyMatrix4(boneInverses[index]))
  }

  restore() {
    if (this.applied) this.bone.position.copy(this.saved)
    this.applied = false
  }

  apply(ground: Ground | undefined, base: number) {
    this.bone.updateWorldMatrix(true, false)
    for (let i = 0; i < this.probes.length; i++) {
      const p = this.point.copy(this.probes[i]).applyMatrix4(this.bone.matrixWorld)
      this.coords[2*i] = p.x
      this.coords[2*i+1] = p.z
      this.heights[i] = p.y
    }
    if (ground) ground(this.coords, this.floor)
    let lift = 0
    for (let i = 0; i < this.probes.length; i++)
      lift = Math.max(lift, (ground ? this.floor[i] : base) + .027 - this.heights[i])
    if (lift <= 0) return
    this.saved.copy(this.bone.position)
    this.applied = true
    this.bone.parent!.getWorldQuaternion(this.rotation)
    this.bone.position.add(this.point.set(0, lift, 0).applyQuaternion(this.rotation.invert()))
  }
}
