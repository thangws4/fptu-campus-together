import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairBlock, chairSeat, classRoom, front, orange, red, roomBounds, steps } from './alpha-class-shared.ts'

const id = 'alpha-phong-hoc-dien-hinh-30-cho', w = 9.05, d = 11.85, h = 3.16
const tables = steps(5, -3.19, 1.89).flatMap((z, row) => [-2.65, 0, 2.65].map((x, lane) => ({ x, z, row, lane })))
const chairs = tables.flatMap(({ x, z, row, lane }) => [-.36, .36].map((dx, i) => ({ x: x + dx, z: z + .55, id: `${row + 1}-${lane + 1}-${i + 1}` })))
const spares = [-3.93, 3.93], spareZ = 5.4
const teacher = { x: -2.93, deskZ: -4.16, chairZ: -4.855, depth: .58 }
const layout = {
  id, name: 'Phòng học điển hình 30 chỗ', building: 'alpha', floor: 2, size: [w, d, h],
  walkable: roomBounds(w, d),
  colliders: [...tables.map(({ x, z }) => centered(x, z, 1.55, .50, .9)), ...chairs.map(({ x, z }) => chairBlock(x, z)),
    ...spares.map(x => chairBlock(x, spareZ)), centered(teacher.x, teacher.deskZ, 1.44, teacher.depth, .9), chairBlock(teacher.x, teacher.chairZ)],
  spawn: { at: [3.2, -4.6], yaw: -.28 }, exit: { at: [4.02, -4.6], range: .78 },
  seats: [...chairs.map(({ x, z, id }) => ({ ...chairSeat(`hoc-sinh-${id}`, 'Ghế học sinh', x, z, front, [x, z + .61]), pose: 'desk' as const })),
    ...spares.map((x, i) => chairSeat(`du-phong-${i + 1}`, 'Ghế dự phòng', x, spareZ, front, [x, spareZ - .56])),
    { ...chairSeat('giang-vien', 'Ghế giảng viên', teacher.x, teacher.chairZ, 0, [teacher.x + .64, teacher.chairZ]),
      pose: 'desk', reach: { forward: teacher.deskZ - teacher.depth / 2 - teacher.chairZ + .04, height: .296 } }],
  infoSpots: [infoSpot({ id: `${id}-bo-tri`, name: '30 chỗ học', group: 'Tòa Alpha', at: [1.3, 1.24], icon: '▦', description: 'Phòng học điển hình 30 chỗ có 15 bàn đôi mặt trắng, tấm chắn chân đục lỗ và ghế nhựa cam. Hai ghế đỏ dự phòng đặt sát vách.', range: 1.7 }),
    infoSpot({ id: `${id}-trinh-chieu`, name: 'Bảng kính và màn kéo', group: 'Tòa Alpha', at: [-.33, -4.93], icon: '✎', description: 'Bảng kính có máng bút đặt bên cạnh màn kéo. Máy chiếu trên trần, loa và đồng hồ nằm ở đầu lớp.', range: 1.7 })],
} satisfies RoomLayout

export const alphaPhongHocDienHinh30Cho = defineRoom({
  ...layout,
  async build() {
    const r = await classRoom(layout, { floor: 0x7b7d7e, walls: 0xc6c3bc, ceiling: 0xb9b1a2 })
    r.door('east', -4.6, 1.17, 2.18, 1)
    r.window('south', -3.93, -1.33, .76, 2.66, 2, 'trees', .22)
    r.window('west', 1.56, 5.48, .57, 2.76, 3, 'trees', .18)
    r.wallBox('east', .25, 1.52, .075, .32, 3.04, .15, 0xbbb7af)
    r.wallBox('west', -2.17, 2.86, .254, 5.5, .60, .51, 0xc9c5bc)
    r.wallBox('north', -1.7, 2.97, .22, 5.25, .37, .48, 0xcdc9c0)
    r.board('north', 1.13, 1.79, 5.49, 1.47, 0xb1b9b6, true)
    r.projectionScreen('north', -2.80, 1.89, 2.05, 1.27)
    r.clock('north', -.85, 2.79); r.speaker('north', -4.15, 2.54); r.speaker('north', 4.15, 2.63)
    r.desk(teacher.x, teacher.deskZ, 1.44, teacher.depth, 0, 0, 'teacher')
    r.teacherItems(teacher.x, teacher.deskZ); r.chair(teacher.x, teacher.chairZ, 0, red, 0, true)
    for (const { x, z } of tables) r.desk(x, z, 1.55, .50, Math.PI)
    for (const { x, z } of chairs) r.chair(x, z, front, orange)
    for (const x of spares) r.chair(x, spareZ, front, 0xbd4024)
    for (const x of [-2.7, 2.7]) for (const z of [-4.09, -1.37, 1.35, 4.07]) r.lightPanel(x, z)
    r.cassette(.43, .51); r.projector(-2.21, -2.98); r.fan(2.82, -2.11, .56); r.fan(-2.43, 2.2, -.48)
    r.fill(1.05, 2.60, -2.72, 0xe1eeff, 10, 5.2)
    r.socket(-3.82, -4.9); r.socket(1.38, 2.05); r.fill(-3.32, 2.47, 4.72, 0xebf3fc, 7, 5)
    return r.finish()
  },
})
