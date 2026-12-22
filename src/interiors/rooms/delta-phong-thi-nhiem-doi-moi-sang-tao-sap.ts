import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairCollider, footprint, partition, rect, roomArt, seat, type Chair } from './beta-delta-shared.ts'

const benches = [-4.35, -.72, 2.92].flatMap(z => [-5.53, 5.53].map(x => footprint(x, z, 3.42, 1.02))).concat([footprint(-2.35, -5.42, 2.14, .86), footprint(8.65, 2.63, 2.10, .86)])
const conference = footprint(0, 3.67, 4.56, 1.17), tables = [...benches, conference]
const chairs: Chair[] = tables.flatMap(f => [-1, 1].flatMap(s => (f === conference ? [-1.45, 0, 1.45] : f.w < 3 ? [-.64, .64] : [-1.04, 1.04]).map(dx => ({
  x: f.x + dx, z: f.z + s * (f.d / 2 + .25), yaw: s > 0 ? Math.PI : 0, kind: 'office',
}))))
const shelves = [footprint(-9.05, 1.2, .69, 2.6), footprint(-9.05, -1.57, .69, 2.48)]
const mobileBoards = [footprint(5.55, -6.72, 1.78, .44), footprint(7.6, -6.72, 1.73, .44), footprint(-4.95, -6.76, 1.64, .46)]
const layout = {
  id: 'delta-phong-thi-nhiem-doi-moi-sang-tao-sap', name: 'Phòng thí nghiệm Đổi mới & Sáng tạo SAP', building: 'delta', floor: 2,
  size: [20.4, 14.8, 3.65], walkable: [rect(20.4, 14.8)],
  colliders: [...tables.map(f => centered(f.x, f.z, f.w, f.d, .76)), ...chairs.map(chairCollider), ...shelves.map(f => centered(f.x, f.z, f.w, f.d, 1.58)), ...mobileBoards.map(f => centered(f.x, f.z, f.w, f.d, 1.96)),
    ...[-8.56, 8.56].flatMap(x => [-5.5, 5.26].map(z => centered(x, z, .48, .55, 3.65)))],
  spawn: { at: [0, 5.96], yaw: Math.PI }, exit: { at: [0, 6.77], range: 1.53 },
  seats: chairs.map((c, i) => ({ ...seat(c, i, [c.x, c.z - Math.cos(c.yaw) * .61], i >= benches.length * 4 ? 'Ghế bàn họp' : 'Ghế làm việc SAP'), pose: i >= benches.length * 4 ? 'desk' as const : 'laptop' as const })),
  infoSpots: [
    infoSpot({ id: 'delta-sap-meeting', name: 'Bàn họp SAP', group: 'Phòng thí nghiệm SAP', at: [0, 2.17], icon: '◎', description: 'Bàn họp dài mặt trắng và ghế lưng lưới đen nằm gần lối vào, tách khỏi các cụm bàn dự án.', range: 1.8 }),
    infoSpot({ id: 'delta-sap-lab', name: 'Các cụm thử nghiệm và cộng tác', group: 'Phòng thí nghiệm SAP', at: [3.24, -4.58], icon: '▣', description: 'Không gian trong tour chia thành các đảo bàn với máy tính, bảng trắng di động và một vách ngăn cam cạnh cửa kính.', range: 2.3 }),
  ],
} satisfies RoomLayout

export const deltaSapLab = defineRoom({
  ...layout,
  async build() {
    const north = partition('north', -9.58, 9.58, .98, 3.25), east = partition('east', -6.77, 6.5, 1.0, 3.22)
    const entry = partition('south', -4.6, 4.6, 0, 3.11)
    const a = await roomArt(layout, { floor: 0xa49789, walls: 0xd1d7d7, ceiling: 0xb3b3ab }, [north, east, entry])
    const { T, root, box, tube, round, floor, window, baseboards, exposed, cassette, table, chair, computer, plant, sign, bin } = a
    floor('tile', 0xa8a49c, 2.6); baseboards(0x9a8d7a)
    window(north, 10, .62, true); window(east, 7, .61, true); window(entry, 6, 0, true, true)
    exposed([-8.85, -5.52, -1.91, 1.74, 5.44, 8.84], [-4.99, -1.64, 1.72, 5.04])
    for (const z of [-5.88, -2.18, 1.49, 5.11]) {
      tube([-9.92, 3.36, z], [9.9, 3.36, z], .036, 0xa13d31)
      box(0, 3.44, z + .21, 19.82, .11, .21, 0xbfc2bb)
    }
    for (const x of [-4.68, 4.68]) for (const z of [-3.7, 2.94]) {
      cassette(x, z, 3.33, .91)
      box(x + .78, 3.408, z, .66, .17, .18, 0xc0bfb5)
    }
    for (const x of [-8.56, 8.56]) for (const z of [-5.5, 5.26]) {
      box(x, 1.82, z, .48, 3.65, .55, 0xd6dbd5)
      box(x, .146, z, .495, .23, .56, 0xb9b6ab)
    }
    for (const f of tables) table(f, 0xf5f4ed, 0xdfded4)
    for (const c of chairs) chair(c)
    for (let i = 0; i < benches.length; i++) {
      const f = benches[i]
      for (const dx of [-.72, .72]) {
        computer(f.x + dx, f.z - .1, dx > 0 && i % 2 ? Math.PI : 0)
        tube([f.x + dx, .721, f.z], [f.x + dx * .3, .47, f.z], .008, 0x494842)
      }
      if (i % 2) box(f.x + .1, .815, f.z, .24, .116, .276, 0x424742)
      if (i === 1 || i === 4) box(f.x, .915, f.z, .91, .302, .066, 0xd77327)
    }
    box(0, .774, 3.64, .725, .024, .096, 0x3c413e)
    for (const [i, f] of mobileBoards.entries()) {
      const tint = i === 1 ? 0xc88442 : 0xf3f1e6
      box(f.x, 1.36, f.z, f.w - .1, 1.17, .052, tint)
      box(f.x, .762, f.z + .041, f.w, .054, .095, 0x9c9f95)
      for (const dx of [-f.w / 2, f.w / 2]) {
        box(f.x + dx, 1.01, f.z, .047, 2.03, .051, 0xa1aaa5)
        box(f.x + dx, .107, f.z, .061, .058, .55, 0x9ca29c)
        for (const dz of [-.21, .21]) round([f.x + dx, .048, f.z + dz], [.035, .074, .041], 0x3f4242, [Math.PI / 2, 0, 0])
      }
    }
    for (const f of shelves) {
      for (const dx of [-.32, .32]) for (const dz of [-f.d / 2, f.d / 2]) box(f.x + dx, .79, f.z + dz, .045, 1.58, .045, 0x424b4b)
      for (let tier = 0; tier < 4; tier++) {
        const y = .17 + tier * .43
        box(f.x, y, f.z, f.w, .056, f.d, 0x81725b)
        for (let i = 0; i < 5; i++) {
          const z = f.z - f.d * .38 + i * f.d * .18, c = [0x444947, 0xdfad57, 0xb44231, 0x607e82, 0xcfc3ac][(i + tier) % 5]
          box(f.x - .085, y + .123, z, .35, .186, .291, c)
          box(f.x + .1, y + .146, z, .02, .05, .138, 0xcbc1ae)
        }
      }
    }
    tube([5.2, .023, 2.5], [4.58, .023, 2.13], .01, 0x393a37); tube([4.58, .023, 2.13], [4.02, .023, 2.31], .01, 0x393a37)
    plant(9.42, -6.58, .95); bin(-1.46, 6.88, 0x777c72)
    sign(2.08, .48, [-10.12, 2.12, 3.77], 'SAP', 'ĐỔI MỚI & SÁNG TẠO', Math.PI / 2, '#e8ede7', '#246c93')
    sign(.8, .23, [0, 3.32, 7.35], 'LỐI THOÁT', '', Math.PI, '#325c46', '#fcf5df')
    const key = new T.PointLight(0xd2eaff, 15, 10, 2); key.position.set(8.4, 2.7, -4.4); root.add(key)
    return a.finish()
  },
})
