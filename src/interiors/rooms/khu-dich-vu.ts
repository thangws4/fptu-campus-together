import { domCafe } from '../../world/campus-layout.ts'
import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { charcoal, decorate, halfTurn, menu, metal, quarterTurn, seat } from './service-shared.ts'

const bar = [-6.37, -5.52, -4.67, -3.82, -2.97, -2.12]
const communal = [-2.36, -1.21, -.06, 1.09]
const communalX = -4.71
// Pano 92 shows the far end of this white table ten degrees left of the old
// axis. Keep chairs and their standing points on the same rotated axis.
const communalYaw = -Math.PI * 10 / 180
const communalPoint = (dx: number, z: number) => {
  const c = Math.cos(communalYaw), s = Math.sin(communalYaw)
  return [communalX + c * dx + s * (z + .7), -.7 - s * dx + c * (z + .7)] as const
}
const pastry = { x: 5.16, z: .12, width: 2.08, depth: .96, yaw: -quarterTurn }
const counterReturn = { x: 5.16, z: -2.465, width: .96, depth: 3.09 }
const roundTables = [[-2.25, -.43], [-2.14, .62], [3.19, .5], [3.19, -1.68]] as const
const boothXs = [-3.5, -2.8, -2.1, -.63, .08]
const curve = (z: number) => .70 + .15 * (z + .75) ** 2
const sofaSeats = [-2.38, -1.57, -.75, .08, .9]
const layout = {
  id: 'khu-dich-vu', name: 'Twitter Bean Coffee', building: 'dom-cafe', floor: 1,
  size: [17.2, 14.6, 3.66], walkable: [[-8.6, -7.3, 8.6, 3.26]],
  colliders: [
    centered(-5.73, 3.26, 5.72, .11, 3.39), centered(3.95, 3.26, 9.25, .11, 3.39),
    centered(-7.9, -4.21, .6, 5.28, 1), ...bar.map(z => centered(-7.06, z, .52, .51, 1.22)),
    centered(communalX, -.7, 1.28, 4.84, .78),
    ...communal.flatMap(z => [-1, 1].map(s => {
      const [x, zz] = communalPoint(s * .96, z)
      return centered(x, zz, .55, .57, 1)
    })),
    ...sofaSeats.map(z => centered(curve(z), z, 1.48, .83, .94)),
    ...roundTables.map(([x, z]) => centered(x, z, .62, .62, .69)),
    centered(3.63, -5.51, 6.32, 3, 2.66), centered(pastry.x, pastry.z, pastry.depth + .03, pastry.width + .04, 1.51),
    centered(counterReturn.x, counterReturn.z, counterReturn.width, counterReturn.depth, 1.18), centered(7.48, -4.43, 1.72, 5.16, 2.7),
    centered(7.6, -.61, .77, .63, .93), centered(7.64, 1.69, .62, .65, 1.55),
    centered(-7.87, 1.9, .63, .65, 1.55),
    centered(-2.79, -6.59, 2.1, .78, 1.05), centered(-.3, -6.59, 1.54, .78, 1.05),
  ],
  spawn: { at: [-1.78, 1.42], yaw: halfTurn }, exit: { at: [-1.78, 2.73], range: .95 },
  seats: [
    ...bar.map((z, i) => ({ ...seat(`window-stool-${i + 1}`, 'Ghế cao sát kính', [-7.06, .733, z], -quarterTurn, [-6.35, z], 'sit', .7), pose: 'desk' as const })),
    ...communal.flatMap((z, i) => [-1, 1].map(s => {
      const [x, zz] = communalPoint(s * .96, z)
      const [standX, standZ] = communalPoint(s * 1.69, z)
      return { ...seat(`communal-${i + 1}-${s}`, 'Ghế bàn dài trắng', [x, .47, zz], -s * quarterTurn + communalYaw, [standX, standZ]), pose: 'desk' as const }
    })),
    ...sofaSeats.flatMap((z, i) => [-1, 1].map(s => ({ ...seat(`curved-${i + 1}-${s}`, 'Sofa nâu uốn cong', [curve(z) + s * .47, .483, z], s * quarterTurn, [curve(z) + s * 1.19, z], 'sit', .64), pose: 'sofa' as const }))),
    ...boothXs.map((x, i) => ({ ...seat(`lounge-${i + 1}`, 'Sofa sát kính', [x, .49, -6.58], 0, [x, -5.83], 'sit', .68), pose: 'sofa' as const })),
  ],
  infoSpots: [
    infoSpot({ id: 'twitter-bean-bar', name: 'Quầy pha chế', group: 'Twitter Bean Coffee', at: [3.65, -3.41], icon: '☕', description: 'Quầy gỗ chữ L, tủ bánh kính và biển menu đỏ cam là những điểm dễ nhận ra trong tour. Menu giá bên quầy chỉ để minh họa.', range: 2 }),
    infoSpot({ id: 'twitter-bean-seat', name: 'Sofa da và bàn dài', group: 'Twitter Bean Coffee', at: [-1.4, -.65], icon: '◉', description: 'Sofa da nâu uốn quanh trục giữa, đối diện bàn dài mặt trắng và dãy ghế cao nhìn qua kính.', range: 2 }),
    infoSpot({ id: 'twitter-bean-patio', name: 'Hiên hướng ký túc xá', group: 'Twitter Bean Coffee', at: [-2.1, 2.7], icon: '↪', description: 'Cửa kính khung cam mở ra hiên có mái. Các ghế ngoài hiên dùng được sau khi ra ngoài.', range: 1.15 }),
  ],
} satisfies RoomLayout

export const khuDichVu = defineRoom({
  ...layout,
  build() {
    return decorate(layout, {
      walls: 0xd4c9ad, ceiling: 0x797978,
      openings: [
        { wall: 'west', from: -7.18, to: 3.08, bottom: .08, top: 3.16 },
        { wall: 'north', from: -8.28, to: 1.31, bottom: .12, top: 3.19 },
        { wall: 'south', from: -8.6, to: 8.6, bottom: 0, top: 3.66 },
        { wall: 'west', from: 3.26, to: 7.3, bottom: 0, top: 3.66 },
        { wall: 'east', from: 3.26, to: 7.3, bottom: 0, top: 3.66 },
      ],
    }, m => {
      const amber = 0xcb761f, oak = 0xac6835
      m.surface([0, .003, -2.01], 17.2, 10.58, 'tile', '#aaa8a1', .64)
      for (let x = -8.56; x < 8.58; x += .64) m.box([x, .002, -2.02], [.009, .004, 10.53], 0x8d8b83)
      for (let z = -7.24; z < 3.24; z += .64) m.box([0, .002, z], [17.12, .004, .009], 0x8d8b83)
      m.surface([0, .003, 5.29], 17.2, 4.02, 'tile', '#c1c2bb', .72)
      m.surface([0, 3.596, -2.025], 17.2, 10.55, 'steel', '#797772', .94, .94, 0, true)
      for (const x of [-7.34, -4.85, -2.4, 2.41, 4.85, 7.3]) m.box([x, 3.579, -2.0], [.018, .019, 10.48], 0x595955)
      for (const z of [-6.13, -3.64, -.84, 1.39]) m.box([0, 3.578, z], [17.09, .019, .016], 0x555752)
      m.surface([-1.77, .014, 3.88], 2.02, .77, 'weave', '#57534a', .19)
      m.outdoorEdge('west', -8.61, -2.05, 11.3, 4.2)
      m.outdoorEdge('north', -7.34, -3.72, 11.4, 4.4)
      m.outdoorEdge('south', 8.5, 0, 21, 5.9)
      m.layoutWindow(-8.574, -2.05, 10.26, .08, 3.16, quarterTurn, 5, 0x656052)
      m.layoutWindow(-3.486, -7.279, 9.59, .12, 3.19, 0, 5, 0x70614d)
      m.box([-8.575, 1.618, -7.22], [.26, 3.24, .31], amber)
      m.box([.93, 1.78, -7.21], [.31, 3.56, .27], amber)
      m.label([-.13, 2.598, -7.262], 1.25, .48, 'COFFEE', 'TWITTER BEAN', '#7c431d')
      for (const [x, w] of [[-5.73, 5.72], [3.95, 9.25]]) {
        m.layoutWindow(x, 3.26, w, .3, 3.38, halfTurn, Math.ceil(w / 1.5), 0x73533b)
        m.box([x, .19, 3.26], [w, .38, .12], amber)
        m.glass([x, .666, 3.264], [w, .66, .021], halfTurn, .43, 0xc9c1ae)
      }
      m.layoutWindow(-1.77, 3.262, 2.2, .027, 2.91, halfTurn, 2, 0x744725, true)
      for (const dx of [-1.17, 1.17]) m.box([-1.77 + dx, 1.688, 3.265], [.22, 3.375, .327], amber)
      m.box([-1.77, 3.19, 3.27], [2.38, .423, .34], amber)
      m.label([-1.77, 3.194, 3.453], 2.15, .39, 'TWITTER BEAN', 'COFFEE', '#854818', '#fff1d3')
      m.label([-1.77, 1.53, 3.217], .64, .294, 'WELCOME', '', '', '#fff0cd', halfTurn)
      for (const x of [-1.89, -1.65]) {
        m.box([x, 1.18, 3.153], [.034, .79, .034], metal)
        for (const y of [.85, 1.51]) m.box([x, y, 3.195], [.034, .034, .09], metal)
      }
      for (const x of [-7.2, -3.3, .36, 4.48]) {
        m.box([x, 3.48, 5.26], [.17, .19, 4.03], charcoal)
        m.glow([x, 3.367, 5.26], [.11, .04, .62], 0xffe8c7)
      }
      const terraceShift = 3.26 - 5.28
      for (const [x, z] of domCafe.tables) m.cafeTable(x, z + terraceShift, .78, .76, 0xab7546)
      for (const { x, z, yaw } of domCafe.chairs) m.chair(x, z + terraceShift, yaw, amber)
      for (const [x, z] of domCafe.posts) if (z > 5.28) m.box([x, 1.827, z + terraceShift], [.24, 3.654, .24], amber)

      m.boxWood([3.536, .553, -4.462], [6.22, 1.106, .898], oak, '#aa6736')
      m.box([3.55, 1.131, -4.457], [6.38, .093, .976], 0x794e32)
      m.box([7.5, .569, -4.406], [1.65, 1.138, 3.14], 0xa76937)
      m.box([7.5, 1.147, -4.414], [1.71, .082, 3.17], 0x795134)
      m.box([4.45, 1.6, -7.161], [7.06, 3.2, .22], 0xba813c)
      m.box([4.45, 1.569, -6.897], [6.99, 3.138, .09], 0xbe742b)
      m.box([4.84, .558, -6.497], [6.89, 1.116, .711], 0xa66c37)
      m.espresso(2.18, -4.49, 1.18)
      m.boxWood([counterReturn.x, .546, counterReturn.z], [counterReturn.depth, 1.092, counterReturn.width], oak, '#aa6736', pastry.yaw)
      m.box([counterReturn.x, 1.131, counterReturn.z], [counterReturn.width, .093, counterReturn.depth], 0x795134)
      m.boxWood([pastry.x, .35, pastry.z], [pastry.width, .70, pastry.depth], oak, '#aa6736', pastry.yaw)
      m.box([pastry.x, .724, pastry.z], [pastry.depth + .03, .058, pastry.width + .04], 0x795134)
      m.pastryCase(pastry.x, pastry.z, pastry.width - .06, .754, pastry.depth - .10, pastry.yaw)
      m.point([pastry.x - .63, 2.15, pastry.z], 15, 0xffe8c2, 4)
      m.bottles(3.7, 1.18, -4.3, 12, .132, [0x426644, 0xe8a54e, 0xa94538, 0xf4ca62], 1.17)
      m.box([3.4, 1.379, -4.661], [.55, .355, .098], charcoal)
      m.glow([3.4, 1.381, -4.603], [.455, .281, .013], 0x9babaa)
      const cards = [
        { title: 'CÀ PHÊ', rows: [['Bạc xỉu', '36.000 đ'], ['Cà phê sữa', '35.000 đ'], ['Latte', '45.000 đ']] },
        { title: 'CÀ PHÊ MÁY', rows: [['Espresso', '35.000 đ'], ['Cappuccino', '45.000 đ'], ['Americano', '39.000 đ']] },
        { title: 'TRÀ', rows: [['Trà đào', '43.000 đ'], ['Trà chanh', '35.000 đ'], ['Trà ô long', '39.000 đ']] },
        { title: 'ĐÁ XAY', rows: [['Cà phê đá xay', '49.000 đ'], ['Ca cao đá xay', '49.000 đ'], ['Matcha đá xay', '49.000 đ']] },
        { title: 'BÁNH', rows: [['Croissant', '25.000 đ'], ['Tiramisu', '39.000 đ'], ['Bánh bơ', '24.000 đ']] },
      ] as const
      for (const [i, { title, rows }] of cards.entries()) {
        const x = 1.69 + i * 1.23
        m.box([x, 2.595, -6.81], [1.20, .98, .077], 0x784132)
        m.sign([x, 2.595, -6.768], 1.13, .90, (ctx, w, h) =>
          menu(ctx, w, h, title, rows, ['#9a2f23', '#b14329', '#9c3626'][i % 3]))
        m.box([x, 1.624, -6.655], [1.20, .042, .335], 0x905e33)
        m.bottles(x, 1.655, -6.571, 8, .142, [0xd5a867, 0xe4ded0, 0x858155, 0xc06c3f], .93)
      }
      m.box([8.427, 1.391, -3.18], [.235, 2.782, 3.65], 0xa66c30)
      for (let i = 0; i < 5; i++) {
        const z = -4.936 + i * .88
        m.box([8.102, 1.391, z], [.64, 2.782, .045], 0xc88c43)
      }
      for (let j = 0; j < 5; j++) {
        const y = .251 + j * .545
        m.box([8.111, y, -3.18], [.665, .052, 3.65], 0xd79b51)
        for (let i = 0; i < 15; i++) {
          const z = -4.779 + i * .226
          if ((i + j) % 4 !== 0) m.shape('cone', [7.951, y + .108, z], [.111, .172, .102], [0xd8ceac, 0xd8aa70, 0xb95436, 0x577048, 0xe6d5b7][(i + j) % 5])
        }
      }
      m.box([7.6, .431, -.61], [.77, .862, .63], 0xc8ceca)
      m.box([7.6, .873, -.61], [.825, .066, .673], 0xa8aaa2)
      m.glass([7.6, .908, -.613], [.735, .018, .585], 0, .22)

      for (const [x, z] of [[-7.87, 1.9], [7.64, 1.69]]) {
        m.shape('cylinder', [x, .061, z], [.62, .109, .62], 0xb9bab1)
        m.span([x, .107, z], [x, 1.305, z], .039, metal, true)
        for (let i = 0; i < 20; i++) {
          const a = i * Math.PI / 10, b = (i + 1) * Math.PI / 10
          m.span([x + .275 * Math.cos(a), 1.278 + .275 * Math.sin(a), z], [x + .275 * Math.cos(b), 1.278 + .275 * Math.sin(b), z], .012, metal, true)
          m.span([x, 1.278, z + .033], [x + .274 * Math.cos(a), 1.278 + .274 * Math.sin(a), z], .009, metal, true)
        }
        m.shape('pebble', [x, 1.278, z + .049], [.119, .118, .083], 0x94968c)
      }
      for (const [x, z, w, d] of [[-2.55, -2.4, 4.22, 3.12], [3.48, -2.09, 3.31, 2.28]]) {
        m.span([x, 3.597, z], [x, 3.342, z], .034, charcoal, true)
        for (let i = 0; i < 48; i++) {
          const a = i * Math.PI / 24, b = (i + 1) * Math.PI / 24
          const u = w * .5 * Math.cos(a), v = d * .5 * Math.sin(a)
          const s = w * .5 * Math.cos(b), t = d * .5 * Math.sin(b)
          const turn = -Math.atan2(t - v, s - u), length = Math.hypot(s - u, t - v) + .014
          const px = x + (u + s) / 2, pz = z + (v + t) / 2
          m.box([px, 3.266, pz], [length, .16, .155], 0xa87943, turn)
          m.glow([px, 3.18, pz], [length, .018, .10], 0xffd691, turn)
        }
      }
      for (const x of [-7.2, -1.43, 1.38, 6.65]) {
        m.box([x, 3.554, -1.8], [.045, .059, 8.7], charcoal)
        for (const z of [-5.83, -4.11, -2.39, -.66, 1.07, 2.1]) {
          m.shape('cylinder', [x, 3.465, z], [.121, .171, .122], 0x464440)
          m.glow([x, 3.376, z], [.073, .017, .073], 0xfff0e1)
        }
      }
      m.point([-2.55, 3.05, -2.4], 22, 0xffd093, 8)
      m.point([3.6, 3.076, -3.22], 29, 0xffcf91, 8)

      m.table(communalX, -.7, 1.28, 4.84, .78, 0xe8e5d9, 0x8a6948, communalYaw)
      for (const z of communal) for (const s of [-1, 1]) {
        const [x, zz] = communalPoint(s * .96, z)
        m.chair(x, zz, -s * quarterTurn + communalYaw, 0x577c70, 'wood')
      }
      m.table(-7.9, -4.21, .6, 5.28, 1.007, 0xddd9ca, 0x9a7852)
      for (const z of bar) {
        m.cafeTable(-7.06, z, .391, .733, 0x916e4e)
        m.box([-7.262, .984, z], [.069, .363, .414], 0x8b735a)
        m.span([-7.242, .735, z - .16], [-7.262, .983, z - .16], .025, metal, true)
        m.span([-7.242, .735, z + .16], [-7.262, .983, z + .16], .025, metal, true)
      }
      for (const [x, z] of roundTables) m.cafeTable(x, z, .62)
      m.curvedBanquette(curve, -2.77, 1.295)
      for (const [x, w] of [[-2.79, 2.1], [-.3, 1.54]]) {
        m.box([x, .271, -6.59], [w, .478, .78], 0xa97140)
        m.box([x, .756, -6.926], [w, .54, .161], 0x96643f)
        for (const side of [-1, 1]) m.box([x + side * (w / 2 - .09), .629, -6.59], [.171, .364, .76], 0xb67b47)
      }
      m.label([5.47, 2.066, 3.353], 1.02, .493, 'COFFEE', 'CAMPUS FPT', '#dc9c56', '#754b2b')
    })
  },
})
