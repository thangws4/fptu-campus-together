import * as T from 'three'

export const sceneryCell = 80
export function sceneryCellKey(x: number, z: number) {
  return `${Math.floor(x / sceneryCell)},${Math.floor(z / sceneryCell)}`
}

export type ColoredPart = { geometry: T.BufferGeometry; matrix: T.Matrix4; tint?: number; color?: number }

/** Pack geometry with baked transforms and finishes, including normalized glTF attributes. */
export function bakeColored(parts: readonly ColoredPart[]) {
  let vertexCount = 0, indexCount = 0
  for (const { geometry } of parts) {
    vertexCount += geometry.attributes.position.count
    indexCount += geometry.index?.count ?? geometry.attributes.position.count
  }
  const positions = new Float32Array(vertexCount * 3), normals = new Float32Array(positions.length), colors = new Float32Array(positions.length)
  const indices = vertexCount <= 65536 ? new Uint16Array(indexCount) : new Uint32Array(indexCount)
  const vector = new T.Vector3(), normal = new T.Matrix3(), tint = new T.Color()
  let vertex = 0, cursor = 0
  for (const { geometry, matrix, tint: intensity, color } of parts) {
    const { position, normal: sourceNormal, color: sourceColor } = geometry.attributes
    const index = geometry.index, count = index?.count ?? position.count
    const flipped = matrix.determinant() < 0
    normal.getNormalMatrix(matrix)
    if (intensity === undefined) tint.setHex(color ?? 0xffffff)
    else tint.setScalar(intensity)
    for (let i = 0; i < position.count; i++) {
      const dest = (vertex + i) * 3
      vector.fromBufferAttribute(position, i).applyMatrix4(matrix).toArray(positions, dest)
      vector.fromBufferAttribute(sourceNormal, i).applyNormalMatrix(normal).toArray(normals, dest)
      colors[dest] = tint.r * (sourceColor?.getX(i) ?? 1)
      colors[dest + 1] = tint.g * (sourceColor?.getY(i) ?? 1)
      colors[dest + 2] = tint.b * (sourceColor?.getZ(i) ?? 1)
    }
    for (let i = 0; i < count; i += 3) {
      const second = i + (flipped ? 2 : 1), third = i + (flipped ? 1 : 2)
      indices[cursor++] = vertex + (index ? index.getX(i) : i)
      indices[cursor++] = vertex + (index ? index.getX(second) : second)
      indices[cursor++] = vertex + (index ? index.getX(third) : third)
    }
    vertex += position.count
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new T.BufferAttribute(normals, 3))
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  geometry.setIndex(new T.BufferAttribute(indices, 1))
  geometry.computeBoundingSphere()
  return geometry
}

// Merged foliage/furniture stays Lambert to keep the static scenery draw budget;
// terrain, paving and buildings use the shared PBR library below.
export const sceneryMaterial = new T.MeshLambertMaterial({ vertexColors: true })