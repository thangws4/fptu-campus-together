import { centered, infoSpot, seeded } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { box, createArt, glazing, offset, pointLight, tiles, tree, words, type Art, type XYZ } from './alpha-public-shared.ts'

const w = 4.56, d = 13.8, h = 3.19
const gray = 0x778283, melon = 0xca583a, yellow = 0xbf721d, silver = 0xcbd4d2
const corridorCases = [3.18, 5.39]
const modules = [
  { z: -4.19, bottom: .82, high: 1.94, wide: 1.83, color: yellow, rows: ['FfPVfF', 'fpsffpff', 'AfsAffP'] },
  { z: -4.19, bottom: .12, high: .67, wide: 1.83, color: melon, rows: ['FFfF'] },
  { z: -2.59, bottom: .78, high: 1.12, wide: 1.26, color: melon, rows: ['sSsvsv', 'SSsvs'] },
  { z: -1.18, bottom: .19, high: .77, wide: 1.14, color: melon, rows: ['fVf', 'SSSSS'] },
  { z: -1.18, bottom: 2.01, high: .83, wide: 1.14, color: yellow, rows: ['ssfpf', 'SSSs'] },
  { z: .12, bottom: 1.94, high: .95, wide: 1.24, color: melon, rows: ['fpfvfp', 'Ssss'] },
  { z: .12, bottom: .76, high: 1.12, wide: 1.24, color: silver, rows: ['fffpf', 'fsfff', 'aff'] },
  { z: 1.44, bottom: 2.24, high: .71, wide: 1.12, color: melon, rows: ['SvsP'] },
  { z: 1.44, bottom: .91, high: .69, wide: 1.12, color: melon, rows: ['pff'] },
  { z: 2.72, bottom: .24, high: .78, wide: 1.19, color: silver, rows: ['fpffv', 'fppff'] },
  { z: 2.72, bottom: 1.29, high: .83, wide: 1.19, color: yellow, rows: ['VaFf', 'sfS'] },
  { z: 4.32, bottom: .74, high: 1.72, wide: 1.13, color: melon, rows: ['FvfpF', 'sSfS', 'pvPp'] },
  { z: 5.62, bottom: .14, high: 1.15, wide: 1.22, color: silver, rows: ['afFFa', 'SVfss'] },
  { z: 5.62, bottom: 1.45, high: 1.16, wide: 1.22, color: yellow, rows: ['VvFPf', 'Sssf'] },
]
const layout = {
  id: 'alpha-khu-trung-bay-linh-vat', name: 'Khu trưng bày linh vật', building: 'alpha', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]],
  colliders: [...corridorCases.map(z => centered(-1.86, z, .84, 2.18, 2.91)),
    centered(-1.83, -.81, .9, 4.73, 2.91), ...modules.map(m => centered(1.963, m.z, .61, m.wide, m.bottom + m.high, m.bottom)),
    ...[-5.37, 3.71].map(z => centered(1.98, z, .58, .4, h))],
  spawn: { at: [-.27, 5.24], yaw: 2.97 }, exit: { at: [-.27, 6.22], range: .98 }, seats: [],
  infoSpots: [
    infoSpot({ id: 'mascot-frogs', name: 'Bộ sưu tập Cóc', group: 'Khu trưng bày linh vật', at: [-.87, -.8], icon: '◉', description: 'Tủ gỗ ba tầng bày các hình Cóc với nhiều dáng: Cóc ngồi, tượng bụng tròn và nhóm tượng nhỏ. Cóc là hình tượng quen thuộc của sinh viên Đại học FPT.', range: 1.02 }),
    infoSpot({ id: 'mascot-miniature', name: 'Những ô linh vật', group: 'Khu trưng bày linh vật', at: [.76, -3.07], icon: '◆', description: 'Dãy tủ mô-đun cam, đỏ và xám treo xen kẽ. Mỗi ô có các đợt kính bày tượng gốm, tượng nhân vật và linh vật kích thước nhỏ.', range: 1.1 }),
    infoSpot({ id: 'mascot-objects', name: 'Đồ lưu niệm và mô hình', group: 'Khu trưng bày linh vật', at: [-.83, 1.1], icon: '✦', description: 'Ngăn dưới của tủ gỗ ghép cùng tượng Cóc những hiện vật nhỏ khác, trong đó có các trống thu nhỏ trên bệ và những món gốm nhiều dáng.', range: 1.05 }),
  ],
} satisfies RoomLayout

const glazes = [0x53655a, 0x59605b, 0x92744a, 0xb7b8a5, 0x526c6d, 0x8b8d61, 0xaa8c56, 0x476453, 0x808880, 0x939281]
function artifact(a: Art, at: XYZ, token: string, s: number, yaw: number, seed: number) {
  if (token === 'F' && s > .24 && seed % 3 === 0) {
    const [x, y, z] = at
    a.model('fpt-frog-figurine', { x, y, z, yaw, size: s * 3.15 }, () => drawArtifact(a, at, token, s, yaw, seed))
  } else drawArtifact(a, at, token, s, yaw, seed)
}
function drawArtifact(a: Art, at: XYZ, token: string, s: number, yaw: number, seed: number) {
  const rand = seeded(seed), tone = glazes[seed % glazes.length], dark = 0x302f23
  const p = (dx: number, y: number, dz: number) => offset(...at, dx * s, y * s, dz * s, yaw)
  const ball = (dx: number, y: number, dz: number, wx: number, ht: number, dp: number, color = tone, roll = 0) => a.part('ball', p(dx, y, dz), [wx * s, ht * s, dp * s], color, yaw, 0, roll)
  const cyl = (dx: number, y: number, dz: number, wx: number, ht: number, color: number) => a.part('cylinder', p(dx, y, dz), [wx * s, ht * s, wx * s], color, yaw)
  switch (token.toLowerCase()) {
    case 'f': {
      const shiny = token === 'F'
      ball(0, .34, -.09, 1.35, .73, 1.13); ball(0, .49, .30, 1.03, .61, .78)
      ball(0, .31, .557, .79, .25, .34, shiny ? 0xc9c0a3 : tone)
      for (const sign of [-1, 1]) {
        ball(sign * .50, .18, -.18, .56, .34, .76, tone, sign * .33); ball(sign * .50, .092, .45, .41, .18, .52)
        ball(sign * .354, .705, .47, .258, .27, .254); ball(sign * .346, .736, .565, .138, .152, .116, shiny ? 0xe1e0ce : 0x96947a)
        ball(sign * .326, .737, .612, .076, .109, .062, dark)
      }
      if (shiny) for (let i = 0; i < 11; i++) {
        const v = rand(), t = i * 2.39, r = .31 + v * .2
        ball(Math.cos(t) * r, .64 + (.5 - v) * .14, -.12 + Math.sin(t) * r * .75, .14, .067, .115, glazes[(seed + 5) % glazes.length])
      }
      break
    }
    case 's': {
      const sleeve = token === 'S' ? (seed % 2 ? 0x9d773c : 0xb3b9a9) : tone
      cyl(0, .08, 0, .78, .12, dark); cyl(0, .151, 0, .64, .06, sleeve)
      ball(-.14, .4, .0, .24, .54, .25, tone, .13); ball(.14, .4, .02, .24, .54, .25, tone, -.13)
      ball(0, .78, 0, .51, .58, .36, sleeve, .09); ball(0, 1.18, .03, .33, .34, .32, 0xa09a7b)
      cyl(0, 1.30, .018, .43, .061, seed % 2 ? dark : sleeve)
      ball(-.29, .84, .03, .14, .46, .20, sleeve, -.41); ball(.26, .92 + rand() * .15, .068, .15, .45, .19, sleeve, .78)
      break
    }
    case 'a': {
      ball(0, .44, -.1, .93, .68, 1.12); ball(0, .67, .48, .63, .60, .52)
      for (const sign of [-1, 1]) {
        ball(sign * .38, .65, .43, .18, .57, .38, tone, sign * .36)
        for (const z of [-.47, .26]) ball(sign * .28, .17, z, .24, .32, .27)
      }
      ball(0, .37, .71, .16, .53, .2, tone, .16); ball(.09, .17, .80, .216, .16, .21)
      break
    }
    case 'p': {
      const motley = seed % 2 ? 0x99603a : 0x75816c
      ball(0, .31, 0, .87, .59, .78, motley); cyl(0, .08, 0, .65, .16, dark)
      cyl(0, .56, 0, .67, .096, tone); cyl(0, .617, 0, .53, .045, dark)
      if (token === 'P') for (let k = 0; k < 7; k++) ball(.40 * Math.cos(k * .9), .38, .34 * Math.sin(k * .9), .12, .14, .12, k % 2 ? 0xb9864d : 0x779893)
      break
    }
    case 'v': {
      const bronze = seed % 2 ? 0x887347 : 0xb08b4f
      cyl(0, .07, 0, .93, .14, dark); cyl(0, .20, 0, .69, .15, bronze)
      a.part('taper', p(0, .40, 0), [.75 * s, .30 * s, .75 * s], bronze, yaw)
      cyl(0, .594, 0, .95, .104, bronze); cyl(0, .66, 0, .83, .038, 0x9d855c)
      for (let i = 0; i < 8; i++) ball(Math.cos(i * .785) * .29, .686, Math.sin(i * .785) * .29, .072, .03, .072, dark)
      break
    }
  }
}

export const alphaKhuTrungBayLinhVat = defineRoom({
  ...layout,
  async build() {
    const [T, { buildRoom, exteriorSky }] = await Promise.all([import('three'), import('../builder.ts')])
    const art = new T.Group(), a = await createArt(T, art, [8, 5]), wood = 0x9e671f, steel = 0x6b7577
    const b = [
      box([-1.83, .31, -.81], [.9, .62, 4.73], wood), box([-1.83, 2.87, -.81], [.90, .12, 4.73], wood),
      box([-2.23, 1.75, -.81], [.086, 2.2, 4.73], 0x989b89),
      ...[-3.16, 1.54].map(z => box([-1.83, 1.75, z], [.9, 2.21, .09], wood)),
      ...[-5.37, 3.71].map(z => box([1.98, 1.595, z], [.58, 3.19, .40], gray)),
      box([-2.193, 1.59, -3.47], [.17, 3.18, .47], gray), box([-2.193, 1.59, 1.81], [.17, 3.18, .47], gray),
      box([0, -.08, -8.8], [4.54, .16, 3.91], 0x858681), box([0, -.10, 8.80], [4.57, .20, 3.9], 0xa29183),
      box([-2.26, 1.51, 8.8], [.16, 3.03, 3.83], gray), box([2.26, 1.51, 8.8], [.16, 3.03, 3.83], gray),
    ]
    for (const [i, z] of [-2.69, -1.75, -.81, .13, 1.07].entries()) {
      b.push(box([-1.365, .30, z], [.045, .56, .898], i % 2 ? 0xb17a36 : 0xa96d2a))
      b.push(box([-1.336, .347, z + .32], [.034, .040, .04], 0x645c4b))
    }
    const rand = seeded(83)
    a.label([-1.339, .30, -.81], 4.64, .55, Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#9e622d'; ctx.fillRect(0, 0, sw, sh)
      for (let n = 0; n < 200; n++) {
        const px = rand() * sw, py = rand() * sh; ctx.strokeStyle = n % 2 ? '#a87034' : '#a0682c'; ctx.lineWidth = .6 + rand() * 3
        ctx.beginPath(); ctx.moveTo(px, py); ctx.bezierCurveTo(px + 16, py + rand() * 12, px + 100, py - rand() * 8, px + 220, py); ctx.stroke()
      }
      ctx.fillStyle = '#825022'; for (let i = 1; i < 5; i++) ctx.fillRect(i * sw / 5, 0, 2.4, sh)
    })
    glazing(b, a, -1.375, -.81, 4.68, [.62, 2.812], 5, Math.PI / 2, 0x799794)
    for (const [r, y] of [.632, 1.324, 2.04].entries()) {
      if (r) { a.part('glass', [-1.79, y, -.81], [.79, .024, 4.51], 0xb4dad6); b.push(box([-1.425, y, -.81], [.039, .026, 4.54], 0x669f96)) }
      const line = ['VvFVPfPFpVfP', 'fFfafFffvfffFaffF', 'FFfFaFfFfas'][r]
      for (const [i, token] of [...line].entries()) artifact(a, [-1.77 - rand() * .16, y + .024, -2.89 + i * 4.12 / (line.length - 1)], token, (token === 'F' ? .32 : token === 'V' ? .25 : .116) * (.79 + rand() * .42), Math.PI / 2 + rand() - .5, i + r * 29)
    }
    for (const y of [1.29, 2.005, 2.799]) for (const z of [-2.8, -1.48, -.14, 1.17]) {
      a.part('bulb', [-1.62, y, z], [.105, .017, .105], 0xffe9bc)
    }
    for (const z of [-2.94, 1.19]) {
      a.part('cylinder', [-2.035, 2.23, z], [.018, .375, .018], 0xad8c52)
      a.part('cylinder', [-2.035, 2.075, z], [.087, .032, .087], 0x554839)
      a.label([-2.025, 2.343, z + .086], .178, .119, Math.PI / 2, (ctx, sw, sh) => {
        ctx.fillStyle = '#c43931'; ctx.beginPath(); ctx.moveTo(0, 32); ctx.quadraticCurveTo(sw * .5, -24, sw, 32)
        ctx.lineTo(sw, sh - 32); ctx.quadraticCurveTo(sw * .5, sh - 85, 0, sh - 32); ctx.closePath(); ctx.fill()
        ctx.fillStyle = '#f0ce4c'; ctx.beginPath()
        for (let i = 0; i < 10; i++) {
          const angle = Math.PI * (i / 5 - .5), radius = i % 2 ? 28 : 71
          const x = sw / 2 + Math.cos(angle) * radius, y = sh * .39 + Math.sin(angle) * radius
          if (i) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
        }
        ctx.closePath(); ctx.fill()
      })
    }
    for (const [i, m] of modules.entries()) {
      const x = 1.97, mid = m.bottom + m.high / 2, z = m.z
      b.push(box([2.24, mid, z], [.055, m.high, m.wide], m.color))
      for (const sign of [-1, 1]) {
        b.push(box([x, m.bottom + m.high * (sign + 1) / 2, z], [.545, .045, m.wide], steel), box([x, mid, z + sign * m.wide / 2], [.544, m.high, .045], steel))
        b.push(box([2.207, h / 2, z + sign * m.wide / 2], [.066, h, .045], 0x727d7d))
      }
      a.part('glass', [1.691, mid, z], [.022, m.high - .044, m.wide - .046], 0xc7d9d8)
      b.push(box([1.728, m.bottom + m.high - .059, z], [.033, .029, m.wide * .90], 0xffe9bd, 0, true))
      for (const [r, line] of m.rows.entries()) {
        const y = m.bottom + .037 + (m.high - .066) * r / m.rows.length
        if (r) b.push(box([1.75, y - .035, z], [.022, .018, m.wide - .1], 0xffefe0, 0, true))
        if (r) { a.part('glass', [1.967, y, z], [.476, .022, m.wide - .06], 0xb9d9d2); b.push(box([1.74, y, z], [.025, .025, m.wide - .08], 0x70a8a0)) }
        for (const [k, token] of [...line].entries()) {
          const stride = (m.wide - .12) / line.length, size = Math.min(stride * .73, (m.high - .07) / m.rows.length * .50)
          artifact(a, [1.926 + rand() * .13, y + .016, z + (k + .5 - line.length / 2) * stride], token, size * (.72 + rand() * .33), -Math.PI / 2 + rand() * .85 - .42, i * 13 + r * 5 + k)
        }
      }
    }
    for (const z of corridorCases) {
      b.push(box([-1.86, .31, z], [.84, .62, 2.18], wood), box([-1.86, 2.85, z], [.84, .12, 2.18], wood),
        box([-2.22, 1.72, z], [.08, 2.2, 2.18], 0x9e9886))
      glazing(b, a, -1.44, z, 2.16, [.62, 1.33, 2.04, 2.8], 2, Math.PI / 2, steel)
      for (const side of [-1, 1]) a.part('glass', [-1.86, 1.72, z + side * 1.07], [.82, 2.16, .023], 0xc3e4dd)
      for (const [j, y] of [.63, 1.34, 2.05].entries()) {
        if (j) a.part('glass', [-1.86, y, z], [.79, .024, 2.13], 0xb4dad6)
        b.push(box([-1.58, y + .67, z], [.055, .018, 2.08], 0xffe7ba, 0, true))
        for (const [i, kind] of [...['VpsF', 'fVas', 'vSpV'][j]].entries()) {
          artifact(a, [-1.84, y + .02, z + (i - 1.5) * .5], kind, .23, Math.PI / 2, i + j * 7)
        }
      }
    }
    for (let i = 0; i < 17; i++) {
      const z = -6.64 + i * .82
      b.push(box([0, h - .065, z], [4.58, .13, i % 3 ? .13 : .22], 0x8b9391))
    }
    for (const z of [-6.04, -3.68, -1.27, 1.16, 3.60, 5.99]) {
      b.push(box([-.23, h - .144, z], [1.15, .072, .54], 0xaa895e), box([-.23, h - .186, z], [1.069, .018, .467], 0xfff0d0, 0, true))
    }
    for (const x of [-1.59, 1.14]) a.part('cylinder', [x, h - .12, 0], [.073, 13.68, .073], 0x899697, 0, Math.PI / 2)
    b.push(box([.98, h - .136, 1.68], [.44, .036, .44], 0xb9c2bf))
    for (let n = 0; n < 9; n++) b.push(box([.98, h - .156, 1.51 + n * .041], [.389, .018, .02], 0x4f5859))
    glazing(b, a, 0, 6.878, 4.5, [.025, 2.23, 3.17], 4, Math.PI, steel)
    glazing(b, a, 0, -10.71, 4.6, [.025, 2.23, 3.17], 4, 0, steel)
    for (let i = 0; i < 4; i++) tree(a, -4 + i * 2.6, -.52, -12.65 - i % 2 * 2, 4.5, false, i * 5)
    a.label([-2.106, 1.57, -3.51], .74, .62, Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#eaece4'; ctx.fillRect(0, 0, sw, sh); ctx.fillStyle = '#dd7330'; ctx.fillRect(0, 0, sw, 32)
      words(ctx, 'KHU TRƯNG BÀY', 35, 126, 54, '#274d53', 800, sw - 70); words(ctx, 'LINH VẬT', 35, 215, 68, '#283a35', 800, sw - 70)
    })
    exteriorSky(art)
    const paintTiles = tiles('#938476', 7, 22)
    a.floor(w, d, (ctx, sw, sh) => {
      paintTiles(ctx, sw, sh)
      for (const x of [.22, .64]) for (let i = 0; i < 9; i++) {
        const u = sw * (x + .03 * (i % 2)), v = sh * (.08 + i * .107), r = sw * .056
        const glow = ctx.createRadialGradient(u, v, 0, u, v, r)
        glow.addColorStop(0, '#ffe9ce80'); glow.addColorStop(1, '#ffe9ce00')
        ctx.fillStyle = glow; ctx.fillRect(u - r, v - r, r * 2, r * 2)
      }
    })
    const room = buildRoom(layout, { floor: 0x88796b, walls: 0x929c9a, ceiling: 0x999b96, lights: [], boxes: b, openings: [
      { wall: 'south', from: -2.24, to: 2.24, bottom: 0, top: h }, { wall: 'north', from: -2.24, to: 2.24, bottom: 0, top: h },
    ] })
    pointLight(T, art, .69, 2.73, -2.52, 10); pointLight(T, art, -.9, 2.74, -.22, 8); room.root.add(art)
    return a.complete(room)
  },
})
