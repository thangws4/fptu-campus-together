import type { Location } from '../world/campus-layout.ts'
import type { Collider } from './types.ts'

export function centered(x: number, z: number, w: number, d: number, top: number, bottom = 0): Collider {
  return { footprint: [x - w / 2, z - d / 2, x + w / 2, z + d / 2], bottom, top }
}

export function infoSpot(spot: Location): Location { return spot }

export function seeded(seed: number | string, algorithm: 'lcg' | 'xorshift' = 'lcg') {
  let state = typeof seed === 'number' ? seed : 2166136261
  if (typeof seed === 'string') for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619)
  const unit = 4294967296
  // Beta/Delta's textures use this historical sequence; keep existing art stable.
  if (algorithm === 'xorshift') return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5
    return (state >>> 0) / unit
  }
  return () => ((state = Math.imul(1664525, state) + 1013904223) >>> 0) / unit
}

export function groupPart<K, V>(groups: Map<K, V[]>, kind: K, part: V) {
  const batch = groups.get(kind)
  if (batch) batch.push(part)
  else groups.set(kind, [part])
}
