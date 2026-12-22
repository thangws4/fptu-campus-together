import { infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { classroomArt, classroomFurniture, rect } from './beta-delta-shared.ts'

const furniture = classroomFurniture(false)
const layout = {
  id: 'delta-phong-hoc-dien-hinh', name: 'Phòng học điển hình (Delta)', building: 'delta', floor: 2,
  size: [10.8, 9.8, 3.38], walkable: [rect(10.8, 9.8)], colliders: furniture.colliders,
  spawn: { at: [0, 3.92], yaw: Math.PI }, exit: { at: [0, 4.48], range: 1.35 }, seats: furniture.seats,
  infoSpots: [
    infoSpot({ id: 'delta-class-board', name: 'Bảng kính hai bên màn hình', group: 'Giảng đường Delta', at: [0, -3.52], icon: '▣', description: 'Phòng học trong tour có đồng hồ ở giữa, màn hình phẳng và hai bảng kính viết tay.', range: 1.8 }),
    infoSpot({ id: 'delta-class-view', name: 'Dãy bàn cạnh cửa sổ', group: 'Giảng đường Delta', at: [-4.92, .22], icon: '▥', description: 'Rèm cuốn hạ một phần qua các ô kính nhìn sang dãy nhà bên kia. Trần để lộ dầm, điều hòa cassette và các đường ống.', range: 1.8 }),
  ],
} satisfies RoomLayout

export const deltaClassroom = defineRoom({ ...layout, build: () => classroomArt(layout, furniture, false) })
