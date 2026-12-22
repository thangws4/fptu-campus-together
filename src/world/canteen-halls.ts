import { centered, infoSpot } from '../interiors/kit.ts'
import type { Collider, RoomLink, Seat } from '../interiors/types.ts'
import { canteenEquipment, dining, diningColliders, diningSeats, halfTurn, seat, type FoodStall, type TableRow } from '../interiors/rooms/service-shared.ts'
import type { Location, Point } from './campus-layout.ts'

/**
 * Căng tin 1 and 2 are open steel halls on the outdoor map. Their furniture keeps the
 * relative layout read from the tour panoramas (pano82/86 inside hall 1, pano84 in hall 2).
 * The first dining plan runs along the long roof axis. Its +x points to the entrance
 * and its -z points to the shop windows. Hall 2 has two breaks in each gable rail, with Gamma on +z.
 * Hall 1 positions are triangulated from the orange columns, shop signs and table rows
 * seen in both pano82 (plan 10.30, 4.66) and pano86 (plan -16.52, -12.98).
 */
export type ShopFront = {
  kind: 'mart' | 'coffee' | 'salon' | 'meditation'
  x: number; z: number; width: number; depth: number; yaw: number
  /** Enclosed shop interior entered at this frontage; the open Highlands counter has none. */
  room?: string
  name: string; description: string
}
export type CanteenHall = {
  id: 'can-tin-1' | 'can-tin-2'; name: string; building: 'service' | 'service-west'
  origin: Point; size: readonly [width: number, depth: number]; roof: number; west: boolean
  rows: readonly TableRow[]; columns: readonly Point[]
  counterZ?: number; stalls: readonly FoodStall[]; backStalls: readonly FoodStall[]; fronts: readonly ShopFront[]
  equipment: readonly { kind: 'sink' | 'cooler' | 'rack' | 'bin'; x: number; z: number; w: number; h: number; d: number }[]
  cafeTables: readonly Point[]
  /** Hall-local posts along the open sides, replacing the shell's even facade spacing. */
  edgeColumns: readonly Point[]
  /** Half width of the road arcade in hall 1. Hall 2 uses only the rail openings. */
  doorHalf: number
  /** Open stretches without rail, hall-local z ranges; side 1 is +x, -1 is -x (lake in hall 1). */
  openings: readonly { side: 1 | -1; from: number; to: number }[]
  stools: readonly Point[]; holes: readonly Collider[]
  /** Blank shop-row walls filling the gaps between shopfronts, from the hall edge to the back. */
  walls: readonly { x: number; z: number; width: number; depth: number }[]
  colliders: readonly Collider[]; seats: readonly Seat[]; links: readonly RoomLink[]; infoSpots: readonly Location[]
}

/**
 * Building-local features of the Căng tin 1 shell. The well is the open tree court from Topview;
 * its corner columns sit at -21.1°, 3.1° and 17.7° in pano82F. The larger square is a raised
 * louvred lantern over open floor: pano82L sees its five orange columns, not a courtyard.
 */
export const canteenOneWell = { x: -4.62, z: -3.41, width: 6.05, depth: 6.0, planter: [2.98, 2.81] as Point }
export const canteenOneCourt = { x: 16.78, z: -2.25, width: 9.95, depth: 9.5 }
/** Pano86: the arcade support where the dark tile bands from Highlands turn along the shop row. */
export const coffeeColumn: Point = [-13.06, -10.98]
/** Hall floor height above the building base (top of the shell slab). */
export const canteenFloor = .15
// Topview roof corners (1415,338), (1650,501), (1382,874), (1145,709) on the 4608 mosaic.
// Hall 2 plan (x,z) maps to shell (-x,-z). From the blue aisle, -z faces
// Mango, +z faces Gamma, -x faces the bamboo gable and +x the cart plaza.
export const westHall = {
  width: 58.3, depth: 36.4, counterZ: -16.35, aisleZ: -.25, sideWall: .16,
  endPostZ: 12.4, apron: 1.8, counterDepth: 1.46,
  get wallZ() { return -this.counterZ + this.counterDepth / 2 },
  get counterEdge() { return this.wallZ - this.counterDepth },
}
// Pano84: bamboo end by the kitchen (B right) and white Mango (F left),
// then the far end by Mini Mart (B left) and yellow Mango (R left).
const railEnd = westHall.endPostZ + .245
export const westOpenings = ([-1, 1] as const).flatMap(side => [
  { side, from: railEnd, to: westHall.counterEdge },
  { side, from: -westHall.counterEdge, to: -railEnd },
])
export const westLanterns = [-11.9, 11.9].map(x => ({ x, z: 1.85, width: 12, depth: 13 }))

// The first plan is turned +90 degrees from the building. Project the actual roof openings.
const toPlan = (x: number, z: number): Point => [-z, x]
const overlaps = (a: Collider, b: Collider) =>
  a.footprint[0] < b.footprint[2] && a.footprint[2] > b.footprint[0] && a.footprint[1] < b.footprint[3] && a.footprint[3] > b.footprint[1]
/** Shortens a table row (chairs reach .915 m either side) so it clears columns, posts and planters. */
function fitRow(row: TableRow, solids: readonly Collider[]): TableRow | undefined {
  const [across, along] = row.transverse ? [row.z, row.x] : [row.x, row.z]
  let lo = along - row.length / 2, hi = along + row.length / 2
  for (const { footprint: [a, b, c, d] } of solids) {
    const [x1, z1, x2, z2] = row.transverse ? [b, a, d, c] : [a, b, c, d]
    if (x1 >= across + .915 || x2 <= across - .915 || z1 >= hi || z2 <= lo) continue
    if (z1 - lo >= hi - z2) hi = z1 - .25
    else lo = z2 + .25
  }
  return hi - lo >= 2.2 ? { ...row, [row.transverse ? 'x' : 'z']: (lo + hi) / 2, length: hi - lo } : undefined
}
const clear = (colliders: readonly Collider[], [x, z]: Point) =>
  !colliders.some(({ footprint: [x1, z1, x2, z2] }) => x > x1 - .34 && x < x2 + .34 && z > z1 - .34 && z < z2 + .34)
// Pano86 stands at the lake end of the arcade: Highlands fills the corner (fascia -99° to -8.5°),
// a white wall and the meditation door (10°–15°) follow, then the hose cabinet, the black salon
// frame (from 20.7°) and the red Mart fascia. Pano82 sees the AnViet fascia from 24.7° to 60°.
const canteenOneFronts: readonly ShopFront[] = [
  { kind: 'coffee', x: -16.2, z: -15.95, width: 6.0, depth: 11.55, yaw: 0, name: 'Highlands Coffee',
    description: 'Quầy cà phê mở dưới biển tròn đỏ, có tủ bánh, máy pha và bảng menu điện tử. Ngồi ghế quầy để gọi món.' },
  { kind: 'salon', x: 1.3, z: -15.95, width: 9.46, depth: 11.55, yaw: 0, room: 'dich-vu-hair-salon-nails', name: 'Hair Salon & Nails',
    description: 'Cửa kính khung đen có dải giấy mờ; bên trong thấy ghế cắt tóc, gương và kệ sản phẩm.' },
  { kind: 'mart', x: 12.93, z: -15.95, width: 13.76, depth: 11.55, yaw: 0, room: 'dich-vu-sieu-thi', name: 'Siêu thị AnViet Mart',
    description: 'AnViet Mart có biển đỏ lớn và vách kính nhìn thẳng vào kệ hàng, tủ nước và quầy tính tiền. Cửa kính ở giữa mặt tiền.' },
  { kind: 'meditation', x: -8.4, z: -15.95, width: 2.1, depth: 10.65, yaw: 0, room: 'dich-vu-phong-thien', name: 'Phòng thiền',
    description: 'Cửa kính trắng trong bức tường giữa Highlands và salon dẫn tới phòng thiền yên tĩnh, có vách nan gỗ và rèm sáo.' },
]

// Pano82B/L and pano86R: the gable counters from the lake corner to the road side.
const canteenOneBack: FoodStall[] = [
  { x: -18.3, width: 3.9, name: 'ĐỒ ĂN · GIẢI KHÁT', tagline: 'HAMBURGER · PIZZA · TRÀ SỮA', titleColor: '#be4c28', base: 0xa95736, feature: true, shutter: true, items: [] },
  { x: -14.1, width: 4.3, name: '', tagline: '', titleColor: '#5d5a55', base: 0x8d8a84, shutter: true, items: [] },
  { x: -7.14, width: 9.50, name: 'SIMDO', tagline: '', titleColor: '#ddd9cd', base: 0x707272, feature: true, shutter: true, items: [],
    fascia(ctx, w, h) {
      const brand = w * .28
      ctx.fillStyle = '#353677'; ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#e9e6d2'; ctx.fillRect(5, 5, brand - 7, h - 10)
      ctx.textAlign = 'center'; ctx.fillStyle = '#353833'
      ctx.beginPath(); ctx.arc(brand / 2, h * .33, h * .22, 0, 2 * Math.PI); ctx.fill()
      ctx.strokeStyle = '#d47933'; ctx.lineWidth = 5
      ctx.beginPath(); ctx.arc(brand * .48, h * .29, h * .11, .5, 5.9); ctx.arc(brand * .53, h * .39, h * .105, 3.5, 8.9); ctx.stroke()
      ctx.font = `bold ${h * .24}px sans-serif`; ctx.fillText('SIMDO', brand / 2, h * .81, brand - 18)
      const colors = ['#c8703a', '#e4b155', '#a53825', '#627736', '#715346']
      for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
        const cw = (w - brand - 4) / 5, ch = (h - 6) / 3, x = brand + col * cw, y = 3 + row * ch
        ctx.fillStyle = '#c5bea4'; ctx.fillRect(x + 3, y + 2, cw - 6, ch - 4)
        ctx.fillStyle = '#e6ddba'; ctx.beginPath(); ctx.ellipse(x + cw / 2, y + ch / 2, cw * .35, ch * .4, 0, 0, 2 * Math.PI); ctx.fill()
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = colors[(i + col + 2 * row) % colors.length]; ctx.beginPath()
          ctx.ellipse(x + cw * (.34 + (i * 11 % 33) * .012), y + ch * (.26 + (i * 17 % 39) * .012), cw * .062, ch * .064, i, 0, 2 * Math.PI); ctx.fill()
        }
      }
    },
  },
  // One dark banner: TPT letters (207°–216° in pano82B), MÓN MỚI, then food plates past the left face edge.
  { x: 5.75, width: 15.7, name: 'TPT · MÓN MỚI', tagline: 'ĐỒ ĂN · NƯỚC UỐNG', titleColor: '#524338', base: 0xbc7130, feature: true, shutter: true, items: [],
    fascia(ctx, w, h) {
      ctx.fillStyle = '#4a3a35'; ctx.fillRect(0, 0, w, h)
      ctx.font = `bold ${h * .68}px sans-serif`
      for (const [letter, color, x] of [['T', '#2171ac', .012], ['P', '#9bb849', .078], ['T', '#dc812d', .144]] as const) {
        ctx.fillStyle = color; ctx.fillText(letter, w * x, h * .69, w * .07)
      }
      ctx.fillStyle = '#ecdac0'; ctx.font = `italic ${h * .105}px Georgia`
      ctx.fillText('Ăn ngon mỗi ngày', w * .015, h * .86, w * .2)
      ctx.font = `italic bold ${h * .41}px sans-serif`; ctx.fillStyle = '#e76b2c'; ctx.fillText('MÓN', w * .245, h * .44, w * .19)
      ctx.fillStyle = '#ffb149'; ctx.fillText('MỚI', w * .29, h * .86, w * .15)
      const plates = ['#c8703a', '#e4b155', '#a53825', '#627736', '#d89a52']
      for (let i = 0; i < 7; i++) {
        const x = w * (.5 + i * .072), y = h * (i % 2 ? .62 : .4), r = h * (i % 3 ? .2 : .27)
        ctx.fillStyle = '#dad2bd'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r, 0, 0, 2 * Math.PI); ctx.fill()
        for (let j = 0; j < 6; j++) {
          ctx.fillStyle = plates[(i + j) % plates.length]; ctx.beginPath()
          ctx.ellipse(x + r * (j % 3 - 1) * .45, y + r * ((j >> 1) % 2 - .5) * .5, r * .32, r * .24, j, 0, 2 * Math.PI); ctx.fill()
        }
      }
    },
  },
  { x: 16.5, width: 5.6, name: 'BÀ NỘI PHỞ', tagline: 'PHỞ · CƠM CHIÊN · DRINK & FAST FOOD', titleColor: '#b6551a', base: 0xcf792e, feature: true, items: [['Phở bò', '38.000 đ'], ['Cơm chiên', '35.000 đ']] },
]

// Seen from the tables, the kitchen is to the right of Mini Mart on 84B.
const counterHalf = westHall.width / 2 - westHall.sideWall
const stallSpan = (left: number, right: number) => ({ x: (left + right) / 2, width: right - left })
const canteenTwoFront: FoodStall[] = [
  { ...stallSpan(-counterHalf, -20.9), name: 'MANGO', tagline: '', titleColor: '#393a3c', base: 0xd45616, items: [] },
  { ...stallSpan(-20.9, -14.6), name: 'CHICKEN TEA FAST FOOD', tagline: 'FRUIT   ·   ICECREAM - TEA   ·   FAST FOOD', titleColor: '#404349', base: 0xe67322, shutter: true, items: [] },
  { ...stallSpan(-14.6, counterHalf), name: 'MANGO', tagline: 'FOOD CENTER', titleColor: '#423628', base: 0xe26820, shutter: true, fg: '#ffbc36', items: [] },
]
const canteenTwoBack: FoodStall[] = [
  { ...stallSpan(-counterHalf, -17.9), name: 'QUẦY BẾP', tagline: '', titleColor: '#51595b', base: 0xc8c5b9, items: [] },
  { ...stallSpan(-17.9, counterHalf), name: 'MANGO MINI MART', tagline: '', titleColor: '#363346', base: 0xe8772c, fg: '#ffda97', items: [] },
]
function hall(spec: Omit<CanteenHall, 'colliders' | 'seats' | 'links' | 'infoSpots' | 'holes' | 'stools' | 'walls'> & {
  info: readonly Location[]; shell: readonly Collider[]; holes: readonly Collider[]
}): CanteenHall {
  const { id, size: [, d], shell, holes, edgeColumns } = spec
  const { rows: rowsPlanned, columns: plannedColumns, stalls, backStalls, fronts, info, cafeTables, equipment } = spec
  const columns = plannedColumns.filter(([x, z]) => !holes.some(hole => overlaps(centered(x, z, .49, .51, 1), hole)))
  const supports = [
    ...columns.map(([x, z]) => centered(x, z, .49, .51, spec.roof)),
    ...edgeColumns.map(([x, z]) => centered(x, z, .49, .49, spec.roof)),
  ]
  // Roof openings, columns and the planter win over the furniture grid.
  const solids = [...shell, ...holes, ...supports]
  const rows = rowsPlanned.flatMap(row => fitRow(row, solids) ?? [])
  // The shop row is continuous: blank walls close the gaps between neighbouring fronts.
  const walls: CanteenHall['walls'][number][] = []
  const row = [...fronts].sort((a, b) => a.x - b.x)
  for (let i = 1; i < row.length; i++) {
    const left = row[i - 1].x + row[i - 1].width / 2, right = row[i].x - row[i].width / 2
    if (right - left > .05) walls.push({ x: (left + right) / 2, z: row[i].z, width: right - left, depth: row[i].depth })
  }
  const coffee = fronts.find(front => front.kind === 'coffee')
  const stools: Point[] = coffee ? [-2.25, -.75, .75, 2.25].map(u => [coffee.x + u, coffee.z + .42]) : []
  const links: RoomLink[] = fronts.flatMap(({ x, z, room, name, yaw }) => room ? [{
    room, label: `Vào ${name}`, at: [x + Math.sin(yaw) * 1.17, z + Math.cos(yaw) * 1.17] as Point, range: 1.07, yaw,
  }] : [])
  const colliders = [
    ...diningColliders(rows), ...supports,
    ...stalls.map(({ x, width }) => centered(x, spec.counterZ ?? -d / 2 + 1.42, width + .10, 1.43, 4.4)),
    // Hall 2 mirrors its front counter line. Hall 1 stops short of the lake corner (OSM z 28.16).
    ...backStalls.map(({ x, width }) => centered(x, spec.west ? -westHall.counterZ : d / 2 - 1.33, width + .10, spec.west ? 1.43 : 1.39, 4.4)),
    ...equipment.map(p => centered(p.x, p.z, p.w + .02, p.d + .02, p.h)),
    ...cafeTables.flatMap(([x, z]) => [
      centered(x, z, 1.02, 1.02, .77),
      ...cafeChairs.map(([dx, dz]) => centered(x + dx * .78, z + dz * .78, .46, .46, .93)),
    ]),
    ...fronts.map(({ x, z, depth, width, yaw }) => centered(
      x - Math.sin(yaw) * depth / 2, z - Math.cos(yaw) * depth / 2, yaw ? depth + .14 : width, yaw ? width : depth + .14, 3.5)),
    ...walls.map(({ x, z, width, depth }) => centered(x, z - depth / 2, width, depth + .14, 3.5)),
    ...stools.map(([x, z]) => centered(x, z, .40, .40, .78)),
    ...shell,
  ]
  return {
    ...spec, rows, columns, stools, walls, colliders,
    seats: [
      ...diningSeats(rows).map(chair => ({ ...chair, id: `${id}-${chair.id}`, pose: 'desk' as const })),
      ...cafeTables.flatMap(([x, z], i) => cafeChairs.map(([dx, dz], j) => seat(
        `${id}-cafe-${i + 1}-${j + 1}`, 'Ghế bàn tròn', [x + dx * .78, .47, z + dz * .78],
        Math.atan2(-dx, -dz), [x + dx * 1.39, z + dz * 1.39], 'sit', .69,
      ))),
      ...stools.map(([x, z], i) => seat(`${id}-highlands-${i + 1}`, 'Ghế quầy Highlands', [x, .74, z], halfTurn, [x, z + .72], 'sit', .69)),
    ].filter(chair => clear(colliders, chair.stand)),
    links,
    infoSpots: [
      ...fronts.map(front => infoSpot({
        id: `${front.room ?? 'highlands'}-frontage`, name: front.name, group: spec.name,
        at: front.room ? links.find(link => link.room === front.room)!.at : [front.x, front.z + 1.6], description: front.description,
        range: 2.08, icon: front.kind === 'mart' ? '▤' : front.kind === 'coffee' ? '☕' : front.kind === 'salon' ? '✂' : '◇',
      })),
      ...info,
    ],
  }
}

const canteenOneOrigin: Point = [8, -.5]
const wellHall = toPlan(canteenOneWell.x, canteenOneWell.z)
export const cafeChairs: readonly Point[] = [[-1, 0], [1, 0], [0, -1], [0, 1]]
const yellow = 0xe4b713, blue = 0x176db6, red = 0xc53927
// End the runs on either side of the entrance cross-aisle (z = 8).
const longRuns = [[-9.05, -1.55], [-.62, 6.40], [9.58, 14.52], [15.40, 22.5]]
// The yellow pair continues past the side entrance. Its panel joints are staggered in 82F/B.
const yellowRuns = [
  [[-10.98, -1.55], [-.62, 5.23], [6.05, 14.52], [15.4, 22.5]],
  [[-10.98, -1.55], [-.62, 10.26], [11.01, 14.52], [15.4, 22.5]],
]
// Pano82D: legs of the yellow row 0.9 m to the left, its green-backed neighbour 1.1 m to the right.
// Pano86R: two red rows between the lake posts and column line A; the outer one starts past the freezer.
const oneRows = [
  ...[9.04, 12.06, 15.02, 17.72].flatMap((x, i) => (yellowRuns[i] ?? longRuns).map(([lo, hi]) => ({
    ...dining(x, (lo + hi) / 2, hi - lo, i < 2 ? yellow : blue),
    outsideColor: i === 1 ? 0x80a145 : undefined,
  }))),
  ...[-17.6, -15.0].flatMap(x => longRuns.map(([lo, hi], i) => {
    const start = x < -17 && i === 0 ? -4.9 : lo
    return dining(x, (start + hi) / 2, hi - start, red)
  })),
  ...[-10.72, -7.64, -4.56, -1.6].map(x => dining(x, -5.35, 7.26, red)),
  ...[-10.72, -7.64].map(x => dining(x, 16.62, 7.21, red)),
]
// Pano86B: the MSS vending machine stands beside the near lake post, the chest freezer two posts on.
export const lakeFreezer: Point = [-18.95, -5.9]
const [sink, rack, cooler, bin] = canteenEquipment(41.8, 57.6, false)
// Road side: pano82 sees posts at 66.7°, 77.1°, 93.5°, 130.2°, 176.9° and 186.1°. The first is the jamb of the
// arcade's road opening; 82B shows a closed white slat wall between the posts at 5.51 and 12.6.
// Lake side: pano86B sees posts 3.3 m, 6.9 m and 11.2 m away at a 4.55 m pitch, 0.28 m inside the
// slanted OSM edge (x -19.21 at z -27.92 to x -20.87 at z 28.16).
const canteenOneEdges: Point[] = [
  ...[-23.2, -17.8, -11.75, -7.0, -1.6, 5.51, 12.6, 17.6, 23.1].map((z): Point => [20.65, z]),
  ...[-11.4, -6.85, -2.3, 2.25, 6.8, 11.35, 15.9, 20.45, 25.0].map((z): Point => [-18.93 - 1.66 * (z + 27.92) / 56.08, z]),
]
// 84L shows short blue tables at the rail. 84R looks down the central aisle
// past the yellow, red and orange banks. Keep the corner approaches clear.
export const westSupports = [-8.35, westHall.aisleZ, 4.65]
const westBays = [-17.9, -11.9, -5.9, 0, 5.9, 11.9, 17.9, 23.8]
// A second bamboo screen across the existing 4.6 m footpath (shell coordinates).
export const westRailBamboo = Array.from({ length: 22 }, (_, i): Point => [
  39.9 + .55 * Math.sin(i * 3.8), (i - 10.5) * 1.5,
])
const westBlue = 0x0751a8, blueAisleX = -22.1
const westRows: TableRow[] = [
  ...[blueAisleX - 1.55, blueAisleX + 1.55].flatMap(x =>
    [[-11.75, -.91], [.08, 12.2]].map(([lo, hi]) => dining(x, (lo + hi) / 2, hi - lo, westBlue))),
  ...[-7.6, -4.5, -1.4, 1.7, 4.8, 7.9, 11].map(z =>
    ({ ...dining(-26.94, z, 2.48, westBlue), transverse: true })),
  ...westBays.slice(1).flatMap((end, i) => {
    const start = westBays[i], color = i < 2 ? 0xb69103 : i < 6 ? 0xbc241c : 0xe87426
    return [.25, .75].flatMap(fraction => {
      const x = start + (end - start) * fraction
      return [[-7.15, -1.08], [.58, 3.45], [6.25, 12.6]].map(([lo, hi]) =>
        dining(x, (lo + hi) / 2, hi - lo, color))
    })
  }),
]
const westSink = { ...sink, x: 28.35, z: 9.85 }
const { width: hallWidth, depth: hallDepth } = westHall
const shopDepth = hallDepth / 2 - westHall.counterEdge
const counterApproach = (stall: FoodStall): Point => [stall.x, westHall.counterZ + 1.62]

export const canteenHalls: readonly CanteenHall[] = [
  hall({
    id: 'can-tin-1', name: 'Căng tin 1', building: 'service', origin: canteenOneOrigin, size: [41.8, 57.6], roof: 7.08, west: false,
    rows: oneRows,
    // Pano82F/L: four-tops start just past the yellow row (6.0, 2–11) and fill the middle bay.
    cafeTables: [6.0, 2.7, -.6, -3.9, -7.2].flatMap(x => [2.0, 4.9, 7.8, 10.7].map((z): Point => [x, z])),
    // Line A and the arcade (pano86R/F, pano82F/L), the post north of the well and the lantern supports.
    columns: [
      coffeeColumn, ...[-5.25, .3, 10.5, 22.9].map((z): Point => [coffeeColumn[0], z]),
      ...[-2.4, 6.5].map((x): Point => [x, -10.8]), [1.63, 1.1],
      ...[11.8, 16.8, 21.75].map((z): Point => [7.0, z]), [-2.5, 11.8], [-2.5, 21.75],
    ],
    edgeColumns: canteenOneEdges,
    // The arcade between the shop row and the column line runs straight through the hall. Pano86F sees
    // daylight and paving at its road end (31°–37°, z -15.7…-11.7); pano86L/B see its lake end beside
    // Highlands open to the paving, with rails only past the near lake post.
    doorHalf: 1.85,
    openings: [{ side: 1, from: -15.7, to: -12.0 }, { side: -1, from: -15.6, to: -11.7 }],
    equipment: [
      { ...sink, x: -19.65, z: 24.62 }, { ...rack, x: 19.85, z: 24.55 }, { ...bin, x: 19.84, z: 25.85 },
      { ...cooler, x: 19.87, z: 11.3 }, { ...cooler, x: -18.95, z: -10.46 }, { ...bin, x: -19.15, z: -12.15 },
    ],
    stalls: [], backStalls: canteenOneBack, fronts: canteenOneFronts,
    holes: [centered(...wellHall, canteenOneWell.depth, canteenOneWell.width, 9)],
    shell: [
      centered(...lakeFreezer, .76, 1.78, .93),
      centered(...wellHall, canteenOneWell.planter[1], canteenOneWell.planter[0], .36),
      ...[-1, 1].flatMap(s => [-1, 1].map(t => centered(
        ...toPlan(canteenOneWell.x + s * canteenOneWell.width / 2, canteenOneWell.z + t * canteenOneWell.depth / 2), .49, .49, 9))),
    ],
    info: [
      infoSpot({ id: 'ba-noi-pho', name: 'Bà Nội Phở', group: 'Căng tin 1', at: [16.5, 25.45], icon: '🥣', description: 'Quầy biển cam ở cuối dãy ghế xanh, có phở, cơm chiên và đồ uống. Món và giá là minh họa.', range: 2 }),
      infoSpot({ id: 'tpt-mon-moi', name: 'TPT · Món Mới', group: 'Căng tin 1', at: [10.0, 25.45], icon: '🍽', description: 'Biển TPT nhiều màu, chữ Món Mới và tranh món ăn chạy dài trên cửa cuốn cạnh Bà Nội Phở.', range: 2 }),
      infoSpot({ id: 'simdo', name: 'Quầy SIMDO', group: 'Căng tin 1', at: [-3.7, 25.45], icon: '🍽', description: 'Quầy cạnh TPT với logo tròn và dãy ảnh món ăn phía trên cửa cuốn.', range: 2 }),
      infoSpot({ id: 'dining-colors', name: 'Dãy bàn nhiều màu', group: 'Căng tin 1', at: [10.55, 5.45], icon: '🍽', description: 'Bàn dài trắng, ghế vàng ở giữa, ghế xanh dương sát hàng cột phía đường và bàn tròn ghế cam ở gian giữa. Có thể ngồi ở cả hai bên bàn.', range: 2 }),
      infoSpot({ id: 'meal-return', name: 'Khu trả khay', group: 'Căng tin 1', at: [18.68, 24.55], icon: '↪', description: 'Kệ trả khay và thùng rác ở cuối dãy bàn. Bồn rửa tay nằm ở đầu kia dãy quầy.', range: 2 }),
      infoSpot({ id: 'vending', name: 'Máy bán nước', group: 'Căng tin 1', at: [19.04, 11.3], icon: '🥤', description: 'Máy trắng cạnh dãy ghế xanh có cửa kính, nút chọn nước và ngăn lấy chai ở dưới.', range: 1.65 }),
      infoSpot({ id: 'tree-well', name: 'Giếng cây giữa nhà ăn', group: 'Căng tin 1', at: [wellHall[0] - 2.2, wellHall[1]], icon: '❧', description: 'Ô mái mở có bồn cây, thấy được trong pano82 và trên ảnh Topview. Ô mái lớn hơn phía quầy thức ăn là mái nâng có lam, bên dưới vẫn là sàn ăn.', range: 2.4 }),
    ],
  }),
  hall({
    id: 'can-tin-2', name: 'Căng tin 2', building: 'service-west',
    // Register the tour's local (-12.2, -6.32) at the blue aisle, 7.05 m from the rail.
    origin: [blueAisleX + 12.2, -.36 + 6.32],
    size: [hallWidth, hallDepth], roof: 6.74, west: true,
    rows: westRows,
    columns: westSupports.flatMap(z => westBays.flatMap((x, i): Point[] => {
      // Put the middle posts on table axes so the chair aisles stay open.
      if (z !== westHall.aisleZ) return [[x, z]]
      return i + 1 < westBays.length ? [[x + (westBays[i + 1] - x) / 4, z]] : []
    })),
    edgeColumns: [-28.85, 28.85].flatMap(x => [-westHall.endPostZ, -7.75, .06, 7.6, westHall.endPostZ].map((z): Point => [x, z])),
    equipment: [
      westSink, { ...rack, x: 28.35, z: 4.3 }, { ...bin, x: 28.35, z: 5.65 },
      { ...cooler, d: .87, x: -28.35, z: -11.45 }, { ...bin, x: -28.35, z: -10.35 },
    ],
    cafeTables: [], doorHalf: 0, openings: westOpenings,
    counterZ: westHall.counterZ, stalls: canteenTwoFront, backStalls: canteenTwoBack, fronts: [], holes: [],
    shell: [-1, 1].map(end => centered(0, end * (westHall.counterEdge + shopDepth / 2),
      hallWidth - .01, shopDepth - .01, 6.6)),
    info: [
      infoSpot({ id: 'mango', name: 'Quầy Mango', group: 'Căng tin 2', at: counterApproach(canteenTwoFront[0]), icon: '🥤', description: 'Quầy Mango chữ trắng ở sát thảm xanh. Qua khoảng trống giữa quầy và cột cam là đường gạch bên hàng trúc.', range: 2 }),
      infoSpot({ id: 'chicken-tea', name: 'Chicken Tea Fast Food', group: 'Căng tin 2', at: counterApproach(canteenTwoFront[1]), icon: '🍗', description: 'Chicken Tea nằm giữa hai quầy Mango dọc cạnh Tây Nam. Đi dọc quầy về phía hàng trúc để ra sân cạnh thảm xanh.', range: 2 }),
      infoSpot({ id: 'blue-aisle', name: 'Dãy xanh sát hàng cây', group: 'Căng tin 2', at: [blueAisleX, westHall.aisleZ], icon: '🍽', description: 'Hai dãy bàn ghế xanh nối quầy bếp với Mango. Hai lối ra bên hàng trúc nằm ở hai đầu lan can. Từ lan can trúc đi dọc sảnh sẽ gặp ghế vàng, đỏ rồi cam.', range: 2 }),
      infoSpot({ id: 'wash-up', name: 'Bồn rửa tay', group: 'Căng tin 2', at: [westSink.x - 1.15, westSink.z], icon: '↪', description: 'Bồn rửa ở đầu Tây Bắc, sát đoạn lan can dừng trước Mango Mini Mart. Kệ trả khay và thùng rác nằm cùng phía.', range: 2 }),
    ],
  }),
]
