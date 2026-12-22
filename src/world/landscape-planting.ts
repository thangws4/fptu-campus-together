import { buildings, fromTopview, groundHeight, inRing, lineDistanceSq, local, parkingGate, world, type Point } from './campus-layout'
import { atmPlanter, ticketGatePalms } from './buildings/site-fixtures'
import { crownRadius, crownSpace } from './landscape-layout'
import { lotusTerrain } from './lotus-lake'
import type { Plant } from './campus'

type Triangle = [Point, Point, Point]
const cell = (n: number) => Math.floor(n / 8)

// The broadleaf, avenue and pine models carry their surveyed crown width at unit
// spread (about 0.5, 0.6 and 0.34 of the height). Layout spreads remain the
// clearance envelope; the rendered crown keeps only a trace of their variation.
const surveyedCrown: Record<string, true> = { canopy: true, avenue: true, pine: true }

// Raise the leaders independently of the reserved footprint. The grove seen
// from the Meta bridge (11F) has a high overstorey above short shoreside trees.
// In 56B/L the mature parking row rises above the opposite road verge.
function treeHeight(type: string, x: number, size: number, parkingRow: boolean) {
  if (type === 'island' && size > 8) return Math.min(23, size + (size - 8) * 2.8)
  if (parkingRow) {
    // Estimated 13–15 m west of the bays, tapering to the shorter eastern row.
    const taper = Math.max(0, x - 25) * .25
    return Math.max(size, 13.7 + (size - 10) * .47 - taper)
  }
  return size
}

// Index the final clipped triangles once, while buildPaths uploads the same batches.
export function pavingIndex() {
  const grid = new Map<string, Triangle[]>()
  function add({ position: [ox, oz], vertices: v }: { position: Point; vertices: number[] }) {
    for (let i = 0; i < v.length; i += 9) {
      const triangle: Triangle = [[ox + v[i], oz + v[i + 2]], [ox + v[i + 3], oz + v[i + 5]], [ox + v[i + 6], oz + v[i + 8]]]
      const xs = triangle.map(p => p[0]), zs = triangle.map(p => p[1])
      for (let u = cell(Math.min(...xs)); u <= cell(Math.max(...xs)); u++) {
        for (let w = cell(Math.min(...zs)); w <= cell(Math.max(...zs)); w++) {
          const key = u + ',' + w
          const bucket = grid.get(key)
          if (bucket) bucket.push(triangle)
          else grid.set(key, [triangle])
        }
      }
    }
  }
  function overlaps(x: number, z: number, radius = .3) {
    for (let u = cell(x - radius); u <= cell(x + radius); u++) {
      for (let w = cell(z - radius); w <= cell(z + radius); w++) {
        const bucket = grid.get(u + ',' + w)
        if (bucket?.some(t => inRing(x, z, t) ||
            t.some((a, i) => lineDistanceSq(x, z, a, t[(i + 1) % 3]) <= radius * radius))) return true
      }
    }
    return false
  }
  return { add, overlaps }
}

export function clearPlanting(render: Plant) {
  const paving = pavingIndex()
  // Raised beds at the ATM and Swan Lake, and the two walled gate planters.
  const atm = buildings.find(b => b.style === 'atm')!
  const raised = [world(...atmPlanter.at, atm), fromTopview([506.8, 351.2]), fromTopview([506.8, 361.5])]
  function inBed(x: number, z: number) {
    if (raised.some(([u, v]) => Math.hypot(x - u, z - v) < .01)) return true
    const [u, v] = local(x, z, parkingGate)
    return ticketGatePalms.some(([a, b]) => Math.hypot(a - u, b - v) < .01)
  }
  function place(pit: boolean, x: number, z: number, size: number, type: string, pick: number,
    y = groundHeight(x, z), shadow = true, crown?: Parameters<Plant>[7]) {
    if (Math.hypot(x + 81, z - 9.52) < 6) size = Math.min(size, 5.4)
    if (type === 'palm' && Math.hypot(x - raised[0][0], z - raised[0][1]) < .01) size = 1.58
    if (type === 'palm' && Math.hypot(x - 123, z - 67) < 10) size = Math.min(size, 4.1)
    const spread = Math.min(crown?.spread ?? 1, crownSpace(x, z, size) / crownRadius(type, size))
    if (spread < .4) return false
    const radius = Math.max(.3, size * spread * (type === 'bamboo' ? .10 : .027))
    if (!pit && !inBed(x, z) && paving.overlaps(x, z, radius)) return false
    const shown = surveyedCrown[type] ? Math.min(spread, .84 + .16 * spread) : spread
    const model = type === 'canopy' && lotusTerrain.islands.some(ring => inRing(x, z, ring)) ? 'island' : type
    const parkingRow = model === 'avenue' && x > -48 && x < 42 && z > 30 && z < 44
    const height = treeHeight(model, x, size, parkingRow)
    // The parking row has wider interlocking crowns in 16B, 56L and the
    // mosaic. Allow branches to use more of the existing clearance envelope.
    const width = parkingRow ? Math.min(spread, shown * 1.42) : shown
    const scale = height === size ? width : width * size / height
    render(x, z, height, model, pick, y, shadow, scale === (crown?.spread ?? 1) ? crown : { ...crown, spread: scale })
    return true
  }
  const plant: Plant = (...args) => place(false, ...args)
  function pathPlant(x: number, z: number, size: number, type: string, pick: number, pit?: 'avenue' | 'planter') {
    if (pit === 'avenue') {
      // The Gamma junction has young trees pruned clear of the sightlines across the road.
      const junction = x > -125 && x < -90
      place(true, x, z, size * (junction ? 1.03 : 1.39), type === 'canopy' ? 'avenue' : type, pick, undefined, false,
        { spread: junction ? 1.17 : 1.84, tint: .59, detail: 36, dynamicShadow: true })
    } else place(pit === 'planter', x, z, size, type, pick)
  }
  return { plant, pathPlant, addPaving: paving.add }
}
