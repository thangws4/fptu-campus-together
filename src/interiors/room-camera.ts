import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { clipToFloor, clipToProps, clipToShell } from './physics'
import type { RoomLayout } from './types'

// A centre ray alone jumps at the silhouette of a shelf. Bound the camera
// distance by clearance along that ray, including near misses. The exact
// intersections still protect thin geometry between samples.
function clearance(room: RoomLayout, eye: Vector3, axis: Vector3, limit: number) {
  for (const {
    footprint: [x1, z1, x2, z2],
    bottom,
    top,
  } of room.colliders) {
    if (top < eye.y - 0.13 || bottom > eye.y + axis.y * limit + 0.8) continue
    const ax = x1 - eye.x,
      bx = x2 - eye.x,
      az = z1 - eye.z,
      bz = z2 - eye.z
    if (ax > limit || bx < -limit || az > limit || bz < -limit) continue
    const ay = bottom - eye.y,
      by = top - eye.y
    if (Math.max(ax, -bx, ay, -by, az, -bz) < 0.13) continue // occupied seat
    for (let t = 0.12; t < limit; t += 0.12) {
      const x = t * axis.x,
        y = t * axis.y,
        z = t * axis.z
      const gap = Math.max(ax - x, x - bx, ay - y, y - by, az - z, z - bz)
      limit = Math.min(limit, t + Math.max(0, gap - 0.14) * 2.6)
    }
  }
  return limit
}

export class RoomCamera {
  private axis = new Vector3()
  private end = new Vector3()
  private distance = 0
  private requested = 0
  private hold = 0
  private fade = 1

  update(room: RoomLayout, camera: PerspectiveCamera, eye: Vector3, yaw: number, pitch: number, zoom: number, dt: number, snap: boolean) {
    this.requested = snap ? zoom : MathUtils.damp(this.requested, zoom, 10, dt)
    zoom = this.requested
    camera.rotation.set(-pitch, yaw, 0, 'YXZ')
    const axis = this.axis.set(0, 0, 1).applyQuaternion(camera.quaternion)
    const end = this.end.copy(eye).addScaledVector(axis, zoom)
    const hard = zoom * Math.min(clipToShell(room, eye, end, 0.2), clipToFloor(room, eye, end, 0.16), clipToProps(room, eye, end, 0.13))
    let goal = clearance(room, eye, axis, hard)
    // At very shallow angles even a flat wall can change the usable distance
    // by metres per degree. Check nearby headings on either side of the ray.
    for (let i = 1; i <= 9 && i * 0.24 < goal; i++)
      for (let side = -1; side <= 1; side += 2) {
        const a = yaw + side * i * 0.05
        end
          .set(Math.sin(a) * Math.cos(pitch), axis.y, Math.cos(a) * Math.cos(pitch))
          .multiplyScalar(zoom)
          .add(eye)
        goal = Math.min(goal, zoom * Math.min(clipToShell(room, eye, end, 0.2), clipToFloor(room, eye, end, 0.16)) + i * 0.24)
      }
    if (snap) {
      this.distance = goal
      this.hold = 0
    } else if (goal < this.distance) {
      this.distance = Math.min(hard, MathUtils.damp(this.distance, goal, 70, dt))
      this.hold = 0.095
    } else if (this.hold > 0) this.hold -= dt
    else this.distance = Math.min(this.distance + 4 * dt, MathUtils.damp(this.distance, goal, 6, dt))

    camera.position.copy(eye).addScaledVector(axis, this.distance)
    const opacity = MathUtils.smoothstep(this.distance, 0.48, 1.32)
    this.fade = snap ? opacity : MathUtils.damp(this.fade, opacity, opacity < this.fade ? 24 : 9, dt)
    return this.fade
  }
}
