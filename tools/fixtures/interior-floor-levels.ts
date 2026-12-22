import { defineRoom, type RoomLayout } from '../../src/interiors/types.ts'

const layout = {
  id: 'test-floor-levels', name: 'Giảng đường dùng trong kiểm tra', building: 'alpha', floor: 1,
  size: [8, 8, 4.5], walkable: [[-4, -4, 4, 4]], colliders: [],
  spawn: { at: [-1, 0], yaw: 0 }, exit: { at: [-2.8, 0], range: 1 }, seats: [], infoSpots: [],
  floorLevels: [
    { footprint: [-.55, -3, 2.8, 3], height: .3 },
    { footprint: [.7, -3, 2.8, 3], height: .9 },
    { footprint: [-3, 1, -1.5, 3], height: 0, rise: { axis: 'z', to: .6 } },
  ],
} satisfies RoomLayout

export const interiorLevels = defineRoom({
  ...layout,
  async build() {
    const { buildRoom } = await import('../../src/interiors/builder.ts')
    return buildRoom(layout, { floorLevels: {} })
  },
})
