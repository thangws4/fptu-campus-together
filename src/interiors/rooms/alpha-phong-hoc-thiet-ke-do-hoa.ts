import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairBlock, chairSeat, classRoom, front, portfolio, red, roomBounds, steps } from './alpha-class-shared.ts'

const id = 'alpha-phong-hoc-thiet-ke-do-hoa', w = 12.0, d = 10.25, h = 3.19
const easels = [{ x: 1.25, z: 2.94, yaw: 2.78, drawn: true }, { x: 2.71, z: 2.89, yaw: -2.80, drawn: true }, { x: .42, z: 3.94, yaw: 2.74, drawn: false },
  ...steps(5, 2.15, .58).map((x, i) => ({ x, z: 4.36 - i * .055, yaw: 2.45 - i * .14, drawn: false })),
  ...steps(4, .16, .47).map((z, i) => ({ x: 5.24 - i * .075, z, yaw: -1.66 + i * .095, drawn: false })),
  { x: 4.90, z: 3.42, yaw: -2.03, drawn: false }, { x: 4.89, z: 2.78, yaw: -2.11, drawn: false }]
const stools = [[1.14, 1.80], [2.84, 1.75], [-4.65, -1.42]] as const
const layout = {
  id, name: 'Phòng học Thiết kế đồ họa', building: 'alpha', floor: 2, size: [w, d, h], walkable: roomBounds(w, d),
  colliders: [...easels.map(({ x, z, drawn }) => centered(x, z, drawn ? .74 : .48, .57, 1.87)), ...stools.map(([x, z]) => centered(x, z, .37, .37, .47)),
    centered(-3.43, -3.73, 1.52, .64, .9), chairBlock(-3.43, -4.54), centered(5.13, -2.09, 1.64, 2.72, h),
    centered(.41, 4.79, 3.32, .33, .88), centered(-4.88, -1.86, .36, .43, 1.82)],
  spawn: { at: [-4.43, 1.19], yaw: 2.76 }, exit: { at: [-5.48, 1.41], range: 1.01 },
  seats: [...stools.map(([x, z], i) => chairSeat(`ghe-ve-${i + 1}`, 'Đôn vẽ', x, z, i === 2 ? Math.PI / 2 : 0, i === 2 ? [x + .65, z] : [x, z - .59], 0, .46)),
    { ...chairSeat('giang-vien', 'Ghế giảng viên', -3.43, -4.54, 0, [-2.81, -4.54]), pose: 'desk' }],
  infoSpots: [infoSpot({ id: `${id}-gia-ve`, name: 'Cụm giá vẽ gỗ', group: 'Tòa Alpha', at: [2.0, 1.15], icon: '✎', description: 'Không gian giữa phòng để trống cho thực hành. Các giá vẽ gỗ đặt gần vách kính; một số đang mở để vẽ, những giá còn lại xếp sát tường.', range: 1.7 }),
    infoSpot({ id: `${id}-tu-trung-bay`, name: 'Tủ kính trưng bày', group: 'Tòa Alpha', at: [3.71, -2.25], icon: '▣', description: 'Tủ kính góc phòng bày đồ án, sách và mẫu tạo hình. Tranh khung nhỏ bố trí ở các vách, còn màn chiếu và bảng nằm phía đối diện cụm giá vẽ.', range: 1.7 })],
} satisfies RoomLayout

export const alphaPhongHocThietKeDoHoa = defineRoom({
  ...layout,
  async build() {
    const r = await classRoom(layout, { floor: 0x888989, walls: 0xc1c0bc, ceiling: 0xaba8a0 })
    const { T, box, tube } = r
    r.door('west', 1.41, 1.24, 2.22, 1)
    r.window('east', -4.93, -3.46, .035, 2.74, 2, 'trees', 0)
    r.window('east', -.63, 4.89, .035, 2.74, 4, 'trees', 0)
    r.window('south', 3.41, 5.85, .27, 2.73, 2, 'trees', .11)
    r.wallBox('north', .63, 2.962, .29, 10.50, .42, .58, 0xcfcac0)
    r.wallBox('east', -.09, 2.977, .17, 10.10, .4, .36, 0xc9c6be)
    r.board('north', -.90, 1.76, 7.74, 1.27, 0xb6c0bf)
    r.projectionScreen('north', -.77, 1.92, 2.37, 1.42); r.clock('north', -2.38, 2.71)
    r.speaker('north', 4.67, 2.61); r.speaker('west', 2.1, 2.59)
    r.desk(-3.43, -3.73, 1.52, .64, 0, 0, 'teacher'); r.teacherItems(-3.43, -3.73); r.chair(-3.43, -4.54, 0, red, 0, true)
    box(3.23, .009, 3.33, 5.1, .012, 2.87, 0x525455)
    box(3.23, .017, 3.33, 4.96, .007, 2.73, 0xd9dbd8)
    for (const x of [-.15, 1.73, 3.58]) r.socket(x, .58)
    for (const [i, { x, z, yaw, drawn }] of easels.entries()) {
      const a = Math.cos(yaw), b = Math.sin(yaw), p = (u: number, y: number, v: number) => [x + a * u + b * v, y, z - b * u + a * v] as const
      for (const s of [-1, 1]) tube(p(s * (drawn ? .29 : .239), .037, .218), p(s * .135, 1.82 - (i % 3) * .065, -.051), .033, s < 0 ? 0xb67f42 : 0xc8944e)
      tube(p(0, .035, drawn ? -.39 : -.19), p(0, 1.64, -.064), .031, 0xa66f38)
      box(...p(0, .74, .19), .57, .048, .093, 0xb27d3b, yaw)
      box(...p(0, 1.50, -.018), .347, .033, .069, 0xc69352, yaw)
      if (drawn) {
        box(...p(0, 1.112, .168), .71, .552, .045, 0xb98d58, yaw)
        r.plane(r.texture(`study-${i}`, 192, 256, portfolio(i === 0 ? 'figure' : 'comics', i), { unlit: true }), p(0, 1.112, .193), .657, .50, yaw)
      }
    }
    for (const [x, z] of stools) {
      tube([x, .406, z], [x, .459, z], .193, 0x796c58)
      for (const a of [0, 2.094, 4.189]) tube([x + Math.sin(a) * .145, .42, z + Math.cos(a) * .145], [x + Math.sin(a) * .177, .021, z + Math.cos(a) * .177], .021, 0x686b66)
      r.shadow(x, z, .63, .63)
    }
    const displayX = 5.13, displayZ = -2.09
    box(displayX, .09, displayZ, 1.66, .18, 2.76, 0x686d69)
    box(displayX, 2.61, displayZ, 1.65, .048, 2.75, 0x677675)
    for (const z of [-3.43, -.74]) for (const x of [4.31, 5.96]) box(x, 1.36, z, .04, 2.53, .043, 0x54716d)
    for (const z of [-3.43, -2.10, -.755]) box(4.31, 1.38, z, .043, 2.47, .038, 0x426361)
    for (const y of [.5, .99, 1.51, 2.01]) {
      box(5.39, y, displayZ, 1.06, .045, 2.48, 0xaabcb8)
      for (const z of [-3.09, -2.21, -1.32]) {
        const p = (Math.round(y * 10 - z * 10) % 3 + 3) % 3
        if (p === 0) { for (const [i, dz] of steps(5, -.12, .055).entries()) box(5.32, y + .106 + i * .006, z + dz, .33, .19 + i * .012, .042, [0x526b64, 0x997956, 0xbdada3, 0x8c4239, 0xb99f59][i]) }
        else if (p === 1) { tube([5.31, y + .02, z], [5.31, y + .234, z], .113, 0x70928d, true); tube([5.31, y + .209, z], [5.31, y + .267, z], .067, 0x617c75) }
        else { r.rounded([5.31, y + .121, z], [.23, .202, .25], z, 0xd9d7c5); r.rounded([5.31, y + .269, z], [.134, .153, .126], z, 0xe1dcc5) }
      }
    }
    for (const z of [-2.23, -1.96]) box(4.24, 1.19, z, .067, .269, .031, 0xb9c5c1)
    const glass = new T.MeshPhongMaterial({ color: 0x99beba, transparent: true, opacity: .20, shininess: 42, side: T.DoubleSide, forceSinglePass: true, depthWrite: false })
    const faces = new T.InstancedMesh(new T.PlaneGeometry(), glass, 3), t = new T.Object3D()
    for (const [i, [x, z, yaw, width]] of [[4.308, -2.09, Math.PI / 2, 2.69], [5.137, -.74, 0, 1.66], [5.137, -3.44, 0, 1.66]].entries()) {
      t.position.set(x, 1.388, z); t.rotation.y = yaw; t.scale.set(width, 2.44, 1); t.updateMatrix(); faces.setMatrixAt(i, t.matrix)
    }
    r.extra.push(faces)
    for (const [i, x] of [-.83, -.04, .76, 1.54].entries()) {
      box(x, .345, 4.72, .70, .65, .056, 0x9e7950)
      r.plane(r.texture(`floor-study-${i}`, 192, 256, portfolio('figure', i), { unlit: true }), [x, .345, 4.685], .61, .56, front)
    }
    for (const [i, z] of [-2.88, -1.95, .08, 2.94, 3.78].entries()) r.galleryFrame('west', z, 1.67, .65, .82, `wall-study-${i}`, portfolio(i === 2 ? 'comics' : 'figure', i))
    for (const [i, x] of [-4.64, -3.55, -2.48].entries()) r.galleryFrame('south', x, 1.75, .88, .93, `wall-study-${i}`, portfolio('figure', i))
    tube([-4.88, .04, -1.86], [-4.88, 1.62, -1.86], .021, 0x373d3d)
    tube([-4.88, 1.62, -1.86], [-4.72, 1.78, -1.78], .024, 0x373d3d)
    tube([-4.72, 1.78, -1.78], [-4.61, 1.72, -1.71], .061, 0x434a4a)
    const sunlight = new T.InstancedMesh(new T.PlaneGeometry(4.1, 1.07), new T.MeshBasicMaterial({ color: 0xffe7aa, transparent: true, opacity: .31, depthWrite: false }), 4)
    t.rotation.set(-Math.PI / 2, -.25, 0, 'YXZ'); t.scale.set(1, 1, 1)
    for (let i = 0; i < sunlight.count; i++) { t.position.set(3.88, .012, -1.73 + i * 1.24); t.updateMatrix(); sunlight.setMatrixAt(i, t.matrix) }
    r.extra.push(sunlight)
    for (const x of [-3.7, 0, 3.7]) for (const z of [-3.55, -.60, 2.37]) { r.lightPanel(x, z); r.socket(x, z + .66) }
    r.cassette(0, .88); r.projector(-.48, -2.25)
    r.fan(3.58, 2.91, -2.65); r.fan(-3.7, 1.89, -1.68)
    r.fill(4.57, 2.28, .84, 0xffe8bf, 10, 5.2)
    return r.finish()
  },
})
