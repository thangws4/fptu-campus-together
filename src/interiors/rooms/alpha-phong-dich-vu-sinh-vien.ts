import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { box, campusIllustration, createArt, downlights, fpt, glazing, ink, officeChair, plant, pointLight, pulls, sit, tiles, white, words } from './alpha-public-shared.ts'

const w = 15.4, d = 10.4, h = 3.28
const desks = [-4.79, -2.83, -.87, 1.09, 3.05]
const stools = desks.map((x, i) => ({ x: x + .45, z: i > 2 ? -.6 : -.82 }))
const waiting = { x: 4.81, z: -.64 }
const planterSteps = [1.48, 1.15, .79].map((height, i) => ({ x: 7.23, z: -3.77 + i * .87, height }))
const seats = [
  { ...sit('don-cho', 'Đôn chờ cạnh quầy', waiting.x, waiting.z, Math.PI, .79, .45), stand: [waiting.x, waiting.z + .8] as const },
  ...stools.map(({ x, z }, i) => {
    const s = sit(`don-quay-${i + 1}`, `Đôn chờ quầy ${i + 2}`, x, z, Math.PI, 0, .45)
    return { ...s, stand: [x, z + .73] as const }
  }),
  ...[-2.96, -1.98, -.98].map((z, i) => sit(`bang-trai-${i + 1}`, 'Băng ghế chờ trắng', -6.77, z, Math.PI / 2, .83, .43)),
  ...[1.35, 2.34, 3.35].map((z, i) => sit(`bang-phai-${i + 1}`, 'Băng ghế chờ trắng', 6.77, z, -Math.PI / 2, .83, .43)),
  ...[2.47, 3.51, 4.55].map((x, i) => sit(`bang-sau-${i + 1}`, 'Băng ghế bên kính mờ', x, 4.55, Math.PI, .83, .43)),
]
const layout = {
  id: 'alpha-phong-dich-vu-sinh-vien', name: 'Phòng dịch vụ sinh viên', building: 'alpha', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]],
  colliders: [centered(-.55, -2.45, 9.85, 1.2, 1.25), ...desks.map(x => centered(x + .1, -3.48, .63, .66, 1.1)),
    centered(waiting.x, waiting.z, .66, .64, .46), ...planterSteps.map(({ x, z, height }) => centered(x, z, .8, .84, height)),
    ...stools.map(({ x, z }) => centered(x, z, .67, .58, .46)), centered(-6.77, -1.96, .83, 3.49, .44),
    centered(6.77, 2.32, .84, 4.51, .44), centered(3.57, 4.55, 4.39, .81, .44), centered(5.94, 4.28, 1.3, .98, .44),
    centered(.66, 3.4, .76, .68, 1.66), centered(-7.2, 1.17, .91, 3.65, 2.58), centered(-6.4, -4.26, .75, .75, 1.5)],
  spawn: { at: [-2.05, 3.55], yaw: 2.94 }, exit: { at: [-2.34, 4.49], range: 1.2 }, seats,
  infoSpots: [
    infoSpot({ id: 'student-desk', name: 'Student Service', group: 'Phòng dịch vụ sinh viên', at: [-.97, -.02], icon: 'i', description: 'Dãy quầy đánh số là nơi sinh viên đến trao đổi và làm thủ tục. Các quầy có mặt trắng, hộc cam và chỗ đợi rời phía trước.', range: 1.7 }),
    infoSpot({ id: 'student-kiosk', name: 'Kiosk và sơ đồ khuôn viên', group: 'Phòng dịch vụ sinh viên', at: [1.53, 2.6], icon: '▣', description: 'Máy tra cứu đứng cạnh lối kính mờ. Hai hình phối cảnh Hòa Lạc treo trên trụ bên cạnh để người đến nhận diện các khu trong trường.', range: 1.7 }),
    infoSpot({ id: 'student-life', name: 'Góc đời sống sinh viên', group: 'Phòng dịch vụ sinh viên', at: [-5.79, 1.71], icon: '✦', description: 'Vách ảnh chia ô giới thiệu hoạt động và trải nghiệm sinh viên; các kệ trắng và băng ghế đặt sát tường giữ lối giữa thông thoáng.', range: 1.7 }),
  ],
} satisfies RoomLayout

export const alphaPhongDichVuSinhVien = defineRoom({
  ...layout,
  async build() {
    const [T, { buildRoom }] = await Promise.all([import('three'), import('../builder.ts')])
    const art = new T.Group(), a = await createArt(T, art), amber = 0xb35109
    const b = [
      box([-.55, .47, -2.45], [9.85, .79, 1.13], amber), box([-.55, .105, -2.45], [9.93, .19, 1.19], white),
      box([-.55, .87, -2.49], [9.98, .15, 1.17], white),
      box([-.62, 1.85, -5.10], [5.86, 1.68, .16], 0xbabcba), box([-3.68, 1.37, -5.03], [.26, 2.74, .28], white),
      box([2.46, 1.37, -5.03], [.24, 2.74, .28], white),
      box([-6.77, .22, -1.96], [.83, .44, 3.49], white), box([6.77, .22, 2.32], [.84, .44, 4.51], white),
      box([3.57, .22, 4.55], [4.39, .44, .81], white), box([5.94, .22, 4.28], [1.3, .44, .98], white),
      box([.66, .074, 3.4], [.76, .148, .68], white), box([.66, .72, 3.47], [.32, 1.34, .28], 0xf1eeea),
      box([.66, 1.39, 3.42], [.62, .52, .30], white), box([.66, 1.414, 3.254], [.51, .41, .021], 0x32434a),
      box([-.33, 1.64, 4.96], [.46, 3.28, .51], white), box([4.28, 1.64, 4.96], [.43, 3.28, .51], white),
      box([-2.22, -.08, 6.84], [4.35, .14, 3.25], 0x777a77), box([-2.22, 1.58, 8.39], [4.4, 3.19, .2], 0x7b8a84),
    ]
    b.push(box([waiting.x, .229, waiting.z], [.66, .458, .64], white))
    for (const { x, z, height } of planterSteps) {
      b.push(box([x, height * .5, z], [.8, height, .84], 0xcaccc1))
      b.push(box([x - .07, height + .028, z], [.61, .06, .62], 0x969879))
      plant(a, x - .07, height, z, .44, white, 17 + Math.round(z))
    }
    plant(a, -7.24, 1.31, .97, .38, white, 22)
    plant(a, -7.24, 1.87, 2.29, .48, white, 25)
    for (const [i, x] of desks.entries()) {
      b.push(box([x - .33, .637, -1.831], [.47, 1.189, .12], white), box([x - .33, .64, -1.762], [.35, 1.08, .042], amber),
        box([x + .15, .973, -2.53], [.54, .068, .24], 0x5b6364), box([x + .15, 1.174, -2.58], [.61, .38, .05], 0x42464a),
        box([x + .59, .96, -2.02], [.22, .038, .31], 0xd4d6ce))
      officeChair(b, a, x + .10, -3.48, 0, 0x3a3e3e, true)
      a.label([x - .33, 1.04, -1.737], .25, .25, 0, (ctx, sw, sh) => {
        ctx.fillStyle = '#f2eee3'; ctx.beginPath(); ctx.ellipse(sw / 2, sh / 2, sw * .43, sh * .43, 0, 0, 7); ctx.fill()
        words(ctx, `${i + 2}`, sw * .32, sh * .53, 205, '#a04e22')
      })
      const stool = stools[i]
      b.push(box([stool.x, .224, stool.z], [.62, .448, .55], white), box([stool.x, .442, stool.z], [.675, .042, .593], 0xeeeae2))
    }
    for (const [x, z, scale] of [[-3.42, -2.02, .51], [.14, -2.0, .47], [3.94, -2.15, .65], [-6.42, -4.28, 1.13], [6.8, 3.68, .78], [-6.62, 2.8, .72]]) plant(a, x, z < -1.8 && Math.abs(x) < 5 ? .95 : 0, z, scale, white, Math.floor(40 + z * 3))
    glazing(b, a, -2.4, 5.15, 3.98, [.039, 2.33, 3.1], 4, Math.PI, 0xa4b3af, true); pulls(b, -2.40, 5.106, Math.PI)
    glazing(b, a, 7.65, -2.1, 4.45, [.07, 2.32, 3.1], 5, -Math.PI / 2, 0xc7c8be, true)
    b.push(box([8.9, 1.5, -2.1], [.13, 3, 4.7], 0x798782))
    for (const [x, y, z] of [[-5.24, 2.85, -4.99], [4.56, 2.87, -5.01]]) b.push(box([x, y, z], [1.48, .75, .11], ink), box([x, y, z + .058], [1.39, .655, .016], 0x373f43))
    for (const z of [-.64, .55, 1.73, 2.91]) b.push(box([-7.32, 1.40, z], [.63, 2.27, .044], white))
    for (const y of [.29, .72, 1.29, 1.84, 2.48]) b.push(box([-7.304, y, 1.15], [.68, .065, 3.64], white))
    for (let i = 0; i < 11; i++) b.push(box([-7.24, .846 + i % 2 * .044, .05 + i * .192], [.25, .24 + i % 2 * .088, .103], [0xc2631e, 0x3e4e67, 0x7e9c84, 0xddd2b4][i % 4]))
    for (const side of [-1, 1]) {
      b.push(box([side * 7.47, h - .18, 0], [.44, .28, d], white), box([side * 7.24, h - .19, 0], [.035, .021, d - .15], 0xffe8aa, 0, true),
        box([0, h - .18, side * 4.98], [w, .28, .44], white), box([0, h - .191, side * 4.74], [w - .9, .019, .035], 0xffe6a5, 0, true))
    }
    downlights(b, a, h, [-5.67, -2.76, .2, 3.13, 6.08], [-4.06, -1.51, 1.62, 3.99])
    for (const [i, x] of [-3.91, -.22, 3.48].entries()) a.label([x, h - .10, -.45], 2.62, 1.54, 0, (ctx, sw, sh) => {
      ctx.fillStyle = '#b48943'; ctx.beginPath(); ctx.roundRect(0, 0, sw, sh, i % 2 ? [84, 7, 84, 7] : [8, 84, 8, 84]); ctx.fill()
      ctx.fillStyle = '#f9f7ee'; ctx.beginPath(); ctx.roundRect(9, 13, sw - 18, sh - 26, i % 2 ? [75, 5, 75, 5] : [5, 75, 5, 75]); ctx.fill()
    }, Math.PI / 2)
    a.label([-.62, 1.91, -5.006], 5.58, 1.5, 0, (ctx, sw, sh) => {
      ctx.fillStyle = '#b7c5c4'; ctx.fillRect(0, 0, sw, sh)
      ctx.strokeStyle = '#aab8b7'; for (let i = 0; i < 19; i++) { ctx.beginPath(); ctx.moveTo(i * 33, sh); ctx.lineTo(i * 33 + 74, 0); ctx.stroke() }
      fpt(ctx, 218, 35, 42); words(ctx, 'TRƯỜNG ĐẠI HỌC FPT', 176, 102, 17, '#7b4429')
      words(ctx, 'STUDENT SERVICE', 55, 188, 60, '#a24720', 800, 409); words(ctx, 'Phòng Dịch vụ sinh viên', 145, 243, 25, '#3c5558', 400)
    })
    a.label([.66, 1.416, 3.241], .479, .367, Math.PI, (ctx, sw, sh) => {
      ctx.fillStyle = '#345f78'; ctx.fillRect(0, 0, sw, sh); ctx.fillStyle = '#e9eee8'; ctx.fillRect(28, 31, sw - 56, sh - 61)
      fpt(ctx, 58, 53, 59); words(ctx, 'DỊCH VỤ SINH VIÊN', 57, 150, 37, '#2c5267')
      ctx.fillStyle = '#f39a35'; ctx.fillRect(57, 196, 385, 56); words(ctx, 'TRA CỨU THÔNG TIN', 86, 225, 31, '#202930')
    })
    a.label([2.13, 1.76, 5.082], 1.49, 1.98, Math.PI, (ctx, sw, sh) => {
      ctx.fillStyle = '#f0eee5'; ctx.fillRect(0, 0, sw, sh)
      campusIllustration(ctx, 19, 24, 302, 194, 2); campusIllustration(ctx, 19, 269, 302, 171, 0)
      words(ctx, 'HÒA LẠC CAMPUS', 29, 244, 31, '#4a524a'); words(ctx, 'ĐẠI HỌC FPT', 29, 474, 32, '#69635a')
    })
    a.label([-7.58, 1.79, -3.14], 3.67, 2.38, Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#f5eee6'; ctx.fillRect(0, 0, sw, sh)
      for (let i = 0; i < 12; i++) {
        const x = i % 4 * 128, y = Math.floor(i / 4) * 112
        if (i % 3) campusIllustration(ctx, x + 2, y + 2, 124, 107, i)
        else { ctx.fillStyle = '#df8216'; ctx.fillRect(x, y, 126, 110); words(ctx, ['CLB', 'TRẢI NGHIỆM', 'SỰ KIỆN', 'FPTU'][i % 4], x + 7, y + 55, 19, '#fff5df', 800, 111) }
      }
    })
    a.part('cylinder', [4.28, 2.71, 4.682], [.31, .067, .31], 0x302e2b, 0, Math.PI / 2)
    a.label([4.28, 2.71, 4.642], .26, .26, Math.PI, (ctx, sw, sh) => {
      ctx.fillStyle = '#eee9de'; ctx.beginPath(); ctx.ellipse(sw / 2, sh / 2, sw * .49, sh * .49, 0, 0, 7); ctx.fill()
      for (let i = 1; i <= 12; i++) words(ctx, `${i}`, sw * (.46 + .35 * Math.sin(i * Math.PI / 6)), sh * (.5 - .36 * Math.cos(i * Math.PI / 6)), 32, '#37332e')
      ctx.beginPath(); ctx.strokeStyle = '#464039'; ctx.lineWidth = 12; ctx.moveTo(sw * .5, sh * .26); ctx.lineTo(sw * .5, sh * .5); ctx.lineTo(sw * .67, sh * .62); ctx.stroke()
    })
    const paintFloor = tiles('#817d77', 21, 14)
    a.floor(w, d, (ctx, sw, sh) => {
      paintFloor(ctx, sw, sh)
      for (const x of [.14, .31, .49, .67, .85]) {
        for (const y of [.28, .58, .74]) {
          const u = x * sw, v = y * sh, glow = ctx.createRadialGradient(u, v, 0, u, v, 24)
          glow.addColorStop(0, '#fff7de99'); glow.addColorStop(1, '#fff7de00')
          ctx.fillStyle = glow; ctx.fillRect(u - 24, v - 24, 48, 48)
        }
      }
    })
    const room = buildRoom(layout, { floor: 0x817972, walls: 0xbab6aa, ceiling: 0xbcbcb5, lights: [], boxes: b,
      openings: [{ wall: 'south', from: -4.39, to: -.41, bottom: 0, top: 3.1 }, { wall: 'east', from: -4.33, to: .13, bottom: 0, top: 3.1 }] })
    pointLight(T, art, -1.8, 2.94, -.48, 14); room.root.add(art)
    return a.complete(room)
  },
})
