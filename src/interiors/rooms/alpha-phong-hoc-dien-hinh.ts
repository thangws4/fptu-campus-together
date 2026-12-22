import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairBlock, chairSeat, classRoom, orange, red, roomBounds, steps } from './alpha-class-shared.ts'

const id = 'alpha-phong-hoc-dien-hinh', w = 10.4, d = 11.6, h = 3.14, halfPi = Math.PI / 2
const groupX = [-2.66, 2.66], groups = [-2.28, .01, 2.3], tableLength = 2.25
const chairs = groupX.flatMap((base, group) => [-1, 1].flatMap(side => steps(6, -2.94, 1.17).map((z, i) => ({ x: base + side * 1.04, z, yaw: -side * halfPi, standX: base + side * 1.62, color: (i === 2 && side === -1 || i === 5 && group === 1) ? 0x3e4242 : orange, id: `${group + 1}-${side > 0 ? 'trong' : 'ngoai'}-${i + 1}` }))))
const layout = {
  id, name: 'Phòng học điển hình', building: 'alpha', floor: 2, size: [w, d, h], walkable: roomBounds(w, d),
  colliders: [...groupX.map(x => centered(x, .01, 1.30, 6.84, .9)), ...chairs.map(({ x, z }) => chairBlock(x, z)),
    centered(-2.98, -4.33, 1.64, .69, .9), chairBlock(-2.98, -5.14), centered(2.04, -5.37, 1.84, .6, 2.22)],
  spawn: { at: [3.91, -4.59], yaw: -.53 }, exit: { at: [4.69, -4.8], range: .87 },
  seats: [...chairs.map(({ id, x, z, yaw, standX }) => ({ ...chairSeat(`nhom-${id}`, 'Ghế bàn nhóm', x, z, yaw, [standX, z]), pose: 'desk' as const })),
    { ...chairSeat('giang-vien', 'Ghế giảng viên', -2.98, -5.14, 0, [-2.36, -5.14]), pose: 'desk' }],
  infoSpots: [infoSpot({ id: `${id}-ban-nhom`, name: 'Hai dãy bàn nhóm', group: 'Tòa Alpha', at: [0, .25], icon: '▤', description: 'Hai cụm bàn dài đặt song song, mặt ghi đậm và ghế ngồi đối diện nhau. Lối rộng ở giữa nối đầu lớp với mặt kính cuối phòng.', range: 1.7 }),
    infoSpot({ id: `${id}-man-hinh`, name: 'Bảng kính và màn hình di động', group: 'Tòa Alpha', at: [.67, -4.67], icon: '▣', description: 'Màn hình lớn có giá bánh xe được đặt trước bảng kính, có thể phục vụ thuyết trình. Bàn giảng viên nhỏ đặt cạnh góc kính.', range: 1.7 })],
} satisfies RoomLayout

export const alphaPhongHocDienHinh = defineRoom({
  ...layout,
  async build() {
    const r = await classRoom(layout, { floor: 0x7e7e7c, walls: 0xbabbb8, ceiling: 0xaaa9a5 })
    r.door('east', -4.8, 1.66, 2.26, 2)
    r.window('west', -5.46, -2.68, .046, 2.80, 2, 'blind', .63)
    r.window('west', 1.73, 5.71, .17, 2.8, 4, 'blind', .67)
    r.window('south', -5.04, 4.73, .046, 2.80, 6, 'blind', .53)
    r.wallBox('west', -.45, 2.81, .185, 3.65, .59, .38, 0xc6c6bf)
    for (const z of [-1.47, 3.42]) r.wallBox('east', z, 1.56, .079, .28, 3.12, .16, 0xb3b6b1)
    r.board('north', .22, 1.75, 7.47, 1.21, 0xb5bfbd)
    r.clock('north', 1.89, 2.71); r.speaker('north', -4.08, 2.62); r.speaker('south', 4.75, 2.68)
    r.wallBox('north', -.72, 2.86, .11, 5.32, .078, .17, 0xb9b9ad)
    r.television(2.04, 1.64, -5.39, 0, 1.83, true)
    r.desk(-2.98, -4.33, 1.64, .69, 0, 0, 'group'); r.box(-2.98, .751, -4.33, 1.63, .048, .681, 0xe8e6df)
    r.teacherItems(-2.98, -4.33); r.chair(-2.98, -5.14, 0, red, 0, true)
    for (const x of groupX) for (const z of groups) r.desk(x, z, tableLength, 1.30, halfPi, 0, 'group')
    for (const { x, z, yaw, color } of chairs) r.chair(x, z, yaw, color)
    for (const x of [-3.08, 0, 3.08]) for (const z of [-4.15, -1.47, 1.19, 3.93]) r.lightPanel(x, z)
    r.cassette(0, .02); r.projector(.11, -3.09)
    for (const x of [-3.54, 3.43]) { r.fan(x, -2.6, .41); r.fan(x, 3.04, -.45); r.socket(x, -1.16); r.socket(x, 2.39) }
    r.wallSign('safety-label', 'east', -.26, 1.66, .36, .48, 'NỘI QUY', 'PHÒNG HỌC')
    r.fill(-4.17, 2.37, -3.78, 0xe2f0ff, 7, 4); r.fill(.9, 2.61, 4.74, 0xebf5fd, 7, 5.5)
    return r.finish()
  },
})
