// Contract for the actual campus asset. Measure every vertex, not a silhouette
// sample or sections of the former independent Campus garments.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { AnimationMixer, Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({ close() {} })
const raw = await readFile(new URL('./blender/source/mint/chibi-anime-schoolboy.glb', import.meta.url))
const built = await readFile(new URL('../public/models/avatar-schoolboy.glb', import.meta.url))
assert.equal(
  createHash('sha256').update(raw).digest('hex'),
  '56a69ca3da33983586ba30f0d8d0ccf5f6e3ebf3a67e1ffed9df58c4e31e450e',
)

function images(bytes) {
  const end = 20 + bytes.readUInt32LE(12)
  const json = JSON.parse(bytes.subarray(20, end))
  assert.equal(json.meshes.length, 1)
  assert.equal(json.meshes[0].primitives.length, 1)
  assert.equal(json.materials.length, 1)
  const { normalTexture, pbrMetallicRoughness: pbr } = json.materials[0]
  assert.equal(pbr.metallicFactor ?? 1, 1)
  assert.equal(pbr.roughnessFactor ?? 1, 1)
  assert.deepEqual(pbr.baseColorFactor ?? [1, 1, 1, 1], [1, 1, 1, 1])
  assert.equal(normalTexture.scale ?? 1, 1)
  assert.equal(json.images.length, 3)
  return [pbr.baseColorTexture, pbr.metallicRoughnessTexture, normalTexture].map(({ index }) => {
    const image = json.images[json.textures[index].source]
    const view = json.bufferViews[image.bufferView]
    const start = end + 8 + (view.byteOffset ?? 0)
    return createHash('sha256')
      .update(bytes.subarray(start, start + view.byteLength))
      .digest('hex')
  })
}
assert.deepEqual(images(built), images(raw))

const load = (bytes) =>
  new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length), '')
const source = (await load(raw)).scene.getObjectByName('Mesh')
const { scene, animations } = await load(built)
scene.updateMatrixWorld(true)
const mesh = scene.getObjectByName('Schoolboy')
assert(mesh.isSkinnedMesh)
assert.equal(mesh.material.map.colorSpace, 'srgb')
assert(mesh.material.normalMap && mesh.material.roughnessMap && mesh.material.metalnessMap)
assert.equal(mesh.material.normalMap.colorSpace, '')
assert.equal(mesh.material.roughnessMap.colorSpace, '')
const { position, normal, uv, skinIndex, skinWeight } = mesh.geometry.attributes
const original = source.geometry.attributes
assert.equal(position.count, 14332)
assert.equal(mesh.geometry.index.count, 55884)
for (const [a, b] of [
  [mesh.geometry.index, source.geometry.index],
  [normal, original.normal],
  [uv, original.uv],
]) {
  assert.equal(a.count, b.count)
  for (let i = 0; i < a.count; i++)
    for (let j = 0; j < a.itemSize; j++) assert.equal(a.getComponent(i, j), b.getComponent(i, j))
}
const bones = mesh.skeleton.bones
assert.equal(bones.length, 18)
const box = new Box3().setFromBufferAttribute(original.position)
const scale = 1.29 / (box.max.y - box.min.y)
const expected = new Vector3(),
  v = new Vector3(),
  used = new Set()
const soles = [new Box3(), new Box3()]
let error = 0
for (let i = 0; i < position.count; i++) {
  expected.fromBufferAttribute(original.position, i)
  expected.y -= box.min.y
  expected.multiplyScalar(scale)
  expected.y += 0.001
  expected.z -= 0.064
  const side = expected.x < 0 ? 'L' : 'R'
  if (expected.y < 0.025) soles[side === 'L' ? 0 : 1].expandByPoint(expected)
  let sum = 0
  for (let j = 0; j < 4; j++) {
    const w = skinWeight.getComponent(i, j)
    assert(w >= 0 && w <= 1)
    if (!w) continue
    const name = bones[skinIndex.getComponent(i, j)].name
    if (expected.y < 0.069) assert.equal(name, 'Foot' + side)
    if (expected.y > 0.61) assert.equal(name, 'Head')
    if (expected.y < 0.29 && Math.abs(expected.x) > 0.23) assert.equal(name, 'Hand' + side)
    used.add(name)
    sum += w
  }
  assert(Math.abs(sum - 1) < 1e-6)
  error = Math.max(
    error,
    v.fromBufferAttribute(position, i).distanceTo(expected),
    mesh.getVertexPosition(i, v).distanceTo(expected),
  )
}
assert(error < 1e-6)
assert.deepEqual(
  [...used].sort(),
  bones
    .map((b) => b.name)
    .filter((n) => !['Root', 'HairSwing'].includes(n))
    .sort(),
)
const names = [
  'dance',
  'heart',
  'idle',
  'jump',
  'land',
  'lie',
  'run',
  'sad',
  'sitAuditorium',
  'sitChair',
  'sitDesk',
  'sitLaptop',
  'sitSofa',
  'surprise',
  'walk',
  'wave',
]
assert.deepEqual(animations.map((c) => c.name).sort(), names)
for (const clip of animations) {
  const mixer = new AnimationMixer(scene)
  mixer.clipAction(clip).play()
  let moved = 0
  for (const phase of [0.25, 0.5, 0.75]) {
    mixer.setTime(clip.duration * phase)
    scene.updateMatrixWorld(true)
    for (let i = 0; i < position.count; i++) {
      const point = mesh.getVertexPosition(i, v)
      moved = Math.max(moved, point.distanceTo(expected.fromBufferAttribute(position, i)))
    }
  }
  assert(clip.name === 'idle' ? moved < 1e-6 : moved > 0.005, clip.name + ' motion ' + moved)
  mixer.stopAllAction()
}
console.log('PASS Mint bind, normals, UV, indices, three JPEGs, skin and 16 clips', {
  scale,
  error,
  soles: soles.map((box) => [...box.min.toArray(), ...box.max.toArray()].map((n) => +(n * 1000).toFixed(3)).join(', ')),
})
