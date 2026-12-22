import type { Footprint, PavedArea, Paving, Point, Ring } from './campus-layout.ts'

// Width, rear and front extents in meters, measured from the axle midpoint.
const dimensions = {
  sedan: [1.73, 2.23, 2.19], crossover: [1.884, 2.4, 2.23], hatchback: [1.61, 1.81, 1.83],
  pickup: [1.974, 2.79, 2.50], minibus: [1.972, 2.95, 2.83], 'orange-shuttle': [1.506, 2.24, 2.18],
  scooter: [.62, .96, .91], underbone: [.62, .93, .91], bicycle: [.60, .87, .87],
} as const
export type VehicleKind = keyof typeof dimensions
export type ParkedVehicle = { kind: VehicleKind; at: Point; turn: number; color: number; lift: number; footprint: Footprint }

function vehicle(kind: VehicleKind, at: Point, turn: number, color: number, lift: number): ParkedVehicle {
  const [width, rear, front] = dimensions[kind], center = (front - rear) / 2
  return { kind, at, turn, color, lift,
    footprint: { at: [at[0] + center * Math.sin(turn), at[1] + center * Math.cos(turn)], size: [width, front + rear], turn } }
}

const white = 0xe5e4df, graphite = 0x41494e, silver = 0xaab4bf, blue = 0x345e7c
const red = 0xa23d37, green = 0x44665a, cream = 0xe2d0ae
const parkingSurface = .05

export type ParkingMark = Footprint & { lift: number; color: number }
export type ParkingCanopy = Footprint & { posts: readonly Footprint[]; height: number; roof: number; aisleOffset: number }
export type ParkingSite = { id: string; title: string; at: Point; arrival: Point }
const palette = [silver, red, graphite, cream, blue, white, green, 0x2f3239, 0x773854]
const paintLine = 0xe4dfc9

function offset(f: { at: Point; turn: number }, x: number, z: number): Point {
  const c = Math.cos(f.turn), s = Math.sin(f.turn)
  return [f.at[0] + x * c + z * s, f.at[1] - x * s + z * c]
}

function midpoint(a: Point, b: Point): Point {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

function frame(a: Point, b: Point, width: number): Footprint {
  return { at: midpoint(a, b), size: [Math.hypot(a[0] - b[0], a[1] - b[1]), width],
    turn: Math.atan2(a[1] - b[1], b[0] - a[0]) }
}

function rectangle(f: Footprint): Ring {
  const x = f.size[0] / 2, z = f.size[1] / 2
  return [offset(f, -x, -z), offset(f, x, -z), offset(f, x, z), offset(f, -x, z)]
}

type Bay = readonly [start: Point, end: Point, depth: number, face: 1 | -1, lineup: readonly (VehicleKind | null)[], paving?: Paving]
const gammaApronStart: Point = [464, 300], clinicRowStart: Point = [463, 437]

// Topview ground traces, in the registered 1024px frame. Ends omit the planted
// pockets and crosswalks visible in pano15/16/56/66/78; the avenue is the aisle.
// Pano16F/B: the stalls along the avenue are gray pavers behind the tree pits. Only the
// Gamma forecourt rows (pano78, mosaic) park on the red avenue pavers themselves.
const martialRowStart: Point = [536, 711]
const avenueBays: readonly Bay[] = [
  [[444, 204], [451, 233], 6.4, 1, ['minibus', null, 'hatchback', 'minibus'], 'brick'],
  [[466, 262], [473, 290], 5.2, 1, ['sedan', 'hatchback', 'crossover', null, 'sedan'], 'brick'],
  [[485, 260], [490, 284], 5.2, 1, ['hatchback', null, 'sedan', 'crossover'], 'brick'],
  [gammaApronStart, [474, 330], 5.2, 1, [null, null, null, null, 'sedan'], 'brick'],
  [[424, 323], [435, 331], 5.1, -1, ['hatchback', 'sedan', null]],
  [[440, 340], [447, 364], 5.2, -1, ['crossover', 'sedan', 'hatchback', null]],
  [[449, 371], [455, 394], 5.2, -1, ['sedan', null, 'hatchback', 'sedan']],
  [[486, 347], [492, 370], 5.2, 1, [null, 'sedan', 'crossover', null]],
  [[494, 376], [499, 389], 5.2, 1, [null, 'hatchback', 'sedan']],
  // The Swan Lake / Căng tin 1 sides; leave the service crossing at v≈405.
  [[504, 405], [506, 415], 5.1, 1, ['sedan', null]],
  [[512, 428], [517, 448], 5.2, 1, ['hatchback', null, 'sedan']],
  [clinicRowStart, [470, 463], 5.2, -1, ['sedan', null, null, null]],
  [[476, 477], [478, 486], 5.2, -1, ['sedan', null]],
  [[482, 499], [485, 510], 5.2, -1, [null, 'sedan']],
  // Beta and DOM A, opposite the north-facing building approach, not at its doors.
  [[494, 552], [501, 576], 5.2, -1, [null, 'sedan', 'crossover', 'sedan']],
  [[504, 583], [514, 620], 5.2, -1, ['crossover', 'sedan', null, 'hatchback', null, 'sedan']],
  [martialRowStart, [543, 736], 5.1, -1, [null, 'sedan', 'crossover', null]],
]

export function parkingFromTopview(project: (p: Point) => Point) {
  const vehicles: ParkedVehicle[] = [], markers: ParkingMark[] = [], curbs: Footprint[] = []
  const sites: ParkingSite[] = [], canopies: ParkingCanopy[] = [], aisles: Ring[] = []
  const pads: PavedArea[] = []
  const avenueRows: { frame: Footprint; pad: PavedArea; face: number; marks: ParkingMark[] }[] = []
  let martialRow!: Footprint
  const site = (id: string, title: string, at: Point, arrival: Point) => sites.push({ id, title, at: project(at), arrival: project(arrival) })
  const trace = (a: Point, b: Point, depth: number) => frame(project(a), project(b), depth)
  const pad = (ring: Ring, paving: Paving) => pads.push({ ring, paving })
  const polygon = (ring: Ring, paving: Paving) => pad(ring.map(project), paving)
  const aisle = (line: Ring) => aisles.push(line.map(project))
  const mark = (at: Point, size: Point, turn: number, color = paintLine) =>
    markers.push({ at, size, turn, color, lift: parkingSurface + .008 })

  for (const [a, b, depth, face, lineup, paving = 'weathered-brick'] of avenueBays) {
    const row = trace(a, b, depth), [w, d] = row.size, pitch = w / lineup.length, rear = -face * (d / 2 + .12)
    // Pano88F/B: one weathered surface from the roadside stalls to the clinic drain.
    const clinic = a === clinicRowStart
    const surface = { ...row, size: [w + .35, d + .42] as Point }
    const pad: PavedArea = { ring: rectangle(surface), paving,
      bond: paving === 'brick' ? 'avenue' : row.turn, finish: clinic ? 'clinic-brick' : undefined }
    pads.push(pad)
    if (a === martialRowStart) martialRow = surface
    const firstMark = markers.length
    // Ends stay 31 cm inside both paving edges, clear of the back curb.
    const stripeLength = surface.size[1] - 2 * .31
    // No raised edge on the avenue side: cars and walkers enter off the spine.
    curbs.push({ at: offset(row, 0, rear), turn: row.turn, size: [surface.size[0], .14] })
    if (a === gammaApronStart) {
      // Keep one bay at each end with an open apron and walking crossing between them.
      for (const side of [-1, 1]) {
        for (const inset of [0, pitch]) mark(offset(row, side * (w / 2 - inset), 0), [.085, stripeLength], row.turn)
        mark(offset(row, side * (w - pitch) / 2, rear + .26), [pitch, .21], row.turn)
      }
    } else {
      // The clinic has its own hatching at the drain. Only the end stall is separate.
      const stalls = clinic ? 1 : lineup.length
      for (let i = 0; i <= stalls; i++) mark(offset(row, pitch * i - w / 2, 0), [.075, stripeLength], row.turn)
    }
    avenueRows.push({ frame: surface, pad, face, marks: markers.slice(firstMark) })
    for (let i = 0; i < lineup.length; i++) {
      const kind = lineup[i]
      if (!kind) continue
      const slot = pitch * (i + .5) - w / 2
      const towardEnd = a === gammaApronStart ? .76 : 0
      vehicles.push(vehicle(kind, offset(row, slot + towardEnd, 0), row.turn + (face === 1 ? 0 : Math.PI),
        kind === 'minibus' ? white : palette[(i * 5 + Math.round(a[1])) % palette.length], parkingSurface))
    }
  }
  site('gamma-bays', 'Bãi ven Đường 30m · Gamma', [461, 323], [452, 310])
  aisle([[443, 247], [452, 271], [452, 296], [452, 310], [462, 337], [473, 370], [475, 399]])
  // Pano28 shows two cars in one pocket built into the turn at the bank.
  // The street-side edge meets the rear forecourt; it isn't a separate island.
  const lakeAisle: Ring = [[594, 876], [593.5, 881.25], [593, 886.5], [592.5, 891.75], [592, 897]]
  const lakeCurb: Ring = [[604, 880], [606, 885], [607, 890], [606, 896], [601, 901]]
  polygon([...lakeAisle, ...lakeCurb.slice().reverse()], 'weathered-brick')
  for (let i = 0; i < lakeAisle.length; i++) {
    const divider = trace(lakeAisle[i], lakeCurb[i], .075)
    mark(divider.at, [divider.size[0] - .22, divider.size[1]], divider.turn, 0xded3ba)
    if (i) curbs.push(trace(lakeCurb[i - 1], lakeCurb[i], .14))
  }
  for (const [i, kind, color] of [[0, 'sedan', white], [2, 'hatchback', blue]] as const) {
    const curb = midpoint(lakeCurb[i], lakeCurb[i + 1])
    const street = midpoint(lakeAisle[i], lakeAisle[i + 1])
    const stall = trace(curb, street, 0)
    vehicles.push(vehicle(kind, stall.at, stall.turn + Math.PI / 2, color, parkingSurface))
  }
  site('alpha-approach', 'Ô tô sau Alpha · Hồ Sen', [595, 894], [581, 899])
  aisle([[578, 877], [583, 887], [587, 895], [581, 899]])

  // A service van is visible at the side of the Delta apron, not on the
  // central approach to the door. Keep that approach and the path north open.
  const deltaBay = trace([606, 474], [617, 479], 3.15)
  pad(rectangle(deltaBay), 'brick')
  vehicles.push(vehicle('minibus', deltaBay.at, deltaBay.turn + Math.PI / 2, white, parkingSurface))
  aisle([[589, 480], [599, 484], [609, 487], [620, 486]])

  // Unmarked gravel, with the whole south edge open to the red connector.
  site('epsilon-overflow', 'Sân đỗ dự phòng · Epsilon', [668, 271], [670, 307])
  const entryEast: Point = [674, 313.7], entryWest: Point = [666, 315.65]
  // Tile 2_5: the south edge stops at the tree row, short of the red road it used to cover.
  polygon([[605.7, 224], [695, 201], [724, 300], [685, 311], entryEast, entryWest, [640, 322], [629.5, 304], [618.1, 265]], 'gravel')
  polygon([entryWest, entryEast, [675, 320], [667, 323]], 'brick')
  curbs.push(trace([606, 224], [694, 201], .17), trace([695, 202], [723, 299], .17))
  aisle([[671, 316], [670, 307], [665, 285], [660, 262], [655, 240]])
  for (const [kind, at, heading, color] of [
    ['hatchback', [628, 291], [625, 280], white],
    ['sedan', [678, 302], [673, 290], silver],
    ['crossover', [704, 278], [694, 283], graphite],
  ] as const) {
    const f = trace(at, heading, 0)
    vehicles.push(vehicle(kind, project(at), f.turn + Math.PI / 2, color, parkingSurface))
  }

  site('gate-parking', 'Cổng soát vé · Alpha', [691, 999], [692, 987])
  polygon([[689, 976], [707, 972], [718, 980], [720, 987], [709, 996], [697, 997], [689, 986]], 'weathered-brick')
  aisle([[703, 976], [699, 983], [692, 987]])
  site('electric-shuttle', 'Điểm xe điện · The Thinker', [566, 890], [571, 881])
  const shuttle = trace([560, 887], [572, 895], 3.45)
  pad(rectangle(shuttle), 'weathered-brick')
  vehicles.push(vehicle('orange-shuttle', shuttle.at, shuttle.turn + Math.PI / 2, 0xe97a25, parkingSurface))

  function covered(f: Footprint, roof: number, double: boolean, seed: number) {
    const [w, d] = f.size, posts: Footprint[] = []
    const bays = Math.ceil(w / 5.2), ends = w * .5 - .27
    for (const side of [-1, 1]) for (let i = 0; i <= bays; i++)
      posts.push({ at: offset(f, -ends + 2 * ends * i / bays, side * (d * .5 - .21)), size: [.115, .115], turn: f.turn })
    const aisleOffset = double ? 0 : 1.03
    canopies.push({ ...f, height: double ? 3.25 : 2.55, roof, posts, aisleOffset })
    const pitch = 1.04, count = Math.floor((w - 1.5) / pitch)
    for (const row of double ? [0, 1] : [0]) {
      const face = row ? -1 : 1, z = double ? -face * (d * .5 - 1.42) : -.63
      const yaw = f.turn + (row ? Math.PI : 0) - .36
      for (let i = 0; i < count; i++) {
        const k = i + seed + row * 13, x = (i - (count - 1) / 2) * pitch
        if (k % 14 === 5 || k % 29 === 19) continue
        const kind = k % 29 === 18 || !double && i < 2 ? 'bicycle' : k % 3 ? 'scooter' : 'underbone'
        vehicles.push(vehicle(kind, offset(f, x, z), yaw, palette[(k * 5 + row) % palette.length], parkingSurface))
      }
      // Reference doesn't resolve individual two-wheeler stall lines; show just the aisle boundary.
      mark(offset(f, 0, z + face * 1.1), [w - 1.1, .065], f.turn)
    }
    if (double) curbs.push({ at: offset(f, 0, -d * .5 - .14), size: [w, .16], turn: f.turn })
    aisles.push([offset(f, -w / 2 - .25, aisleOffset), offset(f, w / 2 + .25, aisleOffset)])
    return double
      ? rectangle({ ...f, at: offset(f, 0, .65), size: [w + 1, d + 2.2] })
      : rectangle({ ...f, size: [w + 1, d + .9] })
  }

  site('east-shelters', 'Dãy nhà xe · Epsilon, Delta và Hồ Sen', [806, 545], [797, 519])
  // Measure the roofs across the full width, including the second line hidden
  // below the lakeside trees. Only the real cross-access breaks are left open.
  const eastRuns = [
    [[[704, 137], [710, 165], 8.8], [[711, 170], [718, 194], 8.8]],
    [[[722, 203], [736, 250], 9.6], [[737, 255], [754, 313], 10.3]],
    [[[760, 331], [781, 411], 10.5], [[783, 415], [793, 453], 10.5], [[794, 458], [806, 505], 10.0]],
    [[[808, 522], [834, 621], 12.4], [[836, 626], [856, 703], 12.4], [[857, 708], [866, 740], 10.9]],
  ] as const
  let seed = 0
  for (const run of eastRuns) {
    const floors = run.map(([a, b, width]) => covered(trace(a, b, width), width > 10.6 ? 0x4b5a62 : 0x405964, true, seed++ * 43))
    // Match adjoining roof sections with one continuous pad, not a row of disconnected slabs.
    const farSide: Point[] = [], roadSide: Point[] = []
    for (const [a, b, c, d] of floors) { farSide.push(a, b); roadSide.unshift(c, d) }
    pad([...farSide, ...roadSide], 'weathered-brick')
  }
  // Connect to the inner road at the open breaks; no curb or stall across the entrances.
  for (const [a, b, width] of [
    [[708, 196], [726, 201], 4.2],
    [[741, 321], [756, 320], 4.0],
    [[791, 513], [808, 521], 5.0],
    [[851, 744], [877, 746], 5.4],
  ] as const) {
    pad(rectangle(trace(a, b, width)), 'weathered-brick')
    aisle([a, b])
  }

  site('dorm-shelters', 'Nhà xe nhỏ · Ký túc xá E–H', [141, 356], [154, 356])
  pad(covered(trace([143, 364], [140, 347], 5.5), 0x669b87, false, 11), 'concrete')
  // Mosaic (814,2240) to (790,2150). The pale extension beyond the
  // metal roof is outside the row. Enter between posts from the brick walk.
  const dormRow = trace([814 / 4.5, 2240 / 4.5], [790 / 4.5, 2150 / 4.5], 6.1)
  const [rearLeft, rearRight] = covered(dormRow, 0x619686, false, 33)
  const end = (dormRow.size[0] + 1) / 2
  // The road edge is skewed by 2.3 degrees. Run the whole apron to the
  // joint so there is no thin grass strip between concrete and brick.
  pad([rearLeft, rearRight, offset(dormRow, end, 4.11), offset(dormRow, -end, 4.63)], 'concrete')
  polygon([[141, 346], [151, 344], [157, 351], [157, 361], [144, 363]], 'concrete')
  aisle([[154, 356], [150, 357], [145, 357]])
  aisles.push([offset(dormRow, 0, 7), offset(dormRow, 0, 1.03)])

  return { vehicles, markers, pads, curbs, sites, canopies, aisles, avenueRows, martialRow, dormRow }
}

// The Alpha shed keeps its irregular roof outline. Match the facade-builder's post offsets.
export function alphaParkingShed(shed: Footprint & { outline: Ring }, gate: Footprint) {
  const vehicles: ParkedVehicle[] = [], marks: ParkingMark[] = [], solids: Footprint[] = []
  const polygon = shed.outline
  const signedArea = polygon.reduce((a, [x,z], i) => {
    const [u,v] = polygon[(i+1) % polygon.length]
    return a + x*v - u*z
  }, 0)
  const front = shed.turn + 3 * Math.PI / 2
  for (const [i, from] of polygon.entries()) {
    const to = polygon[(i + 1) % polygon.length]
    const edge = signedArea > 0 ? frame(to, from, .18) : frame(from, to, .18)
    const length = edge.size[0], count = Math.max(2, Math.round(length / 3.5))
    for (let k = 0; k < count; k++)
      solids.push({ at: offset(edge, length * (k / count - .5) + .18, -.24), size: [.32, .31], turn: edge.turn })
    if (Math.cos(edge.turn - front) < -.6)
      solids.push({ at: offset(edge, 0, -.24), size: [length, .12], turn: edge.turn })
    if (Math.cos(edge.turn - front) > .6) for (const s of [-1,1])
      solids.push({ at: offset(edge, s * 4.46, -.92), size: [1.67,1.44], turn: edge.turn })
  }
  for (let i = 0; i < 6; i++) {
    const x = -9.84 + i * 3.93
    for (const z of [-2.67, 2.67]) solids.push({ at: offset(gate, x, z), size: [.14,.14], turn: gate.turn })
    if (i && i !== 5) solids.push({ at: offset(gate, x, -.19), size: [.93,1.43], turn: gate.turn })
  }
  for (let row = 0; row < 2; row++) for (let i = 0; i < 13; i++) {
    const x = -2.36 + 5.12 * row, z = -6.54 + 1.03 * i, yaw = front - .30
    const at = offset(shed, x, z)
    const kind = i >= 11 ? 'bicycle' : (i + row) % 3 ? 'scooter' : 'underbone'
    vehicles.push(vehicle(kind, at, yaw, palette[(i + row * 3) % palette.length], .083))
    marks.push({ at: offset(shed, x, z - .46), size: [.045, 1.76], turn: yaw, lift: .09, color: paintLine })
  }
  return { vehicles, marks, solids }
}

export function parkingCollision(footprints: readonly Footprint[]) {
  type Block = { x: number; z: number; w: number; d: number; c: number; s: number }
  const index = new Map<number, Block[]>(), cell = 8, pad = .25
  const rowStride = 1024 // Campus bounding box is far narrower than this many eight-meter cells.
  for (const { at: [x, z], size: [width, depth], turn } of footprints) {
    const b = { x, z, w: width / 2 + pad, d: depth / 2 + pad, c: Math.cos(turn), s: Math.sin(turn) }
    const rx = Math.abs(b.w * b.c) + Math.abs(b.d * b.s), rz = Math.abs(b.w * b.s) + Math.abs(b.d * b.c)
    for (let i = Math.floor((x - rx) / cell); i <= Math.floor((x + rx) / cell); i++)
      for (let j = Math.floor((z - rz) / cell); j <= Math.floor((z + rz) / cell); j++) {
        const id = i * rowStride + j
        let blocks = index.get(id)
        if (!blocks) index.set(id, blocks = [])
        blocks.push(b)
      }
  }
  return (x: number, z: number) => {
    const blocks = index.get(Math.floor(x / cell) * rowStride + Math.floor(z / cell))
    if (!blocks) return false
    for (const b of blocks) {
      const u = x - b.x, v = z - b.z
      if (Math.abs(u * b.c - v * b.s) < b.w && Math.abs(u * b.s + v * b.c) < b.d) return true
    }
    return false
  }
}
