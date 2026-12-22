import * as T from 'three'
import { frontPlaza, parkingGate, world, groundHeight } from './campus-layout'
import { landscapeRows, landscapeTrees, planterKerb, rowSamples, rowSegments, understorey, type HedgeRow, type HedgeStyle } from './landscape-layout'
import { ticketGatePalms } from './buildings/site-fixtures'
import type { Plant } from './campus'

type LandscapeBatch = {
  box(x: number, y: number, z: number, width: number, height: number, depth: number, color: number, yaw?: number): void
  ball(x: number, y: number, z: number, width: number, height: number, depth: number, color: number, yaw?: number): void
}
// Body and highlight leaf colours per style. All rows share the batch's instanced
// sphere and box, so a new hedge adds instances, not draw calls.
const hedgeColors: Record<HedgeStyle, readonly [number, number]> = {
  'low-boxwood': [0x496d32, 0x55783a],
  flowering: [0x56773a, 0x668744],
  duranta: [0x7c9d34, 0x95b444],
  'court-wall': [0x3f6630, 0x4e7a37],
  'shrub-bed': [0x4b7432, 0x62893c],
}
const flowerColors = [0xe4a04d, 0xd87971, 0xe9c66a, 0xd8e29b] as const

function hedgeRow(b: LandscapeBatch, row: HedgeRow, seed: number) {
  const [color, leaf] = hedgeColors[row.style]
  // Tall walls are stacked in tiers, broad beds split into several cushions across.
  const tiers = Math.max(1, Math.round(row.height / .95)), across = Math.max(1, Math.round(row.width / 1.25))
  const kerb = row.planter ? planterKerb.height : 0
  for (const [a, c] of rowSegments(row)) {
    const dx = c[0] - a[0], dz = c[1] - a[1], length = Math.hypot(dx, dz)
    if (length < .05) continue
    const yaw = -Math.atan2(dz, dx), nx = dz / length, nz = -dx / length
    const middle = groundHeight(a[0] + dx / 2, a[1] + dz / 2)
    if (row.planter) {
      // Concrete kerb with a soil top, like the palm beds of the front plaza.
      const outer = row.width + 2 * planterKerb.margin
      b.box(a[0] + dx / 2, middle + kerb / 2, a[1] + dz / 2, length + 2 * planterKerb.margin, kerb, outer, 0xb9ac95, yaw)
      b.box(a[0] + dx / 2, middle + kerb + .006, a[1] + dz / 2, length + .02, .012, row.width, 0x5d4a36, yaw)
    }
    // Overlapping low-poly cushions give a clipped hedge a soft, irregular crown.
    // The centreline remains the collision envelope used by landscapeCollision.
    const count = Math.max(2, Math.ceil(length / .72)), pitch = length / count
    for (let i = 0; i < count; i++) {
      // End cushions stop flush with the segment ends, so path cuts stay clear.
      const reach = Math.min(length / 2, pitch * .78), t = Math.min(Math.max((i + .5) * pitch, reach), length - reach) / length
      const x = a[0] + dx * t, z = a[1] + dz * t
      const base = (row.planter ? middle : groundHeight(x, z)) + kerb
      for (let k = 0; k < across; k++) {
        const phase = (seed + i * 13 + k * 5) % 7, offset = (k - (across - 1) / 2) * row.width / across
        const width = row.width / across * (across > 1 ? 1.28 : 1) * (.82 + (phase % 4) * .045)
        // Cushions overlap along the row so the trimmed face reads as one continuous hedge.
        const along = Math.min(Math.max(width, pitch * 1.55), length)
        const crown = row.height * (.84 + (phase % 3) * .055)
        const px = x + nx * offset, pz = z + nz * offset
        for (let tier = 0; tier < tiers; tier++) {
          const h = crown / tiers, shrink = 1 - tier * .06
          b.ball(px, base + h * (tier + .5), pz, along * shrink, h * 1.16, width * shrink, color, yaw)
        }
        if ((i + k) % 2 === phase % 2) b.ball(px + nx * width * .18, base + crown * (1 - .27 / tiers),
          pz + nz * width * .18, width * .52, crown * .4 / tiers, width * .52, leaf, yaw)
      }
    }
    if (row.style !== 'flowering') continue
    const flowerCount = Math.max(1, Math.ceil(length / .55))
    for (let i = 0; i < flowerCount; i++) {
      const t = (i + .5) / flowerCount, px = a[0] + dx * t, pz = a[1] + dz * t, side = ((i * 7 + seed) % 5 - 2) / 5
      const py = (row.planter ? middle : groundHeight(px, pz)) + kerb + row.height * .99 + (i % 3) * .025
      const size = .2 + (i + seed) % 3 * .03
      b.ball(px + nx * side * row.width * .6, py, pz + nz * side * row.width * .6, size, size * .55, size,
        flowerColors[(i + seed) % flowerColors.length], yaw)
    }
  }
}

// Roadside trees with branching crowns above the parking bays (16R, 56B).
const avenueStands: Record<string, true> = { 'avenue-bay-trees': true, 'avenue-east-verge': true, 'avenue-west-trees': true }

export function buildLandscape(b: LandscapeBatch, plant: Plant) {
  for (const [x, z] of frontPlaza.palms) {
    b.box(x, .105, z, 1.38, .16, 1.38, 0xb9ac95, frontPlaza.turn)
    b.box(x, .19, z, 1.17, .025, 1.17, 0x685641, frontPlaza.turn)
  }
  for (const [u, v] of ticketGatePalms) {
    const [x, z] = world(u, v, parkingGate)
    b.box(x, .105, z, 1.16, .16, 1.16, 0xb9ac95, parkingGate.turn)
    b.box(x, .19, z, .98, .025, .98, 0x685641, parkingGate.turn)
  }
  let seed = 1400
  for (const row of landscapeRows) {
    if (row.kind === 'hedge') {
      hedgeRow(b, row, seed)
      seed += 17
      continue
    }
    const style = row.style === 'canopy' && avenueStands[row.id] ? 'avenue' : row.style
    for (const [i, [x, z]] of rowSamples(row).entries()) {
      const jitter = 1 + (((i * 17 + seed * 13) % 7) - 3) * .018
      plant(x, z, row.size * jitter, style, seed + i, groundHeight(x, z), false)
    }
    seed += 31
  }
  for (const { plants } of understorey) {
    for (const [i, { at: [x, z], size, kind, spread }] of plants.entries()) {
      plant(x, z, size, kind, seed + i * 7, groundHeight(x, z), false, spread ? { spread } : undefined)
    }
    seed += 31
  }
  for (const { at: [x, z], size, spread, seed, species, id } of landscapeTrees()) {
    const alpha = id === 'alpha-wall', bamboo = species === 'bamboo'
    if (bamboo && Math.hypot(x + 183, z - 82) < 12) {
      plant(x, z, size * .79, species, seed + 11, groundHeight(x, z), false, {
        spread: spread * 1.18, tint: .64, detail: 22, dynamicShadow: true,
      })
    }
    plant(x, z, size, species === 'canopy' && avenueStands[id] ? 'avenue' : species, seed, groundHeight(x, z), alpha, {
      spread, tint: bamboo ? .40 + seed % 9 * .023 : .36 + seed % 9 * .031,
      detail: alpha || bamboo ? 31 : id.startsWith('pine') ? 18 : 24,
      dynamicShadow: alpha || bamboo,
    })
  }
}

// Constrain even the tips of the longest bamboo sprays to the clump envelope.
export function fitCrown(name: string, source: T.Group) {
  if (name !== 'tree-bamboo-near') return { model: source, dispose() {} }
  const model = source.clone(), geometries: T.BufferGeometry[] = []
  const point = new T.Vector3(), inverse = new T.Matrix4()
  model.updateMatrixWorld(true)
  model.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return
    const geometry: T.BufferGeometry = mesh.geometry.clone()
    mesh.geometry = geometry
    geometries.push(geometry)
    const vertices = geometry.getAttribute('position')
    const positions = new T.Float32BufferAttribute(new Float32Array(vertices.count * 3), 3)
    inverse.copy(mesh.matrixWorld).invert()
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(mesh.matrixWorld)
      const reach = Math.min(1, .478 / Math.max(.001, Math.hypot(point.x, point.z)))
      point.x *= reach; point.z *= reach
      point.applyMatrix4(inverse)
      positions.setXYZ(i, point.x, point.y, point.z)
    }
    geometry.setAttribute('position', positions)
    // Accumulate face normals in float. Quantized glTF normals round the
    // cross products of the small bamboo blades down to zero.
    geometry.deleteAttribute('normal')
    geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere()
  })
  return { model, dispose() { for (const g of geometries) g.dispose() } }
}
