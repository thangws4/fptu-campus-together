import {
  avenue, bambooWalk, buildingDoors, buildings, campusBoundary, courts, cypressArrival, cypressHill, domCafe, frogGarden, frontPlaza, fromTopview,
  inBox, inFootprint, inLake, inRing, lakes, landmarks, lineDistanceSq, local, lotusBankWidth, onMetaBridge,
  offsetRing, parkingGate, parkingLayout, paths, pavedAreas, pineHill, shadedCourts, thinkerCourt, world, type Ring,
} from './campus-layout.ts'
import { wasteYard, yardBlocked } from './waste-yard-layout.ts'
import { westRailBamboo } from './canteen-halls.ts'
import { ticketGatePalms } from './buildings/site-fixtures.ts'

export type Point = readonly [number, number]
/** low-boxwood: dark clipped box; flowering: clipped bed with flower heads; duranta: bright
 *  yellow-green clipped band; court-wall: tall green wall between shade bays; shrub-bed: broad leafy bed. */
export type HedgeStyle = 'low-boxwood' | 'flowering' | 'duranta' | 'court-wall' | 'shrub-bed'
export type TreeStyle = 'canopy' | 'cypress'
export type HedgeRow = {
  kind: 'hedge'
  id: string
  points: readonly Point[]
  width: number
  height: number
  style: HedgeStyle
  closed?: boolean
  /** Kerbed bed standing on paving. */
  planter?: boolean
  /** Planted on the bank top of Hồ Thiên Nga, between the crest and the waterline. */
  lakeBank?: boolean
  pano: readonly number[]
}
/** Kerb height and overhang of a planter row. */
export const planterKerb = { height: .26, margin: .15 }

// The six shade-cloth bays north of Hồ Thiên Nga in 1024 px topview frame units: the roofs
// were segmented on the 4608 px mosaic (bay C is vine covered and traced by hand).
export const swanShadeBays: readonly Ring[] = [
  [[501.8, 304.2], [532.3, 282.1], [543.8, 298.1], [513.4, 320.1]],
  [[516.2, 324.2], [546.4, 302.3], [558.0, 318.3], [527.9, 340.3]],
  [[541.3, 277.1], [564.2, 271.3], [567.8, 287.3], [548.2, 296.4]],
  [[551.6, 299.6], [569.7, 291.7], [577.3, 308.8], [559.2, 316.8]],
  [[569.8, 265.9], [606.3, 258.1], [610.9, 279.6], [574.4, 287.4]],
  [[574.9, 289.7], [611.7, 282.4], [616.0, 303.7], [579.2, 311.1]],
]
let bayOutlines: Ring[] | undefined
/** World outlines of `swanShadeBays` (built lazily: campus-layout imports this module). */
export function swanShadeBayOutlines(): readonly Ring[] {
  return bayOutlines ??= swanShadeBays.map(ring => ring.map(fromTopview))
}
export type TreeRow = {
  kind: 'trees'
  id: string
  points: readonly Point[]
  spacing: number
  size: number
  style: TreeStyle
  pano: readonly number[]
  layers?: number
  spread?: number
  gaps?: readonly Point[]
  /** Fraction of the surveyed row to retain. The source topview has open gaps between crowns. */
  density?: number
}
export type LandscapeRow = HedgeRow | TreeRow

// HEDGES4: every row below is traced on the 4608 px topview mosaic
// (`reference/topview/mosaic-4608.jpg`, `tools/topview-grid.py`) and checked against the
// listed tour panos. Rows sit on grass or on the bank top of Hồ Thiên Nga (`lakeBank`); a
// `planter` row is a kerbed bed that stands on paving, like the real beds between the
// Epsilon road and its parking strip. Real hedges that the game ground cannot hold yet
// are listed in docs/fidelity-audit.md instead of being moved off the evidence.
export const landscapeRows: readonly LandscapeRow[] = [
  // Pano22 front: tall green walls between the shade-cloth bays north of Hồ Thiên Nga.
  // They line the aisles and stop where the bay walks cross between them.
  { kind: 'hedge', id: 'bays-ab-aisle-west', points: [[-94.86, -6.81], [-101.62, -26.02]], width: .55, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-ab-aisle-east', points: [[-92.68, -7.27], [-99.51, -26.59]], width: .55, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-bd-1', points: [[-99.23, -28.82], [-94.2, -30.02]], width: .8, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-bd-2', points: [[-91.33, -30.71], [-89.41, -31.17]], width: .8, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-cd', points: [[-101.15, -30.04], [-102.67, -41.04]], width: .8, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-df-1', points: [[-101.13, -43.15], [-97.44, -43.18]], width: .85, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-df-2', points: [[-94.5, -43.21], [-91.79, -43.24]], width: .85, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-ce', points: [[-114.5, -44.61], [-103.63, -43.78]], width: .85, height: 1.9, style: 'court-wall', pano: [22] },
  { kind: 'hedge', id: 'bays-ef', points: [[-102.24, -45.21], [-100.5, -65.67]], width: 1, height: 1.9, style: 'court-wall', pano: [22] },
  // Pano22 right/front: flowering bed along the plaza walk beside the western bays.
  { kind: 'hedge', id: 'swan-plaza-flowering', points: [[-92.01, -6.39], [-88.87, -6.26], [-86.1, -6.23], [-83.32, -7.12], [-80.57, -7.9], [-78.43, -8.85]], width: .9, height: .8, style: 'flowering', planter: true, pano: [22] },
  // Pano73 right, pano66 front: the clipped band on the bank top around Hồ Thiên Nga.
  // Gaps: the two water steps and the FPTU plaza frontage.
  { kind: 'hedge', id: 'swan-bank-north-1', points: [[-75.86, -10.1], [-76.86, -12.05], [-77.92, -14.81]], width: .95, height: .75, style: 'duranta', lakeBank: true, pano: [22, 66, 73] },
  { kind: 'hedge', id: 'swan-bank-north-2', points: [[-79.33, -18.48], [-82.4, -28.12], [-82.92, -30.7], [-83.71, -38.37], [-83.68, -41.01], [-82.74, -48.58], [-82.17, -50.52], [-79.71, -54.49], [-78.73, -55.45], [-75.19, -57.37]], width: .95, height: .75, style: 'duranta', lakeBank: true, pano: [22, 66, 73] },
  { kind: 'hedge', id: 'swan-bank-east', points: [[-75.16, -57.27], [-73.73, -57.62], [-68.48, -57.79], [-59.59, -57], [-57.2, -56.59], [-50.24, -54.97], [-47.97, -54.22], [-41.77, -51.51], [-33.22, -46.76], [-31.31, -45.37], [-26.55, -40.91], [-25.19, -39.25], [-21.99, -33.96]], width: .75, height: .75, style: 'duranta', lakeBank: true, pano: [22, 66, 73] },
  { kind: 'hedge', id: 'swan-bank-south-1', points: [[-21.81, -34.05], [-20.99, -32.02], [-20.33, -29.21]], width: .8, height: .75, style: 'duranta', lakeBank: true, pano: [22, 66, 73] },
  { kind: 'hedge', id: 'swan-bank-south-2', points: [[-19.37, -22.26], [-19.87, -16.86], [-20.27, -14.46], [-22.02, -7.09], [-22.82, -4.92], [-25.68, 0.34], [-26.81, 1.87], [-30.51, 5.55], [-31.85, 6.57], [-35.97, 8.8]], width: .8, height: .75, style: 'duranta', lakeBank: true, pano: [22, 66, 73] },
  { kind: 'hedge', id: 'swan-bank-west', points: [[-36.05, 8.62], [-37.51, 9.03], [-42.35, 9.32], [-48.13, 8.92], [-49.91, 8.47], [-58.3, 5.24]], width: .75, height: .75, style: 'duranta', lakeBank: true, pano: [22, 66, 73] },
  // Pano73 right: kerbed palm beds between the Epsilon road and the parking strips,
  // and the shrub beds along the south front of Epsilon and the west front of Delta.
  { kind: 'hedge', id: 'epsilon-road-bed-north', points: [[-71.34, -69.38], [-50.89, -63.32]], width: 2.6, height: .55, style: 'shrub-bed', planter: true, pano: [73] },
  { kind: 'hedge', id: 'epsilon-road-bed-south', points: [[-38.96, -58.45], [-18.94, -49.6]], width: 2.2, height: .55, style: 'shrub-bed', planter: true, pano: [73] },
  { kind: 'hedge', id: 'epsilon-south-shrub-bed', points: [[-9.63, -78.75], [-0.52, -105.45]], width: 4, height: 1.2, style: 'shrub-bed', pano: [73, 66] },
  { kind: 'hedge', id: 'delta-west-shrub-bed', points: [[18.85, -30.58], [25.11, -27.13], [30.62, -23.38], [34.52, -20.9]], width: 3, height: 1.2, style: 'shrub-bed', pano: [66] },
  // Pano108: clipped hedge against the south end wall of DOM C; pano100: hedge along the
  // south-west side of the concrete walk north of Street Workout.
  { kind: 'hedge', id: 'dom-c-south-hedge', points: [[72.94, 134.83], [70.24, 130.99], [67.59, 127.42]], width: 1.2, height: .9, style: 'duranta', pano: [108] },
  { kind: 'hedge', id: 'workout-path-hedge', points: [[192.02, 135.6], [198.83, 130.07], [205.99, 124.24], [213.02, 118.39], [216.29, 115.38]], width: 1, height: 1, style: 'low-boxwood', pano: [100] },
  // Pano81L/B: a clipped band lines the lawn across the road from the ATM. 81L sees it from
  // az 299° (14.9 m) to the stepping-stone gap at 268° and on past 237° (7 m); 81B follows it to the
  // corner at 159° (17.3 m). The game carriageway sits about 3 m north-east of the mosaic road, so
  // both runs follow the lawn edge of the game road and stop short of its paved mouth to the west path.
  { kind: 'hedge', id: 'atm-lawn-hedge-north', points: [[111.95, 76.2], [114.92, 79.74], [117.32, 83.52]], width: .9, height: .85, style: 'low-boxwood', pano: [81] },
  { kind: 'hedge', id: 'atm-lawn-hedge-south', points: [[119.45, 90.75], [120.21, 92.32], [121.18, 95.73], [121.6, 98.7]], width: .9, height: .85, style: 'low-boxwood', pano: [81] },
  // Pano96/100: columnar cypresses along the road fence of Sân bóng đá 1 and the shade-cloth parking.
  { kind: 'trees', id: 'parking-road-cypress', points: [[202.54, 175.13], [242.83, 142.45]], spacing: 3.1, size: 7.4, style: 'cypress', pano: [96, 100], layers: 1 },
  { kind: 'trees', id: 'football-1-road-cypress', points: [[154.03, 212.78], [193.69, 179.52]], spacing: 3.1, size: 7.4, style: 'cypress', pano: [96, 100], layers: 1 },
  { kind: 'trees', id: 'sports-road-verge', points: [[-212.4, -24.5], [-179.8, -48.6], [-172.3, -52.4], [-129.3, -67.7]], spacing: 8.1, size: 7.2, style: 'canopy', pano: [97] },
  { kind: 'trees', id: 'nursery-road-verge', points: [[-128, -63.5], [-100, -63.5], [-86, -63], [-70, -59.5]], spacing: 8, size: 5.2, style: 'canopy', pano: [97], gaps: [[-97.5, -63.5]] },
  { kind: 'trees', id: 'dorm-a-north-belt', points: [[27, 65.5], [45, 63.5], [66, 64]], spacing: 9.4, size: 7.4, style: 'canopy', pano: [108], layers: 1, spread: 2.6 },
  { kind: 'trees', id: 'avenue-east-verge', points: [[143.5, 45.5], [163, 45.5]], spacing: 9.5, size: 7.1, style: 'canopy', pano: [16], layers: 1, spread: 2.4 },
  { kind: 'trees', id: 'gamma-west-path', points: [[-198, 43], [-187, 49], [-172, 66]], spacing: 11.8, size: 8.1, style: 'canopy', pano: [], layers: 1, spread: 2.8 },
  { kind: 'trees', id: 'swan-delta-divider', points: [[-27, -22], [-11, -25], [-4, -24]], spacing: 10.8, size: 7.7, style: 'cypress', pano: [14, 22, 23] },
  { kind: 'trees', id: 'alpha-lotus-divider', points: [[192.5, 55], [199, 50.5], [205, 48.5]], spacing: 9.8, size: 7.2, style: 'canopy', pano: [19, 21, 48], layers: 1, spread: 2.5 },
  { kind: 'trees', id: 'alpha-lake-edge', points: [[215, 31], [230, 30], [237.5, 33.5], [246.3, 28.2], [267.3, 8.2]], spacing: 9.2, size: 6.4, style: 'canopy', pano: [16, 19, 24, 48], gaps: [[225, 35], [234, 36]] },
  { kind: 'trees', id: 'alpha-thinker-side', points: [[204, 54], [212, 53], [214, 55.5]], spacing: 7.4, size: 6.1, style: 'canopy', pano: [30, 48], layers: 1, spread: 2.2 },
]

/** `spread` widens the fronds or cushion around the stem (rendered crown width / height). */
export type UnderstoreyPlant = { at: Point; size: number; kind: 'shrub' | 'palm'; spread?: number }
// Low planting under the road and parking crowns, placed on the game lawn beds.
// 16R: clipped shrubs (1–1.4 m), clumped fan palms (1.9–4.2 m) and cycads behind the parked cars,
// south of the bays, clear of both paths. 81L/B: staked fan palms behind the ATM lawn hedges.
export const understorey: readonly { id: string; pano: readonly number[]; plants: readonly UnderstoreyPlant[] }[] = [
  { id: 'avenue-bay-understorey', pano: [16], plants: [
    ...([[44.5, 46.3, 1.3], [41.8, 46.6, 1.1], [36, 46.6, 1.2], [34.5, 46.2, 1.4], [28.4, 48.6, 1.3], [26.4, 47.2, 1.15],
      [22.6, 46.4, 1.2], [15.8, 49.4, 1.15], [10.8, 46, 1]] as const).map(([x, z, size]): UnderstoreyPlant => ({ at: [x, z], size, kind: 'shrub' })),
    // Clumping fan palms: a leader with two shorter stems over a leafy base, and single low cycads.
    ...([[38.6, 48.2, 4], [32, 48.4, 3.4], [24.6, 49.6, 4.2], [16.4, 51.2, 3.8], [13.9, 48.2, 3]] as const).flatMap(([x, z, size]) =>
      [...([[0, 0, 1], [.8, .4, .78], [-.5, .7, .62]] as const).map(([dx, dz, k]): UnderstoreyPlant => ({ at: [x + dx, z + dz], size: size * k, kind: 'palm', spread: 1.6 })),
        { at: [x + .3, z - 1.1], size: 1.45, kind: 'shrub', spread: 1.3 } satisfies UnderstoreyPlant]),
    ...([[30, 46.5, 1.8], [19.8, 49.6, 1.9], [43, 48.3, 1.6]] as const).map(([x, z, size]): UnderstoreyPlant => ({ at: [x, z], size, kind: 'palm', spread: 1.8 })),
  ] },
  { id: 'atm-lawn-palms', pano: [81], plants: [
    // 81B: the clump behind the south run, 150°–187°; 81L: two staked palms beside the gap, 247°–260°.
    { at: [118, 98.6], size: 6.2, kind: 'palm' }, { at: [119.9, 97.9], size: 7, kind: 'palm' },
    { at: [117, 96.8], size: 5.4, kind: 'palm' }, { at: [114.3, 86.6], size: 6.6, kind: 'palm' },
    { at: [113.4, 85.2], size: 5.8, kind: 'palm' },
  ] },
]
/** Collision radius of an understorey plant: the shrub cushion or the palm trunk. */
export function understoreyRadius({ size, kind }: UnderstoreyPlant) {
  return kind === 'shrub' ? size * .45 : .3
}

export function rowSegments(row: LandscapeRow) {
  const out: [Point, Point][] = []
  for (let i = 1; i < row.points.length; i++) out.push([row.points[i - 1], row.points[i]])
  if (row.kind === 'hedge' && row.closed && row.points.length > 2) out.push([row.points.at(-1)!, row.points[0]])
  return out
}

export function rowSamples(row: TreeRow): Point[] {
  const center: Point[] = []
  let carry = 0
  for (const [a, b] of rowSegments(row)) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
    if (!length) continue
    for (let d = row.spacing - carry; d < length; d += row.spacing) center.push([a[0] + dx * d / length, a[1] + dz * d / length])
    carry = (carry + length) % row.spacing
  }
  if (!center.length) center.push(row.points[0])
  const layers = row.layers ?? 1, spread = row.spread ?? 2.2
  const samples = center.flatMap(([x, z]) => {
    const segment = rowSegments(row).reduce((best, [a, b]) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], d2 = dx * dx + dz * dz
      const t = d2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / d2)) : 0
      const distance = (x - a[0] - t * dx) ** 2 + (z - a[1] - t * dz) ** 2
      return distance < best.distance ? { a, b, distance } : best
    }, { a: row.points[0], b: row.points[1], distance: Infinity })
    const dx = segment.b[0] - segment.a[0], dz = segment.b[1] - segment.a[1], length = Math.hypot(dx, dz)
    return Array.from({ length: Math.max(1, layers) }, (_, layer): Point => {
      const offset = (layer - (layers - 1) / 2) * spread
      return [x - dz / length * offset, z + dx / length * offset]
    })
  })
  const available = samples.filter(([x, z]) => crownSpace(x, z) > crownRadius(row.style, row.size) * .52 &&
    lineDistanceSq(x, z, ...bambooWalk) > 9 ** 2)
  const kept = row.density === undefined || row.density >= 1 ? available :
    available.filter((_, index) => ((index * 37 + row.id.length * 11) % 100) < row.density! * 100)
  if (!row.gaps?.length) return kept
  return kept.filter(([x, z]) => !row.gaps!.some(([gx, gz]) => (x - gx) ** 2 + (z - gz) ** 2 < 5.5 ** 2))
}

/** Crown radius of a planted tree of the given width. Columnar cypress crowns are about a
 *  fifth of the spread of a broad canopy (treeFallback: 0.19 × size across). */
export function crownRadius(type: string, width: number) {
  return width * (type === 'cypress' ? .12 : .48)
}

// Keep the whole projected crown clear, including balconies at concave corners.
// Both the server and renderer use this envelope when selecting grove positions.
const sportsApproach: Point = [152.75, 128.76]
let outlines: Ring[] | undefined
let terrace: Ring
export function crownSpace(x: number, z: number, height = Infinity) {
  if (!outlines) {
    const cafe = buildings.find(b => b.style === 'cafe')!
    terrace = domCafe.deck.map(([u, v]) => world(u, v, cafe))
    outlines = [...buildings, ...courts].map(b => b.outline)
    // Crowns stay off the shade-cloth roofs north of Hồ Thiên Nga.
    outlines.push(...swanShadeBayOutlines())
    for (const f of [...wasteYard.sheds, parkingLayout.dormRow]) {
      const w = f.size[0] / 2 + .43, d = f.size[1] / 2 + .43
      outlines.push([world(-w, -d, f), world(w, -d, f), world(w, d, f), world(-w, d, f)])
    }
    // Keep the cafe roof last: lower crowns may pass under it.
    outlines.push(domCafe.roof.map(([u, v]) => world(u, v, cafe)))
  }
  if (inRing(x, z, terrace)) return 0
  if (x > 100 && x < 145 && z > 194 && (yardBlocked(x, z, inBox) || inRing(x, z, wasteYard.turf) ||
      inRing(x, z, wasteYard.slab) || wasteYard.tracks.some(ring => inRing(x, z, ring)))) return 0
  let squared = Infinity
  // The palms in the cafe beds are below the 5.05 m canopy over the terrace.
  const count = outlines.length - Number(height < 4.5)
  for (let index = 0; index < count; index++) {
    const outline = outlines[index]
    if (inRing(x, z, outline)) return 0
    for (let i = 0; i < outline.length; i++) {
      squared = Math.min(squared, lineDistanceSq(x, z, outline[i], outline[(i + 1) % outline.length]))
    }
  }
  // Leave a view down the two pitches from the path north of the divider.
  let room = Math.sqrt(squared) - .51
  if (x > 116 && z > 186) for (const { at: [u, v], radius } of wasteYard.tanks)
    room = Math.min(room, Math.hypot(x - u, z - v) - radius - .51)
  for (const field of courts.slice(0, 2)) {
    room = Math.min(room, Math.sqrt(lineDistanceSq(x, z, sportsApproach, field.at)) - (field === courts[1] ? 5 : 2.75))
  }
  return Math.max(0, room)
}

type Grove = { id: string; outline: Ring; spacing: number; height: number; spread: number; species?: 'pine' | 'cypress' }

// Crown belts traced on the registered 28O frame. The outlines describe planted
// ground; the clearance check leaves crossings between adjacent belts.
const groves: readonly Grove[] = [
  { id: 'dom-eh-boundary', outline: [[133, 214], [231, 180], [230, 220], [204, 275], [197, 357], [222, 445], [246, 488], [217, 551], [185, 523], [150, 399], [119, 315]], spacing: 12.2, height: 8.71, spread: 1.393 },
  { id: 'dom-eh-courtyards', outline: [[203, 246], [281, 221], [329, 244], [317, 318], [343, 367], [312, 439], [264, 481], [221, 456], [230, 388], [206, 335]], spacing: 12.5, height: 8.98, spread: 1.512 },
  { id: 'dom-abcd-woods', outline: [[223, 648], [285, 586], [349, 565], [391, 551], [444, 547], [483, 580], [487, 685], [461, 732], [416, 765], [337, 771], [277, 754], [245, 718]], spacing: 12.8, height: 9.98, spread: 1.715 },
  { id: 'sports-1-2-verges', outline: [[249, 722], [323, 713], [421, 710], [492, 701], [520, 751], [526, 844], [503, 882], [467, 895], [391, 886], [326, 850], [258, 817]], spacing: 12.4, height: 11.28, spread: 1.938 },
  { id: 'alpha-avenue-belt', outline: [[465, 694], [512, 665], [546, 704], [591, 753], [607, 813], [654, 875], [675, 927], [661, 981], [582, 979], [538, 945], [495, 872], [473, 811]], spacing: 12.5, height: 10.69, spread: 2.114 },
  { id: 'alpha-east-shore', outline: [[680, 919], [722, 872], [756, 823], [802, 757], [836, 737], [829, 785], [799, 850], [767, 921], [736, 972], [683, 989]], spacing: 13.2, height: 9.86, spread: 1.722 },
  { id: 'alpha-south-belt', outline: [[375, 848], [410, 843], [468, 875], [507, 897], [539, 938], [560, 982], [541, 1006], [480, 980], [429, 957], [395, 933]], spacing: 12.7, height: 10.69, spread: 2.054 },
  { id: 'alpha-lawn-paths', outline: [[514, 718], [549, 695], [581, 738], [609, 781], [622, 832], [662, 888], [634, 918], [598, 889], [571, 835], [557, 776]], spacing: 12.6, height: 12.35, spread: 1.924 },
  { id: 'gamma-belt', outline: [[273, 189], [310, 163], [353, 135], [380, 151], [380, 222], [427, 268], [438, 315], [418, 351], [381, 338], [340, 322], [302, 307], [277, 274]], spacing: 12.5, height: 7.86, spread: 1.297 },
  { id: 'gamma-upper-belt', outline: [[236, 104], [286, 58], [359, 31], [377, 73], [383, 137], [365, 178], [326, 208], [261, 213], [221, 174]], spacing: 13.5, height: 7.78, spread: 1.255 },
  { id: 'gamma-rim-and-return', outline: [[195, 203], [222, 150], [250, 107], [291, 70], [314, 57], [336, 60], [332, 86], [294, 123], [259, 148], [239, 197], [214, 235]], spacing: 12, height: 8.28, spread: 1.355 },
  { id: 'pine-hill', outline: [[292, 342], [335, 321], [384, 322], [422, 339], [446, 374], [437, 409], [416, 429], [354, 437], [304, 456], [279, 467], [270, 429]], spacing: 10.2, height: 11.54, spread: 1.677, species: 'pine' },
  { id: 'pine-west-bank', outline: [[204, 433], [245, 424], [295, 443], [285, 483], [263, 525], [262, 567], [305, 626], [276, 666], [229, 635], [197, 555], [191, 493]], spacing: 11.2, height: 8.43, spread: 1.474 },
  { id: 'avenue-west-trees', outline: [[398, 278], [433, 278], [463, 309], [472, 361], [483, 403], [520, 457], [522, 509], [552, 559], [570, 652], [555, 707], [506, 672], [497, 573], [468, 511], [423, 429], [405, 361]], spacing: 12.5, height: 9.40, spread: 1.609 },
  { id: 'swan-sign-woods', outline: [[484, 269], [533, 251], [599, 244], [630, 271], [620, 317], [583, 345], [543, 356], [506, 377], [488, 346]], spacing: 12.5, height: 8.24, spread: 1.377 },
  { id: 'east-walks', outline: [[595, 393], [639, 386], [699, 405], [745, 422], [777, 486], [796, 565], [812, 637], [818, 694], [782, 712], [748, 674], [680, 641], [616, 613], [572, 568], [568, 522], [603, 486]], spacing: 13.2, height: 8.92, spread: 1.609 },
  { id: 'north-courts-verges', outline: [[395, 80], [423, 87], [481, 106], [532, 151], [590, 204], [625, 250], [600, 286], [562, 273], [509, 245], [467, 228], [421, 205], [411, 138]], spacing: 14, height: 5.14, spread: 1.357 },
  { id: 'north-road-verge', outline: [[593, 128], [637, 129], [684, 150], [710, 217], [751, 315], [778, 411], [756, 431], [729, 357], [713, 283], [677, 228], [642, 185], [599, 176]], spacing: 12, height: 8.14, spread: 1.600 },
  { id: 'beta-sen-verge', outline: [[575, 561], [609, 543], [654, 557], [715, 588], [779, 617], [813, 648], [784, 669], [746, 645], [691, 627], [640, 621], [599, 650], [577, 624]], spacing: 12, height: 10.08, spread: 1.600 },
  { id: 'north-avenue-median-verges', outline: [[408, 128], [447, 149], [459, 187], [477, 207], [510, 236], [548, 260], [532, 281], [498, 269], [472, 242], [434, 239], [414, 214]], spacing: 13, height: 6.50, spread: 1.512 },
  { id: 'southeast-parking-screen', outline: [[633, 911], [665, 897], [703, 912], [738, 931], [759, 960], [741, 995], [680, 1086], [654, 1086], [597, 1058], [609, 1018], [650, 987]], spacing: 10.7, height: 8.92, spread: 1.493 },
  { id: 'north-lane-shelter-belts', outline: [[617, 312], [633, 305], [681, 313], [733, 300], [750, 326], [766, 383], [779, 432], [787, 475], [804, 520], [835, 606], [824, 627], [806, 611], [781, 557], [763, 518], [745, 467], [728, 415], [717, 363], [674, 337], [631, 340]], spacing: 12.8, height: 9.02, spread: 1.629 },
  { id: 'cypress-shoulder', outline: [[519, 424], [559, 427], [594, 434], [616, 468], [593, 502], [560, 517], [537, 502]], spacing: 10.5, height: 4.27, spread: 1.503, species: 'cypress' },
]

export type LandscapeTree = { at: Point; id: string; size: number; spread: number; seed: number; species: 'canopy' | 'pine' | 'cypress' | 'bamboo' }

// GREEN3 acceptance bands are counts of actual trunks, grouped by the areas
// used in the aerial survey. They are deliberately independent of the green
// pixel mask, which also includes grass and shade.
export const green3ZoneLimits = {
  'DOM A–D': [95, 145],
  'DOM E–H': [125, 190],
  Gamma: [75, 135],
  Alpha: [70, 145],
  'Đường 30m': [90, 190],
  'sân thể thao': [70, 135],
  'ven hồ': [55, 145],
  'Đồi Thông': [65, 150],
  'Đồi Tùng': [0, 80],
  'Rừng Trúc': [35, 90],
  'rìa trường': [35, 170],
} as const

const green3ZoneById: Record<string, keyof typeof green3ZoneLimits> = {
  'dom-abcd-woods': 'DOM A–D', 'dorm-a-north-belt': 'DOM A–D',
  'dom-eh-boundary': 'DOM E–H', 'dom-eh-courtyards': 'DOM E–H',
  'gamma-belt': 'Gamma', 'gamma-upper-belt': 'Gamma', 'gamma-rim-and-return': 'Gamma', 'gamma-west-path': 'Gamma',
  'alpha-avenue-belt': 'Alpha', 'alpha-east-shore': 'Alpha', 'alpha-south-belt': 'Alpha', 'alpha-lawn-paths': 'Alpha',
  'alpha-wall': 'Alpha', 'alpha-lake-edge': 'Alpha', 'alpha-lotus-divider': 'Alpha', 'alpha-thinker-side': 'Alpha',
  'avenue-bay-trees': 'Đường 30m', 'avenue-east-verge': 'Đường 30m', 'avenue-west-trees': 'Đường 30m',
  'east-walks': 'Đường 30m', 'north-avenue-median-verges': 'Đường 30m',
  'sports-1-2-verges': 'sân thể thao', 'sports-goal-verge': 'sân thể thao', 'sports-road-verge': 'sân thể thao', 'sports-nursery': 'sân thể thao', 'nursery-road-verge': 'sân thể thao',
  'football-1-road-cypress': 'sân thể thao', 'parking-road-cypress': 'sân thể thao',
  'beta-sen-verge': 'ven hồ', 'swan-delta-divider': 'ven hồ', 'swan-sign-woods': 'ven hồ', 'pine-west-bank': 'ven hồ',
  'pine-hill': 'Đồi Thông',
  'cypress-shoulder': 'Đồi Tùng',
  'bamboo-grove': 'Rừng Trúc',
  'waste-yard-belt': 'rìa trường',
  'north-courts-verges': 'rìa trường', 'north-road-verge': 'rìa trường', 'north-lane-shelter-belts': 'rìa trường', 'southeast-parking-screen': 'rìa trường',
}
export function green3Zone(id: string) { return green3ZoneById[id] }
export function landscapeTrunkRadius({ size, spread, species }: LandscapeTree) {
  // The bamboo asset has several culms, the outermost .089 units from the clump center.
  return Math.max(.30, size * spread * (species === 'bamboo' ? .10 : .027))
}

export function ticketGatePlantingClear(x: number, z: number, crownRadius: number) {
  const [u, v] = local(x, z, parkingGate)
  const du = Math.max(0, Math.abs(u) - 10.25), dv = Math.max(0, -3.15 - v, v - 6.5)
  return Math.hypot(du, dv) > crownRadius &&
    ticketGatePalms.every(([pu, pv]) => (u - pu) ** 2 + (v - pv) ** 2 > (2.15 + crownRadius) ** 2)
}

const alphaWallTrees = [
  [-55, 14.2, 7.4], [-44, 14.5, 8.1], [-33, 14.1, 7.2], [-23, 14.7, 7.8],
  [28, 14.1, 8.2], [39, 15.1, 8.7], [51, 13.7, 7.1],
  [-48, -11.51, 7.7, .24], [-39, -11.49, 9.2, .23], [-31, -11.52, 7.9, .24], [-25.7, -14.5, 7.0],
  [22, -12.6, 7.6], [34, -13.4, 8.3], [46, -13.5, 7.3], [55, -13.2, 7.2],
] as const
const youngTrees: Ring = [[-202, 6.5], [-196.5, 6], [-193, 3.5], [-190, 1], [-186, -2], [-182.5, -4.5],
  [-179, -7.5], [-175.5, -10], [-172, -12.5], [-168.5, -15.5], [-165, -18], [-160, -19], [-119, -33]]

const avenueEast: Ring = [[-102, 8], [-81, 8], [-59, 7], [-39, 7], [-19, 7], [24, 7], [43, 8],
  [3, 41], [15, 42], [27, 42], [37, 42], [48, 43], [59, 47], [77, 48], [113, 48], [131, 45]]

const trunkCells = new Map<string, LandscapeTree[]>()
const trunkCell = 8
let woodland: LandscapeTree[] | undefined

export function landscapeTrees() {
  if (woodland) return woodland
  const bambooLegs = [
    bambooWalk,
    [bambooWalk[0], fromTopview([275, 185])],
    [bambooWalk[0], fromTopview([340, 230])],
  ] as const
  const gammaSightline = [[-184.1, 81.3], [-174.1, 76.1]] as const
  const solids = [...buildings, ...courts, ...shadedCourts, thinkerCourt]
  const sen = lakes[0], lakeCrest = offsetRing(sen.outline.slice(0, -1), lotusBankWidth + .84)
  const protectedPoints = [...buildingDoors.map(d => d.at), ...landmarks.flatMap(l => l.arrival ? [l.at, l.arrival] : [l.at])]
  const pineArrival = landmarks.find(spot => spot.id === 'doi-thong')!.arrival!
  const routes = [...paths, avenue].flatMap(({ points, width }) =>
    points.slice(1).map((b, i) => ({ a: points[i], b, r2: (width / 2 + (width === avenue.width ? 1.3 : .82)) ** 2 })))
    // The walk from the avenue paving into Vườn Cóc is not an OSM path; keep it open too.
    .concat(
      { a: frogGarden.entry, b: frogGarden.approach, r2: 1.6 ** 2 },
      { a: pineArrival, b: pineHill.at, r2: 2.4 ** 2 },
      { a: cypressArrival, b: cypressHill.at, r2: 2.05 ** 2 },
    )
  // The cafe spur is generated by entrancePaths. The west hall now has a surveyed path.
  routes.push(
    { a: [128.10, 64], b: [117.95, 70.65], r2: 1.95 ** 2 },
  )
  const paving = [frontPlaza.outline, frontPlaza.apron, frontPlaza.frontage, frontPlaza.gateApron]
  const isClear = (x: number, z: number, id: string) =>
    Math.hypot(x + 139, z - 126.8) > 16 &&
    lineDistanceSq(x, z, [-139, 126.8], [-177, 125]) > 6.7 ** 2 &&
    !solids.some(f => inFootprint(x, z, f, id === 'alpha-wall' && (f === thinkerCourt || f === buildings[0]) ? .34 :
      f === thinkerCourt ? 1.8 : 1.45)) &&
    !lakes.slice(1).some(lake => inLake(x, z, lake, .82)) && !inRing(x, z, lakeCrest) && !onMetaBridge(x, z, 3.2) &&
    !protectedPoints.some(([u, v]) => (u - x) ** 2 + (v - z) ** 2 < 3.65 ** 2) &&
    !routes.some(({ a, b, r2 }) => lineDistanceSq(x, z, a, b) < r2) &&
    !bambooLegs.some(([a, b]) => lineDistanceSq(x, z, a, b) < (id === 'bamboo-grove' ? 2.18 : 8.5) ** 2) &&
    [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]].every(([u, v]) => {
      const clearance = id === 'alpha-wall' ? .34 : .83
      const px = x + u * clearance, pz = z + v * clearance
      return !paving.some(ring => inRing(px, pz, ring)) &&
        !pavedAreas.some(({ ring, holes }) => inRing(px, pz, ring) && !holes?.some(hole => inRing(px, pz, hole)))
    })
  const existing = landscapeRows.flatMap(row => row.kind === 'trees' ? rowSamples(row) : [])
  const trees: LandscapeTree[] = []
  const add = (id: string, at: Point, size: number, spread: number, seed: number, species: LandscapeTree['species'], outside = false) => {
    const [x, z] = at
    // The north-west pine grid has one surveyed point on the narrow paving
    // triangle. Keep that triangle open for the footpath and service access.
    if (Math.hypot(x + 112.695, z - 189.749) < 1.1) return
    if ((!outside && !inRing(x, z, campusBoundary)) || !isClear(x, z, id) ||
        !ticketGatePlantingClear(x, z, size * spread * .48) ||
        existing.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < 2.6 ** 2) ||
        trees.some(({ id: other, at: [u, v] }) => (x - u) ** 2 + (z - v) ** 2 <
          (id === 'bamboo-grove' && other === id ? 1.08 : 2.75) ** 2)) return
    if (species === 'bamboo' && routes.some(({ a, b, r2 }) =>
      lineDistanceSq(x, z, a, b) < (Math.sqrt(r2) + Math.max(0, size * spread * .1 - .75)) ** 2)) return
    if (species === 'bamboo' && lineDistanceSq(x, z, ...gammaSightline) < 2.9 ** 2) return
    const capacity = crownSpace(x, z)
    spread = Math.min(spread, capacity / (.48 * size))
    if (spread < (species === 'bamboo' ? .44 : .58)) return
    const tree = { id, at, size, spread, seed, species }
    trees.push(tree)
    const key = `${Math.floor(x / trunkCell)},${Math.floor(z / trunkCell)}`
    const cell = trunkCells.get(key)
    if (cell) cell.push(tree)
    else trunkCells.set(key, [tree])
  }
  for (const [i, at] of youngTrees.entries()) add('sports-nursery', at, 3.5 + i % 4 * .37, 1.06, 4600 + i, 'canopy', true)
  for (const [i, at] of avenueEast.entries()) add('avenue-bay-trees', at, 10.6 + i % 5 * .62, 1.68, 4640 + i, 'canopy')
  for (const [i, [u, v, size, spread]] of alphaWallTrees.entries()) {
    add('alpha-wall', world(u, v, buildings[0]), size, spread ?? 1.23 + i % 4 * .065, 4670 + i, 'canopy')
  }
  // The entrance opens on the Gamma side. The other corners have dense stools
  // of older culms, with crowns meeting above the crossing.
  const entranceStools: Ring = [[-180, 85], [-178.6, 85.1], [-177.4, 85.5], [-181, 86.1],
    [-182.2, 86.4], [-180.1, 87.2], [-178.2, 87], [-176.5, 87.2], [-183.8, 87.3],
    [-185.1, 88.5], [-182.8, 88.9], [-179.5, 89], [-187.5, 82], [-189, 81], [-188.9, 83.1]]
  entranceStools.forEach((at, i) => add('bamboo-grove', at, 10 + i % 4 * .69, .94, 4520 + i, 'bamboo'))
  for (const [leg, [a, b]] of bambooLegs.entries()) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
    const frame = { at: a, size: [0, 0] as const, turn: Math.atan2(dx, dz) }
    // The verge between the two paved walks tapers to less than a metre.
    if (leg === 0) {
      for (let i = 0; i < 16; i++) {
        const t = 4.3 + i * 1.25, offset = -2.93 + .024 * t
        add('bamboo-grove', world(offset, t, frame), 8.4 + .43 * (i % 4), .78 - .013 * i, 4580 + i, 'bamboo')
      }
    }
    for (let t = 1.8, i = 0; t < length - .55; t += 1.42, i++) {
      for (const side of leg === 0 ? [1] : [-1, 1]) for (let row = 0; row < (leg === 0 ? 2 : 1); row++) {
        const seed = 4700 + leg * 256 + i * 4 + row * 2 + Number(side > 0)
        const offset = side * (2.85 + row * 1.42 + .31 * Math.sin(seed * 4.9))
        const at = world(offset, t + row * .71 + .29 * Math.cos(seed * 2.6), frame)
        add('bamboo-grove', at, 8.9 + (seed % 11) * .27, .79 + seed % 5 * .045, seed, 'bamboo')
      }
    }
  }
  // The hall plan leaves gaps for both side entrances.
  const west = buildings.find(b => b.id === 'service-west')!
  for (const [i, [x, z]] of westRailBamboo.entries()) {
    const at = world(x, z, west)
    add('bamboo-grove', at, 8.3 + (2 * i) % 5 * .54, .79, 5600 + i, 'bamboo')
  }
  for (let i = 0; i < 16; i++) {
    const at = world(west.size[0] / 2 + 2.55 + .16 * Math.sin(i * 3.8), -17 + i * 2.25, west)
    add('bamboo-grove', at, 7.35 + i % 5 * .32, .72, 5630 + i, 'bamboo')
  }
  // Screen the service yard along the strip outside the dirt track.
  const yardTrees: Ring = [[98, 202], [101, 207], [99, 213], [102, 201],
    [105, 218.6], [111, 219.5], [116, 219.6], [122, 220.6], [129, 221.8], [135, 221.2], [131, 214.1],
    [96, 208], [100, 217], [108, 219], [119, 220], [125, 222], [132, 221.5], [116, 213.1], [122.3, 213.5], [126.4, 214.3], [136.7, 217.4]]
  yardTrees.forEach((at, i) => add('waste-yard-belt', at, 7 + i % 4, 1.34, 5380 + i, 'canopy'))
  // The tree belt continues outside the walkable boundary on the far bank.
  for (let i = 0; i < 13; i++) {
    const at: Point = [89 + 3.7 * i, 222.3 + 2.7 * Math.sin(i * 1.8) + i * .48]
    add('waste-yard-belt', at, 10 + i % 4, 1.48, 5430 + i, 'canopy', true)
  }
  // Small trees on the outer verges behind the goals, outside the approach.
  for (const [i, field] of courts.slice(0, 2).entries()) {
    for (let j = 0; j < 9; j++) {
      // The middle trees of the first row follow the grass strip between the tanks and goal.
      const besideTank = i === 0 && (j === 3 || j === 4)
      const setback = besideTank ? 2 : i === 0 && j >= 1 && j <= 6 ? 3.25 : 5.8 + 1.1 * Math.sin(j * 1.8)
      const at = world(-field.size[0] / 2 - setback, (j - 4) * 4.9, field)
      add('sports-goal-verge', at, besideTank ? 6 : 6.8 + j % 4, 1.6, 5350 + i * 9 + j, 'canopy')
    }
  }
  for (const [index, { id, outline, spacing, height, spread, species }] of groves.entries()) {
    const dorm = id.startsWith('dom-')
    const u0 = Math.min(...outline.map(p => p[0])), v0 = Math.min(...outline.map(p => p[1]))
    const u1 = Math.max(...outline.map(p => p[0])), v1 = Math.max(...outline.map(p => p[1]))
    let seed = (index + 1) * 6659
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let v = v0 + spacing * .5, row = 0; v < v1; v += spacing * .88, row++) {
      for (let u = u0 + spacing * (row % 2 ? .75 : .25); u < u1; u += spacing) {
        const du = u + (random() - .5) * spacing * .64, dv = v + (random() - .5) * spacing * .68
        if (!inRing(du, dv, outline)) continue
        const at = fromTopview([du, dv])
        if (species === 'cypress' && inFootprint(...at, cypressHill, -3)) continue
        const variation = random(), kind = species === 'pine' && variation < .53 ? 'canopy' : species ?? 'canopy'
        const heightFactor = dorm ? .68 + variation * .68 : .79 + variation * .39
        const speciesMix = dorm && variation < .11 ? 'pine' : kind
        add(id, at, height * heightFactor, spread * (.89 + random() * .28), seed % 997, speciesMix)
      }
    }
  }
  return woodland = trees
}

const rowTrunks = new Map<TreeRow, Point[]>()

export function landscapeCollision(x: number, z: number, margin = 0) {
  landscapeTrees()
  const reach = 1.25 + margin
  for (let u = Math.floor((x - reach) / trunkCell); u <= Math.floor((x + reach) / trunkCell); u++) {
    for (let v = Math.floor((z - reach) / trunkCell); v <= Math.floor((z + reach) / trunkCell); v++) {
      if (trunkCells.get(`${u},${v}`)?.some(tree => {
        const [tx, tz] = tree.at
        return (x - tx) ** 2 + (z - tz) ** 2 < (landscapeTrunkRadius(tree) + margin) ** 2
      })) return true
    }
  }
  for (const { plants } of understorey) {
    for (const plant of plants) {
      const [px, pz] = plant.at, radius = understoreyRadius(plant) + margin
      if ((x - px) ** 2 + (z - pz) ** 2 < radius ** 2) return true
    }
  }
  for (const row of landscapeRows) {
    if (row.kind === 'trees') {
      const radius = .42 + margin
      let trunks = rowTrunks.get(row)
      if (!trunks) rowTrunks.set(row, trunks = rowSamples(row))
      if (trunks.some(([tx, tz]) => (x - tx) ** 2 + (z - tz) ** 2 < radius ** 2)) return true
      continue
    }
    const radius = row.width / 2 + (row.planter ? planterKerb.margin : 0) + margin
    for (const [a, b] of rowSegments(row)) {
      const dx = b[0] - a[0], dz = b[1] - a[1], length2 = dx * dx + dz * dz
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / length2))
      if ((x - (a[0] + t * dx)) ** 2 + (z - (a[1] + t * dz)) ** 2 < radius ** 2) return true
    }
  }
  return false
}

