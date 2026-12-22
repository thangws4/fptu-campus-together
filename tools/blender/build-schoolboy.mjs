// Keep the source primitive and its three embedded images. The only edit to
// positions is the shared similarity transform from Mint units to campus metres.
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { NodeIO } from '@gltf-transform/core'
import { Matrix4, Quaternion, Vector3, MathUtils } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

const path = (name) => fileURLToPath(new URL(name, import.meta.url))
const source = await readFile(path('source/mint/chibi-anime-schoolboy.glb'))
assert.equal(
  createHash('sha256').update(source).digest('hex'),
  '56a69ca3da33983586ba30f0d8d0ccf5f6e3ebf3a67e1ffed9df58c4e31e450e',
)
const io = new NodeIO()
const doc = await io.readBinary(source)
const root = doc.getRoot(),
  buffer = root.listBuffers()[0]
const attr = (type, data) => doc.createAccessor().setBuffer(buffer).setType(type).setArray(data)
const primitive = root.listMeshes()[0].listPrimitives()[0]
const vertices = primitive.getAttribute('POSITION')
const positions = vertices.getArray(),
  scale = 1.29 / (0.9517688751220703 + 0.9608491659164429)
const joints = new Uint8Array(vertices.getCount() * 4),
  weights = new Float32Array(joints.length)

// Read the baked gameplay tracks without decoding the wardrobe images.
globalThis.self = globalThis
globalThis.createImageBitmap = async () => ({ close() {} })
const campus = await readFile(process.argv[3] ?? path('../../public/models/avatar-campus.glb'))
const { scene, animations } = await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(campus.buffer.slice(campus.byteOffset, campus.byteOffset + campus.byteLength), '')
scene.updateMatrixWorld(true)
const bones = scene.getObjectByName('Skin').skeleton.bones
const names = bones.map((b) => b.name)
const anchors = {
  Root: [0, 0, 0],
  Hips: [0, 0.286, 0],
  Spine: [0, 0.378, 0],
  Head: [0, 0.588, -0.012],
  BagSwing: [0, 0.508, -0.161],
  HairSwing: [0, 0.955, -0.255],
}
for (const s of [-1, 1]) {
  const k = s < 0 ? 'L' : 'R'
  anchors['Thigh' + k] = [s * 0.078, 0.286, 0]
  anchors['Shin' + k] = [s * 0.078, 0.169, 0.007]
  anchors['Foot' + k] = [s * 0.078, 0.062, 0]
  anchors['UpperArm' + k] = [s * 0.145, 0.511, 0.003]
  anchors['Forearm' + k] = [s * 0.213, 0.411, -0.005]
  anchors['Hand' + k] = [s * 0.238, 0.314, -0.003]
}
const nodes = {},
  basis = {},
  rest = {},
  inverse = []
const skin = doc.createSkin('Schoolboy')
for (const bone of bones) {
  const { name, parent } = bone,
    origin = new Vector3(...anchors[name])
  const node = (nodes[name] = doc.createNode(name))
  const parentBasis = basis[parent.name] ?? new Quaternion()
  const rotation = (basis[name] = bone.getWorldQuaternion(new Quaternion()).normalize())
  // Align the local Y axis with each new segment. Preserve the original twist.
  const next = bone.children.find((child) => child.isBone)
  if (/^(UpperArm|Forearm|Thigh|Shin)/.test(name)) {
    const axis = new Vector3(...anchors[next.name]).sub(origin).normalize()
    rotation.premultiply(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0).applyQuaternion(rotation), axis))
  }
  const local = parentBasis.clone().invert()
  const offset = origin
    .clone()
    .sub(new Vector3(...(anchors[parent.name] ?? [0, 0, 0])))
    .applyQuaternion(local)
  node.setTranslation(offset.toArray()).setRotation(local.multiply(rotation).toArray())
  if (nodes[parent.name]) nodes[parent.name].addChild(node)
  else {
    root.listScenes()[0].addChild(node)
    skin.setSkeleton(node)
  }
  skin.addJoint(node)
  inverse.push(...new Matrix4().compose(origin, rotation, new Vector3(1, 1, 1)).invert().elements)
  rest[name] = bone.getWorldQuaternion(new Quaternion()).normalize()
}
skin.setInverseBindMatrices(attr('MAT4', new Float32Array(inverse)))
root.listNodes()[0].setName('Schoolboy').setSkin(skin)

// Smooth bands across the knee, elbow and collar. Use the same position rule
// on every copy of a vertex split by texture seams. The backpack projects
// behind the legs and must not follow the thighs.
const smooth = MathUtils.smoothstep
function influences(x, y, z) {
  const k = x < 0 ? 'L' : 'R',
    a = Math.abs(x)
  if (y > 0.61) return { Head: 1 }
  const head = smooth(y, 0.549, 0.61)
  const bag = (1 - smooth(z, -0.131, -0.08)) * (1 - head)
  const boundary = 0.169 + 0.013 * smooth(y, 0.329, 0.364) - 0.05 * smooth(y, 0.364, 0.54)
  const band = 0.002 + 0.025 * smooth(y, 0.333, 0.394)
  const arm =
    smooth(a, boundary - band, boundary + band) *
    smooth(z, -0.075, -0.058) *
    (1 - smooth(z, 0.052, 0.085)) *
    (1 - smooth(y, 0.478, 0.55)) *
    smooth(y, 0.21, 0.235)
  const wrist = 1 - smooth(y, 0.29, 0.324),
    elbow = smooth(y, 0.355, 0.461)
  const body = Math.max(0, 1 - head - arm - bag)
  const leg =
    y < 0.16 ? body : body * (1 - smooth(y, 0.196, 0.33)) * (1 - smooth(z, 0.062, 0.115)) * smooth(z, -0.105, -0.06)
  const knee = smooth(y, 0.109, 0.217),
    ankle = 1 - smooth(y, 0.069, 0.109)
  const back = smooth(y, 0.29, 0.44)
  return {
    Head: head,
    BagSwing: bag,
    Spine: (body - leg) * back,
    Hips: (body - leg) * (1 - back),
    ['UpperArm' + k]: arm * elbow,
    ['Forearm' + k]: arm * (1 - elbow - wrist),
    ['Hand' + k]: arm * wrist,
    ['Thigh' + k]: leg * knee,
    ['Shin' + k]: leg * (1 - knee - ankle),
    ['Foot' + k]: leg * ankle,
  }
}
for (let i = 0; i < vertices.getCount(); i++) {
  const p = new Vector3().fromArray(positions, i * 3)
  p.y += 0.9608491659164429
  p.multiplyScalar(scale)
  p.y += 0.001
  p.z -= 0.064
  p.toArray(positions, i * 3)
  const entries = Object.entries(influences(p.x, p.y, p.z))
    .filter(([, w]) => w > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
  const sum = entries.reduce((s, [, w]) => s + w, 0)
  assert(sum > 0)
  entries.forEach(([name, w], j) => {
    joints[4 * i + j] = names.indexOf(name)
    weights[4 * i + j] = w / sum
  })
}
primitive.setAttribute('JOINTS_0', attr('VEC4', joints)).setAttribute('WEIGHTS_0', attr('VEC4', weights))

// Map parent-relative rotations through both bind frames. No scaling,
// hair compression, or donor bone translations. Keep idle identical to bind.
for (const clip of animations) {
  const anim = doc.createAnimation(clip.name)
  for (const track of clip.tracks) {
    const [name, property] = track.name.split('.')
    const parent = bones[names.indexOf(name)].parent.name
    const values = track.values.slice()
    let type, target
    if (property === 'quaternion') {
      type = 'VEC4'
      target = 'rotation'
      const left = (basis[parent] ?? new Quaternion())
        .clone()
        .invert()
        .multiply(rest[parent] ?? new Quaternion())
      const right = rest[name].clone().invert().multiply(basis[name])
      for (let i = 0; i < values.length; i += 4) {
        if (clip.name === 'idle') values.set(nodes[name].getRotation(), i)
        else {
          const q = new Quaternion().fromArray(values, i).premultiply(left).multiply(right).normalize()
          // Mint starts with abducted shoulders and a wide head. Clear the
          // temple when waving, and bring both hands toward the heart.
          const t = track.times[i / 4] / clip.duration
          const gain = Math.min(1, t * 7, (1 - t) * 4)
          if (clip.name === 'wave' && name === 'UpperArmR') {
            q.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -0.58 * gain))
          }
          if (clip.name === 'heart' && name.startsWith('UpperArm')) {
            const side = name.endsWith('L') ? -1 : 1
            q.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -side * 1.48 * gain))
          }
          if (clip.name === 'lie' && name.startsWith('Thigh')) {
            q.premultiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.58))
          }
          q.toArray(values, i)
        }
      }
    } else if (property === 'position' && name === 'Root') {
      type = 'VEC3'
      target = 'translation'
      for (let i = 0; i < values.length; i += 3) {
        if (clip.name.startsWith('sit')) values[i + 1] = -0.195
        if (clip.name === 'sitChair' || clip.name === 'sitAuditorium' || clip.name === 'sitSofa') values[i + 2] = 0.126
        if (clip.name === 'lie') values[i + 1] = 0.25
        if (clip.name === 'jump' || clip.name === 'land') values[i + 1] = 0
      }
    } else continue
    const sampler = doc.createAnimationSampler().setInput(attr('SCALAR', track.times)).setOutput(attr(type, values))
    anim
      .addSampler(sampler)
      .addChannel(doc.createAnimationChannel().setTargetNode(nodes[name]).setTargetPath(target).setSampler(sampler))
  }
}
await io.write(process.argv[2] ?? path('../../public/models/avatar-schoolboy.glb'), doc)
