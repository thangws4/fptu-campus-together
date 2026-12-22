import { buildings, buildingDoors, type BuildingDoor } from '../world/campus-layout.ts'
import { distanceSq, doorRange } from './physics.ts'
import { registeredRooms, type RoomDefinition } from './types.ts'

// Mỗi phòng tự đăng ký bằng defineRoom khi module được import.
import './rooms/alpha-sanh-penrose.ts'
import './rooms/alpha-phong-tuyen-sinh.ts'
import './rooms/alpha-phong-dich-vu-sinh-vien.ts'
import './rooms/alpha-phong-tam-ly.ts'
import './rooms/alpha-khu-trung-bay-linh-vat.ts'
import './rooms/alpha-bao-tang-phong-truyen-thong.ts'
import './rooms/alpha-phong-hop-lon.ts'
import './rooms/beta-sanh-trong-dong.ts'
import './rooms/beta-sanh-chinh.ts'
import './rooms/beta-phong-hoc-dien-hinh.ts'
import './rooms/beta-blackbox.ts'
import './rooms/delta-sanh-chinh.ts'
import './rooms/delta-thu-vien.ts'
import './rooms/delta-phong-hoc-dien-hinh.ts'
import './rooms/delta-trung-tam-khoi-nghiep-nghien-cuu.ts'
import './rooms/delta-phong-thi-nhiem-doi-moi-sang-tao-sap.ts'
import './rooms/delta-phong-hoc-nhac-cu-dan-toc.ts'
import './rooms/alpha-phong-hoc-giat-cap.ts'
import './rooms/alpha-phong-hoc-dien-hinh-30-cho.ts'
import './rooms/alpha-phong-hoc-dien-hinh.ts'
import './rooms/alpha-phong-studio.ts'
import './rooms/alpha-sanh-thiet-ke-do-hoa.ts'
import './rooms/alpha-phong-hoc-thiet-ke-do-hoa.ts'
import './rooms/alpha-phong-lab-1.ts'
import './rooms/epsilon-sanh-chinh.ts'
import './rooms/epsilon-phong-hoc-dien-hinh.ts'
import './rooms/epsilon-phong-dien-an-bo-mon-luat.ts'
import './rooms/gamma-sanh-chinh.ts'
import './rooms/gamma-hoi-truong.ts'
import './rooms/vo-duong-1.ts'
import './rooms/vo-duong-2.ts'
import './rooms/vo-duong-3.ts'
import './rooms/ktx-phong-4-giuong.ts'
import './rooms/ktx-phong-6-giuong.ts'
import './rooms/ktx-khu-giat-la.ts'
import './rooms/khu-dich-vu.ts'
import './rooms/dich-vu-sieu-thi.ts'
import './rooms/dich-vu-hair-salon-nails.ts'
import './rooms/dich-vu-phong-y-te.ts'
import './rooms/dich-vu-phong-thien.ts'

// Link-only rooms (the shops inside Căng tin 1) open from their own frontage, never from a building door menu.
const byBuilding = new Map<string, RoomDefinition[]>()
for (const room of registeredRooms.values()) {
  if (room.linkOnly) continue
  const group = byBuilding.get(room.building)
  if (group) group.push(room)
  else byBuilding.set(room.building, [room])
}
for (const group of byBuilding.values()) group.sort((a, b) => a.floor - b.floor || a.name.localeCompare(b.name, 'vi'))
const roomBuildings = new Set(Array.from(registeredRooms.values(), room => room.building))
const buildingNames = new Map(buildings.filter(b => roomBuildings.has(b.id)).map(b => [b.id, b.label]))

export const getRoom = (area: string) => registeredRooms.get(area)
export const roomsIn = (building: string): readonly RoomDefinition[] => byBuilding.get(building) ?? []
export const buildingName = (building: string) => buildingNames.get(building) ?? building
export const exteriorDoors = buildingDoors.filter(door => byBuilding.has(door.building))

export function closestDoor(x: number, z: number, building?: string, maxRange = doorRange) {
  let closest: BuildingDoor | undefined, best = maxRange ** 2
  for (const door of exteriorDoors) {
    if (building !== undefined && door.building !== building) continue
    const distance = distanceSq(x, z, door.at)
    if (distance <= best) { closest = door; best = distance }
  }
  return closest
}
