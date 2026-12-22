import * as T from 'three'

// Visible walk surfaces under an avatar's soles. Collision heights (walkHeight,
// floorHeight) stay authoritative for gameplay and the server. The rendered
// ground can differ: avenue brick sits 47 mm above it, lawn 26 mm below, and
// the Delta library stair draws instanced treads over a collision ramp.
// Upward-facing triangles of opaque static meshes (static instances included)
// are binned once into a 1 m grid, so a sole query tests only a few triangles
// instead of raycasting the scene.
const below = .4, above = .26, upward = .7
// Large terrain and plaza triangles go to a coarse grid instead of thousands of fine cells.
const fine = 1, coarse = 32, coarseOffset = 2 ** 33
// Rejection uses collision sampled every 25 cm (ramps rise up to 0.53 m per metre)
// and a margin that also covers the 155 mm canteen doorstep.
const groundCell = .25, margin = .25
const key = (ix: number, iz: number) => (ix + 32768) * 65536 + iz + 32768
// Triangles (9 floats each) from one indexing slice of a mesh, stored once. A cell
// lists references `slice * perSlice + triangle`, grouped by slice.
type Slice = { mesh: T.Mesh; triangles: Float32Array }
const perSlice = 2 ** 22
type Pending = { mesh: T.Mesh; instance: number; start: number }

function opaque(material: T.Material) {
  return material.visible && !material.transparent && material.depthWrite && material.side !== T.BackSide
}

export class WalkSurface {
  private readonly cells = new Map<number, number[]>()
  private readonly slices: Slice[] = []
  private readonly seen = new WeakSet<T.Mesh>()
  private readonly grounds = new Map<number, number>()
  private readonly queue: Pending[] = []
  private scannedAt = -Infinity
  private readonly a = new T.Vector3()
  private readonly b = new T.Vector3()
  private readonly c = new T.Vector3()
  private readonly matrix = new T.Matrix4()
  private readonly sphere = new T.Sphere()

  constructor(readonly root: T.Object3D, readonly collision: (x: number, z: number, feet?: number) => number) {}

  /** Index meshes added since the last scan (GLB loads, canteen halls) within a time budget, nearest to (x, z) first. */
  update(now: number, x: number, z: number, budget = 2) {
    if (!this.queue.length && now - this.scannedAt > 1) {
      this.scannedAt = now
      this.scan(this.root)
      const distance = new Map(this.queue.map(({ mesh }) => {
        const { geometry } = mesh
        if (!geometry.boundingSphere) geometry.computeBoundingSphere()
        const sphere = geometry.boundingSphere!.clone().applyMatrix4(mesh.matrixWorld)
        return [mesh, Math.hypot(sphere.center.x - x, sphere.center.z - z) - sphere.radius]
      }))
      this.queue.sort((p, q) => distance.get(q.mesh)! - distance.get(p.mesh)!)
    }
    const end = performance.now() + budget
    while (this.queue.length && performance.now() < end) {
      const job = this.queue[this.queue.length - 1]
      if (this.index(job, end)) this.queue.pop()
      // The collision samples serve only to reject triangles while indexing.
      if (!this.queue.length) this.grounds.clear()
    }
  }

  /** Highest visible surface within the band around collision; collision where nothing is drawn yet. */
  height(x: number, z: number) {
    const base = this.collision(x, z), y = this.under(x, z, base)
    return y === -Infinity ? base : y
  }

  /**
   * Heights under a cluster of nearby points (one shoe): `out[i]` lies under
   * (`xz[2i]`, `xz[2i + 1]`). The band follows the collision at the first point.
   */
  heights(xz: readonly number[], out: number[], feet?: number) {
    const base = this.collision(xz[0], xz[1], feet)
    for (let i = 0; i < xz.length; i += 2) {
      const y = this.under(xz[i], xz[i + 1], base)
      out[i >> 1] = y === -Infinity ? this.collision(xz[i], xz[i + 1], feet) : y
    }
  }

  private under(x: number, z: number, base: number) {
    const best = this.highest(this.cells.get(key(Math.floor(x / fine), Math.floor(z / fine))), x, z, base, -Infinity)
    return this.highest(this.cells.get(coarseOffset + key(Math.floor(x / coarse), Math.floor(z / coarse))), x, z, base, best)
  }

  private highest(list: number[] | undefined, x: number, z: number, base: number, best: number) {
    let slice = -1, t: Float32Array | undefined
    if (list) for (const ref of list) {
      const owner = Math.floor(ref / perSlice)
      if (owner !== slice) {
        slice = owner
        t = this.shown(this.slices[owner].mesh) ? this.slices[owner].triangles : undefined
      }
      if (!t) continue
      const i = 9 * (ref - owner * perSlice)
      const ax = t[i], az = t[i + 2], bx = t[i + 3] - ax, bz = t[i + 5] - az, cx = t[i + 6] - ax, cz = t[i + 8] - az
      const px = x - ax, pz = z - az, d = bx * cz - bz * cx
      const u = (px * cz - pz * cx) / d, v = (bx * pz - bz * px) / d
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
      const y = t[i + 1] + u * (t[i + 4] - t[i + 1]) + v * (t[i + 7] - t[i + 1])
      if (y > best && y >= base - below && y <= base + above) best = y
    }
    return best
  }

  // Collision height at the centre of a 25 cm cell, for the index's coarse rejection.
  private cellGround(x: number, z: number) {
    const ix = Math.floor(x / groundCell), iz = Math.floor(z / groundCell), k = key(ix, iz)
    let ground = this.grounds.get(k)
    if (ground === undefined) this.grounds.set(k, ground = this.collision((ix + .5) * groundCell, (iz + .5) * groundCell))
    return ground
  }

  private shown(mesh: T.Object3D) {
    for (let node: T.Object3D | null = mesh; node !== this.root; node = node.parent) if (!node?.visible) return false
    return true
  }

  private scan(node: T.Object3D) {
    // Scene builders opt out decorative meshes or a whole subtree.
    if (node.userData.walkSurface === false) return
    const mesh = node as T.Mesh
    // Animals, vehicles and swapped tree LODs rewrite their instances every frame: never ground.
    const moving = (mesh as T.InstancedMesh).isInstancedMesh && (mesh as T.InstancedMesh).instanceMatrix.usage === T.DynamicDrawUsage
    if (mesh.isMesh && !moving && !(mesh as T.SkinnedMesh).isSkinnedMesh && !this.seen.has(mesh) && mesh.geometry.attributes.position) {
      this.seen.add(mesh)
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      if (materials.some(opaque)) {
        mesh.updateWorldMatrix(true, false)
        this.queue.push({ mesh, instance: 0, start: 0 })
      }
    }
    for (const child of node.children) this.scan(child)
  }

  private index(job: Pending, end: number) {
    const { mesh } = job, geometry = mesh.geometry, position = geometry.attributes.position as T.BufferAttribute
    const instanced = (mesh as T.InstancedMesh).isInstancedMesh ? mesh as T.InstancedMesh : undefined
    const indices = geometry.index, count = indices ? indices.count : position.count
    const materials = Array.isArray(mesh.material) ? mesh.material : undefined
    const { a, b, c, matrix, sphere } = this
    const local = new Map<number, number[]>(), block: number[] = []
    if (instanced && !geometry.boundingSphere) geometry.computeBoundingSphere()
    for (; job.instance < (instanced ? instanced.count : 1); job.instance++, job.start = 0) {
      if (instanced) {
        instanced.getMatrixAt(job.instance, matrix)
        matrix.premultiply(mesh.matrixWorld)
        // Skip whole instances (crowns, lamp heads) that cannot reach the walk height.
        sphere.copy(geometry.boundingSphere!).applyMatrix4(matrix)
        const ground = this.cellGround(sphere.center.x, sphere.center.z)
        if (sphere.center.y - sphere.radius > ground + above + margin || sphere.center.y + sphere.radius < ground - below - margin) continue
      } else matrix.copy(mesh.matrixWorld)
      let i = job.start
      for (; i < count; i += 3) {
        if ((i & 4095) === 0 && i > job.start && performance.now() > end) break
        if (materials) {
          const group = geometry.groups.find(g => i >= g.start && i < g.start + g.count)
          if (!group || !opaque(materials[group.materialIndex ?? 0])) continue
        } else if (!opaque(mesh.material as T.Material)) continue
        const ia = indices ? indices.getX(i) : i, ib = indices ? indices.getX(i + 1) : i + 1, ic = indices ? indices.getX(i + 2) : i + 2
        a.fromBufferAttribute(position, ia).applyMatrix4(matrix)
        b.fromBufferAttribute(position, ib).applyMatrix4(matrix)
        c.fromBufferAttribute(position, ic).applyMatrix4(matrix)
        const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
        const length = Math.hypot(nx, ny, nz)
        // Either winding: a floor drawn double-sided may face down in the buffer.
        if (!length || Math.abs(ny) < upward * length) continue
        // Skip canopies, roofs and lake beds: no part of the triangle lies near the walk height.
        const ga = this.cellGround(a.x, a.z), gb = this.cellGround(b.x, b.z), gc = this.cellGround(c.x, c.z)
        if (!mesh.userData.stackedFloor && (Math.max(a.y, b.y, c.y) < Math.min(ga, gb, gc) - below - margin || Math.min(a.y, b.y, c.y) > Math.max(ga, gb, gc) + above + margin)) continue
        const minX = Math.min(a.x, b.x, c.x), maxX = Math.max(a.x, b.x, c.x), minZ = Math.min(a.z, b.z, c.z), maxZ = Math.max(a.z, b.z, c.z)
        const size = (maxX - minX) * (maxZ - minZ) > 64 ? coarse : fine, offset = size === fine ? 0 : coarseOffset
        // A triangle ending on a cell boundary (terrain grids) stays out of the next cell.
        const x0 = Math.floor(minX / size), z0 = Math.floor(minZ / size)
        const x1 = Math.max(x0, Math.ceil(maxX / size) - 1), z1 = Math.max(z0, Math.ceil(maxZ / size) - 1)
        for (let ix = x0; ix <= x1; ix++) for (let iz = z0; iz <= z1; iz++) {
          const k = offset + key(ix, iz)
          let list = local.get(k)
          if (!list) local.set(k, list = [])
          list.push(block.length / 9)
        }
        block.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
      }
      if (i < count) { job.start = i; break }
      if (performance.now() > end) { job.instance++; job.start = 0; break }
    }
    if (block.length) {
      const offset = this.slices.length * perSlice
      this.slices.push({ mesh, triangles: new Float32Array(block) })
      for (const [k, picks] of local) {
        let refs = this.cells.get(k)
        if (!refs) this.cells.set(k, refs = [])
        for (const pick of picks) refs.push(offset + pick)
      }
    }
    return job.instance >= (instanced ? instanced.count : 1)
  }
}
