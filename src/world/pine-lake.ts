import * as T from 'three'
import { buildings, fromTopview, groundHeight, inFootprint, inLake, lineDistanceSq, local, offsetRing, paths, pineBank, pineBankWaterY, pineBankWidth, pinePromenade, world, type Point, type Ring } from './campus-layout'
import type { Plant } from './campus'
import { sceneryMaterial } from './scenery-batches'
import { landscapeTrees } from './landscape-layout'
import { isPaved } from './paths'

type ShoreBatch = Record<'box' | 'pole' | 'disk',
  (x: number, y: number, z: number, width: number, height: number, depth: number, color: number, yaw?: number, roll?: number) => void>

const hut = fromTopview([301.8, 468.4]), steps = fromTopview([355.2, 524.1])
const grove: { x: number; z: number; size: number; canopy: boolean }[] = []
const plantLines = paths.flatMap(({ points, width }) => points.slice(1).map((p, i) => ({ a: points[i], p, r2: (width / 2 + .62) ** 2 })))
for (const offset of [2.45, 5.3]) {
  const ring = offsetRing(pineBank.outline.slice(0, -1), offset)
  let next = offset
  for (let i = 0; i < ring.length; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % ring.length], length = Math.hypot(bx - ax, bz - az)
    while (next < length) {
      const t = next / length, x = ax + t * (bx - ax), z = az + t * (bz - az)
      next += (offset < 3 ? 3.7 : 5.8) + .8 * Math.sin(i * 4.12)
      if (x < -47 && z < 113 || Math.hypot(x - hut[0], z - hut[1]) < 4.5 || Math.hypot(x - steps[0], z - steps[1]) < 3.2 ||
        buildings.some(f => inFootprint(x, z, f, 1.7)) || plantLines.some(({ a, p, r2 }) => lineDistanceSq(x, z, a, p) < r2)) continue
      const canopy = (i + (offset > 3 ? 1 : 0)) % 3 !== 0
      const size = (canopy ? 6.9 : 9.4) + (i * 23 % 11) * .39
      grove.push({ x, z, size, canopy })
    }
    next -= length
  }
}

export function pineShore(b: ShoreBatch, plant: Plant) {
  for (const [i, { x, z, size, canopy }] of grove.entries()) {
    if (isPaved(x, z, .45) || inLake(x, z, pineBank, .40)) continue
    plant(x, z, size, canopy ? 'canopy' : 'pine', i + 326, undefined, true, { spread: canopy ? 1.16 : 1.42, tint: .72 })
  }
  const rim = offsetRing(pineBank.outline.slice(0, -1), .27)
  const lengths = [0]
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i], c = rim[(i + 1) % rim.length]
    lengths.push(lengths[i] + Math.hypot(c[0] - a[0], c[1] - a[1]))
  }
  const total = lengths[lengths.length - 1], posts = Math.round(total / 2.68), interval = total / posts
  const dark = 0x404842, cap = 0x686c5e
  let edge = 0, previous = rim[0]
  for (let i = 0; i <= posts; i++) {
    const d = Math.min(i * interval, total)
    while (edge + 1 < rim.length && lengths[edge + 1] < d) edge++
    const t = (d - lengths[edge]) / (lengths[edge + 1] - lengths[edge]), a = rim[edge], c = rim[(edge + 1) % rim.length]
    const p: Point = [T.MathUtils.lerp(a[0], c[0], t), T.MathUtils.lerp(a[1], c[1], t)]
    const [x, z] = p, y = groundHeight(x, z)
    const gap = [hut, steps].some(k => (k[0] - x) ** 2 + (k[1] - z) ** 2 < 3.1 ** 2)
    if (!gap && i < posts) {
      b.pole(x, y + .365, z, .039, .73, .039, dark)
      b.disk(x, y + .735, z, .043, .023, .043, cap)
    }
    const u = p[0] - previous[0], v = p[1] - previous[1], length = Math.hypot(u, v), yaw = -Math.atan2(v, u)
    if (i && !gap && ![hut, steps].some(k => (k[0] - previous[0]) ** 2 + (k[1] - previous[1]) ** 2 < 3.1 ** 2)) {
      for (let j = 0; j < 6; j++) {
        const t = (j + .5) / 6, px = previous[0] + u * t, pz = previous[1] + v * t
        const sag = .68 * t * (1 - t), roll = Math.atan(-.68 * (1 - 2 * t) / length)
        b.box(px, groundHeight(px, pz) + .652 - sag, pz, length / 6 / Math.cos(roll) + .012, .027, .027, dark, yaw, roll)
      }
    }
    previous = p
  }

  // Visible maintenance steps opposite the hill, and the small pale metal-roofed landing.
  for (const [landmark, isHut] of [[hut, true], [steps, false]] as const) {
    let distance = Infinity, at = rim[0], turn = 0
    for (let i = 0; i < rim.length; i++) {
      const [x, z] = rim[i], [u, v] = rim[(i + 1) % rim.length], dx = u - x, dz = v - z
      const t = Math.max(0, Math.min(1, ((landmark[0] - x) * dx + (landmark[1] - z) * dz) / (dx * dx + dz * dz)))
      const a = x + dx * t, c = z + dz * t, d = (landmark[0] - a) ** 2 + (landmark[1] - c) ** 2
      if (d >= distance) continue
      at = [a, c]; distance = d; turn = -Math.atan2(dz, dx)
    }
    const f = { at, turn, size: [0, 0] as Point }
    // INWARD is whichever side points toward the basin's interior at this bank.
    const [x, z] = world(0, 1, f), inside = (x - at[0]) * (pineBank.at[0] - at[0]) + (z - at[1]) * (pineBank.at[1] - at[1]) > 0 ? 1 : -1
    if (isHut) {
      const [x, z] = world(0, inside * 1.28, f)
      b.box(x, pineBankWaterY + .135, z, 3.7, .17, 3.4, 0x7e7863, turn)
      for (const dx of [-1.65, 1.65]) for (const d of [.0, 2.72]) {
        const [x, z] = world(dx, inside * d, f); b.box(x, .32, z, .12, 1.98, .12, 0x55594c, turn)
      }
      for (let k = 0; k < 12; k++) {
        const [x, z] = world((k - 5.5) * .37, inside * 1.22, f)
        b.box(x, 1.5 + k % 2 * .019, z, 3.75, .065, .372, k % 2 ? 0xa7b9b6 : 0xb0c1bc, turn + Math.PI / 2, inside * .11)
      }
    } else for (let j = 0; j < 5; j++) {
      const [x, z] = world(0, inside * (.13 + j * .38), f)
      b.box(x, .065 - j * .145, z, 2.92, .174, .40, j % 2 ? 0xa9a48c : 0xb9b19b, turn)
    }
  }

  for (const index of [1, 3, 6, 8]) {
    const [x, z] = pinePromenade[index], [a, c] = pinePromenade[index + 1]
    const yaw = Math.atan2(x - a, z - c), tr = { at: [x, z] as Point, size: [0, 0] as Point, turn: yaw }
    const [u, v] = world(2.6, .25, tr), height = groundHeight(u, v)
    b.box(u, height + .43, v, .49, .126, 1.66, 0xc2bdad, yaw)
    for (const s of [-.54, .54]) {
      const [x, z] = world(2.6, .25 + s, tr); b.box(x, height + .226, z, .4, .42, .139, 0xa29f90, yaw)
    }
  }
}

export function pinePads(scene: T.Scene) {
  const geometry = new T.CircleGeometry(1, 8, .29, 2 * Math.PI - .58).rotateX(-Math.PI / 2)
  const material = new T.MeshLambertMaterial(), obj = new T.Object3D(), color = new T.Color()
  const palette = [0x7e8848, 0x927c50, 0x61793d, 0x9ba268]
  const inlets: Ring = [[321, 442], [348, 440], [376, 436], [398, 452], [370, 492], [333, 532],
    [314, 560], [297, 578], [273, 592], [253, 607], [247, 574], [272, 520], [295, 502]]
  const scattered = 125, clusters = scattered + inlets.length, leavesPerCluster = 25
  const leaves = new T.InstancedMesh(geometry, material, clusters * leavesPerCluster)
  const flowers = new T.InstancedMesh(geometry, material, clusters * 3)
  const f = pineBank
  let count = 0, blooms = 0
  for (let i = 0; i < clusters; i++) {
    const inlet = i >= scattered
    const [a, c] = inlet ? fromTopview(inlets[i - scattered]) :
      world(Math.sin(i * 27.14) * .47 * f.size[0], Math.sin(i * 16.18) * .49 * f.size[1], f)
    if (!inLake(a, c, f, -2.1)) continue
    const leafCount = inlet ? 19 + i % 7 : 7 + i % 9
    for (let j = 0; j < leafCount; j++) {
      const angle = j * 2.39996 + i, radius = (inlet ? .37 + i % 4 * .052 : .21 + i % 4 * .059) * Math.sqrt(j)
      const x = a + radius * Math.cos(angle), z = c + radius * Math.sin(angle)
      if (!inLake(x, z, f, -pineBankWidth - .22)) continue
      const r = .14 + (j * 11 + i * 31) % 17 * .013
      obj.position.set(x, pineBankWaterY + .022 + (j % 3) * .007, z)
      obj.rotation.y = angle; obj.scale.set(r, 1, r * .84); obj.updateMatrix()
      leaves.setMatrixAt(count, obj.matrix); leaves.setColorAt(count++, color.setHex(palette[(i + j) % 4]))
      if ((i + j * 3) % 8 < 2 && j < 8) {
        obj.position.y += .056 + j % 3 * .017
        obj.scale.set(r * .42, 1, r * .42); obj.updateMatrix()
        flowers.setMatrixAt(blooms, obj.matrix); flowers.setColorAt(blooms++, color.setHex(j % 3 ? 0xdcc8b3 : 0xbfa5a9))
      }
    }
  }
  leaves.userData.walkSurface = false; flowers.userData.walkSurface = false
  leaves.count = count; leaves.computeBoundingSphere(); leaves.matrixAutoUpdate = false; leaves.name = 'Hồ Súng — lá súng'; scene.add(leaves)
  flowers.count = blooms; flowers.computeBoundingSphere(); flowers.matrixAutoUpdate = false; flowers.name = 'Hồ Súng — flowers'; scene.add(flowers)
  return () => { leaves.removeFromParent(); flowers.removeFromParent(); leaves.dispose(); flowers.dispose(); geometry.dispose(); material.dispose() }
}

export function pineTurf() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#e4ead8'; ctx.fillRect(0, 0, 128, 128)
  let seed = 21811
  const sample = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 }
  for (let i = 0; i < 1900; i++) {
    const x = sample() * 128, y = sample() * 128, h = 1 + sample() * 4
    ctx.strokeStyle = ['#aeb18d', '#c5c9a5', '#f2eed5', '#c1cc9f', '#d7e0be'][i % 5]
    ctx.beginPath()
    ctx.moveTo(x, y); ctx.lineTo(x + (sample() - .5) * 3, y - h); ctx.stroke()
  }
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 4
  const material = sceneryMaterial.clone()
  material.map = map
  return material
}

/** Shoreline proxy in two atlas bands. World-space projection in the water shader supplies parallax without a mirror pass. */
export function pineReflection() {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const drawTree = (u: number, v: number, size: number, i: number, canopy: boolean) => {
    const x = (u + 72) / 144 * 512, y = v < 0 ? 64 : 128, h = size * 64 / 18
    ctx.fillStyle = '#716745'; ctx.fillRect(x - .6, y - h * .69, 1.2, h * .69)
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = ['#435338', '#4e6239', '#566940', '#53643d'][(i + j) % 4]
      if (canopy) {
        ctx.beginPath(); ctx.ellipse(x + Math.sin(i + j * 2.1) * h * .17, y - h * (.61 + j * .045),
          h * (.15 + .03 * (j % 2)), h * .16, 0, 0, Math.PI * 2); ctx.fill()
        continue
      }
      const f = .97 - j * .117, w = h * (.025 + .029 * j)
      ctx.beginPath(); ctx.moveTo(x + Math.sin(i * 4.2 + j) * 1.7, y - h * f)
      ctx.lineTo(x + w * 1.05, y - h * (f - .17)); ctx.lineTo(x - w, y - h * (f - .18)); ctx.fill()
    }
  }
  for (const dorm of buildings.filter(b => b.style === 'dorm')) {
    const [u, v] = local(...dorm.at, pineBank)
    if (Math.abs(u) > 85 || Math.abs(v) > 62) continue
    const x = (u + 72) / 144 * 512, y = v < 0 ? 64 : 128
    ctx.fillStyle = '#acb0a0'; ctx.fillRect(x - 31, y - 54, 62, 54)
    ctx.fillStyle = '#b77c53'; ctx.fillRect(x - 24, y - 52, 13, 48)
    ctx.fillStyle = '#666e5f'
    for (let j = 0; j < 4; j++) ctx.fillRect(x - 4, y - 12 - j * 10, 29, 2)
  }
  for (const [i, p] of grove.entries()) {
    const [u, v] = local(p.x, p.z, pineBank)
    drawTree(u, v, p.size, i, p.canopy)
  }
  for (const { id, at, size, seed, species } of landscapeTrees()) {
    if (!id.startsWith('pine')) continue
    const [u, v] = local(...at, pineBank)
    if (Math.abs(v) < 39) drawTree(u, v, size, seed, species === 'canopy')
  }
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.generateMipmaps = false; map.minFilter = T.LinearFilter
  return map
}
