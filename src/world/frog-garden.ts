import * as T from 'three'
import type { ModelScope } from '../assets/models'
import { frogGarden, groundHeight, lineDistanceSq, world, type Point } from './campus-layout'
import { atmosphere } from './day-night'
import { bakeColored, sceneryMaterial, type ColoredPart } from './scenery-batches'

const stone = 0xb7b3a0, steel = 0xe2e0d3, earth = 0x746548
const colors = {
  hedge: [0x365322, 0x607a2a, 0x739034, 0x4f7027],
  gold: [0xb3a02a, 0x8c902b, 0x9ba239, 0x5f7c24],
  croton: [0x8b3e1b, 0xc47726, 0xbca438, 0x657526, 0x685023],
  cordyline: [0x9f2344, 0xb63c55, 0x732237, 0xa32a44],
} as const

/** Folded leaves, not balls: one static batch of all plant finishes. */
function bedPlants() {
  const positions: number[] = [], swatches: number[] = [], indices: number[] = [], color = new T.Color()
  let state = 1183
  const random = () => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return state / 4294967296 }
  function plant(x: number, z: number, y: number, size: number, kind: keyof typeof colors) {
    const palette = colors[kind], long = kind === 'cordyline'
    for (let i = 0; i < (kind === 'croton' || long ? 11 : 7); i++) {
      const angle = i * 2.39996 + .65 * random(), sin = Math.sin(angle), cos = Math.cos(angle)
      const head = size * (.12 + .71 * random()), length = size * (.37 + .37 * random())
      const width = length * (long ? .16 : .32), rise = size * ((long ? .38 : .16) + .26 * random()), curl = size * .19 * random()
      const start = positions.length / 3
      color.setHex(palette[Math.floor(random() * palette.length)])
      // One raised midrib preserves the leaf's folded silhouette in four faces.
      for (let j = 0; j < 5; j++) {
        const t = j === 0 ? 0 : j === 4 ? 1 : .47
        const side = j === 1 ? -1 : j === 3 ? 1 : 0
        const tint = j === 0 ? .66 : j === 4 ? 1 : j === 2 ? (kind === 'croton' ? 1.29 : 1.03) : .84
        const r = head * .22 + length * t, edge = width * side
        const h = y + head + rise * (t - .67 * t ** 3) + (t === .47 ? curl : 0)
        positions.push(x + cos * r - sin * edge, h - Math.abs(edge) * .39, z + sin * r + cos * edge)
        swatches.push(color.r * tint, color.g * tint, color.b * tint)
      }
      const a = start
      indices.push(a, a + 1, a + 2, a, a + 2, a + 3, a + 1, a + 4, a + 2, a + 2, a + 4, a + 3)
    }
  }
  function bed(x1: number, x2: number, z1: number, z2: number, height: number, kind: keyof typeof colors) {
    // Space roots across the full bed. The furthest leaf tip reaches at most
    // (.83 * .22 + .74) times plant size, including the raised midrib.
    const step = height > .7 ? .45 : .37
    function roots(lo: number, hi: number) {
      const inset = Math.min(height * .72, (hi - lo) / 2)
      const span = hi - lo - 2 * inset, count = Math.ceil(span / step)
      return Array.from({ length: count + 1 }, (_, i) =>
        count ? lo + inset + span * i / count + (random() - .5) * .12 : (lo + hi) / 2)
    }
    const xs = roots(x1, x2), zs = roots(z1, z2)
    for (const x of xs) for (const z of zs) {
      const room = Math.min(x - x1, x2 - x, z - z1, z2 - z)
      plant(x, z, .048, Math.min(height * (.73 + .41 * random()), room / .93), kind)
    }
  }
  function finish() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(swatches, 3))
    geometry.setIndex(indices); geometry.computeVertexNormals()
    return geometry
  }
  return { plant, bed, finish }
}

export function buildFrogGarden(scene: T.Scene, models: ModelScope) {
  const { court, plinth, plinthTop, pots, benches, trellises, gates, gatePosts, frameWidth, monkeyBench, uplights } = frogGarden
  const group = new T.Group()
  group.name = 'DOM A · Vườn Cóc Tiến sĩ'; group.position.set(court.at[0], groundHeight(...court.at), court.at[1])
  group.updateMatrix(); group.matrixAutoUpdate = false; scene.add(group)
  const cube = new T.BoxGeometry(1, 1, 1)
  const floor = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const dirt = new T.CircleGeometry(1, 12).rotateX(-Math.PI / 2)
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const parts: ColoredPart[] = [], tools = new T.Object3D()
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0, geometry: T.BufferGeometry = cube) {
    tools.position.set(x, y, z); tools.scale.set(w, h, d); tools.rotation.set(0, yaw, 0); tools.updateMatrix()
    parts.push({ geometry, matrix: tools.matrix.clone(), color })
  }
  const plinthMesh = new T.Mesh(cube, new T.MeshLambertMaterial({ color: 0xa9a798 }))
  plinthMesh.name = 'Frog plinth'; plinthMesh.position.y = .107
  plinthMesh.scale.set(plinth.size[0], .214, plinth.size[1])
  plinthMesh.updateMatrix(); plinthMesh.matrixAutoUpdate = false; group.add(plinthMesh)
  box(0, (.214 + plinthTop) / 2, 0, .94, plinthTop - .214, .94, stone)
  const half = court.size[0] / 2
  const gravelMaterial = new T.MeshLambertMaterial({ color: 0x93938c })
  const gravel = new T.Mesh(new T.PlaneGeometry(...court.size).rotateX(-Math.PI / 2), gravelMaterial)
  gravel.name = 'Frog gravel'; gravel.position.y = .029
  gravel.updateMatrix(); gravel.matrixAutoUpdate = false; group.add(gravel)
  for (const side of [-1, 1]) {
    box(side * (half + .05), .024, 0, .10, .049, 2 * half + .20, stone)
    box(0, .024, side * (half + .05), 2 * half, .049, .10, stone)
  }
  const { north, south, southWest, west, east, left, right, half: margin, eastExit, southRoad } = frogGarden.walk
  // Slabs across the grass on both sides, not an uninterrupted path to the road.
  for (const [from, to, count, width] of [[-10.56, north - margin, 7, 1.57], [south + margin, southRoad, 7, 1.48]]) {
    const span = (to - from) / count
    for (let i = 0; i < count; i++) box(0, .021, from + (i + .5) * span, width, .042, span - .12, i % 3 ? 0xa6a08c : 0xafaa99, .013 * Math.sin(i))
  }
  for (const [x, z] of benches) {
    for (const dx of [-.65, .65]) {
      for (const dz of [-.158, .158]) box(x + dx, .218, z + dz, .064, .436, .064, steel)
      box(x + dx, .424, z, .066, .049, .41, steel)
    }
    for (let i = 0; i < 5; i++) box(x, .456, z + (i - 2) * .081, 1.52, .027, .074, i % 2 ? 0x9a6538 : 0xaa7846)
  }

  const frames: T.Matrix4[] = []
  const uprightCount = trellises.reduce((n, ring) => n + ring.length, gatePosts.length)
  const uprights = new T.InstancedMesh(cube, new T.MeshLambertMaterial({ color: steel }), uprightCount)
  uprights.name = 'Frog trellis posts'
  let n = 0
  function frame(x: number, y: number, z: number, w: number, h: number, d: number, pitch = 0, yaw = 0, roll = 0) {
    tools.position.set(x, y, z); tools.rotation.set(pitch, yaw, roll); tools.scale.set(w, h, d); tools.updateMatrix()
    frames.push(tools.matrix.clone())
  }
  const walks = frogGarden.paths.flatMap(path => path.points.slice(1).map((b, i) => ({ a: path.points[i], b })))
  for (const ring of trellises) {
    for (const [i, a] of ring.entries()) {
      const [x, z] = a, b = ring[(i + 1) % ring.length], length = Math.hypot(b[0] - x, b[1] - z), h = 2.48
      tools.position.set(x, h / 2, z); tools.rotation.set(0, 0, 0); tools.scale.set(frameWidth, h, frameWidth); tools.updateMatrix()
      uprights.setMatrixAt(n++, tools.matrix)
      frame((x + b[0]) / 2, h, (z + b[1]) / 2, length, frameWidth, frameWidth, 0, -Math.atan2(b[1] - z, b[0] - x))
      if (length < 3.55 || i % 2 === 0) continue
      const samples = Math.ceil(length / .52), ax = (b[0] - x) / length, az = (b[1] - z) / length
      for (let j = 1; j < samples; j++) {
        const distance = j * length / samples
        const px = x + ax * distance, pz = z + az * distance
        // Leave an opening in the hanging braces wherever a walk crosses the frame.
        const [u, v] = world(px + ax * .08, pz + az * .08, court)
        if (walks.some(({ a, b }) => lineDistanceSq(u, v, a, b) < (margin + .1) ** 2)) continue
        frame(px, 2.065, pz, .023, .75, .023)
        frame(px + ax * .16, .685, pz + az * .16, .023, 1.21, .023)
        frame(px + ax * .08, 1.49, pz + az * .08, .023, .44, .023, -az * .38, 0, -ax * .38)
      }
    }
  }
  // Inner walk-through gates sit under the higher continuous frames.
  for (const [x, z] of gatePosts) {
    tools.position.set(x, .999, z)
    tools.rotation.set(0, 0, 0); tools.scale.set(.076, 2, .076); tools.updateMatrix(); uprights.setMatrixAt(n++, tools.matrix)
  }
  for (const [x, z, axis] of gates) {
    frame(x, 1.99, z, axis ? .076 : 1.7, .076, axis ? 1.7 : .076)
  }
  const beams = new T.InstancedMesh(cube, uprights.material, frames.length)
  beams.name = 'Frog trellis braces'
  for (const [i, matrix] of frames.entries()) beams.setMatrixAt(i, matrix)
  uprights.matrixAutoUpdate = beams.matrixAutoUpdate = false; group.add(uprights, beams)
  const bowlProfile = [[.115, 0], [.128, .022], [.161, .156], [.18, .174], [.179, .188], [.16, .188], [.145, .15]]
  const bowl = new T.InstancedMesh(new T.LatheGeometry(bowlProfile.map(([r, y]) => new T.Vector2(r, y)), 12),
    new T.MeshLambertMaterial({ color: 0xdbd8cb }), pots.length)
  bowl.name = 'Frog planter pots'; bowl.matrixAutoUpdate = false
  const plants = bedPlants()
  for (const [i, [x, z]] of pots.entries()) {
    tools.position.set(x, 0, z); tools.rotation.set(0, i * .413, 0); tools.scale.setScalar(1); tools.updateMatrix(); bowl.setMatrixAt(i, tools.matrix)
    box(x, .151, z, .147, 1, .147, earth, 0, dirt)
    plants.plant(x, z, .155, .185 + .03 * (i % 3), i % 5 ? 'hedge' : 'gold')
  }
  group.add(bowl)

  const beds = [
    [west + margin + .14, left - margin - .1, north + margin + .24, -.85, .64, 'hedge'],
    [-13.1, -3.6, -6.15, north - margin - .51, .7, 'hedge'],
    [west + margin + .6, -4.6, 2.32, southWest - margin - .21, .68, 'cordyline'],
    [-12.42, -5.12, southWest + margin + .18, 6.33, .63, 'gold'],
    [-2.55, -.93, 3.12, 4.42, .91, 'cordyline'], [.93, 3.1, 3.12, 4.42, .91, 'cordyline'],
    [-2.49, -.97, 3.2, 3.92, .44, 'croton'], [.97, 2.9, 3.2, 3.92, .44, 'croton'],
    [-3.42, -1.46, -7.79, -5.06, .51, 'hedge'], [-2.57, -1.36, -5.68, -4.85, .65, 'croton'],
    [1.4, 3.03, -8.16, -5.01, .88, 'hedge'], [1.38, 2.74, -5.69, -4.81, .77, 'croton'],
    [3.03, right - margin, -2.91, 3.11, .48, 'hedge'],
    [right + margin + .19, 13.09, -6.03, north - margin - .16, .61, 'hedge'],
    [right + margin + .19, east - margin - .15, north + margin + .16, -1.03, .61, 'hedge'],
    [right + margin + .19, 8.93, -.63, 3.43, .73, 'hedge'],
    [5.86, east - margin - .32, 3.65, south - margin - .14, .75, 'cordyline'],
    [5.89, 13.59, south + margin + .2, 8.92, .58, 'gold'],
    [9.13, east - margin - .22, -.63, 3.42, .48, 'hedge'],
    [east + margin + .15, 13.81, -4.68, eastExit - margin - .13, .53, 'gold'],
    [east + margin + .15, 13.61, eastExit + margin + .18, 6.6, .53, 'gold'],
    [-3.57, -.94, 6.91, 7.86, .65, 'croton'],
  ] as const
  for (const [x1, x2, z1, z2, size, kind] of beds) {
    box((x1 + x2) / 2, .027, (z1 + z2) / 2, x2 - x1, 1, z2 - z1, earth, 0, floor)
    plants.bed(x1, x2, z1, z2, size, kind)
  }
  const [mx, mz] = monkeyBench.at.map((n, i) => n - court.at[i])
  for (const [x, z] of [[3.68, -8.15], [mx + .18, mz - 1.35], [-8.05, -5.33]]) {
    box(x, .36, z, .086, .72, .086, 0x353831)
    box(x, .637, z, .091, .105, .091, 0x696658)
  }

  const lenses = new T.MeshLambertMaterial({ color: 0xa6a18a, emissive: 0xffd696, emissiveIntensity: 0 })
  const lensParts: ColoredPart[] = []
  for (const [x, z] of uplights) {
    tools.position.set(x, .121, z); tools.scale.setScalar(1); tools.lookAt(0, .98, 0); tools.updateMatrix()
    parts.push({ geometry: cube, matrix: tools.matrix.clone().scale(new T.Vector3(.176, .119, .093)), color: 0x34332e })
    lensParts.push({ geometry: cube, matrix: new T.Matrix4().multiplyMatrices(tools.matrix,
      new T.Matrix4().makeScale(.132, .076, .006).setPosition(0, 0, .049)) })
  }
  const lights = new T.Mesh(bakeColored(lensParts), lenses)
  lights.name = 'Frog uplight lenses'; lights.matrixAutoUpdate = false
  const furniture = new T.Mesh(bakeColored(parts), sceneryMaterial)
  furniture.name = 'Frog garden furnishings'; furniture.matrixAutoUpdate = false
  const foliage = new T.Mesh(plants.finish(), material)
  foliage.name = 'Frog garden beds'; foliage.matrixAutoUpdate = false
  group.add(lights, furniture, foliage)
  floor.dispose(); dirt.dispose()
  let requested = false
  return {
    update(position: T.Vector3, aerial: boolean) {
      const distance = (position.x - court.at[0]) ** 2 + (position.z - court.at[1]) ** 2
      if (!requested && distance < 165 ** 2) {
        requested = true
        models.use(['frog-gravel'], ([source]) => {
          // The GLB already has a tiled two-triangle bed. Its albedo is enough on this horizontal surface.
          source.traverse(object => {
            if (!(object instanceof T.Mesh) || !(object.material instanceof T.MeshStandardMaterial) || !object.material.map) return
            gravelMaterial.map = object.material.map
            const uv = gravel.geometry.attributes.uv
            for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - .5) * 6.45 / 1.42, 1 - (uv.getY(i) - .5) * 6 / 1.42)
            uv.needsUpdate = true
            gravelMaterial.color.setHex(0xffffff); gravelMaterial.needsUpdate = true
          })
          return () => { gravelMaterial.map = null }
        })
      }
      lenses.emissiveIntensity = 1.2 * (aerial ? 0 : atmosphere.night.value)
    },
    dispose() {
      plinthMesh.material.dispose(); uprights.material.dispose(); bowl.material.dispose(); material.dispose(); lenses.dispose(); gravelMaterial.dispose()
      uprights.dispose(); beams.dispose(); bowl.dispose(); furniture.geometry.dispose(); foliage.geometry.dispose(); lights.geometry.dispose()
      gravel.geometry.dispose(); bowl.geometry.dispose(); cube.dispose()
    },
  }
}
