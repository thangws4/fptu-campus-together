import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const tools = fileURLToPath(new URL('.', import.meta.url))
const project = resolve(tools, '../..'), output = join(project, 'public/models')
const staging = await mkdtemp(join(tmpdir(), 'campus-glb-'))
const blender = process.env.BLENDER ?? join(homedir(), '.local/bin/blender')
const transform = join(project, 'node_modules/.bin/gltf-transform')
const requested = new Set(process.argv.slice(2))
const recipes = {
  'statues.py': ['thinker', 'monkeys', 'self-made-man', 'graduate-frog'],
  'sports.py': ['football-goal', 'basketball-hoop', 'workout-tire', 'football-divider'],
  'wildlife.py': ['goose', 'goose-far', 'swan', 'swan-far', 'koi'],
  'exterior.py': ['alpha-letters', 'stone-bench', 'street-lamp', 'street-lamp-twin', 'meta-bridge', 'frog-gravel',
    'plaza-gate-post', 'plaza-folded-gate', 'plaza-security-booth', 'plaza-gate-shelter', 'plaza-marker', 'plaza-flagpole', 'plaza-waste-bin', 'penrose-planter',
    ...['canopy','island','avenue','palm','pine','cypress','bamboo','shrub'].flatMap(kind => ['near','far'].map(lod => `tree-${kind}-${lod}`))],
  'source/vehicles/vehicles.py': [...['sedan', 'crossover', 'hatchback', 'pickup', 'minibus', 'scooter', 'underbone', 'bicycle'].map(kind => `vehicle-${kind}`), 'orange-shuttle'],
  'interior-props.py': ['dong-son-drum','fpt-frog-figurine','dan-tranh','dan-bau','sao-truc','folk-drum','classroom-chair','lecture-desk','auditorium-chair','auditorium-fixed','dorm-bunk','dorm-loft','dorm-bunk-mirror','dorm-loft-mirror','laundry-stack','planter'],
}

function run(bin, args, env = process.env) {
  const result = spawnSync(bin, args, { encoding: 'utf8', cwd: project, env })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${bin} exited ${result.status}\n${result.stdout}\n${result.stderr}`)
}

function inspect(buffer) {
  const json = JSON.parse(buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12)))
  if (!json.extensionsUsed?.includes('EXT_meshopt_compression')) throw new Error('Expected meshopt-compressed GLB')
  const meshTriangles = json.meshes.map(mesh => mesh.primitives.reduce((total, p) =>
    total + json.accessors[p.indices ?? p.attributes.POSITION].count / 3, 0))
  const nodeTriangles = i => (meshTriangles[json.nodes[i].mesh] ?? 0) +
    (json.nodes[i].children ?? []).reduce((sum, child) => sum + nodeTriangles(child), 0)
  const triangles = meshTriangles.reduce((sum, count) => sum + count, 0)
  const lod = level => {
    const i = json.nodes.findIndex(node => node.name === level)
    return i < 0 ? 0 : nodeTriangles(i)
  }
  return { bytes: buffer.length, triangles, near: lod('VehicleNear'), far: lod('VehicleFar') }
}

try {
  for (const asset of requested) if (!Object.values(recipes).flat().includes(asset)) throw new Error(`Unknown asset: ${asset}`)
  await mkdir(output, { recursive: true })
  for (const [recipe, names] of Object.entries(recipes)) {
    const assets = names.filter(name => requested.size === 0 || requested.has(name))
    if (!assets.length) continue
    let env = process.env
    if (assets.includes('meta-bridge')) {
      const { metaBridge, metaSample, lotusWaterY } = await import('../../src/world/campus-layout.ts')
      const posts = Array.from({ length: metaBridge.spans + 1 }, (_, i) => metaSample((i + .45) / (metaBridge.spans + .9)))
      env = { ...env, CAMPUS_META: JSON.stringify({ ...metaBridge, posts, waterY: lotusWaterY }) }
    }
    run(blender, ['--background', '--factory-startup', '--python-exit-code', '1', '--python-expr', `import sys; sys.path.insert(0, ${JSON.stringify(tools)})`, '--python', join(tools, recipe), '--', staging, ...assets], env)
    for (const name of assets) {
      const packed = join(staging, `${name}.meshopt.glb`)
      const vehicle = recipe === 'source/vehicles/vehicles.py'
      run(transform, ['optimize', join(staging, `${name}.glb`), packed, '--compress', 'meshopt', '--texture-compress', 'webp', '--texture-size', '1024', '--simplify', 'false', '--instance', 'false', '--palette', 'false',
        ...(vehicle ? ['--flatten', 'false', '--join', 'false'] : [])])
      const model = await readFile(packed)
      const { bytes, triangles, near, far } = inspect(model)
      const limit = recipe === 'statues.py' ? 15000 : name === 'meta-bridge' ? 27000 : vehicle ? 5500 : 3000
      if (triangles > limit) throw new Error(`${name}: ${triangles} triangles exceeds ${limit}`)
      if (vehicle && (!near || !far || far * 5 > near)) throw new Error(`${name}: invalid vehicle LOD split ${near}/${far}`)
      await writeFile(join(output, `${name}.glb`), model)
      console.log(`${name}\t${vehicle ? `${near}/${far}` : triangles}\t${bytes}`)
    }
  }
  let bytes = 0, vehicleBytes = 0
  for (const file of await readdir(output)) if (file.endsWith('.glb') || file.endsWith('.webp')) {
    const size = (await readFile(join(output, file))).length
    bytes += size
    if (file.startsWith('vehicle-') || file === 'orange-shuttle.glb') vehicleBytes += size
  }
  if (bytes > 15_000_000) throw new Error(`Model assets total ${bytes} B, over 15 MB budget`)
  if (vehicleBytes > 3_000_000) throw new Error(`Vehicle assets total ${vehicleBytes} B, over 3 MB budget`)
} finally {
  await rm(staging, { recursive: true, force: true })
}
