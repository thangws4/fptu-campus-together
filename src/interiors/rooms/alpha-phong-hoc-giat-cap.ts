import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout, type RoomRect } from '../types.ts'
import { chairBlock, chairSeat, classRoom, front, grey, red, roomBounds, steps } from './alpha-class-shared.ts'

const id = 'alpha-phong-hoc-giat-cap', width = 9.6, depth = 15.4, height = 3.65
const rows = steps(6, -3.7, 1.93), banks = [-2.67, 2.67], deskWidth = 3.58
const tiers = rows.map((z, row) => ({ footprint: [-width / 2, z - .46, width / 2, row + 1 < rows.length ? rows[row + 1] - .46 : depth / 2] as RoomRect, height: (row + 1) * .145 }))
const positions = rows.flatMap((z, r) => banks.flatMap((cx, bank) => steps(4, cx - 1.19, .79).map((x, i) => ({ x, z: z + .65, y: tiers[r].height, id: `hang-${r + 1}-${bank ? 'phai' : 'trai'}-${i + 1}` }))))
const teacher = { x: -3.26, desk: -6.03, chair: -6.81 }
const layout = {
  id, name: 'Phòng học giật cấp', building: 'alpha', floor: 2, size: [width, depth, height],
  walkable: roomBounds(width, depth), floorLevels: tiers,
  colliders: [...rows.flatMap((z, i) => banks.map(x => centered(x, z, deskWidth, .58, tiers[i].height + .78, tiers[i].height))),
    ...positions.map(({ x, z, y }) => chairBlock(x, z, y)), centered(teacher.x, teacher.desk, 1.54, .55, .9), chairBlock(teacher.x, teacher.chair)],
  spawn: { at: [2.81, -6.3], yaw: 0 }, exit: { at: [4.28, -6.3], range: 1.05 },
  seats: [...positions.map(({ x, z, y, id }) => ({ ...chairSeat(id, 'Ghế giảng đường', x, z, front, [x, z + .6], y), pose: 'desk' as const })),
    { ...chairSeat('giang-vien', 'Ghế giảng viên', teacher.x, teacher.chair, 0, [teacher.x + .62, teacher.chair]), pose: 'desk' }],
  infoSpots: [infoSpot({ id: `${id}-bac`, name: 'Giảng đường bậc thang', group: 'Tòa Alpha', at: [0, -.83], icon: '▤', description: 'Hai dãy bàn trắng nhìn về bảng, lối giữa đi qua sáu bậc sàn gỗ thấp. Các hàng sau được nâng dần để người học vẫn nhìn thấy khu giảng dạy.', range: 1.7 }),
    infoSpot({ id: `${id}-bang`, name: 'Bảng kính và khu giảng dạy', group: 'Tòa Alpha', at: [0, -6.67], icon: '✎', description: 'Ở đầu phòng là bảng kính xanh nhạt có góc vát và máng bút dài, cạnh bàn giảng viên. Máy chiếu và các dải đèn lưới được treo trên trần.', range: 1.7 })],
} satisfies RoomLayout

export const alphaPhongHocGiatCap = defineRoom({
  ...layout,
  async build() {
    const r = await classRoom(layout, { floor: 0x9e9993, walls: 0xc3c2b8, ceiling: 0xa7a79e, finish: 'oak' })
    const { box } = r
    for (const [i, { footprint: [, minZ, , maxZ], height: y }] of tiers.entries()) {
      const span = maxZ - minZ, z = (minZ + maxZ) / 2
      box(0, y - .0725, z, width, .145, span, 0xab783f)
      r.floorSurface(r.floorTexture(`oak-tier-${i % 2}`, 'oak', 0xb29a80, width / .19, span / 1.36, i * .17), 0, z, width, span, y)
      box(0, y - .012, minZ + .023, width, .027, .054, 0xcd9f4f)
      box(0, y - .041, minZ - .004, 1.60, .037, .018, 0x948c73)
      box(0, y - .002, minZ + .041, 1.60, .014, .057, 0xa5a49c)
      box(0, y + .006, minZ + .022, width - .05, .015, .048, 0x8f8f80)
      for (const x of banks) {
        r.desk(x, rows[i], deskWidth, .60, Math.PI, y, 'lecture')
        box(x, y + .48, rows[i] + .275, deskWidth - .27, .37, .038, 0xe8e7e0)
        r.socket(x + .91, rows[i] + .94, y)
      }
    }
    for (const { x, z, y } of positions) r.chair(x, z, front, grey, y)
    r.desk(teacher.x, teacher.desk, 1.54, .55, 0, 0, 'teacher'); r.teacherItems(teacher.x, teacher.desk); r.chair(teacher.x, teacher.chair, 0, red, 0, true)
    r.door('east', -6.3, 1.52, 2.29, 2)
    r.window('west', -7.08, -4.11, .04, 2.92, 3, 'blind', .47)
    r.window('west', -1.43, 6.99, .92, 3.10, 7, 'hall')
    for (const z of [-3.45, 1.11, 5.75]) r.wallBox('east', z, 1.76, .12, .39, 3.52, .25, 0xbdbdb4)
    r.wallBox('west', -2.7, 3.15, .23, 2.63, .72, .46, 0xc7c4b9)
    r.board('north', .16, 1.87, 8.16, 1.57, 0xa7afb2, true)
    r.clock('north', .14, 2.86); r.speaker('north', -4.27, 2.67); r.speaker('south', 4.08, 3.05)
    r.wallBox('north', .07, 3.19, .092, 6.93, .083, .104, 0xbfbdb1)
    r.galleryFrame('south', 0, 2.65, .53, .67, 'color-chart', (c, w, h) => {
      c.fillStyle = '#e7e3cd'; c.fillRect(0, 0, w, h)
      const colors = ['#883f69', '#4a64a6', '#dc981f', '#d3999b', '#397594', '#6b5576', '#9d4b38', '#5d8274', '#5566a0', '#e2bc43', '#9d3c41', '#564986']
      colors.forEach((color, i) => { c.fillStyle = color; c.fillRect(15 + i % 3 * 54, 17 + Math.floor(i / 3) * 57, 50, 51) })
    })
    for (const x of [-2.57, 2.57]) for (const z of [-5.35, -2.58, .2, 2.97, 5.74]) r.lightPanel(x, z)
    for (const z of [-.83, 4.65]) r.cassette(0, z)
    for (const x of [-3, 3]) for (const z of [-3.05, 3.82]) r.fan(x, z, z < 0 ? .4 : -.42)
    r.projector(0, -3.34); r.fill(0, 3.11, -3.55, 0xfff3dd, 4, 5.5); r.fill(0, 3.11, 3.4, 0xfff3e3, 4, 5.5)
    return r.finish()
  },
})
