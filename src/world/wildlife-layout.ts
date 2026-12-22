import { canWalk, inLake, inRing, swanBank, swanFeed, swanWaterline, type Point } from './campus-layout.ts'

export const feedRange = 5.2
export const feedCooldown = 4800
export const feedDuration = 5800
export const feedFlight = 630
export const gooseFlockSizes = [7, 6] as const
export const gooseStride = .43
export const swanCount = 2
export const koiCount = 20

const water = { ...swanBank, outline: swanWaterline }
export const swanNursery: Point = [
  swanFeed[0] + (swanBank.at[0] - swanFeed[0]) * .32,
  swanFeed[1] + (swanBank.at[1] - swanFeed[1]) * .32,
]
export const inSwanWater = (x: number, z: number, clearance = 0) => inLake(x, z, water, -clearance)
export const mayBeNearSwanLake = (x: number, z: number, range: number) =>
  (x - swanBank.at[0]) ** 2 + (z - swanBank.at[1]) ** 2 < (swanBank.size[0] * .62 + range) ** 2

const segments = swanWaterline.slice(1).map(([bx, bz], i) => {
  const [ax, az] = swanWaterline[i], dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz)
  let nx = -dz / length, nz = dx / length
  if (!inRing((ax + bx) * .5 + nx * .12, (az + bz) * .5 + nz * .12, swanWaterline)) { nx = -nx; nz = -nz }
  return { ax, az, dx, dz, nx, nz, inverseLengthSq: 1 / (length * length) }
})

export type ShoreTarget = { x: number; z: number; nx: number; nz: number }
export function shoreTarget(x: number, z: number, distance = feedRange): ShoreTarget | undefined {
  if (!mayBeNearSwanLake(x, z, distance) || inSwanWater(x, z) || !canWalk(x, z)) return
  let best = distance * distance, edge: (typeof segments)[number] | undefined, sx = 0, sz = 0
  for (const segment of segments) {
    const { ax, az, dx, dz, inverseLengthSq } = segment
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) * inverseLengthSq))
    const u = ax + dx * t, v = az + dz * t, d = (x - u) ** 2 + (z - v) ** 2
    if (d < best) { best = d; edge = segment; sx = u; sz = v }
  }
  if (!edge) return
  // The person-to-shore ray bisects outside corners; use the segment normal if necessary.
  const length = Math.sqrt(best), nx = (sx - x) / length, nz = (sz - z) / length
  for (let i = 0; i < 2; i++) {
    const dx = i ? edge.nx : nx, dz = i ? edge.nz : nz
    const u = sx + dx * 2.75, v = sz + dz * 2.75
    if (inSwanWater(u, v, 1.15)) return { x: u, z: v, nx: dx, nz: dz }
  }
}

export function wildlifeHash(i: number) {
  let a = Math.imul(i ^ 0x6e53d29, 1597334677)
  a = Math.imul(a ^ a >>> 16, 0x45d9f3b)
  return ((a ^ a >>> 16) >>> 0) / 4294967296
}

export const wildlifeActivity = { walk: 0, graze: 1, flap: 2, sleep: 3, swim: 4, preen: 5, heart: 6 } as const
export type BirdActivity = typeof wildlifeActivity[keyof typeof wildlifeActivity]
export type BirdPose = [x: number, z: number, yaw: number, activity: BirdActivity, gait: number]
export type WildlifeSnapshot = { type: 'wildlife'; at: number; geese: BirdPose[]; swans: BirdPose[] }
export type WildlifeFeed = { type: 'wildlife-feed'; id: string; at: number; from: Point; y: number; to: Point }
