import { infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { classroomArt, classroomFurniture, rect } from './beta-delta-shared.ts'

const furniture = classroomFurniture(true)
const layout = {
  id: 'beta-phong-hoc-dien-hinh', name: 'Phòng học điển hình (Beta)', building: 'beta', floor: 2,
  size: [10.8, 9.8, 3.16], walkable: [rect(10.8, 9.8)], colliders: furniture.colliders,
  spawn: { at: [4.28, -3.77], yaw: -Math.PI / 2 }, exit: { at: [4.99, -3.79], range: 1.35 }, seats: furniture.seats,
  infoSpots: [
    infoSpot({ id: 'beta-class-board', name: 'Màn hình và bảng kính', group: 'Giảng đường Beta', at: [0, -3.42], icon: '▣', description: 'Màn hình lớn được lắp giữa hai mảng bảng kính có máng để bút và khăn lau.', range: 1.8 }),
    infoSpot({ id: 'beta-class-windows', name: 'Dãy cửa sổ Beta', group: 'Giảng đường Beta', at: [-4.9, .15], icon: '▥', description: 'Dãy kính và rèm cuốn xám nhìn ra những tán cây bao quanh tòa Beta. Bàn học chia hai cụm để chừa lối giữa.', range: 1.8 }),
  ],
} satisfies RoomLayout

export const betaClassroom = defineRoom({ ...layout, build: () => classroomArt(layout, furniture, true) })
