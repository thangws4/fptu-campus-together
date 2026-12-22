import * as T from 'three'
import type { Point } from '../world/campus-layout'
import type { BuiltRoom, FloorLevel, RoomLayout, RoomRect } from './types'
import { levelHeight } from './physics.ts'
import { skyDome, tintWindowView } from '../world/day-night'

export type RoomBox = {
  at: readonly [x: number, y: number, z: number]; size: readonly [w: number, h: number, d: number]
  color: number; turn?: number; emissive?: boolean
}
type Opening = { wall: 'north' | 'south' | 'east' | 'west'; from: number; to: number; bottom: number; top: number }
type RoomStyle = {
  floor?: number; walls?: number; ceiling?: number
  floorLevels?: { material?: T.Material }
  openings?: readonly Opening[]; lights?: readonly Point[]; boxes?: readonly RoomBox[]; exterior?: readonly RoomBox[]
}

export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

export function floorFixtureReflection(width: number, from: number, to: number, y: number, ceiling: number, lamps: readonly Point[], color: number) {
  const depth = to - from
  const atlas = canvasTexture(768, 512, ctx => {
    for (const [x, z] of lamps) {
      const px = (x / width + .5) * 768, py = (z - from) / depth * 512, radius = 6
      const glow = ctx.createRadialGradient(px, py, .8, px, py, radius)
      glow.addColorStop(0, '#ffffffcb')
      glow.addColorStop(.29, '#ffffff9b')
      glow.addColorStop(1, '#ffffff00')
      ctx.fillStyle = glow
      ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2)
    }
  })
  const material = new T.ShaderMaterial({
    uniforms: { atlas: { value: atlas }, ceiling: { value: ceiling }, width: { value: width }, depth: { value: depth },
      start: { value: from }, sheen: { value: new T.Color(color) } },
    transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `
      varying vec3 floorPoint;
      void main() {
        floorPoint = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D atlas;
      uniform float ceiling, width, depth, start;
      uniform vec3 sheen;
      varying vec3 floorPoint;
      void main() {
        vec3 view = cameraPosition - floorPoint;
        vec2 hit = floorPoint.xz - view.xz * (ceiling-floorPoint.y) / max(view.y, .01);
        vec2 p = vec2(hit.x / width + .5, 1.0 - (hit.y-start) / depth);
        vec2 edgeFade = smoothstep(vec2(0.0), vec2(.025), min(p, 1.0-p));
        float reflection = texture2D(atlas, p).a * edgeFade.x * edgeFade.y * .72;
        gl_FragColor = vec4(sheen, reflection);
        #include <colorspace_fragment>
      }
    `,
  })
  material.addEventListener('dispose', () => atlas.dispose())
  const mesh = new T.Mesh(new T.PlaneGeometry(width, depth), material)
  mesh.position.set(0, y, (from + to) / 2)
  mesh.rotation.x = -Math.PI / 2
  mesh.renderOrder = 1
  return mesh
}

export function exteriorSky(root: T.Group) {
  if (!root.getObjectByName('Campus sky')) root.add(skyDome())
}

export function windowBackdrop(map: T.Texture, color = 0xffffff) {
  return tintWindowView(new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, toneMapped: false }))
}

export { tintWindowView }

export function canvasTexture(w: number, h: number, paint: Painter, anisotropy = 4, colorSpace: T.ColorSpace = T.SRGBColorSpace) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h
  paint(canvas.getContext('2d')!, w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = colorSpace; map.anisotropy = anisotropy
  return map
}

export function instanceBatch<P, M extends T.Material>(
  geometry: T.BufferGeometry, material: M, parts: readonly P[],
  transform: (pose: T.Object3D, part: P) => number | void,
) {
  const mesh = new T.InstancedMesh(geometry, material, parts.length)
  const pose = new T.Object3D(), color = new T.Color()
  for (let i = 0; i < parts.length; i++) {
    const tint = transform(pose, parts[i])
    pose.updateMatrix(); mesh.setMatrixAt(i, pose.matrix)
    if (tint !== undefined) mesh.setColorAt(i, color.setHex(tint))
  }
  return mesh
}

export function instanceRoomBoxes(boxes: readonly RoomBox[], style: boolean | T.Material = false) {
  const material = typeof style === 'boolean' ? style ? new T.MeshBasicMaterial() : new T.MeshLambertMaterial() : style
  return instanceBatch(new T.BoxGeometry(), material, boxes, (pose, { at, size, turn, color }) => {
    pose.position.set(...at); pose.scale.set(...size); pose.rotation.y = turn ?? 0
    return color
  })
}

function buildFloorGeometry(levels: readonly FloorLevel[], bounds: RoomRect, bottom: number) {
  const vertices: number[] = [], uvs: number[] = []
  type Corner = readonly [number, number, number]
  const width = bounds[2] - bounds[0], depth = bounds[3] - bounds[1]
  function quad(a: Corner, b: Corner, c: Corner, d: Corner, face: 'top' | 'x' | 'z') {
    for (const point of [a, b, c, a, c, d]) {
      const [x, y, z] = point
      vertices.push(x, y, z)
      const u = (x - bounds[0]) / width, v = (z - bounds[1]) / depth
      uvs.push(face === 'z' ? v : u, face === 'top' ? v : y - bottom)
    }
  }
  function slab([x1, z1, x2, z2]: RoomRect, level?: FloorLevel) {
    const a = [x1, level ? levelHeight(level, x1, z1) : 0, z1] as const
    const b = [x2, level ? levelHeight(level, x2, z1) : 0, z1] as const
    const c = [x2, level ? levelHeight(level, x2, z2) : 0, z2] as const
    const d = [x1, level ? levelHeight(level, x1, z2) : 0, z2] as const
    quad(a, d, c, b, 'top')
    quad(a, b, [x2, bottom, z1], [x1, bottom, z1], 'x')
    quad(b, c, [x2, bottom, z2], [x2, bottom, z1], 'z')
    quad(c, d, [x1, bottom, z2], [x2, bottom, z2], 'x')
    quad(d, a, [x1, bottom, z1], [x1, bottom, z2], 'z')
  }
  for (const level of levels) slab(level.footprint, level)
  // The original y=0 slab fills only the space not replaced by explicitly authored flooring.
  const xs = [...new Set([bounds[0], bounds[2], ...levels.flatMap(({ footprint: r }) => [r[0], r[2]])])].sort((a, b) => a - b)
  const zs = [...new Set([bounds[1], bounds[3], ...levels.flatMap(({ footprint: r }) => [r[1], r[3]])])].sort((a, b) => a - b)
  for (let i = 1; i < xs.length; i++) for (let j = 1; j < zs.length; j++) {
    const x = (xs[i - 1] + xs[i]) / 2, z = (zs[j - 1] + zs[j]) / 2
    if (!levels.some(({ footprint: [x1, z1, x2, z2] }) => x > x1 && x < x2 && z > z1 && z < z2)) {
      slab([xs[i - 1], zs[j - 1], xs[i], zs[j]])
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  geometry.computeVertexNormals()
  return geometry
}

export function buildRoom(layout: RoomLayout, style: RoomStyle = {}, room = roomShell(layout)): BuiltRoom {
  const [w, d, h] = layout.size, thickness = .19
  const { root } = room
  const color = style.floor ?? 0xbdb3a1, levels = layout.floorLevels
  const boxes: RoomBox[] = [
    { at: [0, h + .08, 0], size: [w + thickness * 2, .16, d + thickness * 2], color: style.ceiling ?? 0xe8e2d5 },
  ]
  let floorBottom = 0
  if (style.floorLevels && levels?.length) {
    for (const level of levels) floorBottom = Math.min(floorBottom, level.height, level.rise?.to ?? level.height)
    const extX = w / 2 + thickness, extZ = d / 2 + thickness
    const geometry = buildFloorGeometry(levels, [-extX, -extZ, extX, extZ], floorBottom - .2)
    root.add(new T.Mesh(geometry, style.floorLevels.material ?? new T.MeshLambertMaterial({ color })))
  } else boxes.push({ at: [0, -.1, 0], size: [w + thickness * 2, .2, d + thickness * 2], color })
  for (const wall of ['north', 'south', 'west', 'east'] as const) {
    const horizontal = wall === 'north' || wall === 'south', length = horizontal ? w + thickness * 2 : d
    const offset = (horizontal ? d : w) / 2 + thickness / 2, edge = (wall === 'north' || wall === 'west' ? -1 : 1) * offset
    const openings = style.openings?.filter(hole => hole.wall === wall) ?? []
    const xs = [...new Set([-length / 2, length / 2, ...openings.flatMap(hole => [hole.from, hole.to])])].sort((a, b) => a - b)
    for (let i = 1; i < xs.length; i++) {
      const span = xs[i] - xs[i - 1], u = (xs[i] + xs[i - 1]) / 2
      const holes = openings.filter(hole => u > hole.from && u < hole.to).sort((a, b) => a.bottom - b.bottom)
      let y = floorBottom
      for (const { bottom, top } of [...holes, { bottom: h, top: h }]) {
        if (bottom > y) {
          const center = (y + bottom) / 2, height = bottom - y
          boxes.push({ at: horizontal ? [u, center, edge] : [edge, center, u],
            size: horizontal ? [span, height, thickness] : [thickness, height, span], color: style.walls ?? 0xe8dac0 })
        }
        y = Math.max(y, top)
      }
    }
  }
  const luminous: RoomBox[] = []
  for (const box of style.boxes ?? []) (box.emissive ? luminous : boxes).push(box)
  for (const [x, z] of style.lights ?? [[0, 0]]) {
    boxes.push({ at: [x, h - .053, z], size: [1.51, .105, .49], color: 0xa6a79d })
    luminous.push({ at: [x, h - .118, z], size: [1.4, .03, .385], color: 0xfff4da })
  }
  const fill = new T.HemisphereLight(0xfff1d8, 0xb8bcca, 2.1)
  const key = new T.DirectionalLight(0xfff7e9, 1.28); key.position.set(-3, h, -1.5)
  root.add(fill, key, instanceRoomBoxes(boxes))
  if (luminous.length) root.add(instanceRoomBoxes(luminous, true))
  if (style.exterior?.length) root.add(instanceRoomBoxes(style.exterior, tintWindowView(new T.MeshLambertMaterial())))
  return room
}

export function roomShell(layout: RoomLayout): BuiltRoom {
  const root = new T.Group(); root.name = layout.id
  return {
    ...layout, root,
    dispose() {
      root.removeFromParent()
      const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>(), textures = new Set<T.Texture>()
      root.traverse(object => {
        if (object instanceof T.InstancedMesh || object instanceof T.BatchedMesh) object.dispose()
        if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points) geometries.add(object.geometry)
        if (object instanceof T.Mesh || object instanceof T.Line || object instanceof T.Points || object instanceof T.Sprite) {
          for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material)
        }
      })
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) {
        for (const value of Object.values(material)) if (value instanceof T.Texture) textures.add(value)
        material.dispose()
      }
      for (const texture of textures) texture.dispose()
      root.clear()
    },
  }
}
