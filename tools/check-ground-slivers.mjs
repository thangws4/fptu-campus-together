import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { Matrix4, Scene } from 'three'
import { checkAvenueMarks, pavingSampler } from './check-parking.mjs'

const step = .25, maxWidth = 6
const palettes = {
  grass: [112, 157, 78], brick: [185, 91, 74], 'weathered-brick': [164, 125, 102], concrete: [203, 198, 184],
  asphalt: [86, 92, 98], gravel: [163, 155, 130], plaza: [178, 111, 79], driveway: [123, 125, 134],
  covered: [57, 68, 77], water: [63, 138, 164], sports: [45, 105, 178], penrose: [212, 208, 205],
}
const types = Object.keys(palettes)
const grass = types.indexOf('grass')
const paved = new Uint8Array(types.length), paving = new Uint8Array(types.length)
for (const name of ['brick', 'weathered-brick', 'concrete', 'asphalt', 'gravel', 'plaza', 'driveway', 'penrose']) paved[types.indexOf(name)] = 1
for (const name of ['brick', 'weathered-brick', 'concrete', 'asphalt', 'gravel', 'plaza', 'driveway']) paving[types.indexOf(name)] = 1
const scanDirections = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [-1, 2], [-1, 1], [-2, 1]]
// A paving kind is "inside" another when it is closed by that kind across a run
// narrower than this, or bordered by it almost all round below islandArea.
const maxInset = 6, islandArea = 200, minSeamArea = .5

function classify(layout, batches) {
  const { west, north, east, south } = layout.bounds
  const x0 = Math.floor(west), z0 = Math.floor(north)
  const width = Math.ceil((east - x0) / step), height = Math.ceil((south - z0) / step)
  const data = new Uint8Array(width * height).fill(types.indexOf('covered'))
  const finishes = new Uint8Array(data.length), tiles = [undefined]
  const heights = new Float32Array(data.length).fill(Infinity)
  const xAt = col => x0 + (col + .5) * step, zAt = row => z0 + (row + .5) * step
  function fill(ring, kind, plane, isCampus = false, finish = 0) {
    const code = types.indexOf(kind)
    const lo = Math.max(0, Math.ceil((Math.min(...ring.map(p => p[1])) - z0) / step - .5))
    const hi = Math.min(height, Math.ceil((Math.max(...ring.map(p => p[1])) - z0) / step - .5))
    const crossings = []
    for (let row = lo; row < hi; row++) {
      const z = zAt(row)
      crossings.length = 0
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const [ax, az] = ring[j], [bx, bz] = ring[i]
        if ((az > z) !== (bz > z)) crossings.push(ax + (bx - ax) * (z - az) / (bz - az))
      }
      crossings.sort((a, b) => a - b)
      for (let j = 0; j + 1 < crossings.length; j += 2) {
        const left = Math.max(0, Math.ceil((crossings[j] - x0) / step - .5))
        const right = Math.min(width, Math.ceil((crossings[j + 1] - x0) / step - .5))
        for (let col = left; col < right; col++) {
          const index = row * width + col, y = plane(xAt(col), z)
          if (!isCampus && y < heights[index]) continue
          data[index] = code; heights[index] = y; finishes[index] = finish
        }
      }
    }
  }
  fill(layout.campusBoundary, 'grass', () => -1, true)
  for (const { kind, tile, vertices, position: [ox, oz] } of batches) {
    if (!tiles.includes(tile)) tiles.push(tile)
    const finish = tiles.indexOf(tile)
    for (let i = 0; i < vertices.length; i += 9) {
      const ax = ox + vertices[i], ay = vertices[i + 1], az = oz + vertices[i + 2]
      const bx = ox + vertices[i + 3], by = vertices[i + 4], bz = oz + vertices[i + 5]
      const cx = ox + vertices[i + 6], cy = vertices[i + 7], cz = oz + vertices[i + 8]
      const ux = bx - ax, uz = bz - az, vx = cx - ax, vz = cz - az
      const det = ux * vz - uz * vx
      if (!det) continue
      const sy = ((by - ay) * vz - (cy - ay) * uz) / det
      const ty = ((cy - ay) * ux - (by - ay) * vx) / det
      fill([[ax, az], [bx, bz], [cx, cz]], kind, (x, z) => ay + sy * (x - ax) + ty * (z - az), false, finish)
    }
  }
  const box = f => [[-.5,-.5], [.5,-.5], [.5,.5], [-.5,.5]].map(([u, v]) => layout.world(u * f.size[0], v * f.size[1], f))
  for (const lake of layout.lakes) {
    fill(lake.outline, 'water', () => 1)
    for (const hole of lake.holes) fill(hole, 'grass', () => 1)
  }
  for (const f of [...layout.buildings, ...layout.shadedCourts]) fill(f.outline ?? box(f), 'covered', () => 2)
  for (const f of layout.courts) fill(f.outline ?? box(f), 'sports', () => 2)
  // The Alpha opening is walkable hardscape, not the roof shown from overhead.
  const [alpha] = layout.buildings
  const { left, right } = layout.penrose
  fill(alpha.outline, 'penrose', (x, z) => {
    const [u] = layout.local(x, z, alpha)
    return u > left && u < right ? 3 : -Infinity
  })
  fill(box(layout.frogGarden.court), 'gravel', () => 1)
  fill(layout.metaBridge.outline, 'covered', () => 3)
  const tileAt = (x, z) => tiles[finishes[Math.floor((z - z0) / step) * width + Math.floor((x - x0) / step)]]
  return { data, width, height, xAt, zAt, x0, z0, tileAt }
}

function narrowGrass({ data, width, height }) {
  const slit = new Uint8Array(data.length), runs = new Uint8Array(data.length)
  // Scan eight orientations; only runs closed by paving on both ends are eligible.
  for (const [dx, dz] of scanDirections) {
    const d = Math.hypot(dx, dz) * step, stride = dz * width + dx
    const limit = Math.ceil(maxWidth / d) - 1, starts = []
    for (let row = 0; row < height; row++) for (let col = 0; col < width; col++) {
      const i = row * width + col
      if (!paved[data[i]]) continue
      let y = row + dz, x = col + dx, n = 0
      while (n < limit && x >= 0 && x < width && y < height && data[y * width + x] === grass) {
        n++; y += dz; x += dx
      }
      if (!n || x < 0 || x >= width || y >= height || !paved[data[y * width + x]]) continue
      runs[i] = n; starts.push(i)
    }
    // A diagonal through a lawn's corner is not a strip. Across 3 m the margins
    // must stay roughly parallel (≤1 m width change and ≤1 m centre shift).
    const offset = Math.ceil(1.5 / d)
    for (const i of starts) {
      const n = runs[i], col = i % width, row = Math.floor(i / width)
      const continues = [-offset, offset].every(side => {
        for (let s = -Math.floor(1 / d); s <= Math.floor(1 / d); s++) {
          const x = col - dz * side + dx * s, z = row + dx * side + dz * s
          if (x < 0 || x >= width || z < 0 || z >= height) continue
          const m = runs[z * width + x]
          if (m && Math.abs(m - n) * d <= 1 && Math.abs(s + (m - n) / 2) * d <= 1) return true
        }
        return false
      })
      if (continues) for (let j = 1; j <= n; j++) slit[i + j * stride] = 1
    }
    for (const i of starts) runs[i] = 0
  }
  return slit
}

/**
 * Visible paving of one kind that sits inside another kind: a strip that ends
 * inside it or an enclosed patch. A run of kind A closed at both ends by the
 * same kind B (<6 m, margins roughly parallel) is "flanked". A flanked region
 * that opens onto something other than B on at most one side is a dead end or
 * an island; a band open on two sides crosses B and is left to the survey.
 */
function pavingInsets(classification) {
  const { data, width, height, xAt, zAt } = classification
  const flank = new Uint8Array(data.length), runs = new Uint8Array(data.length)
  for (const [dx, dz] of scanDirections) {
    const d = Math.hypot(dx, dz) * step, stride = dz * width + dx
    const limit = Math.ceil(maxInset / d) - 1, starts = []
    for (let row = 0; row < height; row++) for (let col = 0; col < width; col++) {
      const i = row * width + col, outer = data[i]
      if (!paving[outer]) continue
      let y = row + dz, x = col + dx
      if (x < 0 || x >= width || y >= height) continue
      const inner = data[y * width + x]
      if (!paving[inner] || inner === outer) continue
      let n = 0
      while (n < limit && x >= 0 && x < width && y < height && data[y * width + x] === inner) {
        n++; y += dz; x += dx
      }
      if (x < 0 || x >= width || y >= height || data[y * width + x] !== outer) continue
      runs[i] = n; starts.push(i)
    }
    const offset = Math.ceil(1.5 / d)
    for (const i of starts) {
      const n = runs[i], col = i % width, row = Math.floor(i / width)
      // One parallel neighbour suffices: a short stub has no room for both.
      const continues = [-offset, offset].some(side => {
        for (let s = -Math.floor(1 / d); s <= Math.floor(1 / d); s++) {
          const x = col - dz * side + dx * s, z = row + dx * side + dz * s
          if (x < 0 || x >= width || z < 0 || z >= height) continue
          const m = runs[z * width + x]
          if (m && data[z * width + x] === data[i] && Math.abs(m - n) * d <= 1 && Math.abs(s + (m - n) / 2) * d <= 1) return true
        }
        return false
      })
      if (continues) for (let j = 1; j <= n; j++) flank[i + j * stride] = data[i] + 1
    }
    for (const i of starts) runs[i] = 0
  }
  const found = [], seen = new Uint8Array(data.length), open = new Uint8Array(data.length)
  const neighbours = function* (j) {
    const x = j % width, z = Math.floor(j / width)
    if (x > 0) yield j - 1
    if (x < width - 1) yield j + 1
    if (z > 0) yield j - width
    if (z < height - 1) yield j + width
  }
  const describe = (kind, outer, cells, reason, crossing = false) => {
    let sx = 0, sz = 0, x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity
    for (const j of cells) {
      const x = xAt(j % width), z = zAt(Math.floor(j / width))
      sx += x; sz += z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z)
    }
    found.push({ kind: types[kind], outer: types[outer], reason, crossing, area: cells.length * step ** 2,
      at: [sx / cells.length, sz / cells.length], bounds: [x0, z0, x1, z1] })
  }
  // Openings are the non-B cells bordering a flanked region, grouped 8-connected.
  for (let i = 0; i < data.length; i++) {
    if (!flank[i] || seen[i]) continue
    const kind = data[i], outer = flank[i] - 1, cells = [i], rim = []
    seen[i] = 1
    for (const j of cells) for (const k of neighbours(j)) {
      if (seen[k] || open[k]) continue
      if (data[k] === kind && flank[k] === outer + 1) { seen[k] = 1; cells.push(k) }
      else if (data[k] !== outer) { open[k] = 1; rim.push(k) }
    }
    let openings = 0
    for (const j of rim) {
      if (open[j] !== 1) continue
      const group = [j]
      open[j] = 2
      for (const k of group) {
        const x = k % width, z = Math.floor(k / width)
        for (let v = Math.max(0, z - 1); v <= Math.min(height - 1, z + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(width - 1, x + 1); u++) {
          const m = v * width + u
          if (open[m] === 1) { open[m] = 2; group.push(m) }
        }
      }
      if (group.length > 1) openings++
    }
    for (const j of rim) open[j] = 0
    if (cells.length * step ** 2 < minSeamArea) continue
    if (openings < 2) describe(kind, outer, cells, openings ? `${types[kind]} strip ends inside ${types[outer]}` : `${types[kind]} island inside ${types[outer]}`)
    else describe(kind, outer, cells, `${types[kind]} band crosses ${types[outer]}`, true)
  }
  // Larger patches: a whole visible component bordered by one other kind.
  seen.fill(0)
  for (let i = 0; i < data.length; i++) {
    if (!paving[data[i]] || seen[i]) continue
    const kind = data[i], cells = [i], contacts = new Map()
    let rim = 0
    seen[i] = 1
    for (const j of cells) for (const k of neighbours(j)) {
      if (data[k] === kind) { if (!seen[k]) { seen[k] = 1; cells.push(k) } }
      else { rim++; contacts.set(data[k], (contacts.get(data[k]) ?? 0) + 1) }
    }
    if (cells.length * step ** 2 >= islandArea || cells.length * step ** 2 < minSeamArea) continue
    for (const [outer, count] of contacts) {
      if (paving[outer] && count >= .9 * rim) describe(kind, outer, cells, `${types[kind]} patch enclosed by ${types[outer]}`)
    }
  }
  return found
}

function components(mask, { width, height, xAt, zAt }) {
  const regions = []
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] !== 1) continue
    const queue = [i]
    mask[i] = 2
    let x0 = width, z0 = height, x1 = 0, z1 = 0, sx = 0, sz = 0
    for (const j of queue) {
      const x = j % width, z = Math.floor(j / width)
      x0 = Math.min(x, x0); x1 = Math.max(x, x1); sx += x
      z0 = Math.min(z, z0); z1 = Math.max(z, z1); sz += z
      for (let v = Math.max(0, z - 1); v <= Math.min(height - 1, z + 1); v++) {
        for (let u = Math.max(0, x - 1); u <= Math.min(width - 1, x + 1); u++) {
          const k = v * width + u
          if (mask[k] !== 1) continue
          queue.push(k); mask[k] = 2
        }
      }
    }
    regions.push({ points: queue, at: [xAt(sx / queue.length), zAt(sz / queue.length)], bounds: [xAt(x0), zAt(z0), xAt(x1), zAt(z1)] })
  }
  return regions.sort((a, b) => b.points.length - a.points.length)
}

// Surveyed planting beds and soil verges, never whole campus sectors. Each
// entry is backed by the cited ground/side view and the pano28 down mosaic.
const allowedVergeBoxes = [
  ['pano12', 'tree belt inland of the red ticket-gate lane', [287, -22, 305, -2]],
  ['pano98', 'planted curb at the end of the ball court', [309.8, 18.6, 312.8, 21.6]],
  ['pano27', 'planted curb bordering Epsilon overflow', [-131, -129.3, -71, -122.7], [-69, -129, -65, -125.5], [-73, -123.8, -70, -88.2]],
  ['pano27', 'open planting breaks at the ends of the northern shelters', [65.4, -139, 76.5, -133], [135.2, -130.4, 138.1, -127.7],
    [52.9, -138.3, 59.6, -134.8], [14, -129, 16.5, -127.1], [-130.7, -142.3, -125.3, -134.8],
    [-59.6, -138.4, -57.6, -135], [-54.8, -137.8, -49.2, -134.8], [199.6, -135.2, 200.1, -134.6]],
  ['pano73', 'narrow garden along the north wall of Epsilon', [-66.5, -116.8, -60, -103]],
  ['topview 2_5', 'tree row between the Epsilon gravel lot and the red road north of the nursery', [-133, -75, -66.5, -67]],
  ['pano66', 'planted median between the Epsilon and Delta walks', [-5, -79.5, 3.2, -68.3]],
  ['pano66', 'landscaped divider between the gray pavers and red lake walk', [-36.3, -54.4, -22, -45.5], [-16.7, -43.6, -13.3, -40]],
  ['pano14', 'grass by the stepping-stone approach, not continuous paving', [29.3, 2.8, 35.5, 8.5]],
  ['pano97', 'soil and tree line at the western end of the sports approach', [-244.5, -3.5, -236, 6.8]],
  ['pano78', 'island edging the bays on the north side of Đường 30m', [-126.3, 3.2, -117.8, 8.5]],
  ['pano88', 'planting pockets beside the south service junction', [-66.9, 39.2, -63.8, 42.2]],
  ['pano31', 'grass and planters within the garden and by the avenue', [72, 44.5, 89.8, 50.5], [70.5, 51, 74.8, 57.2],
    [83.6, 50.8, 89.3, 58.9], [89, 61.3, 98.8, 66.8]],
  ['pano18', 'lawn beside the east end of the garden path', [97.5, 60.1, 101.8, 62.7], [97, 64, 99.4, 66.8]],
  ['pano16', 'trees behind parking bays near the martial arts buildings', [110.8, 42.3, 139.8, 48.8],
    [39.6, 44.6, 44.6, 50.9], [42.9, 41.5, 47.7, 43.4], [46.1, 44, 53, 51]],
  ['pano16', 'planted verge between the avenue bends and the paths to Võ đường and The Thinker',
    [133, 41, 136.75, 42.5], [139.25, 44.75, 144, 50], [173.5, 41.75, 180.5, 49]],
  ['pano81', 'planting beside the café and ATM sidewalk', [119.8, 70, 121, 74.8]],
  ['pano21', 'narrow lawns between routes around Hồ Súng', [-74.8, 122.3, -60.8, 136.8], [-64.2, 134, -59.8, 138], [-8.5, 188.7, 8, 194.7]],
  ['pano108', 'dorm end-wall verges by the paths and stairs', [22.5, 154.5, 29.8, 164.5], [40.8, 166, 43.8, 169.4],
    [55, 189.5, 59.3, 193.5], [63.7, 184.4, 70, 191.5], [92.8, 188.2, 97, 194.6]],
  ['pano110', 'dorm end-wall planting beside the western campus loop', [-176, 183.5, -170.6, 190], [-112.5, 157.8, -109.5, 162], [-150, 116.4, -147, 121.3]],
]
const allowedVergeTraces = [
  ['pano23/front and right', 'bamboo strip between the straight footpath and the wider Gamma approach',
    1.85, [[-200.75, 56.5], [-194.25, 64], [-183.7, 77.6]]],
  ['pano19', 'tree line between the perimeter lanes on the east of Hồ Sen', 3.8, [[205, -133.5], [246, -84], [284, -39], [311, -9.2]]],
  ['pano98', 'real verge beside the road between the sports courts and Alpha', 4.3, [[274.7, 58.7], [295, 42.5], [314.5, 24]]],
]

// Real material changes where one paving kind ends inside another. Each entry
// cites the view that shows the seam; the box must contain the inset's centre.
const allowedInsets = [
  ['pano12/back, pano12/right', 'weathered-brick', 'brick', 'old gray pavers between the two orange lanes from the ticket gate to N16 end where the lanes meet', [317, 0, 358, 49]],
  ['pano16/back, mosaic', 'weathered-brick', 'brick', 'gray stall pavers under the north tree row, between the carriageway and the red Hồ Thiên Nga forecourt', [-86, 8, -22, 18]],
]

const vergeBoxes = allowedVergeBoxes.flatMap(([, , ...boxes]) => boxes)
const vergeSegments = allowedVergeTraces.flatMap(([, , radius, line]) =>
  line.slice(1).map((end, i) => [line[i], end, radius ** 2]))

export function checkGroundSlivers(layout, batches, { survey = false } = {}) {
  const classification = classify(layout, batches)
  const mask = narrowGrass(classification)
  if (survey) return { ...classification, candidates: components(mask, classification), insets: pavingInsets(classification) }
  const { data, width, xAt, zAt, x0, z0 } = classification
  // Pano31/right and pano18/left: these planted verges are required, not
  // gaps to fill. Check their interiors before accepting the surveyed edges.
  const { monkeyLawn, court, walk } = layout.frogGarden
  const material = (x, z) => types[data[Math.floor((z - z0) / step) * width + Math.floor((x - x0) / step)]]
  for (let x = 90; x <= 94; x += step) for (let z = 45; z <= 49.5; z += step)
    assert.equal(material(x, z), 'grass', `North garden verge at ${x},${z}`)
  for (let x = court.at[0] + walk.east + 1; x < court.at[0] + walk.eastRoad - .15; x += step) {
    for (let z = monkeyLawn.at[1] - 3; z <= monkeyLawn.at[1] + 3; z += step)
      assert.equal(material(x, z), 'grass', `Monkey lawn at ${x},${z}`)
  }
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const x = xAt(i % width), z = zAt(Math.floor(i / width))
    if (x >= court.at[0] + walk.east + walk.half && x < court.at[0] + walk.eastRoad &&
      Math.abs(z - monkeyLawn.at[1]) < monkeyLawn.size[0] / 2) mask[i] = 0
    if ((x >= 89.8 && x <= 94.25 && z >= 44.25 && z <= 50) ||
      vergeBoxes.some(([west, north, east, south]) => x >= west && x <= east && z >= north && z <= south) ||
      vergeSegments.some(([a, b, limit]) => layout.lineDistanceSq(x, z, a, b) <= limit)) mask[i] = 0
  }
  const unexpected = components(mask, classification)
  assert.equal(unexpected.length, 0, `Unsurveyed grass between paved surfaces (<${maxWidth} m): ${
    unexpected.map(({ at }) => at.map(n => n.toFixed(2)).join(', ')).join('; ')}`)
  const insets = pavingInsets(classification).filter(({ crossing, kind, outer, at: [x, z] }) => !crossing &&
    !allowedInsets.some(([, inner, around, , [west, north, east, south]]) => inner === kind && around === outer && x >= west && x <= east && z >= north && z <= south))
  assert.equal(insets.length, 0, `Paving kind inside another kind: ${
    insets.map(({ reason, area, at }) => `${reason} (${area} m²) at ${at.map(n => n.toFixed(2)).join(', ')}`).join('; ')}`)

  // Check the topmost finish, since all three locations share the same paving kind.
  const { tileAt } = classification
  for (const [x, z, tile] of [
    [278.80, 1.31, 'gate-herringbone'], [-24.34, 43.36, 'clinic-brick'],
    [-185.47, 79.90, 'bamboo-brick'], [-183.22, 82.35, 'bamboo-brick'], [-180.32, 79.5, 'bamboo-brick'],
    [-140.7, 121, 'laundry-brick'], [-53.7, 40.3, 'weathered-brick'],
  ]) assert.equal(tileAt(x, z), tile, `Paving finish at (${x}, ${z})`)
  // Pano23: keep the planted strip beside the path, never on the walking surface.
  const [start, end] = layout.bambooWalk
  const dx = end[0] - start[0], dz = end[1] - start[1], length = Math.hypot(dx, dz)
  for (let s = 0; s < length; s += .5) {
    const x = start[0] + dx * s / length, z = start[1] + dz * s / length
    assert(layout.canWalk(x, z), `Bamboo path blocked at ${s} m`)
    assert.equal(tileAt(x, z), 'bamboo-brick', `Bamboo paving finish at ${s} m`)
    for (const side of [-1.2, 0, 1.2]) {
      assert.equal(material(x - side * dz / length, z + side * dx / length), 'weathered-brick',
        `Bamboo paving interrupted at ${s} m, offset ${side} m`)
    }
  }
  // Pano12: check every cell of the apron up to the crest of the lotus bank.
  const bank = layout.offsetRing(layout.lakes[0].outline.slice(0, -1), layout.lotusBankWidth)
  const [gx, gz] = layout.parkingGate.at
  for (let x = Math.floor(gx) - 13 + step / 2; x < gx + 13; x += step) {
    for (let z = Math.floor(gz) - 13 + step / 2; z < gz + 13; z += step) {
      const [u, v] = layout.local(x, z, layout.parkingGate)
      if (Math.abs(u) > 10.25 || v < -3.15 || v > 6.5 || layout.inRing(x, z, bank)) continue
      assert.equal(material(x, z), 'weathered-brick', `Ticket gate paving at ${x}, ${z}`)
      assert.equal(tileAt(x, z), 'gate-herringbone', `Ticket gate finish at ${x}, ${z}`)
    }
  }
  for (const [x, z, kind] of [
    [-183.22, 82.35, 'weathered-brick'], [-190.05, 69.49, 'grass'],
    [-140.7, 121, 'weathered-brick'], [-139, 126.8, 'weathered-brick'], [-135.5, 126.45, 'grass'],
    [121.33, 83.95, 'asphalt'], [-24.34, 43.36, 'weathered-brick'],
  ]) assert.equal(material(x, z), kind, `Pano ground at (${x}, ${z})`)
  const [alpha] = layout.buildings
  for (let u = -8.5; u <= 8.5; u += .5) for (let v = 10.9; v <= 16; v += .5) {
    assert.equal(material(...layout.world(u, v, alpha)), 'driveway', `Penrose front opening: ${u}, ${v}`)
    assert.equal(material(...layout.world(u, -v, alpha)), 'weathered-brick', `Penrose rear opening: ${u}, ${-v}`)
  }
  for (let u = 24; u <= 58; u += 1) {
    for (const v of [-20, -19, -18.5])
      assert.equal(material(...layout.world(u, v, alpha)), 'brick', `Brick road from Alpha to ticket gate: ${u}, ${v}`)
    assert(layout.canWalk(...layout.world(u, -20, alpha)), `Alpha ticket gate road blocked at ${u} m`)
  }
  for (const [u, v, kind] of [
    [595, 833, 'weathered-brick'], [594, 853, 'weathered-brick'],
    [584, 877, 'weathered-brick'], [583, 892, 'weathered-brick'], [600, 908, 'weathered-brick'],
    [634, 925, 'brick'], [658, 943, 'brick'], [566, 859, 'grass'], [615, 865, 'grass'],
    [551, 869, 'grass'], [617, 891, 'grass'], [642, 918, 'grass'],
  ]) assert.equal(material(...layout.fromTopview([u, v])), kind, `Rear Alpha ground at Topview (${u}, ${v})`)
  const lotusCenter = [[581, 899], [583, 892], [585, 875], [592, 855], [594, 838]].map(layout.fromTopview)
  for (let i = 1; i < lotusCenter.length; i++) {
    const [x, z] = lotusCenter[i - 1], [endX, endZ] = lotusCenter[i]
    const length = Math.hypot(endX - x, endZ - z)
    for (let distance = 0; distance < length; distance += .25) {
      const at = [x + (endX - x) * distance / length, z + (endZ - z) * distance / length]
      assert.equal(material(...at), 'weathered-brick', `Paving interrupted on the Penrose–Hồ Sen approach at ${at}`)
      assert(layout.canWalk(...at), `Penrose–Hồ Sen approach blocked at ${at}`)
    }
  }
  for (const [u, v] of layout.frontPlaza.planters) {
    const at = layout.world(u, v, alpha)
    assert.equal(material(...at), 'driveway', 'Penrose planters must sit on gray paving')
    assert(!layout.canWalk(...at), 'The planters must still block walking')
  }
  let previous
  for (let v = -20; v <= 18; v += .25) {
    const at = layout.world(1.25, v, alpha), y = layout.walkHeight(...at)
    assert(layout.canWalk(...at), `Penrose through route blocked at ${v} m`)
    if (previous !== undefined) assert(Math.abs(y - previous) <= .16, `Penrose threshold changed height at ${v} m`)
    previous = y
  }
  for (const [x, z, kind] of [
    [344, 34, 'weathered-brick'], [-217.5, 45, 'weathered-brick'], [-53.7, 40.3, 'weathered-brick'], [-122.7, 5.6, 'brick'],
    // Concrete footways from Hồ Sen meet the avenue apron at its edge, not mid-pavement.
    [163.5, 32.5, 'brick'], [188.6, 31.7, 'brick'], [-161.3, 13.5, 'brick'], [-105, 17.4, 'brick'],
    [289, -9, 'grass'], [181, -143, 'grass'], [-11, 16, 'grass'], [12, 16, 'grass'], [-179, 3, 'grass'],
  ]) assert.equal(material(x, z), kind, `Surveyed ground at (${x}, ${z})`)
}

function checkGarden(layout, tileAt, buildFrogGarden) {
  const { court, paths, gates, gatePosts } = layout.frogGarden
  const segments = paths.flatMap(path => path.points.slice(1).map((b, i) => [path.points[i], b]))
  const clearance = (x, z) => Math.sqrt(Math.min(...segments.map(([a, b]) => layout.lineDistanceSq(x, z, a, b))))
  assert.equal(gates.length, 4)
  for (const [u, v, axis] of gates) {
    for (const along of [-.6, 0, .6]) {
      const at = layout.world(u + axis * along, v + (1 - axis) * along, court)
      assert(clearance(...at) < .01, `Gate off the walk at ${at}`)
      assert.equal(tileAt(...at), 'driveway')
    }
  }
  for (const post of gatePosts) assert(!layout.canWalk(...layout.world(...post, court)))
  let samples = 0
  for (const [a, b] of segments) {
    const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
    const steps = Math.ceil(length / .08)
    for (let i = 0; i <= steps; i++) for (const offset of [-.32, 0, .32]) {
      const x = a[0] + dx * i / steps - offset * dz / length, z = a[1] + dz * i / steps + offset * dx / length
      assert(layout.canWalk(x, z), `Garden walk blocked at ${x},${z}`)
      const tile = tileAt(x, z)
      assert(tile === 'driveway' || (tile === 'brick' && Math.hypot(x - b[0], z - b[1]) < 1.6 &&
        (b[0] === court.at[0] + layout.frogGarden.walk.westRoad || b[0] === court.at[0] + layout.frogGarden.walk.eastRoad)), `Broken garden paving at ${x},${z} (${tile})`)
      samples++
    }
  }
  const scene = new Scene(), garden = buildFrogGarden(scene, {})
  try {
    const leaves = scene.getObjectByName('Frog garden beds').geometry.attributes.position
    let nearest = Infinity
    for (let i = 0; i < leaves.count; i++)
      nearest = Math.min(nearest, clearance(...layout.world(leaves.getX(i), leaves.getZ(i), court)))
    assert(nearest >= layout.frogGarden.walk.half, `Foliage on walk at ${nearest} m from centre`)
    const braces = scene.getObjectByName('Frog trellis braces'), matrix = new Matrix4()
    for (let i = 0; i < braces.count; i++) {
      braces.getMatrixAt(i, matrix)
      const [x, y, z] = matrix.elements.slice(12)
      if (y < 1.9) assert(clearance(...layout.world(x, z, court)) >= layout.frogGarden.walk.half, 'Brace across garden walk')
    }
    console.log(`PASS: ${samples} walking samples, ${leaves.count} leaf vertices, closest ${nearest.toFixed(3)} m from centre`)
  } finally { garden.dispose() }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mode = process.argv[2]
  const vite = await createServer({ configFile: false, server: { watch: null, hmr: false } })
  try {
    const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
    const { campusPaving } = await vite.ssrLoadModule('/src/world/paths.ts')
    const { batches } = campusPaving()
    if (mode === '--survey') {
      const { data, width, height, candidates, insets } = checkGroundSlivers(layout, batches, { survey: true })
      const pixels = new Uint8Array(data.length * 3)
      for (let i = 0; i < data.length; i++) pixels.set(palettes[types[data[i]]], i * 3)
      const prefix = process.argv[3] ?? '/tmp/campus-ground'
      await writeFile(`${prefix}.ppm`, Buffer.concat([Buffer.from(`P6\n${width} ${height}\n255\n`), pixels]))
      await writeFile(`${prefix}.json`, JSON.stringify(candidates))
      for (const [i, { points, at, bounds }] of candidates.entries()) {
        console.log(`${i + 1}\t${points.length * step ** 2}\t${at.map(v => v.toFixed(2))}\t${bounds.map(v => v.toFixed(2))}`)
      }
      for (const { reason, area, at, bounds } of insets) {
        console.log(`inset\t${area}\t${at.map(v => v.toFixed(2))}\t${bounds.map(v => v.toFixed(2))}\t${reason}`)
      }
    } else {
      const paving = [...batches], tileAt = pavingSampler(paving)
      checkAvenueMarks(layout, tileAt)
      const { buildFrogGarden } = await vite.ssrLoadModule('/src/world/frog-garden.ts')
      checkGarden(layout, tileAt, buildFrogGarden)
      checkGroundSlivers(layout, paving)
      console.log('PASS: Campus grass verges and paved approaches')
    }
  } finally { await vite.close() }
}
