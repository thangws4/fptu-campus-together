import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairCollider, footprint, partition, rect, roomArt, seat, type Chair } from './beta-delta-shared.ts'

const sofas = [{ x: .11, z: -.3, facing: 1, span: 3.22 }, { x: 4.72, z: -.3, facing: -1, span: 3.22 }, { x: .11, z: -2.73, facing: 1, span: 1.34 }]
const coffee = footprint(2.42, -.36, .71, 2.46), island = footprint(-4.55, -.05, 1.32, 4.01)
const cabinets = footprint(-7.22, -1.72, .66, 4.91)
const meeting = footprint(2.58, -3.25, 2.68, .79)
const meetingChairs: Chair[] = [1.65, 2.6, 3.55].map(x => ({ x, z: -3.83, yaw: 0, kind: 'office' }))
const office: Chair[] = [-1.59, -.55, .49, 1.53].flatMap(z => [-5.63, -3.47].map((x, i) => ({ x, z, yaw: i ? -Math.PI / 2 : Math.PI / 2, kind: 'office' })))

const sofaChairs: Chair[] = sofas.flatMap(({ x, z, facing, span }) => (span > 2 ? [-.98, 0, .98] : [0]).map(dz => ({ x, z: z + dz, kind: 'office', yaw: facing * Math.PI / 2 })))
const layout = {
  id: 'delta-trung-tam-khoi-nghiep-nghien-cuu', name: 'Trung tâm khởi nghiệp & nghiên cứu', building: 'delta', floor: 2,
  size: [15.42, 9.85, 3.39], walkable: [rect(15.42, 9.85)],
  colliders: [centered(coffee.x, coffee.z, coffee.w, coffee.d, .51), centered(island.x, island.z, island.w, island.d, .76), centered(meeting.x, meeting.z, meeting.w, meeting.d, .76), centered(1.71, -2.52, 3.21, .08, 3), ...meetingChairs.map(chairCollider), centered(cabinets.x, cabinets.z, cabinets.w, cabinets.d, .97), centered(-1.92, -.91, .09, 4.56, 3.01),
    centered(6.56, -4.43, 1.94, .74, .81), ...sofas.map(({ x, z, span }) => centered(x, z, .94, span, .97)), ...office.map(chairCollider)],
  spawn: { at: [2.36, 3.72], yaw: Math.PI }, exit: { at: [2.36, 4.40], range: 1.43 },
  seats: [...sofaChairs.map((c, i) => ({ ...seat(c, i, [c.x + Math.sin(c.yaw) * .88, c.z < -2.5 ? -2.14 : c.z], 'Sofa da đen'), pose: 'sofa' as const })),
    ...office.map((c, i) => ({ ...seat(c, sofaChairs.length + i, [i % 2 ? -2.76 : -6.26, c.z + (i % 2 ? .1 : .5)], 'Ghế làm việc'), pose: 'laptop' as const })).slice(0, 8),
    ...meetingChairs.map((c, i) => ({ ...seat(c, 15 + i, [c.x, -4.47], 'Ghế phòng họp kính'), pose: 'desk' as const }))],
  infoSpots: [
    infoSpot({ id: 'delta-startup-lounge', name: 'Khu đón khách', group: 'Trung tâm Khởi nghiệp & Nghiên cứu', at: [2.27, 1.57], icon: '☕', description: 'Hai sofa đen đối diện và bàn trà trắng tạo thành góc chờ trong tour của trung tâm Delta.', range: 1.8 }),
    infoSpot({ id: 'delta-startup-workspace', name: 'Khu làm việc của trung tâm', group: 'Trung tâm Khởi nghiệp & Nghiên cứu', at: [-4.62, 2.5], icon: '▦', description: 'Dãy bàn làm việc ở cạnh cửa sổ, tủ gỗ trắng và vách kính sọc mờ nối khu tiếp khách với không gian nghiên cứu.', range: 1.8 }),
  ],
} satisfies RoomLayout

export const deltaStartupCenter = defineRoom({
  ...layout,
  async build() {
    const north = partition('north', -7.25, 7.22, .84, 3.06), entry = partition('south', -.93, 5.67, 0, 2.99)
    const a = await roomArt(layout, { floor: 0xac9f93, walls: 0xd6d8d1, ceiling: 0xa7a8a0 }, [north, entry])
    const { T, root, box, round, tube, floor, window, glass, exposed, fan, cassette, baseboards, sign, table, chair, computer, plant, bin } = a
    floor('tile', 0xaaa59d, 2.48); baseboards(); window(north, 7, .57); window(entry, 5, 0, true, true)
    exposed([-5.4, -2.45, .58, 3.53, 6.08], [-2.85, .07, 3.17]); cassette(2.12, -.12, 3.13, .82); cassette(-4.54, -.07, 3.11, .84); fan(-.15, 3, 3.13)
    const leather = new T.MeshPhongMaterial({ color: 0x464b4b, specular: 0x515454, shininess: 25 })
    const soft = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
      const feel = new T.Mesh(new T.BoxGeometry(sx, sy, sz), leather); feel.position.set(x, y, z); root.add(feel)
    }
    for (const { x, z, facing, span } of sofas) {
      soft(x, .29, z, .91, .37, span)
      box(x - facing * .33, .63, z, .18, .69, span - .11, 0x524b44)
      for (const dz of [-span / 2 + .115, span / 2 - .115]) {
        box(x, .51, z + dz, .94, .48, .23, 0x424747)
        box(x, .754, z + dz, .95, .051, .247, 0x895435)
        box(x + facing * .46, .42, z + dz, .022, .25, .205, 0x71442e)
      }
      const n = span > 2 ? 3 : 1, spacing = (span - .43) / n
      for (let i = 0; i < n; i++) {
        const dz = (i - (n - 1) / 2) * spacing
        soft(x + facing * .059, .455, z + dz, .64, .14, spacing - .019)
        const cushion = new T.Mesh(new T.BoxGeometry(.21, .425, spacing - .016), leather)
        cushion.position.set(x - facing * .236, .754, z + dz); cushion.rotation.z = facing * .13; root.add(cushion)
      }
    }
    table(coffee, 0xe6dfd0, 0xe0d9c8, .51)
    box(2.42, .21, -.36, .57, .065, 1.98, 0xe2d8c7)
    box(2.42, .525, .08, .29, .028, .47, 0x60544c)
    for (const [x, z] of [[2.35, .02], [2.5, .18], [2.5, .029]]) round([x, .571, z], [.046, .071, .046], 0xe6ddd0)
    round([2.41, .611, -.78], [.111, .219, .109], 0x806345)
    round([2.41, .749, -.78], [.055, .144, .057], 0x8a6d4b)
    table(island, 0xf0e9dc, 0xadb0ab); table(meeting, 0xe3ded2, 0xb2b6b3)
    for (const c of [...office, ...meetingChairs]) chair(c)
    glass(3.21, 2.91, [1.71, 1.49, -2.52])
    for (const x of [.105, 1.11, 2.27, 3.315]) box(x, 1.52, -2.52, .052, 3, .065, 0xaeb9b6)
    for (const y of [.08, 2.99]) box(1.71, y, -2.52, 3.24, .052, .076, 0xaeb9b6)
    for (const y of [.97, 1.04, 1.11, 1.18]) box(1.71, y, -2.47, 3.15, .024, .01, 0xb8c3bc)
    box(6.56, .38, -4.43, 1.94, .76, .74, 0xc6b79d)
    box(6.56, .78, -4.43, 1.99, .05, .77, 0xe3ddcd)
    for (const z of [-1.29, .35, 1.27]) computer(-5.02, z, -Math.PI / 2)
    computer(2.06, -3.46, Math.PI, .76, .43)
    plant(3.32, -3.56, .34, .76); plant(cabinets.x, -3.1, .57, .971)
    box(cabinets.x, .19, cabinets.z, cabinets.w, .35, cabinets.d, 0xe5e5da)
    box(cabinets.x, .94, cabinets.z, cabinets.w, .064, cabinets.d + .02, 0xc99550)
    for (let i = 0; i < 6; i++) {
      const z = cabinets.z - 2.04 + i * .815
      box(cabinets.x, .561, z, .61, .044, .804, 0xc69a58)
      box(cabinets.x, .745, z - .393, .642, .343, .038, 0xc19858)
      box(cabinets.x + .329, .265, z, .017, .05, .235, 0xb8afa2)
    }
    glass(4.56, 2.97, [-1.92, 1.51, -.91], Math.PI / 2)
    for (const z of [-3.19, -1.67, -.15, 1.37]) box(-1.92, 1.52, z, .065, 2.98, .056, 0xaeb8b6)
    for (let i = 0; i < 7; i++) box(-1.913, .975 + i * .076, -.91, .025, i % 2 ? .021 : .036, 4.55, 0xb7c3be)
    tube([-1.86, .96, .25], [-1.86, 1.43, .25], .019, 0x929c96)
    sign(1.65, .42, [-1.864, 2.16, -.89], 'FPT UNIVERSITY', 'KHỞI NGHIỆP & NGHIÊN CỨU', Math.PI / 2, '#dfe9e3', '#4c6059')
    sign(.62, .38, [7.63, 1.92, -2.89], 'FPT', '', -Math.PI / 2, '#eee8cc', '#8d5133')
    bin(6.22, 4.54, 0xbb4930)
    return a.finish()
  },
})
