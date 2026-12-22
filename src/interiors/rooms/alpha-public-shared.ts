import { groupPart, seeded } from '../kit.ts'
import type * as Three from 'three'
import type { Painter, RoomBox } from '../builder.ts'
import type { BuiltRoom, Seat } from '../types.ts'
import type { Placement } from '../../assets/models.ts'

export type XYZ = readonly [number, number, number]
type ArtKind = 'ball' | 'cylinder' | 'taper' | 'faceted' | 'glass' | 'frost' | 'bulb'
type ArtPart = (kind: ArtKind, at: XYZ, size: XYZ, color: number, yaw?: number, tilt?: number, roll?: number) => void
export interface Art {
  part: ArtPart
  exterior: ArtPart
  label(at: XYZ, w: number, h: number, yaw: number, paint: Painter, pitch?: number): void
  floor(w: number, d: number, paint: Painter, size?: number): void
  ceilingLED(points: readonly XYZ[], width: number): void
  model(name: string, at: Placement, fallback: () => void): void
  complete(room: BuiltRoom): Promise<BuiltRoom>
  finish(): void
}
export const orange = 0xe77b13, ink = 0x24282b, white = 0xf1efea
export const box = (at: XYZ, size: XYZ, color: number, turn = 0, emissive = false): RoomBox => ({ at, size, color, turn, emissive })
export function sit(id: string, name: string, x: number, z: number, yaw: number, step = .8, surface = .48): Seat {
  return { id, name, at: [x, surface, z], motion: 'sit', yaw, stand: [x + Math.sin(yaw) * step, z + Math.cos(yaw) * step] }
}
export function offset(x: number, y: number, z: number, dx: number, dy: number, dz: number, yaw: number): XYZ {
  return [x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, y + dy, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz]
}

export function fpt(ctx: CanvasRenderingContext2D, x: number, y: number, h: number) {
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -.21, 1, 0, 0)
  ctx.font = `900 ${h * .78}px Arial`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'
  for (const [i, c] of ['#176bb3', '#eb7417', '#42a747'].entries()) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(i * h * .77, 0, h * .74, h, h * .09); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.fillText('FPT'[i], (i * .77 + .37) * h, h * .54)
  }
  ctx.restore()
}
export function words(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = '#252d36', weight = 700, maxWidth?: number) {
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = `${weight} ${size}px Arial, sans-serif`
  if (maxWidth === undefined) ctx.fillText(text, x, y)
  else ctx.fillText(text, x, y, maxWidth)
}
export function campusIllustration(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, variant: number) {
  const r = seeded(17 + variant * 31)
  ctx.save(); ctx.translate(x, y); ctx.scale(w / 200, h / 104)
  ctx.fillStyle = variant % 3 === 0 ? '#a5c3c9' : '#98bed0'; ctx.fillRect(0, 0, 200, 104)
  ctx.fillStyle = '#728d57'; ctx.fillRect(0, 49, 200, 55)
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = ['#426046', '#5f7e46', '#8a9e59'][i % 3]; ctx.beginPath(); ctx.ellipse(r() * 200, 48 + r() * 31, 4 + r() * 9, 3 + r() * 7, 0, 0, Math.PI * 2); ctx.fill()
  }
  ctx.fillStyle = '#c4bdb2'; ctx.beginPath(); ctx.moveTo(13, 104); ctx.lineTo(86, 64); ctx.lineTo(105, 64); ctx.lineTo(153, 104); ctx.fill()
  for (let i = 0; i < 4; i++) {
    const bx = 26 + i * 38, bh = 22 + r() * 16
    ctx.fillStyle = variant % 3 === 1 ? '#c0a47a' : '#dedcd1'; ctx.fillRect(bx, 66 - bh, 34, bh)
    ctx.fillStyle = '#62777c'; for (let k = 0; k < 4; k++) for (let row = 0; row < 3; row++) ctx.fillRect(bx + 3 + k * 8, 70 - bh + row * 6, 5, 3)
  }
  if (variant % 3 === 2) { ctx.fillStyle = '#537eab'; ctx.fillRect(120, 84, 80, 20) }
  ctx.restore()
}

export async function createArt(T: typeof Three, root: Three.Group, sphereSegments: readonly [number, number] = [10, 6]): Promise<Art> {
  // The server also imports the metadata helpers in this module.
  const { canvasTexture, instanceBatch, tintWindowView } = await import('../builder.ts')
  const models: [name: string, at: Placement, fallback: () => void][] = []
  type Part = { at: XYZ; size: XYZ; color: number; yaw: number; tilt: number; roll: number }
  const parts = new Map<ArtKind, Part[]>(), exterior = new Map<ArtKind, Part[]>()
  const graphics: { at: XYZ; w: number; h: number; yaw: number; pitch: number; paint: Painter; portrait: boolean }[] = []
  const strips: { points: readonly XYZ[]; width: number }[] = []
  const into = (batch: Map<ArtKind, Part[]>): ArtPart => (kind, at, size, color, yaw = 0, tilt = 0, roll = 0) => {
    groupPart(batch, kind, { at, size, color, yaw, tilt, roll })
  }
  function label(at: XYZ, w: number, h: number, yaw: number, paint: Painter, pitch = 0) {
    graphics.push({ at, w, h, yaw, pitch, paint, portrait: h > w })
  }
  function floor(w: number, d: number, paint: Painter, size = 1024) {
    const map = canvasTexture(size, size, paint, 8)
    const mesh = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map, toneMapped: false }))
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = .006; mesh.updateMatrix(); mesh.matrixAutoUpdate = false
    root.add(mesh)
  }
  function finish() {
    const cursor = new T.Object3D(); cursor.rotation.order = 'YXZ'
    for (const batch of [parts, exterior]) for (const [kind, list] of batch) {
      const geometry = kind === 'glass' || kind === 'frost' ? new T.BoxGeometry() : kind === 'ball' ? new T.SphereGeometry(.5, ...sphereSegments)
        : kind === 'faceted' ? new T.IcosahedronGeometry(.5, 0) : new T.CylinderGeometry(.5, kind === 'taper' ? .35 : .5, 1, 12)
      const material = kind === 'glass' || kind === 'frost'
        ? new T.MeshBasicMaterial({ transparent: true, opacity: kind === 'frost' ? .41 : .15, depthWrite: false })
        : kind === 'bulb' ? new T.MeshBasicMaterial({ toneMapped: false }) : new T.MeshPhongMaterial({ shininess: kind === 'ball' ? 12 : 36, specular: 0x222222 })
      if (batch === exterior) tintWindowView(material)
      const mesh = instanceBatch(geometry, material, list, (pose, { at, size, color, yaw, tilt, roll }) => {
        pose.position.set(...at); pose.scale.set(...size); pose.rotation.set(tilt, yaw, roll, 'YXZ')
        return color
      })
      mesh.matrixAutoUpdate = false; root.add(mesh)
    }
    if (graphics.length) {
      const cell = graphics.length > 20 ? 416 : 512, columns = Math.min(4, graphics.length), rows = Math.ceil(graphics.length / columns)
      const vertices: number[] = [], uv: number[] = [], indices: number[] = []
      const map = canvasTexture(columns * cell, rows * cell, (ctx, width, height) => {
        const vertex = new T.Vector3(), quad = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]
        for (const [i, p] of graphics.entries()) {
          const x = (i % columns) * cell + 3, y = Math.floor(i / columns) * cell + 3, size = cell - 6
          const w = p.portrait ? 340 : 512, h = p.portrait ? 512 : 340
          ctx.save(); ctx.translate(x, y); ctx.scale(size / w, size / h); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); p.paint(ctx, w, h); ctx.restore()
          cursor.position.set(...p.at); cursor.rotation.set(p.pitch, p.yaw, 0); cursor.updateMatrix()
          for (const [vx, vy] of quad) {
            vertex.set(vx * p.w, vy * p.h, 0).applyMatrix4(cursor.matrix); vertices.push(vertex.x, vertex.y, vertex.z)
            uv.push((x + (vx + .5) * size) / width, 1 - (y + (.5 - vy) * size) / height)
          }
          const j = i * 4; indices.push(j, j + 1, j + 2, j, j + 2, j + 3)
        }
      })
      const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3)); geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.setIndex(indices)
      root.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ map, alphaTest: .35, toneMapped: false })))
    }
    if (strips.length) {
      const vertices: number[] = [], colors: number[] = [], indices: number[] = []
      const edge = new T.Color(0x535963), trim = new T.Color(0x303640), diffuser = new T.Color(0xf8e4be)
      // The dark 2.5 cm channel reaches the ceiling grid; the narrower diffuser sits flush with its underside.
      const profile = [
        [-.5, .025, -.5, 0, edge], [-.5, 0, -.31, 0, trim], [-.31, 0, .31, 0, diffuser],
        [.31, 0, .5, 0, trim], [.5, 0, .5, .025, edge],
      ] as const
      const stride = profile.length * 2, p = new T.Vector3(), dir = new T.Vector3()
      for (const { points, width } of strips) {
        const path = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)))
        const start = vertices.length / 3, segments = 48
        for (let i = 0; i <= segments; i++) {
          path.getPoint(i / segments, p); path.getTangent(i / segments, dir)
          for (const [k, [left, riseL, right, riseR, tint]] of profile.entries()) {
            vertices.push(p.x + dir.z * width * left, p.y + riseL, p.z - dir.x * width * left,
              p.x + dir.z * width * right, p.y + riseR, p.z - dir.x * width * right)
            colors.push(tint.r, tint.g, tint.b, tint.r, tint.g, tint.b)
            const j = start + i * stride + k * 2
            if (i) indices.push(j - stride, j - stride + 1, j + 1, j - stride, j + 1, j)
          }
        }
      }
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3)); geometry.setIndex(indices)
      const fixtures = new T.Mesh(geometry, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false }))
      fixtures.name = 'Curved ceiling LED channels'; fixtures.matrixAutoUpdate = false; root.add(fixtures)
    }
  }
  return {
    part: into(parts), exterior: into(exterior), label, floor, finish,
    ceilingLED: (points, width) => { strips.push({ points, width }) },
    model(name, at, fallback) { models.push([name, at, fallback]) },
    async complete(room) {
      // The room registry is imported on the server; only the browser owns GLTF resources.
      const { RoomModels } = await import('../../assets/room-models.ts')
      const assets = new RoomModels()
      for (const placement of models) assets.add(...placement)
      return assets.complete(room, finish, root)
    },
  }
}

export function tiles(base: string, countX: number, countZ: number, carpet = false): Painter {
  return (ctx, w, h) => {
    const rand = seeded(124), tw = w / countX, th = h / countZ
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h)
    for (let row = 0; row < countZ; row++) for (let col = 0; col < countX; col++) {
      const x = col * tw, y = row * th, r = rand()
      ctx.fillStyle = carpet ? (r < .42 || row === Math.round(countZ * .65) ? '#51627e' : '#77756e') : r < .5 ? `rgba(250,249,244,${r * .12})` : `rgba(27,25,23,${(1 - r) * .12})`
      ctx.fillRect(x + .45, y + .45, tw - .9, th - .9)
    }
    if (carpet) {
      for (let i = 0; i < 32000; i++) {
        const x = rand() * w, y = rand() * h
        ctx.fillStyle = i % 3 ? 'rgba(213,211,200,.13)' : 'rgba(21,22,24,.2)'; ctx.fillRect(x, y, i % 2 ? 3 : .75, i % 2 ? .65 : 4)
      }
    } else {
      ctx.beginPath(); ctx.strokeStyle = 'rgba(42,41,39,.32)'; ctx.lineWidth = .75
      for (let x = 0; x < w; x += tw) { ctx.moveTo(x, 0); ctx.lineTo(x, h) }
      for (let y = 0; y < h; y += th) { ctx.moveTo(0, y); ctx.lineTo(w, y) }
      ctx.stroke()
      for (let i = 0; i < 22; i++) {
        const x = rand() * w, y = rand() * h, r = 8 + rand() * 39, g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, 'rgba(255,249,224,.2)'); g.addColorStop(1, 'rgba(255,249,224,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
    }
  }
}

export function glazing(b: RoomBox[], a: Art, x: number, z: number, width: number, rows: readonly number[], divisions: number, yaw = 0, frame = ink, frost = false) {
  const h = rows[rows.length - 1] - rows[0], mid = rows[0] + h / 2
  a.part('glass', [x, mid, z], [width, h, .025], 0xaed0d8, yaw)
  if (frost) a.part('frost', [x, 1.24, z], [width - .03, 1.03, .037], 0xdce0d9, yaw)
  for (const y of rows) b.push(box([x, y, z], [width, .049, .084], frame, yaw))
  for (let i = 0; i <= divisions; i++) b.push(box(offset(x, mid, z, width * (i / divisions - .5), 0, 0, yaw), [.045, h, .084], frame, yaw))
}
export function pulls(b: RoomBox[], x: number, z: number, yaw = 0) {
  for (const dx of [-.15, .15]) {
    b.push(box(offset(x, 1.06, z, dx, 0, .083, yaw), [.032, .74, .041], 0xcfd7d8, yaw))
    for (const y of [.79, 1.34]) b.push(box(offset(x, y, z, dx, 0, .042, yaw), [.038, .038, .09], 0x919d9d, yaw))
  }
}
export function plant(a: Art, x: number, y: number, z: number, s: number, pot = 0xf2eee2, seed = 45) {
  a.model('planter', { x, y, z, yaw: seed * 2.399, size: s, paint: { 'Warm ivory planter': pot } }, () => drawPlant(a, x, y, z, s, pot, seed))
}
function drawPlant(a: Art, x: number, y: number, z: number, s: number, pot: number, seed: number) {
  const rand = seeded(seed)
  a.part('taper', [x, y + s * .21, z], [s * .46, s * .42, s * .46], pot)
  a.part('cylinder', [x, y + s * .412, z], [s * .40, .018, s * .40], 0x4a392c)
  for (let i = 0; i < 12; i++) {
    const t = i * 2.399, r = (.14 + rand() * .22) * s
    a.part('ball', [x + Math.cos(t) * r, y + (.55 + rand() * .53) * s, z - Math.sin(t) * r], [s * .38, s * .10, s * .15], [0x456539, 0x739749, 0x3c6433][i % 3], t, 0, rand() * .85 - .4)
  }
}
export function tree(a: Art, x: number, y: number, z: number, h: number, palm = false, seed = 70) {
  const rand = seeded(seed)
  a.exterior('cylinder', [x, y + h * .41, z], [h * .047, h * .82, h * .047], 0x796d50, 0, .05, -.03)
  for (let i = 0; i < (palm ? 9 : 12); i++) {
    const t = i * 2.399, r = (palm ? .17 : .12 + rand() * .16) * h
    a.exterior(palm ? 'ball' : 'faceted', [x + Math.cos(t) * r, y + h * (.78 + rand() * .18), z - Math.sin(t) * r], palm ? [h * .45, h * .039, h * .085] : [h * .57, h * .40, h * .48], [0x788e48, 0x526e3c, 0x627f40, 0x486638][i % 4], t, 0, palm ? -.29 : 0)
  }
}
export function sofa(b: RoomBox[], a: Art, x: number, z: number, width: number, yaw: number, shades: readonly number[], arms = true) {
  const p = (dx: number, y: number, dz: number) => offset(x, y, z, dx, 0, dz, yaw)
  b.push(box(p(0, .18, 0), [width, .27, .79], shades[0], yaw))
  const span = width / shades.length
  for (const [i, color] of shades.entries()) {
    const dx = (i + .5) * span - width / 2
    b.push(box(p(dx, .383, .057), [span - .035, .19, .69], color, yaw), box(p(dx, .635, -.335), [span - .03, .59, .18], color, yaw))
    a.part('ball', p(dx, .782, -.323), [span - .035, .22, .22], color, yaw)
  }
  for (const sign of [-1, 1]) {
    if (arms) b.push(box(p(sign * (width / 2 - .079), .483, .04), [.16, .39, .76], shades[0], yaw))
    for (const dz of [-.25, .28]) b.push(box(p(sign * (width / 2 - .16), .055, dz), [.08, .11, .08], 0x825939, yaw))
  }
}
export function officeChair(b: RoomBox[], a: Art, x: number, z: number, yaw: number, shade: number, racing = false) {
  const p = (dx: number, y: number, dz: number) => offset(x, y, z, dx, 0, dz, yaw)
  a.part('ball', p(0, .421, .026), [.54, .16, .54], shade, yaw)
  a.part('ball', p(0, .733, -.228), [.545, racing ? .69 : .50, .16], shade, yaw, -.10)
  a.part('cylinder', p(0, .22, 0), [.073, .35, .073], 0x858c8f)
  for (let j = 0; j < 5; j++) {
    const dir = yaw + j * 2 * Math.PI / 5
    b.push(box(offset(x, .078, z, 0, 0, .15, dir), [.035, .036, .29], 0x9ba7aa, dir))
    a.part('cylinder', offset(x, .045, z, 0, 0, .274, dir), [.071, .04, .071], 0x26282a, dir, 0, Math.PI / 2)
  }
}
export function tableRound(a: Art, x: number, z: number, y = .59, w = .7, color = white) {
  a.part('cylinder', [x, y, z], [w, .052, w], color)
  a.part('cylinder', [x, y / 2, z], [.083, y, .083], color)
  a.part('cylinder', [x, .024, z], [w * .77, .048, w * .77], color)
}
export function downlights(b: RoomBox[], a: Art, h: number, xs: readonly number[], zs: readonly number[]) {
  for (const x of xs) for (const z of zs) {
    a.part('cylinder', [x, h - .021, z], [.137, .036, .137], white)
    a.part('bulb', [x, h - .043, z], [.102, .018, .102], 0xfff8e6)
  }
  const [x, z] = [xs[0], zs[0]]
  b.push(box([x + .48, h - .039, z + .37], [.65, .073, .65], 0xd3d1c7), box([x + .48, h - .085, z + .37], [.427, .023, .427], 0x8e928b))
  for (let i = -3; i <= 3; i++) b.push(box([x + .48, h - .102, z + .37 + i * .055], [.411, .014, .017], 0xbfc0b6))
}
export function pointLight(T: typeof Three, root: Three.Group, x: number, y: number, z: number, intensity: number, color = 0xffe6b8) {
  const light = new T.PointLight(color, intensity, 12); light.position.set(x, y, z); root.add(light)
}
