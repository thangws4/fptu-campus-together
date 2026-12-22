import type { Point } from '../world/campus-layout'
import type { FloorLevel, RoomLayout, RoomLink, RoomRect } from './types'

export const doorRange = 3
export const seatRange = 1.25
const avatarRadius = .33
export const avatarHeight = 1.29
export const avatarEyeHeight = .928
const maxStep = .45 + 1e-8

export function distanceSq(x: number, z: number, at: Point) {
  return (x - at[0]) ** 2 + (z - at[1]) ** 2
}

export function near(x: number, z: number, at: Point, range: number) {
  return distanceSq(x, z, at) <= range * range
}

export function closestRoomLink(room: RoomLayout, x: number, z: number, target?: string) {
  let closest: RoomLink | undefined, best = Infinity
  for (const link of room.links ?? []) {
    if (target !== undefined && link.room !== target) continue
    const distance = distanceSq(x, z, link.at)
    if (distance <= link.range ** 2 && distance < best) { closest = link; best = distance }
  }
  return closest
}

function contains([x1, z1, x2, z2]: RoomRect, x: number, z: number, margin: number) {
  return x >= x1 + margin && x <= x2 - margin && z >= z1 + margin && z <= z2 - margin
}

type Flooring = Pick<RoomLayout, 'floorLevels'>
type Walkable = Pick<RoomLayout, 'walkable' | 'colliders' | 'floorLevels'>

export function levelHeight(level: FloorLevel, x: number, z: number) {
  if (!level.rise) return level.height
  const [x1, z1, x2, z2] = level.footprint, alongX = level.rise.axis === 'x'
  const t = alongX ? (x - x1) / (x2 - x1) : (z - z1) / (z2 - z1)
  return level.height + Math.max(0, Math.min(1, t)) * (level.rise.to - level.height)
}

export function floorHeight(layout: Flooring, x: number, z: number, feet?: number) {
  let top = -Infinity
  if (layout.floorLevels) for (const level of layout.floorLevels) {
    // A jump (up to 1.4 m) must not switch storeys. Only the stairs connect them.
    if (level.suspended && (feet === undefined ? level.suspended === 'lower' : feet < level.height - maxStep)) continue
    if (contains(level.footprint, x, z, 0)) top = Math.max(top, levelHeight(level, x, z))
  }
  return top === -Infinity ? 0 : top
}

export function onLevel(room: Flooring, x: number, z: number, feet: number, height?: number) {
  return height === undefined || Math.abs(floorHeight(room, x, z, feet) - height) <= maxStep
}

export function canWalkRoom(room: Walkable, x: number, z: number, floor = floorHeight(room, x, z)) {
  return room.walkable.some(rect => contains(rect, x, z, avatarRadius)) &&
    !room.colliders.some(box => box.bottom < floor + avatarHeight && box.top > floor && contains(box.footprint, x, z, -avatarRadius))
}

export function stepFloor(room: Walkable, x: number, z: number, fromFloor: number, u: number, v: number) {
  const floor = floorHeight(room, u, v, fromFloor)
  if (Math.abs(floor - fromFloor) > maxStep || !canWalkRoom(room, u, v, floor)) return
  if (room.floorLevels?.length) {
    // Check discontinuities between samples too: a narrow step must not be skipped.
    const dx = u - x, dz = v - z, epsilon = Math.min(1e-5, 1e-7 / Math.max(Math.abs(dx), Math.abs(dz)))
    for (const { footprint } of room.floorLevels) {
      const start = rayEnter(footprint, x, z, dx, dz, 0), end = rayExit(footprint, x, z, dx, dz, 0)
      if (start > end || end < 0 || start > 1) continue
      if (start > 0 && start < 1 && floorGap(room, x, z, dx, dz, start, epsilon, fromFloor) > maxStep) return
      if (end > 0 && end < 1 && floorGap(room, x, z, dx, dz, end, epsilon, fromFloor) > maxStep) return
    }
  }
  return floor
}

function floorGap(room: Flooring, x: number, z: number, dx: number, dz: number, t: number, epsilon: number, feet: number) {
  const a = Math.max(0, t - epsilon), b = Math.min(1, t + epsilon)
  return Math.abs(floorHeight(room, x + a * dx, z + a * dz, feet) - floorHeight(room, x + b * dx, z + b * dz, feet))
}

export function roomJumpLimit(room: RoomLayout, floor: number) {
  return Math.max(0, Math.min(1.4, room.size[2] - floor - avatarHeight - .02))
}

export type XYZ = { x: number; y: number; z: number }

export function clipToShell(room: RoomLayout, origin: XYZ, target: XYZ, margin: number) {
  const [width, depth, height] = room.size
  const [cx, cz] = room.center ?? [0, 0]
  let bottom = 0
  if (room.floorLevels) for (const level of room.floorLevels) bottom = Math.min(bottom, level.height, level.rise?.to ?? level.height)
  function axis(value: number, to: number, min: number, max: number) {
    return to < min ? (min - value) / (to - value) : to > max ? (max - value) / (to - value) : 1
  }
  return Math.max(0, Math.min(
    axis(origin.x, target.x, cx + margin - width / 2, cx + width / 2 - margin),
    axis(origin.y, target.y, bottom + margin, height - margin),
    axis(origin.z, target.z, cz + margin - depth / 2, cz + depth / 2 - margin),
  ))
}

function rayEnter([x1, z1, x2, z2]: RoomRect, x: number, z: number, dx: number, dz: number, p: number) {
  if (!dx && (x < x1 - p || x > x2 + p) || !dz && (z < z1 - p || z > z2 + p)) return Infinity
  const tx = dx ? ((dx > 0 ? x1 - p : x2 + p) - x) / dx : -Infinity
  const tz = dz ? ((dz > 0 ? z1 - p : z2 + p) - z) / dz : -Infinity
  return Math.max(tx, tz)
}

function rayExit([x1, z1, x2, z2]: RoomRect, x: number, z: number, dx: number, dz: number, p: number) {
  const tx = dx ? ((dx > 0 ? x2 + p : x1 - p) - x) / dx : Infinity
  const tz = dz ? ((dz > 0 ? z2 + p : z1 - p) - z) / dz : Infinity
  return Math.min(tx, tz)
}

export function clipToFloor(room: Flooring, origin: XYZ, target: XYZ, margin: number) {
  const levels = room.floorLevels
  if (!levels?.length) return 1
  const { x, y, z } = origin, dx = target.x - x, dy = target.y - y, dz = target.z - z
  let best = 1
  for (const level of levels) {
    const start = Math.max(0, rayEnter(level.footprint, x, z, dx, dz, margin))
    const end = Math.min(best, rayExit(level.footprint, x, z, dx, dz, margin))
    if (start > end) continue
    if (level.suspended && y < level.height) {
      const soffit = level.height - .22 - margin
      if (y + dy * start >= soffit) best = start
      else if (dy > 0 && y + dy * end >= soffit) best = (soffit - y) / dy
      continue
    }
    const [x1, z1, x2, z2] = level.footprint, alongX = level.rise?.axis === 'x'
    const slope = level.rise ? (level.rise.to - level.height) / (alongX ? x2 - x1 : z2 - z1) : 0
    // Expanding the footprint by the camera clearance also expands the sloping top.
    const gap0 = y - level.height - slope * (alongX ? x - x1 : z - z1) - margin * (1 + Math.abs(slope))
    const gapRate = dy - slope * (alongX ? dx : dz)
    if (gap0 + gapRate * start <= 0) best = start
    else if (gapRate < 0 && gap0 + gapRate * end <= 0) best = -gap0 / gapRate
  }
  // Below y=0 only explicit lowered footprints replace the default floor.
  if (y < margin || target.y < margin) {
    let t = y >= margin ? (margin - y) / dy : 0
    const end = target.y >= margin ? Math.min(best, (margin - y) / dy) : best
    while (t < end) {
      let covered = t
      for (const { footprint } of levels) {
        if (rayEnter(footprint, x, z, dx, dz, -margin) <= t) covered = Math.max(covered, rayExit(footprint, x, z, dx, dz, -margin))
      }
      if (covered === t) return t
      t = covered
    }
  }
  return best
}

export function clipToProps(room: Walkable, origin: XYZ, target: XYZ, margin = 0) {
  let best = 1
  for (const { footprint: [x1, z1, x2, z2], bottom, top } of room.colliders) {
    const dx = target.x - origin.x, dy = target.y - origin.y, dz = target.z - origin.z
    const ax = x1 - margin - origin.x, bx = x2 + margin - origin.x
    const ay = bottom - margin - origin.y, by = top + margin - origin.y
    const az = z1 - margin - origin.z, bz = z2 + margin - origin.z
    if (!dx && (ax > 0 || bx < 0) || !dy && (ay > 0 || by < 0) || !dz && (az > 0 || bz < 0)) continue
    const start = Math.max(dx ? Math.min(ax / dx, bx / dx) : -Infinity, dy ? Math.min(ay / dy, by / dy) : -Infinity, dz ? Math.min(az / dz, bz / dz) : -Infinity)
    const stop = Math.min(dx ? Math.max(ax / dx, bx / dx) : Infinity, dy ? Math.max(ay / dy, by / dy) : Infinity, dz ? Math.max(az / dz, bz / dz) : Infinity)
    if (start >= 0 && start <= stop && start < best) best = start
  }
  return best
}
