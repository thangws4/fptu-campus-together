import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { DefaultLoadingManager, Scene, Vector3 } from 'three'
import { createServer } from 'vite'

// Trees really planted in square pits inside the brick, each with its topview tile
// (`topview_03_28/5/3/<row>_<col>.jpg`) or pano evidence. A row tree may stand on
// paving only inside one of these; the avenue's own pit trees are built by paths.ts.
const realTreePits = [] // { at: [x, z], radius, evidence: 'tile 3_4 / pano66' }

const step = .5, trunk = .3
const distanceToSegment = (x, z, [a, b]) => {
  const dx = b[0] - a[0], dz = b[1] - a[1], d2 = dx * dx + dz * dz
  const t = d2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / d2)) : 0
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
}

const vite = await createServer({ configFile: false, logLevel: 'error', server: { watch: null, hmr: false } })
try {
  const { bambooWalk, buildingDoors, buildings, courts, cypressArrival, cypressHill, domCafe, fromTopview, frontPlaza, groundHeight, inFootprint, inLake, inRing, lakes, landmarks, parkedVehicles, parkingLayout, pineHill, shadedCourts, swanBank, swanWaterline, world } =
    await vite.ssrLoadModule('/src/world/campus-layout.ts')
  const { crownRadius, green3Zone, green3ZoneLimits, landscapeCollision, landscapeRows, landscapeTrees, landscapeTrunkRadius, planterKerb, rowSamples, rowSegments, swanShadeBayOutlines, ticketGatePlantingClear, understorey, understoreyRadius } =
    await vite.ssrLoadModule('/src/world/landscape-layout.ts')
  const { buildLandscape } = await vite.ssrLoadModule('/src/world/landscape.ts')
  const { pavingIndex, clearPlanting } = await vite.ssrLoadModule('/src/world/landscape-planting.ts')
  const { campusPaving, isPaved } = await vite.ssrLoadModule('/src/world/paths.ts')
  const { lotusTerrain, southPondWater } = await vite.ssrLoadModule('/src/world/lotus-lake.ts')

  // Use the game's actual sun and a tree accepted by the road planting
  // filter. In Node the HDR URL resolves to a file and uses the offline fallback.
  const { campusLighting } = await vite.ssrLoadModule('/src/world/day-night.ts')
  const scene = new Scene()
  DefaultLoadingManager.setURLModifier(url => pathToFileURL('public' + url).href)
  const { update } = campusLighting(scene)
  DefaultLoadingManager.setURLModifier(undefined)
  const sun = scene.children.find(obj => obj.isDirectionalLight)
  assert(sun?.castShadow, 'missing directional shadow map')
  let tree
  clearPlanting((...args) => { tree = args }).pathPlant(23.59, 36.08, 6.1, 'canopy', 31, 'avenue')
  const [x, z, height, model, , , contact, crown] = tree
  assert(model === 'avenue' && crown.dynamicShadow && !contact, 'road tree must use its mesh shadow only')
  const eye = new Vector3(x, 1.67, z)
  const shadowAt = hour => {
    update(hour * 60, eye, false, false)
    const ray = sun.target.position.clone().sub(sun.position)
    assert(sun.shadow.intensity > 0 && ray.y < 0, 'inactive daylight shadow')
    return new Vector3(x, height, z).addScaledVector(ray, -height / ray.y)
  }
  const am = shadowAt(8), noon = shadowAt(12), pm = shadowAt(16)
  assert(am.x < x && x < pm.x && am.x < noon.x && noon.x < pm.x, 'avenue shade must move west to east')
  assert(noon.z < z, 'parking trees should shade the avenue at noon')
  update(21 * 60, eye, false, false)
  assert.equal(sun.shadow.intensity, 0, 'direct shadows after sunset')
  console.log(`PASS: projected avenue tip x at 08/12/16 h = ${[am, noon, pm].map(v => v.x.toFixed(2)).join('/')}, off at night`)

  const paving = pavingIndex()
  const emitted = []
  const filter = clearPlanting((...args) => emitted.push(args))
  for (const batch of campusPaving().batches) {
    paving.add(batch)
    filter.addPaving(batch)
  }
  // Recreate the regressions from both path scenery and generic planting.
  const roadside = filter.pathPlant
  for (const [i, [x, z]] of [[240.29, 92.97], [245.75, 88.63], [258.6, 67.42], [262.8, 63.3], [273.12, 58.62]].entries()) {
    roadside(x, z, 7, 'canopy', 210 + i)
  }
  for (const [x, z] of [[122.84, 68.22], [-205.32, 59.63], [-92.48, -4.37], [-87.79, -4.52],
    [-85.34, -5.05], [-80.93, -6.84], [-78.94, -8.3], [-79.49, -8.93]]) filter.plant(x, z, 5, 'pine', 436)
  assert.equal(emitted.length, 0, 'N16, cafe, bamboo or Swan Lake paving admitted a tree')

  // Check the final dimensions, including row jitter and secondary culms.
  // The independent edge distances avoid relying on the placement function.
  const cafe = buildings.find(b => b.style === 'cafe')
  const cafeRoof = domCafe.roof.map(([x, z]) => world(x, z, cafe))
  const cafeDeck = domCafe.deck.map(([x, z]) => world(x, z, cafe))
  const outlines = [...buildings, ...courts, { id: 'cafe-roof', outline: cafeRoof }]
  const gates = [0, 2].map(i => frontPlaza.gatePosts.slice(i, i + 2).map(p => p.at))
  let placed = 0
  buildLandscape({ box() {}, ball() {} }, (...args) => { placed++; filter.plant(...args) })
  assert.equal(emitted.length, placed, 'a collidable tree was dropped by the renderer')
  for (const [x, z, size, type, , , , crown] of emitted) {
    const width = size * (crown?.spread ?? 1)
    assert(!paving.overlaps(x, z, Math.max(trunk, width * (type === 'bamboo' ? .10 : .027))), `paving at ${x},${z}`)
    assert(!inRing(x, z, cafeDeck), 'tree on cafe terrace')
    for (const { id, outline } of outlines) {
      const d = Math.min(...outline.map((a, i) => distanceToSegment(x, z, [a, outline[(i + 1) % outline.length]])))
      assert(!inRing(x, z, outline) && d >= crownRadius(type, width) + .5, `${type} at ${x},${z} reaches ${id}`)
    }
    for (const [a, b] of gates) {
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const dx = b[1] - a[1], dz = a[0] - b[0], len = Math.hypot(dx, dz)
      const at = t => [mid[0] + t * dx / len, mid[1] + t * dz / len]
      assert(distanceToSegment(x, z, [at(-12), at(12)]) >= 1.75 + Math.max(trunk, width * .027), 'N16 access blocked')
    }
  }
  console.log(`PASS: ${placed} planted crowns clear of outlines and trunks clear of all paving batches, both N16 gates open`)

  const solids = [...buildings, ...courts, ...shadedCourts]
  // A lakeBank hedge may stand on the bank top of Hồ Thiên Nga, never below its waterline.
  const inWater = (x, z, bank = false) => lakes.slice(1).some(lake => bank && lake === swanBank ? inRing(x, z, swanWaterline) : inLake(x, z, lake)) ||
    inRing(x, z, southPondWater) || inRing(x, z, lotusTerrain.outline) && !lotusTerrain.islands.some(island => inRing(x, z, island))
  const bays = swanShadeBayOutlines()
  const stalls = [...parkedVehicles.map(vehicle => vehicle.footprint), ...parkingLayout.markers]
  // Planter rows are kerbed beds on paving; every other row must stand on soil.
  const surface = (x, z, row) => !row?.planter && isPaved(x, z) ? 'paving' : solids.some(f => inFootprint(x, z, f)) ? 'building/court' :
    inWater(x, z, row?.lakeBank) ? 'water' : row?.kind === 'hedge' && bays.some(ring => inRing(x, z, ring)) ? 'shade bay' :
    row?.kind === 'hedge' && stalls.some(f => inFootprint(x, z, f, .3)) ? 'parking stall' : undefined
  const inPit = (x, z) => realTreePits.some(({ at, radius }) => Math.hypot(x - at[0], z - at[1]) <= radius)
  const understoreyPlants = understorey.flatMap(({ id, plants }) => plants.map(plant => ({ id, ...plant })))
  const rowsNear = (x, z) => understoreyPlants.some(plant => Math.hypot(x - plant.at[0], z - plant.at[1]) < understoreyRadius(plant) + .8) ||
    landscapeRows.some(row => {
      if (row.kind === 'trees') return rowSamples(row).some(([u, v]) => Math.hypot(x - u, z - v) < 2.1)
      return rowSegments(row).some(segment => distanceToSegment(x, z, segment) < row.width / 2 + (row.planter ? planterKerb.margin : 0) + .8)
    })

  const hedgeRows = landscapeRows.filter(row => row.kind === 'hedge')
  assert.equal(new Set(hedgeRows.map(row => row.id)).size, hedgeRows.length, 'duplicate hedge row id')
  const hedgeLength = row => rowSegments(row).reduce((sum, [[ax, az], [bx, bz]]) => sum + Math.hypot(bx - ax, bz - az), 0)
  const hedgeMeters = hedgeRows.reduce((sum, row) => sum + hedgeLength(row), 0)

  const failures = []
  let samples = 0
  for (const row of landscapeRows) {
    const points = row.kind === 'trees' ? rowSamples(row) : row.points
    assert(points.length > 0, `${row.id}: empty polyline`)
    if (row.kind === 'hedge') {
      assert(row.pano.length > 0, `${row.id}: missing pano evidence`)
      // Clipped bands are 0.4–1.4 m wide, planted beds up to 4.5 m; court walls 1.6–2.2 m tall.
      assert(row.width >= .4 && row.width <= (row.style === 'shrub-bed' ? 4.5 : 1.4), `${row.id}: hedge width out of surveyed range`)
      const [low, high] = row.style === 'court-wall' ? [1.6, 2.2] : [.45, 1.3]
      assert(row.height >= low && row.height <= high, `${row.id}: hedge height out of surveyed range`)
    }
    for (const [x, z] of points) assert(Number.isFinite(groundHeight(x, z)), `${row.id}: no ground at ${x},${z}`)
    const bad = []
    if (row.kind === 'hedge') {
      // Centre line and both trimmed faces, every 0.5 m including both ends of each segment.
      for (const [a, b] of rowSegments(row)) {
        const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
        if (!length) continue
        const nx = -dz / length, nz = dx / length, n = Math.ceil(length / step)
        const half = row.width / 2 + (row.planter ? planterKerb.margin : 0)
        for (let i = 0; i <= n; i++) for (const side of [-half, 0, half]) {
          const x = a[0] + dx * i / n + nx * side, z = a[1] + dz * i / n + nz * side
          samples++
          const hit = surface(x, z, row)
          if (hit) bad.push([x, z, hit])
        }
      }
    } else {
      for (const [cx, cz] of rowSamples(row)) for (const [u, v] of [[0, 0], [trunk, 0], [-trunk, 0], [0, trunk], [0, -trunk]]) {
        const x = cx + u, z = cz + v
        samples++
        const hit = surface(x, z, row)
        if (hit && !(hit === 'paving' && inPit(cx, cz))) bad.push([x, z, hit])
      }
    }
    if (bad.length) failures.push(`${row.kind} ${row.id}: ${bad.length} samples off grass, e.g. ${bad.slice(0, 3).map(([x, z, hit]) => `${hit} @ ${x.toFixed(1)},${z.toFixed(1)}`).join(' | ')}`)
  }
  // Understorey shrubs and palms stand on lawn, clear of paving, with their cushion or trunk collidable.
  for (const plant of understoreyPlants) {
    const [x, z] = plant.at, radius = understoreyRadius(plant)
    assert(understorey.find(group => group.id === plant.id).pano.length > 0, `${plant.id}: missing pano evidence`)
    for (const [u, v] of [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
      samples++
      const hit = surface(x + u, z + v)
      if (hit) failures.push(`${plant.id} ${plant.kind}: ${hit} @ ${(x + u).toFixed(2)},${(z + v).toFixed(2)}`)
    }
    assert(landscapeCollision(x, z), `${plant.id}: ${plant.kind} at ${x},${z} has no shared collision`)
  }
  const trees = landscapeTrees()
  // GREEN3 density guard. Counts are trunks in the surveyed zones, including
  // row trees and groves. This catches a new dense layer without relying on a
  // green-pixel percentage that also counts grass and shade.
  const zoneCounts = new Map()
  for (const row of landscapeRows) if (row.kind === 'trees') {
    const zone = green3Zone(row.id)
    assert(zone, `GREEN3 row has no zone: ${row.id}`)
    zoneCounts.set(zone, (zoneCounts.get(zone) ?? 0) + rowSamples(row).length)
  }
  for (const tree of trees) {
    const zone = green3Zone(tree.id)
    assert(zone, `GREEN3 grove has no zone: ${tree.id}`)
    zoneCounts.set(zone, (zoneCounts.get(zone) ?? 0) + 1)
  }
  for (const [zone, [minimum, maximum]] of Object.entries(green3ZoneLimits)) {
    const count = zoneCounts.get(zone) ?? 0
    assert(count >= minimum && count <= maximum, `GREEN3 ${zone}: ${count} trees, expected ${minimum}-${maximum}`)
  }
  console.log(`PASS: GREEN3 trunk limits ${Object.entries(green3ZoneLimits).map(([zone, [min, max]]) => `${zone}=${zoneCounts.get(zone) ?? 0}/${min}-${max}`).join(', ')}`)
  for (const tree of trees) {
    const { id, at: [x, z] } = tree
    const radius = landscapeTrunkRadius(tree)
    const required = tree.size * tree.spread * .48 + .5
    for (const { id: building, outline } of buildings) {
      assert(!inRing(x, z, outline) && outline.every((p, i) =>
        distanceToSegment(x, z, [p, outline[(i + 1) % outline.length]]) >= required),
      `${id} at ${x},${z} exceeds crown clearance for ${building}`)
    }
    for (const [u, v] of [[0, 0], [radius, 0], [-radius, 0], [0, radius], [0, -radius]]) {
      samples++
      const hit = surface(x + u, z + v)
      if (hit) failures.push(`${id}: ${hit} @ ${(x + u).toFixed(2)},${(z + v).toFixed(2)}`)
    }
    assert(landscapeCollision(x, z), `${id}: trunk has no shared collision`)
    assert(ticketGatePlantingClear(x, z, tree.size * tree.spread * .48), `${id}: crown intersects ticket gate or its palm beds`)
  }
  assert.equal(failures.length, 0, `landscape on paving, buildings, courts or water:\n${failures.join('\n')}`)

  for (const door of buildingDoors) assert(!rowsNear(...door.at), `row blocks door ${door.id}`)
  for (const landmark of landmarks) {
    assert(!rowsNear(...landmark.at), `row blocks landmark ${landmark.id}`)
    if (landmark.arrival) assert(!rowsNear(...landmark.arrival), `row blocks arrival ${landmark.id}`)
  }
  const crossings = [
    ['Meta bridge foot', 186.6, 17.3],
    ['Alpha six-metre corridor', 231.0611985, 44.8674973],
    ['Swan promenade', -9.50035, -10.83341],
    // Pano81L: the lawn hedges stop at the paved mouth of the path west of the ATM road.
    ['ATM lawn path mouth', 117.5, 88],
    ['ATM lawn path mouth (west)', 115.6, 89.6],
  ]
  for (const [name, x, z] of crossings) assert.equal(landscapeCollision(x, z, .48), false, `${name} is blocked`)
  // The aisle walk between the two western shade bays stays open between its hedge walls.
  const aisle = [[512, 323], [514.8, 322.2], [545.1, 300.2]].map(fromTopview)
  for (let k = 1; k < aisle.length; k++) {
    const [[ax, az], [bx, bz]] = [aisle[k - 1], aisle[k]], count = Math.ceil(Math.hypot(bx - ax, bz - az) / step)
    for (let i = 0; i <= count; i++) {
      const x = ax + (bx - ax) * i / count, z = az + (bz - az) * i / count
      assert(!landscapeCollision(x, z, .3), `shade-bay aisle blocked at ${x.toFixed(2)},${z.toFixed(2)}`)
    }
  }
  for (const tree of trees) assert(!bays.some(ring => inRing(...tree.at, ring)), `${tree.id} grows through a shade-cloth bay`)
  const hillApproaches = [
    ['Đồi Thông', landmarks.find(spot => spot.id === 'doi-thong').arrival, pineHill.at],
    ['Đồi Tùng', cypressArrival, cypressHill.at],
  ]
  assert(trees.some(tree => tree.species === 'bamboo'), 'Rừng Trúc has no planted clumps')
  for (const [name, [ax, az], [bx, bz]] of [...hillApproaches, ['Rừng Trúc', ...bambooWalk]]) {
    const count = Math.ceil(Math.hypot(bx - ax, bz - az) / step)
    for (let i = 0; i <= count; i++) {
      const x = ax + (bx - ax) * i / count, z = az + (bz - az) * i / count
      assert(!landscapeCollision(x, z, .48), `${name}: tree blocks the ascent at ${x.toFixed(2)},${z.toFixed(2)}`)
    }
  }
  console.log(`PASS: ${landscapeRows.length} rows (${hedgeRows.length} hedges / ${hedgeMeters.toFixed(1)} m), ${understoreyPlants.length} understorey plants and ${trees.length} grove trees ground-registered; ${samples} hedge-face/trunk samples on grass (${realTreePits.length} listed tree pits); doors/arrivals clear; ${crossings.length} documented crossings, ${hillApproaches.length} hill approaches and the bamboo walk open`)
} finally { await vite.close() }
