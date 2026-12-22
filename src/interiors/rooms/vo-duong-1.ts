import { defineRoom, type RoomLayout, type Seat } from '../types.ts'

const w = 19.6, d = 23.4, h = 5.1
const W = w / 2, D = d / 2
const posts = [-1, 1].flatMap(s => [-D + .13, -5.82, 0, 5.82, D - .13].map(z => [s * (W - .125), z] as const))
const benches = [
  ...[-1, 1].flatMap(s => [-8.70, -2.91, 2.91, 8.70].map(z => ({ x: s * (W - .52), z, yaw: -s * Math.PI / 2, width: 4.67 }))),
  ...[-1, 1].map(s => ({ x: s * 5.31, z: D - .53, yaw: Math.PI, width: 5.22 })),
]
const seats: Seat[] = benches.flatMap(({ x, z, yaw, width }, i) => [-1, 0, 1].map((v, j) => {
  const f = v * width * .30, xx = x + Math.cos(yaw) * f, zz = z - Math.sin(yaw) * f
  return { id: `bang-${i + 1}-${j + 1}`, name: `Ghế băng · Võ đường 3`, motion: 'sit', at: [xx, .505, zz], stand: [xx + Math.sin(yaw) * .72, zz + Math.cos(yaw) * .72], yaw, range: .65 }
}))
const layout = {
  id: 'vo-duong-1', name: 'Võ đường 3', building: 'vo-duong', floor: 1,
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
  spawn: { at: [.06, D - 1.60], yaw: Math.PI - .28 }, exit: { at: [0, D - .58], range: 1.29 }, seats,
  infoSpots: [
    { id: 'vo3-tham', name: 'Sàn thảm xanh', group: 'Võ đường 3', icon: '武', at: [1.5, .25], range: 3.2, description: 'Mặt thảm ghép xanh dương dành cho tập luyện. Dây lam và lan can không bít kín các mặt bên của võ đường.' },
    { id: 'vo3-mai', name: 'Mái xanh và gian kế bên', group: 'Võ đường 3', icon: '▱', at: [2.56, -D + 2.2], range: 2.75, description: 'Nhìn xiên qua mép sân thấy mái xanh và sàn tập kế bên, ngăn bởi dải cỏ và lối lát nhỏ.' },
  ],
} satisfies RoomLayout

export const martialHall3 = defineRoom({
  ...layout,
  async build() {
    // Canvas and Three.js are browser-only; the server uses the layout above.
    const { buildDojo } = await import('./epsilon-gamma-shared.ts')
    return buildDojo(layout, { mat: 'blue', eave: 3.83, neighborShift: 4.61, posts, benches })
  },
})
