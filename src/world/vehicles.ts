import * as T from 'three'
import { disposeInstances, instanceModel, type ModelScope, type Placement } from '../assets/models'
import { groundHeight, parkedVehicles } from './campus-layout'
import { atmosphere } from './day-night'
import type { VehicleKind } from './vehicle-layout'

type Part = { mesh: T.InstancedMesh; matrices: Float32Array; colors?: Float32Array }
type Batch = {
  near: T.Group; far: T.Group; x: number; z: number; nearRange: number; farRange: number;
  parts?: { placements: readonly Placement[]; levels: Uint8Array; near: Part[]; far: Part[] };
}
const twoWheelers: Partial<Record<VehicleKind, true>> = { scooter: true, underbone: true, bicycle: true }
const paint = 'Vehicle paint'

// Reflect the active sky colors without a cube capture, transparency or a transmission pass.
const skyGlazing: T.Material['onBeforeCompile'] = shader => {
  shader.uniforms.vehicleZenith = atmosphere.zenith
  shader.uniforms.vehicleHorizon = atmosphere.horizon
  shader.fragmentShader = `uniform vec3 vehicleZenith, vehicleHorizon;\n${shader.fragmentShader}`
    .replace('#include <opaque_fragment>', `
      vec3 driverView = normalize(vViewPosition);
      vec3 mirrored = inverseTransformDirection(reflect(-driverView, normal), viewMatrix);
      float sky = smoothstep(-.12, .62, mirrored.y);
      float edge = 1.0 - saturate(dot(normal, driverView));
      outgoingLight += mix(vehicleHorizon, vehicleZenith, sky) * (.037 + .15 * edge * edge) * (.45 + .55 * sky);
      #include <opaque_fragment>`)
}

function packingSources(group: T.Group) {
  return group.children.map(node => {
    const mesh = node as T.InstancedMesh
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor?.setUsage(T.DynamicDrawUsage)
    return { mesh, matrices: new Float32Array(mesh.instanceMatrix.array),
      colors: mesh.instanceColor ? new Float32Array(mesh.instanceColor.array) : undefined }
  })
}

function packLevel(parts: readonly Part[], levels: Uint8Array, level: number) {
  for (const { mesh, matrices, colors } of parts) {
    const buffer = mesh.instanceMatrix.array, tint = mesh.instanceColor?.array
    let count = 0
    for (let i = 0; i < levels.length; i++) {
      if (levels[i] !== level) continue
      for (let k = 0; k < 16; k++) buffer[16 * count + k] = matrices[16 * i + k]
      if (colors && tint) for (let k = 0; k < 3; k++) tint[3 * count + k] = colors[3 * i + k]
      count++
    }
    mesh.count = count
    if (count) {
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
  }
}

export function buildVehicles(scene: T.Scene, models: ModelScope,
  shade: (x: number, y: number, z: number, width: number, depth: number, yaw: number) => void) {
  const cells = new Map<VehicleKind, Map<string, Placement[]>>()
  for (const { kind, at: [x, z], turn: yaw, color, lift, footprint } of parkedVehicles) {
    let tiles = cells.get(kind)
    if (!tiles) cells.set(kind, tiles = new Map())
    const width = 30
    const cell = `${Math.floor(x / width)}/${Math.floor(z / width)}`
    let placements = tiles.get(cell)
    if (!placements) tiles.set(cell, placements = [])
    const y = groundHeight(x, z) + lift
    placements.push({ x, y, z, yaw, paint: { [paint]: color } })
    const { at: [cx, cz], size: [w, length] } = footprint
    shade(cx, y + .006, cz, w * .57, length * .49, yaw)
  }

  const batches = new Set<Batch>()
  const matte = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  let eyeX = Infinity, eyeZ = Infinity, aerial = true
  function update({ near, far, x, z, nearRange, farRange, parts }: Batch) {
    const d2 = (eyeX - x) ** 2 + (eyeZ - z) ** 2
    if (!aerial && d2 >= farRange ** 2) {
      near.visible = far.visible = false
      return
    }
    if (!parts) {
      near.visible = !aerial && d2 < (nearRange + (near.visible ? 2.5 : 0)) ** 2
      far.visible = !near.visible
      return
    }
    // Pack the close bikes into the same tile draw. Do not promote a full 30 m row
    // just because one bike is close enough; only upload when membership changes.
    let dirty = false, visibleNear = false, visibleFar = false
    const { levels, placements } = parts
    for (let i = 0; i < levels.length; i++) {
      const { x: px, z: pz } = placements[i]
      const close = !aerial && (eyeX - px) ** 2 + (eyeZ - pz) ** 2 < (nearRange + (levels[i] ? 1.5 : 0)) ** 2
      if (close) visibleNear = true
      else visibleFar = true
      if (+close !== levels[i]) { levels[i] = +close; dirty = true }
    }
    near.visible = visibleNear; far.visible = visibleFar
    if (dirty) { packLevel(parts.near, levels, 1); packLevel(parts.far, levels, 0) }
  }

  for (const [kind, tiles] of cells) {
    const name = kind === 'orange-shuttle' ? kind : `vehicle-${kind}`
    const bike = twoWheelers[kind]
    models.use([name], ([model]) => {
      model.traverse(node => {
        const material = (node as T.Mesh).material
        if (material instanceof T.MeshStandardMaterial && material.name === 'Vehicle glass') material.onBeforeCompile = skyGlazing
      })
      const detailed = model.getObjectByName('VehicleNear') as T.Group
      const simplified = model.getObjectByName('VehicleFar') as T.Group
      const mounted: Batch[] = []
      for (const placements of tiles.values()) {
        const near = instanceModel(detailed, placements), far = instanceModel(simplified, placements)
        for (const node of far.children) (node as T.InstancedMesh).material = matte
        for (const node of near.children) {
          const part = node as T.InstancedMesh
          if ((part.material as T.Material).name === 'Vehicle trim') part.material = matte
        }
        near.name = `${name} near instances`; far.name = `${name} far instances`
        near.matrixAutoUpdate = far.matrixAutoUpdate = false
        near.visible = false
        const bounds = new T.Box3().setFromObject(near)
        const x = (bounds.min.x + bounds.max.x) / 2, z = (bounds.min.z + bounds.max.z) / 2
        const radius = .5 * Math.hypot(bounds.max.x - bounds.min.x, bounds.max.z - bounds.min.z)
        const batch = { near, far, x, z, nearRange: bike ? 6.5 : 27 + radius, farRange: (bike ? 100 : 154) + radius,
          parts: bike ? { placements, levels: new Uint8Array(placements.length), near: packingSources(near), far: packingSources(far) } : undefined }
        scene.add(near, far); batches.add(batch); mounted.push(batch); update(batch)
      }
      return () => {
        for (const batch of mounted) {
          batches.delete(batch); disposeInstances(batch.near); disposeInstances(batch.far)
        }
      }
    })
  }

  return {
    update(camera: T.Vector3, overhead: boolean) {
      if (overhead === aerial && (eyeX - camera.x) ** 2 + (eyeZ - camera.z) ** 2 < 1) return
      eyeX = camera.x; eyeZ = camera.z; aerial = overhead
      for (const batch of batches) update(batch)
    },
    dispose() { matte.dispose() },
  }
}
