import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairCollider, footprint, partition, rect, roomArt, seat, type Chair } from './beta-delta-shared.ts'

const zithers = [-2.03, -.16, 1.71, 3.58].flatMap(z => [-1.9, 1.9].map(x => footprint(x, z, 1.61, .42)))
const monochord = footprint(3.96, -2.95, 1.37, .4), drum = footprint(4.68, -1.9, .58, .62)
const desk = footprint(3.59, -4.03, 2.28, .59)
const chairs: Chair[] = zithers.flatMap((f, i) => [-.43, .43].map((dx, j) => ({ x: f.x + dx, z: f.z + .59, yaw: Math.PI + (i % 3 === 0 ? .12 : 0), kind: 'student', color: j && i % 4 === 2 ? 0xbb4a2b : 0xd47316 })))
for (const x of [-4.66, -3.87, -3.07, 3.07, 3.87, 4.66]) chairs.push({ x, z: 4.08, yaw: Math.PI, kind: 'student', color: x > 4 ? 0xbc492b : 0xd36f15 })
const teacher: Chair = { x: 2.58, z: -4.67, yaw: 0, kind: 'office', color: 0x8b3f48 }
const layout = {
  id: 'delta-phong-hoc-nhac-cu-dan-toc', name: 'Phòng học Nhạc cụ dân tộc', building: 'delta', floor: 2,
  size: [10.65, 10.4, 3.43], walkable: [rect(10.65, 10.4)],
  colliders: [...zithers.map(f => centered(f.x, f.z, f.w, f.d, .91)), centered(monochord.x, monochord.z, monochord.w, monochord.d, .96), centered(drum.x, drum.z, drum.w, drum.d, .83), centered(desk.x, desk.z, desk.w, desk.d, .76), ...chairs.map(chairCollider), chairCollider(teacher)],
  spawn: { at: [1.55, 4.78], yaw: Math.PI }, exit: { at: [1.68, 4.86], range: 1.39 },
  seats: [...chairs.map((chair, i) => seat(chair, i, [chair.x, chair.z + .595], 'Ghế tập nhạc')), seat(teacher, chairs.length, [1.85, -4.67], 'Ghế giảng viên')],
  infoSpots: [
    infoSpot({ id: 'delta-music-tranh', name: 'Đàn tranh', group: 'Nhạc cụ dân tộc · Delta', at: [.61, .03], icon: '♫', description: 'Đàn tranh có nhiều dây căng trên hộp cộng hưởng dài. Mỗi dây có một ngựa đàn riêng; người chơi có thể nhấn dây ở bên kia ngựa để luyến âm.', range: 1.64 }),
    infoSpot({ id: 'delta-music-monochord', name: 'Đàn bầu, sáo và trống', group: 'Nhạc cụ dân tộc · Delta', at: [3.87, -2.14], icon: '♪', description: 'Đàn bầu chỉ có một dây; cần đàn được uốn để thay đổi cao độ. Góc cạnh cửa sổ trưng bày nhạc cụ thân tròn, sáo tre và trống tập.', range: 1.48 }),
    infoSpot({ id: 'delta-music-score', name: 'Khuông nhạc tại bảng', group: 'Nhạc cụ dân tộc · Delta', at: [-1.47, -4.08], icon: '♬', description: 'Bảng kính, màn hình và đồng hồ ở đầu phòng hỗ trợ phần học bản nhạc và trình diễn mẫu.', range: 1.5 }),
  ],
} satisfies RoomLayout

export const deltaMusicClassroom = defineRoom({
  ...layout,
  async build() {
    const east = partition('east', -4.62, 3.56, .9, 3.07), corner = partition('north', 2.92, 5.1, .94, 3.07)
    const a = await roomArt(layout, { floor: 0xa79481, walls: 0xc9c8bd, ceiling: 0x9da097 }, [east, corner])
    const { T, root, box, round, tube, floor, window, door, baseboards, exposed, cassette, fan, table, chair, board, texture, models } = a
    floor('tile', 0xaaa196, 2.55); baseboards(0x9a5932)
    window(east, 6, .52, true); window(corner, 2, .52, true); door('south', 1.68, 1.38, 0x925e39)
    exposed([-3.91, -1.3, 1.37, 3.92], [-3.2, -.16, 3.13], false)
    cassette(.35, .92, 3.22, .89); fan(-2.53, .9, 3.1); fan(2.4, -2.3, 3.11)
    board(-1.12, -5.09, 6.59, 2.33, true)
    box(-1.12, 2.19, -4.999, 1.42, .032, .012, 0x708082)
    const wood = texture(512, 128, (ctx, random) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, 128)
      gradient.addColorStop(0, '#b56c32'); gradient.addColorStop(.2, '#e4af65'); gradient.addColorStop(.65, '#eec181'); gradient.addColorStop(1, '#ac6832')
      ctx.fillStyle = gradient; ctx.fillRect(0, 0, 512, 128)
      for (let i = 0; i < 450; i++) { const x = random() * 512, y = random() * 128; ctx.fillStyle = i % 3 ? '#75402121' : '#fff0bd43'; ctx.fillRect(x, y, 6 + random() * 250, .35 + random() * 1.05) }
    })
    const woodMaterial = new T.MeshPhongMaterial({ map: wood, color: 0xf3e4d0, specular: 0x51422a, shininess: 42 })
    models.add('dan-tranh', zithers.map(({ x, z }, i) => ({ x, y: 0, z, yaw: i % 3 === 0 ? .11 : i % 3 === 2 ? -.075 : .025, size: [1, 1.18, .82] as const })), drawZithers)
    function drawZithers() {
      const bodyShape = new T.Shape()
      bodyShape.moveTo(-.78, -.17); bodyShape.quadraticCurveTo(-.83, -.065, -.776, .195); bodyShape.lineTo(.753, .118); bodyShape.quadraticCurveTo(.808, .01, .752, -.11); bodyShape.closePath()
      const instrumentBody = new T.ExtrudeGeometry(bodyShape, { depth: .074, bevelEnabled: true, bevelSize: .016, bevelThickness: .014, bevelSegments: 1, steps: 1, curveSegments: 8 })
      // Use the instrument-local dimensions as UVs for the tuning-board grain.
      const pos = instrumentBody.getAttribute('position'), uv = instrumentBody.getAttribute('uv')
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + .83) / 1.66, (pos.getY(i) + .2) / .42)
      for (let i = 0; i < zithers.length; i++) {
        const { x, z } = zithers[i], turn = i % 3 === 0 ? .11 : i % 3 === 2 ? -.075 : .025
        const c = Math.cos(turn), s = Math.sin(turn)
        const at = (u: number, y: number, v: number): [number, number, number] => [x + u * c + v * s, y, z - u * s + v * c]
        const body = new T.Mesh(instrumentBody, woodMaterial)
        body.rotation.set(-Math.PI / 2, turn, 0, 'YXZ'); body.position.set(x, .73, z); root.add(body)
        for (const u of [-.51, .53]) {
          tube(at(u, .055, -.23), at(u, .728, .151), .023, 0x292d2b)
          tube(at(u, .055, .23), at(u, .728, -.151), .023, 0x292d2b)
          tube(at(u, .055, -.27), at(u, .055, .27), .024, 0x272b29)
        }
        tube(at(-.58, .429, 0), at(.59, .429, 0), .019, 0x373838)
        for (const u of [-.704, .717]) box(...at(u, .813, 0), .072, .039, .256, 0x583523, turn)
        for (let j = 0; j < 17; j++) {
          const curve = j / 16, vz = -.133 + curve * .273, ux = .459 - curve * .89
          const supportTop = at(ux, .861 + Math.sin(curve * Math.PI) * .02, vz)
          tube(at(ux - .022, .811, vz), supportTop, .0085, 0x6a432b, 6)
          tube(at(ux + .024, .811, vz), supportTop, .0085, 0x6a432b, 6)
          tube(at(-.741, .835, vz), supportTop, .0018, 0xbdac89, 5)
          tube(supportTop, at(.744, .834, vz * .79), .0018, 0xb3a58c, 5)
          round(at(-.748, .842, vz), [.008, .035, .008], 0x4d3d32, [0, 0, .18], 6)
        }
        for (const u of [-.59, .57]) round(at(u, .814, .018), [.031, .008, .022], 0x5f3724)
      }
    }
    table(desk, 0xdddbd1, 0xbac0ba); chair(teacher)
    for (const c of chairs) chair(c)
    models.add('dan-bau', { x: monochord.x, y: 0, z: monochord.z, yaw: .025, size: [1.03, 1.1, .68] }, () => {
      table(monochord, 0x77716a, 0x403d39, .68)
      box(monochord.x, .743, monochord.z, 1.31, .136, .24, 0x9b5f33)
      box(monochord.x, .815, monochord.z, 1.32, .027, .248, 0xc58e51)
      round([4.5, .85, -2.95], [.049, .07, .048], 0xaf743d)
      tube([4.51, .855, -2.95], [4.39, 1.115, -2.97], .012, 0x53392a)
      tube([3.41, .852, -2.95], [4.45, .977, -2.956], .0025, 0xccb493)
    })
    for (let i = 0; i < 2; i++) {
      const x = 4.2 + i * .66, z = -4.14 + i * .086, y = 1.015
      if (i) round([x, y, z], [.202, .078, .193], 0xc3914f, [Math.PI / 2 - .25, 0, 0], 22)
      else {
        const pear = new T.Mesh(new T.LatheGeometry([[0, -.226], [.115, -.194], [.186, -.104], [.19, -.026], [.124, .122], [.063, .204], [0, .24]].map(([r, p]) => new T.Vector2(r, p)), 22), woodMaterial)
        pear.position.set(x, y, z); pear.scale.z = .35; root.add(pear)
      }
      tube([x, y + .114, z + .013], [x + .012, y + .81, z - .147], .032, 0x73482a)
      for (let j = -1; j <= 1; j++) {
        tube([x + j * .011, y - .07, z + .056], [x + .011 + j * .012, y + .77, z - .105], .002, 0xb39c74, 6)
        tube([x - .06, y + .68 + j * .05, z - .115], [x + .078, y + .68 + j * .05, z - .115], .013, 0x633f2a)
      }
    }
    for (let i = 0; i < 3; i++) {
      const z = -3.85 + i * .066, len = .43 + i * .085
      models.add('sao-truc', { x: 3.12, y: .764, z: z + .027, yaw: -.104, size: [len / .528, .87, .87] }, () => {
        tube([3.12 - len * .5, .792, z], [3.12 + len * .5, .792, z + .055], .017, 0xb58645)
        for (let j = 0; j < 6; j++) round([3.12 - len * .255 + j * len * .084, .809, z + .02 + j * .004], [.0063, .004, .0063], 0x482e1b, [0, 0, 0], 8)
      })
    }
    models.add('folk-drum', { x: drum.x, y: 0, z: drum.z, yaw: .24, size: [1, 1.64, 1] }, () => {
      const barrel = new T.Mesh(new T.LatheGeometry([[.23, 0], [.25, .032], [.292, .119], [.3, .221], [.281, .318], [.235, .4]].map(([r, y]) => new T.Vector2(r, y)), 24), new T.MeshPhongMaterial({ color: 0x8f3023, shininess: 48 }))
      barrel.position.set(drum.x, .39, drum.z); root.add(barrel)
      round([drum.x, .795, drum.z], [.239, .029, .239], 0xd8be8a, [0, 0, 0], 24)
      for (const y of [.434, .756]) round([drum.x, y, drum.z], [.254, .025, .254], 0x73392a, [0, 0, 0], 24)
      for (const dx of [-.199, .199]) for (const dz of [-.205, .205]) box(drum.x + dx, .193, drum.z + dz, .049, .386, .05, 0x634932)
    })
    return a.finish()
  },
})
