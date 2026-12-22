import { centered, infoSpot, seeded } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import type { RoomBox } from '../builder.ts'
import { box, createArt, downlights, fpt, glazing, ink, offset, plant, pointLight, pulls, sit, tiles, white, words, type Art } from './alpha-public-shared.ts'

const w = 8.76, d = 17.4, h = 3.19
const positions = Array.from({ length: 10 }, (_, i) => -5.28 + i * 1.16)
const ends = [-1.24, 0, 1.24]
const seats = [
  ...[-1, 1].flatMap(sign => positions.map((z, i) => ({
    ...sit(`hop-${sign > 0 ? 'dong' : 'tay'}-${i + 1}`, 'Ghế họp lưng cam', sign * 2.32, z, -sign * Math.PI / 2, 0, .47),
    stand: [sign * 3.0, z] as const, pose: 'desk' as const,
  }))),
  ...ends.map((x, i) => ({ ...sit(`hop-dau-${i + 1}`, 'Ghế đầu bàn', x, -6.68, 0, 0, .47), stand: [x, -7.42] as const, pose: 'desk' as const })),
]
const layout = {
  id: 'alpha-phong-hop-lon', name: 'Phòng họp lớn', building: 'alpha', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]],
  colliders: [centered(-1.52, 0, .94, 12.14, .765), centered(1.52, 0, .94, 12.14, .765),
    centered(0, 5.68, 3.99, .86, .765), centered(0, -5.68, 3.99, .86, .765),
    ...[-1, 1].flatMap(sign => positions.map(z => centered(sign * 2.32, z, .60, .56, .92))),
    ...ends.map(x => centered(x, -6.68, .56, .59, .92)), centered(-4.08, 3.42, .58, 3.98, .91),
    centered(-4.11, -3.68, .5, 2.73, 2.4), centered(4.12, -4.60, .5, 3.0, 2.37)],
  spawn: { at: [2.31, 7.19], yaw: 3.17 }, exit: { at: [2.83, 7.99], range: 1.13 }, seats,
  infoSpots: [
    infoSpot({ id: 'meeting-ring', name: 'Bàn họp hình vòng', group: 'Phòng họp lớn', at: [.03, 6.75], icon: '▱', description: 'Các bàn trắng ghép thành vòng chữ nhật dài, để rỗng ở giữa. Hai dãy ghế lưng cam quay vào bàn, có lối đi bên ngoài cả hai dãy.', range: 1.33 }),
    infoSpot({ id: 'meeting-glass', name: 'Vách kính và dải đèn hắt', group: 'Phòng họp lớn', at: [3.77, .61], icon: '▤', description: 'Khung kính đen chia ô nhìn sang khu trong nhà. Trên trần là các dải sáng hắt màu vàng chạy quanh các đảo thạch cao bo góc.', range: .85 }),
    infoSpot({ id: 'meeting-display', name: 'Hốc trưng bày', group: 'Phòng họp lớn', at: [3.48, -5.75], icon: '✦', description: 'Các hốc viền xanh non và tủ thấp cam–trắng điểm xuyết hai bên, phía cuối phòng là mảng vách họa tiết đen trắng.', range: .89 }),
  ],
} satisfies RoomLayout

function chair(b: RoomBox[], a: Art, x: number, z: number, yaw: number) {
  const dark = 0x34383a, chrome = 0x9fa8a8
  const p = (dx: number, y: number, dz: number) => offset(x, y, z, dx, 0, dz, yaw)
  a.part('ball', p(0, .424, .018), [.506, .13, .52], dark, yaw)
  a.part('ball', p(0, .734, -.237), [.51, .47, .123], dark, yaw, -.13)
  a.part('ball', p(0, .743, -.201), [.457, .422, .098], 0xd56814, yaw, -.13)
  for (const dx of [-.211, .211]) {
    b.push(box(p(dx, .221, -.19), [.026, .405, .035], chrome, yaw), box(p(dx, .032, .015), [.032, .027, .45], chrome, yaw),
      box(p(dx, .25, .215), [.027, .40, .028], chrome, yaw), box(p(dx, .453, .022), [.032, .027, .42], chrome, yaw),
      box(p(dx * 1.16, .607, -.028), [.056, .059, .35], dark, yaw), box(p(dx * 1.13, .545, -.07), [.034, .115, .046], chrome, yaw))
  }
}

export const alphaPhongHopLon = defineRoom({
  ...layout,
  async build() {
    const [T, { buildRoom }] = await Promise.all([import('three'), import('../builder.ts')])
    const art = new T.Group(), a = await createArt(T, art), cabinet = 0xc95808, green = 0xa4ab3d, metal = 0x9ca5a6
    const b = [
      box([0, .716, -5.68], [3.99, .093, .86], white), box([0, .716, 5.68], [3.99, .093, .86], white),
      box([-4.08, .403, 3.42], [.58, .806, 3.98], cabinet), box([-4.08, .847, 3.42], [.633, .08, 4.05], white),
      box([-4.335, 1.85, 3.42], [.048, 1.73, 3.99], 0x3e4243),
      box([-4.322, 2.78, 3.42], [.140, .225, 4.48], green),
      box([4.25, 1.56, -4.60], [.185, 2.63, 3.34], green), box([4.125, 1.58, -4.60], [.14, 2.28, 2.92], 0xc7c8bc),
      box([-4.24, 1.52, -3.68], [.175, 2.56, 2.81], green), box([-4.14, 1.53, -3.68], [.14, 2.28, 2.47], 0xc9d0c8),
      box([3.5, 1.53, 8.653], [.27, 2.72, .17], green), box([1.73, 1.53, 8.653], [.19, 2.72, .1], green),
      box([0, 1.54, -8.66], [8.71, 3.08, .11], 0xb2b4b0),
      box([5.89, -.08, .42], [3.03, .14, 6.44], 0xa2a19b), box([7.36, 1.50, .42], [.10, 3.0, 6.53], 0x9da6a4),
      box([2.81, -.08, 10.12], [2.18, .14, 2.83], 0x8e9090), box([3.9, 1.53, 10.1], [.13, 3.07, 2.82], 0x999d98),
      box([1.72, 1.53, 10.1], [.13, 3.07, 2.82], 0xa4a7a3), box([2.81, 1.53, 11.47], [2.19, 3.07, .14], 0x969e98),
    ]
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const z = -5.055 + i * 2.022
        b.push(box([sign * 1.52, .718, z], [.94, .092, 2.004], white))
        for (const x of [1.18, 1.86]) for (const dz of [-.888, .888]) b.push(box([sign * x, .348, z + dz], [.039, .694, .044], metal))
      }
      for (const x of [-.78, .78]) for (const dz of [-.31, .31]) b.push(box([x, .355, sign * 5.68 + dz], [.046, .71, .045], metal))
      for (const z of positions) chair(b, a, sign * 2.32, z, -sign * Math.PI / 2)
    }
    for (const x of ends) chair(b, a, x, -6.68, 0)
    for (let i = 0; i < 6; i++) {
      const z = 1.76 + i * .662
      b.push(box([-3.773, .407, z], [.038, .75, .648], i % 2 ? 0xd2690c : cabinet), box([-3.748, .661, z - .255], [.018, .024, .045], 0xa48a69))
    }
    for (let i = 0; i < 88; i++) b.push(box([-4.304, 1.85, 1.438 + i * .0453], [.018, 1.72, .012], 0x525858))
    for (const y of [.49, .93, 1.44, 1.94, 2.54]) {
      b.push(box([4.062, y, -4.6], [.51, .066, 2.94], white), box([-4.073, y, -3.68], [.51, .066, 2.48], white))
    }
    for (const [i, z] of [-5.62, -4.93, -4.22, -3.52].entries()) for (let j = 0; j < 3; j++) {
      const y = .72 + j * .49
      b.push(box([4.035, y, z], [.44, .47, .039], white))
      if ((i + j) % 2 === 0) b.push(box([4.065, y - .055, z + .29], [.424, .35, .58], cabinet))
      else a.part('taper', [4.025, y - .10, z + .28], [.18, .24, .17], i % 2 ? 0xbe9246 : white)
    }
    plant(a, 5.83, 0, -.31, 1.72, 0xa09e8d, 43)
    glazing(b, a, 4.346, .42, 6.57, [.045, 2.22, 2.69, 3.13], 5, -Math.PI / 2, 0x373c3c)
    glazing(b, a, 2.81, 8.652, 2.17, [.038, 2.24, 3.12], 2, Math.PI, 0x484e50, true); pulls(b, 2.81, 8.601, Math.PI)
    for (let i = 0; i < 29; i++) b.push(box([4.374, 1.82, -2.8 + i * .224], [.021, 2.56, .012], 0x798783))
    for (let j = 0; j < 19; j++) b.push(box([4.38, .63 + j * .121, .42], [.021, .011, 6.51], 0x768480))
    downlights(b, a, h, [-3.69, 0, 3.69], [-7.19, -4.39, -1.86, .78, 3.46, 6.69])
    for (const side of [-1, 1]) {
      const y = h - .167
      a.ceilingLED([[side * 2.25, y, -7.14], [side * 2.55, y, -6.78], [side * 2.63, y, -5.43], [side * 2.63, y, 5.63], [side * 2.51, y, 6.86], [side * 1.9, y, 7.2]], .075)
    }
    b.push(box([0, h - .103, 1.55], [.79, .10, .80], 0xc5c6bd), box([0, h - .162, 1.55], [.65, .032, .66], 0x8c9088))
    for (let i = -5; i <= 5; i++) b.push(box([i * .048, h - .184, 1.55], [.012, .015, .57], 0xc4c8c0))
    for (const x of [-1.17, 0, 1.17]) {
      b.push(box([x, 1.53, 8.631], [.94, 2.31, .095], 0xb8b8ac), box([x, .32, 8.592], [.93, .28, .18], green))
    }

    a.label([0, h - .078, -.44], 4.38, 14.51, 0, (ctx, sw, sh) => {
      const cove = ctx.createLinearGradient(0, 0, sw, sh); cove.addColorStop(0, '#e4b967'); cove.addColorStop(.45, '#fff1c7'); cove.addColorStop(1, '#dab168')
      ctx.fillStyle = cove; ctx.beginPath(); ctx.roundRect(0, 0, sw, sh, [32, 32, 31, 31]); ctx.fill()
      ctx.fillStyle = '#a7a8a1'; ctx.beginPath(); ctx.roundRect(7, 4, sw - 14, sh - 8, 28); ctx.fill()
      for (const y of [34, 111, 192, 276, 362, 444]) {
        const halo = ctx.createRadialGradient(sw / 2, y, 0, sw / 2, y, 12); halo.addColorStop(0, '#fbf7e5'); halo.addColorStop(1, '#fbf7e500')
        ctx.fillStyle = halo; ctx.fillRect(sw / 2 - 12, y - 12, 24, 24)
      }
    }, Math.PI / 2)
    a.label([0, 1.55, -8.60], 8.53, 2.89, 0, (ctx, sw, sh) => {
      ctx.fillStyle = '#dadbd3'; ctx.fillRect(0, 0, sw, sh); const rand = seeded(41)
      for (let j = 0; j < 1620; j++) {
        const x = rand() * sw, y = rand() * sh; ctx.fillStyle = ['#47525a', '#8d9695', '#b1b5ad', '#b7c5c1'][j % 4]
        ctx.beginPath(); ctx.arc(x, y, 1.25 + rand() * 3.65, rand() * 3, 5.9); ctx.fill()
      }
    })
    a.label([-4.056, 2.05, -3.52], .75, .88, Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#eceee5'; ctx.fillRect(0, 0, sw, sh); fpt(ctx, 78, 74, 82)
      words(ctx, 'FPT UNIVERSITY', 31, 241, 38, '#525b49', 800, sw - 62)
    })
    a.part('cylinder', [4.274, 2.85, -4.59], [.29, .055, .29], ink, 0, 0, Math.PI / 2)
    a.label([4.24, 2.85, -4.59], .24, .24, -Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#f2eee6'; ctx.beginPath(); ctx.ellipse(sw / 2, sh / 2, sw * .49, sh * .49, 0, 0, 7); ctx.fill()
      words(ctx, '12', sw * .43, sh * .16, 47, '#3d494e'); words(ctx, '6', sw * .48, sh * .82, 47, '#3d494e')
      ctx.strokeStyle = '#3e4748'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sw * .5, sh * .26); ctx.lineTo(sw * .5, sh * .50); ctx.lineTo(sw * .65, sh * .55); ctx.stroke()
    })
    a.floor(w, d, tiles('#66696c', 15, 29, true))
    const room = buildRoom(layout, { floor: 0x66696c, walls: 0xd9d8d2, ceiling: 0xa7a9a4, boxes: b, lights: [], openings: [
      { wall: 'east', from: -2.865, to: 3.705, bottom: 0, top: 3.13 }, { wall: 'south', from: 1.725, to: 3.895, bottom: 0, top: 3.12 },
    ] })
    pointLight(T, art, 0, 2.87, -3.2, 12); pointLight(T, art, .2, 2.89, 4.3, 11); room.root.add(art)
    return a.complete(room)
  },
})
