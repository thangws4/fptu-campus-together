import { local, penrose, thinkerCourt, type Point, type Ring } from '../campus-layout'
import { clipX, facadeExtents, glazingTone, inset, metal, rect, white, type BuildingMesh, type Facade } from './kit'

const heights = [1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 5, 7]
const counts = [2, 2, 1, 2, 2, 2, 8, 3, 2, 3, 3, 4]
const { storyHeight: fh, ground, left: portalLeft, right: portalRight, height: portalHeight } = penrose
const terraceTurf = 0x768112

function courtVines(face: Facade, bay: number, bottom: number, column: number) {
  // Keep the creepers to the side of each loggia so its glazing stays open.
  const edge = (column % 4 === 1 ? -1 : 1) * bay * .29
  for (let strand = 0; strand < 5; strand++) {
    const u = edge + (strand - 2) * .15
    const length = 3 + (column + strand * 3) % 5
    for (let i = 0; i < length; i++) {
      const drift = .065 * Math.sin(strand * 2 + i * .8)
      const tint = (i + strand) % 3 === 0 ? 0x53623b : 0x354b2e
      face.g.leaf(...face.point(u + drift, bottom + .57 - i * .17, .10 + i * .014),
        .16, .18, .115, i > 2, tint)
    }
  }
}

function roofTerrace(g: BuildingMesh, block: Ring, left: number, right: number, y: number, equipment: boolean) {
  const terrace = inset(block, .78)
  const clipZ = (ring: Ring, z: number, side: number) =>
    clipX(ring.map(([x, v]): Point => [v, x]), z, side).map(([v, x]): Point => [x, v])
  // The broad terrace over Penrose has an open lawn around the equipment.
  const lawns = equipment ? [[-8.6, 8.6]] : [[-8.6, .68], [2.28, 8.6]]
  for (const [a, b] of lawns) {
    const lawn = clipZ(clipZ(terrace, a, 1), b, -1)
    if (lawn.length >= 3) g.surface(lawn, y + .087, .11, terraceTurf)
  }
  if (!equipment) {
    const walk = clipZ(clipZ(terrace, .68, 1), 2.28, -1)
    if (walk.length >= 3) g.surface(walk, y + .085, .10, 0xf5f4f2)
  }
  for (const [a, b] of [[left + .72, left + 1.82], [right - 1.82, right - .72]]) {
    const crosswalk = clipX(clipX(inset(block, .66), a, 1), b, -1)
    if (crosswalk.length >= 3) g.surface(crosswalk, y + .208, 0, 0xf5f4f2)
  }
  if (!equipment) return
  const x = (left + right) / 2 - 5.4, z = -3.8
  g.surface(rect(x, z, 6.75, 4.50), y + .2, .13, 0xf5f4f2)
  g.box(x - 2.05, y + .77, z, 1.5, .91, 3.5, white)
  for (const offset of [-.4, 1, 2.4]) {
    g.box(x + offset, y + .69, z - .18, 1.08, .70, 1.32, 0xbcbfb8)
    g.drum(x + offset, y + 1.06, z - .18, .39, .055, 0x5d655c, 0, false)
    g.box(x + offset, y + .66, z + .513, .72, .34, .047, 0x5d655c, 0, true)
  }
}

// Pano30 F/R: clipped shrubs below the ground-floor screens, broken by
// open bays and taller, multi-stem bushes at the ends of the screens.
function courtShrubs(g: BuildingMesh, courtX: number) {
  const greens = [0x2c3c3e, 0x334649, 0x435956, 0x516d55]
  const hedge = (from: number, to: number) => {
    for (let x = courtX + from; x < courtX + to; x += .43) {
      const z = facadeExtents(g.plan, x, -1).edge - .73
      g.leaf(x, .33, z, .43, .32, .41, false, greens[1])
      for (const side of [-1, 1])
        g.leaf(x + .16 * side, .49 + .06 * g.random(), z - .12, .25, .18, .26, true, greens[2 + Math.floor(2 * g.random())])
    }
  }
  hedge(-11.7, -6.6)
  hedge(-1.7, 3.9)
  hedge(5.6, 11.7)
  for (const [offset, height] of [[-11.6, 3.3], [-5.9, 3.7], [-1.5, 4.1], [3.8, 5.1], [8.4, 3.5], [11.6, 3.9]]) {
    const x = courtX + offset, z = facadeExtents(g.plan, x, -1).edge - .97
    for (let i = -2; i <= 2; i++) {
      const u = x + i * (.36 + g.random() * .14)
      const y = height - .75 - .30 * Math.abs(i) - g.random() * .34
      const v = z - .23 * g.random()
      const fork = .7 + .7 * g.random()
      const foot = x + i * .075
      g.rod([foot, -.03, z], [foot, fork, v], .055, 0x524332, false)
      g.rod([foot, fork, v], [u, y, v], .044, 0x5b4834, false)
      if (i !== 0) {
        const low = fork + g.random() * .4
        g.leaf((foot + u) / 2, (fork + y) / 2, v, .39, .52, .39, false, greens[0])
        g.leaf(foot + .08 * i, low, v, .43, .54, .39, false, greens[1])
        g.leaf(foot + .19 * i, low - .35, v - .13, .33, .44, .33, true, greens[2])
      }
      for (let j = 0; j < 6; j++) {
        const dx = .38 * Math.cos(j * 2.4 + i), dy = (j - 3) * .36 + g.random() * .2
        g.leaf(u + dx, y + dy, v, .48, .54, .45, false, greens[j % 3])
        g.leaf(u + dx * 1.5, y + dy + .12, v - .33, .34, .33, .35, true, greens[1 + j % 3])
      }
    }
  }
}

function penroseFloor(g: BuildingMesh) {
  // Subdivide a wheel of Robinson triangles into the two rhombi of a P3 tiling.
  const golden = (1 + Math.sqrt(5)) / 2
  const origin: Point = [0, .35]
  const split = ([x, z]: Point, [a, b]: Point): Point => [x + (a - x) / golden, z + (b - z) / golden]
  const clip = (polygon: Ring, min: number, max: number) => clipX(clipX(polygon, min, 1), max, -1)
  // Grey stone under the portal, matched to pano48 at noon with the shared wall finish tint.
  const palette = [0x3a3a39, 0x56544b, 0x5b594f, 0x54524b, 0x5d5a51]
  function tile(thick: boolean, a: Point, b: Point, c: Point, level: number) {
    if (level > 0) {
      if (thick) {
        const q = split(b, a), r = split(b, c)
        tile(true, r, c, a, level - 1); tile(true, q, r, b, level - 1); tile(false, r, q, a, level - 1)
      } else {
        const p = split(a, b)
        tile(false, c, p, b, level - 1); tile(true, p, c, a, level - 1)
      }
      return
    }
    const xClipped = clip([a, b, c], portalLeft + penrose.tileInset, portalRight - penrose.tileInset)
    if (xClipped.length < 3) return
    const zClipped = clip(xClipped.map(([x, z]): Point => [z, x]), penrose.tileBack, penrose.tileFront)
    if (zClipped.length < 3) return
    const tone = thick ? 1 + Math.abs(Math.round((b[0] + c[0]) * 5.5 + (b[1] + c[1]) * 6.5)) % 4 : 0
    g.surface(zClipped.map(([z, x]): Point => [x, z]), penrose.tile, 0, palette[tone])
  }
  for (let i = 0; i < 10; i++) {
    const angle = (2 * i - 1) * Math.PI / 10, next = angle + Math.PI / 5
    const b: Point = [15.9 * Math.cos(angle), 15.9 * Math.sin(angle)]
    const c: Point = [15.9 * Math.cos(next), 15.9 * Math.sin(next)]
    tile(false, origin, i % 2 ? b : c, i % 2 ? c : b, 6)
  }
}

export function alphaBuilding(g: BuildingMesh) {
  const [width] = g.spec.size
  const bay = (width - .08) / counts.reduce((total, n) => total + n, 0)
  const plan = g.plan
  const [courtX] = local(...thinkerCourt.at, g.spec), courtHalf = thinkerCourt.size[0] / 2
  const slice = (x1: number, x2: number) => clipX(clipX(plan, x1, 1), x2, -1)
  g.surface(plan, -.025, penrose.slab + .025, 0xbbb8ad)
  let left = -16.98 * bay, col = 0
  for (let i = 0; i < heights.length; i++) {
    const floors = heights[i], end = left + counts[i] * bay, roof = ground + floors * fh
    const block = slice(left, end)
    const core = inset(block, .38).map(([x, z]) => [x, z * .825] as const)
    // The white boxes above the pedestrian axis bridge two ground-level wings.
    const insidePortal = left < portalRight && end > portalLeft
    if (insidePortal) {
      const a = clipX(core, portalLeft, -1), b = clipX(core, portalRight, 1)
      if (a.length >= 3) g.surface(a, ground, portalHeight, 0xc5c7c0)
      if (b.length >= 3) g.surface(b, ground, portalHeight, 0xc5c7c0)
    }
    const base = ground + (insidePortal ? portalHeight : 0)
    g.surface(core, base, roof - base, 0xbac2bb)
    g.surface(block, roof - .23, .31, white)
    g.surface(inset(block, .39), roof + .081, 0, g.spec.roof)
    roofTerrace(g, block, left, end, roof, counts[i] === 8)
    for (const roofEdge of g.faces(inset(block, .25))) {
      if (roofEdge.length < .4) continue
      const crosswise = Math.abs(roofEdge.nx) > .93
      const neighbor = crosswise ? heights[i + (roofEdge.nx < 0 ? -1 : 1)] : undefined
      if (neighbor && neighbor > floors) continue
      if (neighbor && neighbor < floors) {
        const landing = (roofEdge.z - facadeExtents(plan, roofEdge.x, 1).edge + 1.35) * roofEdge.nx
        const a = -roofEdge.length / 2, b = roofEdge.length / 2
        for (const [from, to] of [[a, landing - .78], [landing + .78, b]]) {
          if (to - from > .05) roofEdge.rail((from + to) / 2, roof + .05, 0, to - from, 1.07)
        }
      } else roofEdge.rail(0, roof + .05, 0, roofEdge.length, 1.07)
    }
    for (let x = left + 1.7; x < end - .8; x += 4.2) {
      for (const side of [-1, 1]) {
        const z = facadeExtents(plan, x, side).edge - 2 * side
        g.box(x, roof + .25, z, 1.26, .32, .79, 0xd4d3c7)
        if (g.random() > .21) {
          g.box(x, roof + .91, z, .10, 1.2, .10, 0x746a46, 0, true)
          g.leaf(x, roof + 1.58, z, .79, .76, .69)
          g.leaf(x + .37, roof + 1.48, z + .2, .57, .42, .47, true)
        }
      }
    }
    if (i > 0 && heights[i - 1] !== floors) {
      const previous = heights[i - 1], sign = floors > previous ? 1 : -1
      const z = facadeExtents(plan, left, 1).edge - 1.35
      const rise = Math.abs(floors - previous), lo = ground + Math.min(floors, previous) * fh + .085
      const run = Math.min(rise * 4.35, counts[sign > 0 ? i - 1 : i] * bay - .44), a = left - sign * run, b = left + sign * .5
      g.box(b, lo + rise * fh, z, 1.1, .14, 1.68, metal)
      for (let j = 0; j < 20 * rise; j++) {
        const t = (j + .5) / (20 * rise)
        g.box(a + (b - a) * t, lo + rise * fh * t, z, .21, .071, 1.45, 0xaab3b3, 0, true)
      }
      for (const s of [-1, 1]) {
        const zz = z + .76 * s
        g.rod([a, lo, zz], [b, lo + rise * fh, zz], .10, metal, false)
        g.rod([a, lo + 1.06, zz], [b, lo + rise * fh + 1.06, zz], .052, metal, false)
        for (let j = 0; j <= 6 * rise; j++) {
          const t = j / (6 * rise), x = a + (b - a) * t, y = lo + rise * fh * t
          g.rod([x, y, zz], [x, y + 1.05, zz], .035, metal)
        }
      }
    }
    for (let j = 0; j < counts[i]; j++, col++) {
      const x = left + (j + .5) * bay
      for (const side of [-1, 1]) {
        const { edge, angle } = facadeExtents(plan, x, side)
        const face = g.face(x, edge, angle)
        for (let level = 0; level < floors; level++) {
          const bottom = ground + level * fh
          if (level < 2 && x > portalLeft - .8 && x < portalRight + .8) continue
          const closed = (col + level + (side < 0 ? 1 : 0)) % 2 === 0
          if (closed) {
            face.box(0, bottom + fh / 2, -.16, bay * .988, fh + .015, .59, (col * 3 + level) % 7 === 0 ? 0xe9e9e3 : white)
            if (level > 0) {
              const ventX = side === 1 ? bay * .29 : -bay * .29
              face.panel(ventX, bottom + fh - .58, .143, .82, .43, 0xd3d4cd, true)
              for (let vent = 0; vent < 3; vent++) for (let slot = -1; slot <= 1; slot++) {
                face.panel(ventX + slot * .26, bottom + fh - .47 - vent * .10, .158, .208, .035, 0x7f8581, true)
              }
            }
          } else {
            const behind = -1.68
            face.box(0, bottom + .17, -.73, bay * 1.002, .34, 1.91, white)
            face.box(0, bottom + fh - .13, -.73, bay * 1.002, .26, 1.91, white)
            face.box(0, bottom + fh - .268, -.88, bay * .892, .036, 1.60, 0x7a8480)
            for (const s of [-1, 1]) face.box(s * bay * .46, bottom + fh / 2, -.83, bay * .085, fh - .15, 1.70, 0xe4e4de)
            face.glass(0, bottom + 1.77, behind, bay * .83, 2.68, col % 3 === 0 ? 4 : 3, glazingTone((col + level) % 5))
            if (level === 0 && side < 0 && Math.abs(x - courtX) < courtHalf) {
              for (let u = -bay * .43; u <= bay * .43; u += .125)
                face.box(u, bottom + 1.46, -.24, .055, 2.64, .12, 0xbcb9ab)
            }
            if (level > 0) {
              face.rail(0, bottom + .31, -.03, bay * .89, .89, 0x929e9f)
              const u = (.18 - g.random() * .40) * bay
              face.box(u, bottom + .46, -.27, .97, .32, .47, 0xb4b7aa)
              face.plant(u, bottom + .88, -.25, 1.1)
              if ((col + level) % 5 === 0) face.plant(u + .3, bottom + .34, .03, .64)
              if (side < 0 && level === 1 && Math.abs(x - courtX) < courtHalf + bay * .5) {
                courtVines(face, bay, bottom, col)
              }
            }
            face.box(0, bottom + fh - .33, -.89, .29, .047, .29, 0xffedc9, true)
          }
        }
      }
    }
    // Slabs and steps share the full OSM outline; short end walls close each change in level.
    for (const wall of g.faces(block)) {
      if (Math.abs(wall.nx) < .91 || wall.length < 3) continue
      const neighbor = wall.nx < 0 ? heights[i - 1] ?? 0 : heights[i + 1] ?? 0
      for (let level = neighbor; level < floors; level++) {
        const n = Math.max(2, Math.floor(wall.length / 3.9)), w = wall.length / n
        for (let j = 0; j < n; j++) {
          const u = (j + .5 - n / 2) * w, y = ground + (level + .5) * fh
          if ((i + j + level) % 2 === 0) wall.box(u, y, -.22, w + .01, fh, .46, white)
          else {
            wall.box(u, y, -.47, w + .012, fh, .40, 0xd9dbd4)
            wall.glass(u, y, -.24, w * .75, fh * .65, 3, glazingTone((i + j + level) % 5))
            wall.rail(u, y - fh / 2 + .22, -.1, w * .86, .9)
          }
        }
      }
    }
    left = end
  }
  for (const { side, label, z } of penrose.entrances) {
    const yaw = side === 'left' ? Math.PI / 2 : -Math.PI / 2
    const x = penrose[side] + Math.sign(yaw) * penrose.glassInset, center = -.15
    const wall = g.face(x, center, yaw), door = g.door(`${g.spec.id}-${side}`)
    wall.box(0, 3.64, -.11, 17.4, 6.95, .16, 0x5b6563)
    for (let j = -2; j <= 2; j++)
      wall.glass(j * 3.33, 3.85, penrose.glassMount, 3.21, 2.74, 3, glazingTone(j + 2))
    // Keep the glazing continuous beside the door; the double leaves occupy its own lower opening.
    const offset = (center - z) * Math.sign(yaw), half = 8.54
    for (const [a, b] of [[-half, offset - 1.22], [offset + 1.22, half]]) {
      const width = b - a
      wall.glass((a + b) / 2, 1.22, penrose.glassMount, width, 2.14, Math.ceil(width / 1.09), glazingTone(2))
    }
    for (const leaf of [-1, 1]) {
      door.glass(leaf * .60, 1.22, 0, 1.18, 2.14, 1, glazingTone(4))
      door.box(leaf * 1.212, 1.224, .025, .05, 2.16, .047, 0x484f4e)
      door.box(leaf * .122, 1.18, .055, .031, .38, .043, 0xc0c5bf)
      door.box(leaf * .60, 1.43, .028, 1.13, .045, .016, 0xa18e57)
    }
    door.box(0, 2.42, .037, 1.62, .27, .06, 0x526258)
    door.label(label.toLocaleUpperCase('vi'), 0, 2.42, .073, 1.38, .18, '#f5f4df', 700)
  }
  const faceX = portalRight + 1.15, front = facadeExtents(plan, faceX, 1)
  const sign = g.face(faceX, front.edge, front.angle)
  sign.box(0, 4.25, .05, 3.03, 3.15, .13, white)
  sign.label('α', 0, 4.89, .126, 2.43, 1.69, '#db7825', 700)
  sign.label('ALPHA', 0, 3.84, .126, 2.69, .59, '#494745', 700)
  const entryFascia = facadeExtents(plan, 4.5, 1)
  g.face(4.5, entryFascia.edge, entryFascia.angle).label('SẢNH PENROSE', -4.4, portalHeight - .35, -.18, 7.75, .50, '#f0e9e1', 650)
  for (const [x, z] of penrose.posts) {
    g.box(x, 3.62, z, penrose.postWidth, 7.05, penrose.postDepth, white)
  }
  g.box(0, ground + portalHeight - .17, .03, 21.6, .24, 19.1, 0xa89b86)
  for (let z = -9.42; z < 9.61; z += .185) g.box(0, ground + portalHeight - .303, z, 21.57, .036, .14, 0xb8a78e, 0, true)
  for (let j = -3; j <= 3; j++) for (const s of [-1, 1]) {
    g.box(j * 2.45, ground + portalHeight - penrose.ceilingLightDrop, s * 3.3, .75, penrose.ceilingLightHeight, .20, 0xffedcb, 0, true)
  }
  penroseFloor(g)
  courtShrubs(g, courtX)
}
