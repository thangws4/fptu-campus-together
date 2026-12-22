import { defineRoom, type Collider, type RoomLayout, type Seat } from '../types.ts'
import { seeded } from '../kit.ts'
import type { RoomBox } from '../builder.ts'

const w = 12.7, d = 10.7, h = 3.52
const rows = [-2.34, -.47, 1.40], banks = [-2.74, 2.72]
const studentSeats: Seat[] = [], colliders: Collider[] = []
for (const [i, x] of rows.entries()) for (const [j, z] of banks.entries()) {
  colliders.push({ footprint: [x - .77, z - 1.27, x + .265, z + 1.27], bottom: 0, top: .94 })
  for (let k = -1; k <= 1; k++) {
    const zz = z + k * .8
    studentSeats.push({ id: `dien-an-${i}-${j}-${k + 1}`, name: `Ghế diễn án · ${j ? 'Dãy cửa sổ' : 'Dãy trong'}`, motion: 'sit', pose: 'desk', at: [x - .535, .5, zz], stand: [x - 1.145, zz], yaw: Math.PI / 2, range: .59 })
  }
}
const dais = { footprint: [2.97, -2.61, 6.35, 2.61] as const, height: .16 }
const judges: Seat[] = [-1.43, 0, 1.43].map((z, i) => ({ id: `chu-toa-${i}`, name: i === 1 ? 'Ghế Chủ tọa' : 'Ghế Hội thẩm', motion: 'sit', pose: 'desk', at: [5.20, .50 + dais.height, z], stand: [5.91, z], yaw: -Math.PI / 2, range: .62 }))
const witness: Seat = { id: 'khai-bao', name: 'Ghế tại bục khai báo', motion: 'sit', at: [-4.97, .50, 0], stand: [-5.61, 0], yaw: Math.PI / 2, range: .78 }
colliders.push(
  { footprint: [3.39, -2.34, 5.46, 2.34], bottom: .16, top: 1.24 },
  { footprint: [-5.22, -.68, -4.04, .68], bottom: 0, top: 1.12 },
  { footprint: [2.57, -1.04, 2.73, -.25], bottom: 0, top: .87 },
  { footprint: [2.57, -1.04, 3.13, -.94], bottom: 0, top: .87 },
  { footprint: [2.57, -.35, 3.13, -.25], bottom: 0, top: .87 },
)
const layout = {
  id: 'epsilon-phong-dien-an-bo-mon-luat', name: 'Phòng diễn án bộ môn Luật', building: 'epsilon', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]], colliders, floorLevels: [dais],
  spawn: { at: [-5.45, 3.9], yaw: Math.PI / 2 }, exit: { at: [-5.99, 3.9], range: 1.28 }, seats: [...studentSeats, ...judges, witness],
  infoSpots: [
    { id: 'epsilon-court-panel', name: 'Bàn hội đồng xét xử', group: 'Phòng diễn án bộ môn Luật', icon: '⚖', at: [3.35, -.16], range: 2.1, description: 'Bàn gỗ chủ tọa và hội thẩm đặt trước vách quốc huy. Phòng dùng cho diễn án mô phỏng của bộ môn Luật.' },
    { id: 'epsilon-court-witness', name: 'Bục khai báo', group: 'Phòng diễn án bộ môn Luật', icon: '▤', at: [-3.45, .05], range: 1.55, description: 'Bục khai báo đối diện bàn hội đồng xét xử; biển tên trên các bàn phân biệt vai trò của những người tham gia phiên tòa.' },
    { id: 'epsilon-court-desk', name: 'Chỗ nguyên đơn và bị đơn', group: 'Phòng diễn án bộ môn Luật', icon: '▦', at: [-.9, .63], range: 1.6, description: 'Hai cụm bàn trắng bố trí dọc hai bên lối giữa dành cho các vai diễn như nguyên đơn, bị đơn, luật sư và thư ký.' },
  ],
} satisfies RoomLayout

export const epsilonCourt = defineRoom({
  ...layout,
  async build() {
    // All meshes and canvas textures stay browser-side; Node only imports the layout.
    const { buildRoom } = await import('../builder.ts')
    const { art, box, desk, chairs, classroomCeiling, classroomFan, clock, daylight, door, furniture, point, sign, teachingWall, tiles, surface, windowFrame } = await import('./epsilon-gamma-shared.ts')
    const boxes: RoomBox[] = []
    classroomCeiling(boxes, w, d, h, -.27)
    teachingWall(boxes, -w / 2 + .042, -.48, Math.PI / 2)
    door(boxes, -w / 2 + .09, 3.90, Math.PI / 2, 1.77)
    windowFrame(boxes, .12, d / 2 - .013, Math.PI, 5.78, 1.29, 2.98, 4, true)
    for (const x of rows) for (const z of banks) desk(boxes, x, z, Math.PI / 2, 2.50)
    box(boxes, 4.66, .076, 0, 3.38, .152, 5.22, 0x805136)
    box(boxes, 2.979, .135, 0, .035, .044, 5.19, 0xa87a55)
    const firstBenchPart = boxes.length
    desk(boxes, 4.17, 0, -Math.PI / 2, 4.60, .92, true)
    box(boxes, 3.85, .47, 0, .105, .90, 4.45, 0x874523)
    box(boxes, 3.89, .92, 0, 1.05, .07, 4.66, 0x9b572d)
    box(boxes, 4.48, .09, 0, 1.12, .14, 4.70, 0x683619)
    for (let i = firstBenchPart; i < boxes.length; i++) {
      const { at: [x, y, z] } = boxes[i]
      boxes[i] = { ...boxes[i], at: [x, y + dais.height, z] }
    }
    box(boxes, -4.35, .55, 0, .52, 1.05, 1.27, 0x964a25)
    box(boxes, -4.43, 1.095, 0, .76, .083, 1.37, 0xab592e)
    box(boxes, -4.37, .09, 0, .65, .16, 1.32, 0x723916)
    // An open-sided dock for staging a defendant in the mock trial.
    for (const z of [-.99, -.30]) {
      box(boxes, 2.85, .83, z, .56, .08, .091, 0x8d4b2a)
      for (const x of [2.61, 2.85, 3.09]) box(boxes, x, .44, z, .058, .83, .058, 0x894627)
    }
    box(boxes, 2.63, .83, -.645, .098, .08, .71, 0x8f4d2b)
    box(boxes, 2.63, .44, -.645, .058, .83, .058, 0x874a30)
    for (const x of [-w / 2 + .035, w / 2 - .035]) box(boxes, x, .054, 0, .065, .108, d, 0x624734)
    for (const z of [-d / 2 + .037, d / 2 - .037]) box(boxes, 0, .054, z, w, .108, .068, 0x624734)
    for (const z of [-1.43, 0, 1.43]) {
      box(boxes, 4.19, 1.128, z + .23, .14, .047, .11, 0x3a3735)
      box(boxes, 4.18, 1.215, z + .23, .028, .14, .025, 0x4c4b47)
    }
    box(boxes, w / 2 - .033, 1.78, 0, .066, 3.37, 4.30, 0x764222)
    const room = buildRoom(layout, { walls: 0xbabeba, ceiling: 0xa4a7a1, floor: 0x91918d, lights: [], boxes,
      openings: [{ wall: 'south', from: -2.77, to: 3.01, bottom: 1.29, top: 2.98 }] })
    surface(room.root, [0, .002, 0], w, d, tiles(19, 16, [0xa4a5a1, 0xa8aaa6, 0xa4a4a0, 0xa9a8a4]))
    surface(room.root, [4.66, dais.height + .004, 0], 3.38, 5.22, tiles(15, 4, [0xa8754e, 0xa4744e, 0x9d6d48], 'wood'))
    daylight(room.root, [{ at: [.12, 2.135, d / 2 + .096], yaw: Math.PI, width: 5.86, height: 1.77 }])
    clock(room.root, [-w / 2 + .058, 3.035, -.48], Math.PI / 2)
    classroomFan(room.root, -1.50, h - .25, 1.13)
    point(room.root, [1.72, 2.8, 3.98], 14, 10, 0xdcefff)
    chairs(room.root, layout.seats, 'school')
    art(room.root, [w / 2 - .073, 1.78, 0], 4.30, 3.37, -Math.PI / 2, (c, W, H) => {
      const rng = seeded(773), grad = c.createLinearGradient(0, 0, W, 0)
      grad.addColorStop(0, '#4f2b1a'); grad.addColorStop(.22, '#704021'); grad.addColorStop(.46, '#8f512b'); grad.addColorStop(.69, '#713d20'); grad.addColorStop(1, '#4b2a17')
      c.fillStyle = grad; c.fillRect(0, 0, W, H)
      for (let i = 0; i < 335; i++) {
        const x = rng() * W, y = rng() * H
        c.strokeStyle = i % 2 ? '#2a161027' : '#e296522f'; c.lineWidth = .6 + rng() * 4
        c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 11, y + 48, x - 12, y + 100, x + 5, y + 280); c.stroke()
      }
    })
    art(room.root, [w / 2 - .082, 2.39, 0], .76, .76, -Math.PI / 2, (c, W) => {
      c.translate(W / 2, W / 2)
      const gold = '#f3bf48'; c.fillStyle = '#b52320'; c.beginPath(); c.arc(0, -5, 102, 0, 2 * Math.PI); c.fill()
      c.strokeStyle = gold; c.lineWidth = 12; c.stroke()
      c.fillStyle = gold; c.beginPath()
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 22 : 51; c.lineTo(r * Math.cos(a), -19 + r * Math.sin(a)) }
      c.closePath(); c.fill()
      for (const s of [-1, 1]) {
        c.save(); c.scale(s, 1); c.strokeStyle = gold; c.lineWidth = 4; c.beginPath(); c.moveTo(28, 82); c.quadraticCurveTo(105, 45, 82, -60); c.stroke()
        for (let i = 0; i < 11; i++) {
          const a = .081 * i, x = 79 + 14 * Math.sin(a * 3.5), y = -56 + 11.3 * i
          c.beginPath(); c.ellipse(x, y, 6, 12, -.60 + a, 0, 2 * Math.PI); c.fill()
          c.beginPath(); c.ellipse(x - 13, y + 9, 5, 9, .75, 0, 2 * Math.PI); c.fill()
        }
        c.restore()
      }
      c.fillRect(-71, 76, 142, 27); c.fillRect(-42, 62, 84, 12)
      c.fillStyle = '#b52320'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.fillText('VIỆT NAM', 0, 94)
    }, [256, 256])
    for (const [i, z] of [-1.43, 0, 1.43].entries()) sign(room.root, [3.62, 1.223, z], .61, .19, -Math.PI / 2, i === 1 ? 'CHỦ TỌA' : 'HỘI THẨM', '#a93628', '#ffe290', -.20)
    const roles = ['BỊ ĐƠN', 'NGUYÊN ĐƠN', 'LUẬT SƯ', 'LUẬT SƯ', 'KIỂM SÁT VIÊN', 'THƯ KÝ']
    for (const [i, x] of rows.entries()) for (const [j, z] of banks.entries()) {
      const place = furniture(x, z, -Math.PI / 2)
      sign(room.root, place(.47, .92, .13), .44, .142, -Math.PI / 2, roles[i * 2 + j], i === 2 ? '#a73428' : '#245f9c', '#ffedd6', -.20)
    }
    sign(room.root, [-4.10, 1.205, 0], .57, .18, Math.PI / 2, 'BỤC KHAI BÁO', '#a33623', '#ffe19c', -.2)
    sign(room.root, [2.564, .748, -.645], .47, .12, -Math.PI / 2, 'VÀNH MÓNG NGỰA', '#85362a', '#ffe19c')
    return room
  },
})
