import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout, type RoomRect } from '../types.ts'
import { atriumArt, atriumStructure, betaBench, betaCourtCenter, betaDrumZ, betaLanding, betaReception, betaStairs, betaVestibuleColumns } from './beta-delta-shared.ts'

const size = [29, 39, 15.75] as const
const [w, d] = size
const halfW = w / 2, halfD = d / 2
const landing: RoomRect[] = [
  [-halfW, 8.53, halfW, halfD],
  [-halfW, -halfD, halfW, -7.37],
  [-halfW, -7.37, -9.13, 8.53],
  [9.13, -7.37, halfW, 8.53],
]
const layout = {
  id: 'beta-sanh-chinh', name: 'Sảnh chính Beta', building: 'beta', floor: 1,
  size, walkable: [[-10.45, -11.32, 10.45, halfD], [-halfW, -10.78, -9.64, 10.85], [9.64, -10.78, halfW, 10.85]],
  floorLevels: landing.map(footprint => ({ footprint, height: betaLanding })),
  colliders: [
    ...atriumStructure(w, d, true).colliders,
    centered(0, betaDrumZ, 1.995, 1.92, 1.58),
    centered(betaBench.x, betaBench.z, betaBench.w, betaBench.d, .87),
    centered(betaReception.x, betaReception.z, betaReception.w, betaReception.d, 1.44),
    ...betaVestibuleColumns.map(([x, z]) => centered(x, z, .75, .79, 3.24)),
    ...[-1, 1].flatMap(s => [
      centered(s * betaStairs.x, betaStairs.z, betaStairs.w, betaStairs.d, 3.24),
      centered(s * 10.48, 14.8, .12, 7.85, 3.09),
      centered(s * 12.4, 11.17, 3.67, .12, 3.09),
      centered(s * 11.13, 19.22, 3.7, .10, 2.84),
      ...[-6.5, -2.15, 6.74].map(z => centered(s * 11.43, z, .12, 3.45, 3.09)),
    ]),
    ...[-10.09, -5.17, 0, 5.17, 10.09].map(x => centered(x, -11.34, 4.48, .12, 3.14)),
  ],
  spawn: { at: [2.35, 7.55], yaw: Math.PI }, exit: { at: [0, 18.58], range: 1.46 },
  seats: [-.65, 0, .65].map((offset, i) => ({
    id: `beta-atrium-bench-${i}`, name: 'Ghế băng xanh', motion: 'sit' as const,
    at: [betaBench.x - .12, .477, betaBench.z + offset] as const, yaw: -Math.PI / 2, stand: [betaBench.x - 1.10, betaBench.z + offset] as const,
  })),
  infoSpots: [
    infoSpot({ id: 'beta-atrium-court', name: 'Bàn cờ dưới giếng trời', group: 'Sảnh chính Beta', at: [0, betaCourtCenter], icon: '◇', description: 'Họa tiết bàn cờ đen trắng hình thoi nằm ngay giữa các đường kẻ sân của sảnh Beta.', range: 2.6 }),
    infoSpot({ id: 'beta-atrium-galleries', name: 'Ba tầng hành lang', group: 'Sảnh chính Beta', at: [6.2, -.3], icon: '▦', description: 'Nhìn lên từ sảnh để thấy các góc ban công uốn cong, tay vịn màu gỗ và mái lấy sáng khung ô.', range: 2.4 }),
  ],
} satisfies RoomLayout

export const betaMainHall = defineRoom({ ...layout, build: () => atriumArt(layout, true) })
