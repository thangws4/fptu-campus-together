import { deltaDoor, deltaPartition as east, deltaSecondFloor as upper } from '../../world/buildings/delta.ts'
import { buildDelta } from './delta-sanh-chinh.ts'
import type { Chair, Footprint } from './beta-delta-shared.ts'
import { footprint, partition, roomArt, seat } from './beta-delta-shared.ts'
import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout, type RoomRect } from '../types.ts'

// Local -X points towards the stair window in 63L. The middle flight
// reaches the cross landing. Both outside flights return towards +X.
const mid = upper / 2,
  foot = -4.45,
  turn = -7.65,
  rear = -9.85
const flights = [
  { z: -2.85, width: 2.3, start: foot, end: turn, base: 0 },
  { z: -5, width: 2, start: turn, end: foot, base: mid },
  { z: -0.7, width: 2, start: turn, end: foot, base: mid },
]
const landing: RoomRect = [rear, -6, turn, 0.3]
const west = -16.2,
  depth = 36
// The gallery opens past both sides of the stair. A narrow walk crosses
// behind the half landing, with daylight down to the west window seats.
const northLip = -7.05,
  southLip = 1.4,
  bridgeWest = -13.05,
  bridgeEast = -11.45,
  innerRail = -3
const deck: RoomRect[] = [
  [west, -18, innerRail, northLip],
  [west, southLip, innerRail, 18],
  [bridgeWest, northLip, bridgeEast, southLip],
  [foot, northLip, innerRail, -4],
  [foot, -1.7, innerRail, southLip],
  [innerRail, -18, east, 18],
]
type Edge = [number, number, number, number]
const guards: Edge[] = [
  [innerRail, -6, innerRail, 0.3],
  [innerRail, -4, foot, -4],
  [foot, -1.7, innerRail, -1.7],
  [foot, -6, foot, northLip],
  [foot, 0.3, foot, southLip],
  [bridgeWest, northLip, bridgeWest, southLip],
  [bridgeEast, northLip, bridgeEast, southLip],
  ...[northLip, southLip].flatMap((z): Edge[] => [
    [west, z, bridgeWest, z],
    [bridgeEast, z, foot, z],
  ]),
]
const edges = (lines: Edge[], bottom: number, top: number) =>
  lines.map(([x, z, u, v]) => centered((x + u) / 2, (z + v) / 2, Math.abs(x - u) + 0.06, Math.abs(z - v) + 0.06, top, bottom))
const stairSides: Edge[] = [-6, -4, -1.7, 0.3].map((z) => [turn, z, foot, z])
const columns = [-7.65, 1.7, 10.55].map((z) => footprint(1.02, z, 0.8, 0.8))
const counter = footprint(-1.06, -15.27, 6.4, 1.05)
// West stacks look east. The opposite stacks return around the column
// line, leaving the centre bay open to the glazed atrium.
const racks = [
  { f: footprint(-15.84, -15.88, 0.6, 3.66), n: 1 },
  { f: footprint(0.81, -15.45, 0.6, 4.52), n: 2 },
  { f: footprint(0.81, -8.07, 0.6, 3.58), n: 3 },
  { f: footprint(-15.84, 14.74, 0.6, 5.9), n: 4 },
  { f: footprint(0.81, 5.24, 0.6, 9.24), n: 5 },
  { f: footprint(0.81, 14.08, 0.6, 7.26), n: 6 },
]
const magazines = [footprint(1.25, -6.03, 1, 0.48), footprint(1.25, 0.37, 1, 0.48), footprint(0.28, -10.29, 0.48, 0.78)]
const ladder = footprint(-14.93, -15.94, 1.2, 0.68)
const counterReturns = [-8.11, 2.45]
const exitZ = -12.02
const balconyZ = -12.42
const lowerRacks = [
  { f: footprint(4.71, 14.55, 0.55, 5.75), n: 7 },
  { f: footprint(-12.65, -17.63, 5.2, 0.56), n: 8 },
]
const tables: { f: Footprint; base: number; high: boolean }[] = []
const chairs: (Chair & { base: number })[] = []
function readingRow(x: number, z: number, count: number, base = 0, alongZ = false, orange = false, spacing = 0.89) {
  const length = count * spacing + 0.14
  tables.push({ f: footprint(x, z, alongZ ? 1.12 : length, alongZ ? length : 1.12), base, high: false })
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spacing
      chairs.push({
        x: x + (alongZ ? side * 0.84 : offset),
        z: z + (alongZ ? offset : side * 0.84),
        kind: 'reader',
        yaw: alongZ ? (-side * Math.PI) / 2 : side === 1 ? Math.PI : 0,
        base,
        color: orange ? 0xdf832e : 0xeceee9,
      })
    }
}
function bar(x: number, z: number, count: number, base: number, alongZ = false, side = 1) {
  tables.push({ f: footprint(x, z, alongZ ? 0.56 : count, alongZ ? count : 0.56), base, high: true })
  for (let i = 0; i < count; i++) {
    const u = i - (count - 1) / 2
    chairs.push({
      kind: 'stool',
      x: x + (alongZ ? side * 0.58 : u),
      z: z + (alongZ ? u : -side * 0.6),
      yaw: alongZ ? -side * Math.PI / 2 : side > 0 ? 0 : Math.PI,
      base,
      color: 0xf2f1e8,
    })
  }
}
// The desk faces the long aisle. Leave the cross aisle between the two
// groups at the frosted partition clear all the way to the stair.
for (const z of [-5.02, -0.57]) readingRow(2.79, z, 4)
for (const z of [3.96, 8.05]) readingRow(2.42, z, 5)
bar(-15.84, -9.55, 4, 0, true)
for (const z of [3.96, 8.05]) {
  readingRow(-3.32, z, 5, 0, false, z > 5)
  readingRow(-9.25, z, 5, 0, false, true)
}
for (const x of [-12.56, -9.02, -5.55]) {
  readingRow(x, -11.82, 6, 0, true)
  readingRow(x, 13.35, 4, 0, true, x > -10)
}
bar(-15.84, -2.9, 6, 0, true)
// Window counters and the two banks of reading tables on either side of the void.
bar(-1.9, -17.6, 4, upper, false, -1)
bar(-15.8, -8.75, 3, upper, true)
bar(4.68, -2.83, 10, upper, true, -1)
bar(-15.8, 6.65, 6, upper, true)
bar(-6.6, 17.6, 4, upper)
readingRow(-7.76, -15.75, 8, upper)
readingRow(-2.36, -8.47, 4, upper, true, false, 0.78)
for (const x of [-7.86, -12.52]) readingRow(x, -8.83, 3, upper, true)
for (const x of [-1.77, -6.96]) readingRow(x, 5.64, 6, upper, true)
readingRow(-12.25, 5.65, 6, upper, true)
const layout = {
  id: 'delta-thu-vien',
  name: 'Thư viện Delta · tầng 1 và 2',
  building: 'delta',
  floor: 1,
  center: [(west + east) / 2, 0],
  size: [east - west, depth, 7.32],
  walkable: [[west, -18, east, 18]],
  floorLevels: [
    ...flights.map(({ z, width, start, base }) => ({
      footprint: [turn, z - width / 2, foot, z + width / 2] as RoomRect,
      height: start === turn ? base : mid,
      rise: { axis: 'x' as const, to: start === turn ? upper : 0 },
    })),
    { footprint: landing, height: mid },
    ...deck.map((footprint) => ({ footprint, height: upper, suspended: footprint[0] < innerRail ? ('upper' as const) : ('lower' as const) })),
  ],
  colliders: [
    ...tables.map(({ f, base, high }) => centered(f.x, f.z, f.w, f.d, base + (high ? 0.96 : 0.76), base)),
    ...chairs.map((c) => centered(c.x, c.z, 0.48, 0.48, c.base + (c.kind === 'stool' ? 0.75 : 0.86), c.base)),
    ...columns.map((f) => centered(f.x, f.z, f.w, f.d, 6.95)),
    ...lowerRacks.map(({ f }) => centered(f.x, f.z, f.w, f.d, 2.72)),
    ...racks.map(({ f }) => centered(f.x, f.z, f.w, f.d, upper + 2.72, upper)),
    centered(counter.x, counter.z, counter.w, counter.d, 1.13),
    centered(0.7, -7.19, 0.59, 0.42, 1.22),
    centered(-5.24, -15.43, 0.64, 0.64, 1.6),
    ...magazines.map((f) => centered(f.x, f.z, f.w, f.d, upper + 1.55, upper)),
    centered(ladder.x, ladder.z, ladder.w, ladder.d, upper + 2.35, upper),
    centered(1.32, -12, 0.18, 12, 7.24, upper),
    ...counterReturns.map((z) => centered(3.25, z, 3.68, 0.13, 7.24, upper)),
    centered(1.32, 9.18, 0.18, 17.64, 7.24, upper),
    centered(-1.1, 16.55, 9.7, 2.65, 2.86),
    ...edges(guards, upper, upper + 1.05),
    ...edges(stairSides, 0, upper + 0.01),
    ...edges(
      [
        [rear, -6, turn, -6],
        [rear, 0.3, turn, 0.3],
        [rear, -6, rear, 0.3],
      ],
      0,
      mid,
    ),
    ...edges(
      [
        [rear, -6, rear, 0.3],
        [rear, -6, turn, -6],
        [rear, 0.3, turn, 0.3],
      ],
      mid,
      mid + 1,
    ),
  ],
  spawn: { at: [3.55, -deltaDoor], yaw: -1.04 },
  exit: { at: [east - 0.66, -deltaDoor], height: 0, range: 1.46 },
  seats: chairs.map((c, i) => {
    const high = c.kind === 'stool'
    return {
      ...seat(c, i, [c.x - Math.sin(c.yaw) * 0.65, c.z - Math.cos(c.yaw) * 0.65], high ? 'Ghế cao tự học' : 'Ghế bàn đọc'),
      at: [c.x, c.base + (high ? 0.72 : 0.46), c.z] as const,
      height: c.base,
      pose: 'desk' as const,
      range: 0.6,
    }
  }),
  infoSpots: [
    {
      ...infoSpot({
        id: 'delta-library-desk',
        name: 'Quầy mượn trả',
        group: 'Thư viện Delta',
        at: [-1.06, -13.28],
        icon: '▤',
        description: 'Quầy mượn trả cạnh cửa kính, ở đầu lối đi chính của thư viện.',
        range: 2.1,
      }),
      height: 0,
    },
    {
      ...infoSpot({
        id: 'delta-library-stair',
        name: 'Khoảng thông tầng thư viện',
        group: 'Thư viện Delta',
        at: [-2.1, -2.85],
        icon: '▥',
        description: 'Vế giữa dẫn lên chiếu nghỉ. Rẽ trái hoặc phải rồi quay lại để lên tầng đọc.',
        range: 1.65,
      }),
      height: 0,
    },
    {
      ...infoSpot({
        id: 'delta-library-shelves',
        name: 'Khu giá sách theo số',
        group: 'Thư viện Delta',
        at: [-13.44, -14.5],
        icon: '▥',
        description: 'Kệ trắng viền cam được đánh số theo từng khu. Thang di động dùng để lấy sách trên cao.',
        range: 2.1,
      }),
      height: upper,
    },
    {
      ...infoSpot({
        id: 'delta-library-study',
        name: 'Dãy ghế tự học',
        group: 'Thư viện Delta',
        at: [2.89, -2.83],
        icon: '✎',
        description: 'Bàn cao và ghế trắng chạy dọc ô cửa có rèm cuốn.',
        range: 1.35,
      }),
      height: upper,
    },
    {
      ...infoSpot({
        id: 'delta-library-landing',
        name: 'Chiếu nghỉ nhìn ra thư viện',
        group: 'Thư viện Delta',
        at: [-8.7, -2.85],
        icon: '▧',
        description: 'Từ chiếu nghỉ nhìn về sàn đọc phía dưới, giữa hai vế thang trở lên tầng trên.',
        range: 1.05,
      }),
      height: mid,
    },
  ],
} satisfies RoomLayout

export const deltaLibrary = defineRoom({ ...layout, build: () => buildDelta(true) })

export async function buildReadingRoom() {
  const openings = [
    partition('north', -9.35, 4.62, 0.49, 2.85),
    partition('south', -15.65, -6.25, 0.52, 2.84),
    partition('west', -17.42, 17.42, 0.43, 2.88),
    partition('north', -15.24, 0.23, 4.01, 6.68),
    partition('south', -15.24, 0.23, 4.13, 6.68),
    partition('west', -10.25, 9.78, 4.09, 6.65),
    partition('west', balconyZ - 1.32, balconyZ + 1.32, upper, 6.34),
    partition('east', -14.38, 11.32, 0, 3.02),
    partition('east', -8.05, 2.39, upper + 0.82, 6.64),
    partition('east', exitZ - 1.16, exitZ + 1.16, upper, 6.34),
  ]
  const a = await roomArt(layout, { floor: 0x775338, walls: 0xcbd0c9, ceiling: 0x92948f }, openings)
  const {
    T,
    root,
    box,
    tube,
    round,
    glass,
    window,
    floor,
    plane,
    texture,
    baseboards,
    chair,
    panelLight,
    cassette,
    sign,
    computer,
    plant,
    bin,
  } = a
  for (let i = 0; i < 6; i++) window(openings[i], [9, 6, 22, 12, 12, 15][i], [1.8, 1.12, 1.39, 0.18, 0.29, 0.25][i], true)
  for (const z of [northLip, southLip]) box(west + 0.1, upper + 1.9, z, 0.32, 3.8, 0.64, 0xd8dcd6)
  for (const z of [-17.93, 17.93]) box(-7.5, upper + 1.9, z, 0.54, 3.8, 0.32, 0xd8dcd6)
  // Translucent roller fabric, weighted hem and frame in front of the actual hall.
  const cloth = texture(128, 128, (ctx) => {
    const light = ctx.createLinearGradient(0, 0, 0, 128)
    light.addColorStop(0, '#a6aaa7')
    light.addColorStop(0.22, '#eaeade')
    light.addColorStop(1, '#f7f6ec')
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = '#878d9533'
    for (let y = 0; y < 128; y += 2) ctx.fillRect(0, y, 128, 1)
  })
  const blind = new T.MeshBasicMaterial({ map: cloth, transparent: true, opacity: 0.79, depthWrite: false })
  for (let i = 0; i < 9; i++) {
    const z = -2.83 + (i - 4) * 1.16
    plane(1.12, 2.24, [east - 0.13, upper + 2.19, z], blind, -Math.PI / 2)
    box(east - 0.13, upper + 1.07, z, 0.045, 0.034, 1.12, 0x858d8c)
    box(east - 0.08, upper + 2.14, z - 0.58, 0.085, 2.5, 0.052, 0x788180)
    tube([east - 0.13, upper + 3.31, z - 0.57], [east - 0.13, upper + 3.31, z + 0.57], 0.053, 0xb9bdb7)
  }
  box(east - 0.06, upper + 1.01, -2.83, 0.14, 0.09, 10.44, 0x808682)
  // Two different doors along the cross aisle. The east vestibule looks into Delta.
  const view = window(openings[6], 2)
  view.position.x -= 1.54
  view.scale.set(2.45, 1.9, 1)
  for (const h of [-0.09, 3.32]) box(west - 0.78, upper + h, balconyZ, 1.56, 0.18, 5.8, 0xcaccc7)
  for (let i = -9; i <= 9; i++) box(west - 1.42, upper + 0.51, balconyZ + i * 0.32, 0.037, 1.02, 0.037, 0x7e898b)
  box(west - 1.42, upper + 1.03, balconyZ, 0.069, 0.068, 5.8, 0x7e898b)
  for (const [x, z, side] of [[west, balconyZ, 1], [1.25, exitZ, -1]]) {
    glass(2.32, 3.1, [x, upper + 1.55, z], Math.PI / 2)
    for (const dz of [-1.16, 0, 1.16]) box(x, upper + 1.55, z + dz, 0.09, 3.1, 0.071, 0xc5c9c6)
    for (const h of [0.06, 2.36, 3.07]) box(x, upper + h, z, 0.1, 0.08, 2.32, 0xb9c2bf)
    for (const dz of [-0.11, 0.11]) box(x + side * 0.1, upper + 1.12, z + dz, 0.06, 0.49, 0.037, 0x757e7a)
  }
  for (const [start, end] of [[-18, exitZ - 1.16], [exitZ + 1.16, -6], [0.36, 18]]) {
    box(1.32, upper + 2, (start + end) / 2, 0.18, 4, end - start, 0xe4e5df)
  }
  for (const z of counterReturns) box(3.25, upper + 2, z, 3.68, 4, 0.13, 0xe1e3de)
  box(1.32, upper + 3.55, exitZ, 0.18, 0.9, 2.32, 0xe4e5df)
  for (const dz of [-1.12, 0, 1.12]) box(1.18, upper + 1.2, exitZ + dz, 0.05, 2.4, 0.07, 0x868d8a)
  box(1.23, upper + 0.95, exitZ, 0.06, 0.09, 2.32, 0xc5c9c6)
  sign(0.62, 0.2, [1.19, upper + 3.24, exitZ], 'EXIT', '', -Math.PI / 2, '#186441', '#fff')
  baseboards(0x95602e)
  // The facing atrium is built by buildDelta, with no exterior window backdrop.
  const frost = new T.MeshBasicMaterial({ color: 0xe0e6e5, opacity: 0.65, transparent: true, side: T.DoubleSide, depthWrite: false })
  frost.forceSinglePass = true
  for (const opening of openings.slice(7)) {
    const { from, to, bottom, top } = opening
    const center = (from + to) / 2,
      length = to - from
    glass(length, top - bottom, [east, (top + bottom) / 2, center], Math.PI / 2)
    for (let z = from; z < to; z += bottom ? 1.16 : 1.46) {
      if (!bottom && Math.abs(z + deltaDoor) < 1.17) continue
      box(east, (top + bottom) / 2, z, 0.037, top - bottom, 0.025, 0x93aba7)
    }
    if (bottom) continue
    plane(length, 0.38, [east - 0.034, bottom + 1.06, center], frost, Math.PI / 2)
    for (const y of [1.31, 1.42]) box(east - 0.035, bottom + y, center, 0.012, 0.033, length, 0xbfc8c5)
  }
  for (const z of [-11.17, -8.83, -6.65, 1.25, 9.7]) box(east, 1.52, z, 0.15, 3.04, 0.13, 0x787f7f)
  for (const z of [-10.09, -9.91]) box(east, 1.09, z, 0.21, 0.71, 0.045, 0x626868)
  box(east, 2.6, -deltaDoor, 0.18, 0.48, 2.34, 0x1f5755)
  sign(2.29, 0.44, [east + 0.1, 2.6, -deltaDoor], 'THƯ VIỆN  ·  LIBRARY', 'TẦNG 1 + 2', Math.PI / 2, '#205953', '#fff')
  sign(2.29, 0.44, [east - 0.1, 2.6, -deltaDoor], 'SẢNH DELTA', '', -Math.PI / 2, '#205953', '#fff')
  const decking = floor('wood', 0x765748, 1.81, footprint(layout.center[0], 0, east - west, depth))
  decking.userData.stackedFloor = true
  const varnish = decking.material as InstanceType<typeof T.MeshPhongMaterial>
  varnish.map!.repeat.y = depth / 2.75
  varnish.specular.setHex(0x706e68)
  varnish.shininess = 72
  const { instanceBatch } = await import('../builder.ts')

  for (const [x1, z1, x2, z2] of deck) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2,
      w = x2 - x1,
      d = z2 - z1
    box(x, upper - 0.11, z, w, 0.22, d, 0xbabcb4)
    // Sample the inside of the slab as well as the discontinuous outer edges in WalkSurface.
    const surface = new T.Mesh(new T.PlaneGeometry(w, d, 2, 2), varnish)
    surface.userData.stackedFloor = true
    surface.name = 'Reading gallery floor'
    surface.rotation.x = -Math.PI / 2
    surface.position.set(x, upper + 0.006, z)
    root.add(surface)
    const uv = surface.geometry.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x1 - west + uv.getX(i) * w) / (east - west), (18 - z2 + uv.getY(i) * d) / depth)
  }
  const reflections: [number, number][] = []
  const galleryLights: [number, number][] = []
  for (const [x1, z1, x2, z2, y] of [
    [west, -15.48, east, northLip, 3],
    [west, southLip, east, 18, 3],
    [bridgeWest, northLip, bridgeEast, southLip, 3],
    [innerRail, northLip, east, southLip, 3],
    [west, -18, east, 18, 7.3],
  ]) {
    const cx = (x1 + x2) / 2,
      cz = (z1 + z2) / 2,
      length = z2 - z1
    // Retain the existing downstairs light grid where the soffit remains.
    const gridStart = y === 3 && z1 === southLip ? 0.3 : z1
    const lamps = y === 3 ? reflections : galleryLights
    for (let x = x1 + 0.42; x < x2; x += 3.76) {
      box(x, y - 0.104, cz, 0.3, 0.21, length, 0x9ba09e)
      if (x + 0.68 > x2) continue
      tube([x + 0.59, y - 0.22, z1], [x + 0.59, y - 0.22, z2], 0.036, 0xa23226)
      for (let i = 0; i < 4; i++) box(x + 0.76 + 0.07 * i, y - 0.14, cz, 0.036, 0.034, length, 0x777f81)
      if (x + 2.32 > x2) continue
      for (let z = gridStart + 1.6; z < z2 - 0.4; z += 3.13) {
        panelLight(x + 1.74, z, y - 0.35, 1.12, 0.71)
        lamps.push([x + 1.74, z])
      }
    }
    for (let z = gridStart + 0.55; z < z2; z += 5.97) {
      if (z < z1) continue
      box(cx, y - 0.13, z, x2 - x1, 0.26, 0.34, 0xb3b5b2)
      tube([x1, y - 0.28, z + 0.2], [x2, y - 0.28, z + 0.2], 0.034, 0x9d332a)
    }
  }
  root.add(a.floorFixtureReflection(32.4, -18, 18, 0.011, 2.65, reflections, 0xfff7ec))
  // Share one reflection atlas across the slabs, leaving the well open.
  const sheen = a.floorFixtureReflection(32.4, -18, 18, upper + 0.011, 6.95, galleryLights, 0xfff7ec)
  for (const [x1, z1, x2, z2] of deck) {
    const patch = sheen.clone()
    patch.position.set((x1 + x2) / 2, sheen.position.y, (z1 + z2) / 2)
    patch.scale.set((x2 - x1) / 32.4, (z2 - z1) / 36, 1)
    root.add(patch)
  }
  for (const y of [2.65, 6.93]) {
    for (const x of [-11.8, -1.92]) {
      const start = y < upper && x > -8 ? -15.48 : -17.95
      const ductX = y < upper && x < -8 ? -12.23 : x + 0.86
      box(ductX, y + 0.14, (17.95 + start) / 2, 0.54, 0.18, 17.95 - start, 0x909a9c)
      for (let z = Math.ceil(start); z <= 17; z += 2) box(ductX, y + 0.132, z, 0.58, 0.21, 0.041, 0x737b7c)
      for (const z of [-11.5, -4.25, 6.5, 14.5]) {
        cassette(x, z, y, 1.04)
        tube([x + 0.36, y + 0.01, z], [ductX, y + 0.15, z], 0.119, 0xc2c7c7)
      }
    }
  }
  {
    const x = 0.56,
      z = -7.19
    for (let i = 0; i < 4; i++) {
      box(x + 0.094 * i, 0.26 + i * 0.29, z, 0.31, 0.038, 0.48, 0xf1eee7)
      box(x + 0.094 * i, 0.33 + i * 0.29, z, 0.245, 0.074, 0.38, i % 2 ? 0x927556 : 0xe8ddcb)
    }
    tube([x - 0.14, 0, z], [x + 0.19, 1.22, z], 0.031, 0xb7bdbe)
  }
  // Cable tray, conduit drops and ceiling hangers over the cross aisle.
  for (let i = 0; i < 5; i++) box(-0.27 + i * 0.065, 2.92, -2.85, 0.032, 0.05, 6.29, 0x6f7573)
  for (const z of [-4.7, -3.34, -1.73, -0.35]) {
    box(-0.16, 2.86, z, 0.53, 0.043, 0.048, 0x646b69)
    box(-0.16, 2.94, z, 0.027, 0.14, 0.027, 0x646b69)
  }
  tube([-2.94, 2.72, -1.68], [east, 2.72, -1.68], 0.028, 0x9e3829)
  for (const c of columns) {
    box(c.x, 3.65, c.z, c.w, 7.3, c.d, 0xd8dcd6)
    sign(0.73, 0.33, [c.x - 0.404, 1.93, c.z], 'FPT UNIVERSITY', 'THƯ VIỆN', -Math.PI / 2, '#2b455e', '#fff')
    box(c.x, 0.07, c.z, 0.83, 0.14, 0.83, 0x935e3c)
  }
  for (const {
    f: { x, z, w, d },
    base,
    high,
  } of tables) {
    const h = high ? 0.96 : 0.76
    const steel = base || high ? 0xe8eae6 : 0x838a90
    box(x, base + h - 0.021, z, w, 0.042, d, high ? (base ? 0x998578 : 0xe2e2db) : base ? 0x70594d : 0x888887)
    if (base && high) {
      box(x, base + h - 0.12, z, w - 0.08, 0.14, d - 0.08, 0xb1a89f)
      const segments = Math.ceil(Math.max(w, d) / 1.5)
      for (let i = 1; i < segments; i++) {
        const offset = i / segments - 0.5
        box(x + (w > d ? offset * w : 0), base + h / 2, z + (w > d ? 0 : offset * d), w > d ? 0.048 : 0.48, h, w > d ? 0.48 : 0.048, steel)
      }
    }
    box(x, base + h - 0.059, z, w - 0.083, 0.04, d - 0.083, steel)
    const alongZ = d > w
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) box(x + s * (w / 2 - 0.074), base + h / 2, z + t * (d / 2 - 0.074), 0.04, h - 0.06, 0.04, steel)
      if (base || high)
        box(
          x + (alongZ ? 0 : s * (w / 2 - 0.074)),
          base + 0.042,
          z + (alongZ ? s * (d / 2 - 0.074) : 0),
          alongZ ? w - 0.1 : 0.05,
          0.05,
          alongZ ? 0.05 : d - 0.1,
          0xe8eae6,
        )
    }
  }
  const shade = texture(64, 64, (ctx) => {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    gradient.addColorStop(0, '#28130997')
    gradient.addColorStop(1, '#28130900')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 64, 64)
  })
  const shadows = [...tables, ...chairs.map((c) => ({ f: footprint(c.x, c.z, 0.63, 0.64), base: c.base }))]
  root.add(
    instanceBatch(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
      shadows,
      (pose, { f, base }) => {
        pose.position.set(f.x, base + 0.014, f.z)
        pose.rotation.x = -Math.PI / 2
        pose.scale.set(f.w + 0.47, f.d + 0.45, 1)
      },
    ),
  )
  // Fluted fan-shaped backs at the upper study desks.
  const back = new T.PlaneGeometry(1, 1, 16, 3)
  const vertices = back.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    const t = vertices.getY(i) + 0.5,
      u = 2 * vertices.getX(i)
    vertices.setXYZ(
      i,
      u * (0.128 + 0.102 * t),
      0.447 + t * (0.402 - 0.045 * u ** 4),
      -0.195 - t * 0.057 + u * u * 0.075 + ((i % 17) % 2) * 0.011,
    )
  }
  back.computeVertexNormals()
  const flutes = texture(128, 128, (ctx) => {
    ctx.fillStyle = '#fcfdfa'
    ctx.fillRect(0, 0, 128, 128)
    for (let x = 7; x < 124; x += 6) {
      ctx.fillStyle = '#ccd1cd'
      ctx.fillRect(x, 39, 2, 89)
    }
    ctx.fillStyle = '#000'
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.ellipse(64, 17, 16, 5, 0, 0, Math.PI * 2)
    ctx.fill()
  })
  const shell = new T.MeshPhongMaterial({ map: flutes, alphaTest: 0.5, side: T.DoubleSide })
  root.add(
    instanceBatch(
      back,
      shell,
      chairs.filter((c) => c.base && c.kind === 'reader'),
      (pose, c) => {
        pose.position.set(c.x, c.base, c.z)
        pose.rotation.y = c.yaw
      },
    ),
  )
  // White moulded shells and bent tubular sled legs, batched with the room.
  for (const c of chairs) {
    if (c.kind === 'stool') {
      chair(c, c.base)
      if (c.base) {
        const dx = -Math.sin(c.yaw), dz = -Math.cos(c.yaw)
        box(c.x + dx * 0.18, c.base + 0.782, c.z + dz * 0.18, 0.39, 0.13, 0.046, 0xf1f2ef, c.yaw)
      }
      continue
    }
    const { x, z, base: y, yaw, color } = c,
      cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    const at = (u: number, h: number, v: number) => [x + cos * u + sin * v, y + h, z + cos * v - sin * u] as const
    box(...at(0, 0.432, 0), 0.445, 0.056, 0.435, color!, yaw)
    for (const s of [-1, 1]) {
      if (!y) box(...at(0.198 * s, 0.635, -0.205), 0.045, 0.38, 0.05, color!, yaw)
      for (const v of [-0.17, 0.17]) tube(at(s * 0.18, 0.42, v), at(s * 0.215, 0.023, v * 1.18), 0.014, 0xb8c0bf, 6)
      box(...at(s * 0.215, 0.023, 0), 0.025, 0.025, 0.42, 0xb8c0bf, yaw)
    }
    if (y) continue
    box(...at(0, 0.581, -0.205), 0.374, 0.25, 0.043, color!, yaw)
    box(...at(0, 0.8, -0.217), 0.435, 0.07, 0.05, color!, yaw)
    box(...at(0, 0.733, -0.21), 0.044, 0.069, 0.045, color!, yaw)
  }
  box(counter.x, 0.51, counter.z, counter.w, 1.02, counter.d, 0xdedcd2)
  box(counter.x, 1.076, counter.z, counter.w + 0.1, 0.11, 1.12, 0xf3efe7)
  for (const y of [0.08, 1.02]) box(counter.x, y, counter.z + 0.54, counter.w, 0.095, 0.04, 0xdc812b)
  for (const x of [-3.25, -1.06, 1.1]) computer(x, counter.z, 0, 1.13, 0.43)
  sign(2.12, 0.36, [counter.x, 0.67, counter.z + 0.55], 'THƯ VIỆN DELTA', 'MƯỢN · TRẢ', 0, '#f1eee5', '#995420')
  const lanterns = [0x82b9ba, 0xe1ac3c, 0xc96458, 0xd1deda, 0x7ea458]
  for (let i = 0; i < 17; i++) {
    const x = -5 + i * 0.5,
      y = 2.28 + 0.18 * Math.cos(i * 1.45)
    box(x, (y + 2.89) / 2, -14.44, 0.009, 2.89 - y, 0.009, 0xc8cfca)
    round([x, y, -14.44], [0.113, 0.17, 0.113], lanterns[i % lanterns.length], [0, 0, 0], 8)
  }
  for (let i = 0; i < 8; i++) {
    const x = counter.x + (i - 3.5) * 0.79
    box(x, 0.55, counter.z + 0.535, 0.016, 0.84, 0.014, 0xaaa79b)
    box(x, 0.78, counter.z + 0.545, 0.45, 0.18, 0.012, 0xa19886)
  }
  // Lattice-front study alcoves with solid acoustic backs behind the orange seats.
  for (let i = 0; i < 4; i++) {
    const x = -4.73 + i * 2.42
    box(x, 1.18, 17.83, 2.39, 2.32, 0.09, [0x385c99, 0x658677, 0x60867f, 0x469897][i])
    box(x, 0.75, 16.48, 2.28, 0.08, 0.87, 0x9f8972)
    for (const side of [-1, 1]) {
      box(x + side * 1.19, 1.05, 16.51, 0.06, 2.1, 2.46, 0xd3e0dc)
      tube([x + side * 1.19, 2.08, 17.79], [x, 2.88, 17.79], 0.055, 0xe9ebe6)
    }
    box(x, 2.88, 16.51, 0.068, 0.068, 2.46, 0xe9ebe6)
  }
  for (let i = 0; i < 4; i++) {
    const x = -4.73 + i * 2.42
    for (const s of [-1, 1]) {
      box(x + s * 1.19, 1.05, 15.27, 0.074, 2.1, 0.09, 0xeeeee8)
      tube([x + s * 1.19, 2.08, 15.27], [x, 2.88, 15.27], 0.055, 0xe9ebe6)
    }
  }
  const { pbrMaterial } = await import('../../world/materials.ts')
  const palette = [
    '#e7dfcb',
    '#334e66',
    '#a54337',
    '#708eae',
    '#a4ab93',
    '#c0b3a0',
    '#6f7e47',
    '#575c77',
    '#d09b53',
    '#719a93',
    '#d6cfd0',
    '#3d5167',
  ]
  const bookMap = texture(
    512,
    256,
    (ctx, rng) => {
      ctx.fillStyle = '#747b81'
      ctx.fillRect(0, 0, 512, 256)
      for (let x = 9; x < 500; ) {
        const width = 9 + rng() * 15,
          height = 145 + rng() * 98
        ctx.fillStyle = palette[Math.floor(rng() * palette.length)]
        ctx.fillRect(x, 256 - height, width, height)
        ctx.fillStyle = '#fff6df55'
        ctx.fillRect(x + 1, 258 - height, 2, height - 2)
        ctx.fillStyle = '#e5dcc7'
        ctx.fillRect(x + 3, 213, width - 6, 17)
        x += width + 3 + (rng() > 0.73 ? 22 : 0)
      }
    },
    6411,
  )
  const bookMaterial = pbrMaterial('wall', { map: bookMap, roughness: 0.77 })
  const bookFaces: { x: number; y: number; z: number; width: number; yaw: number }[] = []
  for (const { f, n } of [...racks, ...lowerRacks]) {
    const base = n > 6 ? 0 : upper
    const yaw = f.w > 1 ? (f.z > 0 ? Math.PI : 0) : f.x < -8 ? Math.PI / 2 : -Math.PI / 2
    const len = f.w > 1 ? f.w : f.d,
      dep = f.w > 1 ? f.d : f.w
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const part = (u: number, y: number, v: number, sx: number, sy: number, sz: number, col: number) =>
      box(f.x + u * c + v * s, base + y, f.z - u * s + v * c, sx, sy, sz, col, yaw)
    part(0, 0.073, 0, len + 0.06, 0.146, dep + 0.035, 0xd77926)
    part(0, 1.39, 0, len, 2.5, 0.072, 0xd2d5d1)
    const bays = base ? Math.round(len / 0.89) : 6
    for (let i = 0; i <= bays; i++) {
      const outer = i === 0 || i === bays
      const u = (i / bays - 0.5) * len
      part(u, 1.413, 0, outer ? 0.068 : 0.038, 2.594, dep, outer && !base ? 0xd08c4a : 0xf0f0e7)
      if (base && outer) part(u, 1.4, 0.306, 0.045, 2.6, 0.023, 0xec7f1a)
    }
    for (let level = 0; level <= 6; level++) part(0, 0.151 + level * 0.421, 0, len, 0.038, dep, 0xf1f0e7)
    for (let level = 0; level < 6; level++)
      for (let section = 0; section < bays; section++) {
        const u = ((section + 0.5) / bays - 0.5) * len,
          v = dep * (base ? 0.45 : 0.37)
        bookFaces.push({
          x: f.x + u * c + v * s,
          y: base + 0.17 + (level + 0.45) * 0.421,
          z: f.z - u * s + v * c,
          width: len / bays - 0.034,
          yaw,
        })
      }
    const end = [1, 5, 6].includes(n) ? -1 : 1
    const label = end * (len / 2 - (n === 1 ? 0.61 : 0.14))
    part(label, 1.41, 0.31, 0.42, 2.55, 0.04, 0xf2f2ec)
    part(0, 2.72, 0, len, 0.075, dep, 0xe28a2d)
    const point = (h: number, v: number) =>
      [f.x + c * label + v * s, base + h, f.z - s * label + v * c] as const
    sign(base ? 0.4 : 0.37, base ? 0.48 : 0.41, point(2.39, 0.34), String(n), '', yaw, base ? '#df6818' : '#f1f1ea', base ? '#fff' : '#a84619')
    for (const y of [1.95, 1.55]) {
      part(label, y, 0.343, 0.31, 0.37, 0.018, 0xc6833b)
      part(label, y, 0.357, 0.286, 0.338, 0.018, 0xf6f4ee)
    }
  }
  root.add(
    instanceBatch(new T.PlaneGeometry(1, 0.379), bookMaterial, bookFaces, (pose, { x, y, z, width, yaw }) => {
      pose.position.set(x, y, z)
      pose.scale.set(width, 1, 1)
      pose.rotation.y = yaw
    }),
  )
  // Sloping wire periodical stands on the returns of the stacks.
  for (const { x, z, w, d } of magazines) {
    const alongX = w > d, side = z < -1 ? 1 : -1
    const at = (u: number, y: number) =>
      [x + (alongX ? u : y * 0.21 - 0.16), upper + y, z + (alongX ? side * (0.16 - y * 0.21) : u)] as const
    const width = Math.max(w, d)
    for (const sign of [-1, 1]) {
      const u = sign * width * 0.49
      tube(at(u, 0), at(u, 1.55), 0.018, 0xbfc3c0)
      tube(at(u, 1.55), [x + (alongX ? u : 0.19), upper, z + (alongX ? -side * 0.19 : u)], 0.015, 0xbfc3c0)
    }
    for (let i = 0; i < 6; i++) {
      const y = 0.1 + i * 0.24
      for (const h of [y, y + 0.07]) tube(at(-width / 2, h), at(width / 2, h), 0.01, 0xc0c3ba)
      if (i < 2) continue
      for (let k = -1; k < 2; k++) {
        const [x, h, z] = at(k * width * 0.31, y + 0.12)
        const color = [0x9d3523, 0xeab32c, 0x456181, 0xe2d5ba][(k + i) % 4]
        box(x, h, z, width * 0.27, 0.22, 0.034, color, alongX ? 0 : Math.PI / 2)
        box(x, h + 0.05, z, width * 0.23, 0.032, 0.04, 0xf5f3eb, alongX ? 0 : Math.PI / 2)
      }
    }
  }
  for (const z of [ladder.z - 0.28, ladder.z + 0.28]) {
    tube([-14.34, upper + 0.1, z], [-15.53, upper + 2.4, z], 0.036, 0xe97519)
    tube([-15.49, upper + 0.1, z], [-15.53, upper + 2.4, z], 0.027, 0xdb792e)
    for (const x of [-14.34, -15.49]) round([x, upper + 0.07, z], [0.074, 0.058, 0.074], 0x424846, [Math.PI / 2, 0, 0])
  }
  for (let i = 0; i < 9; i++) box(-14.42 - i * 0.134, upper + 0.26 + i * 0.26, ladder.z, 0.13, 0.05, 0.6, 0xf17b1b)

  box((rear + turn) / 2, mid - 0.085, -2.85, turn - rear, 0.17, 6.3, 0x464b50)
  const panes: { x: number; y: number; z: number; w: number; h: number; yaw: number }[] = []
  function guard([x, z, u, v]: Edge, y: number) {
    const length = Math.hypot(x - u, z - v),
      count = Math.ceil(length / 1.38)
    tube([x, y + 1.035, z], [u, y + 1.035, v], y === upper ? 0.022 : 0.034, 0xb7c2bd)
    if (y === upper) box((x + u) / 2, y + 0.041, (z + v) / 2, Math.abs(u - x) + 0.05, 0.08, Math.abs(v - z) + 0.05, 0x444e57)
    for (let i = 0; i <= count; i++) {
      const px = x + ((u - x) * i) / count, pz = z + ((v - z) * i) / count
      if (y === upper) {
        box(px, y + 0.51, pz, 0.018, 1.02, 0.018, 0x728080)
        for (const h of [0.14, 0.91]) box(px, y + h, pz, 0.074, 0.045, 0.074, 0xa8b3b1)
      } else box(px, y + 0.51, pz, 0.04, 1.02, 0.04, 0xa8b3b1)
      if (i !== count)
        panes.push({
          x: x + ((u - x) * (i + 0.5)) / count,
          y: y + 0.54,
          z: z + ((v - z) * (i + 0.5)) / count,
          w: length / count - 0.035,
          h: 0.96,
          yaw: x === u ? Math.PI / 2 : 0,
        })
    }
  }
  for (const edge of guards) guard(edge, upper)
  for (const edge of [
    [rear, -6, rear, 0.3],
    [rear, -6, turn, -6],
    [rear, 0.3, turn, 0.3],
  ] as Edge[])
    guard(edge, mid)

  const railMaterial = new T.MeshPhongMaterial({
    color: 0xc7e5e4,
    opacity: 0.21,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  railMaterial.forceSinglePass = true
  root.add(
    instanceBatch(new T.PlaneGeometry(1, 1), railMaterial, panes, (pose, p) => {
      pose.position.set(p.x, p.y, p.z)
      pose.scale.set(p.w, p.h, 1)
      pose.rotation.y = p.yaw
    }),
  )
  for (const { z, width, start, end, base } of flights) {
    const steps = base === 0 ? 11 : 10
    const run = (end - start) / steps
    for (let i = 0; i < steps; i++) {
      const x = start + (i + 0.5) * run,
        y = base + ((i + 0.5) * mid) / steps
      const thickness = base ? 0.067 : mid / steps
      box(x, y - thickness / 2, z, Math.abs(run) + 0.002, thickness, width - 0.09, 0x373c44)
      box(x - run * 0.502, y - 0.016, z, 0.004, 0.018, width - 0.1, 0x83898d)
    }
    for (const side of [-1, 1]) {
      const edge = z + side * (width / 2 - 0.035)
      tube([start, base + 0.024, edge], [end, base + mid + 0.024, edge], 0.071, 0xabb2b2)
      tube([start, base + 1.035, edge], [end, base + mid + 1.035, edge], 0.032, 0xa7b6b4)
      for (let i = 0; i <= 4; i++)
        box(start + ((end - start) * i) / 4, base + (mid * i) / 4 + 0.515, edge, 0.043, 1.03, 0.043, 0xb4c1c1)
      // Shear the pane so both ends remain plumb.
      const pane = plane(Math.abs(end - start), 0.95, [(start + end) / 2, base + mid / 2 + 0.54, edge], railMaterial)
      pane.geometry.applyMatrix4(new T.Matrix4().makeShear(mid / (end - start), 0, 0, 0, 0, 0))
    }
  }
  plant(-5.24, -15.43, 1.2)
  bin(1.02, -7.77, 0x879d91)
  for (const [x, z] of [
    [-1.1, -15],
    [-13.4, 5],
    [-8, -13],
  ]) {
    const fill = new T.PointLight(0xf7f8ed, 10, 7, 2)
    fill.position.set(x, x < -7 ? 6.2 : 2.5, z)
    root.add(fill)
  }
  const light = new T.PointLight(0xe8f0ff, 25, 10, 2)
  light.position.set(-9.4, 5.75, -2.85)
  root.add(light)
  return a.finish()
}
