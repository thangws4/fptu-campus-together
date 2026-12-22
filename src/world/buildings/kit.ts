import * as T from 'three'
import { buildingDoorStandOff, buildingDoors, groundHeight, local, type Building, type Point, type Ring } from '../campus-layout'
import { atmosphere } from '../day-night'
import { pbrMaterial, type ShaderExtension } from '../materials'

export const white = 0xf0efeb, concrete = 0xc4c2b7, metal = 0x9ca8a9, frame = 0x485555, recess = 0x4f5958
const unitBox = new T.BoxGeometry(1, 1, 1)
const leafMesh = new T.IcosahedronGeometry(1, 0)
const distantLeafMesh = new T.OctahedronGeometry(.92)
const drumMesh = new T.CylinderGeometry(1, 1, 1, 10)
const plane = new T.PlaneGeometry(1, 1)
const foliageMaterial = new T.MeshLambertMaterial({ color: white })
const walls = pbrMaterial('wall'), facadePanels = pbrMaterial('wall', { side: T.DoubleSide })
const shellMaterial = pbrMaterial('wall', { vertexColors: true })
const clearPane = plane.clone(), lensBox = unitBox.clone()
const clearGlass = new T.MeshPhongMaterial({ color: 0xacc9cb, side: T.DoubleSide, transparent: true, opacity: .27, depthWrite: false, shininess: 76, forceSinglePass: true })
const lensMaterial = new T.MeshLambertMaterial({ color: 0xffd5a0, emissive: 0xffd5a0 })
lensMaterial.onBeforeCompile = shader => {
  shader.uniforms.night = atmosphere.night
  shader.fragmentShader = `uniform float night;\n${shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance *= .02 + 2.0 * night;'
  )}`
}
const windowPlane = plane.clone()
const windows = new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide })
const reflectivePane = plane.clone()
const lightWindow: ShaderExtension['patch'] = shader => {
  shader.uniforms.night = atmosphere.night
  shader.vertexShader = `varying vec2 paneUV;
    varying float paneSeed;
    ${shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      paneUV = uv;
      ivec2 building = ivec2(round(modelMatrix[3].xz * 10.));
      uint address = uint(gl_InstanceID) ^ uint(building.x * 967 + building.y * 101);
      address = (address ^ (address >> 16u)) * 0x7feb352du;
      address = (address ^ (address >> 15u)) * 0x846ca68bu;
      paneSeed = float((address ^ (address >> 16u)) & 65535u) / 65536.;
    `)}`
  shader.fragmentShader = `uniform float night;
    varying vec2 paneUV;
    varying float paneSeed;
    ${shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float sheen = smoothstep(.70, .74, paneUV.y) * (1. - smoothstep(.86, .89, paneUV.y));
      diffuseColor.rgb *= 1. + sheen * .35 * (1. - night);
      float lit = step(.57, paneSeed) * (.65 + .72 * paneSeed);
      float gradient = .50 + .50 * smoothstep(.01, .95, paneUV.y);
      totalEmissiveRadiance += vec3(.9, .48, .16) * lit * gradient * night;
    `)}`
}
windows.onBeforeCompile = lightWindow
const reflectiveGlass = pbrMaterial('wall', {
  side: T.FrontSide, roughness: .23, metalness: .58, envMapIntensity: .85,
  shader: { key: 'academic-reflective-glass', patch: lightWindow },
})
const foliage = [0x304e2a, 0x3b572e, 0x526d36, 0x667d3e, 0x758b47]
const glazing = [0x567079, 0x607c84, 0x729198, 0x4c626a, 0x6a8184]

type Instance = { matrix: T.Matrix4; color: number }
type Bin = Map<T.BufferGeometry, Instance[]>

export function area(ring: Ring) {
  let sum = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) sum += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]
  return sum / 2
}

export function rect(x: number, z: number, w: number, d: number): Ring {
  return [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]
}

export function inset(ring: Ring, d: number): Ring {
  const sign = Math.sign(area(ring))
  const normal = ([x, z]: Point, [u, v]: Point): Point => {
    const length = Math.hypot(u - x, v - z)
    return [(z - v) * sign / length, (u - x) * sign / length]
  }
  return ring.map(([x, z], i): Point => {
    const p = ring[i], a = normal(ring.at(i - 1)!, p), b = normal(p, ring[(i + 1) % ring.length])
    const s = d / (1 + a[0] * b[0] + a[1] * b[1])
    return [x + (a[0] + b[0]) * s, z + (a[1] + b[1]) * s]
  })
}

export function clipX(ring: Ring, edge: number, side: number): Ring {
  const clipped: Point[] = []
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x, z] = ring[j], [u, v] = ring[i]
    const a = side * (x - edge) >= 0, b = side * (u - edge) >= 0
    if (a !== b && x !== edge && u !== edge) clipped.push([edge, z + (v - z) * (edge - x) / (u - x)])
    if (b) clipped.push(ring[i])
  }
  return clipped
}

export function facadeExtents(ring: Ring, x: number, side: number) {
  let edge = -Infinity, slope = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[j], [c, d] = ring[i]
    if ((a > x) === (c > x)) continue
    const rate = (d - b) / (c - a), z = b + (x - a) * rate
    if (z * side > edge) { edge = z * side; slope = rate }
  }
  return { edge: edge * side, angle: (side === 1 ? 0 : Math.PI) - Math.atan(slope) }
}

export class BuildingMesh {
  readonly plan: Ring
  readonly base: number
  private bins: Bin = new Map()
  private close: Bin = new Map()
  private solids: number[] = []
  private colors: number[] = []
  private detail = new T.Group()
  private transform = new T.Object3D()
  private color = new T.Color()
  private axis = new T.Vector3(0, 1, 0)
  private direction = new T.Vector3()
  private root = new T.Group()
  private seed: number

  constructor(readonly spec: Building) {
    const pts = spec.outline, [x, z] = pts[0], [a, b] = pts[pts.length - 1]
    this.plan = (x === a && z === b ? pts.slice(0, -1) : pts).map(q => local(...q, spec))
    this.base = groundHeight(...spec.at)
    this.root.name = spec.label
    this.root.position.set(spec.at[0], this.base, spec.at[1])
    this.root.rotation.y = spec.turn
    this.root.updateMatrix()
    this.root.matrixAutoUpdate = false
    this.seed = Math.round(spec.at[0] * 10) | 0
  }

  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }

  private add(geometry: T.BufferGeometry, color: number, near: boolean) {
    const bins = near ? this.close : this.bins
    let bin = bins.get(geometry)
    if (!bin) bins.set(geometry, bin = [])
    this.transform.updateMatrix()
    bin.push({ matrix: this.transform.matrix.clone(), color })
  }

  private place(geo: T.BufferGeometry, x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw: number, near: boolean, pitch = 0) {
    this.transform.position.set(x, y, z)
    this.transform.scale.set(w, h, d)
    this.transform.rotation.set(pitch, yaw, 0, 'YXZ')
    this.add(geo, color, near)
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0, near = false, pitch = 0) {
    this.place(unitBox, x, y, z, w, h, d, color, yaw, near, pitch)
  }

  panel(x: number, y: number, z: number, width: number, height: number, color: number, yaw: number, near = false) {
    this.place(plane, x, y, z, width, height, 1, color, yaw, near)
  }

  window(x: number, y: number, z: number, width: number, height: number, color: number, yaw: number, reflective = false) {
    this.place(reflective ? reflectivePane : windowPlane, x, y, z, width, height, 1, color, yaw, false)
  }

  glazing(x: number, y: number, z: number, width: number, height: number, yaw: number) {
    this.place(clearPane, x, y, z, width, height, 1, 0xffffff, yaw, false)
  }

  nightLens(x: number, y: number, z: number, width: number, height: number, depth: number) {
    this.place(lensBox, x, y, z, width, height, depth, 0xe8dec3, 0, true)
  }

  drum(x: number, y: number, z: number, radius: number, length: number, color: number, pitch = 0, near = true) {
    this.place(drumMesh, x, y, z, radius, length, radius, color, 0, near, pitch)
  }

  leaf(x: number, y: number, z: number, w: number, h: number, d: number, near = false, color = foliage[Math.floor(this.random() * foliage.length)]) {
    this.place(leafMesh, x, y, z, w, h, d, color, 6.28 * this.random(), near)
  }

  curtainLeaf(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
    this.place(distantLeafMesh, x, y, z, w, h, d, color, 6.28 * this.random(), false)
  }

  rod(a: readonly [number, number, number], b: readonly [number, number, number], width: number, color: number, near = true) {
    this.direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    this.transform.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
    this.transform.scale.set(width, this.direction.length(), width)
    this.transform.quaternion.setFromUnitVectors(this.axis, this.direction.normalize())
    this.add(unitBox, color, near)
  }

  surface(ring: Ring, y: number, height: number, color: number, holes: readonly Ring[] = []) {
    const points = holes.length ? [...ring, ...holes.flat()] : ring
    const map = (r: Ring) => r.map(([x, z]) => new T.Vector2(x, z))
    const triangles = T.ShapeUtils.triangulateShape(map(ring), holes.map(map))
    const c = this.color.setHex(color)
    const vertex = ([x, z]: Point, level: number) => {
      this.solids.push(x, level, z)
      this.colors.push(c.r, c.g, c.b)
    }
    const top = y + height
    for (const [a, b, d] of triangles) {
      const p = points[a], q = points[b], r = points[d]
      const ccw = (q[0] - p[0]) * (r[1] - p[1]) > (q[1] - p[1]) * (r[0] - p[0])
      vertex(p, top); vertex(ccw ? r : q, top); vertex(ccw ? q : r, top)
      if (height) { vertex(p, y); vertex(ccw ? q : r, y); vertex(ccw ? r : q, y) }
    }
    if (!height) return
    const sides = (loop: Ring, hole: boolean) => {
      const ccw = (area(loop) > 0) !== hole
      for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
        const a = loop[ccw ? j : i], b = loop[ccw ? i : j]
        vertex(a, y); vertex(a, top); vertex(b, top)
        vertex(a, y); vertex(b, top); vertex(b, y)
      }
    }
    sides(ring, false)
    for (const hole of holes) sides(hole, true)
  }

  face(x: number, z: number, yaw: number, length = 0) { return new Facade(this, x, z, yaw, length) }

  faces(ring = this.plan, inside = false) {
    const direction = Math.sign(area(ring)) * (inside ? -1 : 1)
    const corners = ring.filter(([x, z], i) => {
      const [a, b] = ring.at(i - 1)!, [c, d] = ring[(i + 1) % ring.length]
      return (x - a) * (c - x) + (z - b) * (d - z) <= 0 ||
        Math.abs((x - a) * (d - b) - (z - b) * (c - a)) > .3 * Math.hypot(c - a, d - b)
    })
    return corners.map(([x, z], i) => {
      const [xx, zz] = corners.at(i - 1)!, dx = x - xx, dz = z - zz
      return this.face((x + xx) / 2, (z + zz) / 2, Math.atan2(direction * dz, -direction * dx), Math.hypot(dx, dz))
    })
  }

  door(id = this.spec.id) {
    const { at, yaw } = buildingDoors.find(door => door.id === id && door.building === this.spec.id)!
    const [x, z] = local(at[0] - Math.sin(yaw) * buildingDoorStandOff, at[1] - Math.cos(yaw) * buildingDoorStandOff, this.spec)
    return this.face(x, z, yaw - this.spec.turn)
  }

  label(text: string, x: number, y: number, z: number, width: number, height: number, yaw: number, tint: string, weight: number) {
    const canvas = document.createElement('canvas')
    canvas.width = 512; canvas.height = 128
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = tint; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `${weight} 107px Arial, sans-serif`
    ctx.fillText(text, 256, 66, 498)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    const sign = new T.Mesh(plane, new T.MeshBasicMaterial({ map, alphaTest: .32, toneMapped: false }))
    sign.position.set(x, y, z); sign.rotation.y = yaw; sign.scale.set(width, height, 1)
    sign.updateMatrix(); sign.matrixAutoUpdate = false
    this.detail.add(sign)
  }

  finish(scene: T.Scene, detailRange: number) {
    const panels: T.InstancedMesh[] = [], leaves: T.InstancedMesh[] = []
    const bake = (target: T.Group, batches: Bin) => {
      for (const [geo, instances] of batches) {
        const material = geo === windowPlane ? windows : geo === reflectivePane ? reflectiveGlass : geo === plane ? facadePanels : geo === clearPane ? clearGlass :
          geo === lensBox ? lensMaterial : geo === leafMesh || geo === distantLeafMesh ? foliageMaterial : walls
        const mesh = new T.InstancedMesh(geo, material, instances.length)
        const alphaLeaves = geo === leafMesh && this.spec.style === 'alpha'
        mesh.castShadow = (geo === unitBox || alphaLeaves) && target === this.root
        mesh.receiveShadow = geo === unitBox || alphaLeaves
        instances.forEach(({ matrix, color }, i) => { mesh.setMatrixAt(i, matrix); mesh.setColorAt(i, this.color.setHex(color)) })
        mesh.computeBoundingSphere()
        mesh.matrixAutoUpdate = false
        target.add(mesh)
        if (geo === plane || geo === windowPlane || geo === reflectivePane || geo === clearPane) panels.push(mesh)
        else if (geo === leafMesh && target === this.root) leaves.push(mesh)
      }
    }
    bake(this.root, this.bins)
    bake(this.detail, this.close)
    if (this.solids.length) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(this.solids, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
      geo.computeVertexNormals()
      const shell = new T.Mesh(geo, shellMaterial)
      shell.castShadow = shell.receiveShadow = true; shell.matrixAutoUpdate = false
      this.root.add(shell)
    }
    this.detail.matrixAutoUpdate = false
    const detail = this.detail
    this.root.add(detail)
    scene.add(this.root)

    const { at: [x, z], size: [w, d], turn } = this.spec
    const cos = Math.cos(turn), sin = Math.sin(turn)
    return (camera: T.Vector3, aerial: boolean) => {
      // Vertical panels project to no area in the straight-down view.
      for (const panel of panels) panel.visible = !aerial
      const dx = camera.x - x, dz = camera.z - z
      const u = Math.max(0, Math.abs(dx * cos - dz * sin) - w * .5)
      const v = Math.max(0, Math.abs(dx * sin + dz * cos) - d * .5)
      const range = detailRange + (detail.visible ? 7 : 0)
      detail.visible = !aerial && u * u + v * v < range * range
      for (const mesh of leaves) mesh.geometry = detail.visible ? leafMesh : distantLeafMesh
    }
  }
}

export class Facade {
  readonly nx: number
  readonly nz: number
  constructor(readonly g: BuildingMesh, readonly x: number, readonly z: number, readonly yaw: number, readonly length: number) {
    this.nx = Math.sin(yaw); this.nz = Math.cos(yaw)
  }
  point(u: number, y: number, depth: number): [number, number, number] {
    return [this.x + u * this.nz + depth * this.nx, y, this.z - u * this.nx + depth * this.nz]
  }
  box(u: number, y: number, depth: number, w: number, h: number, d: number, color: number, near = false) {
    this.g.box(...this.point(u, y, depth), w, h, d, color, this.yaw, near)
  }
  panel(u: number, y: number, depth: number, w: number, h: number, color: number, near = false) {
    this.g.panel(...this.point(u, y, depth), w, h, color, this.yaw, near)
  }
  label(text: string, u: number, y: number, depth: number, w: number, h: number, color: string, weight = 650) {
    this.g.label(text, ...this.point(u, y, depth), w, h, this.yaw, color, weight)
  }
  rail(u: number, y: number, depth: number, w: number, h: number, color = metal) {
    this.box(u, y + h, depth, w, .058, .067, color)
    this.panel(u, y + .16, depth, w, .036, color, true)
    const bars = Math.max(2, Math.ceil(w / .22))
    for (let i = 0; i <= bars; i++) {
      const x = u + w * (i / bars - .5)
      if (i === 0 || i === bars || i % 8 === 0) this.box(x, y + h / 2, depth, .047, h, .05, color)
      else this.panel(x, y + h / 2, depth, .024, h, color, true)
    }
  }
  glass(u: number, y: number, depth: number, width: number, height: number, columns: number, tint: number, divider = frame, reflective = false) {
    this.panel(u, y, depth + .033, width + .085, height + .085, divider)
    this.g.window(...this.point(u, y, depth + .062), width, height, tint, this.yaw, reflective)
    for (let j = 1; j < columns; j++) this.panel(u + width * (j / columns - .5), y, depth + .102, .047, height, divider, true)
    this.panel(u, y + height * .22, depth + .099, width, .045, divider, true)
  }
  plant(u: number, y: number, depth: number, scale: number) {
    this.g.leaf(...this.point(u, y, depth), scale * .63, scale * .4, scale * .51)
    for (const s of [-1, 1]) this.g.leaf(...this.point(u + s * .35 * scale, y - .13 * scale, depth + .15 * scale), scale * .4, scale * .34, scale * .36, true)
  }
}

export function portal(f: Facade, width: number, height: number, color: number, recessDepth: number, label?: string) {
  const sill = .2, reveal = .6
  f.box(0, sill / 2, -.33, width + 1.3, sill, 1.65, concrete)
  f.box(0, height + sill, -.32, width + 1.32, .26, 1.94, white)
  f.box(0, height / 2 + sill, recessDepth - .08, width, height, .16, recess)
  for (const s of [-1, 1]) {
    f.box(s * (width / 2 + reveal / 2), height / 2 + sill, recessDepth / 2, reveal, height, -recessDepth + .25, color)
    f.glass(s * width * .29, height / 2 + sill, recessDepth + .06, width * .41, height * .93, 3, glazing[0])
    f.box(s * .32, height * .37 + sill, recessDepth + .16, .043, .27, .072, metal, true)
    f.box(s * (width * .37), height + sill - .14, recessDepth / 2, .26, .058, .23, 0xffe9bc, true)
  }
  if (label) {
    f.box(0, height + sill + .26, .66, width * .63, .45, .12, color)
    f.label(label, 0, height + sill + .26, .73, width * .6, .41, '#485456')
  }
}

export function glazingTone(index: number) { return glazing[index % glazing.length] }
