import osmData from '../../reference/osm/campus.json' with { type: 'json' }
import fit from '../../reference/osm/topview-fit.json' with { type: 'json' }
import { alphaParkingShed, parkingCollision, parkingFromTopview } from './vehicle-layout.ts'
import { surveyedFrontPlaza } from './front-plaza-layout.ts'
import { yardBlocked } from './waste-yard-layout.ts'
import { landscapeCollision } from './landscape-layout.ts'
import type { Collider, RoomLink, Seat } from '../interiors/types.ts'
import { canteenFloor, canteenHalls, westHall, westOpenings, type CanteenHall } from './canteen-halls.ts'
import { academicLightBoxes, atmPlanter, courtScreens, gateApproach, parkingShelter, ticketGate, ticketGateFence, ticketGatePalms } from './buildings/site-fixtures.ts'

export type Point = readonly [x: number, z: number]
export type Ring = readonly Point[]
export type Footprint = { at: Point; size: Point; turn: number; outline?: Ring }
export type Building = Footprint & {
  outline: Ring
  id: string
  label: string
  floors: number
  style: 'alpha' | 'academic' | 'beta' | 'dorm' | 'service' | 'martial' | 'guard' | 'parking' | 'pavilion' | 'cafe' | 'clinic' | 'atm'
  roof: number
  trim: number
  // Local compass: side 0 is +z, 1 is +x, 2 is -z, 3 is -x.
  entrance?: { side: 0 | 1 | 2 | 3; offset: number }
}
export type Location = { id: string; name: string; group: string; description: string; at: Point; infoAt?: Point; arrival?: Point; yaw?: number; range?: number; icon: string }
export type Lake = Footprint & { id: string; tint: number; outline: Ring; holes: readonly Ring[] }
type OsmFeature = { osm: string; points: Point[]; center?: Point; length?: number; width?: number; angleDeg?: number; holes?: Ring[] }

// The game's meters and compass orientation are identical to the OSM export.
const features = new Map((osmData.features as unknown as OsmFeature[]).map(item => [item.osm, item]))
const feature = (id: string) => features.get(id)!
const meters = (id: string) => feature(id).points
function mapped(id: string): Footprint & { outline: Ring } {
  const f = feature(id)
  return { at: f.center!, size: [f.length!, f.width!], turn: -f.angleDeg! * Math.PI / 180, outline: f.points }
}
/** Pull the end wall that starts at outline vertex 0 inward by `d` metres, parallel to itself;
 *  the centre and length follow the shortened +u end. */
function trimEnd(f: Footprint & { outline: Ring }, d: number): Footprint & { outline: Ring } {
  const [[ax, az], [bx, bz]] = f.outline, length = Math.hypot(bx - ax, bz - az)
  let nx = (bz - az) / length, nz = (ax - bx) / length
  if (nx * (f.at[0] - ax) + nz * (f.at[1] - az) < 0) { nx = -nx; nz = -nz }
  const outline = f.outline.map(([x, z], i): Point => i < 2 || i === f.outline.length - 1 ? [x + nx * d, z + nz * d] : [x, z])
  const along = Math.abs(local(f.at[0] + nx * d, f.at[1] + nz * d, f)[0])
  return { at: world(-along / 2, 0, f), size: [f.size[0] - along, f.size[1]], turn: f.turn, outline }
}
const [[a, b, tx], [c, d, tz]] = fit.matrix
export function fromTopview([u, v]: Point): Point { return [a * u + b * v + tx, c * u + d * v + tz] }
export const topviewFrame = { at: fromTopview([512, 512]), up: [-b, -d] as Point, span: fit.metersPerPixel * 1024 }
const alphaFootprint = mapped('way/550535266')
const atAlpha = (u: number, v: number) => world(u, v, alphaFootprint)
export const frontPlaza = surveyedFrontPlaza(fromTopview, atAlpha)

// Trace of the 4608 px down face, expressed in the 1024 px registration frame.
// Each station is [u, v, inside width, outside width, deck y], with widths in meters.
const metaTrace = [
  [604, 766, 1.09, 1.09, .038], [606.44, 765.78, 1.09, 1.09, .038],
  [609.11, 766, 1.09, 1.09, -.12], [612.44, 766.67, 1.09, 1.15, -.39],
  [616.44, 767.78, 1.11, 1.2, -.39], [620.44, 769.56, 1.12, 1.25, -.39],
  [624.22, 772.22, 1.13, 1.95, -.39], [627.33, 775.56, 1.15, 2.02, -.39],
  [628.89, 779.33, 1.16, 2.02, -.39], [629.78, 783.33, 1.19, 2.02, -.39],
  [630, 787.56, 1.18, 2.02, -.39], [629.11, 791.56, 1.16, 2.02, -.39],
  [627.11, 794.89, 1.14, 1.23, -.39], [624.44, 797.78, 1.12, 1.22, -.39],
  [621.33, 800, 1.10, 1.14, -.39], [617.78, 802.22, 1.09, 1.09, -.12],
  [615.78, 803.33, 1.09, 1.09, .038], [613.2, 804.75, 1.09, 1.09, .038],
] as const
const metaAxis = metaTrace.map(([u, v]) => fromTopview([u, v]))
const metaStations = metaTrace.map(([, , inside, outside, y], i) => {
  const p = metaAxis[i], a = metaAxis[Math.max(0, i - 1)], b = metaAxis[Math.min(i + 1, metaAxis.length - 1)]
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz)
  const ox = dz / len, oz = -dx / len
  return { p, y, inside: [p[0] - ox * inside, p[1] - oz * inside] as Point, outside: [p[0] + ox * outside, p[1] + oz * outside] as Point }
})
const metaDistances = [0]
for (let i = 1; i < metaAxis.length; i++) {
  const [x, z] = metaAxis[i], [u, v] = metaAxis[i - 1]
  metaDistances.push(metaDistances[i - 1] + Math.hypot(x - u, z - v))
}
const metaAt = metaAxis[9]
export const metaBridge = {
  at: metaAt, stations: metaStations, distances: metaDistances, length: metaDistances[metaDistances.length - 1],
  outline: [...metaStations.map(s => s.outside), ...metaStations.map(s => s.inside).reverse()],
  spans: 15,
}
export const lotusWaterY = -.94
export const lotusBankWidth = 1.55
export const lotusFishing = { at: metaAt, water: [178, -4] as Point, radius: 2.8 }

function aerialFootprint([a, b, c, d]: readonly [Point, Point, Point, Point]): Footprint & { outline: Ring } {
  return quadFootprint([fromTopview(a), fromTopview(b), fromTopview(c), fromTopview(d)])
}

function quadFootprint(outline: readonly [Point, Point, Point, Point]): Footprint & { outline: Ring } {
  const [a, b, c, d] = outline
  const ux = (b[0] + c[0] - a[0] - d[0]) / 2, uz = (b[1] + c[1] - a[1] - d[1]) / 2
  return { outline, at: [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4], size: [Math.hypot(ux, uz), (Math.hypot(d[0] - a[0], d[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2], turn: -Math.atan2(uz, ux) }
}

// The long OSM chord cuts through the second dorm shelter and the service
// yard behind football 1. Follow their outer verges, short of the public roads.
export const mappedBoundary = meters('way/800878327')
export const campusBoundary: Ring = [
  ...mappedBoundary.slice(0, 5),
  [-72, 205.5], [-68, 208.65], [-47, 209.2], [-43, 204.64],
  [91, 200.68], [98, 218], [128, 223], [143, 222],
  ...mappedBoundary.slice(6),
]
export const bounds = {
  west: Math.min(...campusBoundary.map(p => p[0])), east: Math.max(...campusBoundary.map(p => p[0])),
  north: Math.min(...campusBoundary.map(p => p[1])), south: Math.max(...campusBoundary.map(p => p[1])),
}

const avenueWays = ['way/1147594070', 'way/1442851232', 'way/1442851234']
export const avenue = {
  width: 30,
  // The surveyed approach takes over before the avenue bends around Hồ Sen.
  points: [...meters(avenueWays[0]).slice().reverse(), ...meters(avenueWays[1]).slice(0, -1).reverse(), fromTopview([566, 720])],
}
export type Paving = 'brick' | 'weathered-brick' | 'concrete' | 'gravel' | 'asphalt' | 'plaza' | 'driveway'
type RouteTags = Record<string, string | undefined>
type RouteFeature = OsmFeature & { tags: RouteTags; closed: boolean }
const routeFeatures = osmData.features as unknown as RouteFeature[]
const pathWidths: Record<string, number | undefined> = { footway: 2.35, pedestrian: 4.6, cycleway: 2.6, service: 5.4, path: 2.35, tertiary: 9, residential: 6.5, track: 3.4 }
function paving(tags: RouteTags): Paving {
  switch (tags.surface) {
    case 'asphalt': return 'asphalt'
    case 'concrete': return 'concrete'
    case 'gravel': case 'fine_gravel': case 'compacted': case 'dirt': case 'ground': return 'gravel'
    case 'paving_stones': case 'sett': case 'brick': return 'brick'
    default: return tags.amenity === 'parking' || tags.highway === 'track' ? 'gravel' : 'concrete'
  }
}
function pavedArea(f: RouteFeature) {
  const t = f.tags
  return f.closed && !t.indoor && (Boolean(t['area:highway']) || t.amenity === 'parking' ||
    t.area === 'yes' && Boolean(pathWidths[t.highway ?? '']) || f.osm.startsWith('relation/') && t.highway === 'pedestrian')
}
export type CampusPath = { points: Point[]; width: number; paving: Paving; finish?: PavingFinish }
/** Offset a simple ring without repeating its closing point. Positive is outward. */
export function offsetRing(ring: Ring, width: number): Point[] {
  const twiceArea = ring.reduce((sum, [x, z], i) => {
    const b = ring[(i + 1) % ring.length]
    return sum + x * b[1] - z * b[0]
  }, 0)
  const offset = Math.sign(twiceArea) * width
  return ring.map(([x, z], i): Point => {
    const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length]
    const lenA = Math.hypot(x - a[0], z - a[1]), lenB = Math.hypot(b[0] - x, b[1] - z)
    const ax = (z - a[1]) / lenA, az = (a[0] - x) / lenA, bx = (b[1] - z) / lenB, bz = (x - b[0]) / lenB
    const factor = offset / (1 + ax * bx + az * bz)
    return [x + (ax + bx) * factor, z + (az + bz) * factor]
  })
}
// Crest of the long basin next to Đồi Thông, traced on pano28 down.
const pineTrace: Ring = [
  [369, 421], [381, 422], [393, 427], [402, 434], [406, 442], [407, 451], [404, 459], [398, 469],
  [388, 484], [373, 502], [358, 523], [344, 544], [328, 565], [310, 586], [296, 595], [279, 602],
  [269, 611], [262, 620], [253, 623], [245, 622], [239, 615], [237, 600], [236, 582], [236, 564],
  [240, 553], [251, 540], [256, 518], [267, 506], [281, 494], [292, 482], [302, 469], [302, 452],
  [304, 441], [311, 432], [322, 427], [333, 426], [343, 429], [355, 425],
]
function surveyedBank(trace: Ring) {
  return trace.flatMap((a, i): Point[] => {
    const b = trace[(i + 1) % trace.length]
    return [fromTopview([.87 * a[0] + .13 * b[0], .87 * a[1] + .13 * b[1]]),
      fromTopview([.13 * a[0] + .87 * b[0], .13 * a[1] + .87 * b[1]])]
  })
}
const pineCrest = surveyedBank(pineTrace)
export const pineBankWidth = 1.55
export const pineBankWaterY = -.8
const pineToe = offsetRing(pineCrest, -pineBankWidth)
export const pineWaterline: Ring = [...pineToe, pineToe[0]]
export const pineBank: Lake = {
  id: 'sung', at: [-20.92, 138.51], size: [139.8, 53.33], turn: -52.06 * Math.PI / 180,
  outline: [...pineCrest, pineCrest[0]], tint: 0x748248, holes: [],
}
export const pinePromenade: Ring = ([[302, 413], [311, 416], [327, 418], [342, 420], [358, 412], [367, 413],
  [379, 416], [386, 418], [397, 427], [407, 439], [413, 447]] as const).map(fromTopview)
const pineShoreWalk = offsetRing(pineCrest, 3.25)

// Pano28's rim, not the flatter chord of way/1143860966. The park lies outside the grassy lip.
const swanCrest = surveyedBank([
  [593, 318], [604, 321], [611, 328], [615, 340], [618, 356], [619, 373], [617, 389],
  [613, 406], [606, 420], [596, 431], [582, 439], [567, 442], [549, 443], [535, 440],
  [524, 434], [516, 426], [512, 415], [510, 405], [511, 389], [514, 374], [521, 359],
  [530, 348], [543, 338], [558, 328], [575, 321],
])
export const swanBankWidth = 1.28
export const swanWaterY = -.55
const swanToe = offsetRing(swanCrest, -swanBankWidth)
export const swanWaterline: Ring = [...swanToe, swanToe[0]]
export const swanBank: Lake = {
  id: 'thien-nga', at: fromTopview([564.5, 381.5]), size: [75.3, 61.3], turn: -21.7 * Math.PI / 180,
  outline: [...swanCrest, swanCrest[0]], tint: 0x8f9a55, holes: [],
}
export const swanFeed = fromTopview([541, 444])
export const swanPromenade: Ring = ([[528, 440], [535, 444], [541, 444], [549, 447], [558, 448], [568, 447],
  [581, 444], [593, 437], [605, 429]] as const).map(fromTopview)
export const swanFountains: Ring = ([[557, 351], [584.5, 410]] as const).map(fromTopview)

// Pano28's enlarged tiles show the gravel square and four trellises beside DOM A.
// Offsets use the axes of the beds (east +x, south +z), not the axes of the photograph.
const frogCourt = { at: fromTopview([501.3, 653.1]), size: [5.75, 5.75] as Point, turn: 0 }
const gardenAt = (x: number, z: number) => world(x, z, frogCourt)
const gardenBox = ([x, z]: Point, size: Point): Footprint => ({ at: gardenAt(x, z), size, turn: 0 })
const trellises: readonly Ring[] = [
  [[-13.6, -6.05], [-5.7, -6.05], [-5.7, -3.02], [-10.55, -3.02], [-10.55, .47], [-13.6, .47]],
  [[-12.45, 2.62], [-4.7, 2.62], [-4.7, 5.9], [-12.45, 5.9]],
  [[5.45, -6.24], [13.15, -6.24], [13.15, -2.59], [5.45, -2.59]],
  [[5.65, 4.84], [9.55, 4.84], [9.55, 1.13], [13.62, 1.13], [13.62, 8.82], [5.65, 8.82]],
]
// Pano31 and the 4608 mosaic: a loop under all four frames. The southern
// walk steps out around the red border before turning north behind the monkeys.
const monkeyBench = { at: fromTopview([501, 679.1]), size: [2.02, .67] as Point, turn: Math.PI / 2 }
const monkeyLawn = { at: world(0, 1.26, monkeyBench), size: [6.65, 4.08] as Point, turn: monkeyBench.turn }
const gardenWalk = {
  west: -11.54, east: 11.7, north: -3.92, southWest: 4.22, south: 5.68,
  left: -3.68, right: 4.22, half: .72, westExit: 1.55, eastExit: .05, westRoad: -16.8,
  eastRoad: monkeyLawn.at[0] - frogCourt.at[0] + monkeyLawn.size[1] / 2, southRoad: 12.55,
}
const { west, east, north, southWest, south, left, right, half, westExit, eastExit, westRoad, eastRoad, southRoad } = gardenWalk
const gardenGates = [[-5.3, north, 1], [-10.63, southWest, 1], [7.74, north, 1], [east, 3.15, 0]] as const
const gardenPots: Ring = [
  ...Array.from({ length: 8 }, (_, i): Point => [-2.85 - i * .92, north - half - .27]),
  ...Array.from({ length: 6 }, (_, i): Point => [-1.09, -5.28 - i * .83]),
  ...Array.from({ length: 5 }, (_, i): Point => [1.09, -5.43 - i * .83]),
  [-2.35, south - half - .29], [1.89, south - half - .29],
]
const gardenBenches: Ring = [[3.85, north - half - .51], [-9.78, 6.63]]
const gardenPaths: CampusPath[] = [
  [[west, north], [east, north], [east, south], [-2.6, south], [-4.54, southWest], [west, southWest], [west, north]],
  [[left, north], [left, southWest + (south - southWest) * (left + 4.54) / 1.94]], [[right, north], [right, south]],
  [[0, 2.97], [0, south]],
  [[west, westExit], [westRoad, westExit]], [[east, eastExit], [eastRoad, eastExit]],
].map(points => ({ width: 2 * half, paving: 'driveway', points: points.map(([x, z]) => gardenAt(x, z)) }))
const gatePosts: Ring = gardenGates.flatMap(([x, z, axis]) => [-.81, .81].map((side): Point =>
  [x + (axis ? 0 : side), z + (axis ? side : 0)]))
const plinth = { ...frogCourt, size: [1.04, 1.04] as Point }
const frogEntry = gardenAt(0, -10.65)
export const frogGarden = {
  walk: gardenWalk, paths: gardenPaths,
  court: frogCourt, face: Math.PI, plinth, plinthTop: .276, trellises, gates: gardenGates, gatePosts, pots: gardenPots, benches: gardenBenches, monkeyBench, monkeyLawn,
  uplights: [[1.88, -2.44], [-2.15, -1.88], [-2.08, 2.12]] as const,
  entry: frogEntry, approach: gardenAt(0, north), frameWidth: .099,
  trees: [
    [-11.9, -7.82, 9.2], [-4.25, -7.3, 8.3], [-1.72, -8.45, 8.8], [3.85, -8.55, 8.2],
    [10.3, -8.7, 9.35], [-13.2, 8.5, 10.2], [-6.7, 9.28, 8.1], [10.35, 10.05, 7.9], [16.8, -3.45, 8.5],
  ] as const,
}
const inGardenObstacle = parkingCollision([
  plinth, monkeyBench,
  ...trellises.flat().map(at => gardenBox(at, [frogGarden.frameWidth, frogGarden.frameWidth])),
  ...gatePosts.map(at => gardenBox(at, [.076, .076])),
  ...gardenPots.map(at => gardenBox(at, [.36, .36])),
  ...gardenBenches.map(at => gardenBox(at, [1.52, .43])),
  ...frogGarden.trees.map(([x, z]) => gardenBox([x, z], [.44, .44])),
])

const aerialRoute = (width: number, paving: Paving, points: Ring): CampusPath => ({ width, paving, points: points.map(fromTopview) })
export const bambooWalk = [fromTopview([321, 215]), fromTopview([360, 163])] as const
// Rectangular fit to the long edges of the two-lantern roof (way/1143860955).
const westRoof: Footprint = { at: [-229.5, 74.9], turn: -52.4 * Math.PI / 180, size: [westHall.width, westHall.depth] }
const westCorner = (u: number, v: number) => world(u * westHall.width / 2, v * westHall.depth / 2, westRoof)
const westOutline = [westCorner(-1, -1), westCorner(1, -1), westCorner(1, 1), westCorner(-1, 1)]
// The plan is turned 180° from the shell. The first gap faces the bamboo walk by the kitchen.
const westAccess = westOpenings.map(({ side, from, to }) => ({
  side: side < 0 ? 1 as const : 3 as const,
  offset: -(from + to) / 2,
}))
const bambooJunction = fromTopview([321, 216])
// Surveyed facade and dorm approaches replace these OSM centrelines rather than stacking over them.
const surveyedWays: Readonly<Record<string, true | undefined>> = {
  'way/544568426': true, 'way/550534437': true, 'way/1143860950': true,
  'way/1147594063': true, 'way/1147594066': true, 'way/1147594072': true,
  'way/1442851228': true, 'way/1442851244': true, 'way/1442851245': true, 'way/1442851246': true, 'way/1442851247': true,
  // Pano27/28 show vegetation behind the shelters, not the outer aisle in the newer OSM snapshot.
  'way/1451376712': true,
}
export const parkingLayout = parkingFromTopview(fromTopview)
const martialRow = parkingLayout.martialRow
const [rowWidth, rowDepth] = martialRow.size
export const paths: CampusPath[] = [
  ...routeFeatures.flatMap((f): CampusPath[] => {
    const tags = f.tags, fallback = pathWidths[tags.highway ?? '']
    if (!fallback || avenueWays.includes(f.osm) || surveyedWays[f.osm] || pavedArea(f)) return []
    const width = Number.parseFloat(tags.width ?? '')
    const points = f.points
    const inferredWidth = f.osm === 'way/1242533956' ? 12.7 : tags.service === 'parking_aisle' ? 4 : fallback
    const routeWidth = Number.isFinite(width) && width > 0 ? width : inferredWidth
    if (f.osm === 'way/550534439') {
      // Join the crosswalk at the west edge. The old diagonal ran through
      // both planted borders and the low gate on its way to the dorm road.
      return [{ points: [...points.slice(0, 6), gardenAt(westRoad, westExit),
        gardenAt(westRoad, 10.3), gardenAt(-14.6, southRoad + routeWidth / 2), gardenAt(-1, southRoad + routeWidth / 2), points.at(-1)!],
        width: routeWidth, paving: paving(tags) }]
    }
    if (f.osm === 'way/550535268') {
      // Follow the rear curb instead of running the walk under the last two cars.
      const rear = rowDepth / 2 + routeWidth / 2
      return [{ points: [...points.slice(0, 2), world(-rowWidth / 2 - 1, rear, martialRow),
        world(rowWidth / 2, rear, martialRow), ...points.slice(6)], width: routeWidth, paving: paving(tags) }]
    }
    if (f.osm === 'way/544568416') {
      const approach: Ring = [[351, 193], [332, 221], [320, 242], [308, 260], [296, 280], [277, 307]]
      const traced = approach.map(fromTopview)
      return [
        { points: [...points.slice(0, 2), ...traced], width: routeWidth, paving: 'weathered-brick' },
        { points: [traced[traced.length - 1], ...points.slice(5)], width: routeWidth, paving: paving(tags) },
      ]
    }
    if (f.osm === 'way/1143860953') {
      // Tile 2_5: the red road north of the nursery runs along the southern edge of
      // the Epsilon gravel lot; OSM puts this stretch 3–4 m north, under the gravel.
      const nursery: Ring = [[624.5, 309.9], [619.3, 289.5], [614, 270.3], [602.6, 230.6]]
      const traced = nursery.map(fromTopview)
      return [
        { points: [...points.slice(0, 11), traced[0]], width: routeWidth, paving: paving(tags) },
        { points: traced, width: 3.3, paving: paving(tags) },
        { points: [traced[traced.length - 1], ...points.slice(15)], width: routeWidth, paving: paving(tags) },
      ]
    }
    if (f.osm === 'way/1143860951') {
      const edge: Ring = [[861, 715], [844, 655], [825, 597], [809, 550], [795, 500], [781, 452],
        [769, 416], [756, 372], [743, 326], [730, 280], [715, 231], [705, 194]]
      return [{ points: [...points.slice(0, 4), ...edge.map(fromTopview), ...points.slice(11)], width: routeWidth, paving: 'brick' }]
    }
    if (f.osm === 'way/1143860958') return [
      { points: points.slice(0, 4), width: routeWidth, paving: 'brick' },
      { points: [points[3], ...([[172, 231], [151, 262], [142, 281], [144, 312], [154, 350], [168, 389], [171, 414]] as const).map(fromTopview), points[6]], width: 5, paving: 'weathered-brick' },
      { points: points.slice(6), width: routeWidth, paving: 'brick' },
    ]
    if (f.osm === 'way/1442851231') return [
      // The surveyed road below replaces this centerline along the Alpha bank;
      // keep the smaller path that follows the corner of Hồ Sen itself.
      aerialRoute(3.3, 'brick', [[680, 955], [690, 954], [697, 952], [707, 947], [713, 941]]),
      // HEDGES4: north of Street Workout the concrete walk bends ≈3 m north-east of the OSM
      // vertex (mosaic 2073,4001); the clipped hedge runs along its south-west side.
      { points: [[306.4, 5.6], ...points.slice(3, -2), fromTopview([460.7, 889]), ...points.slice(-1)], width: routeWidth, paving: 'brick' },
    ]
    if (f.osm === 'way/544568423') {
      // HEDGES4: the walk passes the south end of DOM C ≈1.5 m further east (mosaic 1650,3024),
      // outside the clipped hedge at the end wall.
      return [{ points: [...points.slice(0, 2), fromTopview([366.67, 672]), ...points.slice(3)], width: routeWidth, paving: paving(tags) }]
    }
    if (f.osm === 'way/1442851233') {
      const rest = points.slice(3).map(([x, z], i): Point => i < 2 ? [x - 4.8, z + .7] : [x, z])
      const junction = fromTopview([448, 741])
      return [
        aerialRoute(routeWidth, 'weathered-brick', [[388, 843], [409, 816], [433, 773], [448, 741]]),
        { points: [junction, ...rest], width: routeWidth, paving: 'brick' },
      ]
    }
    return [{ points, width: routeWidth, paving: f.osm === 'way/1147594068' ? 'weathered-brick' : f.osm === 'way/1242533956' ? 'driveway' : paving(tags) }]
  }),
  aerialRoute(4.1, 'brick', [[468, 403], [504, 372], [507, 352], [512, 323]]),
  // Pano22 front: a narrow red walk runs up the aisle between the two western shade-cloth
  // bays, between their hedge walls (topview mosaic 2316,1450 → 2453,1351).
  aerialRoute(1.2, 'brick', [[512, 323], [514.8, 322.2], [545.1, 300.2]]),
  aerialRoute(2.25, 'brick', [[503, 374], [504, 395], [507, 418], [518, 438], [528, 440]]),
  aerialRoute(2.05, 'brick', [[605, 429], [611, 426]]),
  // The red routes border the green islands; separate polygons below trace the gray forecourts.
  aerialRoute(4.8, 'brick', [[627, 300], [626, 323], [624, 360], [620, 390], [611, 426], [593, 478], [567, 530]]),
  aerialRoute(4.9, 'brick', [[626, 324], [650, 323], [678, 319], [728, 306]]),
  aerialRoute(3.9, 'brick', [[665, 321], [704, 326], [740, 331]]),
  aerialRoute(4.5, 'brick', [[611, 427], [654, 435], [709, 439], [772, 445]]),
  aerialRoute(4.4, 'brick', [[647, 435], [671, 451], [718, 474], [767, 496], [798, 508]]),
  aerialRoute(4.0, 'brick', [[689, 437], [686, 458]]),
  aerialRoute(5.0, 'brick', [[527, 550], [554, 530], [572, 529], [632, 552], [684, 580], [743, 612], [800, 640], [834, 649]]),
  aerialRoute(.85, 'concrete', [[752, 611], [771, 603], [786, 598], [814, 590]]),
  aerialRoute(2.9, 'brick', [[611, 542], [620, 530]]),
  aerialRoute(2.9, 'brick', [[691, 583], [698, 568]]),
  { points: [...pinePromenade], width: 2.45, paving: 'weathered-brick', finish: 'pine-brick' },
  { points: [fromTopview([313, 590]), ...pineShoreWalk.slice(29, 67), pinePromenade[1]], width: 2.15, paving: 'weathered-brick', finish: 'pine-brick' },
  { points: [bambooJunction, ...bambooWalk], width: 2.8, paving: 'weathered-brick', finish: 'bamboo-brick' },
  { ...aerialRoute(2.8, 'weathered-brick', [[321, 216], [330, 222], [340, 230]]), finish: 'bamboo-brick' },
  ...gardenPaths,
  // Both bamboo-side approaches meet the existing 4.6 m walk. Across the
  // hall, the plaza walk connects the other two openings to the campus paths.
  ...westAccess.map(({ side, offset }): CampusPath => {
    const sign = side === 1 ? 1 : -1
    return { width: 3.8, paving: 'weathered-brick', finish: 'bamboo-brick', points: [
      world(sign * westHall.width / 2, offset, westRoof), world(sign > 0 ? 35.2 : -34, offset, westRoof),
    ] }
  }),
  { width: 3.8, paving: 'weathered-brick', finish: 'bamboo-brick', points: [
    world(-26.44, 24.46, westRoof), world(-34, 23, westRoof), world(-34, -22, westRoof),
    world(-27, -25, westRoof), world(-17, -31, westRoof), bambooWalk[1],
  ] },
  aerialRoute(2.6, 'concrete', [[550, 664], [581, 668], [601, 647]]),
  aerialRoute(2.2, 'weathered-brick', [[480, 716], [482, 719.5], [486, 724.6]]),
  aerialRoute(3.0, 'gravel', [[517, 739], [521, 759], [548, 783]]),
  aerialRoute(2.35, 'concrete', [[570, 775], [589, 770], [605, 766]]),
  aerialRoute(2.35, 'concrete', [[584, 817], [600, 812], [614, 804]]),
  aerialRoute(2.3, 'concrete', [[269, 539], [294, 531], [320, 542], [351, 539]]),
  aerialRoute(2.4, 'gravel', [[864, 757], [866, 701], [855, 657], [843, 616]]),
  aerialRoute(12.7, 'driveway', [[458.19, 1009.94], [527, 1055.2], [621, 1115.7], [757, 1203.4]]),
  aerialRoute(4.2, 'brick', [[697, 1007], [702, 995], [699, 982]]),
]
export type PavingFinish = 'laundry-brick' | 'atm-asphalt' | 'buff-brick'
  | 'gate-herringbone' | 'bamboo-brick' | 'clinic-brick' | 'pine-brick'
/**
 * `bond` lays the pavers along the avenue axis ('avenue', continuous with Đường 30m) or along a
 * heading in radians (a parking row); otherwise they follow the world axes.
 */
export type PavedArea = { ring: Ring; holes?: readonly Ring[]; paving: Paving; finish?: PavingFinish; replace?: boolean; rise?: number; bond?: 'avenue' | number }
const aerialArea = (paving: Paving, ring: Ring): PavedArea => ({ paving, ring: ring.map(fromTopview) })
export const parkingGate = ticketGate
const parkingAccess = { ...parkingGate, at: fromTopview([700, 966]), turn: alphaFootprint.turn - Math.PI / 2 }
const parkingAccessApron: Ring = ([[-10.25, -3.15], [10.25, -3.15], [13.8, -2.8], [17, 2.3], [17.2, 5.6],
  [11, 9.6], [6, 14.6], [1, 14.52], [-4.6, 13.6], [-7.7, 10.5], [-10.25, 6.5]] satisfies Ring).map(([x, z]) => world(x, z, parkingAccess))
// The curved lawn returns to the dorm end wall. Its edge also guides the low curb.
export const laundryLawnEdge: Ring = [[-133.8, 124.3], [-134.9, 124.45], [-135.75, 124.9], [-136.4, 125.6],
  [-136.63, 126.45], [-136.5, 127.34], [-135.95, 128.17], [-135.05, 128.66], [-133.8, 128.83]]
const clinicFront: Footprint = { at: [-30.154, 48.978], size: [14.6, 8.52], turn: 134 * Math.PI / 180 }
// End the rotated forecourt inside the matching parking row, before its
// corner would project past the straight edge onto the red carriageway.
const clinicCourt = ([[-7.30, 2.10], [7.30, 2.10], [7.30, 7.8], [4.6, 10.62], [-7.30, 10.62]] satisfies Ring)
  .map(([u, v]) => world(u, v, clinicFront))
/**
 * Buff courses laid in the red pavers of Đường 30m, measured in the avenue's own frame
 * (station along the axis, offset across it). Pano78D fixes the phase at the Gamma forecourt:
 * a 2.55 m band from x -117.975 and a 0.24 m joint 9.405 m on, repeating every 16.58 m, both
 * skewed 0.7 m across 23.5 m. The mosaic shows one continuous longitudinal course.
 * Its offset from the OSM centreline differs at the two registered views (78D and 16D).
 */
export const avenuePattern = {
  origin: [-117.916, 23.05] as Point, period: 16.58, band: 2.55, joint: [9.405, .24] as Point,
  skew: .7 / 23.5, reach: 11.9, median: { gamma: [-104, 21.21] as Point, avenue: [25.6, 29.2] as Point, width: .225 },
}
const gammaApproachWest: Point = [-224, 36.29], gammaApproachEast: Point = [-203, 36.44]
const gammaApproachMid: Point = [-217.68, 36.24]
const lotusLaneNorth: Ring = [[578, 834], [604, 829]]
const lotusSpurJoint: Ring = [[617, 910], [607, 922]]
// relation/19724390 is split across two outer ways in raw.json, omitted by the one-outer campus export.
const avenueAprons: Ring = [
  ...([lotusLaneNorth[0], [573, 819], [570, 805], [565, 791], [562, 776], [557, 758], [551, 744]] satisfies Ring).map(fromTopview),
  // The apron meets the full aisle edge, including the portion beyond the road bend.
  world(rowWidth / 2, -rowDepth / 2, martialRow), world(-rowWidth / 2, -rowDepth / 2, martialRow),
  [106.97, 37.63],
  [43, 40.3], [29.8, 40.1], [-3, 37.03], [-61.49, 36.71], [-91, 39.4], [-103, 40.7], [-110, 44.4], [-120, 48.02], [-141.2, 23.63],
  [-157.3, 37.07], gammaApproachEast, gammaApproachMid, gammaApproachWest, [-268.77, 36.66], [-269.88, 10.05], [-246.54, 10.18],
  [-217.68, 9.8], [-173.8, 10.0], [-170.3, 5.4], [-168.8, .1], [-168.3, -5.6],
  [-165.8, -1.8], [-161.98, 1.05], [-158.2, 1.68], [-155.08, -.1],
  [-149.51, -3.92], [-145.79, -8.8], [-142.87, -14.47], [-142.22, -9.19], [-139.16, -4.31],
  [-135.18, -1.55], [-131.21, -.35], [-120.2, -.62], [-119.5, 3.87], [-118.9, 8.2],
  [-117.7, 10.59], [-93.27, 10.85], [-91.81, 8.47], [-92.87, 4.79], [-94.86, .17],
  [-98.58, -3.38], [-102.95, -6.29], [-95.53, -5.9], [-89.55, -6.95], [-84.52, -10.12],
  [-81.86, -12.1], [-77.09, -6.29], [-71.25, .17], [-65.29, 4.52], [-58.65, 7.29],
  [-54.54, 8.61], [31.01, 11.51], [42.3, 10.94], [51.07, 4.69], [68, 27.07], [89.73, 12.34],
  [118.14, 12.64], [127.75, 12.68],
  ...([[591, 731], [579, 747], [581, 760], [586, 777], [588, 789], [595, 804], [600, 817], lotusLaneNorth[1]] satisfies Ring).map(fromTopview),
]
// Pano66/back and pano28: the grass at the foot of Đồi Tùng extends past the
// nominal OSM road width. Keep the stepped opening between the two verges.
export const cypressVerge: readonly Ring[] = [
  [[-17.5, 6], [-8, 6], [-4.6, 14.8], [-4.6, 18], [-14.4, 18.4], [-17.5, 15]],
  [[3.7, 6], [21, 6], [24, 13.6], [21.2, 17.8], [10, 17.9], [3.7, 17.8]],
]
// HEDGES4, pano73/pano22: the clipped hedge on the bank top of Hồ Thiên Nga runs on where the
// road (mosaic x2752–2785, y1660–1840) and the avenue/plaza (x2296–2330, y1800–1922) reached
// over the bank. Those stretches of the bank top are planted, not paved.
const swanHedgeBank = (from: number, to: number): Ring => [
  ...offsetRing(swanCrest, .05).slice(from, to + 1), ...offsetRing(swanCrest, -swanBankWidth).slice(from, to + 1).reverse(),
]
/** Planted ground cut out of the paving: cypress verges and the Swan bank hedge. */
export const plantedVerges: readonly Ring[] = [...cypressVerge, swanHedgeBank(8, 15), swanHedgeBank(28, 36)]
const deltaNorthJoint: Ring = [[624, 464], [615, 477], [587, 486]]
const deltaSouthJoint: Ring = [[589, 493], [604, 495]]
export const pavedAreas: PavedArea[] = [
  aerialArea('brick', [[497, 356], [508, 339], [516, 344], [530, 351], [522, 361], [517, 376], [511, 388], [503, 384], [495, 370]]),
  ...routeFeatures.filter(pavedArea).map(f => ({ ring: f.points, holes: f.holes, paving: paving(f.tags) })),
  { ring: avenueAprons, paving: 'brick', bond: 'avenue' },
  // Pano16/48: weathered interlocking paving across the Penrose mouth. It
  // also shares the western and southern edges of the surveyed lake bays.
  aerialArea('weathered-brick', [...lotusLaneNorth, [608, 844], [611, 853], [606, 863], [601, 869],
    [594, 876], [592, 897], [601, 901], ...lotusSpurJoint, [601.1, 923.7],
    [554.3, 889.9], [551, 882], [556, 873], [570, 872], [575, 860], [580, 849]]),
  // Pano19/12: only the narrow red spur continues between the two planted banks.
  aerialArea('brick', [lotusSpurJoint[0], [627, 914], [645, 925], [664, 937], [682, 948], [690, 956],
    [681, 970], [675, 972], [672, 963], [674, 957], [665, 951], [647, 943], [629, 931], lotusSpurJoint[1]]),
  ...parkingLayout.pads,
  { paving: 'weathered-brick', ring: [fromTopview([475, 660]), gardenAt(-.84, southRoad),
    gardenAt(16.5, southRoad), fromTopview([484, 691]), fromTopview([477, 686])] },
  // Pano18: the brick return skirts the lawn beyond the monkey bench.
  { paving: 'brick', ring: [gardenAt(15.21, 14.82), gardenAt(eastRoad, 10),
    gardenAt(eastRoad, -1.1), fromTopview([515, 694]), fromTopview([499, 698]), fromTopview([486, 694])] },
  aerialArea('brick', [[406, 82], [437, 87], [470, 99], [489, 109], [473, 114], [455, 128], [451, 135], [443, 142], [425, 150]]),
  // Pano28/pano78: the weathered pavers fan out to meet the end of Đường 30m.
  { paving: 'weathered-brick', ring: [gammaApproachWest, gammaApproachMid, gammaApproachEast, [-202, 43.1], [-208.1, 49.5], [-219, 49], [-224, 42]] },
  // The bamboo walk fans out towards the paved plaza.
  { paving: 'weathered-brick', finish: 'bamboo-brick', ring: [
    world(3.7, -32.3, westRoof), world(3.7, -27.2, westRoof),
    [-219, 49], [-208.1, 49.5], bambooWalk[1],
  ] },
  // Pano16/88: old interlocking pavers at the south service junction, around the planting pockets.
  { paving: 'weathered-brick', ring: [[-62.4, 36.3], [-49, 36.5], [-49.3, 42.4], [-51.5, 48.3], [-53.9, 50.3], [-60.9, 45.2], [-63, 42.3]] },
  // Pano23: the three legs share a paved turning area at the bamboo junction.
  { paving: 'weathered-brick', finish: 'bamboo-brick', rise: .043, ring: Array.from({ length: 12 }, (_, i): Point => {
    const angle = i * Math.PI / 6
    return [bambooJunction[0] + 2.19 * Math.cos(angle), bambooJunction[1] + 2.19 * Math.sin(angle)]
  }) },
  // Pano23R: the Gamma leg fans out where it meets the older walk across the grove.
  { paving: 'weathered-brick', finish: 'bamboo-brick', replace: true, rise: .035, ring: [[-183.21, 80.35], [-182.68, 78.82],
    [-182.4, 78.28], [-181.75, 77.86], [-180.32, 76.87], [-178.34, 76.51], [-176.64, 78.8],
    [-177.16, 81.11], [-178.59, 82.10], [-179.3, 82.45], [-179.65, 82.84], [-181.45, 82.72]] },
  // Pano111: connect the loop, laundry steps and old east-west walk at grade.
  { paving: 'weathered-brick', finish: 'laundry-brick', replace: true, ring: [[-149.4, 114.15], [-145.6, 114.2],
    [-142.1, 116.42], [-138.9, 117.05], [-133.8, 117.1], ...laundryLawnEdge,
    [-133.8, 133.0], [-137.6, 131.25], [-140.45, 129.05], [-144.45, 124.5], [-149.3, 123.35], [-149.65, 120.55]] },
  // Pano81: a single asphalt carriageway beside the ATM sidewalk and planter.
  { paving: 'asphalt', finish: 'atm-asphalt', replace: true, ring: [[112.4, 75.05], [116.24, 73.55], [120.45, 78.08],
    [123.3, 80.65], [127.7, 82.1], [126.4, 85.7], [126.95, 92.5], [121.12, 93.55],
    [119.65, 88.75], [115.02, 90.65], [113.28, 88.72], [118.36, 84.1], [115.65, 79.5]] },
  // Pano86L/B: grey pavers continue from the hall floor at Căng tin 1's lake opening. Their kerb reads
  // 2.9–4.0 m out (hall plan x -22.45…-23.62, z -19.7…-11.5); hall plan x -19.3…-24, z -19.8…-11.4,
  // overlapping the lakeside walk so the opening leads straight onto paving.
  { paving: 'weathered-brick', ring: [[-30.38, 73.5], [-34.01, 76.48], [-28.69, 82.98], [-25.06, 80]] },
  // Pano88: replace the plain pad beneath the existing painted stalls and drain.
  { paving: 'weathered-brick', finish: 'clinic-brick', replace: true, rise: .05, ring: clinicCourt },
  // Epsilon: gray flanking panels and a red cross-width entrance apron.
  aerialArea('concrete', [[631, 328], [650, 326], [648, 360], [630, 360]]),
  aerialArea('concrete', [[625, 380], [649, 380], [642, 409], [637, 427], [618, 427], [622, 409]]),
  aerialArea('brick', [[621, 358], [655, 359], [652, 380], [617, 382]]),
  // Pano66: the red entrance and gray pavers share edges; the planted facade border stays open.
  aerialArea('concrete', [[609, 441], [635, 447], ...deltaNorthJoint]),
  aerialArea('concrete', [...deltaSouthJoint, [590, 524], [582, 531], [573, 527], [581, 511]]),
  aerialArea('brick', [...deltaNorthJoint.slice().reverse(), [639, 487], [631, 499], ...deltaSouthJoint.slice().reverse(), [579, 487]]),
  aerialArea('weathered-brick', [[417, 723], [432, 721], [439, 737], [442, 742], [452, 736], [452, 748], [439, 759], [429, 752], [425, 735], [415, 735]]),
  { ring: frontPlaza.gateApron, paving: 'concrete' },
  { ring: frontPlaza.apron, paving: 'driveway' },
  { ring: frontPlaza.frontage, paving: 'driveway' },
  { ring: frontPlaza.outline, paving: 'plaza' },
  // Pano12: the ticket lanes and their approach are separate from the N16 plaza.
  { ring: parkingAccessApron, paving: 'weathered-brick', finish: 'gate-herringbone', replace: true, rise: .05 },
  { ring: gateApproach.map(([x, z]) => world(x, z, parkingGate)), paving: 'weathered-brick', finish: 'gate-herringbone', replace: true, rise: .05 },
  // Pano12/back and pano98/front: old interlocking pavers run between the two vehicle lanes
  // from the ticket gate to N16. Stop at the driveway; do not pave beside the sports courts.
  { paving: 'weathered-brick', ring: [[303.42, -9.32], [321.26, -.82], [368.5, 54.62], [360.81, 61.35], [316.32, 3.14]] },
  aerialArea('brick', [[691, 983], [699, 978], [705, 986], [707, 993], [714, 1002], [704, 1014], [692, 1021], [683, 1009], [700, 1001], [695, 991]]),
]

// Pano28's pano92 hotspot and the Maps pin fall at the north end of this roof.
const longRoof = aerialFootprint([[484, 724], [421, 840], [458, 868], [519, 759]])
const martialCut = -28.7
const martialShift = (martialCut + longRoof.size[0] / 2) / 2
function cutRoofEdge(a: Point, b: Point) {
  const [u, v] = local(...a, longRoof), [x, z] = local(...b, longRoof)
  return world(martialCut, v + (z - v) * (martialCut - u) / (x - u), longRoof)
}
const [roofA, roofB, roofC, roofD] = longRoof.outline
const martialPlan = {
  at: world(martialShift, 0, longRoof), turn: longRoof.turn,
  size: [longRoof.size[0] / 2 - martialCut, longRoof.size[1]] as Point,
  outline: [cutRoofEdge(roofA, roofB), roofB, roofC, cutRoofEdge(roofD, roofC)],
}
// Pano28 and pano108 bearings intersect at (132.87, 71.49); see the 360° survey.
const cafeFrame = { at: [133, 71.5] as Point, size: [17.2, 10.56] as Point, turn: longRoof.turn - Math.PI / 2 }
const cafeDoorOffset = -1.78
const cafeSlab = .26
const cafeRect = (x: number, z: number, w: number, d: number): Footprint => ({
  at: world(x, z, cafeFrame), size: [w, d], turn: cafeFrame.turn,
})
const cafeDeck: Ring = [[-8.8, -5.5], [8.8, -5.5], [9.25, 4.35], [8.15, 8.9], [3.5, 12.4], [-4.55, 10.7], [-8.8, 6.4]]
const cafeRoof: Ring = [
  local(...martialPlan.outline[3], cafeFrame), local(...martialPlan.outline[0], cafeFrame),
  [10.4, 3.7], [5.1, 14.65], [-2.35, 10.2], [-7.5, 4.4],
]
const cafeSteps = [[cafeDoorOffset, 11.64, 2.76, 1.94, .105], [8.95, 6.45, 1.47, 2.52, .13]] as const
const cafeStepBounds = cafeSteps.map(([x, z, w, d, height]) => ({ ...cafeRect(x, z, w, d), height }))
const cafeTables: Ring = [[-5.35, 7.1], [2.15, 8.7], [5.75, 6.85]]
const cafePosts: Ring = [[-7.85, 5.85], [-4.55, 9.7], [3.65, 11.55], [7.55, 8.35], [8.6, 4.2], [8.75, -1.6], [8.75, -5.4]]
const cafePalms: Ring = [[-6.85, 9.85], [-3.6, 12.05], [3.55, 13.8], [9.65, 8.85]]
const cafePlanters: Ring = [[-8.2, 5.9], [-8.2, 7.95], [8.83, 8.1]]
const cafeSign: Point = [-9.36, 7.86]
const cafeChairs = cafeTables.flatMap(([x, z], i) => ([-1, 1] as const).map(side => ({
  x: x + side * .88, z, yaw: -side * Math.PI / 2, standX: x + side * 1.64, id: `${i + 1}-${side}`,
})))
export const domCafe = {
  slab: cafeSlab, deck: cafeDeck, roof: cafeRoof, tables: cafeTables, posts: cafePosts, palms: cafePalms, steps: cafeSteps,
  planters: cafePlanters, sign: cafeSign, chairs: cafeChairs,
  seats: cafeChairs.map(({ id, x, z, yaw, standX }): Seat => {
    const [u, v] = world(x, z, cafeFrame)
    return { id: `dom-cafe-patio-${id}`, name: 'Ghế hiên quán cà phê', motion: 'sit',
      at: [u, cafeSlab + .46, v], yaw: yaw + cafeFrame.turn, stand: world(standX, z, cafeFrame), range: .72 }
  }),
}
const cafeCollision = parkingCollision([
  ...cafeTables.map(([x, z]) => cafeRect(x, z, .78, .78)),
  ...cafeChairs.map(({ x, z }) => cafeRect(x, z, .52, .52)),
  ...cafePosts.map(([x, z]) => cafeRect(x, z, .24, .24)),
  ...cafePalms.map(([x, z]) => cafeRect(x, z, .48, .48)),
  ...cafePlanters.map(([x, z]) => cafeRect(x, z, .84, .84)),
  cafeRect(...cafeSign, .88, .72),
])
const cafePaving = cafeDeck.map(([x, z]) => world(x, z, cafeFrame))
export const martialBays = 3
export const martialPostDivisions = martialBays * 3
export const martialPostInset = .82
const alphaGround = .15, alphaFloorHeight = 3.61
export const penrose = {
  left: -10.8, right: 10.9, height: 2 * alphaFloorHeight, ground: alphaGround, storyHeight: alphaFloorHeight,
  slab: .155, tile: .159, tileInset: .08, tileBack: -9.25, tileFront: 9.86,
  glassInset: .062, glassMount: .02, glassTrim: .102, ceilingLightDrop: .327, ceilingLightHeight: .055,
  entrances: [
    { side: 'left', label: 'Cửa trái', z: 4.65 },
    { side: 'right', label: 'Cửa phải', z: 2.35 },
  ] as const,
  posts: [[-8.2, -6.2], [-8.2, 0], [-8.2, 6.2], [8.2, -6.2], [8.2, 0], [8.2, 6.2]] as const,
  postWidth: .85, postDepth: .78,
}
export const buildings: Building[] = [
  { id: 'alpha', label: 'ALPHA', ...alphaFootprint, floors: 7, style: 'alpha', roof: 0x83a059, trim: 0x465354 },
  { id: 'beta', label: 'BETA', ...mapped('way/550535281'), floors: 5, style: 'beta', roof: 0x585953, trim: 0x47624c, entrance: { side: 0, offset: -2 } },
  { id: 'delta', label: 'DELTA', ...mapped('way/1143860965'), floors: 5, style: 'academic', roof: 0xd58b71, trim: 0x648491, entrance: { side: 3, offset: 1.5 } },
  { id: 'epsilon', label: 'EPSILON', ...mapped('way/1442851243'), floors: 5, style: 'academic', roof: 0xdd8b6c, trim: 0x637d86, entrance: { side: 3, offset: 0 } },
  { id: 'gamma', label: 'GAMMA', ...mapped('way/1143860954'), floors: 5, style: 'academic', roof: 0xc3836b, trim: 0x4d6d77, entrance: { side: 1, offset: -1 } },
  ...([
    ['A', 550534422, 0xbd8f80, 0xd8d6ce, 1, 5], ['B', 550534423, 0x88a997, 0xca6840, 1, 5],
    ['C', 550534429, 0xbfc5be, 0xd86636, 3, 5], ['D', 550534430, 0xc7ccc1, 0xd96e3d, 3, 5],
    ['E', 550534425, 0xc4cdc8, 0xd7824c, 3, 5], ['F', 550534424, 0xc5ceca, 0xd77e49, 3, 5],
    ['G', 1143860959, 0xc9d4d0, 0xe5a644, 1, 5], ['H', 1143860960, 0xcbd5d0, 0xe2a344, 1, 5],
  ] as const).map(([letter, id, roof, trim, side, floors]): Building => ({
    id: 'dom-' + letter.toLowerCase(), label: 'DOM ' + letter,
    // HEDGES4: the clipped hedge against the south end wall of DOM C (mosaic 1622,3024 →
    // 1692,2940) lies 0.5 m inside OSM way/550534429, so the end wall stands 1.35 m short of it.
    ...(letter === 'C' ? trimEnd(mapped(`way/${id}`), 1.35) : mapped(`way/${id}`)), floors, style: 'dorm', roof, trim, entrance: { side, offset: 0 },
  })),
  // Road end of the arcade that crosses Căng tin 1 (CANTEEN4, pano86F); the hall's `openings` list it with the lake end.
  { id: 'service', label: 'CĂNG TIN 1', ...mapped('way/550534421'), floors: 1, style: 'service', roof: 0xd2d5d1, trim: 0xdd822b, entrance: { side: 2, offset: -13.85 } },
  { id: 'service-west', label: 'CĂNG TIN 2', ...westRoof, outline: westOutline, floors: 1, style: 'service', roof: 0xc6d2d2, trim: 0xd27219, entrance: westAccess[0] },
  // Topview's pano88 faces the low blue roof from the avenue side; pano81 faces the roadside glass kiosk.
  { id: 'clinic', label: 'PHÒNG Y TẾ', ...aerialFootprint([[430, 459], [443, 436], [459, 446], [446, 469]]),
    floors: 1, style: 'clinic', roof: 0x53677e, trim: 0xaa512f, entrance: { side: 0, offset: .58 } },
  { id: 'tpbank-atm', label: 'TPBank · LiveBank', ...aerialFootprint([[476.45, 727.7], [481.95, 731.7], [477.45, 737.7], [472.25, 733.7]]),
    floors: 1, style: 'atm', roof: 0x535750, trim: 0x714668 },
  { id: 'guardhouse', label: 'NHÀ BẢO VỆ', ...mapped('way/1147594071'), floors: 1, style: 'guard', roof: 0x899794, trim: 0x647c77, entrance: { side: 0, offset: 1 } },
  { id: 'vo-duong', label: 'VÕ ĐƯỜNG', ...martialPlan, floors: 1, style: 'martial', roof: 0xd8dad1, trim: 0x516860, entrance: { side: 2, offset: -12 - martialShift } },
  { id: 'dom-cafe', label: 'Twitter Bean Coffee', ...cafeFrame,
    outline: ([[-8.6, -5.28], [8.6, -5.28], [8.6, 5.28], [-8.6, 5.28]] as Ring).map(([x, z]) => world(x, z, cafeFrame)),
    floors: 1, style: 'cafe', roof: 0xcecebf, trim: 0xcc741d, entrance: { side: 0, offset: cafeDoorOffset } },
  { id: 'parking', label: 'KHU ĐỂ XE', ...quadFootprint(parkingShelter.map(([x, z]) => world(x, z, parkingGate)) as [Point, Point, Point, Point]), floors: 1, style: 'parking', roof: 0x2b8883, trim: 0x717f7b, entrance: { side: 3, offset: 0 } },
  { id: 'thinker-pavilion', label: 'NHÀ KÍNH SAU ALPHA', ...aerialFootprint([[530, 800], [556, 818], [545, 834], [519, 816]]), floors: 1, style: 'pavilion', roof: 0x8a8e88, trim: 0x49514e },
]

export const buildingDoorStandOff = 1.4
export type BuildingDoor = { id: string; building: string; at: Point; yaw: number; label?: string }
export const buildingDoors: BuildingDoor[] = buildings.flatMap((building): BuildingDoor[] => {
  if (building.style === 'alpha') return penrose.entrances.map(({ side, label, z }) => {
    const inward = side === 'left' ? 1 : -1
    const glass = penrose[side] + inward * (penrose.glassInset + penrose.glassMount)
    return {
      id: `${building.id}-${side}`, building: building.id, label,
      at: world(glass + inward * buildingDoorStandOff, z, building),
      yaw: building.turn + inward * Math.PI / 2,
    }
  })
  if (building.id === 'service-west') {
    return westAccess.map(({ side, offset }, index) => ({
      id: index === 0 ? building.id : building.id + (side === 1 ? '-se' : '-nw') + (offset < 0 ? '-mart' : '-mango'),
      building: building.id,
      label: side === 1 ? (offset < 0 ? 'Quầy bếp' : 'Mango chữ trắng') : (offset < 0 ? 'Mango Mini Mart' : 'Mango chữ vàng'),
      at: world((side === 1 ? 1 : -1) * (westHall.width / 2 + buildingDoorStandOff), offset, building),
      yaw: building.turn + side * Math.PI / 2,
    }))
  }
  if (!building.entrance) return []
  const { side, offset } = building.entrance, alongX = side % 2 === 0, sign = side < 2 ? 1 : -1
  const ring = building.outline.map(([x, z]) => local(x, z, building))
  let edge = -Infinity, yaw = building.turn + side * Math.PI / 2
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i], [u, v] = ring[(i + 1) % ring.length]
    const a = alongX ? x : z, b = alongX ? u : v
    if ((a > offset) === (b > offset)) continue
    const t = (offset - a) / (b - a), intersection = alongX ? z + t * (v - z) : x + t * (u - x)
    if (sign * intersection <= edge) continue
    edge = sign * intersection
    yaw = building.turn + side * Math.PI / 2 - Math.atan((alongX ? v - z : x - u) / (b - a))
  }
  const [x, z] = world(alongX ? offset : sign * edge, alongX ? sign * edge : offset, building)
  const nx = Math.sin(yaw), nz = Math.cos(yaw)
  return [{ id: building.id, building: building.id, at: [x + buildingDoorStandOff * nx, z + buildingDoorStandOff * nz], yaw: Math.atan2(nx, nz) }]
})

const senOsm = mapped('relation/15461686')
// The OSM chord crosses the boardwalk. Replace only the avenue/Alpha bank;
// the new waterline follows the photographed bank behind both landings.
const senOutline: Ring = [
  ...senOsm.outline.slice(0, 16),
  [143, 9], [154, 12.8], [164, 13.45], [175, 13.55], [186.5, 13.55],
  [195, 14.5], [205, 15.2], [214.7, 16.9], [226, 18.9], [233.4, 21.5],
  [241.7, 23.05], [246.1, 22.9], [251.8, 17.6], [257.01, 4.61], senOsm.outline[0],
]
const senSize: Point = [
  2 * Math.max(...senOutline.map(([x, z]) => Math.abs(local(x, z, senOsm)[0]))),
  2 * Math.max(...senOutline.map(([x, z]) => Math.abs(local(x, z, senOsm)[1]))),
]
export const lakes: Lake[] = [
  { id: 'sen', ...senOsm, size: senSize, outline: senOutline, holes: feature('relation/15461686').holes ?? [], tint: 0x60673f },
  pineBank,
  { id: 'south-pond', ...mapped('way/845086914'), tint: 0x659675, holes: [] },
  swanBank,
]

export const courts = [
  { id: 'football-1', type: 'football', ...mapped('way/569386679') },
  { id: 'football-2', type: 'football', ...mapped('way/544568432') },
  { id: 'football-3', type: 'football', ...aerialFootprint([[470, 111.8], [537.8, 162.9], [505.3, 197.6], [439.8, 150.4]]) },
  { id: 'football-4', type: 'football', ...aerialFootprint([[546.2, 171.8], [593.3, 236.4], [554.7, 264.4], [506.7, 199.3]]) },
  { id: 'basket-1', type: 'basket', ...mapped('way/1198407538') },
  { id: 'basket-2', type: 'basket', ...mapped('way/1198407539') },
  { id: 'volley', type: 'volley', ...mapped('way/1198407540') },
  // Locally registered to the four OSM corners of football-1 in the 4608 px Topview tiles.
  { id: 'workout', type: 'workout', ...quadFootprint([[188.83, 153.15], [200.91, 171.00], [194.57, 178.27], [181.45, 160.27]]) },
] as const

export const workoutTireAt: Point = [190.10, 161.37]
export const footballDivider = {
  ends: [fromTopview([541.33, 165.33]), fromTopview([508, 196])] as const,
  height: 4.3,
}

// No sports tag in OSM; this outline uses the same local registration as the neighboring workout turf.
// HEDGES4: the union of the shade-cloth roofs segmented on the 4608 px topview mosaic
// (corners 1729,3885 / 2064,4122 / 1940,4298 / 1605,4060). The old quad reached ≈3 m
// further south-west, over the cypress row along the road.
export const shadedCourts = [
  quadFootprint([[181.62, 152.86], [222.6, 120.63], [239.47, 142.07], [198.49, 174.3]]),
]

export const spawn = { at: world(4.5, 22, buildings[0]), yaw: buildings[0].turn }

function hill(center: Point, along: Point, size: Point, height: number, inner: number) {
  const at = fromTopview(center), axis = fromTopview(along)
  const turn = Math.atan2(at[1] - axis[1], axis[0] - at[0])
  return { at, size, turn, height, inner, cos: Math.cos(turn), sin: Math.sin(turn) }
}

export const pineHill = hill([374, 386], [398, 391], [47, 28], 2.85, .27)
export const cypressHill = hill([565, 470], [592, 462], [47, 34], 2.55, .25)
const pineBankEdges = pineCrest.map((a, i) => [a, pineCrest[(i + 1) % pineCrest.length]] as const)
const swanBankEdges = swanCrest.map((a, i) => [a, swanCrest[(i + 1) % swanCrest.length]] as const)
const hills = [pineHill, cypressHill]

const pineArrival = fromTopview([367, 413])
export const cypressArrival = fromTopview([550, 447])

// Grid-aligned patches replace only the coarse terrain around the photographed landforms.
export const hillTerrainPatches = [
  [-110, 40, 55, 195], // pine ridge and lake basin
  [-100, 20, -75, 25], // Swan basin and cypress mound
] as const

// The plinth is visible at (535,850) on the zoomed Topview tiles, behind Alpha.
export const thinkerBed = { at: fromTopview([535, 850]), size: [2.8, 2.45] as Point, turn: buildings[0].turn }
export const thinkerCourt = { at: world(-1.5, 2.1, thinkerBed), size: [26, 13.8] as Point, turn: thinkerBed.turn }
export const thinkerPlanters = (
  [[-9.2, 4.0], [6.3, 4.4], [-8.6, -3.1], [6.7, -3.0]] as const
).map(([u, v]) => ({ at: world(u, v, thinkerBed), size: [2.45, 1.8] as Point, turn: thinkerBed.turn }))
export const alphaShedParking = alphaParkingShed(buildings.find(building => building.style === 'parking')!, parkingGate)
export const parkedVehicles = [...parkingLayout.vehicles, ...alphaShedParking.vehicles]
const frontPlazaObstacles = parkingCollision([
  frontPlaza.lettering, frontPlaza.marker, frontPlaza.pole, frontPlaza.security,
  ...frontPlaza.gatePosts, ...frontPlaza.collapsible,
  ...frontPlaza.palms.map(at => ({ at, size: [.42, .42] as Point, turn: frontPlaza.turn })),
  ...frontPlaza.planters.map(([x, z]) => ({ at: world(x, z, buildings[0]), size: [1.22, .72] as Point, turn: buildings[0].turn })),
  ...[-1, 1].flatMap(side => [-1, 1].map(end => ({
    at: world(end * 5.56, side * 1.62, frontPlaza.shelter), size: [.12, .12] as Point, turn: frontPlaza.shelter.turn,
  }))),
])
const atmBuilding = buildings.find(building => building.id === 'tpbank-atm')!
export const courtFences = courtScreens(courts)
const inParkingObstacle = parkingCollision([
  ...courtFences,
  ...parkedVehicles.map(vehicle => vehicle.footprint),
  ...parkingLayout.canopies.flatMap(canopy => canopy.posts),
  ...alphaShedParking.solids,
  { ...ticketGateFence, at: world(...ticketGateFence.at, parkingGate), turn: parkingGate.turn },
  ...ticketGatePalms.map(([u, v]) => ({ at: world(u, v, parkingGate), size: [.42, .42] as Point, turn: parkingGate.turn })),
  ...academicLightBoxes,
  { ...atmPlanter, at: world(...atmPlanter.at, atmBuilding), turn: atmBuilding.turn },
])

function landmarkAtDoor(details: Omit<Location, 'at' | 'arrival' | 'yaw'>, doorId = details.id): Location {
  const { at, yaw } = buildingDoors.find(door => door.id === doorId)!
  return { ...details, at, yaw, arrival: [at[0] + 4.8 * Math.sin(yaw), at[1] + 4.8 * Math.cos(yaw)] }
}

const atmAt = atmBuilding.at, atmArrival = fromTopview([469.4, 730.5])

export const landmarks: Location[] = [
  landmarkAtDoor({ id: 'alpha', name: 'Tòa Alpha', group: 'Giảng đường', icon: 'α', description: 'Tòa Hiệu bộ và sảnh Penrose, có cửa vào Alpha ở cả hai bên lối xuyên.' }, 'alpha-left'),
  { id: 'sen', name: 'Hồ Sen', group: 'Thiên nhiên', at: lotusFishing.at, yaw: .13, icon: '✿', range: 8, description: 'Hồ bên Đường 30m có lối gỗ cong trên mặt nước và thảm lá súng xen hoa hồng. Tới đây để thử câu cá.' },
  { id: 'avenue', name: 'Đường 30m', group: 'Tham quan', at: [-12, 24], yaw: -1.41, icon: '↟', description: 'Trục lát gạch chạy xuyên khuôn viên, nối các giảng đường, hồ nước và ký túc xá.' },
  { id: 'gate', name: 'Cổng chính', group: 'Tham quan', at: fromTopview([485.5, 934.2]), arrival: frontPlaza.arrival, yaw: frontPlaza.turn - Math.PI / 2, icon: '⌂', description: 'Lối từ Đường N16 qua sân gạch và hàng cọ trước Alpha. Cổng soát vé nhà xe nằm riêng ở phía sân thể thao.' },
  ...parkingLayout.sites.map(site => site.id === 'gate-parking'
    ? { ...site, at: parkingGate.at, arrival: world(0, 7, parkingGate) }
    : site).map(({ id, title, at, arrival }): Location => ({
    id, name: title, at, arrival, group: 'Bãi xe', icon: 'P', range: 9,
    yaw: Math.atan2(arrival[0] - at[0], arrival[1] - at[1]),
    description: id === 'electric-shuttle' ? 'Điểm dừng xe điện trước sân The Thinker.' : 'Chỗ đỗ xe và lối đi bộ trong khuôn viên.',
  })),
  landmarkAtDoor({ id: 'parking', name: 'Nhà xe gần cổng · Alpha', group: 'Bãi xe', icon: 'P', description: 'Mái che để xe gần cổng soát vé phía Alpha, có lối đi bộ vào nhà xe.' }),
  landmarkAtDoor({ id: 'beta', name: 'Tòa Beta', group: 'Giảng đường', icon: 'β', description: 'Tòa giảng đường với mặt đứng phủ dây leo, sảnh trống đồng và phòng Blackbox.' }),
  landmarkAtDoor({ id: 'delta', name: 'Tòa Delta', group: 'Giảng đường', icon: 'δ', description: 'Thư viện ở tầng 1 và 2. Từ sảnh chính đi thẳng tới giếng trời thứ hai, cửa kính bên phải cạnh quầy mượn trả. Delta còn có Trung tâm khởi nghiệp và các phòng học.' }),
  landmarkAtDoor({ id: 'epsilon', name: 'Tòa Epsilon', group: 'Giảng đường', icon: 'ε', description: 'Dãy hành lang sáng màu hướng về hồ nhỏ; tour giới thiệu cả phòng diễn án bộ môn Luật.' }),
  landmarkAtDoor({ id: 'gamma', name: 'Tòa Gamma', group: 'Giảng đường', icon: 'γ', description: 'Tòa học tập ở đầu tây của trục chính, với sảnh và hội trường trong tour.' }),
  { id: 'sung', name: 'Hồ Súng', group: 'Thiên nhiên', at: pineBank.at, arrival: pinePromenade[3], yaw: -2.27, range: 63, icon: '≈', description: 'Hồ dài cạnh Đồi Thông và ký túc xá, có lối dạo sát kè đá, cọc xích sẫm và từng cụm lá súng.' },
  { id: 'thien-nga', name: 'Hồ Thiên Nga', group: 'Thiên nhiên', at: swanBank.at, infoAt: swanFeed, arrival: swanFeed, yaw: .96, range: 18, icon: '≈', description: 'Hồ bầu dục cạnh Đồi Tùng, giữa Epsilon và Delta, có đài phun nước, chữ FPTU và lối dạo ven bờ.' },
  { id: 'south-pond', name: 'Ao phía nam', group: 'Thiên nhiên', at: lakes[2].at, arrival: [39, 193], yaw: 3.1, icon: '≈', description: 'Ao ngoài rìa nam khuôn viên; quan sát từ lối đi phía trong trường.' },
  { id: 'meta', name: 'Cầu Meta', group: 'Thiên nhiên', at: metaAxis[0], yaw: -.63, icon: '∩', description: 'Cầu gỗ cong trên Hồ Sen, nối hai đầu cùng bờ Đường 30m và ôm một vụng nước nhỏ.' },
  { id: 'doi-tung', name: 'Đồi Tùng', group: 'Thiên nhiên', at: cypressHill.at, arrival: cypressArrival, yaw: .23, range: 22, icon: '▲', description: 'Những hàng tùng và phiến đá nhỏ lên đồi tượng Self Made Man, cạnh Hồ Thiên Nga.' },
  { id: 'doi-thong', name: 'Đồi Thông', group: 'Thiên nhiên', at: pineHill.at, arrival: pineArrival, yaw: 1.08, range: 24, icon: '▲', description: 'Sườn cỏ có thông cao và lối gạch uốn quanh đầu Hồ Súng cạnh ký túc xá. Có thể đi từ lối gạch lên sống đồi.' },
  { id: 'rung-truc', name: 'Rừng Trúc', group: 'Thiên nhiên', at: bambooWalk[0], yaw: .645, range: 17, icon: '♧', description: 'Lối gạch bằng phẳng dưới hai hàng trúc giữa Gamma và Căng tin 2.' },
  { id: 'thinker', name: 'The Thinker', group: 'Điêu khắc', at: thinkerBed.at, arrival: world(1.65, 4.6, thinkerBed), yaw: thinkerBed.turn, icon: '◆', description: 'Người suy tư bằng đồng sẫm của Auguste Rodin, trên bệ đá giữa sân dải cỏ phía sau Alpha, cạnh nhà kính.' },
  { id: 'monkeys', name: 'Four Wise Monkeys', group: 'Điêu khắc', at: monkeyBench.at, arrival: world(0, 3.65, monkeyBench), yaw: monkeyBench.turn, icon: '◆', description: 'Ba chú khỉ bằng đồng bịt tai, bịt mắt, che miệng; chỗ thứ tư trên ghế để người xem nhập vai.' },
  { id: 'self', name: 'Self Made Man', group: 'Điêu khắc', at: fromTopview([565, 473]), arrival: fromTopview([552, 476]), yaw: -.21, icon: '◆', description: 'Tác phẩm của Bobbie Carlyle trên đồi Delta: một người đang tự dùng búa và đục tạc mình ra khỏi khối đá.' },
  { id: 'frogs', name: 'Vườn Cóc Tiến sĩ', group: 'Điêu khắc', at: frogCourt.at, arrival: frogEntry, yaw: frogGarden.face, icon: '◆', description: 'Linh vật Cóc Tiến sĩ trắng ngà đội mũ tốt nghiệp giữa ô sỏi, giàn hoa trắng và các luống cây sát DOM A.' },
  ...buildings.filter(building => building.style === 'dorm').map(({ id, label }) => landmarkAtDoor({
    id, name: `Ký túc xá · ${label}`, group: 'Sinh viên', icon: '⌂',
    description: 'Đi thẳng tới cửa để xem các phòng ở và khu giặt là của ký túc xá.',
  })),
  landmarkAtDoor({
    id: 'dom-cafe', name: 'Twitter Bean Coffee', group: 'Sinh viên', icon: '☕',
    description: 'Quán kính dưới đầu mái dài đối diện DOM A. Có thể ngồi ở hiên hoặc đi thẳng đến cửa kính để vào quán.',
  }),
  { id: 'tpbank-atm', name: 'ATM TPBank · LiveBank', group: 'Sinh viên', icon: '▣', at: atmAt, arrival: atmArrival, range: 6,
    yaw: Math.atan2(atmArrival[0] - atmAt[0], atmArrival[1] - atmAt[1]),
    description: 'Kiosk ATM kính tím và cam ở lề đường gần Twitter Beans Coffee. Đây là điểm tham quan, không thực hiện giao dịch.' },
  landmarkAtDoor({ id: 'clinic', name: 'Phòng y tế', group: 'Sinh viên', icon: '+',
    description: 'Tòa mái thấp có dấu chữ thập đỏ, cạnh Căng tin 1 và Đường 30m. Đi thẳng tới cửa để vào khu tiếp nhận.' }),
  // The map pin and arrival stay at the arcade's road opening; the place card (and its seat button) covers the hall.
  { ...landmarkAtDoor({
    id: 'service', name: 'Căng tin 1 · Khu dịch vụ', group: 'Sinh viên', icon: '☕',
    description: 'Nhà ăn thoáng, hàng hiên xuyên nhà mở ra phía đường và phía hồ. Đi thẳng vào tới quầy Highlands và cửa Siêu thị AnViet Mart, Hair Salon, Phòng thiền.',
  }), infoAt: buildings.find(building => building.id === 'service')!.at, range: 31 },
  { ...landmarkAtDoor({
    id: 'service-west', name: 'Căng tin 2', group: 'Sinh viên', icon: '☕',
    description: 'Từ đường gạch bên hàng trúc, đi qua khoảng trống ở đầu lan can cạnh quầy bếp hoặc Mango chữ trắng. Phía sân xe cũng có hai lối ở hai đầu lan can.',
  }), infoAt: westRoof.at, range: 37 },
  { id: 'waste-yard', name: 'Khu xử lý rác', group: 'Tham quan', at: [110, 200.5], arrival: [110, 197.4], yaw: Math.PI, icon: '♻', range: 12,
    description: 'Khu kỹ thuật phía sau khung thành sân bóng 1. Lối đất dẫn từ hai nhà mái tôn qua sân lưới đến các bể xử lý.' },
  { id: 'football-1', name: 'Sân bóng 1', group: 'Thể thao', at: courts[0].at, yaw: courts[0].turn, icon: '⚽', description: 'Sân cỏ ở mép đường công cộng, ngay cạnh khu xà tập ngoài trời.' },
  { id: 'football-2', name: 'Sân bóng 2', group: 'Thể thao', at: courts[1].at, yaw: courts[1].turn, icon: '⚽', description: 'Sân cỏ nằm sâu hơn trong khuôn viên, giữa sân bóng 1 và các dãy ký túc xá.' },
  { id: 'football-3', name: 'Sân bóng 3', group: 'Thể thao', at: courts[2].at, yaw: courts[2].turn, icon: '⚽', description: 'Một trong hai sân cỏ ở đầu xa Alpha, đối diện khu ký túc xá qua Đường 30m.' },
  { id: 'football-4', name: 'Sân bóng 4', group: 'Thể thao', at: courts[3].at, yaw: courts[3].turn, icon: '⚽', description: 'Sân liền sân số 3. Hai sân xuất hiện cùng nhau trong một cảnh flycam của tour.' },
  { id: 'basket', name: 'Bóng rổ & bóng chuyền', group: 'Thể thao', at: courts[5].at, yaw: -.8, icon: '◉', description: 'Hai sân bóng rổ và một sân bóng chuyền ngoài trời sơn xanh, sát đường ngoài và đầu đông Alpha.' },
  { id: 'workout', name: 'Street Work Out', group: 'Thể thao', at: courts[7].at, yaw: courts[7].turn, icon: '⚑', description: 'Sân cỏ kẻ sọc với xà vàng, sát sân bóng 1 về phía Alpha.' },
  landmarkAtDoor({ id: 'vo-duong', name: 'Võ đường', group: 'Thể thao', icon: '武', description: 'Nhà tập võ mái trắng nằm giữa sân bóng và Đường 30m. Tour đưa vào ba gian Võ đường 1, 2 và 3 với khung thoáng và sàn thảm.' }),
]

export function local(x: number, z: number, f: Footprint): Point {
  const c = Math.cos(f.turn), s = Math.sin(f.turn), dx = x - f.at[0], dz = z - f.at[1]
  return [dx * c - dz * s, dx * s + dz * c]
}
export function world(x: number, z: number, f: Footprint): Point {
  const c = Math.cos(f.turn), s = Math.sin(f.turn)
  return [f.at[0] + x * c + z * s, f.at[1] - x * s + z * c]
}
export function inBox(x: number, z: number, f: Footprint, pad = 0) {
  const c = Math.cos(f.turn), s = Math.sin(f.turn), dx = x - f.at[0], dz = z - f.at[1]
  return Math.abs(dx * c - dz * s) < f.size[0] / 2 + pad && Math.abs(dx * s + dz * c) < f.size[1] / 2 + pad
}
export function inRing(x: number, z: number, ring: Ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j]
    if ((a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])) inside = !inside
  }
  return inside
}
function nearRing(x: number, z: number, ring: Ring, radius: number) {
  const r2 = radius * radius
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if (lineDistanceSq(x, z, ring[j], ring[i]) < r2) return true
  return false
}
export function inFootprint(x: number, z: number, f: Footprint, pad = 0) {
  return inBox(x, z, f, pad + .04) && (!f.outline || inRing(x, z, f.outline) || pad > 0 && nearRing(x, z, f.outline, pad))
}
export function inLake(x: number, z: number, f: Lake, pad = 0) {
  if (!inBox(x, z, f, Math.max(0, pad) + .04)) return false
  const edge = pad !== 0 && nearRing(x, z, f.outline, Math.abs(pad))
  if (pad > 0 ? !edge && !inRing(x, z, f.outline) : edge || !inRing(x, z, f.outline)) return false
  for (const hole of f.holes) {
    const insideHole = inRing(x, z, hole), nearHole = pad !== 0 && nearRing(x, z, hole, Math.abs(pad))
    if (pad < 0 ? insideHole || nearHole : insideHole && !nearHole) return false
  }
  return true
}
const metaBounds = {
  west: Math.min(...metaBridge.outline.map(p => p[0])), east: Math.max(...metaBridge.outline.map(p => p[0])),
  north: Math.min(...metaBridge.outline.map(p => p[1])), south: Math.max(...metaBridge.outline.map(p => p[1])),
}
export function onMetaBridge(x: number, z: number, margin = 0) {
  const r = metaBounds
  if (x < r.west - margin || x > r.east + margin || z < r.north - margin || z > r.south + margin) return false
  const inside = inRing(x, z, metaBridge.outline)
  return margin > 0 ? inside || nearRing(x, z, metaBridge.outline, margin) :
    inside && (margin === 0 || !nearRing(x, z, metaBridge.outline, -margin))
}
export function metaSample(t: number) {
  const d = t * metaBridge.length
  let i = 1
  while (i < metaDistances.length - 1 && d > metaDistances[i]) i++
  const a = metaStations[i - 1], b = metaStations[i], s = (d - metaDistances[i - 1]) / (metaDistances[i] - metaDistances[i - 1])
  const mix = (x: number, y: number) => x + (y - x) * s
  const point = (p: Point, q: Point): Point => [mix(p[0], q[0]), mix(p[1], q[1])]
  return { p: point(a.p, b.p), inside: point(a.inside, b.inside), outside: point(a.outside, b.outside), y: mix(a.y, b.y) }
}
function metaHeight(x: number, z: number) {
  let distance = Infinity, y = 0
  for (let i = 1; i < metaStations.length; i++) {
    const a = metaStations[i - 1], b = metaStations[i]
    const dx = b.p[0] - a.p[0], dz = b.p[1] - a.p[1]
    const t = Math.max(0, Math.min(1, ((x - a.p[0]) * dx + (z - a.p[1]) * dz) / (dx * dx + dz * dz)))
    const d = (x - a.p[0] - t * dx) ** 2 + (z - a.p[1] - t * dz) ** 2
    if (d < distance) { distance = d; y = a.y + (b.y - a.y) * t }
  }
  return y
}
// The lateral wings and glazing are solid; the full-length gap has only six posts.
export function inPenroseOpening(x: number, z: number, pad: number) {
  const [u, v] = local(x, z, buildings[0])
  const inset = penrose.glassInset + penrose.glassMount + penrose.glassTrim + pad
  return u > penrose.left + inset && u < penrose.right - inset &&
    !penrose.posts.some(([px, pz]) =>
      Math.abs(u - px) < penrose.postWidth / 2 + pad && Math.abs(v - pz) < penrose.postDepth / 2 + pad)
}

export function canWalk(x: number, z: number) {
  if (!inRing(x, z, campusBoundary) && !inRing(x, z, frontPlaza.outline) &&
    !inRing(x, z, frontPlaza.gateApron) && !inRing(x, z, frontPlaza.apron)) return false
  if (yardBlocked(x, z, inBox) || landscapeCollision(x, z, .48)) return false
  for (const b of buildings) {
    if (b.style === 'parking') continue // Open shelter: the shared parking index contains only its physical obstacles.
    if (b.style === 'service') {
      if (canteenBlocked(x, z, b)) return false
      continue
    }
    if (b.style !== 'martial') {
      if (inFootprint(x, z, b, .48) && (b.style !== 'alpha' || !inPenroseOpening(x, z, .48))) return false
      continue
    }
    if (!inBox(x, z, b, .48)) continue
    const [u, v] = local(x, z, b), edge = b.size[0] / 2 - martialPostInset, spacing = 2 * edge / martialPostDivisions
    const column = Math.round((u + edge) / spacing) * spacing - edge
    if (Math.abs(u - column) < .48 && Math.abs(Math.abs(v) - b.size[1] / 2 + martialPostInset) < .48) return false
  }
  if (inBox(x, z, thinkerBed, .48) || thinkerPlanters.some(planter => inBox(x, z, planter, .48))) return false
  if (inGardenObstacle(x, z)) return false
  if (lineDistanceSq(x, z, ...footballDivider.ends) < .48 ** 2) return false
  if (inParkingObstacle(x, z) || frontPlazaObstacles(x, z) || cafeCollision(x, z)) return false
  for (const lake of lakes) {
    if (inLake(x, z, lake, lake.id === 'sen' ? lotusBankWidth + .05 : lake === pineBank || lake === swanBank ? .42 : .15)) {
      return lake.id === 'sen' && onMetaBridge(x, z, -.22)
    }
  }
  return true
}
export function walkHeight(x: number, z: number) {
  for (const hall of canteenPlacements) {
    if (!inBox(x, z, hall.building, 2)) continue
    if (inFootprint(x, z, hall.building)) return hall.base + canteenFloor
    if (hall.hall.west) {
      const [u, v] = local(x, z, hall.plan)
      const distance = Math.abs(u) - hall.hall.size[0] / 2
      if (distance >= 0 && distance < westHall.apron &&
          hall.hall.openings.some(({ side, from, to }) => side * u > 0 && v >= from && v <= to)) {
        return hall.base + canteenFloor * (1 - distance / westHall.apron)
      }
      continue
    }
    const { across, out } = hall.doorway(x, z)
    if (Math.abs(across) < hall.hall.doorHalf + .32 && out >= 0 && out < 1.86) return hall.base + .155
  }
  const alpha = buildings[0]
  if (inFootprint(x, z, alpha)) {
    const [u, v] = local(x, z, alpha)
    if (u > penrose.left && u < penrose.right) {
      return u > penrose.left + penrose.tileInset && u < penrose.right - penrose.tileInset &&
        v > penrose.tileBack && v < penrose.tileFront ? penrose.tile : penrose.slab
    }
  }
  if (inBox(x, z, cafeFrame, 7.5)) {
    if (inRing(x, z, cafePaving)) return cafeSlab
    for (const step of cafeStepBounds) if (inBox(x, z, step)) return step.height
  }
  return onMetaBridge(x, z) ? metaHeight(x, z) : groundHeight(x, z)
}
export function groundHeight(x: number, z: number) {
  if (inBox(x, z, swanBank) && inRing(x, z, swanBank.outline)) {
    let edge = 9
    for (const [a, b] of swanBankEdges) edge = Math.min(edge, lineDistanceSq(x, z, a, b))
    const distance = Math.sqrt(edge)
    return (swanWaterY - .055) * Math.min(distance / swanBankWidth, 1) - .59 * Math.max(0, distance - swanBankWidth)
  }
  if (inBox(x, z, pineBank) && inRing(x, z, pineBank.outline)) {
    let edge = 5.29
    for (const [a, b] of pineBankEdges) edge = Math.min(edge, lineDistanceSq(x, z, a, b))
    return (pineBankWaterY - .035) * Math.sqrt(edge) / pineBankWidth
  }
  let height = 0
  for (const { at, size, height: crest, inner, cos, sin } of hills) {
    const dx = x - at[0], dz = z - at[1]
    if (Math.abs(dx) >= size[0] / 2 || Math.abs(dz) >= size[0] / 2) continue
    const q = (2 * (dx * cos - dz * sin) / size[0]) ** 2 + (2 * (dx * sin + dz * cos) / size[1]) ** 2
    if (q >= 1) continue
    const t = Math.min(1, (1 - Math.sqrt(q)) / (1 - inner))
    height += crest * t * t * (3 - 2 * t)
  }
  return height
}
// Open canteen halls: rails along the shell except the doorway and open stretches, then the hall's own furniture.
const hallRadius = .33, hallHeadroom = 1.29
function canteenBlocked(x: number, z: number, b: Building) {
  if (!inBox(x, z, b, .52)) return false
  const hall = canteenPlacements.find(item => item.building === b)!
  const inside = inFootprint(x, z, b), { across, out } = hall.doorway(x, z), [u, v] = local(x, z, hall.plan)
  const open = !hall.hall.west && Math.abs(across) < hall.hall.doorHalf && Math.abs(out) < 1.2 ||
    hall.hall.openings.some(({ side, from, to }) => u * side > hall.hall.size[0] / 2 - 2 && v > from + hallRadius && v < to - hallRadius)
  if (!open && (inside ? nearRing(x, z, b.outline, hallRadius) : inFootprint(x, z, b, .48))) return true
  if (!inside) return false
  return hall.colliders.some(({ footprint: [x1, z1, x2, z2], bottom, top }) => bottom < hallHeadroom && top > 0 &&
    u > x1 - hallRadius && u < x2 + hallRadius && v > z1 - hallRadius && v < z2 + hallRadius)
}

export type CanteenPlacement = {
  hall: CanteenHall; building: Building; base: number; colliders: readonly Collider[]
  /** Hall-local frame in world space: `world(x, z, frame)` places hall coordinates on the map. */
  frame: Footprint
  /** Furniture coordinates. The tour frame above registers each panorama independently of the furniture origin. */
  plan: Footprint
  doorway(x: number, z: number): { across: number; out: number }
}
export const canteenPlacements: readonly CanteenPlacement[] = canteenHalls.map(hall => {
  const building = buildings.find(item => item.id === hall.building)!
  const door = buildingDoors.find(item => item.building === hall.building)!
  const nx = Math.sin(door.yaw), nz = Math.cos(door.yaw)
  const ex = door.at[0] - nx * buildingDoorStandOff, ez = door.at[1] - nz * buildingDoorStandOff
  const [ox, oz] = hall.origin
  const plan = { at: building.at, size: hall.size, turn: building.turn + (hall.west ? Math.PI : Math.PI / 2) }
  return {
    hall, building, base: groundHeight(...building.at), colliders: hall.colliders, plan,
    frame: hall.west ? { ...plan, at: world(ox, oz, plan) } : { at: world(ox, oz, building), size: building.size, turn: building.turn + Math.PI },
    doorway: (x, z) => ({ across: (x - ex) * nz - (z - ez) * nx, out: (x - ex) * nx + (z - ez) * nz }),
  }
})
const rounded = (value: number) => Math.round(value * 1000) / 1000
const placeHallPoint = (hall: CanteenPlacement, [x, z]: Point): Point => world(x, z, hall.plan).map(rounded) as unknown as Point
/** Every chair in both canteen halls, multiplayer-authoritative like the Twitter Bean terrace. */
export const canteenSeats: readonly Seat[] = canteenPlacements.flatMap(hall => hall.hall.seats.map(seat => {
  const [x, z] = placeHallPoint(hall, [seat.at[0], seat.at[2]])
  return { ...seat, at: [x, rounded(hall.base + canteenFloor + seat.at[1]), z] as const, yaw: rounded(seat.yaw + hall.plan.turn), stand: placeHallPoint(hall, seat.stand) }
}))
export const outdoorSeats: readonly Seat[] = [...domCafe.seats, ...canteenSeats]
/** Shop doors inside the halls; standing in range shows "Vào …" for that shop. */
export const canteenShopLinks: readonly RoomLink[] = canteenPlacements.flatMap(hall => hall.hall.links.map(link => ({
  ...link, at: placeHallPoint(hall, link.at), yaw: rounded(link.yaw + hall.plan.turn),
})))
export const canteenInfoSpots: readonly Location[] = canteenPlacements.flatMap(hall => hall.hall.infoSpots.map(spot => ({
  ...spot, at: placeHallPoint(hall, spot.at),
})))
export function closestCanteenShopLink(x: number, z: number, target?: string) {
  let closest: RoomLink | undefined, best = Infinity
  for (const link of canteenShopLinks) {
    if (target !== undefined && link.room !== target) continue
    const distance = (x - link.at[0]) ** 2 + (z - link.at[1]) ** 2
    if (distance <= link.range ** 2 && distance < best) { closest = link; best = distance }
  }
  return closest
}
export function lineDistanceSq(x: number, z: number, a: Point, b: Point) {
  const dx = b[0] - a[0], dz = b[1] - a[1], px = x - a[0], pz = z - a[1], n = dx * dx + dz * dz
  if (!n) return px * px + pz * pz
  const t = Math.max(0, Math.min(1, (px * dx + pz * dz) / n))
  return (px - t * dx) ** 2 + (pz - t * dz) ** 2
}
