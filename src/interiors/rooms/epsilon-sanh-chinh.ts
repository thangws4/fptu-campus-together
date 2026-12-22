import { defineRoom, type RoomLayout } from '../types.ts'
import { seeded } from '../kit.ts'
import type { RoomBox } from '../builder.ts'

const w = 24, d = 13.4, h = 3.79
const west = -9.38, counter = [7.52, 5.55] as const, bench = [9.77, 5.91] as const
const posters = [
  { x: 9.16, z: -3.75, width: 5.06, height: 3.34 },
  { x: 4.72, z: -3.30, width: 3.90, height: 3.04 },
] as const
const westPiers = [-5.48, -.65] as const
const layout = {
  id: 'epsilon-sanh-chinh', name: 'Sảnh chính Epsilon', building: 'epsilon', floor: 1,
  size: [w, d, h], walkable: [[west, -6.7, 11.98, 6.10]],
  colliders: [
    { footprint: [counter[0] - .88, counter[1] - .42, counter[0] + .88, counter[1] + .42], bottom: 0, top: 1.08 },
    { footprint: [bench[0] - .54, bench[1] - .17, bench[0] + .54, bench[1] + .17], bottom: 0, top: .46 },
    { footprint: [5.84, 6.11, 11.99, 6.71], bottom: 0, top: h },
    { footprint: [11.49, -6.7, 12.12, -2.08], bottom: 0, top: h },
    { footprint: [11.49, 2.91, 12.12, 6.11], bottom: 0, top: h },
    { footprint: [10.72, -6.7, 11.5, -3.78], bottom: 0, top: h },
    { footprint: [11.8, 1.36, 12.08, 3.45], bottom: 0, top: h },
    { footprint: [10.98, 3.56, 11.53, 5.22], bottom: 0, top: h },
    { footprint: [10.30, 5.50, 11.02, 6.02], bottom: 0, top: 2.02 },
    ...posters.map(({ x, z, width, height }) => ({ footprint: [x - width / 2, z - .13, x + width / 2, z + .10] as const, bottom: 0, top: height })),
    ...westPiers.map(x => ({ footprint: [x - .24, -6.7, x + .24, -5.82] as const, bottom: 0, top: h })),
  ],
  spawn: { at: [10.72, -.27], yaw: -Math.PI / 2 }, exit: { at: [11.59, -.27], range: 1.39 },
  seats: [{ id: 'bang-sanh-epsilon', name: 'Ghế băng gần quầy', motion: 'sit', at: [bench[0], .44, bench[1]], stand: [bench[0], 5.27], yaw: Math.PI, range: .72 }],
  infoSpots: [
    { id: 'eps-lobby-auto', name: 'Công nghệ ô tô số', group: 'Sảnh Epsilon', icon: 'ε', at: [8.06, -2.63], range: 1.90, description: 'Pa-nô Open Day cam–trắng giới thiệu ngành Công nghệ ô tô số, đặt bên vách kính chính.' },
    { id: 'eps-lobby-entrance', name: 'Lối kính ra khuôn viên', group: 'Sảnh Epsilon', icon: '↗', at: [9.57, -.37], range: 1.55, description: 'Cửa kính hai cánh mở ra thảm đỏ, sân và điểm đón xe điện. Bên trong là trần để lộ ống kỹ thuật với các thanh treo màu cam, trắng và ghi.' },
    { id: 'eps-lobby-desk', name: 'Quầy trong sảnh', group: 'Sảnh Epsilon', icon: '▤', at: [counter[0], counter[1] - 1.14], range: 1.50, description: 'Quầy vàng và ghế băng gỗ đặt gần cửa, cạnh tấm biển giới thiệu dựng rời.' },
  ],
} satisfies RoomLayout

export const epsilonLobby = defineRoom({
  ...layout,
  async build() {
    // The Node server imports the layout without loading the browser-only builder.
    const T = await import('three')
    const { buildRoom, canvasTexture, exteriorSky } = await import('../builder.ts')
    const { art, box, lettering, point, sign, solids, surface, tiles, wallPane } = await import('./epsilon-gamma-shared.ts')
    const boxes: RoomBox[] = [], outside: RoomBox[] = [], rng = seeded(458)
    const wall = 0xbabdb8, metal = 0x777c7b, base = 0x494038
    const glass: { at: readonly [number, number, number]; w: number; h: number; yaw: number; opacity: number }[] = []
    function glazing(x: number, z: number, yaw: number, width: number, panes: number, opened = -1) {
      const at = (u: number, y: number, v = 0) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), y, z - u * Math.sin(yaw) + v * Math.cos(yaw)] as const
      const part = (u: number, y: number, v: number, a: number, b: number, c: number, color = metal) => box(boxes, ...at(u, y, v), a, b, c, color, yaw)
      const step = width / panes
      for (let i = 0; i <= panes; i++) part(i * step - width / 2, 1.66, 0, .083, 3.32, .091)
      part(0, 3.32, 0, width, .08, .14)
      part(0, 2.86, 0, width, .18, .15)
      glass.push({ at: at(0, 3.09), w: width, h: .37, yaw, opacity: .14 })
      for (let i = 0; i < panes; i++) {
        if (i === opened) continue
        const u = step * (i + .5) - width / 2
        part(u, .042, 0, step, .084, .098)
        part(u, 1.36, .025, step - .08, .55, .013, 0xb8c7c3)
        for (const y of [1.02, 1.72]) part(u, y, .027, step - .08, .032, .014, 0xc0ccc8)
        glass.push({ at: at(u, 1.44), w: step - .07, h: 2.79, yaw, opacity: .13 })
      }
    }
    // Main entrance: a wide open middle bay flanked by folded, banded glazing.
    glazing(11.94, -.40, -Math.PI / 2, 3.66, 1, 0)
    glazing(11.94, 2.32, -Math.PI / 2, 1.79, 1)
    glazing(11.32, 3.98, -2.44, 1.92, 1)
    glazing(11.23, -3.00, -.91, 1.98, 1)
    box(boxes, 11.3, 3.52, .28, 1.78, .42, 9.76, 0xbfc1ba)
    box(boxes, 11.02, 1.68, 5.58, .65, 3.35, 1.22, wall)
    box(boxes, 11.01, 1.68, -4.94, .68, 3.36, 2.39, wall)
    box(boxes, 11.95, 1.67, 5.13, .2, 3.34, 3.12, wall)
    box(boxes, 11.95, 1.67, -5.06, .2, 3.34, 3.27, wall)
    box(boxes, 11.90, 2.76, -.40, .14, .15, .24, 0x343a3c)
    for (const x of [10.87, 13.55]) box(boxes, x, .016, -.32, x < 12 ? 1.68 : 1.71, .032, 2.12, 0x9e3f31)

    glazing(west, 1.26, Math.PI / 2, 7.83, 5, 2)
    for (const z of [-4.58, 6.16]) {
      box(boxes, west, 1.64, z, .20, 3.28, 1.30, metal)
      for (let i = 0; i < 29; i++) box(boxes, west + .106, .10 + i * .107, z, .026, .033, 1.25, 0xb0b4af)
    }
    box(boxes, west, 1.66, -5.99, .33, 3.32, 1.53, wall)
    box(boxes, west, 3.57, .57, .46, .43, 12.22, wall)
    box(boxes, 2, h / 2, 6.56, 7.67, h, .26, wall)
    box(boxes, 8.97, h / 2, 6.35, 6.05, h, .47, wall)
    box(boxes, 8.97, .041, 6.097, 6.05, .081, .045, base)
    box(boxes, -.96, .041, -6.675, 16.69, .081, .04, base)
    for (const x of westPiers) box(boxes, x, h / 2, -6.23, .48, h, .93, wall)
    for (const [x, z, yaw] of [[4.73, 6.42, Math.PI], [-5.99, -6.585, 0], [-3.79, 6.40, Math.PI]] as const) {
      box(boxes, x, 1.03, z, .94, 2.06, .112, 0x8a908e, yaw)
      box(boxes, x + .34, .98, z - .076, .13, .036, .035, 0x5c6767, yaw)
    }
    // Exposed conduit and suspended staggered blades, not a closed soffit.
    for (const z of [-5.04, 3.05, 5.23]) box(boxes, 1.27, h - .064, z, 21.24, .048, .055, 0x767777)
    for (const z of [-3.26, -.37, 2, 4.5]) box(boxes, .98, h - .106, z, 20.07, .025, .068, 0x9b9e95)
    for (const x of [-8.4, -5.1, -.6, 3.7, 7.9, 10.2]) box(boxes, x, h - .075, -.15, .032, .043, 12.22, 0x989b94)
    for (let i = 0; i < 30; i++) {
      const z = -6.28 + i * .435
      for (let j = 0; j < 7; j++) {
        const x = -8.70 + j * 3.12 + (rng() - .5) * 1.52, len = 1.94 + rng() * 1.28
        const y = h - .20 - .09 * (i % 3)
        const pick = rng(), color = pick < .27 ? 0xcf4c09 : pick < .54 ? 0xd5d6cd : 0x787d7b
        box(boxes, x, y, z, len, .079, .075, color)
        for (const k of [-.35, .35]) box(boxes, x + len * k, (h + y) / 2, z, .014, h - y, .015, 0x585d5d)
      }
    }
    for (const z of [-5.4, -2.73, .6, 3.75, 5.48]) for (let i = 0; i < 8; i++) {
      const x = -8.37 + i * 2.75 + (rng() - .5) * .55
      box(boxes, x, 3.42, z, .19, .19, .16, 0x4d5356)
      box(boxes, x, 3.32, z, .135, .016, .112, 0xe6eeef, 0, true)
    }
    box(boxes, counter[0], .54, counter[1], 1.75, 1.08, .79, 0xb57d19)
    box(boxes, counter[0], 1.08, counter[1], 1.81, .04, .82, 0xc4933c)
    for (let i = 0; i < 11; i++) box(boxes, counter[0], .079 + i * .091, counter[1] - .399, 1.74, .006, .006, i % 3 === 0 ? 0x9c681c : 0xb58531)
    box(boxes, counter[0] + .49, 1.15, counter[1] + .13, .18, .12, .16, 0x776a52)
    box(boxes, counter[0] + .15, 1.11, counter[1] + .10, .26, .033, .10, 0xe3dfd2)
    box(boxes, bench[0], .406, bench[1], 1.08, .069, .34, 0xb78851)
    for (const dx of [-.44, .44]) for (const dz of [-.127, .127]) box(boxes, bench[0] + dx, .20, bench[1] + dz, .046, .4, .044, 0xb08755)
    for (const x of [10.33, 10.97]) {
      box(boxes, x, .025, 5.68, .065, .05, .42, 0x686f6d)
      box(boxes, x, .50, 5.88, .039, 1.0, .056, 0x7b8483, .05)
    }
    for (const [x, z] of [[10.91, 5.28], [11.14, 5.23], [4.16, 6.37], [-7.3, -6.52]]) {
      box(boxes, x, .30, z, .16, .53, .18, 0xa52f25)
      box(boxes, x, .597, z, .09, .066, .066, 0x475256)
    }
    for (const {x, z, width, height} of posters) {
      box(boxes, x, height / 2, z, width, height, .14, 0xd98443)
      for (const dx of [-.43, .43]) box(boxes, x + width * dx, .021, z + .015, .29, .042, .36, 0x71716e)
    }
    // Covered threshold, forecourt, lake edge and the stationary campus shuttle.
    box(outside, 13.68, 3.29, 0, 3.41, .26, 13.4, 0xc2c1ba)
    box(outside, 15.90, -.12, 0, 8.05, .22, 17.4, 0x999189)
    box(outside, 22.8, -.17, 0, 6.0, .22, 29.7, 0x8d8583)
    box(outside, 27.6, -.22, 0, 3.6, .20, 38, 0x748d60)
    box(outside, 36, -.27, 0, 13.1, .22, 67, 0x727e70)
    box(outside, 26.68, .02, 0, .23, .18, 37, 0xb3b5aa)
    box(outside, -10.98, -.10, .01, 3.15, .18, 13.0, 0xa1a39b)
    for (const z of [-4.4, 6.4]) {
      box(outside, -11.8, .44, z, .65, .88, 1.15, 0x637258)
      box(outside, -11.99, .85, z, .76, .28, 1.33, 0x4f6d41)
    }
    box(outside, -14.14, -.16, 1.16, 4.29, .24, 20.14, 0x718365)
    box(outside, -16.40, 2.08, .2, .33, 4.16, 19.2, 0xbdc6c5)
    for (let j = -4; j <= 4; j++) {
      box(outside, -16.22, 2.49, j * 1.89, .065, 1.50, 1.62, 0x7f9a9e)
      box(outside, -16.178, 2.49, j * 1.89, .022, 1.51, .035, 0xb9c8c6)
      box(outside, -16.198, 2.27, j * 1.89, .035, .038, 1.62, 0xbbc9c7)
    }
    const cartX = 17.97, cartZ = 2.95, turn = .66
    const cart = (dx: number, y: number, dz: number, a: number, b: number, c: number, color: number) =>
      box(outside, cartX + Math.cos(turn) * dx + Math.sin(turn) * dz, y, cartZ - Math.sin(turn) * dx + Math.cos(turn) * dz, a, b, c, color, turn)
    cart(0, .45, 0, 3.68, .43, 1.46, 0xe37c21)
    cart(-1.64, .67, 0, .51, .38, 1.44, 0xe88b31)
    cart(-1.9, .321, 0, .11, .13, 1.37, 0x606165)
    cart(.11, 1.86, 0, 3.47, .089, 1.53, 0xdddfd5)
    for (const dx of [-1.56, -.46, .57, 1.68]) for (const dz of [-.69, .69]) cart(dx, 1.28, dz, .049, 1.12, .053, 0x545f60)
    for (const dx of [-.59, .48, 1.54]) cart(dx, .99, 0, .16, .32, 1.32, 0x373b3a)
    for (const dz of [-.48, .48]) cart(-1.90, .69, dz, .028, .105, .21, 0xd6dee0)
    for (const x of [12.5, 14.6]) for (const z of [-2.75, 2.75]) box(outside, x, 3.153, z, .23, .012, .23, 0xdfe1d9)
    for (let i = -12; i <= 12; i++) box(outside, 26.65, .43, i * 1.28, .038, .70, .039, 0x8a9890)
    for (const y of [.34, .77]) box(outside, 26.65, y, 0, .036, .038, 31.2, 0xa7b0a6)
    box(outside, 29.18, 2.68, -.63, .075, 5.33, .076, 0xc9ccc3)
    const room = buildRoom(layout, { walls: wall, ceiling: 0x8a8981, floor: 0x595c5c, lights: [], boxes, exterior: outside, openings: [
      { wall: 'east', from: -3.98, to: 5.09, bottom: 0, top: 3.54 },
      { wall: 'west', from: -6.55, to: 6.55, bottom: 0, top: 3.42 },
    ] })
    exteriorSky(room.root)
    const floor = canvasTexture(1024, 576, (c, W, H) => {
      const rng = seeded(72), columns = 28, rows = 14
      const palette = ['#454b4d', '#4e5252', '#5d5c58', '#717773', '#7e857f', '#9d9e99']
      for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
        const x = i * W / columns, y = j * H / rows
        const nearEntry = i >= 19 && j < 11, p = rng()
        const index = nearEntry ? Math.floor(p * 2.45) : p < .55 ? 3 + Math.floor(rng() * 2) : p < .77 ? 5 : Math.floor(rng() * 3)
        c.fillStyle = palette[index]; c.fillRect(x, y, W / columns + 1, H / rows + 1)
      }
      for (let i = 0; i < 34000; i++) {
        c.fillStyle = i % 2 ? '#ffffff32' : '#191d1d52'
        c.fillRect(rng() * W, rng() * H, .65 + rng(), .6)
      }
      for (const [x, y, u, v] of [[.945,.27,.066,.22], [.962,.57,.061,.18], [.15,.53,.062,.21], [.105,.82,.047,.12]]) {
        c.save(); c.translate(x * W, y * H); c.scale(u * W, v * H)
        const reflection = c.createRadialGradient(0, 0, .06, 0, 0, 1)
        reflection.addColorStop(0, '#d4e4e074'); reflection.addColorStop(.53, '#a3c0cc35'); reflection.addColorStop(1, '#bbc6c400')
        c.fillStyle = reflection; c.fillRect(-1, -1, 2, 2); c.restore()
      }
      const shine = c.createLinearGradient(.74 * W, 0, W, 0)
      shine.addColorStop(0, '#b3c6d100'); shine.addColorStop(1, '#c3dce441')
      c.fillStyle = shine; c.fillRect(.74 * W, 0, .26 * W, H)
      c.lineWidth = .56; c.strokeStyle = '#c9cdbe88'; c.beginPath()
      for (let i = 1; i < columns; i++) { c.moveTo(i * W / columns, 0); c.lineTo(i * W / columns, H) }
      for (let j = 1; j < rows; j++) { c.moveTo(0, j * H / rows); c.lineTo(W, j * H / rows) }
      c.stroke()
    })
    surface(room.root, [0, .002, 0], w, d, floor)
    surface(room.root, [15.92, -.007, 0], 7.75, 17.45, tiles(4, 8, [0x909798, 0x98a0a2, 0x929b9e]))
    surface(room.root, [22.77, -.054, 0], 5.97, 29.68, tiles(16, 75, [0x8c8584, 0x988b87, 0x938d8b]))
    for (const x of [10.87, 13.55]) surface(room.root, [x, .034, -.32], x < 12 ? 1.68 : 1.71, 2.12, tiles(1, 1, [0xc34d3d, 0xc54b39], 'foam'))
    for (const pane of glass) wallPane(room.root, pane.at, pane.w, pane.h, pane.yaw, pane.opacity)
    wallPane(room.root, [cartX - 1.61 * Math.cos(turn), 1.35, cartZ + 1.61 * Math.sin(turn)], 1.36, .92, turn - Math.PI / 2, .34)
    const wheels = [-1.14, 1.18].flatMap(x => [-.71, .71].flatMap(z => {
      const at = [cartX + Math.cos(turn) * x + Math.sin(turn) * z, .30, cartZ - Math.sin(turn) * x + Math.cos(turn) * z] as const
      return [
        { at, size: [.54, .17, .54] as const, rotate: [Math.PI / 2, 0, 0] as const, color: 0x323737 },
        { at: [at[0], at[1], at[2] + Math.sign(z) * .084] as const, size: [.27, .016, .27] as const, rotate: [Math.PI / 2, 0, 0] as const, color: 0xa9aeb0 },
      ]
    }))
    solids(room.root, new T.CylinderGeometry(.5, .5, 1, 12), wheels)
    const palms = seeded(402)
    const trunks = [[23.85, -4.87, 3.08], [29.41, 6.43, 3.64], [31.62, 9.67, 3.82]] as const
    solids(room.root, new T.CylinderGeometry(.31, .5, 1, 8), trunks.map(([x, z, y]) => ({
      at: [x, y / 2, z] as const, size: [.25, y, .25] as const, color: 0x777356,
    })))
    solids(room.root, new T.SphereGeometry(1, 7, 4), trunks.flatMap(([x, z, y]) => Array.from({ length: 18 }, (_, i) => {
      const angle = i * Math.PI * 2 / 18, dist = .43 + palms() * .33
      return { at: [x + Math.sin(angle) * dist, y + (palms() - .42) * .46, z + Math.cos(angle) * dist] as const,
        size: [.103 + palms() * .12, .095, .52 + palms() * .54] as const, rotate: [.28 + palms() * .26, angle, 0] as const,
        color: [0x799250, 0x5d743f, 0x869c60][i % 3] }
    })))
    solids(room.root, new T.SphereGeometry(1, 6, 4), Array.from({ length: 14 }, (_, i) => ({
      at: [counter[0] + .49 + (rng() - .5) * .3, 1.25 + rng() * .20, counter[1] + .13 + (rng() - .5) * .23] as const,
      size: [.047, .025, .096] as const, rotate: [rng() * 2.4, rng() * 6, 0] as const, color: i % 2 ? 0x61713f : 0x416441,
    })))

    for (const [idx, {x, z, width, height}] of posters.entries()) art(room.root, [x, height / 2, z + .074], width, height, 0, (c, W, H) => {
      const grad = c.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, '#e67421'); grad.addColorStop(.24, '#d5b9ab'); grad.addColorStop(.53, '#e9e0d8'); grad.addColorStop(1, '#f47b28')
      c.fillStyle = grad; c.fillRect(0, 0, W, H)
      c.fillStyle = '#f38b47'; c.beginPath(); c.arc(.91 * W, H, H * .66, Math.PI, Math.PI * 2); c.fill()
      for (const [u, v, r] of [[.09, .70, .078], [.93, .02, .105], [.12, 1, .13]] as const) {
        c.fillStyle = '#d96d29'; c.beginPath(); c.arc(W * u, H * v, W * r, 0, 2 * Math.PI); c.fill()
      }
      lettering(c, 'FPT Education   |   FPTU OPEN DAY', .56 * W, .11 * H, .046 * H, '#f7e7dc', .73 * W)
      if (idx === 0) {
        c.fillStyle = '#54403a'; c.fillRect(W * .13, H * .23, W * .163, H * .062)
        lettering(c, 'NGÀNH', W * .211, H * .262, 29, '#eee2d7')
        lettering(c, 'CÔNG NGHỆ', W * .33, H * .37, 66, '#633b2e', W * .46)
        lettering(c, 'Ô TÔ SỐ', W * .268, H * .48, 62, '#633b2e', W * .37)
        c.strokeStyle = '#d98056'; c.lineWidth = 3
        c.beginPath(); c.moveTo(W * .28, H * .70); c.bezierCurveTo(W * .29, H * .59, W * .48, H * .58, W * .55, H * .66); c.lineTo(W * .55, H * .72); c.lineTo(W * .28, H * .75); c.closePath(); c.stroke()
        for (const dx of [.33, .49]) { c.beginPath(); c.ellipse(W * dx, H * .735, 19, 27, .14, 0, 6.29); c.stroke() }
        for (const radius of [.075, .10, .127]) { c.beginPath(); c.ellipse(W * .414, H * .83, W * radius, H * radius * .34, 0, 0, 6.29); c.stroke() }
        c.save(); c.translate(W * .81, H * .49); c.scale(W * .21, H * .48)
        const ellipse = (u: number, v: number, rx: number, ry: number, color: string, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(u, v, rx, ry, a, 0, 6.29); c.fill() }
        ellipse(.03, .13, .42, .77, '#633f36', -.10)
        ellipse(.02, .68, .63, .73, '#dd742d', -.03)
        ellipse(-.09, .13, .135, .24, '#edb592')
        ellipse(-.12, -.14, .26, .32, '#edb999', -.09)
        ellipse(-.24, -.32, .26, .105, '#684136', -.66)
        ellipse(.099, -.234, .104, .256, '#684136', -.3)
        for (const u of [-.20, -.013]) ellipse(u, -.17, .03, .019, '#5b4137')
        ellipse(-.11, -.014, .102, .024, '#a95945', -.08)
        for (const u of [-.44, .34]) ellipse(u, .51, .072, .44, '#554640', .2)
        c.rotate(.20); c.fillStyle = '#eadaca'; c.fillRect(-.40, .41, .64, .55)
        for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#a35e3b' : '#d9874e'; c.fillRect(-.34, .48 + j * .063, .37 + .08 * rng(), .029) }
        c.rotate(-.20); ellipse(-.04, .92, .37, .063, '#e6ac8b', .17); c.restore()
      } else {
        c.fillStyle = '#4c483e'; c.fillRect(.13 * W, .19 * H, .55 * W, .108 * H)
        lettering(c, 'Check-in ngay', .40 * W, .24 * H, 42, '#fff0e6', .50 * W)
        lettering(c, 'NHẬN QUÀ LIỀN TAY', .47 * W, .36 * H, 49, '#6d3427', .83 * W)
        for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) {
          c.fillStyle = (i + j) % 2 ? '#d95f25' : '#f6dbca'
          c.fillRect(W * (.14 + i * .061), H * (.64 - i * .013 + j * .086), W * .061, H * .087)
        }
        c.strokeStyle = '#d3783f'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, H * .82); c.quadraticCurveTo(W * .62, H * .46, W, H * .57); c.stroke()
      }
    }, [768, 480])
    art(room.root, [10.67, 1.02, 5.67], .73, 1.82, Math.PI, (c, W, H) => {
      c.fillStyle = '#e2e2d6'; c.fillRect(4, 4, W - 8, H - 8)
      c.fillStyle = '#3b4f63'; c.fillRect(8, 8, W - 16, H * .43)
      for (const x of [.32, .67]) {
        c.fillStyle = '#dab7a1'; c.beginPath(); c.ellipse(x * W, .19 * H, .10 * W, .071 * H, 0, 0, 6.29); c.fill()
        c.fillStyle = '#c6cac5'; c.fillRect((x - .115) * W, .255 * H, .23 * W, .17 * H)
      }
      lettering(c, 'TUYỂN SINH', W / 2, H * .49, 19, '#674133', W - 16)
      for (let i = 0; i < 5; i++) {
        c.fillStyle = i === 4 ? '#c3a035' : '#435a91'; c.fillRect(9, H * (.55 + i * .082), W - 18, H * .06)
        c.fillStyle = '#e8e3d1'; c.fillRect(20, H * (.569 + i * .082), W * .61, 2)
      }
    }, [128, 320], .11)
    sign(room.root, [10.43, 3.21, 5.35], .42, .17, -Math.PI / 2, 'LỐI RA', '#397248')
    sign(room.root, [west + .27, 3.48, 1.29], .50, .196, Math.PI / 2, 'LỐI RA', '#397248')
    sign(room.root, [8.95, 1.34, 6.101], .26, .30, Math.PI, 'PCCC', '#9a3329')
    const distantTrees = seeded(9371)
    art(room.root, [42.58, 2.68, 0], 54, 6.55, -Math.PI / 2, (c, W, H) => {
      c.fillStyle = '#777e6c'; c.fillRect(0, .72 * H, W, H * .28)
      c.fillStyle = '#adb8b6'; c.fillRect(W * .46, H * .25, W * .173, H * .44)
      for (let i = 0; i < 3; i++) { c.fillStyle = '#798789'; c.fillRect(W * .47, H * (.32 + i * .084), W * .15, H * .052) }
      for (let i = 0; i < 106; i++) {
        const x = distantTrees() * W, y = H * (.58 + .16 * distantTrees()), r = 3.7 + 10 * distantTrees()
        c.fillStyle = ['#526744', '#647754', '#758566', '#889477'][i % 4]
        c.beginPath(); c.ellipse(x, y, r, r * 2.2, -.19, 0, 6.29); c.fill()
      }
    }, [768, 200])
    point(room.root, [10.48, 2.69, -2.51], 14, 10, 0xe7f2ff)
    point(room.root, [-8.44, 2.67, 1.25], 22, 9, 0xe9f8ff)
    return room
  },
})
