import { defineRoom, type Collider, type RoomLayout, type Seat } from '../types.ts'
import type { RoomBox } from '../builder.ts'

const w = 12.5, d = 11.6, h = 3.45
const rows = [-2.98, -1.20, .58, 2.36, 4.14]
const blocks = [-3.18, 3.18]
const seats: Seat[] = [], colliders: Collider[] = []
for (const [r, z] of rows.entries()) for (const [b, x] of blocks.entries()) {
  colliders.push({ footprint: [x - 1.52, z - .275, x + 1.52, z + .69], bottom: 0, top: .94 })
  for (let i = 0; i < 4; i++) {
    const sx = x + (i - 1.5) * .73
    seats.push({ id: `ban-${r + 1}-${b + 1}-${i + 1}`, name: `Ghế học · Dãy ${r + 1}, chỗ ${b * 4 + i + 1}`, motion: 'sit', pose: 'desk', at: [sx, .50, z + .465], stand: [sx, z + 1.065], yaw: Math.PI, range: .56 })
  }
}
colliders.push({ footprint: [-5.12, -4.85, -2.96, -3.63], bottom: 0, top: 1.05 })
const teacher: Seat = { id: 'giang-vien', name: 'Ghế giảng viên', motion: 'sit', pose: 'desk', at: [-4.07, .5, -4.59], stand: [-2.51, -4.53], yaw: 0, range: .78 }
const layout = {
  id: 'epsilon-phong-hoc-dien-hinh', name: 'Phòng học điển hình Epsilon', building: 'epsilon', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]], colliders,
  spawn: { at: [5.22, -4.48], yaw: -Math.PI / 2 }, exit: { at: [5.88, -4.48], range: 1.24 }, seats: [...seats, teacher],
  infoSpots: [
    { id: 'epsilon-class-display', name: 'Bảng kính và màn hình', group: 'Phòng học Epsilon', icon: '▣', at: [1.44, -4.73], range: 1.65, description: 'Trong phòng học điển hình Epsilon, TV nằm giữa hai bảng kính ở phía giảng viên. Cửa sổ bên hông đón sáng và có rèm cuốn.' },
    { id: 'epsilon-class-layout', name: 'Khu bàn học', group: 'Phòng học Epsilon', icon: '▦', at: [.1, 1.48], range: 2.0, description: 'Hai cụm bàn mặt trắng, khung thép và ghế cam–đen chừa một lối giữa chạy từ cuối lớp tới bảng.' },
  ],
} satisfies RoomLayout

export const epsilonClassroom = defineRoom({
  ...layout,
  async build() {
    // Render-only modules stay out of the server's room registry.
    const [{ Group }, { buildRoom, roomShell }, { RoomModels, schoolDesk, schoolChair }, { box, desk, chairs, classroomCeiling, classroomFan, clock, daylight, door, teachingWall, tiles, surface, windowFrame, point }] = await Promise.all([
      import('three'), import('../builder.ts'), import('../../assets/room-models.ts'), import('./epsilon-gamma-shared.ts'),
    ])
    const boxes: RoomBox[] = [], models = new RoomModels(), furniture = new Group()
    for (const z of rows) for (const center of blocks) for (const x of [center - .743, center + .743]) {
      models.add('lecture-desk', schoolDesk(x, 0, z, Math.PI, 1.485, .53, .8475), () => desk(boxes, x, z, Math.PI, 1.485))
    }
    models.add('classroom-chair', seats.map(({ at: [x, top, z], yaw }, i) => schoolChair(x, 0, z, yaw, i % 13 === 12 ? 0x40454a : 0xd36525, top, .51)),
      () => chairs(furniture, seats, 'school'))
    const room = roomShell(layout)
    return models.complete(room, () => {
      classroomCeiling(boxes, w, d, h, -.06)
      teachingWall(boxes, 0, -d / 2 + .045, 0)
      door(boxes, w / 2 - .086, -4.48, -Math.PI / 2, 1.28)
      desk(boxes, -4.06, -3.98, 0, 2.12, .70)
      windowFrame(boxes, -w / 2 + .016, .0, Math.PI / 2, 5.55, 1.34, 2.90, 4, true)
      for (const x of [-w / 2 + .035, w / 2 - .035]) box(boxes, x, .055, 0, .065, .11, d, 0x654d3d)
      for (const z of [-d / 2 + .037, d / 2 - .037]) box(boxes, 0, .055, z, w, .11, .068, 0x654d3d)
      for (const u of [-1, 1]) box(boxes, w / 2 - .095, 1.46, -4.48 + u * .90, .085, .11, .11, 0x8a8981)
      buildRoom(layout, { walls: 0xbdbfba, ceiling: 0x858780, floor: 0x9b9a96, lights: [], boxes,
        openings: [{ wall: 'west', from: -2.775, to: 2.775, bottom: 1.34, top: 2.9 }] }, room)
      surface(room.root, [0, .002, 0], w, d, tiles(20, 19, [0xb1b1ad, 0xacaba7, 0xa9a9a6, 0xb7b6b0]))
      daylight(room.root, [{ at: [-w / 2 - .096, 2.12, 0], yaw: Math.PI / 2, width: 5.62, height: 1.63 }])
      clock(room.root, [0, 3.02, -d / 2 + .058], 0)
      classroomFan(room.root, 1.55, h - .25, 1.13)
      room.root.add(furniture)
      chairs(room.root, [teacher], 'school')
      point(room.root, [-4.96, 2.6, .16], 17, 9, 0xe0f2ff)
    }, furniture)
  },
})
