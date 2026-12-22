import { centered, groupPart, seeded } from '../kit.ts'
import { buildings, type Point } from '../../world/campus-layout.ts'
import { defineRoom, type Collider, type RoomLayout, type Seat } from '../types.ts'
import type { BufferGeometry, Group, Material } from 'three'
import type { canvasTexture, RoomBox } from '../builder.ts'
import type { RoomModels } from '../../assets/room-models.ts'

type Vec = readonly [number, number, number]
type Part = { at: Vec; size: Vec; color: number; rotation?: Vec }
type Shape = 'box' | 'glow' | 'wood' | 'plaid' | 'linen' | 'round' | 'torus' | 'wire-ring' | 'porcelain'
  | 'sphere' | 'leaf' | 'bowl' | 'shade' | 'glass' | 'door-glass' | 'cylinder'
type Draw = (context: CanvasRenderingContext2D) => void
type Art = {
  T: typeof import('three')
  root: Group
  models: RoomModels
  random: () => number
  add: (type: Shape, x: number, y: number, z: number, w: number, h: number, d: number, color: number, rotation?: Vec) => void
  box: (x: number, y: number, z: number, w: number, h: number, d: number, color: number, turn?: number) => void
  bar: (type: Shape, from: Vec, to: Vec, radius: number, color: number) => void
  graphic: (w: number, h: number, x: number, y: number, z: number, draw: Draw, ry?: number) => void
  tile: (w: number, d: number, x: number, z: number, color: number, gap?: number, y?: number, pavers?: boolean, mosaic?: boolean, grout?: string) => void
  canvasTexture: typeof canvasTexture
  showExteriorSky: () => void
  plane: (w: number, h: number, x: number, y: number, z: number, mat: Material, rx?: number, ry?: number) => void
  finish: () => void
}
type Beds = 4 | 6
type Berth = { side: -1 | 1; x: number; z: number; ladder: -1 | 1 }
const tau = 2 * Math.PI
const white = 0xe4e6e2, steel = 0xa0a9ab, graphite = 0x414b4e, wall = 0xd8d8ce
const pers = [0x334e70, 0xa34f59, 0x548275, 0xd4a050, 0x605383, 0x334345, 0xc47953]
const steelBed = { width: .95, length: 2.04, top: 1.81, bottom: .47, mattress: .11 }
const worktop = { x: 1.492, width: .576, height: .778, chairX: .99, chairHeight: .48, laptopX: 1.355 }
const variants = {
  4: { size: [3.6, 5.38, 3.21], slider: -1.65, split: 2.69,
    berths: [[-1, -.55, 1], [1, -.55, 1], [-1, 1.57, -1], [1, 1.57, -1]] },
  6: { size: [3.68, 9.08, 3.15], slider: -3.35, split: 1.90,
    berths: [[-1, -2.19, -1], [1, -2.19, -1], [1, .11, 1]] },
} as const

function berths(count: Beds): Berth[] {
  return variants[count].berths.map(([side, z, ladder]) => ({ side, x: side * (count === 4 ? 1.29 : 1.32), z, ladder }))
}

function study(bed: Berth) {
  const { side, z, ladder } = bed
  return { locker: z - ladder * .73, desk: z + ladder * .24, chair: z + ladder * .05, side }
}

function studyHasLaptop(room: string, index: number) {
  return (index + Math.floor(seeded(`${room}:study:${index}`)() * 4)) % 3 !== 0
}

function roomLayout(count: Beds, building: string, label: string, code: string): RoomLayout {
  const { size, slider, split } = variants[count], [w, d, h] = size
  const spots: Seat[] = [], colliders: Collider[] = []
  const id = `${building}-phong-${count}-giuong`
  const bedroom = berths(count)
  bedroom.forEach((bed, i) => {
    const { side, x, z, ladder } = bed
    const inner = x - side * .49
    const ladderZ = z + ladder * .78
    const upper = count === 4 ? i + 1 : i * 2 + 2
    const lie = (n: number, height: number, dz: number, standZ: number): Seat => ({
      id: `bed-${n}`, name: `Giường ${n} · ${height > 1 ? 'gác trên' : 'tầng dưới'}`, motion: 'lie',
      at: [x, height + steelBed.mattress, z + dz], yaw: ladder === -1 ? 0 : Math.PI,
      stand: [side * .35, standZ], range: .58,
    })
    spots.push(lie(upper, steelBed.top, ladder * .075, ladderZ))
    colliders.push(centered(inner - side * .024, ladderZ, .075, .39, steelBed.top + .24))
    if (count === 6) {
      spots.push(lie(upper - 1, steelBed.bottom, -ladder * .075, z - ladder * .24))
      colliders.push(centered(x, z, .98, 2.05, steelBed.bottom + .13), centered(x, z, .98, 2.05, steelBed.top + .38, steelBed.top - .08))
    } else {
      const s = study(bed), laptop = studyHasLaptop(id, i)
      spots.push({ id: `chair-${i + 1}`, name: `Ghế bàn học ${i + 1}`, motion: 'sit', pose: laptop ? 'laptop' : 'desk', at: [side * worktop.chairX, worktop.chairHeight, s.chair],
        reach: { forward: (laptop ? worktop.laptopX : worktop.x - worktop.width / 2 + .045) - worktop.chairX,
          height: worktop.height - worktop.chairHeight + (laptop ? .028 : 0) },
        yaw: side * Math.PI / 2, stand: [side * .34, s.chair - ladder * .02], range: .5 })
      colliders.push(centered(x, z, 1.0, 2.05, steelBed.top + .35, steelBed.top - .08),
        centered(side * 1.42, s.locker, .65, .52, 1.70), centered(side * worktop.x, s.desk, worktop.width, 1.49, worktop.height, worktop.height - .054),
        centered(side * worktop.chairX, s.chair, .46, .46, .89))
    }
  })
  // The middle slider bay is kept clear, while the fixed side leaves and posts remain solid.
  for (const side of [-1, 1]) colliders.push(centered(side * (w / 4 + .325), slider, w / 2 - .65, .10, 2.68))
  colliders.push(centered(0, -d / 2 + .10, w, .15, 1.18), centered(w / 2 - .28, slider - .59, .40, .48, .51))
  if (count === 6) colliders.push(
    centered(-1.52, .40, .60, 2.05, 1.99),
    centered(-1.25, split, 1.18, .14, h), centered(1.25, split, 1.18, .14, h), centered(-.61, split - .65, .13, 1.28, 2.42),
    centered(1.52, 2.39, .62, .79, .91), centered(1.52, 4.02, .62, .87, .91),
    centered(-1.30, 3.40, 1.08, .11, h), centered(-.76, 4.45, .10, .17, h),
    centered(-1.55, 4.17, .49, .63, .82), centered(-1.67, 2.66, .32, .93, 1.03),
  )
  return {
    id, name: `${code} · Phòng ${count} giường`, building, floor: 1, size,
    walkable: [[-w / 2, -d / 2, w / 2, d / 2]], colliders, seats: spots,
    spawn: { at: count === 4 ? [0, 1.06] : [.18, 3.21], yaw: Math.PI },
    exit: { at: count === 4 ? [0, 2.47] : [1.43, 3.23], range: count === 4 ? .55 : .74 },
    infoSpots: [
      { id: `${id}-beds`, name: count === 4 ? 'Giường gác & bàn học' : 'Phòng sáu giường', group: label, icon: '▤',
        at: [0, count === 4 ? .20 : -.65], range: 1.04, description: count === 4
          ? 'Mẫu phòng bốn giường trong tour: bốn gác đơn khung thép trắng; dưới mỗi gác là bàn, hai kệ treo và tủ riêng.'
          : 'Mẫu phòng sáu giường trong tour: ba khung giường tầng đôi, ngăn chứa có khóa dưới giường và sáu ngăn tủ thép gần cửa.' },
      { id: `${id}-balcony`, name: 'Ban công ký túc xá', group: label, icon: '☀',
        at: [0, slider - .43], range: .88, description: 'Cửa kính cao có ô sáng phía trên. Rèm kéo về hai bên; phía ngoài là lô gia hẹp có lan can nhìn ra sân cây giữa các tòa.' },
      ...(count === 6 ? [{ id: `${id}-wash`, name: 'Tiền phòng & bệ rửa', group: label, icon: '◈',
        at: [.12, 3.78] as Point, range: 1.12, description: 'Phía cửa vào là khu vệ sinh: hai bệ rửa mặt đá tối có gương, tách hai bên cửa gỗ.' }] : []),
    ],
  }
}

export function registerDormRooms(count: Beds) {
  for (const { id, label, trim, style } of buildings) {
    if (style !== 'dorm') continue
    const code = `${label.at(-1)}-${count === 4 ? '104' : '106'}`
    const layout = roomLayout(count, id, label, code)
    defineRoom({ ...layout, build: () => buildDorm(layout, count, label, code, trim) })
  }
}

export async function dormArt(root: Group, seed: string): Promise<Art> {
  // The registry runs in both Node and the browser; geometry modules are loaded only by build().
  const [T, { instanceRoomBoxes, instanceBatch, canvasTexture, exteriorSky }, { RoundedBoxGeometry }, { RoomModels }] = await Promise.all([
    import('three'), import('../builder.ts'), import('three/addons/geometries/RoundedBoxGeometry.js'), import('../../assets/room-models.ts'),
  ])
  const random = seeded(seed), models = new RoomModels()
  const boxes: RoomBox[] = [], glow: RoomBox[] = []
  const groups = new Map<Shape, Part[]>()
  const up = new T.Vector3(0, 1, 0), direction = new T.Vector3(), orientation = new T.Quaternion(), angles = new T.Euler()
  function add(type: Shape, x: number, y: number, z: number, w: number, h: number, d: number, color: number, rotation?: Vec) {
    if (type === 'box' || type === 'glow') {
      const batch = type === 'glow' ? glow : boxes
      batch.push({ at: [x, y, z], size: [w, h, d], color, turn: rotation?.[1] })
    } else {
      groupPart(groups, type, { at: [x, y, z], size: [w, h, d], color, rotation })
    }
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, turn = 0) {
    boxes.push({ at: [x, y, z], size: [w, h, d], color, turn })
  }
  function plane(w: number, h: number, x: number, y: number, z: number, mat: Material, rx = 0, ry = 0) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat)
    mesh.position.set(x, y, z); mesh.rotation.set(rx, ry, 0)
    root.add(mesh)
  }
  function graphic(w: number, h: number, x: number, y: number, z: number, draw: Draw, ry = 0) {
    plane(w, h, x, y, z, new T.MeshBasicMaterial({ map: canvasTexture(512, 256, draw) }), 0, ry)
  }
  function tile(w: number, d: number, x: number, z: number, color: number, gap = .43, y = .006, pavers = false, mosaic = false, grout = '#99988f') {
    const tiles = seeded('dorm tile'); const size = 256
    const tex = canvasTexture(size, size, c => {
      c.fillStyle = pavers ? '#575144' : grout; c.fillRect(0, 0, size, size)
      for (let j = -1; j < 4; j++) for (let i = -1; i < 4; i++) {
        const x = i * 64 + (pavers && j % 2 ? 32 : 0), y = j * 64
        const base = mosaic ? (Math.abs(i + j) % 2 ? 130 : 246) : (pavers ? 177 : 232) + Math.floor(tiles() * 17)
        c.fillStyle = `rgb(${base},${base},${base})`
        if (!pavers) c.fillRect(x + 1, y + 1, 62, 62)
        else {
          c.beginPath(); c.moveTo(x + 3, y + 2); c.lineTo(x + 60, y + 2)
          c.lineTo(x + 61, y + 17); c.lineTo(x + 55, y + 33); c.lineTo(x + 61, y + 47); c.lineTo(x + 60, y + 62)
          c.lineTo(x + 3, y + 62); c.lineTo(x + 2, y + 47); c.lineTo(x + 8, y + 31); c.lineTo(x + 2, y + 17); c.closePath(); c.fill()
        }
      }
      for (let i = 0; i < 2200; i++) {
        c.fillStyle = i % 2 ? '#ffffff20' : '#322e2723'; c.fillRect(tiles() * size, tiles() * size, 1 + tiles() * 2, 1)
      }
    })
    tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(w / ((pavers ? 2 : 4) * gap), d / (4 * gap))
    plane(w, d, x, y, z, new T.MeshPhongMaterial({ color, map: tex, shininess: pavers ? 2 : 14, specular: 0x252528 }), -Math.PI / 2)
  }
  function bar(type: Shape, from: Vec, to: Vec, radius: number, color: number) {
    direction.set(to[0] - from[0], to[1] - from[1], to[2] - from[2])
    const length = direction.length()
    angles.setFromQuaternion(orientation.setFromUnitVectors(up, direction.multiplyScalar(1 / length)))
    add(type, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2,
      radius, length, radius, color, [angles.x, angles.y, angles.z])
  }
  function woodTexture() {
    return canvasTexture(256, 256, c => {
      const grain = seeded('veneer'); c.fillStyle = '#e6d9c7'; c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 170; i++) {
        const x = grain() * 256, swing = (grain() - .5) * 20
        c.strokeStyle = i % 4 ? `rgba(91,62,45,${grain() * .16})` : '#fff5db75'
        c.lineWidth = .3 + grain() * 1.9; c.beginPath(); c.moveTo(x, -4)
        c.bezierCurveTo(x - swing, 75, x + swing * 2, 143, x + swing / 2, 260); c.stroke()
      }
    })
  }
  function fabricTexture(plaid: boolean) {
    return canvasTexture(128, 128, c => {
      const thread = seeded('fabric'); c.fillStyle = '#eeeae3'; c.fillRect(0, 0, 128, 128)
      if (plaid) {
        for (const [p, w, a] of [[0, 30, .25], [37, 12, .19], [54, 27, .18], [104, 5, .30]]) {
          c.fillStyle = `rgba(47,67,91,${a})`; c.fillRect(p, 0, w, 128); c.fillRect(0, p, 128, w)
        }
      }
      for (let i = 0; i < 1750; i++) {
        c.fillStyle = i % 2 ? '#ffffff35' : '#302b2729'; c.fillRect(thread() * 128, thread() * 128, 1.8, 1)
      }
    })
  }
  function finish() {
    if (boxes.length) root.add(instanceRoomBoxes(boxes))
    if (glow.length) root.add(instanceRoomBoxes(glow, true))
    for (const [name, parts] of groups) {
      let geometry: BufferGeometry, material: Material
      if (name === 'wood') {
        geometry = new T.BoxGeometry(); material = new T.MeshPhongMaterial({ map: woodTexture(), shininess: 10, specular: 0x22201e })
      } else if (name === 'plaid' || name === 'linen' || name === 'round') {
        geometry = new RoundedBoxGeometry(1, 1, 1, 2, name === 'linen' ? .23 : .13)
        material = new T.MeshLambertMaterial({ map: name === 'round' ? null : fabricTexture(name === 'plaid') })
      } else if (name === 'torus' || name === 'wire-ring' || name === 'porcelain') {
        geometry = new T.TorusGeometry(1, name === 'wire-ring' ? .013 : name === 'porcelain' ? .095 : .08, 8, 36)
        material = new T.MeshPhongMaterial({ shininess: 58, specular: 0x868b8b })
      } else if (name === 'sphere' || name === 'leaf' || name === 'bowl') {
        geometry = name === 'bowl' ? new T.SphereGeometry(1, 24, 9, 0, tau, Math.PI / 2, Math.PI / 2) : new T.SphereGeometry(1, name === 'leaf' ? 9 : 12, 8)
        material = new T.MeshLambertMaterial({ side: name === 'bowl' ? T.DoubleSide : T.FrontSide })
      } else if (name === 'shade') {
        geometry = new T.CylinderGeometry(.54, 1, 1, 14); material = new T.MeshLambertMaterial()
      } else if (name === 'glass') {
        geometry = new T.PlaneGeometry(); material = new T.MeshBasicMaterial({ transparent: true, opacity: .19, depthWrite: false, side: T.DoubleSide, forceSinglePass: true })
      } else if (name === 'door-glass') {
        geometry = new T.CylinderGeometry(1, 1, 1, 32); material = new T.MeshPhongMaterial({ shininess: 115, specular: 0x9babae })
      } else {
        geometry = new T.CylinderGeometry(1, 1, 1, 10); material = new T.MeshLambertMaterial()
      }
      const mesh = instanceBatch(geometry, material, parts, (pose, { at, size, color, rotation }) => {
        pose.position.set(...at); pose.scale.set(...size)
        if (rotation) pose.rotation.set(...rotation)
        else pose.rotation.set(0, 0, 0)
        return color
      })
      mesh.name = name; root.add(mesh)
    }
  }
  return { T, root, random, add, box, bar, graphic, tile, canvasTexture, plane, finish, models, showExteriorSky: () => exteriorSky(root) }
}

function timberDoor(a: Art, x: number, z: number, width: number, yaw: number, vent = false, open = false, mutedWood = false) {
  const { add, box } = a, s = Math.sin(yaw), c = Math.cos(yaw), height = 2.48
  const frame = (u: number, y: number, v: number, w: number, h: number, d: number, color: number) =>
    box(x + u * c + v * s, y, z - u * s + v * c, w, h, d, color, yaw)
  for (const side of [-1, 1]) frame(side * width / 2, height / 2, 0, .072, height, .17, mutedWood ? 0x937457 : 0xa66d36)
  frame(0, height, 0, width + .065, .085, .17, mutedWood ? 0x927355 : 0xa36a32)
  const turn = open ? yaw + Math.PI * .48 : yaw
  const hingeX = x - c * (width - .08) / 2, hingeZ = z + s * (width - .08) / 2
  const face = (u: number, y: number, v: number, w: number, h: number, d: number, color: number, type: Shape = 'box') =>
    add(type, hingeX + u * Math.cos(turn) + v * Math.sin(turn), y, hingeZ - u * Math.sin(turn) + v * Math.cos(turn), w, h, d, color, [0, turn, 0])
  const panel = width - .08
  face(panel / 2, 1.218, 0, panel, 2.406, .062, mutedWood ? 0x94653c : 0xbc792e, 'wood')
  for (const side of [-1, 1]) {
    const dst = side * .039
    face(panel - .085, 1.00, dst, .041, .16, .017, steel)
    face(panel - .136, 1.026, dst + side * .017, .114, .024, .031, 0xc7cdca)
    if (vent) {
      face(panel / 2, 2.06, dst, panel - .21, .40, .027, 0x754622)
      for (let i = 0; i < 8; i++) face(panel / 2, 1.89 + i * .045, dst + side * .009, panel - .24, .028, .03, 0xa66832)
    }
  }
}

function roomNumber(a: Art, x: number, y: number, z: number, yaw: number, label: string, code: string, trim: number) {
  const { box, graphic } = a, hex = `#${trim.toString(16).padStart(6, '0')}`
  box(x, y, z, .58, .26, .024, trim, yaw)
  graphic(.557, .24, x + Math.sin(yaw) * .015, y, z + Math.cos(yaw) * .015, c => {
    c.fillStyle = hex; c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#fcf6e7'; c.fillRect(19, 22, 474, 212)
    c.textAlign = 'center'; c.fillStyle = '#26313b'; c.font = '700 39px system-ui'; c.fillText(`FPT · ${label}`, 256, 85)
    c.font = '800 106px system-ui'; c.fillText(code, 256, 199)
  }, yaw)
}

function tubeLight(a: Art, x: number, h: number, z: number, alongZ: boolean, length = 1.23) {
  const { box, add } = a, turn = alongZ ? Math.PI / 2 : 0
  box(x, h - .027, z, length + .09, .053, .18, 0xc6c9c4, turn)
  for (const n of [-.044, .044]) {
    add('glow', alongZ ? x + n : x, h - .062, alongZ ? z : z + n, length, .029, .032, 0xfffcf3, [0, turn, 0])
    for (const s of [-1, 1]) box(alongZ ? x + n : x + s * length / 2, h - .060, alongZ ? z + s * length / 2 : z + n, .041, .067, .044, white)
  }
}

function fan(a: Art, z: number, h: number) {
  const { add, bar } = a, y = h - .21
  add('cylinder', 0, h - .025, z, .10, .046, .10, 0xdadcd7)
  add('cylinder', 0, y + .08, z, .078, .20, .078, 0x737f80)
  for (const [r, dy] of [[.25, .018], [.23, -.065], [.194, -.084], [.145, -.087], [.096, -.085]])
    add('wire-ring', 0, y + dy, z, r, r, .27, steel, [Math.PI / 2, 0, 0])
  for (let i = 0; i < 18; i++) {
    const angle = i * tau / 18, x = Math.sin(angle), zz = Math.cos(angle)
    bar('cylinder', [x * .065, y - .087, z + zz * .065], [x * .248, y + .017, z + zz * .248], .003, steel)
    if (i % 6 === 0) add('sphere', x * .125, y - .025, z + zz * .125, .054, .011, .105, 0x626a69, [0, angle + .42, 0])
  }
  add('cylinder', 0, y - .077, z, .063, .046, .063, 0xcbd0ce)
  add('cylinder', -.35, h - .016, z + .45, .048, .029, .048, 0xe5e4da)
}

function balcony(a: Art, count: Beds, trim: number) {
  const { T, add, box, bar, showExteriorSky, random } = a
  const { size: [w, d, h], slider: z } = variants[count], rail = -d / 2 + .075
  const frame = count === 4 ? 0x888e8d : 0x363c3d, curtain = count === 4 ? 0xc1974c : 0xc0ad8b
  box(0, .018, z, w - .16, .04, .105, frame)
  box(0, 2.19, z, w - .16, .053, .115, frame)
  box(0, 2.63, z, w - .16, .065, .115, frame)
  for (const x of [-w / 2 + .13, -.655, .655, w / 2 - .13]) box(x, 1.333, z, .052, 2.65, .12, frame)
  for (const s of [-1, 1]) {
    const x = s * (w / 4 + .29)
    add('glass', x, 1.1, z, w / 2 - .72, 2.14, 1, 0x99cad4)
    box(s * .710, 1.00, z + .057, .018, .19, .039, steel)
    const start = s * (w / 2 - .13)
    for (let i = 0; i < 12; i++) {
      const xx = start - s * i * .054, tone = new T.Color(curtain).multiplyScalar(.69 + .25 * (i % 3)).getHex()
      add('cylinder', xx, 1.36, z + .105 + Math.sin(i * 1.9) * .028, .043, 2.57 - (i % 3) * .029, .048, tone)
      add('wire-ring', xx, 2.663, z + .105, .018, .022, .018, steel, [0, Math.PI / 2, 0])
    }
  }
  add('glass', 0, 2.41, z, w - .28, .40, 1, 0xb8d5d3)
  bar('cylinder', [-w / 2 + .07, 2.69, z + .107], [w / 2 - .07, 2.69, z + .107], .014, 0xc0c6c3)
  add('round', 0, h - .26, z + .12, 1.01, .285, .223, 0xf3f2e9)
  box(0, h - .365, z + .244, .84, .053, .021, 0x596064)
  for (let i = 0; i < 3; i++) box(0, h - .388 + i * .018, z + .257, .79, .009, .012, 0xaeb6b5)
  box(.36, h - .23, z + .234, .098, .035, .009, 0x79ada2)
  box(0, .11, rail, w, .22, .16, 0xbbbbb2)
  for (const y of [.292, .66, 1.142]) box(0, y, rail + .024, w, .040, .057, steel)
  for (let x = -w / 2 + .09; x < w / 2; x += .149) box(x, .72, rail, .020, .86, .022, 0xc1c8c6)
  box(w / 2 - .28, .277, z - .59, .40, .47, .48, 0xe3e5df)
  add('wire-ring', w / 2 - .28, .285, z - .339, .158, .155, .08, steel)
  add('door-glass', w / 2 - .28, .285, z - .345, .132, .02, .132, 0x606e67, [Math.PI / 2, 0, 0])
  for (let i = -4; i <= 4; i++) box(w / 2 - .28, .286 + i * .027, z - .332, .206, .008, .014, steel)
  const rod = rail + .37
  bar('cylinder', [-1.61, 2.56, rod], [1.61, 2.56, rod], .014, steel)
  for (const [index, x] of [-1.13, -.79, .94].entries()) {
    const y = 2.28 - index * .038
    add('linen', x, y, rod, .25 + index * .036, .49 - index * .048, .026, index === 1 ? 0xf0ece5 : index === 2 ? trim : 0x6b8ca7)
    box(x, y + .245 - index * .024, rod + .013, .041, .06, .036, index ? 0xb3a764 : 0xb7775b)
  }

  // The outdoor scene is culled by the area switch. A small, independent courtyard vista sits behind the rail.
  showExteriorSky()
  box(0, -.86, rail - 7, 26, .16, 15, 0x72905e)
  box(0, -.758, rail - 4.8, 24, .08, 1.55, 0xa7a090)
  const facadeZ = rail - 9
  box(-2.4, 4.15, facadeZ, 13, 10.1, .35, 0xd1d9d6)
  box(-8.8, 4.15, facadeZ + .23, .5, 10.1, .12, trim)
  for (let floor = 0; floor < 4; floor++) for (let bay = 0; bay < 8; bay++) {
    const xx = -8.1 + bay * 1.58, y = .63 + floor * 2.4
    box(xx, y, facadeZ + .21, 1.24, 1.53, .075, (bay + floor) % 2 ? 0x607782 : 0x748c91)
    box(xx, y, facadeZ + .255, .05, 1.52, .035, 0xadbcb9)
    box(xx, y - .77, facadeZ + .38, 1.36, .11, .43, 0xe6ebea)
    for (let i = -4; i <= 4; i++) box(xx + i * .139, y - .45, facadeZ + .57, .021, .58, .025, 0xaebdb6)
    box(xx, y - .15, facadeZ + .58, 1.27, .037, .04, 0x96aaa2)
  }
  for (const [i, x] of [-4.1, -2.1, 2.55, 4.2, 6.6].entries()) {
    const treeZ = rail - 2.6 - i % 3 * 1.25
    bar('cylinder', [x, -.8, treeZ], [x + .2, 4.30, treeZ], .12, 0x796449)
    for (let k = 0; k < 15; k++) {
      const xx = x + (random() - .5) * 2.6, y = 2.26 + random() * 3.6, zz = treeZ + (random() - .5) * 1.65
      if (k % 3 === 0) bar('cylinder', [x + .1, y - .82, treeZ], [xx, y, zz], .028, 0x796449)
      add('leaf', xx, y, zz, .65 + random() * .5, .36 + random() * .45, .63, (k % 3 === 0 ? 0x68843b : k % 3 === 1 ? 0x829f53 : 0x507d45))
    }
  }
}

function lockerFace(a: Art, x: number, y: number, z: number, side: number, w: number, h: number, color = 0xe1e3de) {
  const { box, add } = a
  box(x, y, z, .020, h, w, color)
  const face = x - side * .014, handle = z - .28 * w
  box(face, y + .02, handle, .013, .109, .035, 0x647172)
  box(face - side * .011, y + .021, handle, .009, .08, .019, 0x353d40)
  box(face - side * .025, y - .075, handle - .009, .028, .040, .037, h > .6 ? 0xb7a05b : 0x48505a)
  add('wire-ring', face - side * .021, y - .049, handle - .009, .014, .016, .015, steel, [0, Math.PI / 2, 0])
  for (let i = 0; i < (h > .6 ? 6 : 3); i++)
    box(face, y - h * .22 + i * .023, z + w * .16, .011, .008, w * .24, 0x9da6a4)
}

function plush(a: Art, x: number, y: number, z: number, fur: number) {
  const { add } = a
  add('sphere', x, y + .079, z, .067, .081, .053, fur)
  add('sphere', x, y + .17, z, .061, .055, .052, fur)
  for (const s of [-1, 1]) {
    add('sphere', x + s * .043, y + .212, z, .025, .026, .019, fur)
    add('sphere', x + s * .038, y + .029, z + .033, .033, .029, .045, fur)
    add('sphere', x + s * .065, y + .090, z + .003, .024, .041, .024, fur)
    add('sphere', x + s * .019, y + .175, z + .049, .006, .007, .006, 0x362b2b)
  }
  add('sphere', x, y + .153, z + .046, .025, .019, .019, 0xe1c79c)
  add('sphere', x, y + .162, z + .063, .008, .006, .005, 0x534038)
}

function bag(a: Art, x: number, y: number, z: number, color: number) {
  const { add, box } = a
  add('round', x, y + .165, z, .22, .33, .128, color)
  add('round', x, y + .099, z + .064, .189, .166, .043, color)
  for (const side of [-1, 1]) box(x + .065 * side, y + .168, z - .063, .032, .255, .014, 0x354046)
  add('wire-ring', x, y + .34, z, .039, .024, .05, 0x443c3c)
  box(x, y + .137, z + .086, .14, .008, .012, 0x303337)
}

function loftStudy(a: Art, bed: Berth, index: number, trim: number, hasLaptop: boolean) {
  const { add, box, bar, random } = a, { locker, desk, chair, side } = study(bed)
  const yTop = worktop.height, orange = 0xd94a20
  box(side * 1.43, .845, locker, .674, 1.69, .53, 0xd4d7d4)
  lockerFace(a, side * 1.078, 1.044, locker, side, .492, 1.223)
  lockerFace(a, side * 1.078, .194, locker, side, .492, .365)
  add('cylinder', side * 1.06, 1.44, locker + .10, .038, .009, .038, trim, [0, 0, Math.PI / 2])
  add('wood', side * worktop.x, yTop - .027, desk, worktop.width, .054, 1.492, 0x8d6242)
  for (const y of [1.135, 1.46]) {
    add('wood', side * 1.597, y, desk, .365, .037, 1.491, 0x876650)
    for (const t of [-.63, .63]) box(side * 1.633, y - .049, desk + t, .21, .067, .036, white)
  }
  box(side * 1.58, .349, desk + bed.ladder * .56, .43, .70, .31, 0xd6d9d5)
  lockerFace(a, side * 1.356, .355, desk + bed.ladder * .56, side, .285, .624)
  box(side * 1.792, yTop + .10, desk - bed.ladder * .54, .014, .072, .12, 0xfaf9ef)
  for (const t of [-.025, .025]) box(side * 1.78, yTop + .10, desk - bed.ladder * .54 + t, .011, .020, .011, steel)
  const x = side * worktop.chairX
  add('round', x, .461, chair, .404, .045, .413, orange)
  add('round', x - side * .181, .692, chair, .064, .327, .429, orange, [0, 0, side * .18])
  for (const s of [-1, 1]) {
    const z = chair + s * .173
    bar('cylinder', [x - side * .20, .04, z + s * .04], [x - side * .12, .493, z], .012, 0xc5d0d0)
    bar('cylinder', [x + side * .207, .039, z + s * .028], [x + side * .146, .47, z], .012, 0xc5d0d0)
    bar('cylinder', [x - side * .19, .041, z + s * .035], [x + side * .20, .041, z + s * .028], .010, steel)
    for (const f of [-.19, .20]) box(x + side * f, .025, z + s * .034, .048, .025, .042, graphite)
  }
  const lampZ = desk - bed.ladder * .55
  const lampColor = index % 2 ? 0x318a8e : 0xe8e8dc
  add('cylinder', side * 1.507, yTop + .021, lampZ, .080, .035, .080, lampColor)
  bar('cylinder', [side * 1.53, yTop + .027, lampZ], [side * 1.56, yTop + .254, lampZ], .013, steel)
  bar('cylinder', [side * 1.56, yTop + .254, lampZ], [side * 1.47, yTop + .272, lampZ + .035], .013, steel)
  add('shade', side * 1.461, yTop + .234, lampZ + .048, .055, .093, .062, lampColor, [0, 0, -side * .29])
  const shelfZ = desk + bed.ladder * (.34 + random() * .13)
  for (let i = 0, n = 2 + Math.floor(random() * 5); i < n; i++) {
    const z = shelfZ - bed.ladder * i * .041, h = .124 + random() * .081
    box(side * 1.65, 1.155 + h / 2, z, .138, h, .035, pers[Math.floor(random() * pers.length)])
    box(side * 1.577, 1.158 + h * .55, z, .009, .062, .018, 0xe1d4ba)
  }
  const accent = pers[Math.floor(random() * pers.length)]
  if (hasLaptop) {
    const z = chair
    box(side * worktop.laptopX, yTop + .011, z, .204, .021, .29, graphite)
    box(side * worktop.laptopX, yTop + .024, z, .138, .008, .244, 0x788088)
    add('round', side * (worktop.laptopX + .105), yTop + .109, z, .028, .183, .294, 0x333d48, [0, 0, -side * .17])
    add('round', side * (worktop.laptopX + .089), yTop + .112, z, .015, .158, .265, 0x6e8598, [0, 0, -side * .17])
  } else {
    box(side * 1.44, yTop + .018, desk, .164, .034, .224, accent)
    box(side * 1.432, yTop + .019, desk, .143, .023, .219, 0xece1cf)
  }
  if (random() > .34) bag(a, side * 1.59, .012, chair - bed.ladder * .29, accent)
  add('cylinder', side * 1.58, 1.54, desk - bed.ladder * .34, .039, .124, .039, accent)
  add('cylinder', side * 1.58, 1.613, desk - bed.ladder * .34, .028, .027, .028, white)
}

function bedFrame(a: Art, count: Beds, bed: Berth, index: number, trim: number) {
  const { add, box, bar, random } = a
  const { side, x, z, ladder } = bed
  const { width, length, top, bottom, mattress } = steelBed
  const inner = x - side * .49, ladderZ = z + ladder * .78
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const xx = x + sx * width / 2, zz = z + sz * length / 2
    box(xx, 1.067, zz, .044, 2.134, .049, white)
    box(xx, .025, zz, .053, .048, .056, graphite)
  }
  for (const y of count === 4 ? [top] : [bottom, top]) {
    for (const s of [-1, 1]) {
      box(x + s * width / 2, y - .037, z, .047, .095, length, white)
      box(x, y - .037, z + s * length / 2, width, .096, .048, white)
      for (const t of [-.28, .28]) box(x + t, y - .062, z + s * .984, .11, .064, .057, white)
    }
    add('wood', x, y - .029, z, width - .07, .051, length - .075, 0xa8774d)
    for (const t of [-.81, -.52, -.23, .06, .35, .64, .88]) box(x, y - .061, z + t, width - .06, .034, .039, 0xd9ded7)
    const j = Math.floor(random() * 4), plaid = j < (count === 6 ? 3 : 2)
    const fabric = plaid ? 'plaid' : 'linen'
    const fabricColor = plaid ? [0x89b7d1, 0xb0c7d5, 0x91a4bb][j % 3] : [0xf4f0df, 0xd7e3e4, 0xd7d4c9][(index + j) % 3]
    add(fabric, x, y + mattress / 2, z, width - .065, mattress, length - .059, fabricColor)
    add('linen', x, y + mattress + .052, z + ladder * .735, .58, .11, .35, plaid ? 0xaec9e3 : 0xefeee5, [0, (random() - .5) * .18, 0])
    add(plaid ? 'linen' : 'plaid', x, y + mattress + .026, z - ladder * .65, .81, .074, .56, random() < .32 ? 0x9bb1c8 : pers[Math.floor(random() * pers.length)])
    add('linen', inner + side * .067, y + mattress - .025, z - ladder * .65, .057, .182, .54, 0xa7b8c1)
    if (y === top) {
      const start = z - ladder * .94, end = z + ladder * .51, dy = y + .31
      for (const xx of [inner, x + side * .475]) {
        bar('cylinder', [xx, dy, start + ladder * .075], [xx, dy, end - ladder * .075], .021, white)
        for (const zt of [start, end]) {
          const dir = zt === start ? ladder : -ladder
          bar('cylinder', [xx, y, zt], [xx, dy - .082, zt], .021, white)
          bar('cylinder', [xx, dy - .082, zt], [xx, dy - .028, zt + dir * .023], .022, white)
          bar('cylinder', [xx, dy - .028, zt + dir * .023], [xx, dy, zt + dir * .075], .022, white)
        }
        box(xx, y + .154, z - ladder * .25, .039, .292, .027, white)
      }
      box(inner - side * .027, y - .04, z - ladder * .70, .009, .041, .127, trim)
    }
    if ((index + j) % 3 === 0) plush(a, x + side * .25, y + mattress, z + ladder * .54, j % 2 ? 0xc9966a : 0xb7a180)
  }
  for (const s of [-1, 1]) {
    const zz = ladderZ + s * .174
    box(inner - side * .032, (top + .10) / 2, zz, .041, top + .10, .048, white)
    box(inner - side * .034, .026, zz, .051, .05, .056, graphite)
  }
  for (let i = 1; i <= 6; i++) box(inner - side * .036, i * .278, ladderZ, .048, .032, .341, white)
}

function bunkStorage(a: Art, bed: Berth, index: number) {
  const { add, box, bar } = a, { side, x, z, ladder } = bed
  const inner = x - side * .49, curtainTop = steelBed.top - .115
  box(x, .225, z, .87, .40, 1.91, 0xc6cac7)
  for (const dz of [-.60, 0, .60]) lockerFace(a, inner + side * .034, .222, z + dz, side, .563, .349)
  if (!index || index === 2) {
    bar('cylinder', [x + side * .395, curtainTop, z + ladder * .934], [inner, curtainTop, z + ladder * .934], .013, steel)
    for (let i = 0; i < 8; i++) add('cylinder', x + side * (.40 - .049 * i), 1.149, z + ladder * (.929 + .022 * Math.sin(i)),
      .032, .99, .035, i % 2 ? 0xc8ad76 : 0xe3cf9b)
  }
}

function vestibule(a: Art, trim: number, label: string, code: string, h: number, east: number, south: number) {
  const { T, add, box, bar, graphic, tile, plane, canvasTexture } = a
  const z = variants[6].split
  for (const sign of [-1, 1]) box(sign * 1.25, h / 2, z, 1.18, h, .134, wall)
  box(0, (2.53 + h) / 2, z, 1.45, h - 2.53, .134, wall)
  timberDoor(a, 0, z + .01, 1.37, 0, true, true, true)
  // A closed, louvered leaf at the captured blind end and the edge of the tiled WC.
  timberDoor(a, .03, south - .055, .91, Math.PI, true, false, true)
  box(-1.30, h / 2, 3.4, 1.08, h, .11, wall)
  box(-.76, h / 2, 4.45, .10, h, .17, wall)
  box(-.76, (2.30 + h) / 2, 3.96, .10, h - 2.30, 1.12, wall)
  for (const t of [3.48, 4.34]) box(-.76, 1.15, t, .12, 2.30, .045, graphite)
  tile(1.04, 1.10, -1.30, 3.96, 0xbcb8b0, .095, .012, false, true)
  for (let i = 0; i < 5; i++) {
    const y = .24 + i * .46
    box(-1.823, y, 3.962, .022, .449, 1.092, 0xe3e4e5)
    for (const xx of [-1.55, -1.03]) box(xx, y, south - .017, .50, .449, .023, 0xe3e4e5)
  }
  add('round', -1.712, .62, 4.19, .195, .383, .374, 0xf3f1e7)
  add('round', -1.462, .205, 4.18, .35, .39, .314, 0xf1eee6)
  add('porcelain', -1.41, .407, 4.18, .23, .168, .090, 0xf0f0e9, [Math.PI / 2, 0, 0])
  add('bowl', -1.41, .404, 4.18, .22, .094, .15, 0xa9bcc4)
  bar('cylinder', [-1.799, .83, 3.72], [-1.799, 2.03, 3.72], .012, steel)
  bar('cylinder', [-1.799, 2.03, 3.72], [-1.619, 2.03, 3.72], .014, steel)
  add('cylinder', -1.601, 2.013, 3.72, .051, .025, .051, steel)
  add('glow', -1.32, h - .048, 3.97, .22, .035, .22, 0xfffcf7)

  // Sink worktops leave a true oval cutout, sharing static trim, rim and bowl instance batches.
  const basinZs = [2.39, 4.02]
  const stone = new T.MeshPhongMaterial({ color: 0x3c4249, shininess: 65, specular: 0x69737d })
  const mirror = new T.MeshBasicMaterial({ map: canvasTexture(256, 128, c => {
    const light = c.createLinearGradient(0, 128, 256, 0)
    light.addColorStop(0, '#8fa5ad'); light.addColorStop(.53, '#cbcfc7'); light.addColorStop(1, '#eef1ed')
    c.fillStyle = light; c.fillRect(0, 0, 256, 128)
    c.fillStyle = '#9f805b'; c.fillRect(70, 18, 119, 111)
    c.fillStyle = '#617a7b'; c.fillRect(80, 27, 99, 102)
    c.fillStyle = '#d1e3e2'; c.fillRect(84, 31, 90, 28)
    c.fillStyle = '#a4b991'; c.fillRect(84, 65, 90, 63)
    c.fillStyle = '#d7ded8'; c.fillRect(124, 63, 4, 65)
  }) })
  for (let i = 0; i < basinZs.length; i++) {
    const zz = basinZs[i], w = i ? .87 : .79, x = east - .32, y = .887
    for (const dy of [.135, .418, .701, .984, 1.267, 1.55, 1.833]) for (let p = -1; p <= 1; p++) {
      box(east - .010, dy, zz + p * w / 3, .022, .274, w / 3 - .008, 0xe5e4e1)
    }
    const shape = new T.Shape(), hole = new T.Path()
    shape.moveTo(-.31, -w / 2); shape.lineTo(.31, -w / 2); shape.lineTo(.31, w / 2); shape.lineTo(-.31, w / 2); shape.closePath()
    hole.absellipse(0, 0, .195, .236, 0, tau, true); shape.holes.push(hole)
    const worktop = new T.Mesh(new T.ExtrudeGeometry(shape, { depth: .035, bevelEnabled: false, curveSegments: 12 }), stone)
    worktop.rotation.x = -Math.PI / 2; worktop.position.set(x, y - .035, zz); a.root.add(worktop)
    box(x - .294, y - .070, zz, .035, .131, w, 0x414950)
    box(x, .409, zz + (i ? -.337 : .337), .58, .818, .11, 0xd0d0c6)
    add('porcelain', x, y + .004, zz, .189, .229, .064, 0xf1f2ed, [Math.PI / 2, 0, 0])
    add('bowl', x, y, zz, .194, .135, .233, 0xe3eaeb)
    add('cylinder', x, y - .127, zz, .035, .010, .035, 0x647581)
    bar('cylinder', [x, .764, zz], [x, .637, zz], .025, steel)
    bar('cylinder', [x, .638, zz], [x + .22, .649, zz], .023, steel)
    const tapX = x + .234
    bar('cylinder', [tapX, y, zz], [tapX, y + .111, zz], .026, steel)
    bar('cylinder', [tapX, y + .110, zz], [tapX - .103, y + .110, zz], .017, steel)
    box(tapX, y + .135, zz, .090, .017, .031, 0xb9bebb)
    box(east - .028, 1.52, zz, .035, .56, w - .087, 0x868f8d)

    plane(w - .111, .522, east - .049, 1.52, zz, mirror, 0, -Math.PI / 2)
    add('round', east - .122, .948, zz + (i ? .307 : -.287), .109, .045, .142, white)
  }
  timberDoor(a, east - .037, 3.20, .89, -Math.PI / 2)
  box(east - .060, 2.447, 3.20, .061, .267, .835, 0x879589)
  box(east - .102, 2.447, 3.20, .033, .267, .041, 0xa77540)
  roomNumber(a, east - .102, 2.77, 3.20, -Math.PI / 2, label, code, trim)
  graphic(.24, .39, east - .08, 1.88, 3.455, c => {
    c.fillStyle = '#fcf8e9'; c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#b85e38'; c.fillRect(0, 0, 512, 65)
    c.fillStyle = '#fff9e9'; c.font = 'bold 34px sans-serif'; c.fillText('NỘI QUY KÝ TÚC XÁ', 40, 45)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#9db6a9' : '#c9aa69'; c.fillRect(28, 78 + i * 27, 38, 18)
      c.fillStyle = '#7c8e93'; c.fillRect(81, 80 + i * 27, 398 - i % 3 * 45, 7)
    }
  }, -Math.PI / 2)
  box(-1.68, .53, 2.66, .33, 1.05, .93, 0x4c8951)
  for (const zz of [2.36, 2.66, 2.96]) lockerFace(a, -1.50, .54, zz, -1, .278, .93, 0xd8e3d7)
  add('round', -.22, .024, z + .33, .68, .034, .39, 0x535673)
  graphic(.33, .18, -1.39, 2.05, 3.464, c => {
    c.fillStyle = '#e0eae7'; c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#426c6c'; c.font = '700 140px sans-serif'; c.textAlign = 'center'; c.fillText('WC', 256, 181)
  })
  add('glow', .15, h - .038, 3.17, .29, .031, .29, 0xfffdf1)
  box(.15, h - .015, 3.17, .32, .03, .32, 0xdadfd9)
}

async function buildDorm(layout: RoomLayout, count: Beds, label: string, code: string, trim: number) {
  const { buildRoom } = await import('../builder.ts')
  const { size: [w, d, h], slider, split } = variants[count], south = d / 2, north = -south
  const result = buildRoom(layout, {
    floor: 0xc3c2bb, walls: count === 6 ? 0xbcb7a1 : wall, ceiling: count === 6 ? 0xaba99b : 0xc4c6c0, lights: [],
    openings: [{ wall: 'north', from: -w / 2, to: w / 2, bottom: 0, top: h }],
  })
  const a = await dormArt(result.root, layout.id), { T, add, box, tile, bar, random } = a
  tile(w, split - slider, 0, (split + slider) / 2, count === 4 ? 0xd0cfc4 : 0x9a9dab)
  tile(w, slider - north, 0, (slider + north) / 2, 0xbcbfb5, .34)
  if (count === 6) tile(w, south - split, 0, (south + split) / 2, 0x908882, .46, .006, false, false, '#c7c2bb')
  for (const s of [-1, 1]) {
    box(s * (w / 2 - .016), .058, 0, .035, .116, d, 0xb7bbb3)
    box(s * (w / 2 - .039), h - .155, (split + slider) / 2, .074, .09, split - slider, 0xd5d8cd)
    const rodZ = (split + slider) / 2
    for (const t of [-.45, .45]) {
      const z = rodZ + t * (split - slider)
      bar('cylinder', [s * (w / 2 - .022), h - .27, z], [s * (w / 2 - .56), h - .27, z], .012, white)
      bar('cylinder', [s * (w / 2 - .54), h - .27, z], [s * (w / 2 - .54), h - .84, z], .009, steel)
    }
  }
  box(0, .058, south - .019, w, .116, .039, 0xb7bbb3)
  box(0, (2.66 + h) / 2, slider, w, h - 2.66, .158, wall)
  for (const s of [-1, 1]) box(s * (w / 2 - .049), 1.34, slider, .098, 2.68, .158, wall)
  balcony(a, count, trim)
  if (count === 4) {
    timberDoor(a, 0, south - .049, .94, Math.PI)
    roomNumber(a, 0, 2.735, south - .027, Math.PI, label, code, trim)
    add('linen', 0, .016, south - .52, .68, .028, .44, 0x796a60)
    box(.604, 1.10, south - .012, .182, .085, .023, white)
    for (const x of [.562, .644]) box(x, 1.10, south - .027, .042, .052, .014, 0xc1c7bf)
    for (const z of [-.9, 1.62]) tubeLight(a, 0, h, z, false)
    fan(a, .34, h)
  } else {
    for (const z of [-.28, .40, 1.08]) {
      box(-1.54, 1.0, z, .587, 1.98, .665, 0xcfd3ce)
      for (const y of [.50, 1.49]) {
        lockerFace(a, -1.234, y, z, -1, .626, .95)
        add('cylinder', -1.215, y + .28, z + .143, .036, .010, .036, trim, [0, 0, Math.PI / 2])
      }
    }
    bag(a, -1.54, 1.995, .66 + (random() - .5) * .48, pers[Math.floor(random() * pers.length)])
    const bookZ = 1.01 + (random() - .5) * .18
    add('round', -1.51, 2.006, bookZ, .24, .031, .156, 0xe2ddd1, [0, .19, 0])
    add('round', -1.51, 2.027, bookZ, .242, .017, .168, trim, [0, .19, 0])
    vestibule(a, trim, label, code, h, w / 2, south)
    tubeLight(a, 0, h, -2.0, true, 1.33); tubeLight(a, 0, h, .84, true, .96)
    fan(a, -.57, h)
  }
  berths(count).forEach((bed, i) => {
    const name = count === 4 ? 'dorm-loft' : 'dorm-bunk'
    const mirror = bed.ladder === bed.side ? '-mirror' : ''
    a.models.add(name + mirror, { x: bed.x, y: 0, z: bed.z, yaw: -bed.side * Math.PI / 2 }, () => bedFrame(a, count, bed, i, trim))
    if (count === 4) loftStudy(a, bed, i, trim, studyHasLaptop(layout.id, i))
    else bunkStorage(a, bed, i)
  })
  const windowFill = new T.PointLight(0xd7e9ff, 12, 5.4)
  windowFill.position.set(0, 2.45, slider - .38); result.root.add(windowFill)
  const lamp = new T.PointLight(0xfff8e7, count === 6 ? 3 : 8, 5)
  lamp.position.set(.08, h - .2, count === 4 ? 1.27 : 3.28); result.root.add(lamp)
  return a.models.complete(result, a.finish)
}
