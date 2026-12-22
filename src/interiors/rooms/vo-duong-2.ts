import { defineRoom, type RoomLayout, type Seat } from '../types.ts'

const w = 18.8, d = 21.2, h = 4.94
const W = w / 2, D = d / 2
const posts = [-1, 1].flatMap(s => [-D + .13, -5.21, 0, 5.21, D - .13].map(z => [s * (W - .125), z] as const))
const benches = [
  ...[-1, 1].flatMap(s => [-7.86, -2.64, 2.64, 7.86].map(z => ({ x: s * (W - .49), z, yaw: -s * Math.PI / 2, width: 4.43 }))),
  ...[-1, 1].map(s => ({ x: s * 5.18, z: D - .49, yaw: Math.PI, width: 5.54 })),
]
const seats: Seat[] = benches.flatMap(({ x, z, yaw, width }, i) => [-1, 0, 1].map((v, j) => {
  const f = v * width * .30, xx = x + Math.cos(yaw) * f, zz = z - Math.sin(yaw) * f
  return { id: `bang-${i + 1}-${j + 1}`, name: 'Ghế băng · Võ đường 2', motion: 'sit', at: [xx, .505, zz], stand: [xx + Math.sin(yaw) * .72, zz + Math.cos(yaw) * .72], yaw, range: .65 }
}))
const layout = {
  id: 'vo-duong-2', name: 'Võ đường 2', building: 'vo-duong', floor: 1,
  size: [w, d, h], walkable: [[-W, -D, W, D]],
  colliders: [
    ...posts.map(([x, z]) => ({ footprint: [x - .085, z - .085, x + .085, z + .085] as const, bottom: 0, top: h })),
    ...benches.map(({ x, z, width, yaw }) => {
      const a = yaw === Math.PI ? width / 2 : .17, b = yaw === Math.PI ? .17 : width / 2
      return { footprint: [x - a, z - b, x + a, z + b] as const, bottom: 0, top: .51 }
    }),
    { footprint: [W - 3.61, -D + .38, W - 2.19, -D + .96], bottom: 0, top: 1.07 },
    { footprint: [-W + 1.98, -D + .79, -W + 2.40, -D + 1.21], bottom: 1.13, top: 2.35 },
  ],
  spawn: { at: [0, D - 1.53], yaw: Math.PI }, exit: { at: [0, D - .57], range: 1.29 }, seats,
  infoSpots: [
    { id: 'vo2-tham', name: 'Khoang tập Võ đường 2', group: 'Võ đường 2', icon: '武', at: [0, -.35], range: 3.15, description: 'Khoang tập giữa hệ mái xanh có sàn thảm ráp màu dương, chừa trống vùng giữa cho tập luyện.' },
    { id: 'vo2-khung', name: 'Khung thoáng và băng ghế', group: 'Võ đường 2', icon: '▱', at: [-W + 2.35, 1.45], range: 2.65, description: 'Cột thép, lam kim loại phần trên và băng ghế chạy dọc lan can giúp khoang tập lấy gió từ hai bên.' },
  ],
} satisfies RoomLayout

export const martialHall2 = defineRoom({
  ...layout,
  async build() {
    // Canvas and Three.js are browser-only; the server uses the layout above.
    const { buildDojo } = await import('./epsilon-gamma-shared.ts')
    return buildDojo(layout, { mat: 'blue', eave: 3.66, neighborShift: .32, posts, benches })
  },
})
