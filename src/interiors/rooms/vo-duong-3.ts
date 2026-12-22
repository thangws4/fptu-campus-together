import { defineRoom, type RoomLayout } from '../types.ts'

const w = 23.5, d = 27.4, h = 5.48
const W = w / 2, D = d / 2
const posts = [-1, 1].flatMap(s => [s * (W - .125), s * 1.49].flatMap(x => [-D + .13, -6.79, 0, 6.79, D - .13].map(z => [x, z] as const)))
const layout = {
  id: 'vo-duong-3', name: 'Võ đường 1', building: 'vo-duong', floor: 1,
  size: [w, d, h], walkable: [[-W, -D, W, D]],
  colliders: [
    ...posts.map(([x, z]) => ({ footprint: [x - .105, z - .105, x + .105, z + .105] as const, bottom: 0, top: h })),
    { footprint: [W - 2.05, D - 2.32, W - .62, D - 1.74], bottom: 0, top: 1.07 },
    { footprint: [-W + 1.98, -D + .79, -W + 2.40, -D + 1.21], bottom: 1.13, top: 2.35 },
  ],
  spawn: { at: [0, D - 1.7], yaw: Math.PI }, exit: { at: [0, D - .6], range: 1.38 }, seats: [],
  infoSpots: [
    { id: 'vo1-vovinam', name: 'Vovinam – Việt Võ Đạo', group: 'Võ đường 1', icon: '武', at: [W - 2.54, .15], range: 3.12, description: 'Trên dải lam có huy hiệu Vovinam và các pa-nô minh họa động tác. Võ đường 1 là gian hai thảm đỏ trong tour.' },
    { id: 'vo1-tham', name: 'Hai dải thảm tập', group: 'Võ đường 1', icon: '▦', at: [0, 1.42], range: 3.1, description: 'Lối lát gạch thẳng chạy giữa hai dải thảm đỏ hồng có điểm xanh lam-lục. Khung thép và hai mái dốc phủ trên cả hai sân.' },
  ],
} satisfies RoomLayout

export const martialHall1 = defineRoom({
  ...layout,
  async build() {
    // Canvas and Three.js are browser-only; the server uses the layout above.
    const { buildDojo } = await import('./epsilon-gamma-shared.ts')
    return buildDojo(layout, { mat: 'red', eave: 4.18, posts, benches: [] })
  },
})
