import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { charcoal, decorate, halfTurn, ivory, quarterTurn, seat, type Decor, type XYZ } from './service-shared.ts'

const layout = {
  id: 'dich-vu-phong-thien', name: 'Phòng thiền', building: 'service', floor: 1, linkOnly: true,
  size: [16.6, 9.65, 3.14], walkable: [[-8.3, -4.825, 8.3, 4.825]],
  colliders: [
    centered(1.84, -3.16, 3.52, 1.24, .32), centered(5.9, -3.87, 2.4, .85, 2.37),
    centered(7.98, .24, .53, 5.8, 2.58), centered(4.49, 4.38, 2.98, .49, .49),
    centered(-7.97, -2.46, .62, 2.12, .72), centered(-7.97, 2.72, .62, 2.29, .72),
    centered(-6.88, 4.48, 1.65, .56, .72), centered(-4.12, 4.48, 1.91, .56, .72),
  ],
  spawn: { at: [-5.52, 3.38], yaw: 2.67 }, exit: { at: [-5.52, 4.46], range: .94 },
  seats: [
    ...[-.94, 0, .94].map((dx, i) => seat(`wood-bench-${i + 1}`, 'Băng gỗ thấp', [4.49 + dx, .476, 4.38], halfTurn, [4.49 + dx, 3.68], 'sit', .72)),
  ],
  infoSpots: [
    infoSpot({ id: 'shoji', name: 'Vách ô gỗ và bình phong', group: 'Khu dịch vụ', at: [5.78, -2.6], icon: '▧', description: 'Trong tour, vách mờ dạng ô gỗ chạy dọc tường và gấp ba cánh thành bình phong cạnh phản gỗ mặt sẫm.', range: 2 }),
    infoSpot({ id: 'quiet-space', name: 'Khoảng trống để thiền', group: 'Khu dịch vụ', at: [0, 2.72], icon: '◉', description: 'Giữa phòng để trống. Băng ghế gỗ kê sát tường, không chắn lối đi.', range: 2 }),
  ],
} satisfies RoomLayout

function shoji(m: Decor, x: number, z: number, w: number, low: number, high: number, columns: number, rows: number, yaw = 0, frame = 0xa98251, reed = false) {
  const c = Math.cos(yaw), s = Math.sin(yaw), h = high - low
  const at = (u: number, y: number, front = 0): XYZ => [x + c * u + s * front, y, z - s * u + c * front]
  m.box(at(0, low + h / 2), [w, h, .046], 0xc5ccca, yaw)
  for (let i = 0; i <= columns; i++) m.box(at(w * (i / columns - .5), low + h / 2, .032), [i === 0 || i === columns ? .064 : .029, h + .025, .05], frame, yaw)
  for (let i = 0; i <= rows; i++) m.box(at(0, low + i * h / rows, .034), [w, i === 0 || i === rows ? .061 : .028, .05], frame, yaw)
  if (reed) m.sign(at(-w * .33, high - h * .12, .061), w * .24, h * .23, (ctx, a, b) => {
    ctx.strokeStyle = '#696e5466'; ctx.lineWidth = 3
    for (let i = 0; i < 9; i++) {
      ctx.beginPath(); ctx.moveTo(a * .18 + i * a * .077, b); ctx.quadraticCurveTo(a * .53, .58 * b, a * (.23 + i * .071), .11 * b); ctx.stroke()
      for (let j = 0; j < 3; j++) {
        const x = a * (.25 + i * .062), y = b * (.27 + j * .23)
        ctx.fillStyle = '#747d614c'; ctx.beginPath(); ctx.ellipse(x, y, a * .017, b * .084, (i + j) % 2 ? -.61 : .61, 0, 6.283); ctx.fill()
      }
    }
  }, yaw, false)
}

export const phongThien = defineRoom({
  ...layout,
  build() {
    return decorate(layout, {
      walls: 0xc9cecd, ceiling: 0xb8b9b4,
      openings: [
        { wall: 'west', from: -4.29, to: -1.26, bottom: .9, top: 2.59 },
        { wall: 'west', from: .12, to: 3.96, bottom: .88, top: 2.6 },
        { wall: 'south', from: -6.27, to: -4.77, bottom: 0, top: 2.58 },
      ],
    }, m => {
      const lightOak = 0xc1a165, walnut = 0x73543a
      m.surface([0, .003, 0], 16.6, 9.65, 'plank', '#897b76', 1.9, .57)
      m.outdoorEdge('west', -8.34, -.1, 10, 3.8)
      m.outdoorEdge('south', 4.87, -5.1, 5.1, 3.5)
      m.layoutWindow(-5.52, 4.812, 1.5, .045, 2.58, halfTurn, 2, charcoal, true)
      m.label([-5.52, 2.743, 4.618], .64, .213, 'LỐI RA', 'EXIT', '#2e6d51', '#fff8e3', halfTurn)
      for (const [z, w] of [[-2.775, 3.03], [2.04, 3.84]]) {
        m.layoutWindow(-8.284, z, w, .9, 2.59, quarterTurn, 3, charcoal)
        for (let j = 0; j < 27; j++) m.box([-8.219, .971 + j * .057, z], [.066, .038, w - .06], j % 3 ? lightOak : 0xab874f)
        for (const oz of [-w * .34, w * .34]) m.box([-8.176, 1.75, z + oz], [.029, 1.61, .012], 0x826744)
      }
      m.box([-7.97, .36, -2.46], [.61, .72, 2.12], lightOak)
      m.box([-7.97, .36, 2.72], [.61, .72, 2.29], lightOak)
      for (const [x, w] of [[-6.88, 1.65], [-4.12, 1.91]]) {
        m.box([x, .355, 4.48], [w, .71, .56], lightOak)
        m.box([x, 1.395, 4.713], [w, 1.4, .19], lightOak)
        for (const y of [.81, 1.22, 1.68, 2.08]) m.box([x, y, 4.522], [w, .047, .31], walnut)
        for (const dx of [-w / 2 + .03, w / 2 - .03]) m.box([x + dx, 1.442, 4.574], [.056, 1.33, .29], lightOak)
      }

      m.box([0, 2.996, -4.553], [16.6, .244, .544], 0xd4d7d3)
      m.box([0, 2.996, 4.553], [16.6, .244, .544], 0xd4d7d3)
      for (const x of [-8.045, 8.045]) m.box([x, 2.996, 0], [.51, .244, 8.54], 0xd4d7d3)
      for (const z of [-4.267, 4.267]) m.glow([0, 3.085, z], [15.84, .032, .038], 0xf0f8f7)
      for (const x of [-7.761, 7.761]) m.glow([x, 3.085, 0], [.039, .031, 8.5], 0xf0f8f7)
      m.box([-2.43, 2.99, .42], [7.48, .169, 2.71], 0xd6d6cd)
      for (const x of [-6.195, 1.335]) m.glow([x, 3.091, .42], [.035, .022, 2.74], 0xeef7fc)
      for (const z of [-.953, 1.793]) m.glow([-2.43, 3.091, z], [7.48, .022, .035], 0xeef7fc)
      for (const z of [-4.55, -2.78, 2.79, 4.55]) for (const x of [-6.82, -4.52, -2.21, 0, 2.22, 4.52, 6.82]) m.downlight(x, Math.abs(z) > 4 ? 2.855 : 3.115, z)
      m.cassette(-5.84, 2.895, .51); m.cassette(4.33, 3.079, .5)
      m.point([4.78, 2.79, -2.47], 14, 0xf0f7ff, 8)
      m.point([-4.48, 2.77, 1.94], 10, 0xf0f7ff, 8)
      for (const x of [-2.73, 2.4, 6.2, 7.9]) {
        m.box([x, 1.47, 4.796], [.092, 2.94, .055], 0xb3bbbb)
        m.glow([x - .058, 1.45, 4.765], [.016, 2.81, .022], 0xeaf6ff)
      }

      shoji(m, -3.94, -4.736, 7.28, .53, 2.79, 19, 6, 0, 0xaa8757, true)
      shoji(m, 2.57, -4.734, 4.02, .53, 2.79, 11, 6)
      shoji(m, 6.78, -4.732, 2.3, .49, 2.79, 6, 6)
      m.boxWood([-1.59, .258, -4.737], [12.39, .514, .123], lightOak, '#bc9c68')
      m.boxWood([6.78, .238, -4.737], [2.3, .475, .123], lightOak, '#bc9c68')
      for (const [x, z, turn] of [[5.17, -3.96, -.43], [5.89, -3.93, .45], [6.6, -3.96, -.43]]) {
        shoji(m, x, z, .79, .29, 2.29, 1, 1, turn, 0x674b35, true)
        for (const dx of [-.37, .37]) m.box([x + Math.cos(turn) * dx, .148, z - Math.sin(turn) * dx], [.059, .297, .073], walnut, turn)
      }
      m.box([1.84, .253, -3.16], [3.52, .134, 1.24], walnut)
      m.surface([1.84, .324, -3.16], 3.48, 1.19, 'plank', '#514c45', 1.76, .9)
      for (const x of [.2, 3.48]) for (const z of [-3.63, -2.69]) m.box([x, .114, z], [.11, .227, .12], 0x654631)
      m.box([7.986, 1.45, .24], [.34, 2.9, 5.79], 0x8f6944)
      shoji(m, 7.773, 1.53, 2.81, .47, 2.48, 7, 6, -quarterTurn, 0x886244)
      shoji(m, 7.773, .24, 5.72, 2.48, 2.88, 24, 3, -quarterTurn, 0xb18b57)
      for (const y of [.39, .81, 1.26, 1.71, 2.12]) m.box([7.766, y, -1.23], [.33, .045, 2.58], walnut)
      for (const z of [-2.41, -1.23, -.02]) m.box([7.698, 1.26, z], [.26, 1.72, .076], walnut)
      m.box([4.49, .418, 4.38], [2.98, .115, .49], 0x816544)
      for (const x of [3.16, 5.82]) m.box([x, .19, 4.38], [.138, .38, .38], 0x67563f)
      m.label([-.9, 1.42, 4.781], .73, .27, 'PHÒNG THIỀN', '', '#a1835c', '#f6ecd4', halfTurn)
      m.box([7.06, 1.43, 4.778], [.205, .095, .063], ivory)
    })
  },
})
