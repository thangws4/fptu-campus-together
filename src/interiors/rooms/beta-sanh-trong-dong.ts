import { infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { betaMainHall } from './beta-sanh-chinh.ts'
import { atriumArt, betaDrumZ } from './beta-delta-shared.ts'

const { building, floor, size, walkable, floorLevels, colliders, exit, seats } = betaMainHall
const layout = {
  // The two menu entries arrive at different points in the same connected building.
  building, floor, size, walkable, floorLevels, colliders, exit, seats,
  id: 'beta-sanh-trong-dong', name: 'Sảnh trống đồng',
  spawn: { at: [.78, 16.55], yaw: Math.PI },
  infoSpots: [
    infoSpot({ id: 'beta-bronze-drum', name: 'Trống đồng tại sảnh Beta', group: 'Tòa Beta', at: [0, betaDrumZ + 1.41], icon: '☀', description: 'Trống đồng có chân loe và mặt trống trang trí ngôi sao nhiều cánh, các vành hình học và chim cách điệu. Hiện vật được đặt trên bục đá đỏ ngay trục vào sảnh.', range: 1.34 }),
    infoSpot({ id: 'beta-vestibule-atrium', name: 'Trục nối sảnh chính', group: 'Tòa Beta', at: [0, 8.98], icon: '◇', description: 'Qua trống đồng là hàng cột tròn trắng và khoảng mở vào sảnh thông tầng Beta, nơi có họa tiết bàn cờ dưới giếng trời.', range: 2.2 }),
  ],
} satisfies RoomLayout

export const betaDrumHall = defineRoom({ ...layout, build: () => atriumArt(layout, true) })
