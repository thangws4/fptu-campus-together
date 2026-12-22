import * as T from 'three'
import { TrunkClearance } from '../avatar/trunk-clearance'
import { ModelScope, disposeInstances, instanceModel, type Placement } from '../assets/models'
import { bambooWalk, bounds, buildingDoors, buildingDoorStandOff, mappedBoundary, metaBridge, onMetaBridge, buildings, courts, cypressArrival, cypressHill, domCafe, footballDivider, frogGarden, fromTopview, groundHeight, hillTerrainPatches, inBox, inFootprint, inLake, inRing, lakes, landmarks, lineDistanceSq, local, lotusWaterY, parkingGate, pineBank, pineBankWaterY, pineHill, pineWaterline, shadedCourts, swanBank, swanFountains, swanPromenade, swanWaterY, workoutTireAt, world, type CampusPath, type Point, type Ring } from './campus-layout'
import { buildPaths, isPaved } from './paths'
import { buildStatues } from './statues'
import { buildWasteYard } from './waste-yard'
import { buildFrogGarden } from './frog-garden'
import { buildBuildings } from './buildings'
import { atmPlanter, ticketGatePalms } from './buildings/site-fixtures'
import { bakeColored, sceneryCell, sceneryCellKey, sceneryMaterial, type ColoredPart } from './scenery-batches'
import { pbrMaterial } from './materials'
import { atmosphere, campusLighting, skyGradient } from './day-night'
import { streetLighting } from './street-lighting'
import { buildVehicles } from './vehicles'
import { lotusBankFoliage, lotusGrove, lotusReflection, lotusScenery, lotusTerrain, plantLotusIsland, metaLamps, shadeMetaDeck, southPondPlantingEdge, southPondWater } from './lotus-lake'
import { pinePads, pineReflection, pineShore } from './pine-lake'
import { swanShore, swanWaterGeometry } from './swan-lake'
import { dormLaundry } from './dorm-laundry'
import { clearPlanting } from './landscape-planting'
import { buildLandscape, fitCrown } from './landscape'
import { ticketGatePlantingClear } from './landscape-layout'
import { buildCanteenHalls } from './canteen-hall-scene'
import { hillStones } from './hill-stones'
import { buildCampusPeriphery } from './campus-periphery'

const ivory = 0xf2eee0, dark = 0x384d45, orange = 0xf49844
const greener = [0x609751, 0x77ab55, 0x498348, 0x629748, 0x8dad54, 0x447657]
const boxGeo = new T.BoxGeometry(1, 1, 1)
const ballGeo = new T.IcosahedronGeometry(1, 1)
const distantBallGeo = new T.IcosahedronGeometry(1, 0)
const coneGeo = new T.ConeGeometry(1, 1, 7)
const poleGeo = new T.CylinderGeometry(1, 1, 1, 6)
const diskGeo = new T.CylinderGeometry(1, 1, 1, 12)
const standard = new T.MeshLambertMaterial({ color: 0xffffff })
const shadow = new T.MeshBasicMaterial({ color: 0x486449, opacity: .18, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
const shadowGeo = new T.CircleGeometry(1, 12).rotateX(-Math.PI / 2)
const TAU = Math.PI * 2

function trace(path: T.Path, ring: Ring) {
  path.moveTo(ring[0][0], -ring[0][1])
  for (let j = 1; j < ring.length; j++) path.lineTo(ring[j][0], -ring[j][1])
  path.closePath()
}
function flatShape(ring: Ring, holes: readonly Ring[]) {
  const shape = new T.Shape(); trace(shape, ring)
  for (const hole of holes) { const path = new T.Path(); trace(path, hole); shape.holes.push(path) }
  return shape
}

function clipX(ring: Ring, edge: number, sign: number) {
  const cut: Point[] = []
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j], b = ring[i]
    const was = sign * (a[0] - edge) >= 0, inside = sign * (b[0] - edge) >= 0
    if (was !== inside) cut.push([edge, a[1] + (b[1] - a[1]) * (edge - a[0]) / (b[0] - a[0])])
    if (inside) cut.push(b)
  }
  return cut
}

function batcher(scene: T.Object3D) {
  const bins = new Map<string, ColoredPart[]>()
  const obj = new T.Object3D()
  function add(geometry: T.BufferGeometry, x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0, roll = 0) {
    const kind = geometry === ballGeo ? 'ball' : geometry === shadowGeo ? 'shade' : 'solid'
    const id = `${kind}/${kind === 'shade' ? sceneryCellKey(x / 2, z / 2) : sceneryCellKey(x, z)}`
    let bin = bins.get(id)
    if (!bin) bins.set(id, bin = [])
    obj.position.set(x, y, z); obj.scale.set(w, h, d); obj.rotation.set(0, yaw, roll, 'YXZ')
    obj.updateMatrix(); bin.push({ geometry, matrix: obj.matrix.clone(), color })
  }
  return {
    box: (x: number, y: number, z: number, w: number, h: number, d: number, c: number, a = 0, r = 0) => add(boxGeo, x, y, z, w, h, d, c, a, r),
    ball: (x: number, y: number, z: number, w: number, h: number, d: number, c: number, a = 0) => add(ballGeo, x, y, z, w, h, d, c, a),
    cone: (x: number, y: number, z: number, w: number, h: number, d: number, c: number, a = 0, r = 0) => add(coneGeo, x, y, z, w, h, d, c, a, r),
    pole: (x: number, y: number, z: number, w: number, h: number, d: number, c: number, a = 0, r = 0) => add(poleGeo, x, y, z, w, h, d, c, a, r),
    disk: (x: number, y: number, z: number, w: number, h: number, d: number, c: number, a = 0) => add(diskGeo, x, y, z, w, h, d, c, a),
    shade: (x: number, y: number, z: number, w: number, d: number, a = 0) => add(shadowGeo, x, y, z, w, 1, d, 0xffffff, a),
    slab(ring: Ring, y: number, color: number, painted = false) {
      const geometry = new T.ShapeGeometry(flatShape(ring, [])).rotateX(-Math.PI / 2)
      geometry.computeBoundingBox()
      const center = geometry.boundingBox!.getCenter(obj.position)
      const id = painted ? 'court' : `solid/${sceneryCellKey(center.x, center.z)}`
      let bin = bins.get(id)
      if (!bin) bins.set(id, bin = [])
      bin.push({ geometry, matrix: new T.Matrix4().makeTranslation(0, y, 0), color })
    },
    finish() {
      const color = new T.Color()
      const crowns: T.InstancedMesh[] = [], contactShadows: T.InstancedMesh[] = []
      for (const [id, parts] of bins) {
        const { geometry } = parts[0]
        if (geometry !== ballGeo && geometry !== shadowGeo) {
          const court = id === 'court'
          const mesh = new T.Mesh(bakeColored(parts), court ? pbrMaterial('court', { vertexColors: true }) : sceneryMaterial)
          mesh.receiveShadow = court
          mesh.name = court ? 'Painted courts' : 'Static scenery'; mesh.matrixAutoUpdate = false; scene.add(mesh)
          continue
        }
        const mesh = new T.InstancedMesh(geometry, geometry === shadowGeo ? shadow : standard, parts.length)
        for (let j = 0; j < parts.length; j++) {
          mesh.setMatrixAt(j, parts[j].matrix)
          if (geometry !== shadowGeo) mesh.setColorAt(j, color.setHex(parts[j].color!))
        }
        mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; scene.add(mesh)
        if (geometry === ballGeo) crowns.push(mesh)
        else contactShadows.push(mesh)
      }
      bins.clear()
      return { crowns, contactShadows }
    },
  }
}

 type Batches = ReturnType<typeof batcher>
type Crown = { spread?: number; tint?: number; detail?: number; dynamicShadow?: boolean }
export type Plant = (x: number, z: number, size: number, type: string, pick: number, y?: number, shadow?: boolean, crown?: Crown) => void

type OutdoorPlacement = Placement & { vegetationDetail?: number; treeShadow?: boolean }
type VegetationSource = { placements: OutdoorPlacement[]; near: T.Group; far: T.Group }

function publishPrefix(attribute: T.BufferAttribute, count: number) {
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(0, count * attribute.itemSize)
  attribute.needsUpdate = true
}

type VegetationSector = { dispose(): void; update(x: number, z: number, aerial: boolean): void }

/** Merge neighboring far cells; near meshes keep their 80 m culling bounds. */
function vegetationSector(scene: T.Scene, sources: VegetationSource[]): VegetationSector {
  const parts: ColoredPart[] = [], transform = new T.Object3D()
  let indexCount = 0
  const groups = sources.map(({ placements, near, far }) => {
    const template: T.Mesh[] = []
    far.updateMatrixWorld(true)
    far.traverse(obj => { if (obj instanceof T.Mesh) template.push(obj) })
    const trees = placements.map(p => {
      const start = indexCount
      transform.position.set(p.x, p.y, p.z); transform.rotation.y = p.yaw
      const size = p.size ?? 1
      if (typeof size === 'number') transform.scale.setScalar(size)
      else transform.scale.set(...size)
      transform.updateMatrix()
      for (const { geometry, matrixWorld } of template) {
        const matrix = new T.Matrix4().multiplyMatrices(transform.matrix, matrixWorld)
        parts.push({ geometry, matrix, tint: p.tint })
        indexCount += geometry.index?.count ?? geometry.attributes.position.count
      }
      // Across the lake even the largest crowns are distant enough for the silhouette model.
      const detail = p.vegetationDetail ?? (inBox(p.x, p.z, pineBank, 13) ? 24 : 62)
      return { p, start, end: indexCount, near: false, detail, height: typeof size === 'number' ? size : size[1] }
    })
    const model = instanceModel(near, placements, sceneryMaterial)
    model.userData.walkSurface = false
    model.name = 'Near trees'; model.visible = false; model.matrixAutoUpdate = false; scene.add(model)
    const meshes = (model.children as T.InstancedMesh[]).map(mesh => {
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.instanceColor!.setUsage(T.DynamicDrawUsage)
      const { x, z } = placements[0]
      mesh.castShadow = placements.some(p => p.treeShadow) ||
        inBox(x, z, pineHill, 34) || inBox(x, z, cypressHill, 24) || lineDistanceSq(x, z, ...bambooWalk) < 20 ** 2
      mesh.matrixAutoUpdate = false
      return { mesh, source: mesh.instanceMatrix.array.slice() }
    })
    return { trees, model, meshes }
  })
  const geometry = bakeColored(parts), index = geometry.index!.setUsage(T.DynamicDrawUsage), allIndices = index.array.slice()
  const far = new T.Mesh(geometry, sceneryMaterial)
  far.userData.walkSurface = false
  far.name = 'Far trees'; far.matrixAutoUpdate = false; scene.add(far)

  return {
    dispose() {
      for (const { model } of groups) disposeInstances(model)
      far.removeFromParent(); geometry.dispose()
    },
    update(x: number, z: number, aerial: boolean) {
      let farChanged = false
      for (const { trees, model, meshes } of groups) {
        let changed = false
        for (const tree of trees) {
          // Include the crown and retain the current level across a short band.
          const threshold = tree.detail + tree.height * .5 + (tree.near ? 8 : 0)
          const near = !aerial && (x - tree.p.x) ** 2 + (z - tree.p.z) ** 2 < threshold ** 2
          if (near === tree.near) continue
          tree.near = near; changed = true
        }
        if (!changed) continue
        farChanged = true
        let count = 0
        for (let i = 0; i < trees.length; i++) {
          const tree = trees[i]
          if (!tree.near) continue
          for (const { mesh, source } of meshes) {
            const target = mesh.instanceMatrix.array, from = i * 16, to = count * 16
            for (let j = 0; j < 16; j++) target[to + j] = source[from + j]
            const color = mesh.instanceColor!.array, tint = tree.p.tint ?? 1
            color[count * 3] = color[count * 3 + 1] = color[count * 3 + 2] = tint
          }
          count++
        }
        model.visible = count > 0
        for (const { mesh } of meshes) {
          mesh.count = count
          if (!count) continue
          mesh.computeBoundingSphere()
          publishPrefix(mesh.instanceMatrix, count)
          publishPrefix(mesh.instanceColor!, count)
        }
      }
      if (!farChanged) return
      let count = 0
      for (const { trees } of groups) for (const { near, start, end } of trees) {
        if (near) continue
        for (let i = start; i < end; i++) index.array[count++] = allIndices[i]
      }
      far.visible = count > 0
      geometry.setDrawRange(0, count)
      if (count) publishPrefix(index, count)
    },
  }
}

function outdoorInstances(scene: T.Scene, models: ModelScope) {
  const courtFittings = { 'football-goal': true, 'basketball-hoop': true, 'football-divider': true }
  const sets = new Map<string, { fallback: T.Group; batches: Batches; tiles: Map<string, OutdoorPlacement[]>; far?: string }>()
  const vegetation: VegetationSector[] = []
  type Prop = { model: T.Group; bounds: T.Sphere; range: number }
  const props: Prop[] = []
  const oldCrowns = new Set<T.InstancedMesh>(), oldShadows = new Set<T.InstancedMesh>()
  let x = 0, z = 0, overhead = true, disposed = false

  function add(name: string, p: OutdoorPlacement, fallbackDraw: (b: Batches) => void, far?: string) {
    let set = sets.get(name)
    if (!set) {
      const fallback = new T.Group()
      if (far || Object.hasOwn(courtFittings, name)) fallback.userData.walkSurface = false
      fallback.matrixAutoUpdate = false; scene.add(fallback)
      sets.set(name, set = { fallback, batches: batcher(fallback), tiles: new Map(), far })
    }
    fallbackDraw(set.batches)
    const id = sceneryCellKey(p.x, p.z)
    let tile = set.tiles.get(id)
    if (!tile) set.tiles.set(id, tile = [])
    tile.push(p)
  }

  function updateProp({ model, bounds, range }: Prop) {
    const threshold = range + bounds.radius + (model.visible ? 10 : 0)
    model.visible = overhead ? range > 150 : (bounds.center.x - x) ** 2 + (bounds.center.z - z) ** 2 < threshold ** 2
  }

  function finish() {
    const plants = new Map<string, VegetationSource[]>()
    const hideFallbacks: (() => void)[] = []
    const bounds = new T.Box3()
    for (const [name, { fallback, batches, tiles, far }] of sets) {
      const { crowns, contactShadows } = batches.finish()
      for (const mesh of crowns) oldCrowns.add(mesh)
      for (const mesh of contactShadows) oldShadows.add(mesh)
      function hideFallback() {
        fallback.removeFromParent()
        for (const mesh of crowns) oldCrowns.delete(mesh)
        for (const mesh of contactShadows) oldShadows.delete(mesh)
        for (const node of fallback.children) {
          if (node instanceof T.InstancedMesh) node.dispose()
          else if (node instanceof T.Mesh) node.geometry.dispose()
        }
        fallback.clear()
      }
      models.use(far ? [name, far] : [name], ([nearTemplate, farTemplate]) => {
        if (farTemplate) {
          const near = fitCrown(name, nearTemplate), far = fitCrown(name, farTemplate)
          for (const placements of tiles.values()) {
            const id = sceneryCellKey(placements[0].x / 2, placements[0].z / 2)
            let sources = plants.get(id)
            if (!sources) plants.set(id, sources = [])
            sources.push({ placements, near: near.model, far: far.model })
          }
          hideFallbacks.push(hideFallback)
          return () => { plants.clear(); near.dispose(); far.dispose() }
        }
        const parts: T.Group[] = []
        const finishes: (() => void)[] = []
        for (const placements of tiles.values()) {
          const model = instanceModel(nearTemplate, placements)
          if (fallback.userData.walkSurface === false) model.userData.walkSurface = false
          if (name === 'meta-bridge') finishes.push(shadeMetaDeck(model))
          model.name = name; model.matrixAutoUpdate = false; scene.add(model); parts.push(model)
          const range = name === 'stone-bench' || name === 'penrose-planter' ? 118 :
            name.startsWith('street-lamp') ? 210 : name.startsWith('plaza-') ? 220 :
            Object.hasOwn(courtFittings, name) ? 120 :
            name === 'laundry-stack' || name === 'workout-tire' ? 58 : 0
          if (range) {
            const prop = { model, bounds: bounds.setFromObject(model).getBoundingSphere(new T.Sphere()), range }
            props.push(prop); updateProp(prop)
          }
        }
        hideFallback()
        return () => { for (const part of parts) disposeInstances(part); finishes.forEach(dispose => dispose()) }
      })
    }
    sets.clear()
    void models.ready().then(() => {
      if (disposed) return
      for (const sources of plants.values()) {
        const sector = vegetationSector(scene, sources)
        vegetation.push(sector); sector.update(x, z, overhead)
      }
      for (const hide of hideFallbacks) hide()
      plants.clear(); hideFallbacks.length = 0
    })
  }

  function setDetail(camera: T.Vector3, aerial: boolean) {
    if (overhead === aerial && (x - camera.x) ** 2 + (z - camera.z) ** 2 < 1) return
    x = camera.x; z = camera.z; overhead = aerial
    for (const cell of vegetation) cell.update(x, z, overhead)
    for (const prop of props) updateProp(prop)
    for (const obj of oldCrowns) obj.geometry = aerial || obj.boundingSphere!.center.distanceToSquared(camera) > 181 ** 2 ? distantBallGeo : ballGeo
    for (const obj of oldShadows) obj.visible = !aerial && obj.boundingSphere!.center.distanceToSquared(camera) < 192 ** 2
  }

  return { add, finish, setDetail, dispose() {
    disposed = true
    for (const cell of vegetation) cell.dispose()
    vegetation.length = 0; props.length = 0
  } }
}

// The lawn between Delta and Epsilon, traced along both paths
// and the service lane in the 4608 px mosaic (coordinates on the 1024 grid).
const courtyardLawn = ([[690, 442], [765, 448], [769, 451], [780, 504],
  [688, 458], [691, 450]] as const).map(fromTopview)

function terrain(scene: T.Scene) {
  const width = 180, depth = 135, step = 10, chunk = sceneryCell * 3 / step
  const lawnMaterial = pbrMaterial('grass', { vertexColors: true })
  const color = new T.Color(), start = new T.Color(0xa6c67c), end = new T.Color(0x81ae6a)
  // Replace a grid-aligned patch with a grass surface containing the Sen basin.
  const [left, right, top, bottom] = [100, 290, -125, 35]
  const lakeTile: Ring = [[left, top], [right, top], [right, bottom], [left, bottom]]
  const turf = new T.Color(0x94b975), island = new T.Color(0x889e57)
  for (const [ring, holes, tint] of [
    [lakeTile, [lotusTerrain.outline], turf],
    ...lotusTerrain.islands.map(ring => [ring, [], island] as const),
  ] as const) {
    const geometry = new T.ShapeGeometry(flatShape(ring, holes)).rotateX(-Math.PI / 2).translate(0, -.026, 0)
    const colors = new Float32Array(geometry.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    const mesh = new T.Mesh(geometry, lawnMaterial)
    mesh.name = 'Hồ Sen terrain'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; scene.add(mesh)
  }
  const stone = new T.Color(0x969482), dryGrass = new T.Color(0x807747)
  const cypressSlope = new T.Color(0x56553c)
  const promenadeGrass = new T.Color(0x586344)
  const promenadeSegments = swanPromenade.slice(1).map((b, i) => [swanPromenade[i], b] as const)
  // Replace complete 10 m terrain cells with a finer grid for the diagonal
  // edges. Keep the same grass PBR, elevation and normals on both sides.
  const bed = [-10, 60, -135, -75] as const
  const patches = [[left, right, top, bottom], ...hillTerrainPatches, bed]
  const [xmin, xmax, zmin, zmax] = bed
  const lawn = new T.PlaneGeometry(xmax - xmin, zmax - zmin, xmax - xmin, zmax - zmin)
    .rotateX(-Math.PI / 2).translate((xmin + xmax) / 2, 0, (zmin + zmax) / 2)
  const vertices = lawn.attributes.position, greens = new Float32Array(vertices.count * 3)
  const deep = new T.Color(0x104312), fresh = new T.Color(0x388117)
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i), z = vertices.getZ(i)
    vertices.setY(i, groundHeight(x, z) - .026)
    const variation = .5 + .23 * Math.sin(.48 * x - .24 * z) + .17 * Math.cos(.69 * z + .27 * x) + .1 * Math.cos(2.73 * x + 1.21 * z)
    if (inRing(x, z, courtyardLawn)) color.copy(deep).lerp(fresh, variation)
    else color.copy(start).lerp(end, variation)
    color.toArray(greens, 3 * i)
  }
  lawn.setAttribute('color', new T.BufferAttribute(greens, 3)); lawn.computeVertexNormals()
  const garden = new T.Mesh(lawn, lawnMaterial)
  garden.name = 'Delta–Epsilon terrain'; garden.receiveShadow = true; garden.matrixAutoUpdate = false; scene.add(garden)
  // Needle litter and canopy shade under the pines (pano13): full to the lake shore 14 m out, feathered to 26 m.
  const pineShade = new T.Color(0x689252), pineFloor = new T.Color(0x424929)
  const [pineWidth, pineDepth] = pineHill.size
  for (const [index, [x0, x1, z0, z1]] of hillTerrainPatches.entries()) {
    const pine = index === 0
    for (let z = z0; z < z1; z += 20) for (let x = x0; x < x1; x += 20) {
      const w = Math.min(20, x1 - x), d = Math.min(20, z1 - z)
      const ground = new T.PlaneGeometry(w, d, w, d).rotateX(-Math.PI / 2).translate(x + w / 2, 0, z + d / 2)
      const p = ground.attributes.position, cols = new Float32Array(p.count * 3)
      for (let i = 0; i < p.count; i++) {
        const gx = p.getX(i), gz = p.getZ(i), height = groundHeight(gx, gz)
        p.setY(i, height - .026)
        const grain = .5 + .14 * Math.sin(gx * .82 + gz * .64) + .13 * Math.sin(gz * 2.24 - gx * 1.47)
          + .12 * Math.sin(gx * .16 - gz * .09)
        color.copy(start).lerp(end, grain)
        if (!pine && height > 0) {
          const dry = .96 * T.MathUtils.smoothstep(height, .01, .66)
          const shoulder = T.MathUtils.smoothstep(height, .18, .68) * (1 - T.MathUtils.smoothstep(height, 1.46, 2.27))
          color.lerp(dryGrass, dry).lerp(cypressSlope, shoulder * (.59 + .25 * grain))
        }
        const edge = Math.min(gx - x0, x1 - gx, gz - z0, z1 - gz)
        const zone = T.MathUtils.smoothstep(edge, 0, 10)
        color.lerp(pineShade, zone * (pine ? .15 + grain * .39 : .08 + grain * .21))
        if (pine) {
          const [u, v] = local(gx, gz, pineHill)
          const outside = Math.hypot(Math.max(0, Math.abs(u) - pineWidth / 2), Math.max(0, Math.abs(v) - pineDepth / 2))
          color.lerp(pineFloor, (1 - T.MathUtils.smoothstep(outside, 14, 26)) * zone * (.78 + .22 * grain))
        } else if (height > 0) {
          // Feather the shaded grass between the promenade's inset stepping stones.
          const distanceSq = Math.min(...promenadeSegments.map(([a, b]) => lineDistanceSq(gx, gz, a, b)))
          color.lerp(promenadeGrass, .94 * (1 - T.MathUtils.smoothstep(distanceSq, .56 ** 2, 1.42 ** 2)))
        }
        if (height < 0) color.lerp(stone, Math.min(1, -height * 4)).multiplyScalar(.87 + .22 * grain)
        color.toArray(cols, i * 3)
      }
      ground.setAttribute('color', new T.BufferAttribute(cols, 3)); ground.computeVertexNormals()
      const mesh = new T.Mesh(ground, lawnMaterial)
      mesh.name = 'Hill terrain'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; scene.add(mesh)
    }
  }
  for (let row = 0; row < depth; row += chunk) for (let col = 0; col < width; col += chunk) {
    const w = Math.min(chunk, width - col), d = Math.min(chunk, depth - row)
    const plane = new T.PlaneGeometry(w * step, d * step, w, d).rotateX(-Math.PI / 2)
    const ground = plane.toNonIndexed().translate((col + (w - width) / 2) * step, 0, (row + (d - depth) / 2) * step)
    plane.dispose()
    const p = ground.attributes.position, cols = new Float32Array(p.count * 3)
    const gx = (col - width / 2) * step, gz = (row - depth / 2) * step
    const intersecting = patches.filter(([x0, x1, z0, z1]) => gx < x1 && gx + w * step > x0 && gz < z1 && gz + d * step > z0)
    const remaining = intersecting.length ? [] as number[] : undefined
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3
      if (remaining) {
        if (intersecting.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) continue
        remaining.push(i, i + 1, i + 2)
      }
      const face = ((row + Math.floor(i / (w * 6))) * width + col + Math.floor(i / 6) % w) * 6 + i % 6
      const value = .42 + .12 * Math.sin(x * .042 + z * .022) + .10 * Math.sin(z * .07 - x * .029) + .09 * Math.sin(face * 1.9)
      color.copy(start).lerp(end, value)
      for (let j = i; j < i + 3; j++) {
        const xj = p.getX(j), zj = p.getZ(j)
        p.setY(j, -.026 + groundHeight(xj, zj)); color.toArray(cols, j * 3)
      }
    }
    if (remaining) ground.setIndex(remaining)
    ground.setAttribute('color', new T.BufferAttribute(cols, 3)); ground.computeVertexNormals()
    const mesh = new T.Mesh(ground, lawnMaterial)
    mesh.name = 'Terrain'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; scene.add(mesh)
  }
}

function treeFallback(b: Batches, x: number, z: number, size: number, type: string, pick: number, y: number) {
  const a = pick * 1.91, c = greener[pick % greener.length]
  if (type === 'shrub') {
    b.ball(x, y + size * .38, z, size, size * .66, size, c, pick)
  } else if (type === 'cypress') {
    b.pole(x, y + size * .26, z, size * .036, size * .52, size * .036, 0x766c4a)
    b.ball(x, y + size * .52, z, size * .19, size * .44, size * .18, c, a)
    b.cone(x, y + size * .86, z, size * .135, size * .5, size * .12, greener[(pick + 2) % greener.length], a)
  } else if (type === 'pine') {
    // Clear bole to 0.6 of the height under a short crown, as tree-pine-near.
    b.pole(x, y + size * .45, z, size * .03, size * .9, size * .03, 0x806f44)
    for (let j = 0; j < 3; j++) {
      const w = size * (.24 - j * .06)
      b.cone(x, y + size * (.69 + j * .1), z, w, size * .22, w, j === 0 ? 0x427b51 : c, a)
    }
  } else if (type === 'bamboo') {
    for (let j = 0; j < 3; j++) {
      const s = x + Math.sin(a + j * 4) * .55, t = z + Math.cos(a + j * 4) * .55
      b.pole(s, y + size * .49, t, .083, size, .083, 0x819b4c, a, (j - 1) * .05)
      for (let k = 1; k <= 3; k++) b.pole(s, y + k * size * .24, t, .091, .055, .091, 0x4f7c4c)
      b.ball(s + (j - 1) * .58, y + size * (.64 + j * .1), t, 1.25, .42, .65, c, a + j)
    }
  } else if (type === 'palm') {
    b.pole(x, y + size * .48, z, .12 + size * .014, size * .96, .12 + size * .014, 0x9b8966, a, .05)
    for (let j = 0; j < 7; j++) {
      const r = a + j * TAU / 7, dx = Math.sin(r), dz = Math.cos(r)
      b.ball(x + dx * size * .17, y + size * (.96 - (j % 2) * .065), z + dz * size * .17, size * .102, size * .043, size * .235, greener[(pick + j) % greener.length], r)
      b.ball(x + dx * size * .32, y + size * .83, z + dz * size * .32, size * .073, size * .045, size * .14, c, r)
    }
  } else {
    b.pole(x, y + size * .29, z, size * .048, size * .57, size * .048, 0x80684b)
    b.ball(x, y + size * .78, z, size * .37, size * .37, size * .37, c, a)
    b.ball(x + size * .21, y + size * .68, z - size * .10, size * .23, size * .25, size * .26, greener[(pick + 1) % greener.length], a)
    b.ball(x - size * .21, y + size * .73, z + size * .15, size * .22, size * .24, size * .23, c, a + 1)
  }
}

function garden(b: Batches, plant: Plant, random: () => number, entrancePaths: CampusPath[], stones: ReturnType<typeof hillStones>) {
  const entries = entrancePaths.flatMap(({ points, width }) => points.slice(1).map((p, i) => ({ a: points[i], p, r: width / 2 + 1.8 })))
  const besidePaving = (x: number, z: number) => isPaved(x, z, 1.8) || entries.some(s => lineDistanceSq(x, z, s.a, s.p) < s.r ** 2)
  // The surveyed yards have their own planting. Keep the random stream
  // for the rest of the campus on the original map extent.
  const near = landmarks.filter(p => p.id !== 'waste-yard').map(p => p.at), sportZones = [...courts, ...shadedCourts]
  for (let i = 0; i < 1900; i++) {
    const x = bounds.west + random() * (bounds.east - bounds.west), z = bounds.north + random() * (bounds.south - bounds.north)
    if (!inRing(x, z, mappedBoundary) || onMetaBridge(x, z, 8) || buildings.some(f => inFootprint(x, z, f, 5)) || sportZones.some(f => inBox(x, z, f, 4)) || lakes.some(l => inLake(x, z, l, 2))) continue
    if (near.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 49) || besidePaving(x, z)) continue
    if (inBox(x, z, pineHill, 9) || inBox(x, z, cypressHill, 4) || lineDistanceSq(x, z, ...bambooWalk) < 64) continue
    const shrub = random() < .21, variation = random()
    const size = shrub ? .6 + variation * .85 : 3.1 + variation * 5.1
    if (!ticketGatePlantingClear(x, z, size * .48)) continue
    if (shrub) {
      const y = groundHeight(x, z)
      plant(x, z, size, 'shrub', i, y)
      if (i % 7 === 0) for (let j = 0; j < 4; j++) b.ball(x + Math.sin(j * 2.5) * size * .5, y + size * .86, z + Math.cos(j * 2.5) * size * .5, .15, .1, .15, j % 2 ? 0xffb45d : 0xf3d087)
    } else plant(x, z, size, i % 9 === 0 ? 'pine' : 'canopy', i)
  }
  hillPlanting(plant, besidePaving, stones)
  for (const f of lakes) {
    if (f.id !== 'south-pond') continue
    for (let i = 0; i < 52; i++) {
      const angle = i / 52 * TAU, r = 1.12 + random() * .13
      const [x, z] = world(Math.cos(angle) * f.size[0] / 2 * r, Math.sin(angle) * f.size[1] / 2 * r, f)
      if (onMetaBridge(x, z, 4) || buildings.some(box => inBox(x, z, box, 4)) || besidePaving(x, z)) continue
      const size = 3.5 + random() * 4
      if (!inRing(x, z, southPondPlantingEdge) && !inLake(x, z, f, .5)) plant(x, z, size, 'canopy', i)
    }
  }
  for (const [i, [x, z, size]] of lotusGrove.entries()) {
    if (inLake(x, z, lakes[0], 1.6) || buildings.some(f => inFootprint(x, z, f, 1.4)) || isPaved(x, z, .45)) continue
    const spread = 1.32 + i % 4 * .12
    if (ticketGatePlantingClear(x, z, size * spread * .48)) {
      plant(x, z, size, 'canopy', i + 19, undefined, true, { spread, tint: .61 + i % 3 * .05 })
    }
  }
  const alpha = buildings[0]
  for (const x of [-56, -43, -29, 15, 28, 42, 55]) {
    const p = world(x, 26, alpha); plant(p[0], p[1], 5.2 + random() * 2.1, 'palm', Math.round(x) + 60)
  }
}

function hillPlanting(plant: Plant, besidePaving: (x: number, z: number) => boolean, stones: ReturnType<typeof hillStones>) {
  let state = 4177
  const jitter = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296 }
  const clear = (x: number, z: number) =>
    !buildings.some(f => inFootprint(x, z, f, 1.3)) && !lakes.some(l => inLake(x, z, l, .65))
  for (let row = 0; row < 8; row++) for (let col = 0; col < 13; col++) {
    const [x, z] = world((col - 6) * 4.35 + (jitter() - .5) * 3, (row - 3) * 4.5 + (jitter() - .5) * 2.7, pineHill)
    if (!inBox(x, z, pineHill, 7) || besidePaving(x, z) || !clear(x, z)) continue
    plant(x, z, 8.6 + 5.3 * jitter(), 'pine', row * 13 + col, groundHeight(x, z) - .025, true, { spread: 1.22 })
  }
  // The waterfront foreground has a loose row of trunks between the paving and the chain.
  for (const [i, p] of ([[315, 422], [325, 425], [344, 425], [352, 423], [363, 419], [369.5, 419.5], [382, 423], [391, 429], [400, 439]] as const).entries()) {
    const [x, z] = fromTopview(p)
    if (clear(x, z) && !isPaved(x, z, .55)) plant(x, z, 9.4 + 3.8 * jitter(), 'pine', 120 + i, undefined, true, { spread: 1.32 })
  }

  const foot = cypressArrival, crest = cypressHill.at
  const vx = crest[0] - foot[0], vz = crest[1] - foot[1], yaw = Math.atan2(vx, vz)
  const ascent = { at: foot, size: [0, 0] as Point, turn: yaw }
  const count = Math.ceil(Math.hypot(vx, vz) / 1.2)
  for (let i = 1; i < count; i++) {
    for (const side of [-1, 1]) {
      const at = world(side * .52 + .21 * Math.sin(i * .56), i * 1.2 + side * .13, ascent)
      if (Math.hypot(at[0] - crest[0], at[1] - crest[1]) > 1.14) {
        stones.add({ ...ascent, at, turn: yaw + (jitter() - .5) * .19 }, .93 + .13 * jitter(), .72 + .18 * jitter(), i * 3 + side + 1)
      }
    }
  }
  const statue = landmarks.find(l => l.id === 'self')!
  const steps = { at: statue.at, size: [0, 0] as Point, turn: statue.yaw ?? 0 }
  for (let j = 0; j < 10; j++) for (const u of [-1, 0, 1]) {
    const at = world(u * 1.04, 1.55 + j * .66, steps)
    stones.add({ ...steps, at, turn: steps.turn + .055 * Math.sin(j * 1.3 + u) }, u ? .81 : .98, .45, j * 3 + u + 1)
  }
  for (let i = 1; i < swanPromenade.length; i++) {
    const a = swanPromenade[i - 1], c = swanPromenade[i], dx = c[0] - a[0], dz = c[1] - a[1]
    const length = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz), count = Math.round(length / 1.06)
    const edge = { at: a, size: [0, 0] as Point, turn: yaw }
    // Pairs of broad slabs alternate with three narrower stones on the
    // lake walk (14F/B/D). Keep the planting rhythm independent of the infill.
    for (let j = 0; j < count; j++) {
      const span = (j + .5) * length / count
      for (const side of [-.44, .44]) {
        const [x, z] = world(side, span, edge)
        if (clear(x, z)) stones.add({ ...edge, at: [x, z] }, .60 + jitter() * .13, .30 + .065 * jitter(), i * 7 + j * 2 + Number(side > 0))
      }
      for (const side of [-.67, 0, .67]) {
        const at = world(side, j * length / count, edge)
        if (clear(...at)) stones.add({ ...edge, at }, side ? .36 : .68, .33, i * 17 + j * 3 + Math.sign(side))
      }
      if (j % 3 !== 1) {
        const [x, z] = world(-3.72, span, edge)
        if (clear(x, z) && !isPaved(x, z, .4) && lineDistanceSq(x, z, foot, crest) > 3.4) {
          plant(x, z, 2.7 + jitter() * .95, 'cypress', i * 7 + j, undefined, true, { tint: .50 })
        }
      }
    }
  }
  for (let row = 0; row < 9; row++) for (let col = 0; col < 11; col++) {
    const [x, z] = world((col - 5) * 4.45 + jitter() * .45, (row - 4) * 3.35 + jitter() * .55, cypressHill)
    if (!clear(x, z) || isPaved(x, z, .9) || lineDistanceSq(x, z, foot, crest) < 2.6 ||
        lineDistanceSq(x, z, [-2.36, -1.05], statue.at) < 1.32 ** 2 ||
        swanPromenade.some((p, i) => i > 0 && lineDistanceSq(x, z, swanPromenade[i - 1], p) < 1.95 ** 2) ||
        (x - crest[0]) ** 2 + (z - crest[1]) ** 2 < 15) continue
    const y = groundHeight(x, z)
    const crestShade = 1 - .40 * T.MathUtils.smoothstep(y, 1.8, 2.34)
    plant(x, z, 2.35 + 1.5 * jitter(), 'cypress', row * 11 + col, y, true, { tint: crestShade * (.44 + col % 4 * .047) })
  }
}


function water(scene: T.Scene, b: Batches, plant: Plant, random: () => number, time: T.IUniform<number>) {
  const reflectionMap = lotusReflection(), pineMap = pineReflection(), surfaces: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = []
  const disposeSwan = swanShore(scene, b, plant, time, atmosphere.night)
  const disposeBankFoliage = lotusBankFoliage(scene)
  for (const f of lakes) {
    const lotus = f.id === 'sen', pine = f === pineBank, swan = f === swanBank, pond = f.id === 'south-pond'
    if (pine) pineShore(b, plant)
    if (pond) {
      const a = fromTopview([108, 635]), c = fromTopview([142, 626])
      const dx = c[0] - a[0], dz = c[1] - a[1]
      b.box((a[0] + c[0]) / 2, .057, (a[1] + c[1]) / 2, Math.hypot(dx, dz), .029, .33, 0x6d7652, -Math.atan2(dz, dx))
    }
    const surface = new T.ShaderMaterial({
      defines: lotus ? { LOTUS: 1 } : pine ? { PINE_BANK: 1 } : swan ? { SWAN_BANK: 1 } : { POND: 1 },
      transparent: swan, depthWrite: !swan,
      uniforms: {
        tint: { value: new T.Color(pond ? 0xd7e2b7 : lotus ? 0x6e7f64 : f.tint) },
        reflectionMap: { value: pine ? pineMap : reflectionMap },
        ...(pine && { bank: { value: new T.Vector4(...f.at, Math.cos(f.turn), Math.sin(f.turn)) }, overheadTint: { value: new T.Color(0x959c83) } }),
        ...(swan && { fountains: { value: swanFountains.map(([x, z]) => new T.Vector2(x, z)) } }),
        time, ...atmosphere, ...T.UniformsUtils.clone(T.UniformsLib.fog),
      }, fog: true,
      vertexShader: `varying vec2 surface; varying vec3 worldSurface;
        #ifdef SWAN_BANK
          attribute float swanDepth; varying float depth;
        #endif
        #include <fog_pars_vertex>
        void main() { surface=position.xz; worldSurface=(modelMatrix*vec4(position,1.)).xyz;
        #ifdef SWAN_BANK
          depth=swanDepth;
        #endif
        vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `uniform vec3 tint; uniform float time; varying vec2 surface; varying vec3 worldSurface;
        #if defined(LOTUS) || defined(PINE_BANK)
          uniform sampler2D reflectionMap;
        #endif
        #ifdef PINE_BANK
          uniform vec4 bank; uniform vec3 overheadTint;
        #endif
        #ifdef SWAN_BANK
          varying float depth; uniform vec2 fountains[2];
          float wake(vec2 p, vec2 center) {
            float d=length(p-center);
            float ring=smoothstep(.02,.91,sin(d*6.8-time*4.3)) * (1.-smoothstep(1.4,4.4,d));
            float foam=(1.-smoothstep(.45,1.58,d)) * (.74+.22*sin(14.*d+time*7.));
            return ring*.70 + foam;
          }
        #endif
        ${skyGradient}
        #include <fog_pars_fragment>
        void main() { vec2 p=surface;
          vec2 footprint=fwidth(p);
          float rippleVisibility=1.-smoothstep(.24,.57,max(footprint.x,footprint.y));
          #ifdef USE_FOG
            rippleVisibility=max(rippleVisibility, 1.-smoothstep(62.,85.,vFogDepth));
          #endif
          float brush=0.;
          if (rippleVisibility > 0.) {
            float a=sin(p.y*4.7+sin(p.x*.51+p.y*.17)*2.+time*.7);
            float b=sin(p.y*1.4+p.x*.62+time*.42)+sin(p.x*.26-p.y*.67-time*.56);
            brush=smoothstep(.88,1.,a)*smoothstep(.78,1.77,b)*rippleVisibility;
          }
          float drift=sin(p.x*.08+p.y*.13)*sin(p.y*.075);
          vec3 color; float alpha = 1.;
          #ifdef LOTUS
            vec3 eye = normalize(cameraPosition - worldSurface);
            vec3 ray = vec3(-eye.x, abs(eye.y), -eye.z);
            float fresnel = (1. - ray.y) * (1. - ray.y);
            color = tint * (.82 + .14 * drift) + skyGradient(ray) * (.033 + .151 * fresnel + .046 * brush);
            if (ray.z > .12 && p.y > -19. && p.y < 14.1 && p.x > 135. && p.x < 244.) {
              float dist = (17.6 - p.y) / ray.z;
              vec2 projected = vec2((p.x + ray.x * dist - 128.) / 128., (ray.y * dist - .94) / 15.);
              projected.x += .0023 * sin(p.y * 5.2 + time * .6 + p.x * .8);
              if (all(greaterThan(projected, vec2(0.))) && all(lessThan(projected, vec2(1.)))) {
                vec4 grove = texture2D(reflectionMap, projected);
                color = mix(color, grove.rgb * .65, grove.a * (.28 + .34 * fresnel) * (1. - night));
              }
            }
          #elif defined(PINE_BANK)
            vec3 eye = normalize(cameraPosition - worldSurface);
            vec3 ray = vec3(-eye.x, abs(eye.y), -eye.z);
            float fresnel = (1. - ray.y) * (1. - ray.y);
            float high = smoothstep(.67,.99,ray.y);
            color = mix(tint, overheadTint, high) * (.94 + .13 * drift) + skyGradient(ray) * (.034 + .165 * fresnel + .029 * brush);
            vec2 rp = mat2(bank.z, bank.w, -bank.w, bank.z) * ray.xz;
            vec2 lp = mat2(bank.z, bank.w, -bank.w, bank.z) * (p - bank.xy);
            if (abs(rp.y) > .075 && night < .99) {
              // Intersect the reflection ray with either tree line, then pick the corresponding atlas row.
              float dist = (sign(rp.y) * 25. - lp.y) / rp.y;
              float height = (ray.y * dist - .8) / 18.;
              float along = (lp.x + rp.x * dist + 72.) / 144.;
              if (dist > 0. && height > .018 && height < .965 && along > .001 && along < .999) {
                along += .0011 * sin(p.x * 3.3 + p.y * 2.3 - time * .65);
                vec4 shore = texture2D(reflectionMap, vec2(along, .5 * (height + step(0., -rp.y))));
                color = mix(color, shore.rgb * .65, shore.a * (.47 + .31 * fresnel) * (1. - night));
              }
            }
            float bankView = (1. - smoothstep(2.0,5.5,cameraPosition.y)) * (1. - smoothstep(.12,.36,ray.y));
            color *= mix(vec3(1.), vec3(1.14,.95,1.24), bankView);
          #elif defined(SWAN_BANK)
            vec3 viewDir = normalize(cameraPosition - worldSurface);
            vec3 ray = vec3(-viewDir.x, abs(viewDir.y), -viewDir.z);
            float fresnel = (1. - ray.y) * (1. - ray.y);
            float rings = max(wake(p, fountains[0]), wake(p, fountains[1]));
            float distant = smoothstep(29.,100.,cameraPosition.y);
            color = tint * (.75 + .11 * drift + .13*distant) + skyGradient(ray) * (.035 + .11*distant + .27 * fresnel);
            color *= mix(vec3(1.), mix(vec3(.87,.89,.61), vec3(1.,.98,.73), distant), smoothstep(.32,.84,ray.y));
            float shoreView = (1. - smoothstep(.12,.52,ray.y)) * (1. - smoothstep(2.,8.,cameraPosition.y));
            color *= mix(vec3(1.), vec3(.66,.58,.73), shoreView);
            color += vec3(.48,.54,.40) * (rings * .53 + brush * .032) * (1. - .83 * night);
            alpha = min(.98, mix(.51, .94, smoothstep(.03, 1., depth)) + .09 * fresnel);
          #else
            color = tint * (.96 + .14 * drift) + vec3(.07,.11,.07) * brush;
          #endif
          if (night > 0.) {
            #if !defined(LOTUS) && !defined(PINE_BANK) && !defined(SWAN_BANK)
              vec3 eye = normalize(cameraPosition - worldSurface);
              vec3 ray = vec3(-eye.x, abs(eye.y), -eye.z);
              float fresnel = 1. - ray.y;
            #endif
            vec3 reflection = skyGradient(ray) + vec3(.18,.23,.44) *
              pow(max(0., dot(ray, moonDirection)), 35.) * (.25 + 1.6 * brush);
            color = mix(color, .24 * tint + reflection * (.59 + .68 * fresnel), night);
          }
          gl_FragColor=vec4(color, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    })
    const geometry = swan ? swanWaterGeometry() : new T.ShapeGeometry(flatShape(
      pine ? pineWaterline : pond ? southPondWater : f.outline, f.holes,
    )).rotateX(-Math.PI / 2)
    const water = new T.Mesh(geometry, surface)
    water.userData.walkSurface = false
    water.name = lotus ? 'Hồ Sen — water' : pine ? 'Hồ Súng — water' : swan ? 'Hồ Thiên Nga — water' : 'Lake water'
    water.position.y = lotus ? lotusWaterY : pine ? pineBankWaterY : swan ? swanWaterY : .043
    if (swan) water.renderOrder = 2
    scene.add(water); surfaces.push(water)
  }
  plantLotusIsland(plant, random)
  const disposePads = pinePads(scene)
  return () => {
    for (const surface of surfaces) { surface.removeFromParent(); surface.geometry.dispose(); surface.material.dispose() }
    reflectionMap.dispose(); pineMap.dispose(); disposePads(); disposeSwan(); disposeBankFoliage()
  }
}

function bridge(b: Batches) {
  const { stations } = metaBridge
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1], c = stations[i]
    const x = (a.inside[0] + a.outside[0] + c.inside[0] + c.outside[0]) / 4
    const z = (a.inside[1] + a.outside[1] + c.inside[1] + c.outside[1]) / 4
    const dx = c.p[0] - a.p[0], dz = c.p[1] - a.p[1], length = Math.hypot(dx, dz)
    const width = Math.hypot(c.inside[0] - c.outside[0], c.inside[1] - c.outside[1])
    b.box(x, (a.y + c.y) / 2 - .085, z, length + .035, .17, width, 0xb99572, -Math.atan2(dz, dx), Math.atan2(c.y - a.y, length))
  }
}

type AddOutdoorProp = (name: string, placement: Placement, fallback: (bins: Batches) => void) => void

function sports(b: Batches, add: AddOutdoorProp) {
  const chalk = 0xe9eadc, courtRed = 0xbe6545, yellow = 0xe6ad27
  for (const f of courts) {
    const [w, d] = f.size, turn = f.turn
    const box = (x: number, y: number, z: number, a: number, h: number, t: number, color: number, angle = 0) => {
      const [u, v] = world(x, z, f)
      b.box(u, y, v, a, h, t, color, turn + angle)
    }
    const fill = (ring: Ring, level: number, color: number) => b.slab(ring.map(([x, z]) => world(x, z, f)), level, color, f.type === 'basket')
    const stroke = (x: number, z: number, u: number, v: number) => {
      box((x + u) / 2, .118, (z + v) / 2, Math.hypot(u - x, v - z) + .014, .008, .072, chalk, -Math.atan2(v - z, u - x))
    }
    const outline = (x: number, z: number) => {
      for (const s of [-1, 1]) { stroke(s * x, -z, s * x, z); stroke(-x, s * z, x, s * z) }
    }
    const arc = (x: number, z: number, r: number, s: number, from: number, to: number, dashed = false) => {
      const steps = Math.ceil(Math.abs(to - from) * 6)
      for (let i = 0; i < steps; i++) {
        if (dashed && i % 3 === 2) continue
        const a = from + i * (to - from) / steps, q = from + (i + 1) * (to - from) / steps
        stroke(x + s * r * Math.cos(a), z + r * Math.sin(a), x + s * r * Math.cos(q), z + r * Math.sin(q))
      }
    }
    if (f.type === 'workout') {
      const plan = f.outline.map(([x, z]) => local(x, z, f))
      b.slab(f.outline, .07, 0x526948)
      for (let i = 0; i < 9; i += 2) {
        const stripe = clipX(clipX(plan, w * (i / 9 - .5), 1), w * ((i + 1) / 9 - .5), -1)
        if (stripe.length >= 3) fill(stripe, .094, 0x779d42)
      }
      // The tour shows black low rails by the pitch and a separate row of yellow parallel bars.
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 3.2
        box(x, .63, -3.8, .105, 1.26, .105, dark)
        if (i) box(x - 1.6, .92, -3.8, 3.2, .065, .065, dark)
      }
      for (const [x, h] of [[-5.6, 2.35], [-3.05, 1.95], [-.5, 2.13]]) {
        for (const s of [-1, 1]) box(x + s * 1.02, h / 2, -.85, .118, h, .118, dark)
        box(x, h - .09, -.85, 2.08, .069, .069, yellow)
      }
      for (const [x, z, h] of [[-5.9, 2.9, .46], [1.45, 2.6, .99], [5.5, .7, 1.23]]) {
        for (const s of [-1, 1]) {
          for (const end of [-1, 1]) box(x + end * .96, h / 2, z + s * .48, .079, h, .079, yellow)
          box(x, h, z + s * .48, 2, .071, .071, yellow)
        }
      }
      const [x, z] = workoutTireAt
      add('workout-tire', { x, y: .102, z, yaw: turn }, bins => {
        for (let i = 0; i < 12; i++) {
          const a = i * TAU / 12
          bins.box(x + .47 * Math.cos(a), .22, z + .47 * Math.sin(a), .31, .24, .28, dark, -a)
        }
      })
      continue
    }
    if (f.type !== 'football') {
      b.slab(f.outline, .058, 0x08a1ff, true)
      if (f.type === 'volley') {
        outline(9, 4.5)
        for (const s of [-1, 1]) {
          stroke(s * 3, -4.5, s * 3, 4.5)
          box(0, 1.23, s * 5.05, .10, 2.46, .10, 0xdaded9)
        }
        stroke(0, -4.5, 0, 4.5)
        box(0, 2.43, 0, .035, .066, 10.08, chalk)
        for (let j = -24; j <= 24; j++) box(0, 1.94, j * .204, .015, .96, .013, 0xd4e0d5)
        for (let j = 0; j < 5; j++) box(0, 1.46 + j * .193, 0, .014, .014, 10.08, 0xd4e0d5)
        continue
      }
      const x = 14, z = 7.5, free = x - 5.8, endWidth = 3.02, lineWidth = 1.8
      outline(x, z)
      fill(Array.from({ length: 36 }, (_, i): Point => [1.8 * Math.cos(i * TAU / 36), 1.8 * Math.sin(i * TAU / 36)]), .101, courtRed)
      stroke(0, -z, 0, z)
      arc(0, 0, 1.8, 1, 0, TAU)
      for (const s of [-1, 1]) {
        fill([[s * x, -endWidth], [s * free, -lineWidth], [s * free, lineWidth], [s * x, endWidth]], .103, courtRed)
        for (const t of [-1, 1]) stroke(s * x, t * endWidth, s * free, t * lineWidth)
        stroke(s * free, -lineWidth, s * free, lineWidth)
        arc(s * free, 0, 1.8, -s, -Math.PI / 2, Math.PI / 2)
        arc(s * free, 0, 1.8, s, -Math.PI / 2, Math.PI / 2, true)
        const radius = 6.25, sides = 6, angle = Math.asin(sides / radius), center = x - 1.57
        const corner = center - radius * Math.cos(angle)
        arc(s * center, 0, radius, -s, -angle, angle)
        for (const t of [-1, 1]) stroke(s * corner, sides * t, s * x, sides * t)
        const mount = Math.min(w / 2 - .15, x + .24)
        const [u, v] = world(s * mount, 0, f)
        add('basketball-hoop', { x: u, y: .058, z: v, yaw: turn - s * Math.PI / 2 }, () => {
          box(s * mount, 1.76, 0, .13, 3.52, .13, chalk)
          box(s * (mount - 1.36), 3.43, 0, .047, 1.05, 1.81, chalk)
        })
      }
      continue
    }
    const innerFields = f.id === 'football-1' || f.id === 'football-2'
    const x = w / 2 - 1.65, z = d / 2 - 1.44
    b.slab(f.outline, .057, 0x92958b)
    const apron = .49
    fill([[-x - apron, -z - apron], [x + apron, -z - apron], [x + apron, z + apron], [-x - apron, z + apron]], .083, 0x4a623c)
    const stripes = Math.round(2 * x / (innerFields ? 3.18 : 5.2))
    for (let i = 0; i < stripes; i += 2) {
      const a = -x - apron + i * (2 * x + 2 * apron) / stripes
      const c = -x - apron + (i + 1) * (2 * x + 2 * apron) / stripes
      fill([[a, -z - apron], [c, -z - apron], [c, z + apron], [a, z + apron]], .099, innerFields ? 0x6e8853 : 0x819649)
    }
    outline(x, z)
    stroke(0, -z, 0, z)
    arc(0, 0, innerFields ? 3.05 : 3.65, 1, 0, TAU)
    for (const s of [-1, 1]) {
      if (innerFields) {
        arc(s * x, 0, Math.min(z - .65, 7.55), -s, -Math.PI / 2, Math.PI / 2)
      } else {
        const penalty = x - 5.8, half = Math.min(z - 1, 8.6)
        stroke(s * penalty, -half, s * penalty, half)
        for (const t of [-1, 1]) stroke(s * x, t * half, s * penalty, t * half)
        const angle = Math.acos(2.5 / 4.2)
        arc(s * (penalty + 2.5), 0, 4.2, -s, -angle, angle)
        arc(s * x, -z, .72, -s, 0, Math.PI / 2)
        arc(s * x, z, .72, -s, -Math.PI / 2, 0)
      }
      const [u, v] = world(s * x, 0, f)
      add('football-goal', { x: u, y: .094, z: v, yaw: turn - s * Math.PI / 2, size: innerFields ? .87 : 1 }, () => {
        for (const t of [-1, 1]) box(s * x, 1.08, t * 2.48, .085, 2.05, .085, chalk)
        box(s * x, 2.14, 0, .085, .085, 5.0, chalk)
      })
    }
  }
  const [[ax, az], [bx, bz]] = footballDivider.ends
  const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz)
  const turn = -Math.atan2(dz, dx), spans = Math.ceil(length / 4), height = footballDivider.height
  for (let i = 0; i <= spans; i++) {
    const t = i / spans, x = ax + dx * t, z = az + dz * t
    b.box(x, height / 2 + .06, z, .085, height + .12, .085, dark, turn)
    if (i === spans) break
    const m = (i + .5) / spans, cx = ax + dx * m, cz = az + dz * m, width = length / spans
    add('football-divider', { x: cx, y: .058, z: cz, yaw: turn, size: [width / 4, 1, 1] }, bins => {
      for (const y of [.24, height + .058]) bins.box(cx, y, cz, width, .028, .028, dark, turn)
    })
  }
  for (const f of shadedCourts) {
    const [w, d] = f.size
    for (const s of [-1, 1]) for (const k of [-1, 1]) {
      const [x, z] = world(s * w / 4, k * d / 4, f)
      b.box(x, 2.75, z, w / 2 - 1.8, .25, d / 2 - 1.8, 0x4d7379, f.turn)
      for (const i of [-1, 1]) for (const j of [-1, 1]) {
        const [u, v] = world(s * w / 4 + i * (w / 4 - 1.3), k * d / 4 + j * (d / 4 - 1.3), f)
        b.box(u, 1.38, v, .15, 2.75, .15, dark, f.turn)
      }
    }
  }
}

export function buildCampus(scene: T.Scene) {
  const { update: light, refreshShadows } = campusLighting(scene)
  terrain(scene)
  const disposePeriphery = buildCampusPeriphery(scene)
  const bins = batcher(scene), models = new ModelScope(), assets = outdoorInstances(scene, models)
  const trunks = new TrunkClearance()
  const { plant, pathPlant, addPaving } = clearPlanting((x, z, size, type, pick, y = groundHeight(x, z), castShadow = true, crown) => {
    const width = size * (crown?.spread ?? 1)
    if (type !== 'shrub' && type !== 'bamboo') trunks.add(x, z, width * .027)
    assets.add(`tree-${type}-near`, { x, y, z, size: [width, size, width], yaw: pick * 1.91,
      tint: crown?.tint ?? .84 + pick % 6 * .038, vegetationDetail: crown?.detail, treeShadow: crown?.dynamicShadow || inRing(x, z, courtyardLawn) },
      old => treeFallback(old, x, z, size, type, pick, y), `tree-${type}-far`)
    if (castShadow && type !== 'bamboo' && type !== 'shrub' && !inBox(x, z, pineHill, 8) && !inBox(x, z, cypressHill, 3) &&
      !inLake(x, z, lakes[0], size * .59) && !inLake(x, z, pineBank, size * .48) && !inLake(x, z, swanBank, size * .48)) {
      bins.shade(x + size * .35, y + .022, z - size * .17, size * .51, size * .36, .53)
    }
  })
  let state = 9121
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296 }
  const { entrances, lamps } = buildPaths(scene, bins, pathPlant, assets.add, models, addPaving)
  buildLandscape(bins, plant)
  const cafe = buildings.find(building => building.style === 'cafe')!
  for (const [i, [x, z]] of domCafe.palms.entries()) plant(...world(x, z, cafe), [4.5, 4.35, 5.1, 4.6][i], 'palm', 204 + i)
  const atm = buildings.find(building => building.id === 'tpbank-atm')!
  plant(...world(...atmPlanter.at, atm), 4.15, 'palm', 319, groundHeight(...atm.at) + .33)
  for (const [i, [u, v, height]] of ticketGatePalms.entries()) plant(...world(u, v, parkingGate), height, 'palm', 342 + i)
  const vehicles = buildVehicles(scene, models, bins.shade)
  const street = streetLighting(scene, lamps)
  const time = { value: 0 }
  const disposeWater = water(scene, bins, plant, random, time)
  const lotus = lotusScenery(scene), bridgeLamps = metaLamps(scene)
  const updateBuildings = buildBuildings(scene)
  const laundryDoor = buildingDoors.find(door => door.building === dormLaundry.building)!
  const { at: [doorX, doorZ], yaw } = laundryDoor
  const { center, platform, recess, machineOffsets } = dormLaundry
  const nx = Math.sin(yaw), nz = Math.cos(yaw), depth = recess - buildingDoorStandOff
  const dormBase = groundHeight(...buildings.find(building => building.id === dormLaundry.building)!.at)
  for (const offset of machineOffsets) {
    const x = doorX + (center + offset) * nz + depth * nx, z = doorZ - (center + offset) * nx + depth * nz
    const y = dormBase + platform + .027
    assets.add('laundry-stack', { x, y, z, yaw, size: [1.02, 1.025, .78] }, bins => {
      bins.box(x, y + .966, z, .84, 1.93, .59, 0xb4b6ae, yaw)
      for (const dy of [.51, 1.45]) bins.box(x + nx * .305, y + dy, z + nz * .305, .55, .55, .029, dark, yaw)
    })
  }
  const [x, z] = metaBridge.at
  assets.add('meta-bridge', { x, y: 0, z, yaw: 0 }, bridge)
  const stones = hillStones(scene)
  sports(bins, assets.add); garden(bins, plant, random, entrances, stones)
  stones.finish()
  for (const [i, [u, v, size]] of frogGarden.trees.entries()) {
    const [x, z] = world(u, v, frogGarden.court)
    plant(x, z, size, 'canopy', i + 51)
  }
  const updateStatues = buildStatues(scene, models)
  const gardenFeatures = buildFrogGarden(scene, models)
  const disposeYard = buildWasteYard(scene, bins)
  assets.finish()
  // Invalidate the cached map when GLBs replace the temporary trees, even
  // if both the player and the game clock are stationary.
  void models.ready().then(refreshShadows)
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12, x = Math.cos(a) * (510 + random() * 190), z = Math.sin(a) * (450 + random() * 180)
    for (let j = 0; j < 4; j++) bins.ball(x + j * 25, 105 + Math.sin(i + j) * 7, z, 39 - j * 2, 9 + random() * 9, 19, 0xf4f7ed, a)
  }
  const { crowns, contactShadows } = bins.finish()
  let updateHalls: ((camera: T.Vector3, aerial: boolean) => void) | undefined
  const halls = buildCanteenHalls(scene).then(update => { updateHalls = update })
  return {
    time, models, halls, trunks,
    light(minute: number, view: T.Vector3, aerial: boolean, indoors: boolean) {
      const exposure = light(minute, view, aerial, indoors)
      if (!indoors) {
        street.update()
        bridgeLamps.update(atmosphere.night.value)
        shadow.opacity = .18 - .08 * atmosphere.night.value
      }
      return exposure
    },
    dispose() { models.dispose(); vehicles.dispose(); assets.dispose(); street.dispose(); lotus.dispose(); disposeWater(); bridgeLamps.dispose(); gardenFeatures.dispose(); disposeYard(); stones.dispose(); disposePeriphery() },
    setDetail(cameraPosition: T.Vector3, aerial: boolean) {
      assets.setDetail(cameraPosition, aerial)
      vehicles.update(cameraPosition, aerial)
      lotus.setDetail(cameraPosition, aerial)
      updateBuildings(cameraPosition, aerial)
      updateStatues(cameraPosition, aerial)
      gardenFeatures.update(cameraPosition, aerial)
      updateHalls?.(cameraPosition, aerial)
      for (const mesh of crowns) {
        mesh.geometry = aerial || mesh.boundingSphere!.center.distanceToSquared(cameraPosition) > (115 + mesh.boundingSphere!.radius) ** 2 ? distantBallGeo : ballGeo
      }
      for (const mesh of contactShadows) mesh.visible = !aerial && mesh.boundingSphere!.center.distanceToSquared(cameraPosition) < (95 + mesh.boundingSphere!.radius) ** 2
    },
  }
}
