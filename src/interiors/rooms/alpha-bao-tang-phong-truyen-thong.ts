import { centered, infoSpot, seeded } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import type { RoomBox } from '../builder.ts'
import { box, createArt, glazing, ink, offset, pointLight, pulls, tiles, tree, white, words, type Art, type XYZ } from './alpha-public-shared.ts'

const w = 18.8, d = 10.8, h = 6.35
const boards = [
  { x: -2.92, z: .56, yaw: -1.14, index: 0, name: 'GẶP GỠ', width: 1.52 },
  { x: -3.91, z: 3.42, yaw: -2.86, index: 1, name: 'MỞ RỘNG', width: 1.58 },
  { x: -.06, z: -.09, yaw: 0, index: 5, name: 'TƯƠNG LAI', width: 1.57 },
  { x: 2.62, z: -1.21, yaw: 1.03, index: 2, name: 'THÀNH TÍCH', width: 1.58 },
  { x: 3.76, z: -1.93, yaw: 0, index: 3, name: 'HÒA LẠC CAMPUS', width: 1.62 },
  { x: 5.54, z: -1.93, yaw: 0, index: 4, name: 'HÒA LẠC CAMPUS', width: 1.62 },
  { x: 6.86, z: -1.18, yaw: -1.03, index: 7, name: 'HÒA LẠC CAMPUS', width: 1.67 },
]
const cases = [
  { x: 8.63, z: -2.0, yaw: -Math.PI / 2, width: 2.31 },
  { x: 8.63, z: .44, yaw: -Math.PI / 2, width: 2.31 },
  { x: 6.83, z: -4.77, yaw: 0, width: 3.16 },
  { x: 4.65, z: 3.58, yaw: Math.PI, width: 4.74 },
  { x: -5.83, z: 3.93, yaw: Math.PI, width: 1.9 },
]
const trophyCabinet = { x: -8.96, z: 3.62, depth: 3.02 }
const layout = {
  id: 'alpha-bao-tang-phong-truyen-thong', name: 'Bảo tàng - Phòng truyền thống', building: 'alpha', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]],
  colliders: [centered(-5.71, -2.51, 2.66, 1.66, 2.91),
    centered(trophyCabinet.x, trophyCabinet.z, .89, trophyCabinet.depth, 2.67), centered(2.87, -4.42, 1.28, 1.18, 2.88),
    ...boards.map(({ x, z, width, yaw }) => centered(x, z,
      (width + .11) * Math.abs(Math.cos(yaw)) + .22 * Math.abs(Math.sin(yaw)),
      (width + .11) * Math.abs(Math.sin(yaw)) + .22 * Math.abs(Math.cos(yaw)), 2.78)),
    ...cases.map(({ x, z, width, yaw }) => {
      const sideFacing = Math.abs(Math.sin(yaw)) > .5
      return centered(x, z, sideFacing ? .89 : width, sideFacing ? width : .89, 1.37)
    }),
    ...[-6.97, -.76, 4.50].map(x => centered(x, -5.13, .42, .49, h)), ...[-3.48, 2.93].map(z => centered(9.11, z, .53, .43, h))],
  spawn: { at: [-7.58, 3.58], yaw: 2.52 }, exit: { at: [-7.99, 4.77], range: 1.18 }, seats: [],
  infoSpots: [
    infoSpot({ id: 'museum-model', name: 'Mô hình kiến trúc và cúp', group: 'Bảo tàng - Phòng truyền thống', at: [-5.51, -1.14], icon: '◇', description: 'Tủ kính cao bên thang máy trưng mô hình khối nhà, cúp và các kỷ niệm chương nhiều dáng. Mô hình cho thấy các khối của tòa Alpha lùi dần theo tầng.', range: 1.18 }),
    infoSpot({ id: 'museum-meetings', name: 'Gặp gỡ / Meetings', group: 'Bảo tàng - Phòng truyền thống', at: [-3.90, .97], icon: '◎', description: 'Pa-nô ghi lại những cuộc gặp giữa đại diện FPT với các đoàn và đối tác. Các ảnh trên bảng lấy từ góc tham quan chính thức của phòng truyền thống.', range: 1.1 }),
    infoSpot({ id: 'museum-expansion', name: 'Mở rộng / Expansion', group: 'Bảo tàng - Phòng truyền thống', at: [-4.21, 2.36], icon: '↗', description: 'Bảng song ngữ kể về quá trình mở rộng các cơ sở và chương trình của FPT Education, cùng hình ảnh những địa điểm học tập qua các giai đoạn.', range: 1.06 }),
    infoSpot({ id: 'museum-awards', name: 'Thành tích', group: 'Bảo tàng - Phòng truyền thống', at: [3.44, -.55], icon: '✦', description: 'Ảnh giải thưởng và hoạt động đội nhóm xuất hiện trên pa-nô Thành tích. Tủ bàn cạnh vách kính bày các cúp, kỷ niệm chương và giấy chứng nhận.', range: 1.12 }),
    infoSpot({ id: 'museum-campus', name: 'Hòa Lạc Campus', group: 'Bảo tàng - Phòng truyền thống', at: [5.08, -.80], icon: 'α', description: 'Ba bảng Hòa Lạc Campus ghép hình lễ khởi công, công trường, các khối giảng đường và khuôn viên. Nhìn sang tủ thấp để thấy ảnh Alpha bên mặt nước.', range: 1.40 }),
    infoSpot({ id: 'museum-cases', name: 'Chứng nhận và kỷ niệm chương', group: 'Bảo tàng - Phòng truyền thống', at: [7.46, .36], icon: '▤', description: 'Giấy chứng nhận đặt nghiêng, cúp có quai và kỷ niệm chương đặt trên bệ gỗ trong các tủ kính thấp. Các tủ chạy chữ L dọc mặt kính lấy sáng.', range: 1.08 }),
  ],
} satisfies RoomLayout

const timber = 0x3a2e26, bronze = 0xb48646, gold = 0xd2a556, steel = 0x41474a, paper = 0xd8ca9f
function trophy(b: RoomBox[], a: Art, at: XYZ, size: number, style: number, yaw: number) {
  const p = (x: number, y: number, z: number) => offset(...at, x * size, y * size, z * size, yaw)
  const c = (x: number, y: number, z: number, wx: number, sy: number, color: number) => a.part('cylinder', p(x, y, z), [wx * size, sy * size, wx * size], color, yaw)
  b.push(box(p(0, .078, 0), [size * .63, size * .15, size * .53], timber, yaw), box(p(0, .087, .274), [size * .38, size * .07, size * .015], bronze, yaw))
  if (style === 0 || style === 4) {
    c(0, .208, 0, .43, .114, bronze); c(0, .337, 0, .134, .20, gold); c(0, .441, 0, .34, .058, bronze)
    a.part('taper', p(0, .633, 0), [size * .58, size * .37, size * .58], style === 4 ? 0xa6a6a1 : gold, yaw)
    c(0, .812, 0, .606, .048, gold); c(0, .843, 0, .51, .022, 0x8c6639)
    const trim = style === 4 ? 0xb7b8ae : bronze
    for (const sign of [-1, 1]) {
      a.part('ball', p(sign * .332, .69, 0), [size * .14, size * .035, size * .044], trim, yaw)
      a.part('ball', p(sign * .391, .625, 0), [size * .035, size * .155, size * .043], trim, yaw)
      a.part('ball', p(sign * .331, .557, 0), [size * .139, size * .042, size * .043], trim, yaw)
    }
  } else if (style === 1 || style === 3) {
    a.part('faceted', p(0, .61, 0), [size * .78, size * .98, size * .27], style === 1 ? gold : 0x88abb0, yaw)
    a.part('faceted', p(.035, .625, .036), [size * .63, size * .79, size * .23], style === 1 ? 0xe0c481 : 0xb6ccc5, yaw + .28)
  } else {
    c(0, .258, 0, .21, .22, bronze)
    a.part('cylinder', p(0, .531, 0), [size * .71, size * .064, size * .71], bronze, yaw, Math.PI / 2)
    a.part('cylinder', p(0, .531, .042), [size * .51, size * .026, size * .51], gold, yaw, Math.PI / 2)
  }
}

export const alphaBaoTangPhongTruyenThong = defineRoom({
  ...layout,
  async build() {
    const [T, { buildRoom, exteriorSky }] = await Promise.all([import('three'), import('../builder.ts')])
    const archive = new Image(); archive.src = `${import.meta.env.BASE_URL}models/alpha-public-museum.webp`; await archive.decode()
    const art = new T.Group(), a = await createArt(T, art)
    const b = [
      box([-7.59, 3.02, -2.4], [3.62, .39, 5.98], 0xc6c4b7), box([-7.59, 3.39, -2.4], [3.62, .36, 5.98], 0xe4e1d9),
      box([-9.21, 1.96, -2.43], [.27, 3.92, 4.03], 0xc9c9c1), box([-9.031, 1.20, -2.43], [.108, 2.37, 1.87], 0xb1b1a6),
      box([-8.968, 1.19, -2.43], [.034, 2.28, 1.78], 0x909c9b), box([-8.946, 1.2, -2.43], [.018, 2.28, .009], 0x4a5050),
      box([-8.93, 1.22, -1.30], [.019, .35, .13], steel), box([-8.91, 1.275, -1.3], [.017, .055, .078], 0x13302b),
      box([-7.92, -.08, 7.25], [2.29, .14, 3.82], 0x7b807c), box([-7.92, 1.58, 9.13], [2.30, 3.16, .16], 0xa0a39b),
      box([0, 3.75, -5.18], [18.79, .21, .38], 0xc8c9bf), box([9.22, 3.75, .0], [.31, .21, 10.72], 0xc6c7c1),
    ]
    const exterior = [box([1.25, -.11, 8.74], [18, .18, 6.72], 0x697b54), box([0, -.11, -8.73], [29, .18, 6.72], 0x667845), box([13.14, -.145, .3], [7.53, .27, 14.42], 0x738751)]
    for (const x of [-6.97, -.76, 4.50]) b.push(box([x, h / 2, -5.13], [.42, h, .49], 0xd7d7cd))
    for (const z of [-3.48, 2.93]) b.push(box([9.11, h / 2, z], [.53, h, .43], 0xd9d9d1))
    glazing(b, a, 0, -5.366, 18.73, [.036, .55, 2.43, 3.63, 5.13, 6.25], 11, 0, steel)
    glazing(b, a, 9.366, 0, 10.74, [.036, .55, 2.43, 3.63, 5.13, 6.25], 6, -Math.PI / 2, steel)
    glazing(b, a, -7.99, 5.377, 2.14, [.034, 2.21, 3.06], 2, Math.PI, steel); pulls(b, -7.99, 5.324, Math.PI)
    glazing(b, a, -5.765, -2.4, 5.98, [3.56, 4.62], 4, Math.PI / 2, 0xa3abaa)
    glazing(b, a, 1.24, 5.366, 16.24, [.37, 1.12, 2.55, 3.63, 5.13, 6.25], 10, Math.PI, steel)
    for (const x of [-5.8, 0, 8.85]) {
      b.push(box([x, 3.05, 5.13], [.23, 6.10, .38], 0xdeddd2))
      tree(a, x, -.31, 7.76, 5.2, false, 63 + Math.round(x))
    }
    // The suspended frame and translucent bays are visible above the model case.
    for (const x of [-6.08, -3.78]) b.push(box([x, 6.12, 1.18], [.17, .35, 4.31], 0xd4d7d2))
    for (const z of [-.98, -.12, .74, 1.6, 2.46, 3.32]) b.push(box([-4.93, 6.22, z], [2.3, .19, .09], steel))
    for (const z of [-.55, .31, 1.17, 2.03, 2.89]) {
      b.push(box([-4.93, 6.291, z], [2.21, .032, .76], 0xc7e1f3, 0, true))
      b.push(box([-5.44, 6.27, z], [.04, .03, .77], 0xc1cdd0), box([-4.33, 6.27, z], [.04, .03, .77], 0xc1cdd0))
    }
    pointLight(T, art, -4.95, 5.96, 1.21, 48, 0xe0eeff)
    for (const [x, z, width] of [[3.37, 3.62, 3.60], [-5.83, 5.11, 2.28]]) {
      const y = x > 0 ? 3.11 : 2.48
      b.push(box([x, y, z], [width + .11, 1.09, .095], steel))
      a.label([x, y, z - .05], width, 1.0, Math.PI, (ctx, sw, sh) => ctx.drawImage(archive, 0, 1024, 600, 329, 0, 0, sw, sh))
      b.push(box([x, (6.35 + y) / 2 + .25, z], [.029, 5.85 - y, .033], steel))
    }
    // Upper gallery opposite the Hòa Lạc panels.
    for (const z of [-3.65, 3.82]) {
      b.push(box([4.28, 4.06, z], [9.49, .21, .21], white), box([4.28, 5.96, z], [9.49, .16, .21], white))
      for (let j = 0; j <= 12; j++) b.push(box([-.42 + j * .78, 5, z], [.092, 1.89, .13], white))
      a.part('glass', [4.28, 5, z], [9.36, 1.87, .024], 0xc6d8dc)
    }
    for (const x of [-2.81, 3.65, 7.59]) {
      b.push(box([x, 5.60, -5.28], [1.74, 1.07, .041], 0xaeb1a8), box([x, 3.307, -5.235], [1.71, .54, .038], 0xd2d1c6))
    }
    for (let i = 0; i < 15; i++) tree(a, i < 9 ? (i - 4) * 2.51 : 11.45 + i % 2 * 1.6, -.37, i < 9 ? -7.94 - i % 3 * .79 : (i - 12) * 2.09, 4.35 + i % 4 * 1.11, false, i * 7 + 31)
    for (const [x, z] of [[3.9, -2.82], [-3.8, -2.6], [3.69, 1.78], [-4.80, 2.91]]) {
      a.part('cylinder', [x, h - .38, z], [.051, .72, .051], steel)
      a.part('cylinder', [x, h - .758, z], [.269, .119, .269], ink)
      for (let i = 0; i < 3; i++) {
        const yaw = i * Math.PI * 2 / 3
        b.push(box(offset(x, h - .735, z, 0, 0, .57, yaw), [.146 + .013 * i, .043, 1.04], 0x22282a, yaw))
      }
    }
    for (const [i, { x, z, yaw, index, name, width }] of boards.entries()) {
      const p = (dx: number, y: number, dz: number) => offset(x, y, z, dx, 0, dz, yaw)
      const tall = index < 3 ? 1.911 : 1.96, mid = index === 4 ? 1.38 : 1.31, panelW = width * .78
      for (const s of [-1, 1]) {
        b.push(box(p(s * width / 2, 1.40, 0), [.071, 2.80, .11], steel, yaw), box(p(0, s > 0 ? 2.76 : .093, 0), [width, .082, .117], steel, yaw))
        b.push(box(p(s * panelW * .36, 2.527, 0), [.012, .39, .012], 0x929894, yaw), box(p(s * panelW * .36, .20, 0), [.012, .20, .012], 0x929894, yaw))
      }
      b.push(box(p(0, mid, 0), [panelW, tall, .060], 0xbab6a4, yaw), box(p(0, 2.874, .08), [.11, .062, .66], steel, yaw))
      for (const side of [-1, 1]) a.label(p(0, mid, side * .033), panelW - .027, tall - .034, side === 1 ? yaw : yaw + Math.PI, (ctx, sw, sh) => {
        ctx.drawImage(archive, index % 4 * 300, Math.floor(index / 4) * 512, 300, 512, 0, 0, sw, sh)
        if (index === 5) {
          ctx.fillStyle = '#e9e4d3'; ctx.fillRect(0, 0, sw, 53)
          words(ctx, name, 16, 32, 23, '#9b7448', 700, sw - 32)
        }
      })
      a.part('cylinder', p(0, 2.723, .328), [.134, .195, .134], 0x454b4a, yaw, .19)
      a.part('bulb', p(0, 2.62, .313), [.099, .025, .099], 0xffe3a5, yaw, .19)
      if (i === 1 || i === 4) pointLight(T, art, x + Math.sin(yaw) * .64, 2.62, z + Math.cos(yaw) * .64, 8)
    }
    for (const [x, z, drop] of [[-2.51, -4.1, 2.28], [1.05, 1.24, 1.71], [5.71, -2.74, 1.96], [7.7, -.21, 2.20]]) {
      a.part('cylinder', [x, h - drop / 2, z], [.018, drop, .018], 0x4e5453)
      a.part('taper', [x, h - drop, z], [.24, .18, .24], 0x43484a, 0, Math.PI)
      a.part('bulb', [x, h - drop - .084, z], [.174, .021, .174], 0xffe3a2)
    }
    // Freestanding tall showcase alongside lift, with a stepped scale model and two levels of awards.
    const mx = -5.71, mz = -2.51
    b.push(box([mx, .89, mz], [2.66, .215, 1.66], timber), box([mx, 1.008, mz], [2.56, .038, 1.57], 0xb3a47f),
      box([mx, 2.91, mz], [2.66, .045, 1.66], steel))
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      b.push(box([mx + s * 1.233, .40, mz + t * .739], [.154, .80, .154], timber), box([mx + s * 1.294, 1.957, mz + t * .799], [.024, 1.88, .025], 0x8aa6a0))
    }
    for (const s of [-1, 1]) {
      a.part('glass', [mx, 1.948, mz + s * .816], [2.62, 1.87, .012], 0xcae3dc)
      a.part('glass', [mx + s * 1.315, 1.948, mz], [.012, 1.87, 1.64], 0xc5e2d9)
    }
    for (const y of [1.71, 2.245]) {
      a.part('glass', [mx, y, mz], [2.48, .022, 1.53], 0xb9d9d4); b.push(box([mx, y, mz + .764], [2.50, .016, .016], 0x729c91))
    }
    const modelX = mx + .49, modelZ = mz + .21
    b.push(box([modelX, 1.039, modelZ], [1.31, .025, .90], 0x7f8a59), box([modelX, 1.059, modelZ + .315], [1.22, .016, .21], 0xafa08c))
    for (let row = 0; row < 5; row++) {
      const levelW = 1.09 - row * .151, y = 1.106 + row * .102, z = modelZ - row * .063
      b.push(box([modelX, y, z - .08], [levelW, .096, .51 - row * .042], 0xc6ab78), box([modelX, y + .053, z - .077], [levelW + .025, .023, .52 - row * .041], 0xd6bb83))
      for (let j = 0; j < 9 - row; j++) b.push(box([modelX + (j + .5 - (9 - row) / 2) * .111, y, z + .179 - row * .021], [.055, .052, .021], (j + row) % 2 ? 0x594d3e : 0x7f7858))
    }
    for (let i = 0; i < 10; i++) a.part('faceted', [modelX - .57 + i * .124, 1.10, modelZ + .349], [.065, .098, .061], 0x6f884c)
    trophy(b, a, [mx - .94, 1.028, mz + .43], .45, 0, 0); trophy(b, a, [mx - .49, 1.027, mz - .37], .29, 2, .32)
    for (let j = 0; j < 6; j++) trophy(b, a, [mx - .98 + j * .39, 1.725, mz + j % 2 * .1], .36 + .05 * (j % 2), j % 3 === 2 ? 0 : 1, .16)
    a.part('taper', [mx + .50, 2.37, mz - .1], [.36, .25, .36], 0x858576, 0, Math.PI); a.part('cylinder', [mx + .5, 2.495, mz - .1], [.38, .032, .38], 0x777b71)
    for (const [i, { x, z, yaw, width }] of cases.entries()) {
      const p = (dx: number, y: number, dz: number) => offset(x, y, z, dx, 0, dz, yaw)
      b.push(box(p(0, .799, 0), [width, .28, .86], timber, yaw), box(p(0, .946, 0), [width - .062, .045, .82], 0x9b8e6e, yaw))
      for (const side of [-1, 1]) b.push(box(p(side * (width / 2 - .072), .35, 0), [.142, .70, .86], timber, yaw))
      a.part('glass', p(0, 1.101, .405), [width - .026, .284, .016], 0xc5e2d6, yaw)
      a.part('glass', p(0, 1.175, -.405), [width - .026, .432, .016], 0xc5e2d6, yaw)
      a.part('glass', p(0, 1.326, 0), [width - .026, .016, .823], 0xc5e2d6, yaw, -.18)
      for (const side of [-1, 1]) b.push(box(p(0, 1.317 + side * .073, -.404 * side), [width, .014, .014], 0x6d9890, yaw))
      for (const side of [-1, 1]) a.part('glass', p(side * (width * .5 - .005), 1.13, 0), [.012, .324, .807], 0xc4e1d5, yaw)
      for (let j = 0; j < 4; j++) {
        const dx = (j - 1.5) * width / 5
        if ((j + i) % 3 !== 1) trophy(b, a, p(dx, .97, -.13), .24 + j % 2 * .066, (j + i) % 5, yaw)
        b.push(box(p(dx, .983, .226), [.29 + .037 * i, .014, .174], j % 2 ? paper : 0xb8ab85, yaw + j * .09))
      }
      const certificate = p(-width * .31, 1.135, -.19)
      b.push(box(certificate, [.49, .305, .034], bronze, yaw))
      a.label(p(-width * .31, 1.136, -.166), .437, .264, yaw, (ctx, sw, sh) => {
        ctx.fillStyle = '#eae2c4'; ctx.fillRect(0, 0, sw, sh); words(ctx, 'GIẤY CHỨNG NHẬN', 62, 109, 37, '#695c43', 700, sw - 124)
        for (let n = 0; n < 5; n++) { ctx.fillStyle = '#b1a27d'; ctx.fillRect(91, 157 + n * 18, sw - 182, 3) }
        ctx.beginPath(); ctx.fillStyle = '#c98e63'; ctx.arc(sw * .8, sh * .80, 24, 0, 7); ctx.fill()
      })
    }
    // Full-height trophy cupboard opposite the models.
    const { x: caseX, z: caseZ, depth } = trophyCabinet
    b.push(box([caseX, .552, caseZ], [.90, .19, depth], timber), box([caseX, 2.644, caseZ], [.9, .063, depth], timber))
    for (const dz of [-1.47, 1.48]) b.push(box([caseX, 1.35, caseZ + dz], [.89, 2.69, .076], timber))
    for (const dz of [-1.33, -.42, .48, 1.31]) b.push(box([caseX + .444, 1.65, caseZ + dz], [.030, 1.983, .028], 0x7c9893))
    a.part('glass', [caseX + .456, 1.65, caseZ], [.028, 1.98, 2.99], 0xc6e1d7)
    for (const [i, y] of [.655, 1.26, 1.86].entries()) {
      if (i) { a.part('glass', [caseX, y, caseZ], [.832, .022, 2.96], 0xb9d9d0); b.push(box([caseX + .423, y, caseZ], [.020, .021, 2.94], 0x73968a)) }
      for (let j = 0; j < 5; j++) trophy(b, a, [caseX + (j % 2 ? .08 : -.08), y+.017, caseZ - 1.22 + j * .635], .37 + .08 * ((j + i) % 3), (i + j * 2) % 5, Math.PI / 2)
    }
    for (const [x, y, z, yaw, index] of [[9.22, 2.72, -.67, -Math.PI / 2, 0], [6.47, 2.68, -5.284, 0, 1]]) {
      b.push(box([x, y, z], [2.37, 1.26, .057], steel, yaw))
      a.label(offset(x, y, z, 0, 0, .033, yaw), 2.28, 1.18, yaw, (ctx, sw, sh) => {
        ctx.fillStyle = '#dddccf'; ctx.fillRect(0, 0, sw, sh)
        if (index === 0) ctx.drawImage(archive, 0, 1024, 600, 329, 16, 16, sw - 32, sh - 32)
        else ctx.drawImage(archive, 620, 1024, 560, 218, 16, 16, sw - 32, sh - 32)
      })
    }
    b.push(box([2.87, .13, -4.42], [1.28, .23, 1.18], white), box([2.87, 2.866, -4.42], [1.28, .10, 1.18], white))
    for (const yaw of [0, Math.PI / 2, -Math.PI / 2]) a.label(offset(2.87, 1.527, -4.42, 0, 0, .575, yaw), 1.12, 2.56, yaw, (ctx, sw, sh) => {
      ctx.drawImage(archive, 600, 512, 300, 512, 0, 0, sw, sh)
    })
    b.push(box([-9.09, 1.84, 3.36], [.045, .47, .61], 0x796447))
    a.label([-9.059, 1.84, 3.36], .55, .42, Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#e6ddc2'; ctx.fillRect(0, 0, sw, sh); words(ctx, 'BẢO TÀNG TRUYỀN THỐNG', 39, 104, 48, '#5a4a36', 700, sw - 78)
      words(ctx, 'ĐẠI HỌC FPT', 134, 181, 45, '#5a685f', 700); ctx.fillStyle = '#bd925b'; ctx.beginPath(); ctx.arc(sw * .5, sh * .77, 26, 0, 7); ctx.fill()
    })
    a.label([-8.969, 2.62, -2.43], .24, .30, Math.PI / 2, (ctx, sw, sh) => words(ctx, '1', 112, 234, 284, '#233f63'))
    const glazeFloor = tiles('#827e76', 24, 14)
    a.floor(w, d, (ctx, sw, sh) => {
      glazeFloor(ctx, sw, sh); const rand = seeded(128)
      ctx.fillStyle = '#4e5454'; ctx.fillRect(0, 0, sw * .234, sh * .66)
      ctx.fillStyle = '#828685'; ctx.fillRect(0, 0, sw * .22, sh * .645)
      for (let i = 0; i < 20000; i++) { ctx.fillStyle = i % 3 ? '#717777' : '#a6aaa5'; ctx.fillRect(rand() * sw * .22, rand() * sh * .645, .7 + rand() * 1.52, .8 + rand()) }
      for (let i = 0; i < 8; i++) {
        const x = sw * (.31 + i * .082), z = sh * (.47 + i % 2 * .18), light = ctx.createRadialGradient(x, z, 1, x, z, 45)
        light.addColorStop(0, 'rgba(255,203,129,.46)'); light.addColorStop(1, 'rgba(252,184,100,0)'); ctx.fillStyle = light; ctx.fillRect(x - 46, z - 46, 92, 92)
      }
    }, 1024)
    exteriorSky(art)
    a.finish()
    const room = buildRoom(layout, { floor: 0x827e76, walls: 0xcbcbc4, ceiling: 0xb4b4ac, boxes: b, exterior, lights: [], openings: [
      { wall: 'north', from: -9.36, to: 9.36, bottom: 0, top: 6.26 }, { wall: 'east', from: -5.366, to: 5.366, bottom: 0, top: 6.26 },
      { wall: 'south', from: -9.062, to: -6.92, bottom: 0, top: 3.06 },
      { wall: 'south', from: -6.88, to: 9.36, bottom: .37, top: 6.25 },
    ] })
    room.root.add(art)
    return room
  },
})
