import { deltaDoor, deltaGlassZ as end, deltaSecondFloor, deltaSpan } from '../../world/buildings/delta.ts'
import type { roomArt } from './beta-delta-shared.ts'
import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { atriumArt, atriumStructure, deltaReception, rect } from './beta-delta-shared.ts'

const size = [29, 37, 16.4] as const
const [w, d] = size
const pillars = [-1, 1].flatMap((s) => [
  [s * 5.65, -21.22],
  [s * 2.68, -21.22],
  [s * 5.65, -26.6],
  [s * 3, -31],
  [s * 9.1, -34],
  [s * 9.1, -40.5],
])
const layout = {
  id: 'delta-sanh-chinh',
  name: 'Sảnh chính Delta',
  building: 'delta',
  floor: 1,
  center: [0, (end + d / 2) / 2],
  size: [w, d / 2 - end, size[2]],
  walkable: [rect(w, d), [-5.5, -32, 5.5, -17], [-14.5, end, 14.5, -30]],
  links: [{ room: 'delta-thu-vien', at: [deltaDoor, end + 1], range: 1.7, yaw: Math.PI, label: 'Vào thư viện' }],
  colliders: [
    ...pillars.map(([x, z]) => centered(x, z, 0.62, 0.65, 3.22)),
    ...[-1, 1].flatMap((s) => [
      centered(s * 10, -24.25, 9, 11.5, 3.3),
      centered(s * 10, -18.5, 9, 0.25, 3.3),
      centered(s * 10, -30, 9, 0.25, 3.3),
      centered(s * 13.4, -37, 0.75, 6, 0.82),
    ]),
    centered(0, -25.5, 11.4, 14, deltaSecondFloor, 2.96),
    ...atriumStructure(w, d, false).colliders,
    centered(deltaReception.x, deltaReception.z, deltaReception.w, deltaReception.d, 1.37),
    centered(11.1, 9.03, 0.56, 0.94, 1.36),
    centered(-12.1, 13.09, 0.47, 2.17, 1.73),
    ...[-1, 1].flatMap((s) => [
      centered(s * 12.57, 1.14, 0.75, 0.72, 1.79),
      centered(s * 11.86, 15.05, 0.12, 5.6, 3.02),
      centered(s * 12.7, 11.92, 1.72, 0.12, 3.1),
      centered(s * 12.95, 16.5, 0.53, 0.53, 0.82),
      centered(s * 2.68, -10.85, 0.54, 0.62, 3.22),
      centered(s * 5.65, -10.85, 0.54, 0.62, 3.22),
      centered(s * 2.68, -14.56, 0.54, 0.62, 3.22),
      centered(s * 5.65, -14.56, 0.54, 0.62, 3.22),
      centered(s * 2.68, -18.05, 0.54, 0.62, 3.22),
      centered(s * 5.65, -18.05, 0.54, 0.62, 3.22),
    ]),
  ],
  spawn: { at: [0, 15.77], yaw: Math.PI },
  exit: { at: [0, 17.62], range: 1.67 },
  seats: [],
  infoSpots: [
    infoSpot({
      id: 'delta-library-way',
      name: 'Thư viện Delta · tầng 1 và 2',
      group: 'Sảnh chính Delta',
      at: [0, -16],
      icon: '▤',
      description: 'Đi thẳng qua hành lang tới giếng trời thứ hai, rẽ phải tới cửa kính cạnh quầy mượn trả.',
      range: 3.3,
    }),
    infoSpot({
      id: 'delta-atrium-roof',
      name: 'Giếng trời Delta',
      group: 'Sảnh chính Delta',
      at: [-0.2, 1.9],
      icon: '▦',
      description: 'Mái kính ô vuông và các viền chữ nhật lồng nhau chiếu sáng khu sảnh. Các dải cây xanh rủ xuống sát cạnh mái.',
      range: 2.7,
    }),
    infoSpot({
      id: 'delta-atrium-desk',
      name: 'Quầy vàng cạnh cửa chính',
      group: 'Sảnh chính Delta',
      at: [deltaReception.x - 1.2, deltaReception.z],
      icon: 'ⓘ',
      description: 'Quầy thấp màu vàng nằm bên sảnh kính; hai cột trắng trước cửa có hộp chữa cháy đỏ.',
      range: 2.1,
    }),
  ],
} satisfies RoomLayout

// The colonnade in 62F continues to a second light well, seen in reverse in 63R.
function rearCourt(a: Awaited<ReturnType<typeof roomArt>>) {
  const { box, floor, sign, tube, panelLight, downlight } = a
  const white = 0xe1e3df,
    trim = 0x838e8d
  floor('stone', 0xa89c8c, 3, { x: 0, z: -26.8, w: 11.2, d: 6.4 })
  floor('stone', 0xbdb6a9, 3, { x: 0, z: (end - 30) / 2, w: 29, d: -end - 30 })
  sign(3.6, 0.37, [0, 2.66, -18.25], 'THƯ VIỆN    ↑    LIBRARY', '', 0, '#205953', '#ffffff')
  box(0, 3.15, -27, 11.6, 0.28, 7, 0xb8beba)
  for (const s of [-1, 1]) {
    box(s * 5.65, 1.5, -26.8, 0.24, 3, 6.6, white)
    box(s * 10, 8, -30, 9, 16, 0.2, white)
    box(s * 14.5, 8, -37.7, 0.15, 16, 15.4, white)
    box(s * 13.4, 0.72, -37, 0.75, 0.1, 6, 0xd9a476)
    for (const z of [-39.6, -37, -34.4]) box(s * 13.4, 0.36, z, 0.58, 0.72, 0.13, white)
    for (const z of [-40, -36, -32]) {
      sign(
        3.6,
        2.42,
        [s * 14.38, 1.44, z],
        z === -40 ? 'LUẬT' : z === -36 ? 'THIẾT KẾ' : 'MARKETING',
        'ĐẠI HỌC FPT',
        (-s * Math.PI) / 2,
        z === -40 ? '#b9e3d1' : '#e2e6ec',
        '#374657',
      )
    }
  }
  for (const [x, z] of pillars) box(x, 1.51, z, 0.62, 3.02, 0.65, 0xd8dcd9)
  for (const z of [-25, -28, -31]) {
    for (const x of [-4, 0, 4]) downlight(x, 2.987, z, 0.1)
    for (const x of [-1.85, 1.85]) tube([x, 2.93, -30], [x, 2.93, -23.6], 0.035, 0x983127)
  }
  box(0, 9.6, -30, 11.1, 13, 0.18, white)
  box(0, 11.6, end, 29, 8.4, 0.16, white)
  for (const y of [deltaSecondFloor, 7.56, 11.34, 15.12]) {
    box(0, y - 0.14, -31.5, 18, 0.28, 3.2, 0xb9beb9)
    box(0, y + 0.25, -33.1, 18, 1.02, 0.17, white)
    tube([-9, y + 1, -33.1], [9, y + 1, -33.1], 0.034, trim)
    for (let x = -9; x <= 9; x += 1.5) box(x, y + 0.88, -33.1, 0.03, 0.29, 0.03, trim)
    for (const s of [-1, 1]) {
      box(s * 11.75, y - 0.14, -37.65, 5.5, 0.28, 15.3, 0xb9beb9)
      box(s * 9, y + 0.25, -39.2, 0.17, 1.02, 12.2, white)
      tube([s * 9, y + 1, -45.3], [s * 9, y + 1, -33.1], 0.034, trim)
      box(s * 9, y + 1.75, -37, 0.36, 3.8, 0.39, white)
      if (y < 15)
        for (const x of [2, 6, 10]) {
          box(s * x, y + 1.14, -30.14, 1.37, 2.28, 0.08, 0x815239)
          for (const t of [-1, 1]) box(s * x + t * 0.26, y + 1.5, -30.2, 0.16, 1.23, 0.04, 0x404444)
        }
    }
    for (let x = -8; x <= 8; x += 2) panelLight(x, -31.8, y - 0.44, 0.72, 0.43, false)
  }
  box(0, 16.3, -37.65, 29, 0.18, 15.4, 0xdce9ec, 0, true)
  for (let x = -9; x <= 9; x += 1.5) box(x, 16.1, -39, 0.1, 0.22, 12.6, trim)
  for (let z = -45; z <= -33; z += 1.5) box(0, 16.1, z, 18, 0.22, 0.1, trim)
}

// Keep the multiplayer areas independent, but draw the very same geometry either
// side of the glass. Hall (x,z) = (-library.z, library.x - deltaSpan).
export async function buildDelta(insideLibrary: boolean) {
  const { buildReadingRoom } = await import('./delta-thu-vien.ts')
  const hall = await atriumArt({ ...layout, size, center: undefined }, false, rearCourt)
  const library = await buildReadingRoom().catch((error) => {
    hall.dispose()
    throw error
  })
  const [active, adjacent] = insideLibrary ? [library, hall] : [hall, library]
  const neighbor = adjacent.root
  neighbor.userData.walkSurface = false
  neighbor.rotation.y = ((insideLibrary ? 1 : -1) * Math.PI) / 2
  neighbor.position.set(insideLibrary ? deltaSpan : 0, 0, insideLibrary ? 0 : -deltaSpan)
  for (const child of neighbor.children) if (child.type.endsWith('Light') || child.name === 'Campus sky') child.visible = false
  active.root.add(neighbor)
  return {
    ...active,
    dispose() {
      adjacent.dispose()
      active.dispose()
    },
  }
}

export const deltaMainHall = defineRoom({ ...layout, build: () => buildDelta(false) })
