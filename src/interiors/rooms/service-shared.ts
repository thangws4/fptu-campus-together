import { centered, groupPart, seeded } from '../kit.ts'
import type { Point } from '../../world/campus-layout.ts'
import type { Collider, RoomLayout, Seat } from '../types.ts'
import type { CanteenHall } from '../../world/canteen-halls.ts'
import type * as Builder from '../builder.ts'
import type { Painter, RoomBox } from '../builder.ts'
import type * as Three from 'three'
import type { RoomModels } from '../../assets/room-models.ts'

export type XYZ = readonly [number, number, number]
export const halfTurn = Math.PI
export const quarterTurn = Math.PI / 2
export const metal = 0x939b9d
export const charcoal = 0x35373a
export const ivory = 0xe9e8e3

export function seat(id: string, name: string, at: XYZ, yaw: number, stand: Point, motion: Seat['motion'] = 'sit', range = .83): Seat {
  return { id, name, at, yaw, stand, motion, range }
}

function seq(count: number, origin: number, step: number) {
  return Array.from({ length: count }, (_, i) => origin + i * step)
}

type Style = Parameters<typeof Builder.buildRoom>[1]
type Surface = 'tile' | 'plank' | 'weave' | 'steel'
type Shape = 'cylinder' | 'cone' | 'pebble' | 'wedge' | 'rod' | 'bar' | 'shell' | 'seat' | 'canteen-chair' | 'canteen-leg' | 'canteen-table' | 'bag' | 'tag' | 'shade'
type Piece = { at: XYZ; size: XYZ; color: number; turn: number; end?: XYZ }
function surfacePaint(kind: Surface, base: string): Painter {
  return (ctx, w, h) => {
    const random = seeded(32781)
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h)
    if (kind === 'tile') {
      ctx.fillStyle = '#403a345c'; ctx.fillRect(0, 0, w, 3); ctx.fillRect(0, 0, 3, h)
      ctx.fillStyle = '#ffffff39'; ctx.fillRect(3, 3, w, 2); ctx.fillRect(3, 3, 2, h)
      for (let i = 0; i < 5200; i++) {
        ctx.fillStyle = i % 2 ? '#312b2407' : '#ffffff16'
        ctx.fillRect(random() * w, random() * h, 1 + random() * 3, 1 + random() * 2)
      }
    } else if (kind === 'plank') {
      for (let i = 0; i < 8; i++) {
        const y = h * i / 8, row = h / 8, cut = w * (.09 + random() * .82)
        ctx.fillStyle = i % 3 ? '#9146140d' : '#ffdead0f'; ctx.fillRect(0, y, cut, row)
        ctx.fillStyle = '#2b211c35'; ctx.fillRect(0, y, w, 1); ctx.fillRect(cut, y, 1, row)
        for (let j = 0; j < 50; j++) {
          const x = random() * w, sy = y + random() * row
          ctx.strokeStyle = j % 3 ? '#2e190f20' : '#ffebc331'
          ctx.lineWidth = .35 + random() * 1.05
          ctx.beginPath(); ctx.moveTo(x, sy)
          ctx.bezierCurveTo(x + 23, sy + 2, x + 42, sy - 1, x + 36 + random() * 74, sy + 1)
          ctx.stroke()
        }
      }
    } else {
      const step = kind === 'steel' ? 16 : 5
      for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
        ctx.fillStyle = random() < .5 ? '#ffffff16' : '#18151624'
        if (kind === 'steel') {
          ctx.save(); ctx.translate(x + 8, y + 8); ctx.rotate((x + y) % 32 ? Math.PI / 4 : -Math.PI / 4)
          ctx.fillRect(-5, -1.3, 10, 2.6); ctx.restore()
        } else ctx.fillRect(x, y, step - 1, 1 + random() * 3)
      }
    }
  }
}

function shapeGeometry(T: typeof Three, type: Shape) {
  switch (type) {
    case 'bar': return new T.BoxGeometry()
    // Thin spans, including chair legs, join other parts at their ends; no caps needed.
    case 'rod': return new T.CylinderGeometry(.5, .5, 1, 8, 1, true)
    case 'cylinder': return new T.CylinderGeometry(.5, .5, 1, 12)
    case 'cone': return new T.CylinderGeometry(.4, .5, 1, 12)
    case 'pebble': return new T.IcosahedronGeometry(.5, 1)
    case 'wedge': return new T.IcosahedronGeometry(.5)
    case 'canteen-leg': {
      // A crossed pair of two-sided strips keeps the 23 mm metal tubes visible from every aisle.
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute([
        -.5,-.5,0, .5,-.5,0, .5,.5,0, -.5,.5,0,
        0,-.5,-.5, 0,-.5,.5, 0,.5,.5, 0,.5,-.5,
      ], 3))
      geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
      geometry.computeVertexNormals()
      return geometry
    }
    case 'canteen-table': {
      const vertices: number[] = [], indices: number[] = []
      const tube = (x: number, z: number, w: number, d: number, from: number, to: number) => {
        const corners: readonly Point[] = [[x - w / 2, z - d / 2], [x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2]]
        for (let i = 0; i < corners.length; i++) {
          const [a, b] = corners[i], [c, e] = corners[(i + 1) % 4], j = vertices.length / 3
          vertices.push(a, from, b, c, from, e, c, to, e, a, to, b)
          indices.push(j, j + 1, j + 2, j, j + 2, j + 3)
        }
      }
      // Only vertical surfaces: the textured top closes the tabletop; feet terminate at the floor.
      tube(0, 0, .9, 1, .717, .77)
      for (const x of [-.333, .333]) for (const z of [-.38, .38]) tube(x, z, .048, .026, .002, .717)
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      geometry.setIndex(indices); geometry.computeVertexNormals()
      return geometry
    }
    case 'seat': {
      const s = new T.Shape()
      s.moveTo(-.43, -.49); s.quadraticCurveTo(-.52, -.47, -.49, -.30)
      s.lineTo(-.41, .28); s.quadraticCurveTo(-.36, .49, 0, .5)
      s.quadraticCurveTo(.36, .49, .41, .28); s.lineTo(.49, -.30)
      s.quadraticCurveTo(.52, -.47, .43, -.49); s.closePath()
      const g = new T.ExtrudeGeometry(s, { depth: .4, bevelEnabled: true, bevelThickness: .08, bevelSize: .025, bevelSegments: 1, curveSegments: 5 })
      g.translate(0, 0, -.2); g.rotateX(-Math.PI / 2)
      return g
    }
    case 'shell': {
      const s = new T.Shape()
      s.moveTo(-.28, -.49); s.quadraticCurveTo(-.44, -.43, -.49, .26)
      s.quadraticCurveTo(-.55, .53, 0, .5); s.quadraticCurveTo(.55, .53, .49, .26)
      s.quadraticCurveTo(.44, -.43, .28, -.49); s.quadraticCurveTo(0, -.56, -.28, -.49)
      for (const x of [-.23, -.115, 0, .115, .23]) {
        const hole = new T.Path(); hole.absellipse(x, -.07, .022, .25 - Math.abs(x) * .25, 0, Math.PI * 2, true); s.holes.push(hole)
      }
      const g = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 5 })
      g.translate(0, 0, -.06); g.rotateX(-.16)
      return g
    }
    case 'canteen-chair': {
      // The curved silhouette is geometry; the molded flutes and carry slot are painted once.
      const profile = [
        [.441, .455, .223], [.473, .466, .169], [.460, .452, -.027], [.394, .477, -.164],
        [.413, .611, -.235], [.483, .80, -.233], [.456, .878, -.204],
      ]
      const cols = 6, vertices: number[] = [], uvs: number[] = [], indices: number[] = []
      for (let j = 0; j < profile.length; j++) {
        const [w, y, z] = profile[j]
        for (let i = 0; i <= cols; i++) {
          const t = 2 * i / cols - 1, side = t * t
          vertices.push(t * w / 2, y + (j < 3 ? .026 : j === profile.length - 1 ? -.041 : .01) * side, z + side * .045)
          uvs.push(i / cols, j / (profile.length - 1))
          if (!j || !i) continue
          const a = j * (cols + 1) + i, b = a - cols - 1
          indices.push(a, a - 1, b, b, a - 1, b - 1)
        }
      }
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
      geometry.setIndex(indices); geometry.computeVertexNormals()
      return geometry
    }
    case 'tag': return new T.PlaneGeometry()
    case 'bag': {
      const g = new T.SphereGeometry(.5, 5, 3)
      // A soft snack packet with a broader seam at top and bottom.
      const p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1.18 + Math.abs(p.getY(i)) * .2), Math.sign(p.getY(i)) * Math.pow(Math.abs(p.getY(i)) * 2, .48) * .5, p.getZ(i))
      g.computeVertexNormals()
      return g
    }
    case 'shade': {
      const profile = [[.49, .23], [.48, .12], [.42, -.16], [.36, -.48], [.347, -.5], [.363, -.22], [.34, .01], [.19, .19], [.002, .23]]
      const g = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 38)
      // Long hand-shaped pendant profile: warp the perimeter without touching its anchor.
      const p = g.getAttribute('position')
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), wobble = 1 + .072 * Math.cos(a * 3 + .6)
        p.setXYZ(i, x * wobble, p.getY(i) + x * .31, z * wobble)
      }
      g.computeVertexNormals()
      return g
    }
  }
}

export async function decorate(layout: RoomLayout, style: Style, draw: (model: Decor) => void) {
  // The browser owns this scene's geometry and GLTF resources, not the server-side registry.
  const [T, builder, { RoomModels }] = await Promise.all([import('three'), import('../builder.ts'), import('../../assets/room-models.ts')])
  const room = builder.buildRoom(layout, { lights: [], ...style }), models = new RoomModels()
  const model = new Decor(T, room.root, builder, models)
  draw(model)
  return models.complete(room, () => model.finish())
}

export class Decor {
  private boxes: RoomBox[] = []
  private luminous: RoomBox[] = []
  private pieces = new Map<Shape, Piece[]>()
  private readonly shapeChunks: Map<Shape, Piece[]>[] = []
  private panes = new Map<number, RoomBox[]>()

  private readonly T: typeof Three
  private readonly root: Three.Group
  private readonly builder: Pick<typeof Builder, 'canvasTexture' | 'instanceBatch' | 'instanceRoomBoxes' | 'exteriorSky' | 'windowBackdrop'>
  private readonly models: RoomModels

  constructor(T: typeof Three, root: Three.Group, builder: Decor['builder'], models: RoomModels) {
    this.T = T; this.root = root; this.builder = builder; this.models = models
  }

  box(at: XYZ, size: XYZ, color: number, turn = 0) {
    this.boxes.push({ at, size, color, turn })
  }

  glow(at: XYZ, size: XYZ, color = 0xfff7e6, turn = 0) {
    this.luminous.push({ at, size, color, turn })
  }

  shape(type: Shape, at: XYZ, size: XYZ, color: number, turn = 0) {
    this.add(type, { at, size, color, turn })
  }

  withShapeChunk(draw: () => void) {
    const main = this.pieces
    this.pieces = new Map()
    draw()
    this.shapeChunks.push(this.pieces)
    this.pieces = main
  }

  canteenChair(x: number, z: number, yaw: number, color: number) {
    this.shape('canteen-chair', [x, 0, z], [1, 1, 1], color, yaw)
    // Rotate the splayed legs with the molded seat, including the short transverse rows.
    const s = Math.sin(yaw), c = Math.cos(yaw)
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      this.add('canteen-leg', {
        at: [x + b * .147 * s + a * .181 * c, .458, z - a * .181 * s + b * .147 * c], end: [x + b * .234 * s + a * .217 * c, .025, z - a * .217 * s + b * .234 * c],
        size: [.023, 1, .023], color: 0x969d9d, turn: 0,
      })
    }
  }

  private add(type: Shape, piece: Piece) {
    groupPart(this.pieces, type, piece)
  }

  span(a: XYZ, b: XYZ, thickness: number, color: number, round = false) {
    this.add(round ? 'rod' : 'bar', { at: a, end: b, size: [thickness, 1, thickness], color, turn: 0 })
  }

  glass(at: XYZ, size: XYZ, turn = 0, opacity = .14, color = 0xaed0d3) {
    groupPart(this.panes, opacity, { at, size, turn, color })
  }

  layoutWindow(x: number, z: number, w: number, bottom: number, top: number, yaw = 0, sections = 2, frame = charcoal, doors = false) {
    const c = Math.cos(yaw), s = Math.sin(yaw), height = top - bottom, mid = (top + bottom) / 2
    for (const y of [bottom, top, ...(doors ? [top - .41] : [])]) this.box([x, y, z], [w + .07, .055, .078], frame, yaw)
    for (let i = 0; i <= sections; i++) {
      const dx = w * (i / sections - .5)
      this.box([x + c * dx, mid, z - s * dx], [.056, height, .085], frame, yaw)
    }
    this.glass([x, mid, z], [w, height, .017], yaw)
    if (doors) for (const dx of [-.15, .15]) {
      const px = x + c * dx + s * .052, pz = z - s * dx + c * .052
      this.span([px, .89, pz], [px, 1.43, pz], .029, metal, true)
    }
  }

  sign(at: XYZ, width: number, height: number, paint: Painter, yaw = 0, lit = true) {
    const texture = this.builder.canvasTexture(512, height >= width * .74 ? 512 : 256, paint)
    const material = lit
      ? new this.T.MeshBasicMaterial({ map: texture, alphaTest: .16, toneMapped: false })
      : new this.T.MeshLambertMaterial({ map: texture, alphaTest: .16 })
    const mesh = new this.T.Mesh(new this.T.PlaneGeometry(width, height), material)
    mesh.position.set(...at); mesh.rotation.y = yaw
    mesh.updateMatrix(); mesh.matrixAutoUpdate = false
    this.root.add(mesh)
  }

  label(at: XYZ, w: number, h: number, title: string, subtitle: string, bg: string, fg = '#fff4e2', yaw = 0) {
    this.sign(at, w, h, (ctx, width, height) => {
      if (bg) {
        ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height)
        ctx.strokeStyle = `${fg}60`; ctx.lineWidth = 3; ctx.strokeRect(9, 10, width - 18, height - 20)
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg
      ctx.font = `bold ${subtitle ? 61 : 76}px sans-serif`; ctx.fillText(title, width / 2, height * (subtitle ? .38 : .51), width - 39)
      if (subtitle) { ctx.font = '600 27px sans-serif'; ctx.fillText(subtitle, width / 2, height * .71, width - 32) }
    }, yaw)
  }

  surface(at: XYZ, w: number, d: number, kind: Surface, color: string, unitX: number, unitZ = unitX, diagonal = 0, ceiling = false) {
    const T = this.T, texture = this.builder.canvasTexture(512, 512, surfacePaint(kind, color), 8)
    texture.wrapS = texture.wrapT = T.RepeatWrapping
    const g = new T.PlaneGeometry(w, d), uv = g.getAttribute('uv')
    const c = Math.cos(diagonal), s = Math.sin(diagonal)
    for (let i = 0; i < uv.count; i++) {
      const x = (uv.getX(i) - .5) * w, z = (uv.getY(i) - .5) * d
      uv.setXY(i, (x * c - z * s) / unitX, (x * s + z * c) / unitZ)
    }
    const mesh = new T.Mesh(g, new T.MeshPhongMaterial({ map: texture, shininess: kind === 'tile' ? 45 : 13, specular: kind === 'tile' ? 0x525252 : 0x292929 }))
    mesh.position.set(...at); mesh.rotation.x = ceiling ? Math.PI / 2 : -Math.PI / 2
    mesh.updateMatrix(); mesh.matrixAutoUpdate = false
    this.root.add(mesh)
    return mesh
  }

  canteenTabletops(rows: readonly TableRow[]) {
    const T = this.T, panels: { x: number; z: number; length: number; yaw: number }[] = []
    for (const { x, z, length, transverse } of rows) {
      const n = Math.ceil(length / 2.25), span = length / n
      for (let i = 0; i < n; i++) {
        const offset = (i + .5) * span - length / 2, yaw = transverse ? quarterTurn : 0
        const tx = transverse ? x + offset : x, tz = transverse ? z : z + offset
        panels.push({ x: tx, z: tz, length: span - .016, yaw })
        this.shape('canteen-table', [tx, 0, tz], [1, 1, span - .018], 0xa0a6a3, yaw)
      }
    }
    const map = this.builder.canvasTexture(128, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c9cdca'; ctx.fillRect(0, 0, w, h)
      for (const [u, v, radius] of [[.33, .23, 16], [.66, .77, 23], [.23, .62, 9]]) {
        ctx.save(); ctx.translate(u * w, v * h); ctx.scale(1, 2.1)
        const shine = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
        shine.addColorStop(0, '#fcffffc0'); shine.addColorStop(.22, '#f4fbff52'); shine.addColorStop(1, '#eaffff00')
        ctx.fillStyle = shine; ctx.fillRect(-radius, -radius, radius * 2, radius * 2); ctx.restore()
      }
    })
    this.root.add(this.builder.instanceBatch(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new T.MeshPhongMaterial({ map, shininess: 52, specular: 0x393d39 }), panels, (pose, { x, z, length, yaw }) => {
        pose.rotation.y = yaw; pose.position.set(x, .7703, z); pose.scale.set(.9, 1, length)
      }))
  }

  point(at: XYZ, intensity: number, color = 0xffe2be, distance = 12) {
    const light = new this.T.PointLight(color, intensity, distance)
    light.position.set(...at); this.root.add(light)
  }

  downlight(x: number, y: number, z: number) {
    this.shape('cylinder', [x, y, z], [.125, .025, .125], 0xececeb)
    this.glow([x, y - .013, z], [.073, .01, .073], 0xffffff, Math.PI / 4)
  }

  cassette(x: number, y: number, z: number) {
    this.box([x, y, z], [.91, .075, .91], 0xd4d5d2)
    this.box([x, y - .045, z], [.61, .016, .61], 0x6b6e70)
    for (const dx of seq(13, -.27, .045)) this.box([x + dx, y - .059, z], [.014, .009, .59], 0xabaead)
    for (const sign of [-1, 1]) {
      this.box([x + sign * .382, y - .043, z], [.08, .012, .75], 0x8b8d8b)
      this.box([x, y - .043, z + sign * .382], [.75, .012, .08], 0x8b8d8b)
    }
  }

  fan(x: number, z: number, y: number, diameter: number, blades = 5, color = 0xa6a9a2, drop = .58) {
    this.span([x, y, z], [x, y - drop, z], .047, 0x767c76, true)
    this.shape('cylinder', [x, y - drop, z], [.24, .16, .24], color)
    for (let i = 0; i < blades; i++) {
      const a = i * Math.PI * 2 / blades
      this.box([x + Math.sin(a) * diameter * .257, y - drop + .012, z + Math.cos(a) * diameter * .257], [diameter * .061, .031, diameter * .44], color, a)
    }
  }

  planter(x: number, z: number, height: number, seed: number, y = 0, pot = true) {
    if (pot) this.models.add('planter', { x, y, z, size: height / 1.03, yaw: seed * 2.399 }, () => this.drawPlant(x, z, height, seed, y, true))
    else this.drawPlant(x, z, height, seed, y, false)
  }

  private drawPlant(x: number, z: number, height: number, seed: number, y: number, pot: boolean, leaf: 'pebble' | 'wedge' = 'pebble') {
    const random = seeded(seed), green = [0x648343, 0x466337, 0x79934a, 0x96a85b, 0x526e39]
    if (pot) this.shape('cone', [x, y + height * .154, z], [height * .3, height * .31, height * .3], 0x9a8c77)
    const crown = y + height * .72
    this.span([x, y + .04, z], [x - height * .048, crown, z + height * .036], height * .042, 0x736049, true)
    for (let i = 0; i < 8; i++) {
      const a = random() * 6.283, r = height * (.08 + random() * .22), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r
      const py = crown + (.24 - random() * .41) * height, size = height * (.20 + random() * .18)
      this.span([x, crown - .24 * height, z], [px, py, pz], height * .014, 0x786751, true)
      this.shape(leaf, [px, py, pz], [size, size * .69, size * 1.25], green[i % green.length], a)
    }
  }

  outdoorEdge(wall: 'west' | 'east' | 'north' | 'south', edge: number, center: number, span: number, height: number) {
    const xWall = wall === 'west' || wall === 'east', side = wall === 'west' || wall === 'north' ? -1 : 1
    const yaw = xWall ? -side * Math.PI / 2 : side < 0 ? 0 : Math.PI
    const background = edge + side * 9.5, random = seeded(8921)
    this.builder.exteriorSky(this.root)
    const map = this.builder.canvasTexture(512, 256, (ctx, w, h) => {
      const grass = ctx.createLinearGradient(0, 0, 0, h)
      grass.addColorStop(.51, '#9aa57500'); grass.addColorStop(.56, '#9aa575'); grass.addColorStop(1, '#91906c')
      ctx.fillStyle = grass; ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = ['#7f9a6f', '#809e6b', '#a2b68c', '#b7cba0'][i % 4]
        ctx.beginPath(); ctx.ellipse(random() * w, h * (.29 + random() * .29), 3 + random() * 10, 7 + random() * 21, 0, 0, 6.283); ctx.fill()
      }
    })
    const vista = new this.T.Mesh(new this.T.PlaneGeometry(span + 28, height * 2), this.builder.windowBackdrop(map))
    vista.position.set(xWall ? background : center, height * .64, xWall ? center : background); vista.rotation.y = yaw
    vista.updateMatrix(); vista.matrixAutoUpdate = false; this.root.add(vista)
    const ground = edge + side * 4.2
    this.box([xWall ? ground : center, -.12, xWall ? center : ground], xWall ? [9, .2, span + 12] : [span + 12, .2, 9], 0x7f9161)
    const walk = edge + side * 1.38
    this.box([xWall ? walk : center, -.04, xWall ? center : walk], xWall ? [2.8, .07, span + 8] : [span + 8, .07, 2.8], 0xc0b5a2)
    for (let p = -span / 2 - 3, i = 0; p < span / 2 + 3; p += 3.6, i++) {
      const off = edge + side * (2.9 + random() * 3.4), along = center + p + random()
      this.planter(xWall ? off : along, xWall ? along : off, 4.6 + random() * 2, i + 391, 0, false)
      for (let j = 0; j < 3; j++) this.shape('pebble', [xWall ? off : along + j * .8, .25, xWall ? along + j * .8 : off], [.92, .53, .84], [0x788c48, 0x657c44, 0x839951][j], j)
    }
  }

  chair(x: number, z: number, yaw: number, color: number, kind: 'plastic' | 'wood' | 'salon' | 'folding' = 'plastic', y = .47) {
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (dx: number, h: number, dz: number): XYZ => [x + c * dx + s * dz, h, z - s * dx + c * dz]
    const dark = kind === 'wood' ? 0x76593b : metal
    if (kind === 'plastic') {
      this.shape('seat', at(0, y - .02, 0), [.48, .085, .43], color, yaw)
      this.shape('shell', at(0, y + .22, -.195), [.48, .47, .26], color, yaw)
    } else {
      const width = kind === 'salon' ? .63 : .47
      this.box(at(0, y - .044, 0), [width, .088, .47], color, yaw)
      this.box(at(0, y + .255, -.227), [width, kind === 'wood' ? .23 : .43, kind === 'salon' ? .1 : .06], color, yaw)
      if (kind === 'wood') for (const dx of [-.211, .211]) this.box(at(dx, y + .18, -.235), [.044, .53, .048], dark, yaw)
    }
    if (kind === 'salon') {
      this.shape('cylinder', at(0, .045, 0), [.58, .087, .58], 0x42494b)
      this.shape('cylinder', at(0, y / 2, 0), [.108, y - .08, .108], metal)
      for (const dx of [-.36, .36]) {
        this.span(at(dx, y, -.135), at(dx, y + .21, -.135), .035, metal, true)
        this.box(at(dx, y + .21, -.02), [.072, .048, .34], 0x323032, yaw)
      }
    } else {
      for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
        this.span(at(dx * .176, y - .067, dz * .143), at(dx * .219, .02, dz * .235), kind === 'wood' ? .038 : .022, dark, kind !== 'wood')
      }
    }
  }

  table(x: number, z: number, w: number, d: number, y = .77, top = ivory, legs = metal, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const at = (dx: number, dz: number, height: number) => [x + c * dx + s * dz, height, z - s * dx + c * dz] as const
    this.box(at(0, 0, y - .027), [w, .054, d], top, yaw)
    for (const dx of [-w * .37, w * .37]) for (const dz of [-d * .38, d * .38]) {
      this.box(at(dx, dz, (y - .055) / 2), [.057, y - .055, .057], legs, yaw)
    }
  }

  curvedBanquette(center: (z: number) => number, from: number, to: number) {
    const T = this.T, steps = 38
    // Closed, bevelled cross-sections along the back-to-back sofa's continuous curve.
    const bands = [
      { bottom: .025, top: .393, width: 1.36, bevel: .033, color: 0xaa7442 },
      { bottom: .373, top: .485, width: 1.479, bevel: .041, color: 0x815539 },
      { bottom: .479, top: .846, width: .396, bevel: .086, color: 0x895b3d },
    ]
    for (const { bottom, top, width, bevel, color } of bands) {
      const w = width / 2
      const contour = [[-w + bevel, bottom], [-w, bottom + bevel], [-w, top - bevel], [-w + bevel, top],
        [w - bevel, top], [w, top - bevel], [w, bottom + bevel], [w - bevel, bottom]]
      const vertices: number[] = [], indices: number[] = []
      for (let i = 0; i <= steps; i++) {
        const z = from + (to - from) * i / steps, x = center(z)
        const angle = Math.atan((center(z + .02) - center(z - .02)) / .04)
        const c = Math.cos(angle), s = Math.sin(angle)
        const end = Math.min(1, i / 3, (steps - i) / 3), cap = width > 1 ? .66 + .34 * Math.sin(end * Math.PI / 2) : .76 + end * .24
        for (const [off, y] of contour) vertices.push(x + c * off * cap, y, z - s * off * cap)
        if (i === steps) continue
        for (let k = 0; k < contour.length; k++) {
          const a = i * contour.length + k, b = i * contour.length + (k + 1) % contour.length
          indices.push(a, a + contour.length, b, b, a + contour.length, b + contour.length)
        }
      }
      const final = steps * contour.length
      for (let k = 1; k < contour.length - 1; k++) indices.push(0, k + 1, k, final, final + k, final + k + 1)
      const mesh = new T.Mesh(new T.BufferGeometry(), new T.MeshPhongMaterial({ color, specular: 0x352a20, shininess: 28, side: T.DoubleSide }))
      mesh.geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
      mesh.geometry.setIndex(indices); mesh.geometry.computeVertexNormals()
      mesh.matrixAutoUpdate = false
      this.root.add(mesh)
    }
    for (let i = 0; i < 5; i++) {
      const z = from + (to - from) * (i + .62) / 5.3, x = center(z)
      const a = Math.atan((center(z + .02) - center(z - .02)) / .04)
      this.box([x, .482, z], [1.338, .006, .011], 0x604334, a)
    }
  }

  cafeTable(x: number, z: number, diameter: number, y = .67, top = 0x96612e) {
    this.shape('cylinder', [x, y - .025, z], [diameter, .05, diameter], top)
    this.shape('cylinder', [x, y / 2, z], [.095, y - .06, .095], charcoal)
    this.shape('cylinder', [x, .045, z], [diameter * .62, .075, diameter * .62], charcoal)
  }

  boxWood(at: XYZ, size: XYZ, color: number, face = '#b8824d', yaw = 0) {
    this.box(at, size, color, yaw)
    const T = this.T, [x, y, z] = at, [w, h, d] = size
    const tex = this.builder.canvasTexture(512, 512, surfacePaint('plank', face), 1)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(h / 1.65, w / 2.8); tex.center.set(.5, .5); tex.rotation = Math.PI / 2
    const plane = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: tex }))
    const faceOffset = d / 2 + .002
    plane.position.set(x + Math.sin(yaw) * faceOffset, y, z + Math.cos(yaw) * faceOffset)
    plane.rotation.y = yaw
    plane.updateMatrix(); plane.matrixAutoUpdate = false; this.root.add(plane)
  }

  bottles(x: number, y: number, z: number, count: number, step: number, colors: readonly number[], scale = 1) {
    for (let i = 0; i < count; i++) {
      const dx = (i - (count - 1) / 2) * step, h = (.115 + .027 * (i % 4)) * scale, d = (.062 + (i % 2) * .027) * scale
      this.shape('cone', [x + dx, y + h / 2, z], [d, h, d], colors[i % colors.length])
      this.shape('cylinder', [x + dx, y + h + .011 * scale, z], [d * .54, .024 * scale, d * .54], i % 3 ? 0xece7da : charcoal)
      this.box([x + dx, y + h * .59, z + d * .452], [d * .64, h * .26, .008], i % 3 ? 0xeae8dd : 0xd7c393)
    }
  }

  pastryCase(x: number, z: number, w: number, y = 1.05, d = .61, yaw = 0) {
    const c = 0x606667, h = .75, yTop = y + h
    const sin = Math.sin(yaw), cos = Math.cos(yaw)
    const at = (u: number, height: number, v: number): XYZ => [x + u * cos + v * sin, height, z - u * sin + v * cos]
    this.box(at(0, y + .04, 0), [w, .08, d], c, yaw)
    this.box(at(0, yTop, 0), [w, .032, d], c, yaw)
    for (const dx of [-w / 2, w / 2]) for (const dz of [-d / 2, d / 2]) this.box(at(dx, y + h / 2, dz), [.033, h, .034], c, yaw)
    this.glass(at(0, y + h * .5, d / 2), [w, h, .015], yaw)
    for (const dy of [.13, .34, .55]) {
      this.box(at(0, y + dy, 0), [w - .04, .027, d - .055], 0x9f9c8d, yaw)
      this.glow(at(0, y + dy + .022, d / 2 - .045), [w - .05, .018, .018], 0xffe5aa, yaw)
      for (let i = 0; i < 6; i++) {
        const dx = (i - 2.5) * w / 7
        this.box(at(dx, y + dy + .03, 0), [w / 8, .022, d * .55], 0x4d4840, yaw)
        this.shape('pebble', at(dx, y + dy + .075, -.063), [w / 9, .08, .115], [0xd59835, 0xb16f32, 0xf1c661][i % 3], yaw)
        this.shape('pebble', at(dx, y + dy + .066, .077), [w / 9, .069, .1], [0xab4730, 0x8f4f2e, 0xddae50][i % 3], yaw)
      }
    }
  }

  espresso(x: number, z: number, y = 1.08) {
    this.box([x, y + .15, z], [.76, .3, .52], 0x303030)
    this.box([x, y + .255, z + .19], [.72, .13, .16], 0xb9bbba)
    this.box([x, y + .025, z + .28], [.73, .042, .25], 0x737a7c)
    for (const dx of [-.22, .06, .25]) {
      this.shape('cylinder', [x + dx, y + .187, z + .263], [.076, .055, .076], metal)
      this.box([x + dx, y + .176, z + .337], [.024, .023, .14], charcoal)
      this.shape('cone', [x + dx, y + .374, z], [.09, .119, .09], 0xe5daca)
    }
    this.box([x + .61, y + .118, z], [.21, .236, .24], 0x323337)
    this.shape('cylinder', [x + .61, y + .36, z], [.17, .24, .17], 0x705c4a)
    this.box([x + .61, y + .487, z], [.18, .026, .18], charcoal)
  }

  louver(wall: 'west' | 'east', x: number, d: number, bottom: number, top: number, bays: number, color = 0x969991) {
    const step = d / bays
    for (let i = 0; i < bays; i++) {
      const z = -d / 2 + step * (i + .5)
      this.box([x, bottom, z], [.17, .14, step], 0x888982)
      this.box([x, top, z], [.17, .14, step], 0xb0b1a8)
      for (let j = 0; j < 8; j++) {
        const y = bottom + (top - bottom) * ((j + .5) / 8)
        this.box([x, y, z], [.16, .101, step - .14], j % 2 ? color : 0xa2a59e)
        this.box([x + (wall === 'east' ? -.09 : .09), y + .039, z], [.035, .021, step - .14], 0xb0b1aa)
      }
      this.box([x, (top + bottom) / 2, z + step / 2], [.15, top - bottom, .13], 0x888b84)
    }
  }

  private canteenChairMaterial() {
    const T = this.T, map = this.builder.canvasTexture(128, 128, (ctx, w, h) => {
      const plastic = ctx.createLinearGradient(0, 0, 0, h)
      plastic.addColorStop(0, '#e9e9e9'); plastic.addColorStop(.11, '#ffffff')
      plastic.addColorStop(.48, '#dfdfdf'); plastic.addColorStop(.75, '#f7f7f7'); plastic.addColorStop(1, '#eeeeee')
      ctx.fillStyle = plastic; ctx.fillRect(0, 0, w, h)
      for (let i = 1; i <= 9; i++) {
        const u = w * i / 10
        ctx.lineWidth = 2.1; ctx.strokeStyle = '#77777750'
        ctx.beginPath(); ctx.moveTo(u, 19); ctx.quadraticCurveTo(u, 44, w * .5 + (u - w * .5) * .67, 70); ctx.stroke()
        ctx.lineWidth = 1.15; ctx.strokeStyle = '#ffffffa0'
        ctx.beginPath(); ctx.moveTo(u + 1.5, 20); ctx.quadraticCurveTo(u + 1.1, 43, w * .5 + (u - w * .5) * .67 + 1.5, 68); ctx.stroke()
      }
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath(); ctx.roundRect(w * .34, h * .058, w * .32, h * .055, h * .021); ctx.fill()
    }, 2)
    return new T.MeshLambertMaterial({ map, alphaTest: .5, side: T.DoubleSide })
  }

  /** `surface` replaces the default Lambert box finish, e.g. the campus PBR material outdoors. */
  finish(surface?: Three.Material) {
    const T = this.T, root = this.root, { instanceRoomBoxes, instanceBatch } = this.builder
    if (this.boxes.length) root.add(instanceRoomBoxes(this.boxes, surface))
    if (this.luminous.length) root.add(instanceRoomBoxes(this.luminous, true))
    for (const [opacity, panes] of this.panes) {
      root.add(instanceRoomBoxes(panes, new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false })))
    }
    const vertical = new T.Vector3(0, 1, 0), axis = new T.Vector3()
    const resources = new Map<Shape, readonly [Three.BufferGeometry, Three.MeshLambertMaterial]>()
    for (const batch of [this.pieces, ...this.shapeChunks]) for (const [kind, pieces] of batch) {
      let entry = resources.get(kind)
      if (!entry) {
        const twoSided = kind === 'shade' || kind === 'canteen-chair' || kind === 'canteen-leg'
        const material = kind === 'canteen-chair' ? this.canteenChairMaterial()
          : new T.MeshLambertMaterial({ side: twoSided ? T.DoubleSide : T.FrontSide })
        entry = [shapeGeometry(T, kind), material]
        resources.set(kind, entry)
      }
      root.add(instanceBatch(...entry, pieces, (pose, { at, size, color, turn, end }) => {
        pose.scale.set(...size)
        if (end) {
          axis.set(end[0] - at[0], end[1] - at[1], end[2] - at[2])
          pose.position.set((at[0] + end[0]) * .5, (at[1] + end[1]) * .5, (at[2] + end[2]) * .5)
          pose.scale.y = axis.length(); pose.quaternion.setFromUnitVectors(vertical, axis.multiplyScalar(1 / pose.scale.y))
        } else {
          pose.position.set(...at); pose.rotation.set(0, turn, 0)
        }
        return color
      }))
    }
  }
}

export type TableRow = { x: number; z: number; length: number; color: number; outsideColor?: number; transverse?: boolean }
export function dining(x: number, z: number, length: number, color: number): TableRow { return { x, z, length, color } }

function tableChairs(row: TableRow) {
  return seq(Math.floor(row.length / .69), -row.length / 2 + .36, .69)
}

export function diningColliders(rows: readonly TableRow[]): Collider[] {
  return rows.flatMap(({ x, z, length, transverse }) => {
    const part = (offset: number, width: number, height: number) => transverse
      ? centered(x, z - offset, length, width, height)
      : centered(x + offset, z, width, length, height)
    return [part(0, .9, .77), part(-.685, .46, .93), part(.685, .46, .93)]
  })
}

function diningChair(row: TableRow, side: number, along: number) {
  const point = (offset: number): Point => row.transverse
    ? [row.x + along, row.z - side * offset] : [row.x + side * offset, row.z + along]
  const [x, z] = point(.685)
  return { x, z, yaw: ((row.transverse ? 1 : 0) - side) * quarterTurn, stand: point(1.31) }
}

export function diningSeats(rows: readonly TableRow[], name = 'Ghế căn tin') {
  return rows.flatMap((row, t) => [-1, 1].flatMap(side => tableChairs(row).map((dz, i) => {
    const { x, z, yaw, stand } = diningChair(row, side, dz)
    return seat(`table-${t + 1}-${side < 0 ? 'a' : 'b'}-${i + 1}`, name, [x, .47, z], yaw, stand, 'sit', .69)
  })))
}

export type FoodStall = {
  x: number; width: number; name: string; tagline: string; titleColor: string; base: number
  items: readonly (readonly [string, string])[]
  feature?: boolean; shutter?: boolean; fg?: string
  fascia?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
}

function foodStall(m: Decor, z: number, stall: FoodStall, rear = false) {
  const { x, width, name, tagline, titleColor, base, items, feature, shutter, fg = '#fff4e2', fascia } = stall
  const forward = rear ? -1 : 1, yaw = rear ? halfTurn : 0
  const at = (u: number, y: number, v: number): XYZ => [x + u * forward, y, z + v * forward]
  const fasciaY = feature ? 3.64 : 3.16, fasciaH = feature ? 1.52 : .91
  m.box(at(0, .555, 0), [width, 1.11, 1.20], base)
  m.box(at(0, .122, .602), [width, .24, .03], 0x676463)
  m.box(at(0, 1.15, .07), [width + .10, .077, 1.35], 0xc1c4c1)
  m.box(at(0, 2.07, -.64), [width, 4.1, .11], 0xd4d5cc)
  m.box(at(0, fasciaY, .02), [width + .02, fasciaH, .48], 0x595653)
  if (fascia) m.sign(at(0, fasciaY, .266), width - .03, fasciaH - .035, fascia, yaw)
  else m.label(at(0, fasciaY, .266), width - .03, fasciaH - .035, name, tagline, titleColor, fg, yaw)
  for (const s of [-1, 1]) m.box(at(s * (width / 2 - .06), 1.99, -.02), [.112, 1.71, 1.03], 0x9a9c95)
  m.glow(at(0, fasciaY - fasciaH / 2 - .025, .05), [width - .18, .024, .085], 0xfff2d9)
  if (shutter) {
    for (let i = 0; i < 24; i++) m.box(at(0, 1.18 + i * .059, .46), [width - .20, .049, .053], i % 4 ? 0xd5d2c2 : 0xb7b6ad)
    m.box(at(0, 1.22, .495), [width - .25, .047, .05], metal)
    return
  }
  const window = width - 1.05, caseX = .28
  m.box(at(caseX, 1.73, .31), [window + .06, .055, .53], 0xb0b8b9)
  m.glass(at(caseX, 1.46, .568), [window, .51, .018], yaw, .18)
  m.glow(at(caseX, 1.69, .49), [window - .08, .018, .023], 0xf8edda)
  for (const dx of [caseX - window / 2, caseX, caseX + window / 2]) m.box(at(dx, 1.46, .55), [.043, .53, .047], metal)
  for (let j = 0; j < Math.floor(window / .43); j++) {
    const dx = caseX - window / 2 + .22 + j * .43
    m.box(at(dx, 1.208, .33), [.37, .046, .37], 0x929c9d)
    m.box(at(dx, 1.234, .34), [.31, .018, .321], 0x575b56)
    for (let k = 0; k < 3; k++) m.shape('wedge', at(dx - .08 + (k % 2) * .14, 1.252 + .014 * (j % 2), .245 + k * .085),
      [.155, .062, .113], [0xca8f45, 0x718545, 0xae613c, 0xcdaf69, 0xb65e38][(j + k % 2) % 5])
  }
  const till = .26 - width / 2
  for (let i = 0; i < 6; i++) m.box(at(till, 1.19 + i * .026, .44), [.38, .023, .42], i % 2 ? 0xb19b65 : 0xc0b18f)
  m.box(at(till, 1.30, -.19), [.29, .28, .30], charcoal)
  m.box(at(till, 1.445, -.031), [.29, .136, .036], 0x7f9b9c)
  m.box(at(0, 2.08, -.50), [width - .36, .043, .25], 0x8e9590)
  m.bottles(x, 2.11, z - forward * .473, Math.floor(width / .27), .225, [0xa74426, 0xd2c178, 0x698454, 0xc38c4e], 1)
  m.sign(at(-width * .28, 2.36, -.348), Math.min(1.85, width * .34), .73,
    (ctx, w, h) => menu(ctx, w, h, name, items, titleColor), yaw)
}

export function canteenEquipment(w: number, d: number, west: boolean) {
  const edge = w / 2 - 1, end = d / 2
  return [
    { kind: 'sink', x: west ? edge : -edge, z: end - 3.0, w: .67, d: 1.94, h: .89 },
    { kind: 'rack', x: west ? -edge : edge, z: end - 3.0, w: .61, d: 1.49, h: 1.64 },
    { kind: 'cooler', x: west ? -edge : edge, z: west ? -end + 2.9 : end * .23, w: .72, d: west ? .87 : 1.24, h: 1.97 },
    { kind: 'bin', x: west ? -edge : edge, z: end - 1.68, w: .47, d: .52, h: .93 },
    { kind: 'bin', x: west ? edge : -edge, z: -end + 3.0, w: .47, d: .52, h: .93 },
  ] as const
}

function renderCanteenEquipment(m: Decor, { equipment, west }: CanteenHall) {
  for (const { kind, x, z } of equipment) {
    const face = x < 0 ? 1 : -1, yaw = face * quarterTurn
    const at = (u: number, y: number, v = 0): XYZ => [x + face * v, y, z - face * u]
    if (kind === 'cooler') {
      const offset = west ? 0 : -.175
      m.box(at(0, .985), [west ? .84 : 1.24, 1.97, .7], west ? 0x354955 : 0xe3e5e0, yaw)
      m.box(at(offset, 1.015, .354), [.735, 1.46, .018], 0x49616a, yaw)
      m.label(at(offset, 1.857, .359), .77, .201, 'NƯỚC MÁT', '', west ? '#16486d' : '#43576a', '#f3f8f1', yaw)
      for (let i = 0; i < 5; i++) {
        const y = .41 + i * .285
        m.box(at(offset, y, .363), [.71, .028, .038], 0xbfc4c0, yaw)
        for (let j = 0; j < 7; j++) {
          const u = offset + (j - 3) * .091, h = .131 + .045 * ((i + j) % 3), color = [0xb23935, 0x639bb3, 0xd4a044, 0x589064, 0xde7f43][(i + j) % 5]
          m.shape('cone', at(u, y + h / 2 + .02, .376), [.071, h, .071], color)
          m.shape('cylinder', at(u, y + h + .024, .376), [.036, .026, .036], ivory)
        }
      }
      m.glass(at(offset, 1.016, .427), [.72, 1.45, .014], yaw, .17)
      if (west) m.box(at(-.313, 1.04, .45), [.034, .33, .041], metal, yaw)
      else {
        m.box(at(.396, 1.499, .378), [.242, .24, .041], 0xd2d7d7, yaw)
        m.glow(at(.396, 1.543, .403), [.143, .081, .012], 0x7499ad, yaw)
        m.box(at(.396, 1.417, .407), [.081, .034, .025], 0x343f3d, yaw)
        m.box(at(.378, .611, .387), [.27, .294, .033], 0x6c9b4b, yaw)
        m.box(at(.382, .372, .394), [.30, .12, .041], 0x383f40, yaw)
      }
    } else if (kind === 'sink') {
      for (const u of [-.83, .83]) for (const v of [-.26, .26]) m.box(at(u, .434, v), [.048, .865, .048], metal, yaw)
      m.box(at(0, .726), [1.9, .22, .61], 0xa8adad, yaw)
      m.box(at(0, .865), [1.94, .055, .67], 0xc2c7c6, yaw)
      m.box(at(0, 1.02, -.289), [1.94, .316, .07], 0xaeb6b5, yaw)
      for (const u of [-.48, .48]) {
        m.box(at(u, .895, .074), [.68, .015, .365], 0x545f5f, yaw)
        m.box(at(u, .907, .085), [.60, .012, .297], 0x788584, yaw)
        m.span(at(u, 1.01, -.251), at(u, 1.20, -.251), .039, metal, true)
        m.span(at(u, 1.20, -.251), at(u, 1.20, .025), .039, metal, true)
        m.span(at(u, 1.20, .025), at(u, 1.139, .025), .039, metal, true)
      }
      m.label(at(0, 1.64, -.22), 1.31, .32, 'RỬA TAY', '', '#426c60', '#f3fff4', yaw)
      m.box(at(.86, .985, -.20), [.083, .18, .098], 0x77a4a4, yaw)
    } else if (kind === 'rack') {
      for (const u of [-.69, .69]) for (const v of [-.26, .26]) m.box(at(u, .69, v), [.05, 1.38, .05], metal, yaw)
      for (const y of [.17, .53, .89, 1.34]) {
        m.box(at(0, y), [1.39, .044, .57], 0xaab0af, yaw)
        for (const u of [-.39, .32]) for (let i = 0; i < (y < 1.3 ? 4 : 1); i++) {
          m.box(at(u, y + .031 + i * .025, .041), [.42, .021, .35], i % 2 ? 0xb2aaa0 : 0x786f63, yaw)
        }
      }
      m.label(at(0, 1.54, .12), 1.43, .27, 'TRẢ KHAY', '', '#855b29', '#fff8df', yaw)
    } else {
      m.box(at(0, .394), [.47, .788, .47], 0x536b5c, yaw)
      m.box(at(0, .83), [.49, .17, .51], 0x2e4940, yaw)
      m.box(at(0, .80, .256), [.34, .067, .012], 0x222c29, yaw)
      m.label(at(0, .585, .243), .38, .199, 'RÁC', '', '#395349', '#eef2d9', yaw)
    }
  }
}

/** Furniture of an open canteen hall in hall-local coordinates; the outdoor shell supplies floor, roof and rails. */
export function renderCanteenHall(m: Decor, hall: CanteenHall) {
  const { size: [, d], west, roof, rows, columns, stalls, backStalls, holes, stools } = hall
  const orange = west ? 0xb15a0e : 0xe48224, top = west ? roof - .15 : roof - .42
  const open = (x: number, z: number) => !holes.some(({ footprint: [x1, z1, x2, z2] }) => x > x1 - .6 && x < x2 + .6 && z > z1 - .6 && z < z2 + .6)
  for (const [x, z] of columns) {
    m.box([x, top / 2, z], [.47, top, .49], orange)
    m.box([x, .145, z], [.49, .29, .51], 0x777b77)
    m.box([x, 1.19, z + .25], [.13, .23, .021], 0xdbd9cb)
    m.box([x, 1.24, z + .263], [.061, .051, .013], 0x927e6a)
  }
  for (const stall of stalls) foodStall(m, hall.counterZ ?? -d / 2 + 1.44, stall)
  for (const stall of backStalls) foodStall(m, d / 2 - 1.31, stall, true)
  // Quadrant batches: four chair draws per material still let distant quadrants cull.
  const sections = new Map<number, TableRow[]>()
  for (const row of rows) {
    const key = 2 * Number(row.x > 0) + Number(row.z > 0)
    const section = sections.get(key)
    if (section) section.push(row)
    else sections.set(key, [row])
  }
  m.canteenTabletops(rows)
  for (const section of sections.values()) m.withShapeChunk(() => {
    for (const row of section) {
      for (const dz of tableChairs(row)) for (const side of [-1, 1]) {
        const { x, z, yaw } = diningChair(row, side, dz)
        m.canteenChair(x, z, yaw, side > 0 && row.outsideColor !== undefined ? row.outsideColor : row.color)
      }
    }
  })
  for (const [x, z] of stools) {
    m.shape('cylinder', [x, .72, z], [.36, .055, .36], 0x6b4a30)
    m.span([x, .03, z], [x, .70, z], .05, metal, true)
    m.shape('cylinder', [x, .02, z], [.34, .035, .34], charcoal)
    m.box([x, .32, z], [.30, .022, .022], metal)
  }
  renderCanteenEquipment(m, hall)
  // The shell mounts the fans. Keep pendant lamps out of the open roof wells.
  const pendant = roof - 1.25
  for (const x of [-12.4, 0, 12.4]) for (let i = 0; i < 6; i++) {
    const z = -d / 2 + (i + .5) * d / 6, y = 4.62
    if (!open(x, z)) continue
    m.span([x, pendant, z], [x, y, z], .022, 0x626662, true)
    m.shape('cone', [x, y, z], [.26, .127, .26], 0x7d8888)
    m.glow([x, y - .067, z], [.15, .026, .15], 0xe7efff, Math.PI / 4)
  }
}

export function menu(ctx: CanvasRenderingContext2D, w: number, h: number, title: string, rows: readonly (readonly [string, string])[], bg: string, accent = '#ffdc8a') {
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.strokeRect(7, 7, w - 14, h - 14)
  ctx.fillStyle = accent; ctx.font = 'bold 36px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(title, w / 2, 48, w - 26)
  ctx.beginPath(); ctx.moveTo(28, 65); ctx.lineTo(w - 28, 65); ctx.stroke()
  for (let i = 0; i < rows.length; i++) {
    const y = 101 + i * 39
    ctx.font = '600 22px sans-serif'; ctx.fillStyle = '#fff4e3'; ctx.textAlign = 'left'; ctx.fillText(rows[i][0], 32, y, w - 130)
    ctx.fillStyle = accent; ctx.textAlign = 'right'; ctx.fillText(rows[i][1], w - 31, y, 101)
  }
  ctx.font = 'italic 15px sans-serif'; ctx.fillStyle = '#fff1cb'; ctx.textAlign = 'center'; ctx.fillText('MENU MINH HỌA · CAMPUS TOGETHER', w / 2, h - 15)
}
