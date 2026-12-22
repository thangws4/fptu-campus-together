import { deltaSecondFloor } from '../../world/buildings/delta.ts'
import type * as Three from 'three'
import { centered, groupPart, seeded } from '../kit.ts'
import type { Point } from '../../world/campus-layout.ts'
import type { Collider, RoomLayout, RoomRect, Seat } from '../types.ts'
import type { RoomBox } from '../builder.ts'

type XYZ = readonly [number, number, number]
type Wall = 'north' | 'south' | 'east' | 'west'
type Opening = { wall: Wall; from: number; to: number; bottom: number; top: number }
type Style = { floor: number; walls: number; ceiling: number }
export type Footprint = { x: number; z: number; w: number; d: number }
export type Chair = { x: number; z: number; yaw: number; kind: 'student' | 'office' | 'reader' | 'stool'; color?: number }
export const ink = 0x292929, white = 0xf2ede2, steel = 0xa2a9ac, orange = 0xcc6c17
export const tau = Math.PI * 2

export function rect(w: number, d: number): RoomRect { return [-w / 2, -d / 2, w / 2, d / 2] }
export function footprint(x: number, z: number, w: number, d: number): Footprint { return { x, z, w, d } }
export function chairCollider(chair: Chair) {
  return centered(chair.x, chair.z, .48, .48, chair.kind === 'stool' ? .75 : chair.kind === 'office' ? 1.04 : .86)
}
export function seat(chair: Chair, i: number, stand: Point, name = 'Ghế ngồi'): Seat {
  return { id: `seat-${i + 1}`, name, motion: 'sit', at: [chair.x, chair.kind === 'stool' ? .72 : .46, chair.z], yaw: chair.yaw, stand }
}
export function partition(wall: Wall, from: number, to: number, bottom: number, top: number): Opening {
  return { wall, from, to, bottom, top }
}

export async function roomArt(layout: RoomLayout, style: Style, openings: readonly Opening[] = []) {
  // The server reads room metadata without loading the browser's renderer or textures.
  const [T, { buildRoom, instanceRoomBoxes, instanceBatch, canvasTexture, exteriorSky, windowBackdrop, floorFixtureReflection }, { RoomModels, schoolChair, schoolDesk }] = await Promise.all([import('three'), import('../builder.ts'), import('../../assets/room-models.ts')])
  const cx = layout.center?.[0] ?? 0
  const cuts = cx ? openings.map(o => o.wall === 'north' || o.wall === 'south' ? { ...o, from: o.from - cx, to: o.to - cx } : o) : openings
  const built = buildRoom(layout, { ...style, openings: cuts, lights: [] }), models = new RoomModels()
  if (cx) for (const child of built.root.children) if (child instanceof T.Mesh) child.position.x += cx
  const { root } = built, [w, d, h] = layout.size
  const boxes: RoomBox[] = [], lights: RoomBox[] = []
  const rounds = new Map<number, { at: XYZ; size: XYZ; color: number; rotation: XYZ }[]>()
  let glassMaterial: InstanceType<typeof T.MeshPhongMaterial> | undefined
  const cleanup: (() => void)[] = []

  function box(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, turn = 0, glow = false) {
    ;(glow ? lights : boxes).push({ at: [x, y, z], size: [sx, sy, sz], color, turn })
  }
  function round(at: XYZ, size: XYZ, color: number, rotation: XYZ = [0, 0, 0], sides = 12) {
    groupPart(rounds, sides, { at, size, color, rotation })
  }
  function tube(a: XYZ, b: XYZ, radius: number, color: number, sides = 8) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
    const rotation = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx, dy, dz).normalize()))
    round([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [radius, Math.hypot(dx, dy, dz), radius], color, [rotation.x, rotation.y, rotation.z], sides)
  }
  function plane(width: number, height: number, at: XYZ, material: InstanceType<typeof T.Material>, yaw = 0, pitch = 0) {
    const mesh = new T.Mesh(new T.PlaneGeometry(width, height), material)
    mesh.rotation.set(pitch, yaw, 0, 'YXZ'); mesh.position.set(...at); root.add(mesh)
    return mesh
  }
  function glass(width: number, height: number, at: XYZ, yaw = 0) {
    glassMaterial ??= new T.MeshPhongMaterial({ color: 0xb6d5d6, specular: 0xf0fdff, shininess: 76, transparent: true, opacity: .19, depthWrite: false, side: T.DoubleSide })
    return plane(width, height, at, glassMaterial, yaw)
  }
  function texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D, random: () => number) => void, seed = 14, srgb = true) {
    return canvasTexture(width, height, ctx => paint(ctx, seeded(seed, 'xorshift')), 4, srgb ? T.SRGBColorSpace : T.NoColorSpace)
  }
  function sign(width: number, height: number, at: XYZ, title: string, sub = '', yaw = 0, bg = '#f4eee5', fg = '#34474a') {
    const texW = width >= 1 ? 768 : 384, texH = Math.max(64, Math.round(texW * height / width))
    const map = texture(texW, texH, ctx => {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, texW, texH)
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.font = `bold ${Math.min(texH * .5, texW * .8 / Math.max(title.length * .53, 1))}px system-ui`
      ctx.fillText(title, texW / 2, texH * (sub ? .38 : .52), texW * .92)
      if (sub) { ctx.font = `600 ${texH * .18}px system-ui`; ctx.fillText(sub, texW / 2, texH * .75, texW * .9) }
    })
    return plane(width, height, at, new T.MeshBasicMaterial({ map }), yaw)
  }
  function floor(kind: 'tile' | 'stone' | 'wood' | 'herringbone', color: number, scale = 2, area = { x: 0, z: 0, w, d }, y = .006) {
    const hex = color.toString(16).padStart(6, '0')
    const map = texture(512, 512, (ctx, random) => {
      ctx.fillStyle = `#${hex}`; ctx.fillRect(0, 0, 512, 512)
      if (kind === 'wood' || kind === 'herringbone') {
        const grain = (x: number, z: number, pw: number, pd: number) => {
          ctx.save(); ctx.translate(x, z); ctx.beginPath(); ctx.rect(0, 0, pw, pd); ctx.clip()
          ctx.fillStyle = `#${hex}`; ctx.fillRect(0, 0, pw, pd)
          const variance = kind === 'herringbone' ? .13 : .16
          ctx.fillStyle = random() > .55 ? `rgba(255,207,124,${random() * variance})` : `rgba(38,20,12,${random() * variance})`; ctx.fillRect(0, 0, pw, pd)
          for (let i = 0; i < 64; i++) {
            const u = random() * pw, v = random() * pd
            ctx.fillStyle = i % 3 ? `rgba(48,23,8,${random() * .19})` : `rgba(255,213,147,${random() * .25})`
            ctx.fillRect(u, v - 34, .3 + random() * 1.1, 20 + random() * pd)
          }
          ctx.strokeStyle = '#41270d66'; ctx.lineWidth = 1; ctx.strokeRect(.5, .5, pw - 1, pd - 1); ctx.restore()
        }
        if (kind === 'wood') for (let col = 0; col < 12; col++) {
          const pw = 512 / 12, joint = 72 + Math.floor(random() * 352)
          grain(col * pw, 0, pw, joint); grain(col * pw, joint, pw, 512 - joint)
        } else {
          ctx.translate(256, 256); ctx.rotate(Math.PI / 4)
          const short = 512 / (8 * Math.SQRT2), long = short * 4
          for (let lane = -5; lane <= 5; lane++) for (let k = -14; k <= 14; k++) {
            const x = lane * long * 2 + k * short, z = k * short
            grain(x, z, short, long)
            ctx.save(); ctx.translate(x, z); ctx.rotate(-Math.PI / 2); grain(0, 0, short, long); ctx.restore()
          }
        }
      } else {
        const count = kind === 'stone' ? 3 : 4, tile = 512 / count
        for (let i = 0; i < count; i++) for (let j = 0; j < count; j++) {
          const x = i * tile, z = j * tile
          ctx.save(); ctx.beginPath(); ctx.rect(x, z, tile, tile); ctx.clip()
          const gradient = ctx.createLinearGradient(x, z, x + tile, z + tile)
          gradient.addColorStop(0, `rgba(255,244,230,${random() * .19})`); gradient.addColorStop(1, `rgba(37,30,27,${random() * .17})`)
          ctx.fillStyle = gradient; ctx.fillRect(x, z, tile, tile)
          const spots = kind === 'stone' ? 380 : 48
          for (let k = 0; k < spots; k++) {
            ctx.fillStyle = k % 2 ? '#f6e4bd42' : '#46362536'
            ctx.fillRect(x + random() * tile, z + random() * tile, .5 + random() * 2.5, .4 + random() * 1.1)
          }
          if (kind === 'stone') for (let m = 0; m < 40; m++) {
            const ix = x + random() * tile, iz = z + random() * tile, spread = 18 + random() * tile * .52
            ctx.strokeStyle = m % 3 ? '#fcf6df27' : '#775f4738'; ctx.beginPath(); ctx.moveTo(ix - spread, iz + spread)
            ctx.bezierCurveTo(ix - spread * .34, iz + 4, ix + random() * 24, iz - spread * .88, ix + spread * .8, iz - spread); ctx.stroke()
          }
          ctx.restore(); ctx.strokeStyle = '#554a4266'; ctx.lineWidth = 1.15; ctx.strokeRect(x, z, tile, tile)
        }
      }
    })
    map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(area.w / scale, area.d / scale)
    return plane(area.w, area.d, [area.x, y, area.z], new T.MeshPhongMaterial({ map, specular: kind === 'tile' ? 0x292620 : 0x4b4031, shininess: 53 }), 0, -Math.PI / 2)
  }
  let sky: InstanceType<typeof T.MeshBasicMaterial> | undefined
  let campus: InstanceType<typeof T.MeshBasicMaterial> | undefined
  function backdrop(withBuilding: boolean) {
    exteriorSky(root)
    const map = texture(768, 256, (ctx, random) => {
      const fade = ctx.createLinearGradient(0, 0, 0, 256)
      fade.addColorStop(.46, '#a5b28e00'); fade.addColorStop(.66, '#a5b28e'); fade.addColorStop(1, '#789367')
      ctx.fillStyle = fade; ctx.fillRect(0, 0, 768, 256)
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = ['#647d54', '#8a9e6d', '#a6b27a', '#5a7c4f'][i % 4]
        ctx.beginPath(); ctx.ellipse(random() * 768, 143 + random() * 72, random() * 21 + 3, random() * 10 + 2, 0, 0, tau); ctx.fill()
      }
      if (withBuilding) {
        for (const [x, bw, by] of [[420, 208, 55], [620, 114, 107]]) {
          ctx.fillStyle = '#b3bdc0'; ctx.fillRect(x, by, bw, 172 - by)
          for (let y = by + 12; y < 165; y += 23) {
            ctx.fillStyle = '#d4d9d7'; ctx.fillRect(x, y - 3, bw, 4)
            ctx.fillStyle = '#698997'; ctx.fillRect(x + 6, y + 1, bw - 12, 12)
            ctx.fillStyle = '#9eacb2'; for (let u = x + 12; u < x + bw - 10; u += 13) ctx.fillRect(u, y, 2, 14)
          }
        }
      }
      for (let tree = 0; tree < 8; tree++) {
        const x = random() * 800 - 20, y = 107 + random() * 79, spread = 18 + random() * 63
        ctx.fillStyle = '#706751'; ctx.fillRect(x - 2, y + 4, 4, 243 - y)
        for (let j = 0; j < 170; j++) {
          const angle = random() * tau, dist = Math.sqrt(random()), yy = y + dist * Math.sin(angle) * (spread * .66)
          ctx.fillStyle = ['#395d36', '#527544', '#6f914c', '#91a65a', '#a8bd69'][j % 5] + 'bb'
          ctx.beginPath(); ctx.ellipse(x + dist * Math.cos(angle) * spread, yy, 2 + random() * 10, 1 + random() * 5, random(), 0, tau); ctx.fill()
        }
      }
      ctx.fillStyle = '#c5c6b9'; ctx.fillRect(0, 229, 768, 13)
      ctx.fillStyle = '#e4e1d2'; ctx.fillRect(0, 242, 768, 5)
    }, withBuilding ? 40 : 79)
    return windowBackdrop(map, 0xe5eee9)
  }
  function panel(wall: Wall, from: number, to: number, bottom: number, top: number, color = 0x869091, inset = .028, glow = false) {
    const alongX = wall === 'north' || wall === 'south', axis = (from + to) / 2, edge = (alongX ? 0 : cx) + (wall === 'north' || wall === 'west' ? -1 : 1) * ((alongX ? d : w) / 2 - inset)
    const cy = (bottom + top) / 2, len = to - from, ht = top - bottom
    if (alongX) box(axis, cy, edge, len, ht, .045, color, 0, glow)
    else box(edge, cy, axis, .045, ht, len, color, 0, glow)
  }
  function window(opening: Opening, bays: number, blind = 0, withBuilding = false, doors = false) {
    const { wall, from, to, bottom, top } = opening, length = to - from, alongX = wall === 'north' || wall === 'south'
    const direction = (wall === 'north' || wall === 'west' ? -1 : 1), edge = (alongX ? 0 : cx) + direction * ((alongX ? d : w) / 2 + .04)
    const yaw = wall === 'north' ? 0 : wall === 'south' ? Math.PI : wall === 'east' ? -Math.PI / 2 : Math.PI / 2
    const at = (u: number, y: number, outward = 0): XYZ => alongX ? [u, y, edge + direction * outward] : [edge + direction * outward, y, u]
    const center = (from + to) / 2
    const sceneMaterial = withBuilding ? campus ??= backdrop(true) : sky ??= backdrop(false)
    const view = plane(length + .08, top - bottom + .08, at(center, (bottom + top) / 2, .066), sceneMaterial, yaw)
    for (let i = 0; i <= bays; i++) {
      const u = from + i * length / bays
      panel(wall, u - .025, u + .025, bottom, top, 0x626c6d, .02)
      if (doors && i < bays && i > 0) {
        panel(wall, u - .15, u - .115, .93, 1.38, steel, .1)
        panel(wall, u + .115, u + .15, .93, 1.38, steel, .1)
      }
      if (blind > 0 && i < bays) {
        panel(wall, u + .032, u + length / bays - .032, top - blind, top - .035, 0x899193, .062)
        panel(wall, u + .025, u + length / bays - .025, top - blind - .026, top - blind, 0x717c7f, .075)
      }
    }
    for (const y of [bottom, top, doors ? 2.15 : bottom + (top - bottom) * .33]) panel(wall, from, to, y - .024, y + .024, 0x9fa9aa)
    if (bottom > .1) panel(wall, from - .05, to + .05, bottom - .055, bottom, white, .06)
    if (doors) for (let i = 1; i < 4; i++) panel(wall, from + .05, to - .05, .86 + i * .055, .878 + i * .055, 0xc3c9c1, .018)
    return view
  }
  function door(wall: Wall, x: number, width: number, color = 0x78472b, label = 'LỐI RA') {
    panel(wall, x - width / 2 - .05, x + width / 2 + .05, 0, 2.39, 0x423d35, .035)
    panel(wall, x - width / 2, x + width / 2, .025, 2.33, color, .065)
    for (const k of [-1, 1]) {
      const u = x + k * width * .19
      panel(wall, u - .076, u + .076, .68, 2.13, 0x332e28, .095)
      panel(wall, u - .056, u + .056, .7, 2.1, 0x7b8c89, .123)
      panel(wall, x + k * .08 - .018, x + k * .08 + .018, .92, 1.19, steel, .15)
    }
    panel(wall, x - .01, x + .01, .03, 2.31, 0x453a31, .1)
    if (!label) return
    const yaw = wall === 'north' ? 0 : wall === 'south' ? Math.PI : wall === 'east' ? -Math.PI / 2 : Math.PI / 2
    const horizontal = wall === 'north' || wall === 'south'
    const p = (wall === 'north' || wall === 'west' ? -1 : 1) * ((horizontal ? d : w) / 2 - .062)
    sign(.62, .19, horizontal ? [x, 2.55, p] : [p, 2.55, x], label, '', yaw, '#29533d', '#f3f7eb')
  }
  function baseboards(color = 0x89572f) {
    panel('north', cx - w / 2, cx + w / 2, .014, .095, color)
    panel('south', cx - w / 2, cx + w / 2, .014, .095, color)
    panel('east', -d / 2, d / 2, .014, .095, color)
    panel('west', -d / 2, d / 2, .014, .095, color)
  }
  function panelLight(x: number, z: number, y: number, width = .91, depth = .55, hang = true) {
    box(x, y, z, width, .055, depth, 0xd1d2c9)
    box(x, y - .033, z, width - .055, .012, depth - .055, 0xfffbeb, 0, true)
    const c = 0xb7bdb8
    for (let i = -2; i <= 2; i++) box(x + i * width / 6, y - .044, z, .012, .011, depth - .042, c)
    for (let i = -1; i <= 1; i++) box(x, y - .044, z + i * depth * .21, width - .046, .011, .012, c)
    if (hang) for (const dx of [-width * .38, width * .38]) box(x + dx, y + .12, z, .013, .25, .013, 0x858986)
  }
  function downlight(x: number, y: number, z: number, radius = .09, color = 0xfff8e5) {
    round([x, y, z], [radius, .032, radius], 0xc6c5b7)
    box(x, y - .022, z, radius * 1.36, .008, radius * 1.36, color, Math.PI / 4, true)
  }
  function cassette(x: number, z: number, y: number, size = .85, trim = 0xf1ede3) {
    box(x, y, z, size, .16, size, trim)
    box(x, y - .086, z, size * .63, .022, size * .63, 0x696c66)
    for (let i = -6; i <= 6; i++) box(x + i * size * .046, y - .099, z, .012, .01, size * .59, 0x9d9f95)
    for (const dx of [-1, 1]) {
      box(x + dx * size * .434, y - .08, z, size * .064, .018, size * .72, 0x494c46)
      box(x, y - .08, z + dx * size * .434, size * .72, .018, size * .064, 0x494c46)
    }
  }
  function fan(x: number, z: number, y: number) {
    round([x, y + .16, z], [.035, .29, .035], 0x8e9389)
    round([x, y, z], [.18, .064, .18], 0xa2a69b, [.25, 0, .35])
    round([x, y - .048, z], [.05, .043, .05], 0x656961)
    for (let i = 0; i < 8; i++) box(x, y - .043, z, .31, .007, .013, 0x777f75, i * Math.PI / 8)
  }
  function exposed(panelXs: readonly number[], panelZs: readonly number[], redPipe = true) {
    for (const x of panelXs) {
      box(x + .42, h - .14, 0, .31, .27, d - .1, 0x92918a)
      for (let i = 0; i < 3; i++) box(x + .65 + i * .051, h - .063, 0, .018, .024, d - .25, 0x666964)
      for (const z of panelZs) panelLight(x, z, h - .31)
    }
    for (const z of panelZs) {
      box(0, h - .17, z + .76, w - .08, .33, .28, 0x918f88)
      if (redPipe) {
        tube([-w / 2 + .12, h - .32, z + .51], [w / 2 - .12, h - .32, z + .51], .026, 0x981e16)
        for (const x of panelXs) tube([x + .18, h - .33, z + .51], [x + .18, h - .03, z + .51], .018, 0x981e16)
      }
    }
  }
  function table(f: Footprint, surface = 0xeeede4, frame = 0xa6a9a5, height = .76, screen = false) {
    const { x, z, w, d } = f
    box(x, height - .034, z, w, .068, d, surface)
    for (const dx of [-w / 2 + .08, w / 2 - .08]) {
      for (const dz of [-d / 2 + .07, d / 2 - .07]) box(x + dx, height / 2 - .026, z + dz, .045, height - .052, .05, frame)
      box(x + dx, .061, z, .043, .036, Math.max(.05, d - .08), frame)
    }
    if (screen) {
      box(x, .57, z - d * .36, w - .22, .215, .025, 0x989b94)
      for (let i = -3; i <= 3; i++) box(x + i * w / 8, .56, z - d * .38, .016, .136, .006, 0x797f7c)
    }
  }
  function classroomDesk(f: Footprint, screened: boolean) {
    models.add('lecture-desk', schoolDesk(f.x, 0, f.z, Math.PI, f.w, f.d),
      () => table(f, 0xf7f3e8, screened ? 0xb1b5ae : 0xb6b9b4, .76, screened))
  }
  function chair(c: Chair, offsetY = 0) {
    if (c.kind === 'student' || c.kind === 'reader') {
      const color = c.color ?? (c.kind === 'student' ? orange : white)
      models.add('classroom-chair', schoolChair(c.x, offsetY, c.z, c.yaw, color, .46), () => drawChair(c, offsetY))
    } else drawChair(c, offsetY)
  }
  function drawChair(c: Chair, offsetY: number) {
    const { x, z, yaw, kind } = c, col = c.color ?? (kind === 'student' ? orange : kind === 'office' ? ink : white)
    const sy = kind === 'stool' ? .72 : .46, cos = Math.cos(yaw), sin = Math.sin(yaw)
    const pos = (a: number, b: number, dy: number): XYZ => [x + a * cos + b * sin, dy + offsetY, z - a * sin + b * cos]
    const block = (a: number, y: number, b: number, u: number, v: number, s: number, color: number) => box(...pos(a, b, y), u, v, s, color, yaw)
    block(0, sy - .027, 0, .455, .064, .43, kind === 'student' ? ink : col)
    if (kind === 'office') {
      round(pos(0, 0, .24), [.032, .38, .032], steel)
      for (let i = 0; i < 5; i++) {
        const a = i * tau / 5, px = Math.cos(a) * .23, pz = Math.sin(a) * .23
        tube(pos(0, 0, .13), pos(px, pz, .063), .019, steel)
        round(pos(px, pz, .041), [.028, .039, .028], ink)
      }
      block(0, .74, -.203, .46, .47, .091, col)
      for (let i = -4; i <= 4; i++) block(i * .045, .76, -.152, .009, .28, .009, 0x4c5052)
      for (const dx of [-.245, .245]) {
        block(dx, .56, -.05, .028, .19, .037, steel); block(dx, .654, -.032, .05, .031, .26, ink)
      }
    } else {
      const legs = kind === 'student' ? 0xb1b8b7 : 0xd2d8d5
      for (const a of [-1, 1]) for (const b of [-1, 1]) tube(pos(a * .17, b * .15, sy - .049), pos(a * .227, b * .217, .025), .015, legs)
      if (kind === 'stool') {
        for (const b of [-1, 1]) tube(pos(-.2, b * .165, .24), pos(.2, b * .165, .24), .013, legs)
      } else {
        for (const a of [-1, 1]) tube(pos(a * .195, -.163, sy - .07), pos(a * .201, -.232, sy + .34), .014, legs)
        block(0, sy + .255, -.229, .445, kind === 'student' ? .237 : .254, .048, col)
        if (kind === 'reader') for (let j = -3; j <= 3; j++) block(j * .046, sy + .27, -.203, .01, .13, .008, 0xc3c9c8)
      }
    }
  }
  function computer(x: number, z: number, yaw = 0, top = .76, wide = .5) {
    box(x, top + .011, z, .22, .022, .17, 0x292d2e, yaw)
    box(x, top + .129, z, .042, .232, .047, 0x474b4b, yaw)
    box(x, top + .297, z, wide, .301, .035, 0x34383a, yaw)
    const s = Math.sin(yaw), c = Math.cos(yaw)
    box(x + s * .023, top + .3, z + c * .023, wide - .028, .272, .006, 0x171d23, yaw)
    box(x + s * .29, top + .014, z + c * .29, .316, .026, .105, 0x282b2b, yaw)
    box(x + s * .28 + c * .243, top + .021, z + c * .28 - s * .243, .062, .038, .084, 0x222728, yaw)
  }
  function bin(x: number, z: number, color = 0x96988e) {
    box(x, .176, z, .255, .352, .235, color); box(x, .358, z, .283, .052, .256, 0x555953)
    box(x, .388, z, .181, .009, .131, 0x292b28)
  }
  function plant(x: number, z: number, height = 1, y = 0) {
    models.add('planter', { x, y, z, yaw: (x + z) * .49, size: height / 1.03 }, () => drawPlant(x, z, height, y))
  }
  function drawPlant(x: number, z: number, height: number, y: number) {
    round([x, y + height * .15, z], [height * .19, height * .3, height * .19], 0xdecec0)
    round([x, y + height * .305, z], [height * .169, .02, height * .169], 0x54483a)
    for (let i = 0; i < 7; i++) {
      const walk = i * 2.4, r = height * (.12 + .018 * i), px = x + Math.cos(walk) * r, pz = z + Math.sin(walk) * r
      const py = y + height * (.51 + .056 * (i % 4))
      tube([x, y + height * .28, z], [px, py + height * .19, pz], .009 * height, 0x526d3e)
      round([px, py, pz], [height * .08, height * .28, height * .045], i % 2 ? 0x507535 : 0x719149, [.66, walk, .44], 8)
    }
  }
  function clock(x: number, y: number, z: number, yaw = 0) {
    const map = texture(256, 256, ctx => {
      ctx.fillStyle = '#733d28'; ctx.beginPath(); ctx.arc(128, 128, 126, 0, tau); ctx.fill()
      ctx.fillStyle = '#ededdd'; ctx.beginPath(); ctx.arc(128, 128, 111, 0, tau); ctx.fill()
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 21px serif'
      ctx.fillStyle = '#2b3027'; ctx.strokeStyle = '#36352e'
      for (let i = 0; i < 12; i++) { const a = i * tau / 12; ctx.fillText(String(i || 12), 128 + Math.sin(a) * 84, 128 - Math.cos(a) * 84) }
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(93, 98); ctx.lineTo(128, 128); ctx.lineTo(183, 76); ctx.stroke()
    })
    plane(.34, .34, [x, y, z], new T.MeshBasicMaterial({ map, alphaTest: .5 }), yaw)
  }
  function board(x: number, z: number, width: number, screenWidth: number, notation = false, yaw = 0) {
    const s = Math.sin(yaw), c = Math.cos(yaw), at = (u: number, y: number, offset: number): XYZ => [x + u * c + offset * s, y, z - u * s + offset * c]
    const sideWidth = (width - screenWidth) / 2 - .12
    for (const sign of [-1, 1]) {
      const p = sign * (screenWidth + sideWidth) / 2 + sign * .07
      box(...at(p, 1.69, 0), sideWidth, 1.11, .041, 0xbac7c2, yaw)
      box(...at(p, 1.105, .058), sideWidth + .08, .046, .121, white, yaw)
      for (const corner of [-1, 1]) for (const y of [1.184, 2.201]) box(...at(p + corner * (sideWidth / 2 - .064), y, .026), .029, .029, .014, steel, yaw)
      box(...at(p + .17, 1.135, .06), .14, .021, .046, 0x282828, yaw)
    }
    const screen = texture(256, 128, ctx => {
      const wash = ctx.createLinearGradient(0, 110, 235, 0); wash.addColorStop(0, '#212327'); wash.addColorStop(.48, '#15181c'); wash.addColorStop(1, '#292d32')
      ctx.fillStyle = wash; ctx.fillRect(0, 0, 256, 128)
      ctx.fillStyle = '#68707721'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(217, 0); ctx.lineTo(79, 128); ctx.lineTo(0, 128); ctx.fill()
    })
    box(...at(0, 1.735, .058), screenWidth, 1.22, .065, 0x181c1c, yaw)
    plane(screenWidth - .05, 1.166, at(0, 1.735, .095), new T.MeshBasicMaterial({ map: screen }), yaw)
    clock(...at(0, 2.616, .026), yaw)
    if (notation) {
      const notes = texture(512, 208, (ctx, random) => {
        ctx.font = 'italic bold 22px serif'; ctx.fillStyle = '#343d3c'; ctx.fillText('Lý cây đa', 24, 25)
        ctx.strokeStyle = '#58625f'; ctx.lineWidth = 1.4
        for (const y of [56, 105, 154]) {
          for (let line = 0; line < 5; line++) { ctx.beginPath(); ctx.moveTo(20, y + line * 6); ctx.lineTo(480, y + line * 6); ctx.stroke() }
          for (let note = 0; note < 16; note++) {
            const x = 32 + note * 28, ny = y + 3 + Math.floor(random() * 8) * 3
            ctx.beginPath(); ctx.ellipse(x, ny, 4, 3, -.35, 0, tau); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 3, ny); ctx.lineTo(x + 3, ny - 17); ctx.stroke()
          }
        }
      })
      plane(sideWidth * .85, .71, at((screenWidth + sideWidth) / 2 + .07, 1.7, .035), new T.MeshBasicMaterial({ map: notes, alphaTest: .4 }), yaw)
    }
  }
  function fireBox(x: number, z: number, yaw = 0) {
    box(x, .6, z, .49, .93, .154, 0xa92a23, yaw)
    const s = Math.sin(yaw), c = Math.cos(yaw)
    box(x + s * .083, .64, z + c * .083, .3, .55, .018, 0x492825, yaw)
    sign(.42, .12, [x + s * .099, .966, z + c * .099], 'PCCC', '', yaw, '#b7251b', '#ffedcb')
  }
  function bronzeDrum(x: number, z: number, width: number, floorY: number) {
    box(x, floorY + .13, z, width * 1.5, .26, width * 1.44, 0x9d645b)
    box(x, floorY + .261, z, width * 1.5, .018, width * 1.44, 0xad7550)
    models.add('dong-son-drum', { x, y: floorY + .27, z, yaw: 0, size: width / 1.04, paint: { 'Antique grey-green bronze': 0xad9f83 } }, () => drawBronzeDrum(x, z, width, floorY + .27))
  }
  function drawBronzeDrum(x: number, z: number, width: number, base: number) {
    const radius = width / 2
    const bronze = texture(512, 256, (ctx, random) => {
      const grad = ctx.createLinearGradient(0, 0, 0, 256)
      for (const [y, color] of [[0, '#8b714d'], [.22, '#92754e'], [.28, '#635b43'], [.61, '#796a55'], [.69, '#a18658'], [.92, '#66573e'], [1, '#8d7150']] as const) grad.addColorStop(y, color)
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 256)
      for (let i = 0; i < 5100; i++) { ctx.fillStyle = i % 3 ? '#222c1b16' : '#f4d49723'; ctx.fillRect(random() * 512, random() * 256, .3 + random() * 5, .5 + random() * 2) }
      ctx.strokeStyle = '#dfbb787a'; ctx.lineWidth = 1
      for (const y of [8, 14, 28, 33, 84, 90, 157, 170, 224, 239, 244]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke() }
      for (let x = 0; x <= 512; x += 9) {
        for (const y of [45, 139, 209]) { ctx.beginPath(); ctx.moveTo(x - 4, y + 4); ctx.lineTo(x, y - 4); ctx.lineTo(x + 4, y + 4); ctx.stroke() }
        ctx.fillStyle = '#d3b17d80'; ctx.fillRect(x + 2, 106, 2, 18)
      }
    }, 172)
    const profile = [[.73, .01], [.83, .01], [.83, .045], [.76, .11], [.644, .23], [.59, .35], [.59, .46], [.61, .49], [.73, .515], [.802, .53], [.9, .6], [.975, .67], [1, .715], [1, .767], [.94, .78]]
    const body = new T.Mesh(new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r * radius, y * width)), 56),
      new T.MeshPhongMaterial({ map: bronze, bumpMap: bronze, bumpScale: .015, specular: 0x604e32, shininess: 31 }))
    body.position.set(x, base, z); root.add(body)
    const medallion = texture(1024, 1024, (ctx, random) => {
      ctx.translate(512, 512)
      const patina = ctx.createRadialGradient(-125, -155, 45, 16, 32, 543)
      patina.addColorStop(0, '#ad8955'); patina.addColorStop(.55, '#86704b'); patina.addColorStop(1, '#5e583f')
      ctx.fillStyle = patina; ctx.fillRect(-512, -512, 1024, 1024)
      for (let i = 0; i < 16500; i++) {
        ctx.fillStyle = i % 4 ? '#272c2218' : '#f4cc7c27'
        ctx.fillRect(random() * 1024 - 512, random() * 1024 - 512, .5 + random() * 6, .4 + random() * 3)
      }
      function embossed(width: number) {
        ctx.strokeStyle = '#3b392bc9'; ctx.lineWidth = width + 2; ctx.stroke()
        ctx.save(); ctx.translate(-1.15, -1.3); ctx.strokeStyle = '#d1b174c6'; ctx.lineWidth = width; ctx.stroke(); ctx.restore()
      }
      for (const r of [116, 122, 130, 165, 173, 184, 198, 205, 291, 299, 307, 326, 336, 386, 395, 450, 460, 467, 485, 497]) {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, tau); embossed(r === 497 ? 5 : 2.5)
      }
      ctx.beginPath()
      for (let i = 0; i < 24; i++) {
        const a = i * tau / 24 - Math.PI / 2, r = i % 2 ? 42 : 114
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath(); ctx.fillStyle = '#d0ad72'; ctx.fill(); embossed(4)
      for (let i = 0; i < 12; i++) {
        ctx.save(); ctx.rotate(i * tau / 12)
        ctx.beginPath(); ctx.moveTo(0, -286); ctx.quadraticCurveTo(7, -289, 10, -278)
        ctx.lineTo(5, -267); ctx.lineTo(19, -257); ctx.lineTo(37, -259); ctx.lineTo(27, -249); ctx.lineTo(14, -247)
        ctx.lineTo(30, -222); ctx.lineTo(12, -230); ctx.lineTo(3, -242); ctx.lineTo(-15, -236)
        ctx.lineTo(-30, -213); ctx.lineTo(-25, -244); ctx.lineTo(-10, -252); ctx.lineTo(-20, -263)
        ctx.lineTo(-7, -259); ctx.lineTo(-4, -278); ctx.closePath()
        ctx.fillStyle = '#bca06a'; ctx.fill(); embossed(3); ctx.restore()
      }
      for (const [count, inner, outer] of [[45, 134, 160], [92, 339, 375], [100, 405, 444]] as const) {
        for (let i = 0; i < count; i++) {
          ctx.save(); ctx.rotate(i * tau / count); const wide = inner * Math.PI / count * .72
          ctx.beginPath(); ctx.moveTo(-wide, -inner); ctx.lineTo(0, -outer); ctx.lineTo(wide, -inner); ctx.closePath(); embossed(2)
          ctx.beginPath(); ctx.arc(0, -inner - 5, 1.8, 0, tau); ctx.fillStyle = '#c9a976'; ctx.fill(); ctx.restore()
        }
      }
    }, 19)
    const face = new T.Mesh(new T.CircleGeometry(radius * .97, 64), new T.MeshPhongMaterial({ map: medallion, bumpMap: medallion, bumpScale: .012, shininess: 37, specular: 0x77704c }))
    face.rotation.x = -Math.PI / 2; face.position.set(x, base + .78 * width, z); root.add(face)
    const rim = new T.Mesh(new T.TorusGeometry(radius * .97, .016 * width, 8, 56), new T.MeshPhongMaterial({ color: 0x8a6c41, shininess: 38 }))
    rim.rotation.x = -Math.PI / 2; rim.position.copy(face.position); root.add(rim)
    const handleGeom = new T.TorusGeometry(.074 * width, .013 * width, 6, 14, Math.PI)
    const handleMaterial = new T.MeshLambertMaterial({ color: 0x674d2f })
    for (let i = 0; i < 4; i++) {
      const angle = i * Math.PI / 2 + Math.PI / 4
      const handle = new T.Mesh(handleGeom, handleMaterial); handle.rotation.set(0, angle, Math.PI, 'YXZ')
      handle.position.set(x + Math.sin(angle) * radius * .94, base + .59 * width, z + Math.cos(angle) * radius * .94); root.add(handle)
    }
  }
  function finish() {
    return models.complete({ ...built, dispose() { for (const release of cleanup) release(); built.dispose() } }, () => {
      if (boxes.length) root.add(instanceRoomBoxes(boxes))
      if (lights.length) root.add(instanceRoomBoxes(lights, true))
      for (const [sides, batch] of rounds) {
        root.add(instanceBatch(new T.CylinderGeometry(1, 1, 1, sides), new T.MeshLambertMaterial(), batch, (pose, { at, size, color, rotation }) => {
          pose.position.set(...at); pose.scale.set(...size); pose.rotation.set(...rotation); return color
        }))
      }
    })
  }
  return { T, root, box, round, tube, plane, glass, texture, sign, floor, window, door, panel, baseboards, panelLight, downlight, cassette, fan, exposed, table, classroomDesk, chair, computer, bin, plant, clock, board, fireBox, bronzeDrum, finish, cleanup, models, floorFixtureReflection }
}

type ClassroomFurniture = { tables: Footprint[]; chairs: Chair[]; teacher: Footprint; deskChair: Chair; colliders: Collider[]; seats: Seat[] }

export function classroomFurniture(beta: boolean): ClassroomFurniture {
  const tables: Footprint[] = [], chairs: Chair[] = [], seats: Seat[] = []
  for (const z of beta ? [-2.19, -.4, 1.41, 3.27] : [-2.01, -.25, 1.51, 3.27]) for (const x of [-2.76, 2.76]) {
    tables.push(footprint(x, z, 3.47, .45))
    for (const dx of [-1.045, 0, 1.045]) {
      const chair: Chair = { x: x + dx, z: z + .49, yaw: Math.PI, kind: 'student', color: !beta && chairs.length % 11 === 8 ? 0x303638 : undefined }
      seats.push({ ...seat(chair, chairs.length, [chair.x, z + 1.135], 'Ghế học sinh'), pose: 'desk' }); chairs.push(chair)
    }
  }
  const teacher = footprint(-3.43, -3.69, 1.37, .57)
  const deskChair: Chair = { x: -3.43, z: -4.24, yaw: 0, kind: 'office', color: 0x833933 }
  seats.push({ ...seat(deskChair, chairs.length, [-2.34, -4.24], 'Ghế giảng viên'), pose: 'desk' })
  return { tables, chairs, teacher, deskChair, seats, colliders: [...tables.map(f => centered(f.x, f.z, f.w, f.d, .76)), ...chairs.map(chairCollider), centered(teacher.x, teacher.z, teacher.w, teacher.d, .76), chairCollider(deskChair)] }
}

export async function classroomArt(layout: RoomLayout, f: ClassroomFurniture, beta: boolean) {
  const [w, d, h] = layout.size
  const west = partition('west', -4.43, 3.43, .87, 2.92), east = partition('east', -2.88, 2.97, .89, 2.93)
  const rear = partition('south', -5.12, 5.12, .86, 2.94)
  const art = await roomArt(layout, { floor: 0xa4978c, walls: beta ? 0xd4d5d1 : 0xcdd0c9, ceiling: beta ? 0xe5e3d8 : 0xa8aaa0 }, beta ? [west, east, rear] : [west])
  const { T, root, floor, box, window, door, baseboards, panelLight, cassette, fan, exposed, board, table, chair, bin } = art
  floor('tile', beta ? 0x99958e : 0xb8a997, 2.56); baseboards(beta ? 0x8b7d70 : 0x9c6034)
  window(west, beta ? 6 : 5, .6, true)
  if (beta) {
    window(east, 5, .56, true); window(rear, 6, .31, true)
    door('east', -3.79, 1.26, 0x414343)
  } else door('south', 0, 1.25, 0x8b5336)
  if (beta) {
    for (let x = -.5 * w + .38; x < .5 * w; x += .64) box(x, h - .004, 0, .012, .01, d, 0xb3b3a9)
    for (let z = -.5 * d + .35; z < .5 * d; z += .64) box(0, h - .004, z, w, .01, .012, 0xb3b3a9)
    for (const x of [-3.65, 0, 3.65]) for (const z of [-2.9, 0, 2.9]) panelLight(x, z, h - .024, .88, .54, false)
  } else exposed([-3.94, -1.35, 1.36, 3.9], [-2.97, -.18, 2.87], false)
  cassette(.15, .88, h - .13, .89, beta ? 0xe0dbca : 0xf2eee2)
  fan(-2.25, .8, h - .23); fan(2.2, .57, h - .23)
  board(.16, -d / 2 + .09, 7.65, 2.41)
  if (beta) {
    const reflection = art.texture(128, 64, ctx => {
      const sheen = ctx.createLinearGradient(0, 64, 128, 0)
      sheen.addColorStop(0, '#b4c7c51a'); sheen.addColorStop(.32, '#c1d5cc46'); sheen.addColorStop(1, '#5a6d6920')
      ctx.fillStyle = sheen; ctx.fillRect(0, 0, 128, 64)
      ctx.fillStyle = '#9db1ad3d'
      for (const x of [23, 47, 71, 95]) ctx.fillRect(x, 28, 2, 19)
    })
    art.plane(1.25, .68, [-.995, 1.57, -d / 2 + .135], new T.MeshBasicMaterial({ map: reflection, transparent: true, depthWrite: false }))
  }
  for (const x of [-4.45, 4.55]) {
    box(x, h - .32, -d / 2 + .18, .25, .22, .23, 0x333935)
    box(x, h - .32, -d / 2 + .306, .168, .142, .02, 0x515650)
  }
  for (const pos of f.tables) art.classroomDesk(pos, beta)
  table(f.teacher, 0xece8dc, 0xa5a9a8)
  for (const c of f.chairs) chair(c)
  chair(f.deskChair)
  box(f.teacher.x, .783, f.teacher.z, .245, .04, .17, 0x525751, -.14)
  bin(.89, 4.57)
  const daylight = new T.PointLight(0xd7eaff, 8.5, 7.6, 2); daylight.position.set(-4.78, 2.64, -.6); root.add(daylight)
  return art.finish()
}

interface AtriumArt {
  floorFixtureReflection: typeof import('../builder.ts').floorFixtureReflection
  T: typeof Three
  root: Three.Group
  cleanup: (() => void)[]
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, turn?: number, glow?: boolean): void
  round(at: XYZ, size: XYZ, color: number, rotation?: XYZ, sides?: number): void
  tube(a: XYZ, b: XYZ, radius: number, color: number, sides?: number): void
  plane(width: number, height: number, at: XYZ, material: Three.Material, yaw?: number, pitch?: number): Three.Mesh<Three.PlaneGeometry>
  glass(width: number, height: number, at: XYZ, yaw?: number): Three.Mesh<Three.PlaneGeometry>
  texture(width: number, height: number, paint: (ctx: CanvasRenderingContext2D, random: () => number) => void, seed?: number): Three.CanvasTexture
  sign(width: number, height: number, at: XYZ, title: string, sub?: string, yaw?: number, bg?: string, fg?: string): void
  panel(wall: Wall, from: number, to: number, bottom: number, top: number, color?: number, inset?: number): void
  door(wall: Wall, at: number, width: number, color?: number, label?: string): void
  panelLight(x: number, z: number, y: number, width?: number, depth?: number, hang?: boolean): void
  downlight(x: number, y: number, z: number, radius?: number, color?: number): void
  fireBox(x: number, z: number, yaw?: number): void
  plant(x: number, z: number, size?: number): void
  bronzeDrum(x: number, z: number, width: number, floorY: number): void
}
type AtriumProfile = { width: number; north: number; south: number; corner: number; levels: readonly number[]; beta: boolean }

const betaAtrium: AtriumProfile = { width: 8.55, north: -6.65, south: 8.77, corner: 2.42, levels: [3.64, 7.66, 11.43], beta: true }
const deltaAtrium: AtriumProfile = { width: 8.85, north: -7.15, south: 10.88, corner: 1.22, levels: [deltaSecondFloor, 7.56, 11.34], beta: false }
export const betaLanding = .16
export const betaDrumZ = 12.92
export const betaVestibuleColumns = [[-2.29, 15.52], [2.89, 15.12]] as const
export const betaBench = { x: 8.48, z: 5.9, w: 1.14, d: 2.25 }
export const betaReception = footprint(6.24, 17.1, .86, 1.68)
export const deltaReception = footprint(10.55, 12.2, .89, 2.62)
export const betaStairs = { x: 12.13, z: 3.28, w: 4.34, d: 2.72 }
export const betaCourtCenter = 1.26

function rimPoints(profile: AtriumProfile, inset = 0): [number, number][] {
  const { width, north, south, corner, beta } = profile
  const r = corner + inset, x = width + inset
  const segments = beta ? 10 : 1
  const corners = [[x - r, south + inset - r], [-x + r, south + inset - r], [-x + r, north - inset + r], [x - r, north - inset + r]]
  return corners.flatMap(([cx, cz], q) => Array.from({ length: segments + 1 }, (_, n): [number, number] => {
    const angle = (q + n / segments) * Math.PI / 2
    return [cx + r * Math.cos(angle), cz + r * Math.sin(angle)]
  }))
}

export function atriumStructure(w: number, d: number, beta: boolean) {
  const p = beta ? betaAtrium : deltaAtrium
  const columns = (beta ? [
    ...[-7.15, -2.4, 2.4, 7.15].map(x => [x, -7.1]),
    ...[-1, 1].flatMap(s => [[s * 8.88, -2.3], [s * 8.88, 3.28], [s * 8.88, 8.42]]),
    [-2.38, 8.87], [2.38, 8.87],
  ] : [
    ...[-7.55, -3.0, 3.0, 7.55].map(x => [x, -8.05]),
    ...[-1, 1].flatMap(s => [[s * 9.3, -3.1], [s * 9.3, 4.15], [s * 9.7, 10.38]]),
    [-3.25, 11.68], [3.25, 11.68],
  ]).map(([x, z]) => footprint(x, z, beta ? .61 : .73, beta ? .61 : .82))
  const ring: RoomRect[] = [[-w / 2, -d / 2, -p.width, d / 2], [p.width, -d / 2, w / 2, d / 2],
    [-p.width, -d / 2, p.width, p.north], [-p.width, p.south, p.width, d / 2]]
  const colliders: Collider[] = p.levels.flatMap(y => ring.map(footprint => ({ footprint, bottom: y - .37, top: y })))
  return { columns, colliders: [...colliders, ...columns.map(f => centered(f.x, f.z, f.w, f.d, p.levels[2] + .15))] }
}

type LobbyStone = 'delta' | 'beta' | 'landing' | 'red' | 'border'

function stoneSurface(a: AtriumArt, stones: Map<LobbyStone, Three.MeshPhongMaterial>, variant: LobbyStone, f: Footprint, y: number) {
  const { T, plane, texture } = a
  const marble = variant === 'delta'
  let material = stones.get(variant)
  if (!material) {
    const count = 4, n = 512, tile = n / count
    const base = { delta: [170, 149, 136], beta: [128, 124, 118], landing: [128, 124, 118], red: [92, 49, 36], border: [157, 140, 107] }[variant]
    const map = texture(n, n, (ctx, random) => {
      const image = ctx.createImageData(n, n)
      const { data } = image
      const s = 64, field = Float32Array.from({ length: s * s }, () => random() - .5)
      const offsets = Float32Array.from({ length: count * count }, () => random() - .5)
      function noise(x: number, y: number) {
        const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j
        const k = (j & 63) * s, k1 = ((j + 1) & 63) * s, x0 = i & 63, x1 = (i + 1) & 63
        const fx = u * u * (3 - 2 * u), fy = v * v * (3 - 2 * v)
        return (field[k + x0] * (1 - fx) + field[k + x1] * fx) * (1 - fy) +
          (field[k1 + x0] * (1 - fx) + field[k1 + x1] * fx) * fy
      }
      for (let z = 0, p = 0; z < n; z++) for (let x = 0; x < n; x++, p += 4) {
        const col = Math.floor(x / tile), row = Math.floor(z / tile), k = col + count * row
        const u = (x % tile) / tile, v = (z % tile) / tile
        const grain = (random() - .5) * (variant === 'border' ? 66 : variant === 'red' ? 39 : 15)
        const drift = offsets[k] * (marble ? 16 : 6)
        const major = marble ? noise(u * 2.8 + v * 4.8 + k * 3, v * 3.05 + k * 7) : 0
        const swirl = marble ? noise(u * 12.5 - v * 8.1 - k * 2, v * 7.4 + k * 5) : 0
        const mottled = marble ? noise(x * .055, z * .069) * 24 + noise(x * .153, z * .168) * 32 + noise(x * .41, z * .44) * 19 + grain : grain
        const vein = marble ? 14 * Math.exp(-21 * Math.abs(major + swirl * .7 + .10)) : 0
        const seam = (x % tile === 0 || z % tile === 0) ? (marble ? 10 : 14) : 0
        for (let ch = 0; ch < 3; ch++) data[p + ch] = base[ch] + drift + mottled + vein + major * (ch === 0 ? 66 : ch === 1 ? 84 : 106) + swirl * 27 - seam
        data[p + 3] = 255
      }
      ctx.putImageData(image, 0, 0)
    }, marble ? 89 : 93)
    map.wrapS = map.wrapT = T.RepeatWrapping
    material = new T.MeshPhongMaterial({ map, specular: marble ? 0x57534b : 0x45423c, shininess: 105 })
    stones.set(variant, material)
  }
  const span = marble ? 4.6 : variant === 'red' ? 4.5 : 4
  const mesh = plane(f.w, f.d, [f.x, y, f.z], material, 0, -Math.PI / 2)
  const uv = mesh.geometry.attributes.uv
  const angle = marble ? -.54 : variant === 'beta' ? -.76 : 0
  const co = Math.cos(angle), si = Math.sin(angle)
  for (let i = 0; i < uv.count; i++) {
    const x = f.x + (uv.getX(i) - .5) * f.w, z = -f.z + (uv.getY(i) - .5) * f.d
    uv.setXY(i, (x * co + z * si) / span, (z * co - x * si) / span)
  }
}

function coves(a: AtriumArt, ceiling: number, circles: readonly { x: number; z: number; r: number }[], width: number, depth: number, x: number, z: number, warm: boolean) {
  const { T, root, box, round } = a
  const face = new T.Shape().moveTo(-width / 2, -depth / 2).lineTo(width / 2, -depth / 2)
    .lineTo(width / 2, depth / 2).lineTo(-width / 2, depth / 2).closePath()
  for (const c of circles) {
    const hole = new T.Path()
    hole.absellipse(c.x - x, c.z - z, c.r, c.r, 0, tau, true)
    face.holes.push(hole)
  }
  const diffuser = new T.Mesh(new T.ShapeGeometry(face, 32), new T.MeshLambertMaterial({ color: warm ? 0xb5b7b9 : 0xe4e6ed }))
  diffuser.rotation.x = Math.PI / 2; diffuser.position.set(x, ceiling, z); root.add(diffuser)
  const lamp = warm ? new T.MeshBasicMaterial({ color: 0xe2f7ff, toneMapped: false }) : undefined
  const disc = warm ? new T.CircleGeometry(.096, 20) : undefined
  const coveTrim = new T.MeshBasicMaterial({ color: warm ? 0xe5cd8f : 0xa7aeb7, side: T.DoubleSide })
  for (const c of circles) {
    round([c.x, ceiling + .123, c.z], [c.r + .05, .032, c.r + .05], warm ? 0xe0ddd2 : 0xbdc2cb, [0, 0, 0], 40)
    const bevel = new T.Mesh(new T.LatheGeometry([
      new T.Vector2(c.r - .018, 0), new T.Vector2(c.r + .044, .036), new T.Vector2(c.r + .058, .091), new T.Vector2(c.r + .018, .132),
    ], 40), coveTrim)
    bevel.position.set(c.x, ceiling, c.z); root.add(bevel)
    if (lamp && disc) {
      const light = new T.Mesh(disc, lamp)
      light.rotation.x = Math.PI / 2; light.position.set(c.x, ceiling + .097, c.z); root.add(light)
    }
  }
  if (warm) {
    box(x, ceiling - .004, z + .45, width - .52, .008, .023, 0xded5ab, 0, true)
    for (const dx of [-5.9, 5.9]) box(x + dx, ceiling - .004, z, .021, .008, depth - .26, 0xded5ab, 0, true)
  } else for (const s of [-1, 1]) {
    box(x + s * 2.55, ceiling - .007, z, .047, .01, depth - .62, 0x777d81)
    box(x + s * 4.26, ceiling - .007, z + .09, 3.43, .01, .041, 0x777d81)
  }
}

type WindowFinish = (map: Three.Texture) => Three.MeshBasicMaterial

function entryGlass(a: AtriumArt, z: number, w: number, top: number, beta: boolean, windowFinish: WindowFinish) {
  const { T, texture, plane, glass, box, sign } = a
  const daylight = texture(1024, 384, (ctx, random) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 304)
    sky.addColorStop(0, '#c8def0'); sky.addColorStop(.56, '#edf4fb'); sky.addColorStop(1, '#f9ffff')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1024, 384)
    ctx.fillStyle = '#c4c8c7'; ctx.fillRect(0, 237, 1024, 147)
    ctx.fillStyle = '#e8e9e4'; ctx.fillRect(0, 292, 1024, 92)
    for (let i = 0; i < 14; i++) {
      const x = i * 84 + random() * 35 - 20, y = 91 + random() * 88, r = 38 + random() * 39
      ctx.strokeStyle = '#86857b'; ctx.lineWidth = 3 + random() * 4
      ctx.beginPath(); ctx.moveTo(x, 284); ctx.lineTo(x - 5, y + 6); ctx.stroke()
      for (let j = 0; j < 100; j++) {
        const theta = random() * tau, rr = Math.sqrt(random()) * r
        ctx.fillStyle = ['#7e9b61', '#a2bd78', '#678450', '#c1d497', '#638869', '#d2dfa4'][j % 6]
        ctx.beginPath(); ctx.ellipse(x + Math.cos(theta) * rr, y + Math.sin(theta) * rr * .69, 3 + random() * 11, 2 + random() * 6, theta, 0, tau); ctx.fill()
      }
      if (i % 4 !== 1) {
        const px = x + 24, py = 254 + random() * 15
        ctx.fillStyle = ['#a4b5c3', '#bac8ca', '#dbd4cd', '#abb7c4'][i % 4]; ctx.fillRect(px, py, 43, 13)
        ctx.fillStyle = '#667886'; ctx.fillRect(px + 9, py - 7, 24, 8)
        ctx.fillStyle = '#5e6164'; ctx.fillRect(px + 5, py + 9, 6, 7); ctx.fillRect(px + 31, py + 9, 6, 7)
      }
    }
    ctx.strokeStyle = '#fbfbef'; ctx.lineWidth = 2
    for (let i = -7; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(512 + i * 63, 292); ctx.lineTo(512 + i * 128, 384); ctx.stroke() }
  }, beta ? 37 : 64)
  plane(w * 1.72, 5.4, [0, 2.45, z + 3.7], windowFinish(daylight), Math.PI)
  box(0, -.11, z + 2.16, w * 1.5, .19, 4.4, 0xcbd2cf)
  const trim = beta ? 0x687775 : 0x758182, leaf = beta ? .026 : .045, bay = w / 8
  const decal = texture(256, 80, ctx => {
    if (!beta) {
      ctx.fillStyle = '#ebeeecaf'; ctx.fillRect(0, 22, 256, 42)
      ctx.fillStyle = '#aeb8bc'; ctx.fillRect(0, 27, 256, 3); ctx.fillRect(0, 56, 256, 3)
    } else {
      ctx.strokeStyle = '#bc8d31'; ctx.lineWidth = 3.8; ctx.strokeRect(2, 2, 252, 76)
      for (let i = 0; i < 8; i++) {
        const x = 12 + i * 36, y = i % 2 ? 44 : 27, r = 12 + i % 3 * 4
        ctx.beginPath(); ctx.arc(x, y, r, 0, tau); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r - 7, y + 23); ctx.stroke()
      }
    }
  })
  const marks = new T.MeshBasicMaterial({ map: decal, transparent: true, depthWrite: false })
  for (let i = -4; i <= 4; i++) {
    const x = i * bay
    if (!beta || i !== 0) box(x, top / 2, z, leaf, top, .052, trim)
    if (i === 4) continue
    const u = x + bay / 2
    if (i === -1 || i === 0) {
      if (beta) {
        const half = .95, angle = Math.sign(u) * -.64, x0 = u + Math.sign(u) * .1
        glass(half, top - .13, [x0, top / 2 - .03, z - .37], Math.PI + angle)
        box(x0 + Math.cos(angle) * half / 2, top / 2, z - .37 + Math.sin(angle) * half / 2, .029, top, .029, trim)
        box(x0 - Math.cos(angle) * .22, 1.04, z - .37 - Math.sin(angle) * .22, .031, .47, .066, 0xa0a5a2)
      }
      continue
    }
    glass(bay - .055, top - .12, [u, top / 2, z], Math.PI)
    plane(bay - .093, beta ? .56 : .31, [u, 1.19, z - .045], marks, Math.PI)
  }
  for (const y of [top - .025, .033]) box(0, y, z, w, .052, .063, trim)
  if (!beta) box(0, top - .46, z, w, .053, .067, trim)
  for (const u of [-2, 0, 2]) box(u * bay, beta ? .185 : .02, z - .32, 1.36, .026, .66, 0x913d3c)
  sign(.77, .17, [0, top + .11, z - .10], 'LỐI THOÁT', '', Math.PI, '#295c43', '#edf4ef')
}

function entryReflections(a: AtriumArt, z: number, w: number, d: number, y: number, beta: boolean) {
  const { T, plane, texture } = a
  const map = texture(512, 256, (ctx, random) => {
    const haze = ctx.createLinearGradient(0, 0, 0, 256)
    haze.addColorStop(0, beta ? '#e8eff2b0' : '#d5eaffc0'); haze.addColorStop(.32, beta ? '#bedbe986' : '#d3ebfc88')
    haze.addColorStop(.79, '#e8eef51a'); haze.addColorStop(1, '#d7eafe00')
    ctx.fillStyle = haze; ctx.fillRect(3, 0, 506, 256)
    ctx.globalCompositeOperation = 'destination-out'
    const loss = ctx.createLinearGradient(0, 0, 0, 256)
    loss.addColorStop(0, '#0009'); loss.addColorStop(1, '#0000')
    ctx.fillStyle = loss
    for (let i = 0; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(i * 64 - 1, 0); ctx.lineTo(i * 64 + 3, 0)
      ctx.lineTo(256 + (i - 4) * 81 + 4, 234); ctx.lineTo(256 + (i - 4) * 81, 234); ctx.fill()
    }
    for (let i = 0; i < 1600; i++) ctx.fillRect(random() * 512, random() * 256, random() * 2, 1)
  }, 31)
  map.flipY = false
  plane(w, d, [0, y, z - d / 2], new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: beta ? .56 : .73, toneMapped: false }), 0, -Math.PI / 2)
}

function reflectedFixtures(a: AtriumArt, w: number, from: number, to: number, y: number, ceiling: number, lamps: readonly Point[], warm: boolean) {
  a.root.add(a.floorFixtureReflection(w, from, to, y, ceiling, lamps, warm ? 0xffdfab : 0xe3f5ff))
}

function frostedGlass(a: AtriumArt) {
  const map = a.texture(256, 128, (ctx, random) => {
    ctx.fillStyle = '#adc5c8a9'; ctx.fillRect(0, 31, 256, 69)
    ctx.strokeStyle = '#c3d5d56b'; ctx.lineWidth = 1.2
    for (let i = 0; i < 27; i++) {
      const x = random() * 256, y = 34 + random() * 62, r = 12 + random() * 14
      ctx.beginPath()
      for (let n = 0; n < 6; n++) { const angle = n * tau / 6; ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r) }
      ctx.closePath(); ctx.stroke()
    }
  }, 53)
  map.wrapS = a.T.RepeatWrapping
  return new a.T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

function lobbyGlazing(a: AtriumArt, x: number, z: number, span: number, y: number, top: number, yaw: number, frost?: Three.MeshBasicMaterial) {
  const { box, glass, plane } = a
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  const across = (u: number, dy: number, inset = 0): XYZ => [x + u * cos + inset * sin, y + dy, z - u * sin + inset * cos]
  const bays = Math.round(span / 1.4), width = span / bays, trim = 0x899c9e
  if (frost) {
    box(...across(0, top / 2, -.91), span, top, .055, 0x596b70, yaw)
    box(...across(0, .37, -.58), span - .14, .71, .37, 0x687f81, yaw)
    box(...across(0, .79, -.37), span - .16, .084, .43, 0xa1acaa, yaw)
    for (let i = 0; i < bays; i++) for (const d of [-.29, .29]) {
      const u = (i + .5) * width - span / 2 + d
      box(...across(u, .4, -.18), .29, .04, .31, 0x535e5e, yaw)
      for (const ln of [-.115, .115]) box(...across(u + ln, .18, -.17), .025, .39, .028, 0xb4b3a8, yaw)
    }
    const uv = plane(span - .03, top - .05, across(0, top / 2, .015), frost, yaw).geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (span / 2.9))
  }
  glass(span - .035, top - .05, across(0, top / 2), yaw)
  for (let i = 0; i <= bays; i++) box(...across(i * width - span / 2, top / 2, .016), .034, top, .034, trim, yaw)
  for (const o of [-.081, .081]) box(...across(o, 1.16, .052), .021, .33, .033, steel, yaw)
  for (const h of [.028, top - .02]) box(...across(0, h), span, .043, .051, trim, yaw)
}

function lobbyReception(a: AtriumArt, f: Footprint, y: number, beta: boolean) {
  const { box } = a
  const veneer = beta ? 0xad6c22 : 0xe5a442
  box(f.x, y + .50, f.z, f.w, 1, f.d, veneer)
  box(f.x, y + 1.013, f.z, f.w + .065, .056, f.d + .065, beta ? 0xc79752 : 0xe9b96d)
  box(f.x, y + .032, f.z, f.w + .012, .063, f.d + .012, 0x775a36)
  box(f.x + .195, y + 1.13, f.z + .23, .055, .231, .40, 0x40474a, -.16)
  box(f.x - .117, y + 1.054, f.z - .49, .25, .027, .21, 0xe5e2cf, .17)
}

function atriumGalleries(a: AtriumArt, layout: RoomLayout, p: AtriumProfile) {
  const { T, root, box, downlight, panelLight, tube } = a
  const [w, d, h] = layout.size
  const outer = new T.Shape().moveTo(-w / 2, -d / 2).lineTo(w / 2, -d / 2).lineTo(w / 2, d / 2).lineTo(-w / 2, d / 2).closePath()
  const soffitMat = new T.MeshLambertMaterial({ color: p.beta ? 0xc8c1b6 : 0xc3c5c2 })
  const fasciaMat = new T.MeshLambertMaterial({ color: p.beta ? 0xe2e1db : 0xe1e2df })
  for (const [level, y] of p.levels.entries()) {
    const rim = rimPoints(p, p.beta ? 0 : level * .20)
    const hole = new T.Path().moveTo(...rim.at(-1)!)
    for (let i = rim.length - 2; i >= 0; i--) hole.lineTo(...rim[i])
    outer.holes = [hole.closePath()]
    const slab = new T.Mesh(new T.ExtrudeGeometry(outer, { depth: .37, bevelEnabled: false }), soffitMat)
    slab.rotation.x = Math.PI / 2; slab.position.y = y; root.add(slab)
    // The paneled fascia is continuous around the void, including the curved Beta corners.
    const thick = new T.Shape()
    rim.forEach(([x, z], i) => {
      const px = x * 1.018, pz = (z - (p.south + p.north) / 2) * 1.018 + (p.south + p.north) / 2
      if (i === 0) thick.moveTo(px, pz); else thick.lineTo(px, pz)
    })
    thick.closePath()
    thick.holes = [hole]
    const fascia = new T.Mesh(new T.ExtrudeGeometry(thick, { depth: .98, bevelEnabled: false }), fasciaMat)
    fascia.rotation.x = Math.PI / 2; fascia.position.y = y + .73; root.add(fascia)
    for (let i = 0; i < rim.length; i++) {
      const [x, z] = rim[i], [nx, nz] = rim[(i + 1) % rim.length], dx = nx - x, dz = nz - z
      const len = Math.hypot(dx, dz), cx = (x + nx) / 2, cz = (z + nz) / 2, yaw = Math.atan2(-dz, dx)
      const outX = dz / len, outZ = -dx / len
      box(cx + outX * .082, y + .75, cz + outZ * .082, len + .03, .065, .202, p.beta ? 0x95602e : 0xc6c9c8, yaw)
      box(cx - outX * .005, y + .13, cz - outZ * .005, len + .017, .014, .024, p.beta ? 0xc6c5bd : 0xc6c8c3, yaw)
      if (p.beta && len < 1 && i % 5 === 0) box(cx - outX * .007, y + .47, cz - outZ * .007, .072, .258, .023, 0x94918b, yaw)
      if (len < 1) continue
      const n = Math.floor(len / (p.beta ? 1.65 : 1.29))
      const plainDelta = !p.beta && level === 0 && z > 10 && nz > 10
      if (!p.beta && !plainDelta) {
        tube([x + outX * .58, y - .48, z + outZ * .58], [nx + outX * .58, y - .48, nz + outZ * .58], .029, 0x963a32)
        box(cx + outX * .83, y - .415, cz + outZ * .83, len, .11, .33, 0x9f9f96, yaw)
        box(cx + outX * .28, y - .401, cz + outZ * .28, len, .043, .058, 0x989b94, yaw)
      }
      for (let j = 1; j <= n; j++) {
        const f = j / (n + 1), lx = x + dx * f, lz = z + dz * f
        if (p.beta) {
          box(lx - outX * .01, y + .47, lz - outZ * .01, .078, .24, .023, 0xa6a39b, yaw)
          if (level > 0 && j % 2) panelLight(lx + outX * 1.21, lz + outZ * 1.21, y - .41, .43, .33, false)
          else downlight(lx + outX * .55, y - .402, lz + outZ * .55, .067)
        } else if (!plainDelta) {
          box(lx + outX * .28, y - .483, lz + outZ * .28, .116, .164, .142, 0x383a37, yaw)
          box(lx + outX * .28, y - .571, lz + outZ * .28, .072, .014, .092, 0xffe7bd, yaw, true)
        }
      }
    }
    if (p.beta) {
      for (const x of [-6.3, -3.4, 0, 3.4, 6.3]) {
        box(x, y + 1.07, p.north - 3.0, x === 0 ? 2.65 : 1.15, 2.15, .09, x === 0 ? 0x859b9d : 0x595957)
        box(x, y + 1.49, p.north - 2.94, x === 0 ? 2.64 : .98, .8, .033, 0xa5b4b1)
      }
      for (const s of [-1, 1]) {
        for (const z of [-4.35, -.4, 3.5, 7.24]) {
          box(s * (p.width + 2.79), y + 1.2, z, .091, 2.39, 1.38, 0x668084)
          panelLight(s * (p.width + 1.72), z, y - .416, .61, .41, false)
        }
      }
    } else {
      for (const s of [-1, 1]) {
        const x = s * 10.06
        box(x, y - .42, .92, .43, .15, 14.9, 0xb2b1a8)
        for (const z of [-3.5, 2.05, 6.55]) box(s * 11.75, y - .474, z, 3.2, .095, .33, 0xb7b7ae)
      }
    }
  }
  const skyY = h - .21, skyW = p.width * 2 + .55, skyD = p.south - p.north + .42, sz = (p.south + p.north) / 2
  box(0, skyY, sz, skyW, .043, skyD, 0xf5f6f5, 0, true)
  for (let i = 0; i <= 36; i++) box((i / 36 - .5) * skyW, skyY - .073, sz, .031, .093, skyD, 0x9da5a5)
  for (let i = 0; i <= 38; i++) box(0, skyY - .071, sz + (i / 38 - .5) * skyD, skyW, .103, .028, 0x9da5a5)
  for (const f of [-.5, -.17, .17, .5]) {
    box(0, skyY - .23, sz + f * skyD, skyW + .4, .25, .234, p.beta ? 0xb99c66 : 0xa3adaf)
    box(f * skyW, skyY - .21, sz, .181, .24, skyD + .39, 0xb8bfbc)
  }
  for (const s of [-1, 1]) {
    if (p.beta) continue
    box(0, h - .62, sz + s * skyD * .49, skyW, .3, .56, 0xbdc5b6)
    for (let x = -skyW / 2 + .28; x < skyW / 2; x += .33) {
      const z = sz + s * skyD * .48, drop = .25 + (Math.sin(x * 2.8) + 1) * .38
      tube([x, h - .54, z], [x + .19, h - .54 - drop, z - s * .16], .018, 0x587943)
      for (let j = 1; j < 5; j++) {
        const t = j / 5, y = h - .54 - drop * t
        box(x + .18 * t, y, z - s * .16 * t, .092, .21, .026, j % 2 ? 0x6b8a4f : 0x8aa064, j * 2.1)
      }
    }
  }
}

function betaGround(a: AtriumArt, layout: RoomLayout, windowFinish: WindowFinish) {
  const { T, root, box, round, glass, sign, tube, downlight, fireBox } = a
  const [w, d] = layout.size, end = d / 2, p = betaAtrium
  const stones = new Map<LobbyStone, Three.MeshPhongMaterial>(), frost = frostedGlass(a)
  stoneSurface(a, stones, 'beta', footprint(0, 0, w, d), .008)
  const step = (f: Footprint) => {
    box(f.x, betaLanding / 2, f.z, f.w, betaLanding, f.d, 0xa69373)
    stoneSurface(a, stones, 'landing', f, betaLanding + .004)
  }
  for (const level of layout.floorLevels ?? []) {
    const [x0, z0, x1, z1] = level.footprint
    step(footprint((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0))
  }
  const start = 8.53, aisle = 3.61
  stoneSurface(a, stones, 'border', footprint(0, (start + end) / 2, aisle + .65, end - start), betaLanding + .009)
  stoneSurface(a, stones, 'red', footprint(0, (start + end) / 2, aisle, end - start), betaLanding + .013)
  box(0, betaLanding / 2, start - .005, aisle, betaLanding, .015, 0x914623)
  for (const x of [-10.19, 10.19]) box(x, betaLanding + .015, start + .09, 16.14, .009, .18, 0xb7a687)
  entryReflections(a, end + .04, 16.8, 8.4, betaLanding + .025, true)
  entryGlass(a, end, 17.8, 2.88, true, windowFinish)
  const ceiling = p.levels[0] - .58
  const circles = [{ x: 0, z: 13.72, r: 1.87 }, { x: 0, z: 18.18, r: 1.22 },
    ...[-1, 1].flatMap(s => [{ x: s * 6.13, z: 12.68, r: .97 }, { x: s * 6.72, z: 17.98, r: .73 }])]
  coves(a, ceiling, circles, w, end - p.south, 0, (p.south + end) / 2, true)
  const lamps = [-12.35, -10.3, -8.15, -5, -2.51, 2.51, 5, 8.15, 10.3, 12.35].flatMap(x =>
    [9.38, 11.02, 13.1, 15.37, 17.32, 19.02].map(z => [x, z] as const))
  for (const [x, z] of lamps) downlight(x, ceiling - .026, z, .071, 0xfff9e9)
  reflectedFixtures(a, w, start, end, betaLanding + .028, ceiling, [...lamps, ...circles.map(c => [c.x, c.z] as const)], false)
  for (const x of [-.38, 0, .38]) {
    box(x, ceiling - .062, 10.55, .153, .112, .17, 0xc6c3b7)
    round([x, ceiling - .129, 10.55], [.051, .053, .051], 0x555c5d)
  }
  const cladding = new T.MeshPhongMaterial({ color: 0xb56c13, specular: 0x94653b, shininess: 88, emissive: 0x603413, emissiveIntensity: .21 })
  const claddingGeometry = new T.BoxGeometry(.75, ceiling - betaLanding, .79)
  for (const [x, z] of betaVestibuleColumns) {
    const pier = new T.Mesh(claddingGeometry, cladding); pier.position.set(x, (ceiling + betaLanding) / 2, z); root.add(pier)
    for (const s of [-1, 1]) for (const y of [betaLanding + .05, 1.21, 2.17, ceiling - .047]) {
      box(x, y, z + s * .397, .751, .012, .01, 0x8b550e)
      for (const u of [-.32, .32]) box(x + u, y + .033, z + s * .405, .025, .027, .016, 0xccc3ac)
    }
    sign(.42, .7, [x, 1.49, z + .405], 'FPT', 'ĐẠI HỌC FPT', 0, '#258fae', '#f8f3db')
  }
  a.bronzeDrum(0, betaDrumZ, 1.33, betaLanding)
  lobbyReception(a, betaReception, betaLanding, true)
  for (let i = 0; i < 4; i++) {
    box(betaReception.x - .79 + i * .44, betaLanding + 1.19, betaReception.z + .18, .23, .08, .25, i % 2 ? 0xc1a981 : 0x69655b)
  }
  const warm = new T.PointLight(0xffdfb3, 10, 10, 2)
  warm.position.set(0, ceiling - .5, 13.36); root.add(warm)
  for (const s of [-1, 1]) {
    lobbyGlazing(a, s * 10.48, 14.8, 7.85, betaLanding, 2.85, -s * Math.PI / 2, frost)
    lobbyGlazing(a, s * 12.4, 11.17, 3.67, betaLanding, 2.85, Math.PI, frost)
    for (const z of [-6.5, -2.15, 6.74]) lobbyGlazing(a, s * 11.43, z, 3.45, betaLanding, 2.9, -s * Math.PI / 2, frost)
    box(s * 11.13, 1.47, 19.22, 3.7, 2.74, .097, 0x768d91)
    const stairWidth = betaStairs.d, stairRun = betaStairs.w
    for (let i = 0; i < 18; i++) {
      const xr = betaStairs.x - stairRun / 2 + (i + .5) * stairRun / 18, y = betaLanding + (i + 1) * .171
      box(s * xr, y / 2, betaStairs.z, stairRun / 18 + .002, y, stairWidth, 0x969489)
      box(s * xr, y + .004, betaStairs.z, stairRun / 18 + .002, .021, stairWidth, 0xb0a899)
    }
    for (const dz of [-stairWidth / 2 + .055, stairWidth / 2 - .055]) {
      const z = betaStairs.z + dz, x0 = betaStairs.x - stairRun / 2
      tube([s * x0, 1.08, z], [s * (x0 + stairRun), 4.01, z], .037, steel)
      for (let i = 0; i < 5; i++) {
        const q = i / 4
        round([s * (x0 + q * stairRun), .62 + q * 2.92, z], [.025, .92, .025], steel)
      }
      glass(stairRun * .96, .44, [s * betaStairs.x, 1.47, z], 0).rotation.z = s * .58
    }
    fireBox(s * 10.24, .98, -s * Math.PI / 2)
  }
  for (const x of [-10.09, -5.17, 0, 5.17, 10.09]) lobbyGlazing(a, x, -11.34, 4.48, betaLanding, 2.98, 0, frost)
  for (const [x, title, color] of [[-1.57, 'ACBSP', '#743e2f'], [0, 'FPT UNIVERSITY', '#b36538'], [1.57, 'AQAS', '#c27432']] as const)
    sign(1.39, .86, [x, 3.96, p.north + .029], title, 'QUALITY ACCREDITATION', 0, '#edece5', color)
  sign(5.8, .81, [0, p.levels[1] + .25, p.north + .034], 'TRÁI ĐẤT ƠI, BẠN KHỎE KHÔNG?', 'ĐẠI HỌC FPT', 0, '#e1b562', '#365261')
  const { x, z } = betaBench
  box(x, .21, z, .93, .32, 1.33, 0x20577e)
  box(x, .411, z, .96, .13, 1.37, 0x296a9d)
  for (const dz of [-.666, .666]) {
    round([x, .238, z + dz], [.466, .38, .454], 0x20577e, [0, 0, 0], 24)
    round([x, .417, z + dz], [.477, .12, .452], 0x296a9d, [0, 0, 0], 24)
  }
  box(x + .34, .63, z, .25, .44, 1.92, 0x3378a6)
  for (const dz of [-1.05, 1.05]) box(x, .35, z + dz, 1.1, .69, .081, 0xe6e4da)
  const tile = .65
  for (let row = -4; row < 4; row++) for (let col = -4; col < 4; col++) {
    const tx = (col + .5) * tile, tz = (row + .5) * tile
    box((tx + tz) * Math.SQRT1_2, .018, betaCourtCenter + (tz - tx) * Math.SQRT1_2, tile, .012, tile,
      (col + row) % 2 ? 0xdadbd2 : 0x353734, Math.PI / 4)
  }
}

function deltaGround(a: AtriumArt, layout: RoomLayout, windowFinish: WindowFinish) {
  const { T, root, box, door, sign, panel, downlight, fireBox, plant } = a
  const [w, d] = layout.size, p = deltaAtrium, end = d / 2
  const stones = new Map<LobbyStone, Three.MeshPhongMaterial>(), frost = frostedGlass(a)
  stoneSurface(a, stones, 'delta', footprint(0, 0, w, d), .008)
  stoneSurface(a, stones, 'delta', footprint(0, -d / 2 - 2.57, 11.6, 5.15), .008)
  entryReflections(a, end + .04, 18.0, 8.35, .019, false)
  entryGlass(a, end, 17.0, 2.95, false, windowFinish)
  const ceiling = p.levels[0] - .56
  for (const [z, span, lower, height] of [[13.42, 2.31, 3.15, .33], [15.08, 1.74, 2.94, .24]]) {
    box(0, lower + height * .5, z, 13.21, height, span, 0xe4e4df)
    box(0, lower + .034, z - span * .5, 13.20, .067, .076, 0xafafa7)
    box(0, lower - .005, z - span * .5 + .084, 12.8, .018, .046, 0xffedd4, 0, true)
  }
  for (const x of [-4.75, 4.75]) box(x, 1.55, 16.46, .13, 3.10, .18, 0x8b9796)
  coves(a, ceiling, [{ x: 0, z: 14.97, r: 1.62 }], w, end - p.south, 0, (p.south + end) / 2, false)
  const lamps = [-11.6, -9, -6.75, -4.36, -2.07, 0, 2.07, 4.36, 6.75, 9, 11.6].flatMap(x =>
    [11.63, 13.03, 16.54, 17.88].map(z => [x, z] as const))
  for (const [x, z] of lamps) downlight(x, ceiling - .016, z, .077)
  reflectedFixtures(a, w, p.south, end, .031, ceiling, lamps, true)
  for (const x of [-3.25, 3.25]) {
    fireBox(x, 11.24, Math.PI)
    sign(.49, .64, [x, 1.57, 11.27], 'FPT', 'THÔNG TIN', Math.PI, '#c5d8d8', '#375e69')
  }
  for (const s of [-1, 1]) {
    const wall = s < 0 ? 'west' : 'east', face = -s * Math.PI / 2
    for (const z of [-7.2, 1.4]) door(wall, z, 1.37, 0x79512e, '')
    for (const z of [4.97, 7.78]) {
      panel(wall, z - .78, z + .78, .01, 2.44, 0x575b57, .045)
      panel(wall, z - .72, z + .72, .03, 2.38, z < 6 ? 0x9ca8a9 : 0xb4b4a8, .088)
      panel(wall, z - .013, z + .013, .038, 2.35, 0x727973, .12)
    }
    for (const z of [-12.79, .03]) fireBox(s * (w / 2 - .18), z, face)
    lobbyGlazing(a, s * 11.86, 15.05, 5.6, 0, 3.02, face)
    lobbyGlazing(a, s * 12.7, 11.92, 1.72, 0, 3.1, Math.PI)
    plant(s * 12.95, 16.5, .78)
    const tx = s * 12.57
    box(tx, .066, 1.14, .75, .13, .72, 0x545a5b)
    box(tx, .65, 1.14, .07, 1.3, .07, 0x4d5355)
    box(tx, 1.48, 1.14, .076, .57, .97, 0x282e32)
    sign(.53, .93, [s * 13.86, 1.06, 2.69], 'ĐẠI HỌC FPT', 'THÔNG TIN', face, '#d5ddd6', '#315f88')
  }
  lobbyReception(a, deltaReception, 0, false)
  for (const y of [.39, .77, 1.14, 1.52]) {
    box(-12.09, y, 13.09, .47, .051, 2.17, 0x60665e)
    for (const z of [12.36, 13.06, 13.75]) {
      box(-12.07, y + .098, z, .26, .16, .32, y > 1 ? 0x435762 : 0xa7b4af)
      box(-11.92, y + .106, z, .052, .067, .2, 0x8e9b91)
    }
  }
  for (const z of [12.03, 14.16]) box(-12.10, .86, z, .46, 1.68, .038, 0x5c625c)
  for (let i = 0; i < 4; i++) {
    box(11.1, .3 + i * .29, 9.03, .56, .041, .94, 0x98add0)
    for (const z of [8.79, 9.1, 9.42]) box(11.1, .405 + i * .29, z, .36, .185, .27, 0x407c9e)
  }
  for (const s of [-1, 1]) box(s * 5.72, 1.67, -d / 2 - 2.52, .22, 3.3, 5.2, 0xc9cecb)
  box(0, 3.35, -d / 2 - 2.53, 11.6, .20, 5.25, 0xc3c6c0)
  for (const z of [-10.85, -14.56, -18.05, -21.22]) {
    for (const x of [-5.65, -2.68, 2.68, 5.65]) box(x, 1.61, z, .54, 3.22, .62, 0xd3d7d1)
    box(0, 3.15, z, 11.75, .21, .46, 0xc1c5bd)
    for (const x of [-3.7, 0, 3.7]) downlight(x, 3.008, z, .09)
  }
  const ambientEntry = new T.PointLight(0xffedde, 28, 13, 2)
  ambientEntry.position.set(0, 2.84, 14.38); root.add(ambientEntry)
  const daylight = new T.DirectionalLight(0xe3efff, .73); daylight.position.set(0, 4, end + 4); root.add(daylight)
  for (const x of [-.58, 0, .58]) box(x - .25, .02, 4.61, .053, .011, 3.42, 0x4a607e)
  for (const z of [2.9, 4.05, 5.27, 6.32]) box(-.25, .021, z, 1.19, .012, .058, 0x4a607e)
}

function batchLobbyPanes(a: AtriumArt) {
  const { T, root } = a
  const panes = root.children.filter((object): object is Three.Mesh<Three.PlaneGeometry, Three.MeshPhongMaterial> =>
    object instanceof T.Mesh && object.geometry instanceof T.PlaneGeometry &&
    object.material instanceof T.MeshPhongMaterial && object.material.transparent)
  if (!panes.length) return
  const material = panes[0].material
  material.forceSinglePass = true
  const batch = new T.InstancedMesh(new T.PlaneGeometry(), material, panes.length)
  const scale = new T.Matrix4()
  for (const [i, pane] of panes.entries()) {
    const { width, height } = pane.geometry.parameters
    pane.updateMatrix()
    batch.setMatrixAt(i, pane.matrix.multiply(scale.makeScale(width, height, 1)))
    pane.removeFromParent()
    pane.geometry.dispose()
  }
  root.add(batch)
}

function mergeAtriumMeshes(a: AtriumArt, merge: (geometries: Three.BufferGeometry[]) => Three.BufferGeometry | null) {
  const { T, root } = a
  const groups = new Map<Three.Material, Three.Mesh<Three.BufferGeometry, Three.Material>[]>()
  for (const object of root.children) {
    if (object instanceof T.Mesh && object.material instanceof T.MeshBasicMaterial) groupPart(groups, object.material, object)
  }
  for (const [material, meshes] of groups) {
    if (meshes.length < 2) continue
    const transforms = meshes.map(mesh => {
      mesh.updateMatrix()
      // Fixtures can still share the unit disc; bake a copy only when its geometry is reused.
      return (mesh.geometry instanceof T.CircleGeometry ? mesh.geometry.clone() : mesh.geometry).applyMatrix4(mesh.matrix)
    })
    const merged = merge(transforms)
    if (!merged) continue
    const geometries = new Set(transforms)
    for (const mesh of meshes) {
      mesh.removeFromParent()
      geometries.add(mesh.geometry)
    }
    for (const geometry of geometries) geometry.dispose()
    root.add(new T.Mesh(merged, material))
  }
}

export async function atriumArt(layout: RoomLayout, beta: boolean, extend?: (art: Awaited<ReturnType<typeof roomArt>>) => void) {
  const [w, d, h] = layout.size, p = beta ? betaAtrium : deltaAtrium
  const openings = [partition('south', beta ? -8.9 : -8.5, beta ? 8.9 : 8.5, 0, beta ? 2.91 : 3.03)]
  if (!beta) openings.push(partition('north', -5.72, 5.72, 0, 3.22))
  const [a, { windowBackdrop }, { mergeGeometries }] = await Promise.all([
    roomArt(layout, { floor: 0xa49e94, walls: beta ? 0xc9c9c3 : 0xc7cbcd, ceiling: 0xe2e6e4 }, openings),
    import('../builder.ts'), import('three/addons/utils/BufferGeometryUtils.js'),
  ])
  const { T, root, box, round } = a
  const fill = root.children.find(object => object instanceof T.HemisphereLight)
  if (fill) { fill.color.setHex(0xf8f7ed); fill.groundColor.setHex(beta ? 0xbfbbb0 : 0xc7c7c3); fill.intensity = 2.26 }
  atriumGalleries(a, layout, p)
  for (const { x, z, w: cw, d: cd } of atriumStructure(w, d, beta).columns) {
    const groundOnly = beta ? z >= 8.6 : z >= 11.5 || z < -7.5
    const ht = groundOnly ? p.levels[0] - .37 : h - .4
    if (beta) {
      round([x, ht / 2, z], [cw / 2, ht, cd / 2], 0xe2e2da, [0, 0, 0], 16)
      round([x, betaLanding + .051, z], [cw / 2 + .008, .103, cd / 2 + .008], 0x55534b, [0, 0, 0], 16)
    } else {
      box(x, ht / 2, z, cw, ht, cd, 0xd6d9d8)
      box(x, .055, z, cw + .018, .11, cd + .018, 0xb19c76)
    }
  }
  if (beta) betaGround(a, layout, windowBackdrop); else deltaGround(a, layout, windowBackdrop)
  const court = beta ? 0x474b4c : 0x455c78
  const courtX = beta ? 7.91 : 7.53, courtDepth = beta ? 14.45 : 13.94, middle = beta ? .24 : -1.0
  for (const x of [-courtX - .32, -courtX, courtX, courtX + .32]) for (let i = 0; i < 9; i++)
    box(x, .024, middle + (i / 8 - .5) * courtDepth, .048, .008, courtDepth / 8 - (i % 3 === 0 ? .17 : .085), court)
  for (const z of [middle - courtDepth / 2, middle, middle + courtDepth / 2])
    box(0, .026, z, courtX * 2, .009, .048, court)
  if (beta) box(0, .027, betaCourtCenter + 1, .034, .009, 11.3, court)
  extend?.(a)
  batchLobbyPanes(a)
  mergeAtriumMeshes(a, mergeGeometries)
  return a.finish()
}
