import { centered, groupPart, seeded } from '../kit.ts'
import type { Point } from '../../world/campus-layout.ts'
import type { Painter, RoomBox } from '../builder.ts'
import type { BuiltRoom, RoomLayout, Seat } from '../types.ts'

type Vec = readonly [number, number, number]
type Wall = 'north' | 'south' | 'west' | 'east'
type Finish = 'tile' | 'oak' | 'carpet'
const ink = 0x292e33, steel = 0x9caaa9, trim = 0x515452
export const orange = 0xe77a18, grey = 0x5d6269, red = 0x81334f
export const front = Math.PI
export const steps = (length: number, start = 0, pitch = 1) => Array.from({ length }, (_, i) => start + i * pitch)
export const roomBounds = (w: number, d: number) => [[-w / 2, -d / 2, w / 2, d / 2] as const]
export const chairBlock = (x: number, z: number, floor = 0) => centered(x, z, .43, .36, floor + .95, floor)
export const chairSeat = (id: string, name: string, x: number, z: number, yaw: number, stand: Point, floor = 0, surface = .47): Seat => ({ id, name, motion: 'sit', at: [x, floor + surface, z], yaw, stand, range: .75 })

const wallYaw: Record<Wall, number> = { north: 0, south: Math.PI, west: Math.PI / 2, east: -Math.PI / 2 }

export async function classRoom(layout: RoomLayout, style: { floor: number; walls: number; ceiling: number; flatCeiling?: boolean; finish?: Finish }) {
  // The server imports the registry for room data without initializing the renderer.
  const [T, { buildRoom, roomShell, canvasTexture, instanceBatch }, { RoomModels, schoolChair, schoolDesk }] = await Promise.all([import('three'), import('../builder.ts'), import('../../assets/room-models.ts')])
  const models = new RoomModels(), modelRoot = new T.Group()
  const [width, depth, height] = layout.size
  const boxes: RoomBox[] = []
  const cylinders: { a: Vec; b: Vec; radius: number; color: number; tapered: boolean }[] = []
  const soft: { at: Vec; size: Vec; turn: number; color: number }[] = []
  const openings: { wall: Wall; from: number; to: number; bottom: number; top: number }[] = []
  const planes = new Map<string, { at: Vec; w: number; h: number; yaw: number; pitch: number }[]>()
  const textures = new Map<string, { w: number; h: number; paint: Painter; unlit: boolean; shine: boolean; alpha: boolean }>()
  const lights: InstanceType<typeof T.Light>[] = []
  const glass: { wall: Wall; u: number; y: number; w: number; h: number; shift: number }[] = []
  const extra: InstanceType<typeof T.Mesh>[] = []
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, turn = 0, emissive = false) => { boxes.push({ at: [x, y, z], size: [w, h, d], color, turn, emissive }) }
  const tube = (a: Vec, b: Vec, radius: number, color: number, tapered = false) => { cylinders.push({ a, b, radius, color, tapered }) }
  const rounded = (at: Vec, size: Vec, turn: number, color: number) => { soft.push({ at, size, turn, color }) }
  function texture(key: string, w: number, h: number, paint: Painter, options: { unlit?: boolean; shine?: boolean; alpha?: boolean } = {}) {
    if (!textures.has(key)) textures.set(key, { w, h, paint, unlit: !!options.unlit, shine: !!options.shine, alpha: !!options.alpha })
    return key
  }
  function plane(key: string, at: Vec, w: number, h: number, yaw = 0, pitch = 0) {
    groupPart(planes, key, { at, w, h, yaw, pitch })
  }
  function onWall(wall: Wall, u: number, y: number, shift = .012): Vec {
    if (wall === 'north') return [u, y, -depth / 2 + shift]
    if (wall === 'south') return [u, y, depth / 2 - shift]
    if (wall === 'west') return [-width / 2 + shift, y, u]
    return [width / 2 - shift, y, u]
  }
  const wallBox = (wall: Wall, u: number, y: number, shift: number, w: number, h: number, d: number, color: number) => box(...onWall(wall, u, y, shift), w, h, d, color, wallYaw[wall])
  const wallPlane = (key: string, wall: Wall, u: number, y: number, w: number, h: number, shift = .022) => plane(key, onWall(wall, u, y, shift), w, h, wallYaw[wall])
  function floorSurface(key: string, x: number, z: number, w: number, d: number, y = 0) {
    plane(key, [x, y + .004, z], w, d, 0, -Math.PI / 2)
  }
  function floorTexture(name: string, kind: Finish, color: number, repeatX: number, repeatZ: number, phaseZ = 0) {
    return texture(name, 512, 512, (ctx, w, h) => drawFloor(ctx, w, h, kind, color, repeatX, repeatZ, phaseZ), { shine: kind !== 'carpet' })
  }
  function shadow(x: number, z: number, w: number, d: number, y = 0) {
    const key = texture('contact-shadow', 64, 64, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 3, w / 2, h / 2, w / 2)
      g.addColorStop(0, '#1f1b1860'); g.addColorStop(.55, '#1f1b1835'); g.addColorStop(1, '#1f1b1800'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    }, { unlit: true, alpha: true })
    floorSurface(key, x, z, w, d, y + .003)
  }
  function sign(key: string, label: string, suffix: string, at: Vec, w: number, h: number, yaw = 0) {
    plane(texture(key, 512, 160, (ctx, cw, ch) => {
      ctx.clearRect(0, 0, cw, ch); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillStyle = '#144c54'; ctx.font = 'bold 55px sans-serif'; ctx.fillText(label, cw / 2, suffix ? 61 : 80, cw - 18)
      if (suffix) { ctx.fillStyle = '#527676'; ctx.font = 'bold 27px sans-serif'; ctx.fillText(suffix, cw / 2, 118, cw - 18) }
    }, { alpha: true, unlit: true }), at, w, h, yaw)
  }
  function wallSign(key: string, wall: Wall, u: number, y: number, w: number, h: number, label: string, sub = '') {
    sign(key, label, sub, onWall(wall, u, y, .046), w, h, wallYaw[wall])
  }
  function door(wall: Wall, u: number, w: number, h = 2.2, leaves = 1, bottom = 0, setback = 0) {
    const key = texture('door-walnut', 128, 256, (c, cw, ch) => drawWood(c, cw, ch, '#855e43', 314))
    const leaf = w / leaves
    for (let i = 0; i < leaves; i++) {
      const x = u - w / 2 + leaf * (i + .5)
      wallBox(wall, x, bottom + h / 2, setback + .018, leaf - .025, h, .05, 0x734b32)
      wallPlane(key, wall, x, bottom + h / 2, leaf - .04, h - .035, setback + .046)
      wallBox(wall, x, bottom + h * .733, setback + .055, leaf * .32, h * .247, .023, 0x543d30)
      wallBox(wall, x, bottom + h * .733, setback + .068, leaf * .271, h * .222, .012, 0x9aa9aa)
      wallBox(wall, x - leaf * .07, bottom + h * .748, setback + .078, .027, h * .184, .006, 0xc1c8c6)
      const handle = x + leaf * (i === 0 ? .34 : -.34)
      wallBox(wall, handle, bottom + .99, setback + .079, .077, .027, .043, 0xc9c2b4)
      wallBox(wall, handle, bottom + .94, setback + .068, .036, .027, .021, 0x535651)
    }
    for (const s of [-1, 1]) wallBox(wall, u + s * w / 2, bottom + h / 2, setback + .034, .09, h + .053, .089, 0x573e31)
    wallBox(wall, u, bottom + h, setback + .034, w + .09, .09, .089, 0x573e31)
    wallBox(wall, u + w / 2 + .22, bottom + 1.22, setback + .016, .132, .095, .033, 0xbdbbb0)
  }
  function window(wall: Wall, a: number, b: number, bottom: number, top: number, panels: number, kind: 'trees' | 'hall' | 'blind' = 'trees', blind = .48) {
    openings.push({ wall, from: a, to: b, bottom, top })
    const span = b - a, u = (a + b) / 2, h = top - bottom
    const key = texture(`window-${kind}`, 768, 256, (c, w, h) => drawWindow(c, w, h, kind), { unlit: true })
    wallPlane(key, wall, u, (top + bottom) / 2, span, h, -.18)
    glass.push({ wall, u, y: (top + bottom) / 2, w: span, h, shift: -.031 })
    const frame = kind === 'hall' ? 0x51555a : 0x333d3e
    for (const y of [bottom + .028, top - .027]) wallBox(wall, u, y, -.018, span + .04, .057, .078, frame)
    for (let i = 0; i <= panels; i++) wallBox(wall, a + i * span / panels, (top + bottom) / 2, -.016, .056, h, .085, frame)
    if (kind !== 'hall') wallBox(wall, u, top - h * .29, -.015, span, .048, .076, frame)
    if (kind === 'hall') {
      for (let i = 0; i < panels; i++) {
        const x = a + (i + .5) * span / panels
        wallBox(wall, x, bottom + h * .41, .037, span / panels - .055, .076, .009, 0xc5ccd0)
        if (i % 2 === 1) wallBox(wall, x - .13, bottom + h * .46, .061, .026, .43, .045, steel)
      }
    } else if (blind > 0) {
      for (let i = 0; i < panels; i++) {
        const x = a + (i + .5) * span / panels, w = span / panels - .06, h = blind * (i % 3 === 0 ? 1.13 : 1)
        wallBox(wall, x, top - h / 2 - .027, .043, w, h, .026, kind === 'blind' ? 0x676965 : 0x9a9b96)
        wallBox(wall, x, top - h - .03, .063, w, .032, .031, 0x767973)
        wallBox(wall, x + w / 2 - .055, top - h - .22, .067, .012, .42, .012, 0xbab9a8)
      }
    }
  }
  function socket(x: number, z: number, y = 0) {
    box(x, y + .015, z, .13, .012, .135, 0x6d6c65); box(x, y + .023, z, .087, .009, .092, 0xa2a19a)
    for (const dx of [-.018, .018]) box(x + dx, y + .029, z, .009, .005, .04, 0x515657)
  }
  function lightPanel(x: number, z: number, yaw = 0, y = height - .043) {
    box(x, y, z, .628, .067, .628, 0x8e918c, yaw)
    box(x, y - .041, z, .584, .015, .584, 0xabaeac, yaw)
    for (const u of [-.192, 0, .192]) box(x + u * Math.cos(yaw), y - .053, z - u * Math.sin(yaw), .119, .015, .545, 0xf5f9f9, yaw, true)
    for (const z0 of [-.27, -.15, -.05, .05, .15, .27]) box(x + z0 * Math.sin(yaw), y - .059, z + z0 * Math.cos(yaw), .569, .017, .018, 0xd4dad8, yaw)
  }
  function strip(ax: number, az: number, bx: number, bz: number, w = .127) {
    const x = (ax + bx) / 2, z = (az + bz) / 2, yaw = Math.atan2(ax - bx, az - bz), length = Math.hypot(bx - ax, bz - az)
    box(x, height - .018, z, w + .035, .045, length, 0xd8cdb6, yaw)
    box(x, height - .043, z, w, .018, length, 0xffefbb, yaw, true)
  }
  function cassette(x: number, z: number) {
    box(x, height - .063, z, .91, .13, .91, 0xd8d5c6)
    box(x, height - .135, z, .64, .03, .64, 0x9b9d96)
    for (let i = -.28; i < .30; i += .046) box(x + i, height - .155, z, .018, .014, .59, 0xb9b8ac)
    for (const s of [-1, 1]) {
      box(x, height - .139, z + s * .39, .72, .023, .046, 0x676c68)
      box(x + s * .39, height - .139, z, .046, .023, .72, 0x676c68)
    }
  }
  function fan(x: number, z: number, yaw = .2, y = height - .37) {
    const p: Vec = [x, y, z], sn = Math.sin(yaw), cs = Math.cos(yaw)
    tube([x, y + .08, z], [x, y + .32, z], .036, 0xbbbdb8)
    tube([x - .07 * sn, y + .047, z - .07 * cs], p, .087, 0xa8aca7)
    tube(p, [x + .09 * sn, y - .05, z + .09 * cs], .046, 0xa7aca9)
    const rim = (i: number): Vec => { const a = i * Math.PI / 10, u = Math.sin(a) * .219, v = Math.cos(a) * .211; return [x + u * cs + .07 * sn, y + v, z - u * sn + .07 * cs] }
    for (let i = 0; i < 20; i++) { tube(rim(i), rim(i + 1), .008, 0xa3aca7); if (i % 2 === 0) tube(rim(i), [x + .07 * sn, y, z + .07 * cs], .0037, 0xb7beb7) }
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; tube(p, [x + Math.sin(a) * .137 * cs, y + Math.cos(a) * .137, z - Math.sin(a) * .137 * sn], .039, 0xc8cbc0, true) }
  }
  function projector(x: number, z: number, yaw = front) {
    const y = height - .38, a = Math.sin(yaw), b = Math.cos(yaw)
    tube([x, y, z], [x, height, z], .028, 0x323735)
    rounded([x, y, z], [.39, .137, .29], yaw, 0xe9e7db)
    tube([x + .134 * a, y, z + .134 * b], [x + .173 * a, y, z + .173 * b], .057, 0x262c32)
    tube([x + .172 * a, y, z + .172 * b], [x + .18 * a, y, z + .18 * b], .04, 0x567d9a)
    tube([x - .087, height - .026, z -.098], [x - .087, y + .072, z -.098], .009, 0x272a27)
  }
  function board(wall: Wall, x: number, y: number, w: number, h: number, color = 0xa9b7b8, clipped = false) {
    const key = texture(`board-${color}-${clipped}`, 512, 128, (c, cw, ch) => {
      c.beginPath(); c.moveTo(clipped ? cw * .092 : 0, 0); c.lineTo(cw, 0); c.lineTo(cw, ch); c.lineTo(clipped ? cw * .092 : 0, ch); c.lineTo(0, clipped ? ch * .76 : ch); c.lineTo(0, clipped ? ch * .24 : 0); c.closePath(); c.clip()
      const g = c.createLinearGradient(0, 0, cw * .6, ch); g.addColorStop(0, css(color)); g.addColorStop(.55, '#c2caca'); g.addColorStop(1, css(color)); c.fillStyle = g; c.fillRect(0, 0, cw, ch)
      c.fillStyle = '#57697040'; for (const u of [cw * .11, cw * .50, cw * .965]) for (const v of [ch * .06, ch * .94]) { c.beginPath(); c.arc(u, v, 1.65, 0, Math.PI * 2); c.fill() }
      c.fillStyle = '#f4f9fb4a'; c.fillRect(cw * .38, 0, 2, ch)
    }, { shine: true, alpha: clipped })
    wallPlane(key, wall, x, y, w, h, .061)
    wallBox(wall, x, y - h / 2 - .038, .125, w, .057, .19, 0xc6c5bb)
    wallBox(wall, x - w * .24, y - h / 2, .158, .126, .027, .055, 0x424748)
    wallBox(wall, x + w * .025, y - h / 2, .158, .096, .017, .013, 0x546b83)
  }
  function clock(wall: Wall, u: number, y: number) {
    const key = texture('clock', 128, 128, (c, w, h) => {
      const x = w / 2, y = h / 2; c.translate(x, y)
      for (const [r, color] of [[62, '#594133'], [56, '#b39569'], [53, '#e9e6d9']] as const) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = color; c.fill() }
      c.fillStyle = '#333739'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '13px serif'
      for (let i = 1; i <= 12; i++) c.fillText(String(i), 42 * Math.sin(i * Math.PI / 6), -42 * Math.cos(i * Math.PI / 6))
      c.strokeStyle = '#252729'; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, -9); c.lineTo(0, 0); c.lineTo(10, -33); c.stroke()
      c.strokeStyle = '#9f4e40'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, 31); c.stroke()
    }, { unlit: true, alpha: true })
    wallPlane(key, wall, u, y, .33, .33, .09)
  }
  function speaker(wall: Wall, u: number, y: number) {
    wallBox(wall, u, y, .102, .231, .255, .207, 0x292d33)
    wallBox(wall, u, y - .011, .211, .206, .207, .022, 0x353a3e)
    wallBox(wall, u + .071, y - .092, .224, .031, .011, .006, 0xaaada6)
  }
  function projectionScreen(wall: Wall, u: number, y: number, w: number, h: number) {
    wallBox(wall, u, y, .167, w + .026, h + .029, .036, 0x313438)
    wallBox(wall, u, y, .189, w - .047, h - .05, .024, 0xe1ded3)
    wallBox(wall, u, y + h / 2 + .043, .163, w + .176, .103, .192, 0xc6c7c0)
    wallBox(wall, u, y - h / 2, .218, w + .092, .038, .043, 0x484849)
  }
  function chair(x: number, z: number, yaw: number, color = orange, floor = 0, swivel = false) {
    if (!swivel) {
      models.add('classroom-chair', schoolChair(x, floor, z, yaw, color), () => drawChair(x, z, yaw, color, floor, false))
    } else drawChair(x, z, yaw, color, floor, true)
  }
  function drawChair(x: number, z: number, yaw: number, color: number, floor: number, swivel: boolean) {
    const a = Math.cos(yaw), b = Math.sin(yaw), p = (u: number, y: number, v: number): Vec => [x + a * u + b * v, floor + y, z - b * u + a * v]
    const seat = swivel ? color : 0x292b2e
    rounded(p(0, .438, .014), [.443, .065, .394], yaw, seat)
    rounded(p(0, swivel ? .842 : .796, -.192), [swivel ? .472 : .418, swivel ? .38 : .254, .076], yaw, color)
    if (swivel) {
      tube(p(0, .08, 0), p(0, .42, 0), .041, ink)
      for (let i = 0; i < 5; i++) {
        const angle = i * 2 * Math.PI / 5, u = Math.sin(angle) * .27, v = Math.cos(angle) * .27
        tube(p(0, .13, 0), p(u, .068, v), .028, ink); tube(p(u - .037, .053, v), p(u + .037, .053, v), .046, ink)
      }
      for (const s of [-1, 1]) { tube(p(s * .21, .47, -.08), p(s * .257, .64, -.08), .019, ink); tube(p(s * .257, .64, -.14), p(s * .257, .64, .14), .024, ink) }
    } else {
      for (const s of [-1, 1]) {
        tube(p(s * .211, .414, .158), p(s * .236, .038, .233), .015, steel)
        tube(p(s * .209, .88, -.202), p(s * .23, .039, -.227), .015, steel)
        tube(p(s * .236, .038, .233), p(s * .23, .039, -.227), .015, steel)
      }
      tube(p(-.213, .891, -.201), p(.213, .891, -.201), .014, steel)
    }
  }
  function desk(x: number, z: number, w: number, d: number, yaw = 0, floor = 0, kind: 'student' | 'lecture' | 'group' | 'teacher' | 'lab' = 'student') {
    if (kind === 'student' || kind === 'lecture') {
      models.add('lecture-desk', schoolDesk(x, floor, z, yaw, w, d, .772), () => drawDesk(x, z, w, d, yaw, floor, kind))
    } else drawDesk(x, z, w, d, yaw, floor, kind)
    shadow(x, z, (yaw ? d : w) + .50, (yaw ? w : d) + .78, floor)
  }
  function drawDesk(x: number, z: number, w: number, d: number, yaw: number, floor: number, kind: 'student' | 'lecture' | 'group' | 'teacher' | 'lab') {
    const a = Math.cos(yaw), b = Math.sin(yaw), p = (u: number, y: number, v: number): Vec => [x + a * u + b * v, floor + y, z - b * u + a * v]
    const base = kind === 'teacher' ? 0xc6b29a : 0xc4c9c6, top = kind === 'group' ? 0x66655f : kind === 'lab' ? 0xdcd0b3 : 0xe7e4da
    box(...p(0, .745, 0), w, .054, d, top, yaw)
    box(...p(0, .708, 0), w - .01, .015, d - .01, kind === 'group' ? 0x474844 : 0xc9c4b5, yaw)
    for (const s of [-1, 1]) {
      const u = s * (w / 2 - .062)
      if (kind === 'group') {
        for (const q of [-1, 1]) box(...p(u, .35, q * (d / 2 - .06)), .062, .70, .061, base, yaw)
        box(...p(u, .055, 0), .062, .059, d - .056, base, yaw)
      } else if (kind === 'teacher') box(...p(u, .362, 0), .052, .718, d - .033, base, yaw)
      else {
        box(...p(u, .363, -d * .1), .05, .704, .079, base, yaw)
        box(...p(u, .041, 0), .061, .069, d - .027, base, yaw)
        for (const q of [-1, 1]) box(...p(u, .023, q * (d / 2 - .052)), .069, .036, .069, 0x454952, yaw)
      }
    }
    if (kind === 'student' || kind === 'lecture' || kind === 'teacher') {
      const dz = d * .337, h = kind === 'teacher' ? .61 : kind === 'lecture' ? .45 : .36
      box(...p(0, .708 - h / 2, dz), w - .108, h, .036, kind === 'teacher' ? base : kind === 'lecture' ? 0xacb3b4 : 0x848e8c, yaw)
      if (kind === 'student') {
        const key = texture('desk-perforation', 256, 96, (c, aw, ah) => {
          c.fillStyle = '#a5aaa5'; c.fillRect(0, 0, aw, ah); c.fillStyle = '#3c4545'
          for (let yy = 5; yy < ah; yy += 6) for (let xx = 4; xx < aw; xx += 6) { c.beginPath(); c.arc(xx + (yy % 4 ? 0 : 2), yy, 1.2, 0, 7); c.fill() }
        })
        plane(key, p(0, .708 - h / 2, dz + .019), w - .122, h - .017, yaw)
        plane(key, p(0, .708 - h / 2, dz - .019), w - .122, h - .017, yaw + Math.PI)
      }
      if (kind === 'lecture') for (const y of [.424, .555]) box(...p(0, y, dz + .022), w - .115, .009, .012, 0xd0d1ca, yaw)
    }
  }
  function teacherItems(x: number, z: number, yaw = 0) {
    box(x + .19, .783, z, .26, .016, .18, 0xf3ede0, yaw + .09)
    box(x + .33, .798, z - .07, .106, .02, .025, 0x242a2e, yaw + .18)
  }
  function monitor(x: number, z: number, yaw: number, w = .49, base = .772, live = false, theme = 0) {
    const h = w * .61, a = Math.sin(yaw), b = Math.cos(yaw), y = base + h * .59 + .087
    box(x, base + .087, z, .044 * w / .49, .16, .055, ink, yaw)
    box(x, base + .012, z, w * .41, .024, w * .32, ink, yaw)
    rounded([x, y, z], [w, h, .036], yaw, 0x272c32)
    const key = texture(live ? `desktop-${theme}` : 'monitor-glare', 256, 160, (c, cw, ch) => drawScreen(c, cw, ch, live, theme), { unlit: true })
    plane(key, [x + a * .0195, y + .006, z + b * .0195], w * .954, h * .887, yaw)
  }
  function computer(x: number, z: number, yaw: number, theme: number) {
    const a = Math.cos(yaw), b = Math.sin(yaw), p = (u: number, y: number, v: number): Vec => [x + a * u + b * v, y, z - b * u + a * v]
    monitor(x, z, yaw, .54, .773, true, theme)
    box(...p(0, .787, .233), .346, .026, .112, 0x242930, yaw)
    for (const r of [0, 1, 2, 3]) box(...p(0, .802, .196 + r * .023), .31, .008, .008, 0x515559, yaw)
    rounded(p(.259, .791, .216), [.071, .031, .113], yaw, 0x2b3036)
    box(...p(.31, .29, -.067), .192, .425, .36, 0x33383b, yaw)
    box(...p(.31, .339, .116), .155, .287, .012, 0x23292e, yaw)
    box(...p(.31, .428, .127), .031, .019, .006, 0x79ab9c, yaw, true)
    tube(p(0, .789, -.077), p(.131, .786, -.115), .007, ink)
  }
  function television(x: number, y: number, z: number, yaw = 0, w = 1.95, cart = false) {
    const a = Math.sin(yaw), b = Math.cos(yaw), h = w * .56
    box(x, y, z, w, h, .065, 0x202529, yaw)
    const key = texture('monitor-glare', 256, 160, (c, cw, ch) => drawScreen(c, cw, ch, false, 0), { unlit: true })
    plane(key, [x + a * .035, y + .006, z + b * .035], w - .051, h - .065, yaw)
    if (cart) {
      const p = (u: number, v: number, dy: number): Vec => [x + b * u + a * v, dy, z - a * u + b * v]
      for (const s of [-1, 1]) {
        box(...p(s * .205, -.085, .6), .066, 1.17, .063, ink, yaw)
        box(...p(s * w * .29, -.076, .085), .079, .081, .61, ink, yaw)
        for (const t of [-1, 1]) tube(p(s * w * .29 - .026, t * .269, .045), p(s * w * .29 + .026, t * .269, .045), .044, ink)
      }
      box(...p(0, .037, .64), .63, .035, .37, ink, yaw)
      box(...p(0, -.077, .126), w * .65, .064, .075, ink, yaw)
    }
  }
  function fill(x: number, y: number, z: number, color = 0xfff4dd, power = 14, range = 6) {
    const light = new T.PointLight(color, power, range); light.position.set(x, y, z); lights.push(light)
  }
  const artwork: { at: Vec; yaw: number; width: number; height: number; key: string }[] = [], painters = new Map<string, Painter>()
  function galleryFrame(wall: Wall, u: number, y: number, w: number, h: number, key: string, paint: Painter, setback = 0) {
    wallBox(wall, u, y, setback + .044, w, h, .065, 0x543c2f)
    wallBox(wall, u, y, setback + .08, w - .046, h - .046, .012, 0xb19064)
    if (!painters.has(key)) painters.set(key, paint)
    artwork.push({ at: onWall(wall, u, y, setback + .092), yaw: wallYaw[wall], width: w - .073, height: h - .073, key })
  }
  function finish() {
    const result = roomShell(layout)
    if (extra.length) result.root.add(...extra)
    return models.complete(result, () => assemble(result), modelRoot)
  }
  function assemble(result: BuiltRoom) {
    const { root } = result, kind = style.finish ?? 'tile'
    floorSurface(floorTexture('floor', kind, style.floor, width / (kind === 'oak' ? .24 : .72), depth / (kind === 'oak' ? 1.38 : .72)), 0, 0, width, depth)
    if (!style.flatCeiling) {
      // A single atlas-backed face leaves the visible 600 mm joints without ceiling strips per tile.
      const lightCeiling = new T.Color(style.ceiling).lerp(new T.Color(0xffffff), .34).getHex()
      const ceilingKey = texture('ceiling', 512, 512, (c, w, h) => drawFloor(c, w, h, 'tile', lightCeiling, width / .62, depth / .62))
      plane(ceilingKey, [0, height - .004, 0], width, depth, 0, Math.PI / 2)
    }
    for (const wall of ['north', 'south', 'west', 'east'] as const) {
      const length = wall === 'north' || wall === 'south' ? width : depth
      const open = openings.filter(o => o.wall === wall && o.bottom < .12).sort((a, b) => a.from - b.from)
      let last = -length / 2
      for (const hole of [...open, { from: length / 2, to: length / 2 }]) {
        if (hole.from > last) wallBox(wall, (last + hole.from) / 2, .062, .013, hole.from - last, .123, .047, trim)
        last = hole.to
      }
    }
    buildRoom(layout, { ...style, boxes, openings, lights: [] }, result)
    if (modelRoot.children.length) root.add(modelRoot)
    for (const light of lights) root.add(light)
    if (cylinders.length) {
      // Most rods are straight; taper only where visible (fan blades and lens barrels).
      const straight = cylinders.filter(r => !r.tapered), tapered = cylinders.filter(r => r.tapered)
      const start = new T.Vector3(), delta = new T.Vector3(), up = new T.Vector3(0, 1, 0)
      for (const [rods, cone] of [[straight, false], [tapered, true]] as const) if (rods.length) {
        root.add(instanceBatch(new T.CylinderGeometry(cone ? .63 : 1, 1, 1, 8), new T.MeshLambertMaterial(), rods, (pose, { a, b, radius, color }) => {
          start.set(...a); delta.set(...b).sub(start); pose.position.copy(start).addScaledVector(delta, .5)
          pose.scale.set(radius, delta.length(), radius); pose.quaternion.setFromUnitVectors(up, delta.normalize()); return color
        }))
      }
    }
    if (soft.length) {
      const geometry = new T.BoxGeometry(1, 1, 1, 3, 3, 3), position = geometry.attributes.position
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
        if (Math.abs(x) !== .5 && Math.abs(y) !== .5 && Math.abs(z) !== .5) continue
        const v = new T.Vector3(x, y, z), inner = v.clone().clampScalar(-.376, .376); v.sub(inner).normalize().multiplyScalar(.124).add(inner); position.setXYZ(i, v.x, v.y, v.z)
      }
      geometry.computeVertexNormals()
      root.add(instanceBatch(geometry, new T.MeshPhongMaterial({ shininess: 15, specular: 0x252525 }), soft, (pose, { at, size, turn, color }) => {
        pose.position.set(...at); pose.scale.set(...size); pose.rotation.set(0, turn, 0); return color
      }))
    }
    for (const [key, faces] of planes) {
      const spec = textures.get(key)!, map = canvasTexture(spec.w, spec.h, spec.paint)
      const transparent = key === 'contact-shadow'
      const options = { map, alphaTest: transparent ? 0 : spec.alpha ? .1 : 0, transparent, depthWrite: !transparent }
      const mat = spec.unlit ? new T.MeshBasicMaterial(options) : spec.shine ? new T.MeshPhongMaterial({ ...options, shininess: 48, specular: 0x232323 }) : new T.MeshLambertMaterial(options)
      root.add(instanceBatch(new T.PlaneGeometry(), mat, faces, (pose, { at, w, h, yaw, pitch }) => {
        pose.position.set(...at); pose.scale.set(w, h, 1); pose.rotation.set(pitch, yaw, 0, 'YXZ')
      }))
    }
    if (artwork.length) {
      const cell = 256, columns = Math.ceil(Math.sqrt(painters.size)), rows = Math.ceil(painters.size / columns), inset = 4
      const tile = document.createElement('canvas'), inner = cell - 2 * inset
      tile.width = tile.height = inner
      const paintCtx = tile.getContext('2d')!, slots = new Map<string, number>()
      const map = canvasTexture(columns * cell, rows * cell, ctx => {
        for (const [key, paint] of painters) {
          const i = slots.size, x = i % columns * cell, y = Math.floor(i / columns) * cell
          paintCtx.clearRect(0, 0, inner, inner); paint(paintCtx, inner, inner)
          ctx.drawImage(tile, x, y, cell, cell); ctx.drawImage(tile, x + inset, y + inset)
          slots.set(key, i)
        }
      })
      const positions: number[] = [], uvs: number[] = [], indices: number[] = []
      const quad = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]
      for (const { at: [x, y, z], yaw, width, height, key } of artwork) {
        const slot = slots.get(key)!, start = positions.length / 3, a = Math.sin(yaw), b = Math.cos(yaw)
        for (const [u, v] of quad) {
          positions.push(x + u * width * b, y + v * height, z - u * width * a)
          uvs.push((slot % columns * cell + inset + (u + .5) * inner) / (columns * cell), 1 - (Math.floor(slot / columns) * cell + inset + (.5 - v) * inner) / (rows * cell))
        }
        indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
      }
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); geometry.setIndex(indices)
      root.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ map })))
    }
    if (glass.length) {
      root.add(instanceBatch(new T.PlaneGeometry(), new T.MeshPhongMaterial({ color: 0xaac4c0, specular: 0x728e88, shininess: 66, transparent: true, opacity: .17, depthWrite: false, side: T.DoubleSide, forceSinglePass: true }), glass, (pose, { wall, u, y, w, h, shift }) => {
        pose.position.set(...onWall(wall, u, y, shift)); pose.scale.set(w, h, 1); pose.rotation.set(0, wallYaw[wall], 0)
      }))
    }
    for (const mesh of extra) root.add(mesh)
  }
  return { T, box, tube, rounded, texture, plane, wallBox, wallPlane, floorSurface, floorTexture, shadow, sign, wallSign, door, window, socket, lightPanel, strip, cassette, fan, projector, board, clock, speaker, projectionScreen, chair, desk, teacherItems, monitor, computer, television, fill, galleryFrame, extra, finish }
}

function css(color: number) { return `#${color.toString(16).padStart(6, '0')}` }
function noise(c: CanvasRenderingContext2D, w: number, h: number, seed: number, amount: number) {
  const r = seeded(seed), data = c.getImageData(0, 0, w, h)
  for (let i = 0; i < data.data.length; i += 4) { const v = (r() - .5) * amount; data.data[i] += v; data.data[i + 1] += v; data.data[i + 2] += v }
  c.putImageData(data, 0, 0)
}
function drawWood(c: CanvasRenderingContext2D, w: number, h: number, base: string, seed: number) {
  c.fillStyle = base; c.fillRect(0, 0, w, h); const r = seeded(seed)
  for (let i = 0; i < w * 1.8; i++) {
    const x = r() * w, swell = r() * w * .064, t = r() - .5
    c.strokeStyle = t > 0 ? `rgba(255,221,176,${t * .29})` : `rgba(52,27,17,${-t * .29})`; c.lineWidth = 1 + r() * 1.6
    c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + swell, h * .35, x - swell, h * (.48 + r() * .23), x + swell * .25, h); c.stroke()
  }
}
function drawFloor(c: CanvasRenderingContext2D, w: number, h: number, kind: Finish, color: number, nx: number, nz: number, phase = 0) {
  c.fillStyle = css(color); c.fillRect(0, 0, w, h)
  const r = seeded(886), px = w / nx, pz = h / nz
  for (let i = 0; i < nx; i++) for (let j = -1; j <= nz; j++) {
    const x = i * px, z = (j + (kind === 'oak' ? ((i % 4) * .31 + phase) % 1 : 0)) * pz
    const d = r() - .5, strength = kind === 'tile' ? .28 : kind === 'carpet' ? .48 : 1
    c.fillStyle = d < 0 ? `rgba(40,32,27,${-d * .22 * strength})` : `rgba(247,238,217,${d * .25 * strength})`; c.fillRect(x, z, px, pz)
    c.fillStyle = kind === 'tile' ? '#28252234' : kind === 'oak' ? '#49331d78' : '#5e55421c'
    c.fillRect(x, z, px, kind === 'tile' ? .65 : .46); c.fillRect(x, z, kind === 'tile' ? .65 : .6, pz)
  }
  if (kind === 'oak') for (let i = 0; i < 1200; i++) {
    c.fillStyle = i % 2 ? '#51391f16' : '#f6d6a929'; c.fillRect(r() * w, r() * h, .4, 6 + r() * 65)
  }
  noise(c, w, h, 917, kind === 'carpet' ? 22 : 9)
}
function drawWindow(c: CanvasRenderingContext2D, w: number, h: number, kind: 'trees' | 'hall' | 'blind') {
  const r = seeded(382), g = c.createLinearGradient(0, 0, 0, h)
  if (kind === 'hall') {
    g.addColorStop(0, '#bdcbcc'); g.addColorStop(.39, '#cbd1cb'); g.addColorStop(.42, '#878c87'); g.addColorStop(1, '#c0bbb0'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    const cell = w / 6
    for (let i = 1; i < 7; i++) {
      const x = i * cell; c.fillStyle = i % 2 ? '#e1ded3' : '#a2afa8'; c.fillRect(x - cell * .13, 0, cell * .22, h * .71)
      c.fillStyle = '#456567'; c.fillRect(x + 6, h * .31, cell * .45, h * .28); c.fillStyle = '#bfd3d0'; c.fillRect(x + 9, h * .33, cell * .38, h * .24)
      c.fillStyle = '#f6efe0'; c.fillRect(x - 25, h * .115, 52, 4)
      c.beginPath(); c.moveTo(x, h * .67); c.lineTo((x - w / 2) * 1.7 + w / 2, h); c.strokeStyle = '#8c8e85'; c.stroke()
    }
    c.fillStyle = '#6f7570'; c.fillRect(0, h * .665, w, 2)
  } else {
    g.addColorStop(0, '#d0e1e5'); g.addColorStop(.57, '#e9eee3'); g.addColorStop(.58, '#a2b4a2'); g.addColorStop(1, '#617c52'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (.58 + i * .08) + Math.sin(x * .014 + i * 6) * (8 + i * 3)); c.lineTo(w, h); c.closePath(); c.fillStyle = ['#a4b2a4', '#8c9c85', '#778e76', '#587755'][i]; c.fill()
    }
    for (let i = 0; i < 20; i++) {
      const x = r() * w, y = h * (.63 + r() * .34), size = 8 + r() * 34
      c.fillStyle = '#635d4c'; c.fillRect(x - 1.4, y - size * .74, 2.8, size * 1.86)
      for (let j = 0; j < 72; j++) {
        const a = r() * 6.283, u = r() * size, radius = 1.5 + r() * size * .22
        c.beginPath(); c.ellipse(x + Math.sin(a) * u, y + Math.cos(a) * u * .65 - size * .65, radius, radius * .72, a, 0, 7)
        c.fillStyle = ['#688350', '#527347', '#3e684b', '#8f9d64', '#abac72'][Math.floor(r() * 5)]; c.fill()
      }
    }
    if (kind === 'blind') { c.fillStyle = '#646e64'; c.fillRect(0, h * .82, w, 6); for (let i = 0; i <= 22; i++) c.fillRect(i * w / 22, h * .82, 3, h * .18) }
  }
}
function drawScreen(c: CanvasRenderingContext2D, w: number, h: number, live: boolean, theme: number) {
  const g = c.createLinearGradient(0, 0, w, h)
  if (!live) { g.addColorStop(0, '#53595e'); g.addColorStop(.18, '#353c40'); g.addColorStop(.5, '#141b1f'); g.addColorStop(1, '#252b2c'); c.fillStyle = g; c.fillRect(0, 0, w, h); return }
  g.addColorStop(0, ['#262e4e', '#194560', '#1f4552'][theme % 3]); g.addColorStop(.65, '#314d71'); g.addColorStop(1, '#507f8d'); c.fillStyle = g; c.fillRect(0, 0, w, h)
  c.fillStyle = '#899fc1'; c.fillRect(13, 16, w - 26, 9); c.fillStyle = '#243954'; c.fillRect(13, 25, w - 26, h - 47)
  c.fillStyle = '#53627d'; c.fillRect(15, 26, 32, h - 49); c.fillRect(w - 57, 26, 42, h - 49)
  c.fillStyle = '#4b587b'; c.fillRect(51, 31, w - 113, h - 63)
  const r = seeded(101 + theme)
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#92c4b8' : '#8eafe0'; c.fillRect(57, 39 + i * 7, (w - 137) * (.3 + r() * .68), 2) }
  c.fillStyle = '#7291b9'; c.fillRect(0, h - 6, w, 6)
}

export function portfolio(kind: 'figure' | 'landscape' | 'comics', variant: number): Painter {
  return (c, w, h) => {
    const r = seeded(753 + 193 * variant), line = (pts: readonly Point[], color: string, width: number, fill?: string) => {
      c.beginPath(); pts.forEach(([x, y], i) => { if (i) c.lineTo(x, y); else c.moveTo(x, y) })
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill() }
      c.strokeStyle = color; c.lineWidth = width; c.lineJoin = 'round'; c.stroke()
    }
    c.save(); c.scale(w / 192, h / 256)
    c.fillStyle = '#e2d4bc'; c.fillRect(0, 0, 192, 256); c.fillStyle = '#ede1cc'; c.fillRect(8, 7, 176, 242)
    if (kind === 'figure') {
      c.translate(variant % 2 ? 184 : 9, 7); if (variant % 2) c.scale(-1, 1)
      const seat = 5 + variant % 3 * 6
      c.strokeStyle = '#9e9382'; c.lineWidth = .66
      c.beginPath(); c.ellipse(67, 49, 16, 22, -.26, 0, 7); c.stroke()
      line([[53, 46], [49, 29], [58, 25], [72, 23], [80, 30], [84, 43], [75, 40], [68, 43], [61, 51], [54, 51]], '#62564b', 1.1, '#958979')
      line([[61, 45], [76, 43], [83, 49], [83, 55], [86, 60], [79, 62], [80, 69], [74, 74], [64, 71], [56, 61]], '#746657', .9, '#d4c3ac')
      line([[63, 67], [58, 78], [34, 88], [27, 106], [40, 131], [54, 142], [53, 153], [85, 155], [96, 143], [89, 124], [84, 103], [79, 87], [74, 77], [73, 72]], '#746957', 1.34, '#cdc1ad')
      line([[41, 94], [37, 104], [49, 130], [67, 137], [91, 135], [91, 128], [64, 126], [56, 111], [59, 104]], '#726859', .95, '#d8c8b3')
      line([[79, 94], [91, 100], [93, 111], [115, 122], [125, 119], [127, 126], [111, 130], [86, 122]], '#776a5b', .81, '#d8c8b3')
      line([[52, 144], [61, 143], [82, 147], [110, 151 - seat], [125, 162 - seat], [127, 177], [121, 196], [119, 209], [131, 214], [138, 224], [116, 224], [104, 215], [109, 194], [106, 181], [91, 180], [67, 180], [57, 172]], '#6c6254', 1.23, '#c1b39f')
      line([[73, 169], [89, 158], [134, 156 - seat], [146, 171], [148, 187], [143, 202], [145, 209], [157, 214], [161, 222], [140, 224], [130, 218], [131, 199], [129, 183], [100, 184], [80, 181]], '#736657', 1.2, '#cfbfa7')
      line([[47, 176], [88, 181], [89, 189], [52, 191], [45, 215]], '#8a7a69', 1)
      line([[53, 190], [57, 225], [55, 227], [51, 200]], '#8a7a69', 1)
      line([[65, 42], [74, 42], [75, 46]], '#60574c', 1); line([[73, 54], [79, 54]], '#655749', 1); line([[73, 66], [78, 65]], '#805c4b', .8)
      for (let i = 0; i < 155; i++) {
        const x = 37 + r() * 105, y = 83 + r() * 119
        if (x > 48 && x < 83 && y < 146 || x + (y - 160) * .6 > 103 && y > 147) line([[x, y], [x + 3 + r() * 7, y - 3 - r() * 7]], i % 5 ? '#796f6356' : '#594a4b50', .52)
      }
      c.fillStyle = '#827565'; c.font = 'italic 9px serif'; c.fillText(`Étude ${variant + 1}`, 111, 234)
    } else if (kind === 'comics') {
      c.fillStyle = '#574336'; c.font = 'italic bold 14px serif'; c.fillText(variant % 2 ? 'Storyboard' : 'Nhật ký hình ảnh', 15, 25)
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
        const x = 15 + i * 55, y = 34 + j * 41, a = r()
        c.fillStyle = a > .71 ? '#ddbc9c' : '#e4d4ba'; c.fillRect(x, y, 52, 37); c.strokeStyle = '#826e5a'; c.lineWidth = .8; c.strokeRect(x, y, 52, 37)
        const u = x + 11 + r() * 22, v = y + 11 + r() * 8
        c.beginPath(); c.arc(u, v, 4 + r() * 4, 0, 7); c.moveTo(u - 1, v + 5); c.lineTo(u - 7, v + 20); c.lineTo(u + 13, v + 18); c.strokeStyle = '#755e50'; c.stroke()
        if (a > .43) { c.fillStyle = '#f4ecdc'; c.beginPath(); c.ellipse(x + 40, y + 8.5, 9, 4, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#796855'; c.fillRect(x + 35, y + 8, 7, .72) }
        for (let k = 0; k < 9; k++) { const xx = x + 2 + r() * 48, yy = y + 2 + r() * 33; line([[xx, yy], [xx + 2, yy - 3]], '#7d66585a', .57) }
      }
    } else {
      const palettes = [['#646f82', '#b39562', '#56684c', '#b76832'], ['#92ab9a', '#c3be77', '#4b6453', '#789651'], ['#b8c0b5', '#d47f45', '#743f35', '#dc874b'], ['#669592', '#d3b06d', '#5d7f51', '#d1b155'], ['#9fa0a5', '#c99c83', '#5c6550', '#ac5742']] as const
      const [sky, glow, dark, light] = palettes[variant % palettes.length]
      const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, sky); g.addColorStop(.53, glow); g.addColorStop(1, dark)
      c.fillStyle = '#e8dcc5'; c.fillRect(4, 4, 184, 248); c.fillStyle = g; c.fillRect(17, 20, 158, 216)
      c.save(); c.beginPath(); c.rect(17, 20, 158, 216); c.clip()
      for (let i = 0; i < 680; i++) {
        const x = 17 + r() * 158, y = 22 + r() * 215, slant = r() - .5
        c.strokeStyle = y < 96 ? i % 3 ? `${sky}65` : `${glow}50` : i % 4 ? `${dark}73` : `${light}ba`
        c.lineWidth = 1 + r() * 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() * 27 - 9), y + slant * (y < 130 ? 19 : 9)); c.stroke()
      }
      line([[17, 177], [52, 171], [86, 145], [114, 134], [142, 134], [103, 151], [63, 191], [36, 221], [17, 232]], '#c9ad8844', 1.25, '#c9d1bb8c')
      c.restore()
    }
    c.restore(); noise(c, w, h, 38 * variant + 9, 9)
  }
}
