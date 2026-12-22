import type { Plant } from './campus'
import * as T from 'three'
import { fromTopview, inLake, inRing, lakes, lotusBankWidth, lotusFishing, lotusWaterY, metaBridge, metaSample, offsetRing, onMetaBridge, pineBank, pineBankWaterY, pineWaterline, swanBank, swanWaterline, swanWaterY, type Ring } from './campus-layout'
import { pbrMaterial } from './materials'

const sen = lakes[0]
const TAU = Math.PI * 2
const shoreY = -.026

function bankRings(ring: Ring, width: number) {
  const toe = ring.slice(0, -1)
  return { toe, crest: offsetRing(toe, width) }
}

const bank = bankRings(sen.outline, lotusBankWidth)
const islands = sen.holes.map(ring => bankRings(ring, -3.1))
export const lotusTerrain = {
  outline: bank.crest, islands: islands.map(island => island.crest),
  roadEdge: bankRings(sen.outline, 3.75).crest,
}
export const lotusGrove = [
  [134, 11, 8.6], [143, 14, 9.2], [153, 17.9, 6.9], [161, 18.9, 10.6], [169, 17.6, 7.9],
  [176.8, 19, 11.4], [181.5, 16.6, 6.1], [191.4, 17.7, 10.4], [202.3, 20.1, 7.7], [209.5, 19.7, 9.1],
  [220, 22.2, 8.9], [231.8, 26.4, 7.4], [237, 26.0, 10.2], [251, 25, 7.6], [254, 21, 8.4],
  [265, -1, 8.5], [273, -4, 7.9], [282, -9, 8.1], [285, -16, 8.4], [280, -24, 8.7],
  [274, -30, 7.5], [267, -38, 7.3], [259, -48, 9.1], [253, -58, 7.4], [245, -67, 8.9],
] as const

// The inner notch reads as a narrow vegetated ledge in pano28. Keep the OSM
// footprint for campus checks and close only the opening in the water mesh.
const pond = lakes.find(lake => lake.id === 'south-pond')!
export const southPondWater: Ring = [...pond.outline.slice(0, 3),
  fromTopview([108.5, 633.5]), fromTopview([104.8, 636.7]), ...pond.outline.slice(11)]
export const southPondPlantingEdge = bankRings(southPondWater, .5).crest

export function plantLotusIsland(plant: Plant, random: () => number) {
  for (const island of lotusTerrain.islands) {
    const xs = island.map(p => p[0]), zs = island.map(p => p[1])
    const placed: Ring[number][] = []
    // Random family groups, with lower, younger growth in their gaps.
    for (let i = 0; i < 130; i++) {
      const cx = T.MathUtils.lerp(Math.min(...xs), Math.max(...xs), random())
      const cz = T.MathUtils.lerp(Math.min(...zs), Math.max(...zs), random())
      for (let j = 0; j < 3; j++) {
        const a = random() * TAU, r = j * (1.9 + random() * 1.6)
        const x = cx + r * Math.cos(a), z = cz + r * Math.sin(a)
        if (!inRing(x, z, island) || placed.some(([u, v]) => Math.hypot(x - u, z - v) < 2.35)) continue
        placed.push([x, z])
        const height = (j === 2 ? 3.4 : 7.6) + random() * 5.1
        plant(x, z, height, i % 13 === 0 ? 'bamboo' : 'canopy', i * 3 + j, undefined, false,
          { spread: 1.22 + .39 * random(), tint: .42 + .26 * random(), detail: 24 })
      }
    }
  }
}

export function lotusBankFoliage(scene: T.Scene) {
  const geometry = new T.IcosahedronGeometry(1, 0), material = pbrMaterial('grass')
  const colors = [0x435930, 0x4e6336, 0x596e3a, 0x627844]
  const transform = new T.Object3D(), color = new T.Color()
  const depth = 9, count = 38
  const islandFinishes = islands.flatMap(({ crest, toe }) => toe.flatMap(([x, z], i) => {
    const next = (i + 1) % toe.length, [u, v] = toe[next]
    const n = Math.ceil(Math.hypot(u - x, v - z) / 1.6)
    return Array.from({ length: n }, (_, j) => {
      const t = j / n
      return { x: T.MathUtils.lerp(x, u, t), z: T.MathUtils.lerp(z, v, t),
        cx: T.MathUtils.lerp(crest[i][0], crest[next][0], t), cz: T.MathUtils.lerp(crest[i][1], crest[next][1], t) }
    })
  }))
  const foliage = new T.InstancedMesh(geometry, material, depth * count + 3 * islandFinishes.length)
  let instance = 0
  for (let i = 0; i < count; i++) {
    const u = (i + .45) / count, x = 143 + u * 94 + Math.sin(i * 2.8) * 1.2
    // Find the crest on the Meta shore so ground cover trails down the bank.
    let z = 6 + u * 12
    while (z < 31 && inRing(x, z, lotusTerrain.outline)) z += .12
    if (!inRing(x, z - .55, lotusTerrain.outline) || onMetaBridge(x, z, 1.8)) continue
    const span = .48 + .39 * Math.sin(i * 3.37) ** 2
    for (let j = 0; j < depth; j++) {
      const trail = (j + .25) / depth
      transform.position.set(x + Math.sin(j * 4.4 + i) * span * (1 - trail * .44), .32 - trail * .90, z + .23 - trail * 1.28)
      transform.scale.set(span * (.74 - .26 * trail), .25 - .13 * trail, .35 - .18 * trail)
      transform.rotation.set(.37, j * 1.61 + i, -.18); transform.updateMatrix()
      foliage.setMatrixAt(instance, transform.matrix); foliage.setColorAt(instance++, color.setHex(colors[(i + j * 3) % colors.length]))
    }
  }
  for (const [i, { x, z, cx, cz }] of islandFinishes.entries()) {
    const growth = .53 + .92 * Math.sin(i * .31) ** 2 + .68 * Math.sin(i * 1.14) ** 2
    for (let j = 0; j < 3; j++) {
      const t = .17 + j * .46 + .24 * Math.sin(i * 4.8 + j)
      const height = growth * (.45 + .54 * t)
      transform.position.set(T.MathUtils.lerp(x, cx, t), T.MathUtils.lerp(lotusWaterY, shoreY, t) + height * .41, T.MathUtils.lerp(z, cz, t))
      transform.scale.set(1.36, height, 1.14 + .42 * t)
      transform.rotation.set(.13 * j, i * 2.4 + j, .13); transform.updateMatrix()
      foliage.setMatrixAt(instance, transform.matrix); foliage.setColorAt(instance++, color.setHex(colors[(i + j) % colors.length]))
    }
  }
  foliage.count = instance; foliage.computeBoundingSphere(); foliage.matrixAutoUpdate = false
  foliage.userData.walkSurface = false
  foliage.name = 'Hồ Sen — trailing shore foliage'; scene.add(foliage)
  return () => { foliage.removeFromParent(); foliage.dispose(); material.dispose(); geometry.dispose() }
}

export function shadeMetaDeck(model: T.Group) {
  const materials: T.Material[] = []
  for (const child of model.children) {
    if (!(child instanceof T.Mesh) || !('name' in child.material) ||
        child.material.name !== 'Straight-grained weathered composite') continue
    const material = child.material.clone() as T.MeshStandardMaterial
    material.onBeforeCompile = shader => {
      shader.uniforms.metaCanopyCenter = { value: new T.Vector2(...lotusFishing.at) }
      shader.vertexShader = 'varying vec2 vMetaXZ;\n' + shader.vertexShader.replace('#include <project_vertex>', `
        #include <project_vertex>
        vec4 metaPosition = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          metaPosition = instanceMatrix * metaPosition;
        #endif
        vMetaXZ = (modelMatrix * metaPosition).xz;`)
      shader.fragmentShader = 'varying vec2 vMetaXZ; uniform vec2 metaCanopyCenter;\n' +
        shader.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          vec2 p = vMetaXZ - metaCanopyCenter;
          float leafGaps = .15 * sin(p.x*8.2+p.y*3.1) * cos(p.y*7.7-p.x*2.2);
          float canopy = (1. - smoothstep(.20,.99,length(p*vec2(.145,.29)) + leafGaps)) *
            (1. - smoothstep(-.05,.96,p.x + .20*p.y));
          diffuseColor.rgb *= mix(vec3(.80,.66,.47), vec3(.19,.27,.39), canopy);`)
    }
    material.customProgramCacheKey = () => 'meta-deck-canopy'
    child.receiveShadow = true; child.material = material; materials.push(material)
  }
  return () => materials.forEach(material => material.dispose())
}

/** A narrow baked silhouette for the roadside row, not a second scene render. */
export function lotusReflection() {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 96
  const ctx = canvas.getContext('2d')!
  for (const [i, [x, z, h]] of lotusGrove.entries()) {
    if (z < 14) continue
    const x0 = (x - 128) * 4, h0 = h * 6.4
    ctx.strokeStyle = '#6a5e40'; ctx.lineWidth = 2.3
    ctx.beginPath(); ctx.moveTo(x0, 96); ctx.lineTo(x0, 96 - h0 * .64)
    for (const s of [-1, 1]) { ctx.moveTo(x0, 96 - h0 * .4); ctx.lineTo(x0 + s * h0 * .13, 96 - h0 * .7) }
    ctx.stroke()
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = ['#545f2d', '#586738', '#67723c', '#6d773e', '#526136'][(i + j) % 5]
      const a = (j - 2) * 1.21
      ctx.beginPath(); ctx.ellipse(x0 + Math.sin(a) * h0 * .12, 96 - h0 * (.73 + .14 * Math.cos(a)), h0 * .16, h0 * .134, a, 0, TAU); ctx.fill()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function stoneTexture() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#85836a'; ctx.fillRect(0, 0, 128, 128)
  for (let row = -1; row <= 4; row++) for (let col = -1; col <= 4; col++) {
    const x = col * 32 + (row % 2) * 16, y = row * 32
    const seed = (((col + 4) % 4) * 17 + ((row + 4) % 4) * 9) % 13
    ctx.fillStyle = seed % 3 ? '#767762' : '#838270'
    ctx.fillRect(x + 1, y + 1, 30, 30)
    ctx.strokeStyle = '#999881'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, 28, 28)
    ctx.fillStyle = '#505141'; ctx.beginPath(); ctx.ellipse(x + 16, y + 16, 11, 10, 0, 0, TAU); ctx.fill()
    ctx.fillStyle = seed % 4 ? '#52563b' : '#617246'; ctx.beginPath(); ctx.ellipse(x + 16, y + 18, 8, 6, 0, 0, TAU); ctx.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping; map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
  return map
}

function revetment({ toe, crest }: typeof bank, material: T.Material, waterY: number, palette: readonly number[]) {
  const p: number[] = [], uv: number[] = [], color: number[] = [], index: number[] = []
  const shade = new T.Color()
  let s = 0
  const bands = palette.length
  for (let i = 0; i <= toe.length; i++) {
    const j = i % toe.length, [x, z] = toe[j], [u, v] = crest[j]
    if (i) s += Math.hypot(x - toe[i - 1][0], z - toe[i - 1][1])
    for (let row = 0; row < bands; row++) {
      const t = bands === 4 ? [0, .68, .85, 1][row] : row
      p.push(T.MathUtils.lerp(x, u, t), T.MathUtils.lerp(waterY - .025, shoreY, t), T.MathUtils.lerp(z, v, t))
      uv.push(s / 1.48, t * 1.27)
      shade.setHex(palette[row])
      const k = .77 + .23 * Math.sin(j * 2.1) ** 2
      color.push(shade.r * k, shade.g * k, shade.b * k)
      if (i && row) {
        const n = i * bands + row, a = n - bands
        index.push(a - 1, n - 1, n, a - 1, n, a)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3)); geo.setIndex(index); geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, material)
  mesh.matrixAutoUpdate = false; mesh.receiveShadow = true
  return mesh
}

function leafGeometry(segments: number) {
  const p = [0, .038, 0], rgb = [1, 1, .89], faces: number[] = []
  // A slit to the stem and a gently raised center, rather than cloned green disks.
  for (let i = 0; i <= segments; i++) {
    const a = .24 + (TAU - .48) * i / segments, r = 1 - .035 * Math.cos(i * 2.7)
    p.push(Math.cos(a) * r, Math.sin(i * 2.7) * .028, Math.sin(a) * r * .88)
    rgb.push(i % 2 ? .83 : .94, i % 2 ? .85 : .95, i % 2 ? .73 : .86)
    if (i) faces.push(0, i + 1, i)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(faces); geo.computeVertexNormals()
  return geo
}

function flowerGeometry(near: boolean) {
  const p: number[] = [], color: number[] = [], index: number[] = [], c = new T.Color()
  const vert = (x: number, y: number, z: number, tint: number) => { p.push(x, y, z); color.push(c.setHex(tint).r, c.g, c.b) }
  if (near) for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5, s = Math.sin(a), v = Math.cos(a)
    vert(.033 * v, 0, .033 * s, 0x516139); vert(.026 * v, .73, .026 * s, 0x526834)
    const next = (i + 1) % 5 * 2
    index.push(i * 2, i * 2 + 1, next, next, i * 2 + 1, next + 1)
  }
  const petals = near ? 7 : 5
  for (let ring = 0; ring < (near ? 2 : 1); ring++) for (let i = 0; i < petals; i++) {
    const a = TAU * (i + ring * .5) / petals, v = Math.cos(a), s = Math.sin(a), r = ring ? .38 : .54
    const n = p.length / 3
    vert(v * .045, .72, s * .045, 0xe8b576)
    vert(v * r * .63 + s * .15, .88, s * r * .63 - v * .15, 0xea87b2)
    vert(v * r, ring ? 1.13 : 1.04, s * r, i % 2 ? 0xe13a83 : 0xf264aa)
    vert(v * r * .63 - s * .15, .88, s * r * .63 + v * .15, 0xf0a6c2)
    vert(v * r * .58, .805, s * r * .58, 0xf9b0ca)
    index.push(n, n + 1, n + 4, n + 1, n + 2, n + 4, n + 2, n + 3, n + 4, n + 3, n, n + 4)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  geo.setIndex(index); geo.computeVertexNormals()
  return geo
}

export function lotusScenery(scene: T.Scene) {
  const map = stoneTexture()
  const stone = pbrMaterial('paving', { map, vertexColors: true, side: T.DoubleSide })
  const soil = pbrMaterial('grass', { vertexColors: true, side: T.DoubleSide })
  const pine = { toe: pineWaterline.slice(0, -1), crest: pineBank.outline.slice(0, -1) }
  const swan = { toe: swanWaterline.slice(0, -1), crest: swanBank.outline.slice(0, -1) }
  const rim = [0xafb099, 0xe1e0d8, 0xafb984, 0x839a52]
  const shores = [
    revetment(bank, stone, lotusWaterY, rim),
    revetment(pine, stone, pineBankWaterY, rim),
    revetment(swan, stone, swanWaterY, [0xa7ad90, 0xb4b39c, 0x7d9755, 0x6c923f]),
    ...islands.map(island => revetment(island, soil, lotusWaterY, [0x4b4632, 0x786e43])),
  ]
  scene.add(...shores)
  const leaf = leafGeometry(10), farLeaf = leafGeometry(5), flower = flowerGeometry(true), farFlower = flowerGeometry(false)
  const pose = new T.Object3D(), tint = new T.Color()
  const leafMaterial = new T.MeshLambertMaterial({ vertexColors: true })
  const flowerMaterial = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const colors = [0x6c7a4f, 0x737d54, 0x91a071, 0x888a62, 0x546849, 0x857b55, 0x7e684b, 0x607758]
  const cells: { leaves: T.InstancedMesh; blossoms?: T.InstancedMesh; x: number; z: number; near: boolean }[] = []
  let seed = 0x019a11
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (let ox = 96; ox < 288; ox += 32) for (let oz = -128; oz < 32; oz += 32) {
    const samples: { x: number; z: number; radius: number; bloom: boolean }[] = []
    let flowers = 0
    for (let u = .36; u < 32; u += .72) for (let v = .36; v < 32; v += .72) {
      const x = ox + u + (random() - .5) * .64, z = oz + v + (random() - .5) * .64
      // Leave open channels between the beds and a pool at the float. The cove is mostly open, as in pano11/back.
      const [bx, bz] = lotusFishing.water
      if ((x - bx) ** 2 + (z - bz) ** 2 < (lotusFishing.radius + .4) ** 2 ||
        (x > 164 && x < 186.5 && z > 6 && z < 14 && random() > .08) || onMetaBridge(x, z, .55)) continue
      const bands = Math.sin(x * .17 + z * .24 + .81 * Math.sin(z * .11))
      const patches = .49 * bands + .32 * Math.sin(x * .52 - z * .38) + .21 * Math.cos(x * .097 + z * .21)
      if (bands < -.46 || random() > .46 + patches || !inLake(x, z, sen, -.4)) continue
      const radius = .27 + random() * .33, bloom = random() < .067
      samples.push({ x, z, radius, bloom }); if (bloom) flowers++
    }
    if (!samples.length) continue
    const leaves = new T.InstancedMesh(leaf, leafMaterial, samples.length)
    const blossoms = flowers ? new T.InstancedMesh(flower, flowerMaterial, flowers) : undefined
    let n = 0
    for (const [i, { x, z, radius, bloom }] of samples.entries()) {
      const y = lotusWaterY + .016 + random() * .03
      pose.position.set(x, y, z); pose.rotation.y = random() * TAU; pose.scale.setScalar(radius); pose.updateMatrix()
      leaves.setMatrixAt(i, pose.matrix); leaves.setColorAt(i, tint.setHex(colors[Math.floor(random() * colors.length)]))
      if (bloom && blossoms) {
        pose.scale.setScalar(.29 + random() * .21); pose.updateMatrix(); blossoms.setMatrixAt(n++, pose.matrix)
      }
    }
    leaves.userData.walkSurface = false
    leaves.name = 'Hồ Sen — floating leaves'; leaves.matrixAutoUpdate = false
    leaves.computeBoundingSphere(); scene.add(leaves)
    if (blossoms) {
      blossoms.userData.walkSurface = false
      blossoms.name = 'Hồ Sen — pink flowers'; blossoms.matrixAutoUpdate = false
      blossoms.computeBoundingSphere(); scene.add(blossoms)
    }
    cells.push({ leaves, blossoms, x: ox + 16, z: oz + 16, near: true })
  }
  return {
    setDetail(camera: T.Vector3, aerial: boolean) {
      for (const cell of cells) {
        const near = !aerial && (cell.x - camera.x) ** 2 + (cell.z - camera.z) ** 2 < (cell.near ? 43 : 39) ** 2
        if (near === cell.near) continue
        cell.near = near
        cell.leaves.geometry = near ? leaf : farLeaf
        if (cell.blossoms) cell.blossoms.geometry = near ? flower : farFlower
      }
    },
    dispose() {
      for (const { leaves, blossoms } of cells) {
        leaves.removeFromParent(); leaves.dispose()
        if (blossoms) { blossoms.removeFromParent(); blossoms.dispose() }
      }
      for (const mesh of shores) { mesh.removeFromParent(); mesh.geometry.dispose() }
      map.dispose(); stone.dispose(); soil.dispose()
      leaf.dispose(); farLeaf.dispose(); flower.dispose(); farFlower.dispose(); leafMaterial.dispose(); flowerMaterial.dispose()
    },
  }
}

export function metaLamps(scene: T.Scene) {
  const fixtures = metaBridge.spans * 2, transform = new T.Object3D()
  const housingGeo = new T.CylinderGeometry(.069, .082, .024, 12)
  const lensGeo = new T.CircleGeometry(.051, 12).rotateX(-Math.PI / 2)
  const housingMaterial = new T.MeshLambertMaterial({ color: 0x41423b })
  const lensMaterial = new T.MeshLambertMaterial({ color: 0x797975, emissive: 0xffbe76, emissiveIntensity: 0 })
  const housing = new T.InstancedMesh(housingGeo, housingMaterial, fixtures)
  const lenses = new T.InstancedMesh(lensGeo, lensMaterial, fixtures)
  housing.name = 'Meta deck lamp housings'; lenses.name = 'Meta deck lamp lenses'
  let n = 0
  for (let i = 0; i < metaBridge.spans; i++) {
    const s = metaSample((i + .95) / (metaBridge.spans + .9))
    for (const [edge, opposite] of [[s.inside, s.outside], [s.outside, s.inside]]) {
      const t = .19 / Math.hypot(opposite[0] - edge[0], opposite[1] - edge[1])
      transform.position.set(T.MathUtils.lerp(edge[0], opposite[0], t), s.y + .013, T.MathUtils.lerp(edge[1], opposite[1], t))
      transform.updateMatrix(); housing.setMatrixAt(n, transform.matrix)
      transform.position.y += .013; transform.updateMatrix(); lenses.setMatrixAt(n++, transform.matrix)
    }
  }
  housing.matrixAutoUpdate = lenses.matrixAutoUpdate = false; scene.add(housing, lenses)
  return {
    update(night: number) { lensMaterial.emissiveIntensity = 2.4 * T.MathUtils.smoothstep(night, .18, .89) },
    dispose() {
      housing.removeFromParent(); lenses.removeFromParent(); housing.dispose(); lenses.dispose()
      housingGeo.dispose(); lensGeo.dispose(); housingMaterial.dispose(); lensMaterial.dispose()
    },
  }
}
