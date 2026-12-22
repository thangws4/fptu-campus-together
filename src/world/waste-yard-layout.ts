import type { Footprint, Ring } from './campus-layout.ts'

// Metres registered to the 4608 mosaic. The two ridges pass through
// (1152,3469) and (1226,3520), at different angles to the nearby pitch.
const sheds = [
  { at: [110.15, 208.1], size: [9.4, 10.3], turn: .103, height: 4.1, rise: 1.05, roof: 0x4588a0 },
  { at: [119, 201], size: [6.15, 4.84], turn: -.138, height: 3, rise: .54, roof: 0x667578 },
] as const
const turf: Ring = [[116.25, 211.45], [115.6, 204.6], [122.2, 204.12], [130.36, 209.85]]
const fences = turf.map(([x, z], i): Footprint => {
  const [u, v] = turf[(i + 1) % turf.length]
  // Leave the opening at the east end beside the small shed.
  const length = Math.hypot(u - x, v - z), width = length - (i === 2 ? 2.2 : 0)
  return { at: [u - (u - x) * width / (2 * length), v - (v - z) * width / (2 * length)],
    size: [width, .09], turn: Math.atan2(z - v, u - x) }
})
const basin: Footprint = { at: [133.16, 209.4], size: [4.2, 4.2], turn: .7 }
const tanks = [
  { at: [133.72, 205.21], radius: 1.13, height: 3.55 },
  { at: [137.03, 207.9], radius: 1.18, height: 3.92 },
  { at: [139, 214.65], radius: .93, height: 3.28 },
  { at: [142.44, 217.74], radius: .88, height: 3.05 },
  { at: [141.33, 220.15], radius: .62, height: 2.25 },
] as const
const stacks: Footprint[] = [
  { at: [125.15, 201.55], size: [2.45, 5.1], turn: .16 },
  { at: [129.1, 201.15], size: [1.98, 5.15], turn: -.055 },
]
const slab: Ring = [[106, 202.4], [108.15, 195.9], [111.32, 195.1], [114.9, 198.9],
  [121.9, 198.85], [123.66, 204.35], [116, 206.6], [113.5, 212], [105.8, 211]]
const tracks: Ring[] = [
  [[108.4, 200.6], [105.1, 202.4], [104.37, 209], [105.51, 214.03], [103.2, 213.9],
    [102.31, 206.58], [102.96, 201.62], [108.79, 198.8]],
  [[101.1, 216.3], [103.2, 213.9], [109.4, 214.55], [114.4, 214.06], [120.3, 215.86],
    [129.6, 217.15], [137, 220.06], [139.7, 221.94], [129.2, 218.79], [119.38, 217.9], [113, 216.7], [108, 218.8]],
  [[137.28, 209.5], [140.8, 215.16], [143.2, 218.49], [141.26, 219.88],
    [137.67, 215.49], [135.08, 209.55]],
  [[121.1, 199], [125.3, 198.3], [129, 198.18], [132.37, 202], [137.92, 206.36], [137.28, 209.5],
    [131.56, 209.64], [122.1, 203.6]],
]
export const wasteYard = { sheds, turf, fences, basin, tanks, stacks, slab, tracks }
const yardBlocks: readonly Footprint[] = [...sheds, basin, ...fences, ...stacks]
export function yardBlocked(x: number, z: number, inside: (x: number, z: number, box: Footprint, pad: number) => boolean) {
  if (x < 104 || x > 145 || z < 196 || z > 222) return false
  return yardBlocks.some(box => inside(x, z, box, .38)) ||
    tanks.some(({ at: [u, v], radius }) => (x - u) ** 2 + (z - v) ** 2 < (radius + .38) ** 2)
}
