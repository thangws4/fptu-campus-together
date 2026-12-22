import { concrete, facadeExtents, inset, rect, type BuildingMesh } from './kit'
import { canteenFloor, canteenHalls, canteenOneCourt, canteenOneWell, westHall, westLanterns, westSupports } from '../canteen-halls'

const beam = 0x65706e, rib = 0xb2bfbd, tile = 0x7d7e7b
const trussSteel = 0x545b58
const shopBackDepth = .24
// Centre of the lowest rib at Căng tin 1's lake opening: floor slab (0.15 m), the 2.53 m clear
// height read from pano86L/B, plus half the 0.2 m rib.
const lakeOpeningLouvre = .15 + 2.53 + .1
type Span = readonly [number, number]

function truss(g: BuildingMesh, x: number, start: number, end: number, roof: number) {
  const middle = (start + end) / 2, length = end - start
  const tie = roof - 1.30, eave = roof - .92, ridge = roof - .145
  const panels = Math.max(4, 2 * Math.round(length / 8)), step = length / panels
  const top = (z: number) => ridge - (ridge - eave) * Math.abs(z - middle) / (length / 2)
  g.box(x, tie, middle, .16, .17, length, trussSteel)
  g.rod([x, eave, start], [x, ridge, middle], .14, trussSteel, false)
  g.rod([x, ridge, middle], [x, eave, end], .14, trussSteel, false)
  for (let j = 0; j < panels; j++) {
    const a = start + j * step, b = a + step
    const low = j < panels / 2 ? a : b, high = j < panels / 2 ? b : a
    g.rod([x, tie, low], [x, top(high), high], .083, trussSteel, false)
    g.rod([x, tie, a], [x, top(a), a], .061, beam, true)
  }
}

function roofFan(g: BuildingMesh, x: number, z: number, mount: number, diameter: number) {
  const y = mount - .48, radius = diameter / 2
  g.rod([x, mount, z], [x, y, z], .077, trussSteel)
  g.drum(x, y, z, .215, .18, 0x717e79)
  g.drum(x, y - .103, z, .128, .035, trussSteel)
  for (let i = 0; i < 5; i++) {
    const yaw = i * Math.PI * 2 / 5 + .22
    g.box(x + Math.sin(yaw) * radius * .55, y + .02, z + Math.cos(yaw) * radius * .55,
      diameter * .066, .053, radius * .86, 0xc3c7c3, yaw, true, .025)
  }
}

/** Shell of an open canteen hall; the furniture inside is built from the shared hall layout. */
export function canteenBuilding(g: BuildingMesh) {
  const [w, d] = g.spec.size, serviceOne = g.spec.id === 'service'
  const hall = canteenHalls.find(item => item.building === g.spec.id)!, roofY = hall.roof
  const entry = g.door(), well = canteenOneWell, court = canteenOneCourt
  const openings = serviceOne ? [well, court] : westLanterns
  const holes = openings.map(({ x, z, width, depth }) => rect(x, z, width, depth))
  g.surface(g.plan, 0, .15, serviceOne ? tile : 0x5a5751)
  g.surface(g.plan, roofY, .17, g.spec.roof, holes)
  g.surface(inset(g.plan, .56), roofY + .173, 0, serviceOne ? 0xd9dcda : 0xd0dadd, holes)
  g.surface(inset(g.plan, 3.84), roofY + .433, .04, serviceOne ? 0xd3d6d3 : 0xc7d2d5, holes)
  for (let z = -d / 2 + 1.3; z < d / 2 - 1; z += 1.75) {
    let runs: Span[] = [[-w / 2 + .95, w / 2 - .95]]
    for (const opening of openings) {
      if (Math.abs(z - opening.z) >= opening.depth / 2 + .1) continue
      const lo = opening.x - opening.width / 2 - .1, hi = opening.x + opening.width / 2 + .1
      runs = runs.flatMap(([a, b]) => [[a, Math.min(b, lo)], [Math.max(a, hi), b]] as Span[])
    }
    for (const [a, b] of runs) if (b - a > .5) g.box((a + b) / 2, roofY - .14, z, b - a, .085, .092, beam, 0, true)
  }
  for (const f of g.faces()) {
    if (f.length < .8) continue
    const uDoor = (entry.x - f.x) * f.nz - (entry.z - f.z) * f.nx, end = f.length / 2
    const doorway = Math.abs(uDoor) < end && Math.abs((entry.x - f.x) * f.nx + (entry.z - f.z) * f.nz) < .12
    const roofEdge = f.point(0, roofY + .327, -2.0)
    g.box(...roofEdge, f.length - .19, .065, 3.95, Math.abs(f.nx) > .65 ? 0xc7ceca : 0xd3d9d4, f.yaw, false, .082)
    f.box(0, roofY - .13, -.079, f.length, .34, .18, 0x909c98)
    f.box(0, roofY + .114, .03, f.length, .104, .30, 0xa3afac)
    if (hall.west && Math.abs(f.z) > d / 2 - .1) {
      f.box(0, 3.43, -shopBackDepth / 2, f.length, 6.56, shopBackDepth, 0xbcbcb4)
      f.box(0, .47, .015, f.length, .64, .04, 0xcd641e)
      continue
    }
    f.box(0, 4.94, -.11, f.length - .08, .25, .17, rib)
    for (let i = 0; i < 7; i++) {
      f.box(0, 5.19 + i * .228, -.12, f.length - .15, .11, .27, i % 4 === 0 ? 0xc3cbc8 : 0xaeb8b6, i % 2 === 1)
      f.box(0, 5.15 + i * .228, .018, f.length - .15, .031, .072, 0xd6dedc, true)
    }
    // Hall 1's long sides hang louvre panels lower: to 2.5 m by the lake (pano86B, level with the vending
    // machine top) and 3.0 m on the road side (pano82R). Openings keep their full height and no rail.
    const longSide = f.length > 40, louvreBottom = hall.west ? 4.05 : !longSide ? 4.94 : f.z > 0 ? 2.5 : 3.0
    // Hall-local z maps to shell -z in hall 2 and shell +x in hall 1.
    const side = hall.west ? -Math.sign(f.x) : f.z < 0 ? 1 : -1
    const gaps = hall.openings.filter(gap => (hall.west || longSide) && gap.side === side).map(({ from, to }): Span => {
      const along = (z: number) => hall.west ? (z + f.z) * f.nx : (z - f.x) * f.nz
      return [Math.min(along(from), along(to)), Math.max(along(from), along(to))]
    })
    let runs: Span[] = [[-end, end]]
    if (hall.west) {
      const { counterEdge, sideWall, apron } = westHall
      runs = [[-counterEdge, counterEdge]]
      const back = end - shopBackDepth
      for (const sign of [-1, 1]) {
        f.box(sign * (back + counterEdge) / 2, 2.54, -sideWall / 2, back - counterEdge, 4.78, sideWall, 0xcac9bf)
      }
      // A shallow continuation of the tiled floor meets the path at each break in the rail.
      const angle = Math.atan2(canteenFloor, apron)
      for (const [a, b] of gaps) {
        g.box(...f.point((a + b) / 2, canteenFloor / 2 - .04, apron / 2), b - a, .08,
          Math.hypot(apron, canteenFloor), 0x45454a, f.yaw, false, angle)
      }
      for (let u = -end + 1; u < end; u += 1.95) f.box(u, 5.37, -.28, .093, 2.8, .1, beam, true)
    }
    const louvreRuns = runs
    for (const [lo, hi] of gaps) runs = runs.flatMap(([a, b]) => [[a, Math.min(b, lo)], [Math.max(a, hi), b]] as Span[])
    for (const [a, b] of runs) {
      if (b - a < .3) continue
      f.rail((a + b) / 2, .15, -.035, b - a, .88, hall.west ? 0x414d4e : 0x85918b)
      f.box((a + b) / 2, .59, -.045, b - a, .049, .056, 0x96a09a)
      if (hall.west) {
        f.box((a + b) / 2, .235, -.09, b - a, .17, .18, beam)
      }
    }
    // The gable louvres span the open bays too (84F/B).
    for (const [a, b] of hall.west ? louvreRuns : runs) {
      if (b - a < .3 || louvreBottom > 4.9) continue
      f.box((a + b) / 2, louvreBottom, -.11, b - a - .08, .2, .17, rib)
      for (let y = louvreBottom + .2; y < 4.85; y += .228) f.box((a + b) / 2, y, -.12, b - a - .15, .11, .27, 0xaeb8b6, true)
    }
    // Pano86L/B: louvres continue over the lake opening, hung higher than over the railed bays.
    // The opening's bottom edge reads 2.50 m (86B, at the near post) and 2.57 m (86L, at the Highlands
    // jamb) above the floor, from the post and jamb feet with the registered 1.45 m eye.
    if (serviceOne && longSide && f.z > 0) {
      for (const [a, b] of gaps) {
        f.box((a + b) / 2, lakeOpeningLouvre, -.11, b - a, .2, .17, rib)
        for (let y = lakeOpeningLouvre + .2; y < 4.85; y += .228) f.box((a + b) / 2, y, -.12, b - a - .07, .11, .27, 0xaeb8b6, true)
      }
    }
    // Both long sides use the shared post grid below.
    const count = longSide || hall.west ? 0 : Math.max(2, Math.round(f.length / 5.2))
    for (let j = 0; j < count; j++) {
      const u = f.length * (j / count - .5) + .14
      if (doorway && Math.abs(u - uDoor) < hall.doorHalf + .51) continue
      f.box(u, 3.52, -.25, .32, 6.71, .32, g.spec.trim)
      f.box(u, .27, -.25, .39, .27, .43, 0x94998e, true)
      if (j % 3 === 0) f.box(u + .225, 3.55, -.16, .075, 6.86, .076, 0x9ba7a4)
    }
  }
  for (const [x, z] of hall.edgeColumns) {
    const u = serviceOne ? z : -x, v = serviceOne ? -x : -z
    g.box(u, 3.52, v, .47, 6.71, .47, g.spec.trim)
    g.box(u, .27, v, .49, .27, .49, 0x94998e, 0, true)
  }
  if (serviceOne) {
    // Pano82B (141.5°–160°): a closed white slat wall on the road side between the posts at z 5.51 and 12.6.
    for (let y = .35; y < 2.9; y += .2) g.box(10.0, y, -20.62, 4.7, .12, .05, 0xe8ebe8, 0, true)
    for (const z of [7.7, 10.0, 12.3]) g.box(z, 1.6, -20.6, .06, 2.9, .08, 0xc9cecb)
  }
  const fanLine = serviceOne ? 1.15 : 11.9, trussPitch = serviceOne ? 5.18 : 5.95
  for (let x = fanLine - Math.floor((fanLine + w / 2 - 1.35) / trussPitch) * trussPitch; x < w / 2 - 1; x += trussPitch) {
    const south = facadeExtents(g.plan, x, 1).edge - .34, north = facadeExtents(g.plan, x, -1).edge + .34
    let runs: Span[] = [[north, south]]
    for (const opening of openings) {
      if (Math.abs(x - opening.x) >= opening.width / 2 + .14) continue
      const lo = opening.z - opening.depth / 2 - .14, hi = opening.z + opening.depth / 2 + .14
      runs = runs.flatMap(([a, b]) => [[a, Math.min(b, lo)], [Math.max(a, hi), b]] as Span[])
    }
    for (const [a, b] of runs) if (b - a > 1.5) truss(g, x, a, b, roofY)
    if (hall.west) {
      if (Math.abs(Math.abs(x) - 2 * fanLine) < .01) {
        for (const z of [-8.2, 8.2]) roofFan(g, x, z, roofY - 1.4, 4.75)
      } else if (Math.abs(x) < .01 || Math.abs(Math.abs(x) - fanLine) < .01) {
        for (const z of [-11.55, 13]) roofFan(g, x, z, roofY - 1.4, 4.75)
      }
      continue
    }
    if (Math.abs(x - fanLine) < .01 || Math.abs(x - fanLine - 3 * trussPitch) < .01) {
      const node = (north + south) / 2, diameter = 4.5
      for (const z of [node, node - 10, node + 10]) {
        if (!runs.some(([a, b]) => z > a + diameter / 2 && z < b - diameter / 2)) continue
        roofFan(g, x, z, roofY - 1.36, diameter)
        if (z === node) {
          for (const dx of [-2.36, 2.36]) for (const dz of [-2.52, 2.52]) {
            g.rod([x, roofY - 1.21, z], [x + dx, roofY - .21, z + dz], .103, trussSteel, false)
          }
        }
      }
    }
    for (const z of [-d * .33, -.16, d * .33]) {
      g.box(x + 1.64, 5.18, z, 1.85, .087, .142, 0xf6e9cb, 0, true)
      g.box(x + 1.64, 5.57, z, .059, .80, .061, beam, 0, true)
    }
  }
  if (serviceOne) {
    // Topview: the smaller square is open to a tree. The larger, darker square is a louvred lantern
    // over open dining floor; the hall columns carry its corners (pano82L).
    for (const [index, opening] of holes.entries()) {
      const { x, z } = index ? court : well
      if (index) {
        for (const f of g.faces(opening, true)) {
          f.box(0, roofY + .19, -.12, f.length + .25, .23, .42, 0xc0c5c1)
          for (let j = 0; j < 6; j++) f.box(0, roofY + .42 + .23 * j, 0, f.length, .096, .18, rib)
        }
        g.box(x, roofY + 1.86, z, court.width + .9, .14, court.depth + .9, 0x8d897c)
        continue
      }
      g.surface(opening, .149, .02, 0x7a8165)
      // Pano82F: one orange column at each corner of the tree well, louvres hung between them down to 3.6 m.
      for (const f of g.faces(opening, true)) {
        f.box(0, roofY + .19, -.12, f.length + .25, .23, .42, 0xc0c5c1)
        f.box(f.length / 2, 3.53, 0, .47, 6.75, .47, g.spec.trim)
        f.box(0, 3.6, 0, f.length - .47, .14, .2, rib)
        for (let y = 3.83; y < 6.6; y += .23) f.box(0, y, 0, f.length - .47, .096, .18, rib)
      }
      g.box(x, .252, z, well.planter[0], .20, well.planter[1], 0x9b9a82)
      g.box(x, 2.19, z, .26, 4.07, .30, 0x726040)
      for (let j = 0; j < 7; j++) {
        const turn = j * 2.39, dx = Math.cos(turn) * (1.12 + j / 9), dz = Math.sin(turn) * (1.12 + j / 8)
        const y = 5.88 + (j % 3) * .29
        g.rod([x, 2.78, z], [x + dx, y, z + dz], .097, 0x756444)
        g.leaf(x + dx, y, z + dz, 2.06, 1.02, 1.75)
      }
    }
  } else {
    // The support lines run between the two gables, across the dining rows.
    for (const [i, { x, z, width, depth }] of westLanterns.entries()) {
      for (const f of g.faces(holes[i], true)) {
        f.box(0, roofY - .99, 0, f.length, .69, .34, 0x989a99)
        f.box(0, roofY + .36, 0, f.length, .33, .26, 0x939692)
        for (let j = 0; j < 13; j++) f.box(0, roofY - .56 + .17 * j, 0, f.length, .085, .2, rib)
        for (let u = -f.length / 2; u < f.length / 2; u += f.length / 5) {
          f.box(u, roofY + .48, 0, .1, 2.28, .23, beam)
        }
      }
      const half = depth / 2 + .35
      for (const sign of [-1, 1]) {
        g.box(x, roofY + 1.86, z + sign * half / 2, width + .7, .15, half + .05,
          sign < 0 ? 0xbbc8cb : 0xd7dfe0, 0, false, sign * .095)
        for (let u = -5.6; u <= 5.7; u += 1.4) {
          g.box(x + u, roofY + 1.95, z + sign * half / 2, .038, .035, half, 0x9ba7a7, 0, false, sign * .095)
        }
      }
      for (const dx of [-5.9, 0, 5.9]) truss(g, x + dx, z - depth / 2, z + depth / 2, roofY + 2.2)
      roofFan(g, x, z, roofY + .9, 4.75)
    }
    for (const z of [-11.55, ...westSupports.map(v => -v), 13]) g.box(0, roofY - 1.28, z, w, .14, .15, trussSteel)
    g.box(0, roofY - .16, 0, .21, .22, d, trussSteel)
    for (const z of [-17.8, -11.35, 8.35]) for (let x = -23.8; x < 23; x += trussPitch) {
      g.rod([x, roofY - .24, z], [x + trussPitch, roofY - .24, z + 6.4], .042, beam)
      g.rod([x, roofY - .24, z + 6.4], [x + trussPitch, roofY - .24, z], .042, beam)
    }
  }
  if (serviceOne) for (let x = -w / 2 + 2.1; x < w / 2 - 2; x += 2.05) {
    const south = facadeExtents(g.plan, x, 1).edge - .48, north = facadeExtents(g.plan, x, -1).edge + .48
    g.box(x, .155, (south + north) / 2, .016, .008, south - north, 0x9fa79b, 0, true)
    g.box(x, roofY + .183, (south + north) / 2, .022, .018, south - north, 0xb7c0bb, 0, true)
  }
  if (hall.west) return
  entry.box(0, .032, 2.86, 4.40, .064, 6.95, 0xa4a69c)
  for (let j = 0; j < 9; j++) {
    const depth = .36 + j * .70
    entry.box(0, .064, depth, 4.33, .006, .022, 0x888f88, true)
    for (const u of [-1.48, 0, 1.48]) entry.box(u + (j % 2 ? .34 : 0), .065, depth + .35, .019, .008, .67, 0x92978e, true)
  }
  // The step slab matches the walkable doorway (walkHeight): hall 1's arcade end is a plain opening without a portal.
  entry.box(0, .081, .62, 2 * (hall.doorHalf + .32), .155, 2.48, concrete)
}
