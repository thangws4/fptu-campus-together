import assert from 'node:assert/strict'

// Index the actual triangulated paving, including clipping around lawns and buildings.
export function pavingSampler(batches) {
  const bins = new Map(), cell = 8
  const key = (i, j) => i * 1024 + j
  for (const { tile, vertices, position: [x, z] } of batches) {
    for (let i = 0; i < vertices.length; i += 9) {
      const ax = vertices[i] + x, az = vertices[i + 2] + z
      const bx = vertices[i + 3] + x, bz = vertices[i + 5] + z
      const cx = vertices[i + 6] + x, cz = vertices[i + 8] + z
      const loX = Math.floor(Math.min(ax, bx, cx) / cell), hiX = Math.floor(Math.max(ax, bx, cx) / cell)
      const loZ = Math.floor(Math.min(az, bz, cz) / cell), hiZ = Math.floor(Math.max(az, bz, cz) / cell)
      const triangle = [ax, az, bx, bz, cx, cz, vertices[i + 1], vertices[i + 4], vertices[i + 7], tile]
      for (let col = loX; col <= hiX; col++) for (let row = loZ; row <= hiZ; row++) {
        const id = key(col, row)
        let bin = bins.get(id)
        if (!bin) bins.set(id, bin = [])
        bin.push(triangle)
      }
    }
  }
  return (x, z) => {
    let top = -Infinity, finish
    for (const [ax, az, bx, bz, cx, cz, ay, by, cy, tile] of bins.get(key(Math.floor(x / cell), Math.floor(z / cell))) ?? []) {
      const a = (bx - ax) * (z - az) - (bz - az) * (x - ax)
      const b = (cx - bx) * (z - bz) - (cz - bz) * (x - bx)
      const c = (ax - cx) * (z - cz) - (az - cz) * (x - cx)
      if (Math.max(a, b, c) > 1e-6 && Math.min(a, b, c) < -1e-6) continue
      const y = (a * cy + b * ay + c * by) / (a + b + c)
      if (y > top) { top = y; finish = tile }
    }
    return finish
  }
}

export function checkAvenueMarks(layout, tileAt) {
  const { avenueRows, markers, martialRow } = layout.parkingLayout
  const red = ['avenue-brick', 'buff-brick']
  assert.equal(avenueRows.filter(row => row.pad.bond === 'avenue').length, 4)
  let checked = 0
  for (const { frame, pad, marks, face } of avenueRows) {
    const allowed = pad.bond === 'avenue' ? red : [pad.finish ?? 'bay-brick']
    const dividers = marks.filter(m => m.size[0] < m.size[1])
    assert(dividers.length >= 2)
    for (const [i, mark] of marks.entries()) {
      assert(markers.includes(mark))
      // Include the full width at both tips. A 25 cm ground raster can miss a whole stripe.
      for (const u of [-.5, 0, .5]) for (let j = 0; j <= 40; j++) {
        const at = layout.world(u * mark.size[0], (j / 40 - .5) * mark.size[1], mark)
        assert(layout.inRing(...at, pad.ring) && allowed.includes(tileAt(...at)), `Parking stripe ${i} crosses paving at ${at}`)
      }
      checked++
    }
    for (const [i, m] of dividers.entries()) {
      assert.equal(m.size[1], dividers[0].size[1])
      assert(Math.abs(layout.local(...m.at, frame)[1]) < .001)
      for (const other of dividers.slice(i + 1))
        assert(Math.hypot(m.at[0] - other.at[0], m.at[1] - other.at[1]) > 2, 'Duplicate stall divider')
    }
    if (frame === martialRow) {
      assert.equal(dividers.length, 5)
      for (let i = 1; i < 100; i++) for (const offset of [-.05, .05]) {
        const at = layout.world((i / 100 - .5) * frame.size[0], face * (frame.size[1] / 2 + offset), frame)
        assert((offset < 0 ? allowed : red).includes(tileAt(...at)), `Broken aisle edge at ${at}`)
      }
    }
  }
  console.log(`PASS: ${checked} parking stripes on ${avenueRows.length} rows, both sides of the martial arts aisle edge`)
}

export function checkParking(layout, paving) {
  const { parkingLayout, alphaShedParking, buildings, campusBoundary, world, canWalk, inRing, inLake } = layout
  const onPaving = pavingSampler(paving)
  checkAvenueMarks(layout, onPaving)
  const shed = buildings.find(b => b.style === 'parking')
  const mistakes = []
  const report = (issue, at) => mistakes.push(`${issue}: ${at.map(n => n.toFixed(2)).join(', ')}`)
  for (const { ring } of parkingLayout.pads) {
    const x = ring.map(p => p[0]), z = ring.map(p => p[1]), right = Math.max(...x), bottom = Math.max(...z)
    // Rasterize each footprint on a 0.5 m lattice to catch uncovered strips, not just bare centers.
    let missed = false
    for (let u = Math.ceil(2 * Math.min(...x)) / 2; u < right && !missed; u += .5) {
      for (let v = Math.ceil(2 * Math.min(...z)) / 2; v < bottom; v += .5) {
        if (inRing(u, v, ring) && !onPaving(u, v)) { report('Cỏ hoặc nền hở trong bãi', [u, v]); missed = true; break }
      }
    }
  }
  const shedSpots = new Set(alphaShedParking.vehicles)
  for (const vehicle of layout.parkedVehicles) {
    const { kind, footprint: f } = vehicle
    const underAlpha = shedSpots.has(vehicle)
    for (const u of [-.5, 0, .5]) for (const v of [-.5, 0, .5]) {
      const at = world(u * f.size[0], v * f.size[1], f)
      const parked = underAlpha ? inRing(...at, shed.outline) :
        onPaving(...at) && parkingLayout.pads.some(pad => inRing(...at, pad.ring))
      if (!parked || !inRing(...at, campusBoundary) || layout.lakes.some(lake => inLake(...at, lake)))
        report(`Xe ${kind} không nằm trên mặt bãi`, at)
    }
  }
  for (const path of parkingLayout.aisles) {
    let missed = false
    for (let i = 1; i < path.length && !missed; i++) {
      const [x, z] = path[i - 1], [nx, nz] = path[i], n = Math.ceil(Math.hypot(nx - x, nz - z) / .4)
      for (let k = 0; k <= n; k++) {
        const at = [x + (nx - x) * k / n, z + (nz - z) * k / n]
        if (!onPaving(...at) || !canWalk(...at)) { report('Lối bãi xe hở hoặc bị chặn', at); missed = true; break }
      }
    }
  }
  for (const { at, id } of layout.buildingDoors) {
    if (layout.parkedVehicles.some(({ footprint }) => layout.inBox(...at, footprint, .75)))
      report(`Xe chắn cửa ${id}`, at)
  }
  for (const { at, arrival = at, id } of layout.landmarks) {
    if (layout.parkedVehicles.some(({ footprint }) => layout.inBox(...arrival, footprint, .75)))
      report(`Xe chắn điểm đến ${id}`, arrival)
  }
  const alpha = buildings.find(b => b.id === 'alpha')
  for (let u = -3; u <= 3; u += .5) for (let v = -20; v <= -9; v += .5) {
    const at = world(u, v, alpha)
    if (!canWalk(...at)) report('Trục ra sân sau Penrose bị chặn', at)
  }
  assert.equal(mistakes.length, 0, mistakes.join('\n'))
}
