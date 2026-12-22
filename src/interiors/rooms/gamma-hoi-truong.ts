import { defineRoom, type Collider, type FloorLevel, type RoomLayout, type Seat } from '../types.ts'
import { seeded } from '../kit.ts'
import type { RoomBox } from '../builder.ts'

const w = 24, d = 35, h = 5.73
const banks = [-1, 1], frontRows = 8, backRows = 9
const orange: Seat[] = [], mustard: Seat[] = [], colliders: Collider[] = []
const stage = [
  { footprint: [-8.52, -17.5, 8.52, -12.9], height: .42 },
  { footprint: [-8.78, -17.5, 8.78, -12.63], height: .28 },
  { footprint: [-8.99, -17.5, 8.99, -12.36], height: .14 },
] satisfies FloorLevel[]
const levels: FloorLevel[] = [...stage,
]
const start = 2.00, pitch = 1.48, rise = .13, top = pitch * backRows + start
const tierY = Array.from({ length: backRows }, (_, i) => rise * (i + 1))
for (const s of banks) {
  const a = s === -1 ? -9.77 : 1.62, b = s === -1 ? -1.62 : 9.77
  for (let i = 0; i < backRows; i++) levels.push({ footprint: [a, start + i * pitch, b, start + (i + 1) * pitch], height: tierY[i] })
}
for (const [a, b] of [[-12, -9.77], [-1.62, 1.62], [9.77, 12]]) {
  levels.push({ footprint: [a, start, b, top], height: 0, rise: { axis: 'z', to: tierY[backRows - 1] } })
}
levels.push({ footprint: [-12, top, 12, 17.5], height: tierY[backRows - 1] })
for (const [group, rows, seatsPerBank, seats, colorName] of [[0, frontRows, 10, orange, 'cam'], [1, backRows, 9, mustard, 'vàng']] as const) {
  for (let r = 0; r < rows; r++) for (const s of banks) {
    const z = group ? start + .89 + r * pitch : -10.49 + r * 1.57, y = group ? tierY[r] : 0, first = group ? 1.91 : 2.14, spacing = group ? .86 : .805
    const edge = first + (seatsPerBank - 1) * spacing + .31
    colliders.push({ footprint: s === -1 ? [-edge, z - .245, -first + .31, z + .29] : [first - .31, z - .245, edge, z + .29], bottom: y, top: y + 1.07 })
    for (let i = 0; i < seatsPerBank; i++) {
      const x = s * (first + i * spacing)
      seats.push({ id: `g-${group}-${r}-${s}-${i}`, name: `Ghế ${colorName} · Hàng ${r + 1}, chỗ ${(s === 1 ? seatsPerBank : 0) + i + 1}`, motion: 'sit', pose: 'auditorium', at: [x, y + .50, z], yaw: Math.PI, stand: [x, z - .63], range: .55 })
    }
  }
}
const layout = {
  id: 'gamma-hoi-truong', name: 'Hội trường Gamma', building: 'gamma', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]], colliders, floorLevels: levels,
  spawn: { at: [0, 16.11], yaw: Math.PI }, exit: { at: [0, 16.98], range: 1.33 }, seats: [...orange, ...mustard],
  infoSpots: [
    { id: 'gamma-hall-stage', name: 'Sân khấu hội trường', group: 'Hội trường Gamma', icon: '◈', at: [0, -12.26], range: 2.5, description: 'Bục sân khấu thấp có bậc gỗ, màn LED lớn và hai pa-nô đứng. Tour chụp từ trước và sau đều nhìn về cùng sân khấu này.' },
    { id: 'gamma-hall-front', name: 'Khu ghế cam', group: 'Hội trường Gamma', icon: '▤', at: [0, -6.23], range: 2.7, description: 'Ghế rời bọc cam, dựa lưng oval và khung kim loại được bố trí thành hai khối dọc lối đi giữa.' },
    { id: 'gamma-hall-back', name: 'Khu ghế băng phía sau', group: 'Hội trường Gamma', icon: '▦', at: [0, 8.18], range: 2.6, description: 'Phía sau là các dãy ghế vàng mù tạt có khung đen và giỏ lưới. Lối hai bên và lối giữa đi từ cửa sau xuống khu ghế cam.' },
  ],
} satisfies RoomLayout

export const gammaAuditorium = defineRoom({
  ...layout,
  async build() {
    // The builder and renderer are loaded only in the browser; floor and seat coordinates are shared with the server.
    const T = await import('three')
    const { buildRoom } = await import('../builder.ts')
    const { RoomModels } = await import('../../assets/room-models.ts')
    const { art, box, cassette, chairs, daylight, door, lettering, point, sign, solids, surface, tiles, wallPane, windowFrame } = await import('./epsilon-gamma-shared.ts')
    const boxes: RoomBox[] = [], rounds: { at: RoomBox['at']; size: RoomBox['size']; color: number }[] = []
    const paneBay = [-13.53, -8.18, -2.79, 2.85, 8.28, 13.53]
    for (const [side, wall] of [[-1, 'west'], [1, 'east']] as const) for (const [i, z] of paneBay.entries()) {
      const x = side * (w / 2 - .065), from = i * .045 + 1.24, to = from + 1.46
      windowFrame(boxes, x, z, -side * Math.PI / 2, 4.52, from, to, 4, wall === 'west')
    }
    box(boxes, 0, 2.64, 17.48, 23.9, 2.85, .035, 0xa58767)
    for (let x = -11.7; x < 11.85; x += .22) box(boxes, x, 2.64, 17.438, .208, 2.85, .045, Math.abs(x) % 1 < .44 ? 0xc5a481 : 0xb99976)
    for (const x of [-9.5, -6.25, -2.95, 0, 2.95, 6.25, 9.5]) {
      box(boxes, x, 3.98, 17.402, 2.73, .045, .048, 0x837159)
      if (x) box(boxes, x - .16, 2.53, 17.39, .075, .14, .043, 0x807161)
    }
    door(boxes, 0, 17.36, Math.PI, 2.38, 3.32)
    for (const s of banks) {
      door(boxes, s * 11.86, -16.02, -s * Math.PI / 2, 1.92, 2.65)
      box(boxes, s * 10.31, 1.26, -16.72, .68, 1.80, .83, 0x272b2e)
      for (const z of [-14.95, -7.2, .30, 8.2, 14.9]) {
        box(boxes, s * 11.52, h - 1.79, z, .39, .61, .46, 0x303438, .14 * s)
        box(boxes, s * 11.27, h - 1.76, z, .14, .45, .42, 0x232528, .14 * s)
        box(boxes, s * 11.55, h - 1.42, z, .80, .075, .075, 0x515253)
      }
    }
    box(boxes, 0, 2.75, -17.29, 12.2, 4.0, .19, 0x292826)
    box(boxes, 0, 2.77, -17.174, 11.96, 3.77, .065, 0x22262a)
    for (const x of [-6.91, 6.91]) box(boxes, x, 2.65, -17.18, 1.51, 4.20, .075, 0xe5d8ca)
    for (const x of [-11.16, 11.16]) {
      box(boxes, x, h - .51, 0, 1.68, 1.06, 35, 0xd0d1ca)
      box(boxes, x * .73, h - .30, 0, .48, .64, 33.54, 0xd4d2c8)
      box(boxes, x * .77, h - .09, 0, .023, .043, 33.54, 0xffba84, 0, true)
    }
    for (const z of [-16.77, 16.77]) {
      box(boxes, 0, h - .30, z, 16.27, .64, .52, 0xd4d2c8)
      box(boxes, 0, h - .095, z * .985, 16.33, .040, .027, 0xffc39c, 0, true)
    }
    for (let i = 0; i < 18; i++) {
      const z = -16 + 1.88 * i
      for (const x of [-11.12, -8.12, 8.12, 11.12]) rounds.push({ at: [x, h - (Math.abs(x) > 10 ? 1.051 : .624), z], size: [.14, .029, .14], color: 0xfff3df })
      if (i % 2 === 0) for (const x of [-3.84, 3.84]) box(boxes, x, h - .08, z, .49, .031, .49, 0xfff9ed, 0, true)
    }
    for (const x of [-9.30, 9.30]) for (const z of [-13.86, -6.56, .74, 7.98, 15.03]) cassette(boxes, x, h - .14, z, .86)
    for (const s of banks) for (let r = 0; r < backRows; r++) {
      const z = start + .89 + r * pitch, y = tierY[r]
      box(boxes, s * 5.35, y + .79, z + .265, 7.50, .185, .069, 0x564231)
    }
    for (const x of [-4.18, 4.18]) for (const z of [-8.1, -.8, 6.4, 13.7]) cassette(boxes, x, h - .15, z, 1.11)
    const tileMap = tiles(35, 51, [0xaaa197, 0xaba499, 0xa79e93, 0xa8a298, 0xa69e92])
    const floorMaterial = new T.MeshPhongMaterial({ map: tileMap, specular: 0x2c2a27, shininess: 32 })
    const opening = (wall: 'west' | 'east', z: number, i: number) => ({ wall, from: z - 2.26, to: z + 2.26, bottom: 1.24 + i * .045, top: 2.70 + i * .045 })
    const room = buildRoom(layout, { walls: 0xb6c0be, ceiling: 0xcfbeb0, floor: 0xa9a298, lights: [], boxes, floorLevels: { material: floorMaterial },
      openings: paneBay.flatMap((z, i) => [opening('west', z, i), opening('east', z, i)]) })
    for (const child of room.root.children) if (child instanceof T.Mesh && child.material === floorMaterial) {
      const v = child.geometry.getAttribute('position'), uv = new Float32Array(v.count * 2)
      for (let i = 0; i < v.count; i++) { uv[i * 2] = (v.getX(i) + w / 2) / w; uv[i * 2 + 1] = (v.getZ(i) + d / 2) / d }
      child.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
    }
    const planks = [0xb48351, 0xb07c4c, 0xbb8c58, 0xb98a58, 0xa77244]
    for (const [{ footprint: [l, north, r, edge], height }, index] of stage.map((level, i) => [level, i] as const)) {
      const start = stage[index - 1]?.footprint[3] ?? north, wide = r - l, depth = edge - start, z = (start + edge) / 2
      surface(room.root, [0, height + .003, z], wide, depth, tiles(Math.ceil(wide * 4.5), Math.max(1, Math.ceil(depth * .6)), planks, 'wood'))
    }
    daylight(room.root, [-1, 1].flatMap(s => paneBay.map((z, i) => ({
      at: [s * (w / 2 + .16), 1.97 + i * .045, z] as const, yaw: -s * Math.PI / 2, width: 4.60, height: 1.51,
    }))))
    for (const [i, z] of paneBay.entries()) wallPane(room.root, [w / 2 - .043, 1.97 + i * .045, z], 4.52, 1.46, -Math.PI / 2, .25)
    const models = new RoomModels()
    models.add('auditorium-chair', orange.map(({ at: [x, top, z], yaw }) => ({ x, y: top - .50, z, yaw, size: [1.24, .987, 1] as const })),
      () => chairs(room.root, orange, 'oval'))
    models.add('auditorium-fixed', mustard.map(({ at: [x, top, z], yaw }) => ({ x, y: top - .50, z, yaw })),
      () => chairs(room.root, mustard, 'bench'))
    solids(room.root, new T.CylinderGeometry(.5, .5, 1, 9), rounds, true)
    art(room.root, [0, 2.77, -17.137], 11.88, 3.70, 0, (c, W, H) => {
      const grad = c.createLinearGradient(0, 0, 0, H)
      grad.addColorStop(0, '#303335'); grad.addColorStop(.36, '#292a2d'); grad.addColorStop(1, '#1d2227')
      c.fillStyle = grad; c.fillRect(0, 0, W, H)
      c.fillStyle = '#58534c32'
      for (let x = 64; x < W; x += 64) c.fillRect(x, 0, 1, H)
      for (let y = 48; y < H; y += 48) c.fillRect(0, y, W, 1)
    }, [768, 240])
    for (const s of banks) art(room.root, [s * 6.91, 2.65, -17.13], 1.51, 4.20, 0, (c, W, H) => {
      const grad = c.createLinearGradient(0, 0, W, H); grad.addColorStop(0, '#f08741'); grad.addColorStop(.35, '#f7efe4'); grad.addColorStop(.67, '#f1ebe6'); grad.addColorStop(1, '#ee8647')
      c.fillStyle = grad; c.fillRect(0, 0, W, H)
      lettering(c, 'FPT', W / 2, H * .14, W * .24, '#ed6b24'); lettering(c, 'UNIVERSITY', W / 2, H * .20, W * .10, '#4b4e48')
      lettering(c, 'HỘI TRƯỜNG', W / 2, H * .45, W * .12, '#704230'); lettering(c, 'GAMMA', W / 2, H * .52, W * .19, '#ba5f32')
      const rng = seeded(53)
      for (let i = 0; i < 32; i++) { c.fillStyle = '#ef855648'; c.beginPath(); c.ellipse(rng() * W, (.72 + rng() * .34) * H, 8 + rng() * 50, 2 + rng() * 18, -.45, 0, 6.29); c.fill() }
    }, [256, 512])
    sign(room.root, [0, 4.73, 17.40], .86, .25, Math.PI, 'LỐI RA', '#2b6453')
    for (const z of [-13.5, -5, 5, 13.5]) point(room.root, [0, 5.16, z], 18, 11, 0xffc89e)
    return models.complete(room)
  },
})
