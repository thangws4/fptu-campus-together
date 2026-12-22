import * as T from 'three'
import { groundHeight, world, type Footprint } from './campus-layout'
import { pbrMaterial } from './materials'

export function hillStones(scene: T.Scene) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const color = new T.Color()
  const palette = [0x8d8178, 0x958879, 0x82796b, 0x958778]
  const corners = [[-.42, -.5], [-.5, -.33], [-.5, .34], [-.35, .5], [.36, .5], [.5, .36], [.5, -.39], [.36, -.5]]
  const geometry = new T.BufferGeometry()
  const material = pbrMaterial('paving', { vertexColors: true })
  const mesh = new T.Mesh(geometry, material)
  return {
    add(frame: Footprint, width: number, depth: number, seed: number) {
      const [x, z] = frame.at
      const start = positions.length / 3
      color.setHex(palette[Math.floor(seed) % palette.length])
      positions.push(x, groundHeight(x, z) + .019, z); colors.push(color.r, color.g, color.b)
      for (const [i, [u, v]] of corners.entries()) {
        const k = .85 + .16 * Math.sin(i * 3.27 + seed * 2.15) ** 2
        const [px, pz] = world(u * width * k, v * depth * k, frame)
        positions.push(px, groundHeight(px, pz) + .009, pz); colors.push(color.r * k, color.g * k, color.b * k)
        indices.push(start, start + 1 + i, start + 1 + (i + 1) % corners.length)
      }
    },
    finish() {
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geometry.setIndex(indices); geometry.computeVertexNormals()
      mesh.name = 'Đồi Tùng — inset stepping stones'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false
      scene.add(mesh)
    },
    dispose() {
      mesh.removeFromParent(); geometry.dispose(); material.dispose()
    },
  }
}
