import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairBlock, chairSeat, classRoom, orange, red, roomBounds, steps } from './alpha-class-shared.ts'

const id = 'alpha-phong-lab-1', w = 10.15, d = 15.25, h = 3.22, halfPi = Math.PI / 2
const runs = [{ monitor: 4.01, chair: 3.33, side: -1 }, { monitor: -.86, chair: -.17, side: 1 }, { monitor: -1.65, chair: -2.32, side: -1 }]
const stations = runs.flatMap(({ monitor, chair, side }, lane) => steps(10, -4.64, 1.11).map((z, i) => ({ monitor, chair, side, lane, z, i })))
const layout = {
  id, name: 'Phòng Lab 1', building: 'alpha', floor: 2, size: [w, d, h], walkable: roomBounds(w, d),
  colliders: [centered(4.08, .355, .88, 11.17, .9), centered(-1.25, .355, 1.56, 11.17, .9), ...stations.map(({ chair, z }) => chairBlock(chair, z)),
    centered(2.99, -6.33, 1.44, .64, .9), chairBlock(2.99, -7.08), centered(-4.36, 5.6, .81, .65, .9), centered(-4.36, -3.47, .72, .67, .9)],
  spawn: { at: [-3.85, -5.82], yaw: .27 }, exit: { at: [-4.6, -6.55], range: .91 },
  seats: [...stations.map(({ monitor, chair, z, side, lane, i }) => ({
    ...chairSeat(`tram-${lane + 1}-${i + 1}`, `Ghế trạm máy ${lane * 10 + i + 1}`, chair, z, -side * halfPi, [chair + side * .58, z]),
    pose: 'laptop' as const, reach: { forward: Math.abs(monitor - chair) - .233, height: .336 },
  })),
    { ...chairSeat('giang-vien', 'Ghế giảng viên', 2.99, -7.08, 0, [2.38, -7.08]), pose: 'desk' }],
  infoSpots: [infoSpot({ id: `${id}-may-tram`, name: 'Các trạm máy tính', group: 'Tòa Alpha', at: [1.45, .48], icon: '▣', description: 'Lab 1 có bàn máy chạy dọc phòng, mỗi trạm có màn hình, bàn phím và chuột. Lối giữa ngăn dãy sát cửa sổ với bàn máy hai mặt.', range: 1.7 }),
    infoSpot({ id: `${id}-bang`, name: 'Bảng kính Lab 1', group: 'Tòa Alpha', at: [0, -6.45], icon: '✎', description: 'Bảng kính xanh ghi cắt góc, đồng hồ và màn hình treo tường nằm ở đầu phòng. Bàn giảng viên đặt riêng bên cạnh.', range: 1.7 })],
} satisfies RoomLayout

export const alphaPhongLab1 = defineRoom({
  ...layout,
  async build() {
    const r = await classRoom(layout, { floor: 0x8d8e88, walls: 0xc4bfb5, ceiling: 0xb2b1aa, flatCeiling: true })
    r.window('east', -4.55, 7.39, .37, 2.95, 9, 'blind', .58)
    r.window('west', -7.34, -4.18, .032, 2.95, 3, 'hall')
    r.window('west', -2.97, 7.39, .027, 2.95, 8, 'hall')
    r.window('south', -4.83, 4.84, .043, 2.93, 8, 'hall')
    r.wallBox('west', -3.56, 1.59, .232, .81, 3.17, .46, 0xc7c1b5)
    r.wallBox('east', -6.35, 2.85, .345, 3.05, .68, .69, 0xcfc8bb)
    r.wallSign('lab-entry', 'west', -6.13, 2.94, .77, .27, 'LAB 1')
    r.board('north', -.46, 1.77, 6.18, 1.35, 0xa9aaa5, true); r.clock('north', -.41, 2.82)
    r.television(3.94, 1.99, -7.51, 0, 1.55); r.speaker('north', -4.57, 2.64)
    r.fan(4.73, -6.83, -halfPi, 2.45); r.cassette(.34, .31); r.cassette(-.54, 5.09)
    r.desk(2.99, -6.33, 1.44, .64, 0, 0, 'teacher'); r.teacherItems(2.99, -6.33); r.chair(2.99, -7.08, 0, red, 0, true)
    for (let i = 0; i < 5; i++) {
      const z = -4.08 + i * 2.22
      r.desk(4.08, z, 2.20, .88, halfPi, 0, 'lab'); r.desk(-1.25, z, 2.20, 1.56, halfPi, 0, 'lab')
      r.socket(2.17, z); if (i % 2 === 0) r.socket(-3.41, z)
    }
    for (const { monitor, chair, side, z, i, lane } of stations) { r.computer(monitor, z, side * halfPi, (i + lane) % 3); r.chair(chair, z, -side * halfPi, orange) }
    r.box(-4.36, .41, 5.6, .81, .82, .65, 0x9b9a8b); r.box(-4.36, .71, 5.93, .19, .043, .015, 0x454a49)
    for (const [a, az, b, bz] of [[-2.8, -7.25, -1.61, -3.42], [-1.61, -3.42, -2.31, 1.78], [-2.31, 1.78, -1.81, 4.19], [-1.81, 4.19, -2.9, 6.96], [.66, -6.95, 2.55, -3.66], [2.55, -3.66, 2.19, 2.48], [2.19, 2.48, 1.17, 5.91], [-.34, -5.69, 2.69, -5.93], [-2.7, 4.34, 1.9, 5.97]]) r.strip(a, az, b, bz)
    r.strip(-3.55, -4.95, 2.28, 1.57, .062)
    r.strip(2.74, -4.11, -.72, 1.68, .062)
    r.fill(1.60, 2.78, -3.62, 0xe7f3ff, 13, 5.6)
    for (const z of [-6.19, -3.12, -.05, 3.02, 6.09]) for (const x of [-3.9, 0, 3.89]) {
      r.tube([x, h - .019, z], [x, h - .04, z], .075, 0xe7e4db)
      r.box(x, h - .049, z, .080, .019, .080, 0xfffbe7, Math.PI / 4, true)
    }
    r.fill(4.36, 2.36, -.92, 0xe3f2ff, 7, 5.5); r.fill(-4.27, 2.63, 3.67, 0xfff2d8, 6, 5)
    return r.finish()
  },
})
