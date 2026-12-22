// Run from the project root. No listening socket or browser is needed.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { checkParking, pavingSampler } from './check-parking.mjs'

const vite = await createServer({ configFile: false, server: { middlewareMode: true, watch: null, hmr: false } })
try {
  const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
  const { wasteYard } = await vite.ssrLoadModule('/src/world/waste-yard-layout.ts')
  const { campusPaving } = await vite.ssrLoadModule('/src/world/paths.ts')
  const { landscapeTrees } = await vite.ssrLoadModule('/src/world/landscape-layout.ts')
  const { canWalk, campusBoundary, inRing, landmarks, local, parkingLayout, world } = layout
  const paving = [...campusPaving().batches], tile = pavingSampler(paving)
  checkParking(layout, paving)

  // Original 5.4 m brick road, fixed independently of the shelter and its paving.
  const a = [-82.89, 197.98], b = [-14.41, 197.14]
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const road = { at: a, turn: Math.atan2(a[1] - b[1], b[0] - a[0]) }
  let samples = 0
  for (let i = 0; i <= length * 10; i++) for (let j = -26; j <= 26; j++) {
    const p = world(i / 10, j / 10, road)
    assert(canWalk(...p) && tile(...p) === 'brick', `Broken dorm walk at ${p}`)
    samples++
  }
  const row = parkingLayout.dormRow
  const corners = [-.5, .5].flatMap(x => [-.5, .5].map(z => world(x * row.size[0], z * row.size[1], row)))
  const gap = Math.min(...corners.map(p => local(...p, road)[1])) - 2.7
  assert(gap > 0 && corners.every(p => inRing(...p, campusBoundary)))
  assert(parkingLayout.canopies.some(f => f.at === row.at && f.posts.every(p => !canWalk(...p.at))))
  console.log(`PASS: ${samples} brick walk samples, minimum roof clearance ${gap.toFixed(3)} m`)

  const { sheds, tanks, basin, fences, stacks } = wasteYard
  const solids = [...sheds, ...tanks, basin, ...fences, ...stacks]
  for (const { at } of solids) assert(inRing(...at, campusBoundary) && !canWalk(...at), `Missing yard obstacle at ${at}`)
  const trees = landscapeTrees()
  // Only the new trees beyond the OSM chord belong to the perimeter belt.
  const belt = trees.filter(t => t.id === 'waste-yard-belt')
  assert.equal(belt.length, 32)
  assert(belt.every(t => !inRing(...t.at, layout.mappedBoundary)))
  assert.equal(trees.filter(t => t.id === 'sports-goal-verge' && t.at[1] > 190).length, 8)
  for (const tree of trees) for (const shed of sheds) {
    const [x, z] = local(...tree.at, shed)
    const clearance = Math.hypot(Math.max(0, Math.abs(x) - shed.size[0] / 2 - .42),
      Math.max(0, Math.abs(z) - shed.size[1] / 2 - .44))
    assert(clearance >= tree.size * tree.spread * .48 + .5, `Tree clips shed at ${tree.at}`)
  }

  // Flood the yard in 10 cm cardinal steps from the public approach.
  const key = (x, z) => x * 10000 + z
  const queue = [[1100, 1930]], reachable = new Set([key(...queue[0])])
  assert(canWalk(110, 193))
  for (const [x, z] of queue) {
    for (const [u, v] of [[x - 1, z], [x + 1, z], [x, z + 1], [x, z - 1]]) {
      if (u < 965 || u > 1450 || v < 1920 || v > 2230 || reachable.has(key(u, v)) || !canWalk(u / 10, v / 10)) continue
      reachable.add(key(u, v))
      queue.push([u, v])
    }
  }
  const site = landmarks.find(spot => spot.id === 'waste-yard')
  const targets = [site.at, site.arrival, [123, 204.7], [120, 207], [127, 201], [132, 204], [130, 216], [140, 216], [112, 216]]
  for (const [x, z] of targets)
    assert(reachable.has(key(Math.round(x * 10), Math.round(z * 10))), `Unreachable yard target at ${x},${z}`)
  console.log(`PASS: ${solids.length} yard obstacles, ${reachable.size} connected cells, ${targets.length} targets, 8 goal trees`)
} finally {
  await vite.close()
}
