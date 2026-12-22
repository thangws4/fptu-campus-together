import { seeded } from '../kit.ts'
import * as T from 'three'
import { buildRoom, canvasTexture, instanceBatch, type Painter, type RoomBox } from '../builder.ts'
import type { RoomLayout } from '../types.ts'
import { mountMartialRoof } from '../../world/buildings/martial-room'

type V3 = RoomBox['at']

export function lettering(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, maxWidth?: number) {
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.font = `bold ${size}px sans-serif`
  if (maxWidth) ctx.fillText(text, x, y, maxWidth)
  else ctx.fillText(text, x, y)
}

export function art(root: T.Group, at: V3, w: number, h: number, yaw: number, paint: Painter, resolution: readonly [number, number] = [512, 256], tilt = 0) {
  const map = canvasTexture(...resolution, paint)
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, alphaTest: .35, toneMapped: false }))
  mesh.position.set(...at); mesh.rotation.set(tilt, yaw, 0, 'YXZ'); root.add(mesh)
}

export function sign(root: T.Group, at: V3, w: number, h: number, yaw: number, title: string, bg: string, fg = '#fff', tilt = 0) {
  art(root, at, w, h, yaw, (ctx, a, b) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, a, b)
    ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.strokeRect(6, 6, a - 12, b - 12)
    lettering(ctx, title, a / 2, b / 2, b * .46, fg, a - 18)
  }, [256, 64], tilt)
}

export function box(out: RoomBox[], x: number, y: number, z: number, w: number, h: number, d: number, color: number, turn = 0, emissive = false) {
  out.push({ at: [x, y, z], size: [w, h, d], color, turn, emissive })
}

export type Solid = { at: V3; size: V3; color: number; rotate?: readonly [number, number, number] }
export function solids(root: T.Group, geometry: T.BufferGeometry, data: readonly Solid[], luminous = false) {
  if (!data.length) { geometry.dispose(); return }
  root.add(instanceBatch(geometry, luminous ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial(), data, (pose, { at, size, rotate, color }) => {
    pose.position.set(...at); pose.scale.set(...size)
    pose.rotation.set(rotate?.[0] ?? 0, rotate?.[1] ?? 0, rotate?.[2] ?? 0)
    return color
  }))
}

export type Beam = { a: V3; b: V3; width: number; depth?: number; color: number }
export function beams(root: T.Group, data: readonly Beam[], tubes = false) {
  if (!data.length) return
  const geometry = tubes ? new T.CylinderGeometry(.5, .5, 1, 6) : new T.BoxGeometry()
  const axis = new T.Vector3(0, 1, 0), v = new T.Vector3(), end = new T.Vector3()
  root.add(instanceBatch(geometry, new T.MeshLambertMaterial(), data, (pose, { a, b, width, depth, color }) => {
    v.set(...a); end.set(...b); pose.position.copy(v).lerp(end, .5)
    end.sub(v); pose.scale.set(width, end.length(), depth ?? width)
    pose.quaternion.setFromUnitVectors(axis, end.normalize())
    return color
  }))
}

export function wallPane(root: T.Group, at: V3, w: number, h: number, yaw: number, opacity = .18) {
  const mat = new T.MeshBasicMaterial({ color: 0xb2d9df, opacity, transparent: true, side: T.DoubleSide, forceSinglePass: true, depthWrite: false })
  const pane = new T.Mesh(new T.PlaneGeometry(w, h), mat)
  pane.position.set(...at); pane.rotation.y = yaw; root.add(pane)
}

export function surface(root: T.Group, at: V3, w: number, d: number, map: T.Texture, yaw = 0, pitch = 0) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshPhongMaterial({ map, shininess: 22, specular: 0x272726 }))
  mesh.position.set(...at); mesh.rotation.set(-Math.PI / 2 + pitch, yaw, 0, 'YXZ'); root.add(mesh)
}

export function tiles(xs: number, zs: number, colors: readonly number[], mode: 'tile' | 'foam' | 'wood' = 'tile') {
  const rng = seeded(125), n = 256, columns = mode === 'wood' ? 6 : 3, rows = 3
  const map = canvasTexture(n, n, ctx => {
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const color = colors[Math.floor(rng() * colors.length)]
      ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`
      ctx.fillRect(x * n / columns, y * n / rows, n / columns + 1, n / rows + 1)
    }
    for (let i = 0; i < 5000; i++) {
      ctx.fillStyle = rng() < .51 ? '#ffffff18' : '#00000018'
      ctx.fillRect(rng() * n, rng() * n, 1, mode === 'wood' ? 3 + rng() * 14 : 1)
    }
    ctx.strokeStyle = mode === 'foam' ? '#061c2c48' : '#36332c62'; ctx.lineWidth = mode === 'foam' ? 1.6 : .85
    ctx.beginPath()
    for (let i = 0; i <= columns + rows; i++) {
      const vertical = i <= columns, split = vertical ? i * n / columns : (i - columns - 1) * n / rows
      ctx.moveTo(vertical ? split : 0, vertical ? 0 : split)
      for (let p = 0; p < n; p += 8) {
        const offset = mode === 'foam' ? (p % 16 ? -2.8 : 2.8) : 0
        ctx.lineTo(vertical ? split + offset : p, vertical ? p : split + offset)
        ctx.lineTo(vertical ? split + offset : p + 6, vertical ? p + 6 : split + offset)
      }
      ctx.lineTo(vertical ? split : n, vertical ? n : split)
    }
    ctx.moveTo(0, n); ctx.lineTo(n, n); ctx.stroke()
  })
  map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(xs / columns, zs / rows)
  return map
}

// Coordinates in this helper face -Z at yaw = PI, matching Seat.yaw.
export function furniture(x: number, z: number, yaw: number, y = 0) {
  const s = Math.sin(yaw), c = Math.cos(yaw)
  return (u: number, v: number, f: number): V3 => [x + u * c + f * s, y + v, z - u * s + f * c]
}

export function desk(out: RoomBox[], x: number, z: number, yaw: number, w: number, d = .53, wood = false) {
  const pt = furniture(x, z, yaw)
  const part = (u: number, v: number, f: number, a: number, h: number, b: number, color: number) => out.push({ at: pt(u, v, f), size: [a, h, b], color, turn: yaw })
  part(0, .82, 0, w, .055, d, wood ? 0x9a552a : 0xe5e3de)
  part(0, .63, d / 2 - .045, w - .065, .31, .035, wood ? 0x7b401f : 0xc2c5c2)
  if (wood) part(0, .32, d / 2 - .045, w - .07, .35, .034, 0x834320)
  for (const u of [-w / 2 + .055, w / 2 - .055]) {
    part(u, .39, .11, .042, .78, .045, wood ? 0x754024 : 0xa4abab)
    part(u, .027, 0, .052, .054, d - .03, wood ? 0x754024 : 0xa4abab)
    part(u, .70, 0, .047, .05, d - .025, wood ? 0x754024 : 0xa4abab)
  }
}

export function chairs(root: T.Group, seats: readonly { at: V3; yaw: number }[], kind: 'school' | 'oval' | 'bench') {
  const legs: Beam[] = [], shell: Solid[] = [], ovals: Solid[] = []
  const black = kind === 'bench' ? 0x4c4b48 : 0x9ea4a4
  for (const [i, { at: [x, top, z], yaw }] of seats.entries()) {
    const ground = top - .5, pt = furniture(x, z, yaw, ground)
    const back = kind === 'oval' ? 0xe77a27 : kind === 'bench' ? 0xba893c : i % 13 === 12 ? 0x40454a : 0xd36525
    const leg = (a: V3, b: V3, width: number, color = black) => legs.push({ a: pt(...a), b: pt(...b), width, color })
    const width = kind === 'oval' ? .57 : .51
    shell.push({ at: pt(0, .455, 0), size: [width, .09, .45], color: kind === 'oval' ? back : 0x30343a, rotate: [0, yaw, 0] })
    for (const u of [-width / 2 + .024, width / 2 - .024]) {
      leg([u, .055, -.23], [u, .45, -.17], .027); leg([u, .055, .23], [u, .45, .17], .028)
      leg([u, .43, -.18], [u, .88, -.25], .025)
      if (kind !== 'oval') leg([u, .045, -.23], [u, .045, .24], .03)
    }
    if (kind === 'oval') {
      ovals.push({ at: pt(0, .82, -.24), size: [.585, .57, .078], rotate: [.12, yaw, 0], color: 0xb4b8b6 })
      ovals.push({ at: pt(0, .826, -.24), size: [.535, .525, .113], rotate: [.12, yaw, 0], color: back })
    } else {
      shell.push({ at: pt(0, .74, -.22), size: [width, .285, .052], color: back, rotate: [.10, yaw, 0] })
      if (kind === 'bench') {
        shell.push({ at: pt(0, .30, -.02), size: [width, .035, .36], color: 0x57544f, rotate: [0, yaw, 0] })
        for (const f of [-.16, -.08, 0, .08, .16]) leg([-.25, .25, f], [.25, .25, f], .011)
        leg([-.25, .26, -.19], [-.25, .26, .21], .02); leg([.25, .26, -.19], [.25, .26, .21], .02)
      }
    }
  }
  beams(root, legs, kind !== 'bench')
  solids(root, new T.BoxGeometry(), shell)
  if (ovals.length) solids(root, new T.SphereGeometry(.5, 10, 4), ovals)
}

export function classroomCeiling(out: RoomBox[], w: number, d: number, h: number, offset = 0) {
  const light = 0xf7f9f0
  for (const z of [-d * .28, d * .27]) box(out, 0, h - .17, z, w, .34, .43, 0x666960)
  for (const x of [-w * .35, -w * .12, w * .21, w * .39]) {
    box(out, x + .22, h - .067, 0, .035, .036, d, 0x74776d)
    for (const z of [-d * .36, 0, d * .36]) {
      box(out, x, h - .18, z, .62, .068, 1.03, 0xb9bfba)
      for (let i = -2; i <= 2; i++) box(out, x + .116 * i, h - .226, z, .071, .027, .95, light, 0, true)
      for (let i = -3; i <= 3; i++) box(out, x, h - .248, z + .137 * i, .60, .023, .025, 0xc1c5bf)
    }
  }
  cassette(out, offset, h - .086, 0, 1.08)
  box(out, offset + .1, h - .1, -d * .18, .16, .09, .18, 0xe8e9db)
}

export function cassette(out: RoomBox[], x: number, y: number, z: number, size: number) {
  box(out, x, y, z, size, .13, size, 0xdadbd3)
  box(out, x, y - .074, z, size * .68, .019, size * .68, 0x555a57)
  for (let i = -5; i <= 5; i++) box(out, x + size * .059 * i, y - .087, z, .012, .011, size * .68, 0x93958e)
  for (const s of [-1, 1]) {
    box(out, x + s * size * .43, y - .073, z, size * .046, .013, size * .75, 0x6a6d64)
    box(out, x, y - .073, z + s * size * .43, size * .75, .013, size * .046, 0x6a6d64)
  }
}

export function classroomFan(root: T.Group, x: number, y: number, z: number) {
  const wires: Beam[] = [], solid: Solid[] = [{ at: [x, y, z], size: [.17, .14, .17], color: 0xa1a6a1 }]
  const p = (r: number, t: number, h: number): V3 => [x + r * Math.cos(t), y + h, z + r * Math.sin(t)]
  for (let i = 0; i < 20; i++) {
    const a = i * Math.PI / 10, b = a + Math.PI / 10
    for (const r of [.15, .225, .29]) wires.push({ a: p(r, a, -.05), b: p(r, b, -.05), width: .013, color: 0x91948c })
    wires.push({ a: p(.08, a, -.06), b: p(.29, a, -.05), width: .01, color: 0x91948c })
  }
  for (let i = 0; i < 3; i++) {
    const a = 2 * Math.PI * i / 3
    solid.push({ at: p(.12, a, -.022), size: [.23, .022, .082], color: 0x737a79, rotate: [0, -a, 0] })
  }
  beams(root, wires, true); solids(root, new T.BoxGeometry(), solid)
}

export function teachingWall(out: RoomBox[], x: number, z: number, yaw: number) {
  const pt = furniture(x, z, yaw)
  for (const u of [-2.63, 2.63]) {
    out.push({ at: pt(u, 2.0, 0), size: [3.07, 1.48, .065], color: 0xaebcb8, turn: yaw })
    out.push({ at: pt(u, 1.24, .025), size: [3.1, .037, .10], color: 0xa0aaa9, turn: yaw })
    for (const s of [-1, 1]) out.push({ at: pt(u + s * 1.42, 2.63, .043), size: [.035, .035, .026], color: 0x717b79, turn: yaw })
    out.push({ at: pt(u + .48, 1.267, .066), size: [.136, .019, .029], color: 0x3c4246, turn: yaw })
  }
  out.push({ at: pt(0, 2.185, .036), size: [2.18, 1.28, .088], color: 0x26292c, turn: yaw })
  out.push({ at: pt(0, 2.19, .082), size: [2.10, 1.195, .015], color: 0x35393d, turn: yaw })
}

export function clock(root: T.Group, at: V3, yaw: number) {
  art(root, at, .43, .43, yaw, (c, w) => {
    const r = w / 2; c.translate(r, r)
    for (const [s, color] of [[r - 2, '#674637'], [r - 11, '#efebe5']] as const) {
      c.fillStyle = color; c.beginPath(); c.arc(0, 0, s, 0, Math.PI * 2); c.fill()
    }
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6; lettering(c, String(i), .68 * r * Math.sin(a), -.68 * r * Math.cos(a), .21 * r, '#303138')
    }
    c.strokeStyle = '#231d1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-.33 * r, -.26 * r); c.lineTo(0, 0); c.lineTo(.5 * r, -.32 * r); c.stroke()
  }, [128, 128])
}

export function windowFrame(out: RoomBox[], x: number, z: number, yaw: number, w: number, low: number, high: number, lights: number, blind = false) {
  const pt = furniture(x, z, yaw)
  const part = (u: number, y: number, f: number, a: number, h: number, d: number, color: number) => out.push({ at: pt(u, y, f), size: [a, h, d], turn: yaw, color })
  const metal = 0xa7afad, mid = (low + high) / 2, h = high - low
  for (const y of [low, high]) part(0, y, 0, w + .08, .072, .12, metal)
  for (let i = 0; i <= lights; i++) part(w * (i / lights - .5), mid, 0, .065, h, .103, metal)
  if (blind) for (let i = 0; i < lights; i++) {
    const drop = h * (.21 + (i % 3) * .025), u = w * ((i + .5) / lights - .5)
    part(u, high - drop / 2 - .038, .053, w / lights - .074, drop, .016, 0x868c86)
    part(u, high - drop - .043, .064, w / lights - .072, .033, .04, 0x999d94)
  }
}

export type Daylight = { at: V3; yaw: number; width: number; height: number }
export function daylight(root: T.Group, openings: readonly Daylight[]) {
  const map = canvasTexture(512, 256, (c, w, H) => {
    const grad = c.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#b0c9d4'); grad.addColorStop(.55, '#e7eeec'); grad.addColorStop(1, '#abb798')
    c.fillStyle = grad; c.fillRect(0, 0, w, H)
    const rng = seeded(61)
    for (let i = 0; i < 13; i++) {
      c.fillStyle = ['#dbdcd4', '#c4cece', '#dce2df'][i % 3]; const x = i * w / 13, y = H * (.52 + rng() * .24)
      c.fillRect(x, y, 20 + rng() * 38, H - y)
      c.fillStyle = '#9caeb450'; for (let a = 0; a < 4; a++) c.fillRect(x, y + 8 + a * 10, 33, 2)
    }
    for (let i = 0; i < 22; i++) {
      const x = rng() * w, y = H * (.62 + rng() * .45), r = 10 + rng() * 38
      c.fillStyle = ['#80945a', '#9dae76', '#6b8056', '#b6bd88'][i % 4]
      c.beginPath(); c.ellipse(x, y, r, r * .65, 0, 0, 6.29); c.fill()
    }
    const shade = c.createLinearGradient(0, H, w, 0); shade.addColorStop(0, '#eef4fb00'); shade.addColorStop(.65, '#eef4fb22'); shade.addColorStop(.73, '#fff5'); shade.addColorStop(.77, '#eef4fb10'); shade.addColorStop(1, '#eef4fb18')
    c.fillStyle = shade; c.fillRect(0, 0, w, H)
  })
  const panes = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial({ map, toneMapped: false }), openings.length)
  const transform = new T.Object3D()
  for (const [i, { at, yaw, width, height }] of openings.entries()) {
    transform.position.set(...at); transform.rotation.y = yaw; transform.scale.set(width, height, 1)
    transform.updateMatrix(); panes.setMatrixAt(i, transform.matrix)
  }
  root.add(panes)
}

export function point(root: T.Group, at: V3, intensity: number, range: number, color = 0xffeee0) {
  const light = new T.PointLight(color, intensity, range)
  light.position.set(...at); root.add(light)
}

type DojoStyle = {
  mat: 'blue' | 'red'; eave: number; neighborShift?: number
  posts: readonly (readonly [number, number])[]
  benches: readonly { x: number; z: number; yaw: number; width: number }[]
}

export function buildDojo(layout: RoomLayout, { mat, eave, posts, benches, neighborShift = 0 }: DojoStyle) {
  const [w, d, h] = layout.size, W = w / 2, D = d / 2, red = mat === 'red'
  const ridge = h - .15, sideX = W - .125, sideZ = D - .115, frame = red ? 0x535957 : 0x667679
  const roof = red ? 0x9e8986 : 0x15713d, slat = red ? 0x858b87 : 0x8c9899, boxes: RoomBox[] = []
  const metal: Beam[] = []
  const panel: Solid[] = [], leaves: Solid[] = [], equipment: Solid[] = []
  const rng = seeded(red ? 829 : 77)
  const slope = (ridge - eave) / sideX
  for (const s of [-1, 1]) {
    const span = Math.hypot(sideX, ridge - eave), angle = -s * Math.atan(slope)
    panel.push({ at: [s * sideX / 2, (ridge + eave) / 2, 0], size: [span + .25, .10, d + .33], color: roof, rotate: [0, 0, angle] })
    for (let j = 0; j <= (red ? 24 : 103); j++) {
      const n = red ? 24 : 103, z = d * (j / n - .5)
      panel.push({ at: [s * sideX / 2, (ridge + eave) / 2 - .06, z], size: [span, red ? .029 : .065, red ? .023 : .065], rotate: [0, 0, angle], color: red ? 0x766568 : j % 3 ? 0x20643a : 0x3a8853 })
    }
    for (let j = 0; j <= (red ? 9 : 4); j++) {
      const n = red ? 9 : 4, x = s * (sideX * j / n)
      box(boxes, x, ridge - Math.abs(x) * slope - .092, 0, j % 2 ? .033 : .071, .058, d, red ? 0x726467 : 0x38644a)
    }
    for (let i = 0; i < 8; i++) {
      const y = eave - .145 - .125 * i
      box(boxes, s * sideX, y, 0, .122, .074, d, slat)
      if (red || i > 3) box(boxes, 0, y, s * sideZ, w, .071, .125, slat)
    }
    box(boxes, s * sideX, .95, 0, .062, .07, d, 0x788885)
    for (let i = 0; i <= 87; i++) box(boxes, s * sideX, .49, (i / 87 - .5) * d, .027, .98, .025, 0x8b9690)
    for (let i = 0; i <= 76; i++) {
      const x = (i / 76 - .5) * w
      if (Math.abs(x) > (red ? 1.43 : 1.80) && (s === 1 || red)) box(boxes, x, .49, s * sideZ, .024, .98, .028, 0x8b9690)
    }
    for (const x of [-1, 1]) {
      const mid = x * (W + (W - 1.60)) / 2
      if (s === 1 || red) box(boxes, mid, .95, s * sideZ, W - 1.60, .07, .058, 0x788885)
      else box(boxes, x * (W - .52), .95, s * sideZ, 1.04, .07, .058, 0x788885)
    }
  }
  for (const [x, z] of posts) {
    const top = ridge - slope * Math.abs(x)
    box(boxes, x, top / 2, z, red ? .17 : .122, top, red ? .17 : .125, frame)
    box(boxes, x, .047, z, .29, .094, .29, 0x777c74)
  }
  for (const z of [-sideZ, -.5 * D, 0, .5 * D, sideZ]) {
    metal.push({ a: [-sideX, eave - .18, z], b: [0, ridge - .10, z], width: .14, color: frame })
    metal.push({ a: [0, ridge - .10, z], b: [sideX, eave - .18, z], width: .14, color: frame })
    if (!red) {
      metal.push({ a: [-sideX, eave - .28, z], b: [sideX, eave - .28, z], width: .08, color: frame })
      for (const x of [-.75, -.50, -.25, 0, .25, .50, .75]) metal.push({ a: [x * sideX, eave - .28, z], b: [(x + .25) * sideX, ridge - Math.abs(x + .25) * sideX * slope, z], width: .038, color: frame })
    }
    if (red) {
      for (const x of [-W * .66, 0, W * .66]) {
        const y = ridge - slope * Math.abs(x) - .27
        box(boxes, x, y, z, .71, .092, .23, 0x7e8580)
        box(boxes, x, y - .058, z, .70, .025, .18, 0xeefff9, 0, true)
      }
    }
  }
  for (const { x, z, width, yaw } of benches) {
    const pt = furniture(x, z, yaw)
    boxes.push({ at: pt(0, .454, 0), size: [width, .092, .34], turn: yaw, color: 0x697271 })
    boxes.push({ at: pt(0, .493, .073), size: [width, .023, .151], turn: yaw, color: 0x83908d })
    for (const x of [-width * .42, 0, width * .42]) boxes.push({ at: pt(x, .20, 0), size: [.165, .40, .292], turn: yaw, color: 0x666d69 })
  }
  const rackX = red ? W - 1.34 : W - 2.90, rackZ = red ? D - 2.03 : -D + .67
  for (const x of [rackX - .68, rackX + .68]) for (const z of [rackZ - .26, rackZ + .26]) box(boxes, x, .46, z, .041, .92, .042, 0x777f7d)
  for (const y of [.15, .43, .86]) box(boxes, rackX, y, rackZ, 1.40, .063, .53, 0x6c817a)
  for (let i = 0; i < 5; i++) {
    box(boxes, rackX - .51 + .24 * i, .97, rackZ + .03, .18, .13, .31, i % 2 ? 0x345a9b : 0x657986, .13 * (i % 3))
    box(boxes, rackX - .51 + .24 * i, .28, rackZ - .03, .15, .14, .24, i % 2 ? 0xbe3c3d : 0x45627d)
  }
  const bagX = -W + 2.19, bagZ = -D + 1.00
  equipment.push({ at: [bagX, 1.74, bagZ], size: [.41, 1.18, .41], color: 0x343e43 })
  equipment.push({ at: [bagX, 2.28, bagZ], size: [.43, .07, .43], color: 0x515d5b })
  for (const s of [-1, 1]) metal.push({ a: [bagX + s * .11, 2.30, bagZ], b: [bagX, eave - .19, bagZ], width: .019, color: 0x69716c })
  // Low-detail greenery beyond the perimeter rail.
  for (const s of [-1, 1]) {
    box(boxes, s * (W + 6), -.151, 0, 12, .28, d + 31, 0x789065)
    box(boxes, 0, -.145, s * (D + 6.3), w, .28, 12.6, 0x80986b)
    box(boxes, s * (W + 2.12), -.035, 0, 1.05, .062, d + 13, 0xb0aaa0)
    for (let i = 0; i < (red || s !== (layout.id === 'vo-duong-1' ? -1 : 1) ? 20 : 0); i++) {
      const z = (rng() - .5) * (d + 6), x = s * (W + 3.36 + rng() * 7.35), y = 1.1 + rng() * 2.4
      box(boxes, x, y * .38, z, .135 + y * .044, y * .76, .15, 0x77644c)
      for (let k = 0; k < 3; k++) leaves.push({ at: [x + (rng() - .5) * 2, y + (rng() - .5) * 1.2, z + (rng() - .5) * 1.9], size: [1.3 + rng() * 2, 1.1 + rng() * 1.9, 1.23 + rng() * 1.8], color: [0x5b8242, 0x769751, 0x67954c, 0x8f9b51][(i + k) % 4] })
    }
  }
  const room = buildRoom(layout, { floor: red ? 0xa09487 : 0x80928e, ceiling: roof, lights: [], boxes, openings: [
    { wall: 'north', from: -W - .19, to: W + .19, bottom: 0, top: h },
    { wall: 'south', from: -W - .19, to: W + .19, bottom: 0, top: h },
    { wall: 'west', from: -D, to: D, bottom: 0, top: h },
    { wall: 'east', from: -D, to: D, bottom: 0, top: h },
  ] })
  const blue = [0x145482, 0x125888, 0x0d4d7c, 0x185b86, 0x155280]
  if (red) {
    surface(room.root, [0, .003, 0], w, d, tiles(Math.round(w / .56), Math.round(d / .56), [0x9d8b7e, 0xa18f84, 0xa09287, 0xa29185]))
    const H = (W - 2.22) / 2
    for (const s of [-1, 1]) {
      surface(room.root, [s * (H + 1.39), .022, 0], H * 2, d - 1.65, tiles(Math.round(H * 2), Math.round(d - 1.65), [0x953f61, 0x9e4b6f, 0x924162, 0x9b4d6e, 0x974467], 'foam'))
      for (const [x, z, dim] of [[s * (H + .48), s * 4.48, 1.94], [s * (H + 2.1), -s * 3.18, 1.0], [s * (H + .84), 8.57, 1.01]]) {
        surface(room.root, [x, .025, z], dim, dim * 1.03, tiles(1, 1, [0x508886, 0x579493, 0x568b89], 'foam'))
      }
    }
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
      const z = -D + 2.0 + i * (d - 4) / 6
      art(room.root, [s * (W - .24), eave - .72, z], .70, .80, -s * Math.PI / 2, (c, W, H) => {
        c.fillStyle = '#e3e6d9'; c.fillRect(0, 0, W, H); c.fillStyle = '#5488a1'; c.beginPath(); c.arc(W * .47, H * .26, W * .105, 0, 6.29); c.fill()
        c.beginPath(); c.roundRect(W * .37, H * .33, W * .23, H * .33, 8); c.fill()
        c.strokeStyle = '#347291'; c.lineWidth = W * .09; c.lineCap = 'round'
        c.beginPath(); c.moveTo(W * .45, H * .41); c.lineTo(W * .21, H * (.52 - .26 * (i % 2))); c.moveTo(W * .55, H * .42); c.lineTo(W * .82, H * (.32 + .20 * (i % 2))); c.moveTo(W * .47, H * .57); c.lineTo(W * .25, H * .86); c.moveTo(W * .53, H * .57); c.lineTo(W * .79, H * (.60 + .24 * (i % 2))); c.stroke()
      }, [64, 96])
    }
    art(room.root, [W - .27, eave - 1.21, .15], 1.78, 1.66, -Math.PI / 2, (c, W, H) => {
      c.fillStyle = '#f2c745'; c.fillRect(0, 0, W, H)
      lettering(c, 'VOVINAM', W / 2, H * .15, 35, '#b52e27'); lettering(c, 'VIỆT VÕ ĐẠO', W / 2, H * .28, 20, '#455e89')
      c.beginPath(); c.arc(W / 2, H * .64, H * .254, 0, 6.29); c.fillStyle = '#23477e'; c.fill()
      c.beginPath(); c.moveTo(W * .49, H * .40); c.bezierCurveTo(W * .37, H * .59, W * .7, H * .69, W * .55, H * .89); c.arc(W / 2, H * .64, H * .248, 1.31, 4.66, false); c.fillStyle = '#a42d27'; c.fill()
      lettering(c, '★', W * .48, H * .62, 46, '#f5d956')
    }, [256, 256])
    art(room.root, [0, eave - 1.03, -D + .132], w - 1.24, 1.27, 0, (c, W, H) => {
      const grad = c.createLinearGradient(0, 0, 0, H); grad.addColorStop(0, '#3d8eb6'); grad.addColorStop(.62, '#a8c6d5'); grad.addColorStop(.63, '#963527'); grad.addColorStop(1, '#952a24')
      c.fillStyle = grad; c.fillRect(0, 0, W, H)
      lettering(c, 'VOVINAM · VIỆT VÕ ĐẠO', W / 2, H * .35, 38, '#923426')
      lettering(c, 'KIÊN TRÌ LUYỆN TẬP  •  CHUYÊN CẦN  •  KỶ LUẬT', W / 2, H * .81, 32, '#fae89d', W * .94)
    }, [1024, 160])
    point(room.root, [-W * .49, eave - .42, -.7], 21, 16, 0xffcadc)
  } else {
    surface(room.root, [0, .013, -.12], w - 1.87, d - 1.57, tiles(Math.round(w - 1.87), Math.round(d - 1.57), blue, 'foam'))
  }
  daylight(room.root, [-1, 1].flatMap(s => [
    { at: [s * (W + 12.2), 4.4, 0], yaw: -s * Math.PI / 2, width: d + 29, height: 12.4 },
    { at: [0, 4.4, s * (D + 12.4)], yaw: s === 1 ? Math.PI : 0, width: w + 26, height: 12.4 },
  ]))
  sign(room.root, [0, 2.45, D - .09], 1.11, .25, Math.PI, 'LỐI RA', '#395e55')
  beams(room.root, metal)
  mountMartialRoof(room.root, layout, eave, red, panel, neighborShift)
  solids(room.root, new T.IcosahedronGeometry(.5, 1), leaves)
  solids(room.root, new T.CylinderGeometry(.5, .5, 1, 12), equipment)
  return room
}

export function door(out: RoomBox[], x: number, z: number, yaw: number, w: number, h = 2.68) {
  const pt = furniture(x, z, yaw), leaves = w >= 1.65 ? 2 : 1
  const part = (u: number, y: number, f: number, a: number, b: number, d: number, color: number) => out.push({ at: pt(u, y, f), size: [a, b, d], turn: yaw, color })
  part(0, h / 2, 0, w + .13, h + .08, .10, 0x653f2c)
  for (let i = 0; i < leaves; i++) {
    const mid = (i + .5 - leaves / 2) * w / leaves
    part(mid, h / 2, .061, w / leaves - .028, h - .045, .043, 0x8d5e42)
    for (let k = 0; k < 8; k++) part(mid + (k - 3.5) * w / (leaves * 8.5), h / 2, .086, .011, h - .125, .006, k % 2 ? 0x8a593e : 0xa07150)
    part(mid + (i ? -.18 : .22), h * .60, .091, .105, 1.32, .015, 0x6c8285)
    part(mid + (i ? -.37 : .44) * w / (1.24 * leaves), 1.18, .124, .031, .31, .059, 0xb4b5a7)
  }
}
