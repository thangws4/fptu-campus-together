import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { classRoom, steps } from './alpha-class-shared.ts'
import type { XYZ } from './alpha-public-shared.ts'

const id = 'alpha-sanh-thiet-ke-do-hoa', w = 48, d = 8.8, h = 2.78
const north = -1.43, south = 1.56, atrium = [-13.25, -9.22] as const
const teal = [0x70a6a2, 0x99bcb9], neutral = 0xe2ddd0, amber = 0xc38e44
const walls = [
  [-9.22, .25, north, teal[0]], [-9.22, .52, south, teal[1]],
  [-24, -13.25, north, 0xaab8b0], [-24, -13.25, south, 0xa7bab4],
  [.25, 5.1, north, neutral], [5.1, 13.2, north, amber], [13.2, 24, north, neutral],
  [.52, 3.25, 3.10, 0xb5b5ac],
  [3.25, 10.8, south, 0xcabca0], [10.8, 24, south, neutral],
] as const

const layout = {
  id, name: 'Sảnh Thiết kế đồ họa', building: 'alpha', floor: 2, size: [w, d, h],
  walkable: [[-w / 2, north, w / 2, south], [.52, .74, 3.25, 3.1]],
  colliders: [
    ...walls.map(([a, b, z]) => centered((a + b) / 2, z + (z < 0 ? -.09 : .09), b - a, .18, h)),
    ...[north, south].map(z => centered(-11.235, z, 4.03, .075, 1.05)),
    ...[.52, 3.25].map(x => centered(x, 2.35, .18, 1.56, h)),
  ],
  spawn: { at: [-7.64, -.13], yaw: Math.PI / 2 },
  exit: { at: [-8.02, -1.02], range: 1.13 },
  seats: [],
  infoSpots: [
    infoSpot({ id: `${id}-truyen-tranh`, name: 'Bảng truyện tranh', group: 'Tòa Alpha', at: [-5.52, -.78], icon: '▣', description: 'Hai bảng lớn trên vách xanh trưng bày truyện tranh và storyboard của sinh viên thiết kế đồ họa.', range: 1.7 }),
    infoSpot({ id: `${id}-hinh-hoa`, name: 'Hình họa và tranh màu', group: 'Tòa Alpha', at: [-5.71, .86], icon: '✎', description: 'Đối diện bảng truyện tranh là các bài vẽ dáng người ngồi, với một dải tranh màu khổ nhỏ bên dưới. Tranh tiếp tục thành từng cặp về phía cuối hành lang.', range: 1.7 }),
  ],
} satisfies RoomLayout

export const alphaSanhThietKeDoHoa = defineRoom({
  ...layout,
  async build() {
    const [r, { canvasTexture, instanceBatch }] = await Promise.all([
      classRoom(layout, { floor: 0x82848b, walls: 0xb9b9ad, ceiling: 0xc7c4b9, flatCeiling: true }),
      import('../builder.ts'),
    ])
    const { T } = r
    const [start, end] = atrium
    const panel = (a: number, b: number, z: number, color: number) => {
      const x = (a + b) / 2, side = Math.sign(z), width = b - a
      r.box(x, h / 2, z + side * .09, width, h, .18, color)
      r.box(x, .063, z, width, .126, .036, 0x686055)
    }
    for (const [a, b, z, color] of walls) panel(a, b, z, color)
    for (const x of [.52, 3.25]) r.box(x, h / 2, 2.35, .18, h, 1.56, 0xc8c5bc)
    for (const [side, z] of [[-1, north], [1, south]] as const) {
      for (const x of [start, end]) r.box(x, h / 2, z + side * .31, .27, h, .61, 0xdfded3)
      r.box((start + end) / 2, 1.01, z, end - start, .044, .052, 0x9d9d8d)
      r.box((start + end) / 2, .075, z, end - start, .15, .095, 0xd2d2c8)
      for (let x = start + .24; x < end; x += .71) r.box(x, .53, z, .035, .93, .044, 0xb4bbaf)
      r.box((start + end) / 2, 2.51, side * 3.0, .86, .25, .76, side > 0 ? 0x126b88 : 0x86a941)
      r.box((start + end) / 2 + .6, .76, side * 3.28, .95, .46, .34, side > 0 ? 0x24799a : 0x9ab948)
      r.tube([-11.2, h, side * 2.64], [-11.2, 1.66, side * 2.64], .009, 0x404442)
      r.tube([-11.2, 1.72, side * 2.64], [-11.2, 1.63, side * 2.64], .11, 0x393933, true)
    }
    const railGlass = new T.Mesh(new T.PlaneGeometry(end - start - .23, .84), new T.MeshBasicMaterial({
      color: 0xabc8c6, transparent: true, opacity: .18, depthWrite: false, side: T.DoubleSide, forceSinglePass: true,
    }))
    railGlass.position.set((start + end) / 2, .55, north)
    const railOther = railGlass.clone(); railOther.position.z = south
    r.extra.push(railGlass, railOther)

    const northShift = d / 2 + north, southShift = d / 2 - south
    r.door('north', -8.04, 1.72, 2.25, 2, 0, northShift)
    r.wallBox('north', -8.04, 2.36, northShift + .023, .285, .125, .026, 0xe1d0a0)
    r.sign('gallery-door-number', '1207', '', [-8.04, 2.36, north + .039], .26, .109)
    for (const x of [2.42, 5.75, 9.28, 16.25, -16.4, -19.1]) r.door('north', x, .94, 2.14, 1, 0, northShift)
    for (const x of [4.37, 11.35, 17.82, -16.83, -20.5]) r.door('south', x, .99, 2.16, 1, 0, southShift)
    for (const wall of ['west', 'east'] as const) r.window(wall, -1.11, 1.21, .04, 2.45, 3, 'trees', 0)

    const vertices: number[] = [], uvs: number[] = [], indices: number[] = []
    const printShadows: [x: number, y: number, z: number, width: number, height: number][] = []
    function print(x: number, y: number, side: -1 | 1, width: number, height: number, slot: number) {
      const z = side < 0 ? north : south, index = vertices.length / 3
      r.box(x, y, z - side * .016, width, height, .036, slot < 2 ? 0x665039 : 0x4c4135)
      r.box(x, y, z - side * .034, width - .026, height - .026, .014, slot < 2 ? 0xaa7e4d : 0x786146)
      const u0 = (slot % 4 * 256 + 4) / 1024, v1 = 1 - (Math.floor(slot / 4) * 256 + 4) / 1024
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        vertices.push(x - side * (u - .5) * (width - .059), y + (v - .5) * (height - .059), z - side * .046)
        uvs.push(u0 + u * 248 / 1024, v1 - (1 - v) * 248 / 1024)
      }
      indices.push(index, index + 1, index + 2, index, index + 2, index + 3)
      printShadows.push([x - .014, y - height / 2 - .083, z - side * .002, width + .046, .19])
    }
    const shadowMap = canvasTexture(32, 32, (ctx, w, h) => {
      const fade = ctx.createLinearGradient(0, 0, 0, h)
      fade.addColorStop(0, '#153b3700'); fade.addColorStop(1, '#153b374d')
      ctx.fillStyle = fade; ctx.fillRect(0, 0, w, h)
    })
    const shadow = new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, toneMapped: false })
    print(-6.04, 1.89, -1, .87, 1.16, 0)
    print(-4.96, 1.89, -1, .89, 1.16, 1)
    for (const [i, slot] of [2, 3, 4, 5, 11].entries()) print(-4.77 - i * .99, 1.935, 1, .91, 1.25, slot)
    for (const [i, slot] of [6, 7, 8, 9, 10, 6, 9].entries()) print(-4.98 - i * .59, .885, 1, .52, .396, slot)
    for (const [i, x] of [-3.76, -2.28, -1.06].entries()) {
      for (const [j, y] of [1.40, 2.10].entries()) {
        print(x, y, -1, .93, .59, 13 - (i + j) % 2)
        print(x + .08, y, 1, .62, .66, 15 - j)
      }
    }
    for (const [i, x] of [7.12, 8.03, 10.63, 12.28, 13.35, 14.65].entries()) {
      print(x, 1.61, i < 3 ? 1 : -1, .58, .64, [10, 12, 15, 14, 13, 8][i])
    }
    r.extra.push(instanceBatch(new T.PlaneGeometry(), shadow, printShadows, (pose, [x, y, z, width, height]) => {
      pose.position.set(x, y, z)
      pose.scale.set(width, height, 1); pose.rotation.y = z > 0 ? Math.PI : 0
    }))
    const artwork = new T.BufferGeometry()
    artwork.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    artwork.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    artwork.setIndex(indices)
    const map = await new T.TextureLoader().loadAsync(`${import.meta.env.BASE_URL}models/alpha-gallery-prints.webp`)
    map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
    r.extra.push(new T.Mesh(artwork, new T.MeshBasicMaterial({ map, toneMapped: false })))

    for (const side of [-1, 1]) {
      r.box(0, h - .028, side * 1.045, w, .06, .83, 0xede8db)
      r.box(0, h - .123, side * .64, w, .034, .05, 0xd4d0c2)
      for (const x of [-5.45, -1.82, 6.6, 10.5, -16.1]) {
        r.box(x, h - .16, side * .95, 2.21, .044, .049, 0x2f3030)
        for (const dx of [-.89, 0, .89]) {
          const a = [x + dx, h - .18, side * .95] as const, b = [x + dx - .013, h - .28, side * 1.035] as const
          r.tube(a, b, .042, 0x252827)
          r.tube(b, [b[0], b[1] - .014, b[2] + side * .012], .032, 0xffd493)
        }
      }
    }

    for (const [i, x] of steps(39, -23.7, 1.24).entries()) {
      const y = h - .055
      if ((i % 3 === 1 && i !== 13 && i !== 16) || i === 12 || i === 17) {
        r.box(x, y, .055, .59, .07, 1.23, 0x878b84)
        r.box(x, y - .04, .055, .55, .017, 1.16, 0xe6eae7, 0, true)
        for (let z = -.49; z < .65; z += .131) r.box(x, y - .051, z, .55, .022, .022, 0x9b9d95)
        for (const a of [-.18, 0, .18]) r.box(x + a, y - .052, .055, .021, .026, 1.15, 0x989b94)
      } else r.box(x, y, .055, 1.225, .045, 1.24, 0xc8c4b7)
    }
    for (const [x, z] of [[-6.35, .05], [-10.9, -.05], [-.46, .98], [5.6, -.16]]) r.tube([x, h - .067, z], [x, h - .122, z], .065, 0xc8c5b8)
    r.box(4.66, 2.44, 0, .056, .32, .70, 0x304d3d)
    r.sign('gallery-exit', 'LỐI RA', '', [4.622, 2.51, 0], .62, .128, -Math.PI / 2)
    r.box(4.58, 2.27, 0, .064, .244, .63, 0xda7b20)
    r.sign('gallery-wc', 'WC →', '', [4.537, 2.268, 0], .56, .201, -Math.PI / 2)
    r.box(-4.18, .14, south - .023, .13, .067, .027, 0xe5dfd0)

    const sheen = canvasTexture(64, 64, (c, width, height) => {
      const warm = c.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width / 2)
      warm.addColorStop(0, '#ffefdca6'); warm.addColorStop(.34, '#ffefdc50'); warm.addColorStop(1, '#ffefdc00')
      c.fillStyle = warm; c.fillRect(0, 0, width, height)
    })
    const blush = new T.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false, toneMapped: false })
    const washes: { at: XYZ; sz: XYZ; yaw?: number; pitch?: number }[] = []
    for (const [x, z, width, length] of [[-8.1, .06, .65, .92], [-10.13, -.72, 1.3, 3.02], [5.91, -.87, 4.02, .55], [14.2, .22, 6.5, 1.53]]) {
      washes.push({ at: [x, .009, z], sz: [width, length, 1], pitch: -Math.PI / 2 })
    }
    for (const x of [-6.04, -4.96]) washes.push({ at: [x, 2.59, north + .005], sz: [1.36, 1.25, 1] })
    for (const x of [-4.77, -5.76, -6.75]) washes.push({ at: [x, 2.62, south - .005], sz: [1.39, 1.2, 1], yaw: Math.PI })
    r.extra.push(instanceBatch(new T.PlaneGeometry(), blush, washes, (pose, { at, sz, yaw = 0, pitch = 0 }) => {
      pose.position.set(...at); pose.scale.set(...sz); pose.rotation.set(pitch, yaw, 0)
    }))
    r.fill(-5.5, 1.14, 0, 0xe4ded4, 1.5, 4.1)
    r.fill(-10.05, 1.42, -1.34, 0xfff4e1, 3.4, 5.1)
    return r.finish()
  },
})
