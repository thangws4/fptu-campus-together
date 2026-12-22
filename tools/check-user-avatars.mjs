// Check the files decoded by the game loader. Detect detached vertices,
// collapsed soles and stretched faces after mixing the retargeted clips.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { AnimationMixer, Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { avatarModels } from '../src/avatar/profile.ts'
import sharp from 'sharp'

globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({ close() {} })
const load = async (id) => {
  const bytes = await readFile(new URL('../public/models/' + avatarModels[id].file, import.meta.url))
  const { scene, animations } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    '',
  )
  return { bytes, scene, animations, mesh: scene.getObjectByName(avatarModels[id].mesh) }
}
const donor = await load('masc')
for (const id of ['robot', 'skeleton']) {
  const { bytes, scene, animations, mesh } = await load(id)
  assert(bytes.length <= 2_000_000)
  const end = 20 + bytes.readUInt32LE(12)
  const json = JSON.parse(bytes.subarray(20, end))
  assert.equal(json.images.length, 3)
  for (const image of json.images) {
    const view = json.bufferViews[image.bufferView],
      start = end + 8 + (view.byteOffset ?? 0)
    const { width, height, format } = await sharp(bytes.subarray(start, start + view.byteLength)).metadata()
    assert(width <= 1024 && height <= 1024 && format === 'webp')
  }
  assert(
    mesh.isSkinnedMesh &&
      mesh.material.map &&
      mesh.material.normalMap &&
      mesh.material.metalnessMap &&
      mesh.material.roughnessMap,
  )
  assert.deepEqual(
    animations.map((c) => c.name),
    donor.animations.map((c) => c.name),
  )
  const names = mesh.skeleton.bones.map((b) => b.name)
  assert.deepEqual(
    names,
    donor.mesh.skeleton.bones.map((b) => b.name),
  )
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes,
    indices = mesh.geometry.index.array
  const count = indices.length / 3
  assert(count >= 15000 && count <= 20000)
  const box = new Box3().setFromBufferAttribute(position)
  assert(Math.abs(box.max.y - box.min.y - 1.29) < 0.003)
  const soles = [Infinity, Infinity]
  const points = Array.from({ length: position.count }, (_, i) => {
    const p = new Vector3().fromBufferAttribute(position, i)
    const bone = names[skinIndex.getX(i)]
    if (p.y < 0.025 && bone !== 'BagSwing') {
      assert.equal(bone, p.x < 0 ? 'FootL' : 'FootR')
      const side = Number(p.x > 0)
      soles[side] = Math.min(soles[side], p.y)
    }
    if (p.y > 1) assert.equal(bone, 'Head')
    if (id === 'robot' && p.z > 0.3 && p.x > 0.36) assert.equal(bone, 'HandL')
    if (id === 'skeleton' && p.z > 0.16 && p.x < -0.37) assert.equal(bone, 'HandL')
    assert(Math.abs(skinWeight.getX(i) + skinWeight.getY(i) + skinWeight.getZ(i) + skinWeight.getW(i) - 1) < 1e-5)
    return p
  })
  assert(soles.every((y) => y >= 0 && y < 0.005))
  const posed = points.map((p) => p.clone()),
    mixer = new AnimationMixer(scene)
  let stretch = 0
  for (const clip of animations) {
    mixer.clipAction(clip).play()
    let motion = 0
    for (let f = 0; f < 12; f++) {
      mixer.setTime((clip.duration * f) / 12)
      scene.updateMatrixWorld(true)
      posed.forEach((p, i) => {
        mesh.getVertexPosition(i, p)
        motion = Math.max(motion, p.distanceTo(points[i]))
      })
      for (let k = 0; k < indices.length; k++) {
        const i = indices[k],
          j = indices[k % 3 === 2 ? k - 2 : k + 1]
        stretch = Math.max(stretch, posed[i].distanceTo(posed[j]) - points[i].distanceTo(points[j]))
      }
    }
    assert(clip.name === 'idle' ? motion < 1e-6 : motion > 0.005, clip.name + ' motion ' + motion)
    mixer.stopAllAction()
  }
  assert(stretch < 0.08, 'Check skinning at fused surfaces: ' + stretch)
  console.log(id, { count, bytes: bytes.length, height: box.max.y - box.min.y, soles, stretch })
}
