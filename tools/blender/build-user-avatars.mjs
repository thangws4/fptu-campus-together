// Run with Node from any directory. All region measurements are in mm,
// in the upright source frame before centering the feet in campus space.
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'
import { copyToDocument, dedup, prune, unpartition } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import { MathUtils, Matrix4, Vector3, Quaternion } from 'three'
import sharp from 'sharp'
import { avatarModels } from '../../src/avatar/profile.ts'

const sources = {
  robot: [
    'tiny_planet_friends_3d-chibi3d-2886.glb',
    '61da9a60e62dd86e97cb5d4058cc9813cc4a802772bd08846f174c0d59fa0b4e',
    65,
  ],
  skeleton: [
    'pixellabs-skeleton-archer-4240.glb',
    'd677f063bfd946be2badecf3d5bfce53bbbef62fd3049b25fa0e56c83c747afd',
    -45,
  ],
}
const models = new URL('../../public/models/', import.meta.url)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
await MeshoptSimplifier.ready
const smooth = MathUtils.smoothstep

// Keep UV chart boundaries and the original vertex attributes. Collapses
// select existing vertices, so there is no resampling across atlas islands.
function reduce(p) {
  const pos = p.getAttribute('POSITION')
  const [indices, error] = MeshoptSimplifier.simplifyWithAttributes(
    new Uint32Array(p.getIndices().getArray()),
    pos.getArray(),
    3,
    p.getAttribute('NORMAL').getArray(),
    3,
    [0.03, 0.03, 0.03],
    null,
    57000,
    0.01,
  )
  assert(indices.length >= 45000 && indices.length <= 60000)
  const [map, count] = MeshoptSimplifier.compactMesh(indices)
  for (const a of p.listAttributes()) {
    const src = a.getArray(),
      size = a.getElementSize(),
      out = new Float32Array(count * size)
    for (let i = 0; i < map.length; i++)
      if (map[i] < count) out.set(src.subarray(i * size, (i + 1) * size), map[i] * size)
    a.setArray(out)
  }
  p.getIndices().setArray(new Uint16Array(indices))
  console.log(count, 'vertices', indices.length / 3, 'triangles', error, 'relative error')
}

function leg(side, y, robot) {
  const ankle = smooth(y, robot ? 102 : 68, robot ? 160 : 110)
  const knee = smooth(y, robot ? 134 : 125, robot ? 197 : 213)
  const hip = smooth(y, robot ? 120 : 265, robot ? 215 : 345)
  return {
    ['Foot' + side]: 1 - ankle,
    ['Shin' + side]: ankle * (1 - knee) * (1 - hip),
    ['Thigh' + side]: ankle * knee * (1 - hip),
    Hips: hip,
  }
}
function blend(a, b, t) {
  const w = {}
  for (const [key, v] of Object.entries(a)) w[key] = v * (1 - t)
  for (const [key, v] of Object.entries(b)) w[key] = (w[key] ?? 0) + v * t
  return w
}
function robotWeights(x, y, z) {
  const side = x < 0 ? 'L' : 'R',
    a = Math.abs(x)
  if (y > 630) return { Head: 1 }
  const body = blend({ Hips: 1 }, { Spine: 1 }, smooth(y, 184, 365))
  // Both fists and the wrench form one continuous rigid grip. The handle
  // passes in front of the abdomen along a diagonal in both projections.
  const handle = smooth(z, 86 + 0.24 * x, 125 + 0.24 * x) * (1 - smooth(Math.abs(y + 0.32 * x - 320), 44, 85))
  const arm = smooth(a, 218, 274) * (1 - smooth(y, 471, 581)) * smooth(y, 185, 260)
  const grip = x < 0 ? smooth(z, -63, 45) : 1 - smooth(y, 210, 318)
  const joint = blend({ ['Forearm' + side]: 1 }, { ['UpperArm' + side]: 1 }, smooth(y, 310, 407))
  const arms = blend(joint, { HandL: 1 }, Math.max(handle, grip))
  const torso = y < 215 ? leg(side, y, true) : body
  return blend(blend(torso, arms, Math.max(arm, handle)), { Head: 1 }, smooth(y, 554, 617))
}
function archerWeights(x, y, z) {
  const side = x < 0 ? 'L' : 'R',
    a = Math.abs(x)
  // Bow and string, including the tip next to the left shin.
  if ((x < -350 && z > 135) || (y > 97 && y < 335 && z > -35 && x < -184 - 0.34 * y)) return { HandL: 1 }
  // The ragged cape extends to 17 mm off the ground. Fade out at the
  // shoulders, leaving the quiver and arrows attached to the torso.
  if (z < -90 && y < 530) return { Spine: 1 }
  if (y < 225) return leg(side, y, false)
  if (x > 145 && z < -119 && y < 920) return { Spine: 1 }
  if (y > 720) return { Head: 1 }
  const head = smooth(y, 630, 717)
  const body = blend({ Hips: 1 }, { Spine: 1 }, smooth(y, 330, 450))
  const limb = y < 345 ? leg(side, y, false) : body
  const arm =
    (x < 0 ? 1 : 0) * smooth(a, 197, 257) * smooth(z, -65, 20) * smooth(y, 225, 250) * (1 - smooth(y, 529, 630))
  const wrist = 1 - smooth(y, 365, 430)
  const elbow = smooth(y, 435, 535)
  const arms = { ['Hand' + side]: wrist, ['Forearm' + side]: 1 - wrist - elbow, ['UpperArm' + side]: elbow }
  return blend(blend(limb, arms, arm), { Head: 1 }, head)
}

// Move pivots without changing joint axes or the local rotation convention
// of the Schoolboy clips. The leg segments remain parallel to the donor.
function rig(doc, robot) {
  const root = doc.getRoot(),
    skin = root.listSkins()[0],
    bones = skin.listJoints()
  const pivots = { Head: [0, robot ? 580 : 660, 0], BagSwing: [0, 515, -200] }
  for (const s of [-1, 1]) {
    const k = s < 0 ? 'L' : 'R'
    const x = s * (robot ? 180 : 155)
    pivots['Thigh' + k] = [x, 286, 0]
    pivots['Shin' + k] = [x, 169, 7]
    pivots['Foot' + k] = [x, 62, 0]
    pivots['UpperArm' + k] = [s * 228, robot ? 498 : 567, 0]
    pivots['Forearm' + k] = [s * 291, robot ? 358 : 472, 10]
    pivots['Hand' + k] = [s * 322, robot ? 310 : 369, 91]
  }
  const inverse = skin.getInverseBindMatrices()
  bones.forEach((bone, i) => {
    const pivot = pivots[bone.getName()]
    if (pivot) {
      const parent = new Matrix4().fromArray(bone.getParentNode().getWorldMatrix())
      bone.setTranslation(new Vector3(...pivot).multiplyScalar(0.001).applyMatrix4(parent.invert()).toArray())
    }
    inverse.setElement(i, new Matrix4().fromArray(bone.getWorldMatrix()).invert().toArray())
  })
  // The props cannot separate from the hands. Limit arm arcs for the bow
  // and move both ends of the two-handed tool with one wrist.
  for (const clip of root.listAnimations()) {
    const name = clip.getName(),
      seated = name.startsWith('sit')
    if (!robot) {
      const bag = bones.find((n) => n.getName() === 'BagSwing')
      const input = clip.listSamplers()[0].getInput()
      const height = seated ? 0.236 : name === 'idle' ? 0 : 0.104
      const offset = new Vector3(0, height, seated ? 0.105 : 0).applyQuaternion(
        new Quaternion().fromArray(bag.getParentNode().getWorldRotation()).invert(),
      )
      const pos = new Vector3(...bag.getTranslation()).add(offset)
      const data = new Float32Array(3 * input.getCount())
      for (let i = 0; i < input.getCount(); i++) pos.toArray(data, i * 3)
      const output = doc.createAccessor().setType('VEC3').setBuffer(root.listBuffers()[0]).setArray(data)
      const sampler = doc.createAnimationSampler().setInput(input).setOutput(output)
      clip
        .addSampler(sampler)
        .addChannel(doc.createAnimationChannel().setSampler(sampler).setTargetNode(bag).setTargetPath('translation'))
    }
    for (const c of clip.listChannels()) {
      if (c.getTargetNode().getName() === 'BagSwing' && c.getTargetPath() === 'translation') continue
      const bone = c.getTargetNode(),
        key = bone.getName()
      const out = c.getSampler().getOutput()
      const rest = new Quaternion().fromArray(bone.getRotation())
      for (let i = 0; i < out.getCount(); i++) {
        const v = out.getElement(i, [])
        if (c.getTargetPath() === 'translation') {
          if (seated) {
            v[1] = robot ? -0.125 : -0.217
            v[2] = robot ? 0.12 : 0.145
          }
          out.setElement(i, v)
          continue
        }
        const q = new Quaternion().fromArray(v)
        if (/Arm|Forearm|Hand/.test(key)) {
          const gain = robot
            ? key === 'UpperArmL'
              ? 0.13
              : 0.04
            : key.endsWith('L')
              ? 0.13
              : name === 'wave'
                ? 0.77
                : 0.48
          q.slerp(rest, 1 - gain)
          // Salute with the tool. The left shoulder drives the entire grip.
          if (robot && key === 'UpperArmL' && name === 'wave') {
            const phase = i / (out.getCount() - 1)
            const lift = Math.sin(Math.PI * phase) * (0.115 + 0.045 * Math.sin(phase * 6 * Math.PI))
            q.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), lift))
          }
        }
        if (key === 'BagSwing' && !robot) q.copy(rest)
        out.setElement(i, q.normalize().toArray())
      }
    }
  }
  return bones.map((b) => b.getName())
}

// Follow the surface across UV seams. The right glove and cloak overlap
// in frontal projection but are separate islands below the shoulder.
function regionsFor(p, robot, scale) {
  const pos = p.getAttribute('POSITION'),
    idx = p.getIndices().getArray()
  const shared = new Map()
  const verts = Array.from({ length: pos.getCount() }, (_, i) => {
    const point = pos.getElement(i, []),
      key = point.join()
    if (!shared.has(key)) {
      const [x, z, down] = point.map((v) => v * scale)
      shared.set(key, {
        x,
        y: -down,
        z,
        edges: new Set(),
        weights: (robot ? robotWeights : archerWeights)(x, -down, z),
      })
    }
    return shared.get(key)
  })
  for (let i = 0; i < idx.length; i++) {
    const a = verts[idx[i]],
      b = verts[idx[i % 3 === 2 ? i - 2 : i + 1]]
    a.edges.add(b)
    b.edges.add(a)
  }
  const unique = [...shared.values()]
  function flood(seed, below, assign) {
    const group = new Set(unique.filter(seed))
    assert(group.size)
    for (const v of group) {
      assign(v)
      for (const next of v.edges) if (next.y < below) group.add(next)
    }
  }
  if (robot) {
    flood(
      (v) => v.x > 380 && v.y < 150,
      305,
      (v) => {
        v.weights = blend({ HandL: 1 }, { ForearmR: 1 }, smooth(v.y, 220, 315) * (1 - smooth(v.z, 20, 133)))
      },
    )
  } else {
    flood(
      (v) => v.z < -145 && v.y < 100,
      466,
      (v) => {
        v.weights = blend({ BagSwing: 1 }, { Spine: 1 }, smooth(v.y, 105, 450))
      },
    )
    flood(
      (v) => v.x > 270 && v.y > 210 && v.y < 240 && v.z > 40,
      610,
      (v) => {
        const elbow = smooth(v.y, 424, 530),
          wrist = 1 - smooth(v.y, 360, 419)
        v.weights = { HandR: wrist, ForearmR: 1 - wrist - elbow, UpperArmR: elbow }
      },
    )
  }
  // Diffuse only along connected edges, never across a gap between parts.
  for (let pass = 0; pass < 7; pass++) {
    const weights = unique.map((v) => {
      if (v.y < 78 || !v.edges.size) return v.weights
      const avg = {}
      for (const n of v.edges) for (const [k, w] of Object.entries(n.weights)) avg[k] = (avg[k] ?? 0) + w / v.edges.size
      return blend(v.weights, avg, 0.65)
    })
    unique.forEach((v, i) => (v.weights = weights[i]))
  }
  return verts
}

async function build(id) {
  const [filename, hash, dz] = sources[id],
    model = avatarModels[id],
    robot = id === 'robot'
  const bytes = await readFile(new URL('source/user/' + filename, import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), hash)
  const source = await io.readBinary(bytes)
  const mesh = source.getRoot().listMeshes()[0],
    prim = mesh.listPrimitives()[0]
  const scale = 1290 / -prim.getAttribute('POSITION').getMin([])[2]
  reduce(prim)
  for (const texture of source.getRoot().listTextures()) {
    const color = texture === prim.getMaterial().getBaseColorTexture()
    const webp = await sharp(texture.getImage())
      .resize(1024, 1024, { fit: 'inside' })
      .webp({ quality: color ? 92 : 84 })
      .toBuffer()
    texture.setMimeType('image/webp').setImage(webp)
  }
  const doc = await io.readBinary(await readFile(new URL(avatarModels.masc.file, models)))
  const root = doc.getRoot(),
    node = root.listNodes().find((n) => n.getSkin())
  doc.createExtension(EXTTextureWebP).setRequired(true)
  for (const ext of source.getRoot().listExtensionsUsed()) doc.createExtension(ext.constructor)
  const copy = copyToDocument(doc, source, [mesh]).get(mesh)
  node.setMesh(copy.setName(model.mesh)).setName(model.mesh).getSkin().setName(model.mesh)
  const names = rig(doc, robot)
  const p = copy.listPrimitives()[0],
    positions = p.getAttribute('POSITION'),
    normals = p.getAttribute('NORMAL')
  const regionsByVertex = regionsFor(p, robot, scale)
  const joints = new Uint8Array(positions.getCount() * 4),
    weights = new Uint8Array(joints.length)
  for (let i = 0; i < positions.getCount(); i++) {
    const [x, z, down] = positions.getElement(i, []).map((v) => v * scale),
      y = -down
    positions.setElement(i, [x / 1000, (y + 2) / 1000, (z + dz) / 1000])
    const [nx, nz, ny] = normals.getElement(i, [])
    normals.setElement(i, new Vector3(nx, -ny, nz).normalize().toArray())
    const regions = regionsByVertex[i].weights
    const entries = Object.entries(regions)
      .filter(([, w]) => w > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
    const total = entries.reduce((s, [, w]) => s + w, 0)
    assert(total > 0)
    let left = 255
    for (let j = entries.length - 1; j >= 0; j--) {
      const [key, w] = entries[j],
        value = j ? Math.round((w * 255) / total) : left
      assert(names.includes(key))
      if (value) joints[i * 4 + j] = names.indexOf(key)
      weights[i * 4 + j] = value
      left -= value
    }
  }
  const attr = (data) => doc.createAccessor().setBuffer(root.listBuffers()[0]).setType('VEC4').setArray(data)
  p.setAttribute('JOINTS_0', attr(joints)).setAttribute('WEIGHTS_0', attr(weights).setNormalized(true))
  await doc.transform(prune(), dedup(), unpartition())
  assert.equal(root.listTextures().length, 3)
  assert.equal(root.listMeshes().length, 1)
  assert.equal(names.length, 18)
  assert.equal(root.listAnimations().length, 16)
  const output = await io.writeBinary(doc)
  assert(output.length <= 2_000_000)
  console.log(id, output.length, 'bytes', positions.getMin([]), positions.getMax([]))
  await writeFile(new URL(model.file, models), output)
}
for (const id of Object.keys(sources)) await build(id)
