import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const cache = new Map<string, { refs: number; load: Promise<T.Group | null> }>()

function disposeTemplate(template: T.Group) {
  const geometries = new Set<T.BufferGeometry>(), materials = new Set<T.Material>(), textures = new Set<T.Texture>()
  template.traverse(node => {
    const mesh = node as T.Mesh
    if (!mesh.isMesh) return
    geometries.add(mesh.geometry)
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(material)
  })
  for (const material of materials) {
    for (const value of Object.values(material)) if (value?.isTexture) textures.add(value)
    material.dispose()
  }
  for (const texture of textures) texture.dispose()
  for (const geometry of geometries) geometry.dispose()
}

/** Holds one cache reference per model URL, until the owning scene is disposed. */
export class ModelScope {
  #held = new Set<string>()
  #pending = new Set<Promise<void>>()
  #unmount = new Set<() => void>()
  #disposed = false

  #get(name: string) {
    const url = `${import.meta.env.BASE_URL}models/${name}.glb`
    let entry = cache.get(url)
    if (!entry) {
      const load = loader.loadAsync(url).then(gltf => gltf.scene).catch((error: unknown) => {
        console.warn(`Không tải được mô hình ${url}; giữ cảnh dựng sẵn.`, error)
        return null
      })
      cache.set(url, entry = { refs: 0, load })
    }
    if (!this.#held.has(url)) { this.#held.add(url); entry.refs++ }
    return entry.load
  }

  use(names: readonly string[], mount: (models: T.Group[]) => () => void) {
    if (this.#disposed) return
    const pending = Promise.all(names.map(name => this.#get(name))).then(models => {
      if (!this.#disposed && models.every(model => model !== null)) this.#unmount.add(mount(models))
    }).catch((error: unknown) => console.warn(`Không thể đặt mô hình ${names.join(', ')}; giữ cảnh dựng sẵn.`, error))
    this.#pending.add(pending)
    void pending.then(() => this.#pending.delete(pending))
  }

  attach(name: string, anchor: T.Object3D, fallback?: T.Object3D) {
    this.use([name], ([model]) => {
      const copy = model.clone(true)
      anchor.add(copy)
      if (fallback) fallback.visible = false
      return () => { copy.removeFromParent(); if (fallback) fallback.visible = true }
    })
  }

  ready() { return Promise.all(this.#pending) }

  dispose() {
    if (this.#disposed) return
    this.#disposed = true
    for (const remove of this.#unmount) remove()
    this.#unmount.clear()
    this.#pending.clear()
    for (const url of this.#held) {
      const entry = cache.get(url)!
      if (--entry.refs !== 0) continue
      cache.delete(url)
      void entry.load.then(model => { if (model) disposeTemplate(model) })
    }
    this.#held.clear()
  }
}

export type Placement = {
  x: number; y: number; z: number; yaw: number
  size?: number | readonly [number, number, number]; tint?: number
  paint?: Readonly<Record<string, number>>
}

/** Bake the glTF node transform into the instance matrix, not into quantized geometry. */
export function instanceModel(source: T.Group, placements: readonly Placement[], material?: T.Material) {
  const batch = new T.Group(), matrix = new T.Matrix4(), transform = new T.Object3D(), color = new T.Color()
  source.updateMatrixWorld(true)
  source.traverse(node => {
    const mesh = node as T.Mesh
    if (!mesh.isMesh) return
    const instances = new T.InstancedMesh(mesh.geometry, material ?? mesh.material, placements.length)
    instances.name = mesh.name
    const finish = mesh.material instanceof T.MeshStandardMaterial ? mesh.material : undefined
    for (let i = 0; i < placements.length; i++) {
      const { x, y, z, yaw, size = 1, tint, paint } = placements[i]
      transform.position.set(x, y, z); transform.rotation.y = yaw
      if (typeof size === 'number') transform.scale.setScalar(size)
      else transform.scale.set(...size)
      transform.updateMatrix()
      instances.setMatrixAt(i, matrix.multiplyMatrices(transform.matrix, mesh.matrixWorld))
      const painted = finish && paint?.[finish.name]
      if (finish && painted !== undefined) {
        const base = finish.color
        color.setHex(painted)
        instances.setColorAt(i, color.setRGB(color.r / base.r, color.g / base.g, color.b / base.b))
      } else if (tint !== undefined) instances.setColorAt(i, color.setScalar(tint))
    }
    instances.computeBoundingSphere()
    batch.add(instances)
  })
  return batch
}

export function disposeInstances(batch: T.Group) {
  batch.traverse(node => { if (node instanceof T.InstancedMesh) node.dispose() })
  batch.removeFromParent()
}
