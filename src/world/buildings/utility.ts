import { concrete, facadeExtents, glazingTone, inset, metal, portal, rect, white, type BuildingMesh } from './kit'
import { atmPlanter } from './site-fixtures'

export function guardBuilding(g: BuildingMesh) {
  const h = 3.32, f = g.door()
  g.surface(g.plan, -.025, .23, concrete)
  g.surface(inset(g.plan, .26), .20, h - .23, 0xdfded2)
  g.surface(g.plan, h - .02, .27, g.spec.roof)
  g.surface(inset(g.plan, .42), h + .26, .30, 0xa6aca2)
  for (const wall of g.faces()) {
    const width = wall.length * .57
    wall.box(0, .88, -.06, wall.length, 1.29, .36, 0xa9aaa0)
    wall.box(0, h - .19, -.10, wall.length, .34, .47, 0xd7dbd1)
    if (width < 1.7 || wall.nx * f.nx + wall.nz * f.nz > .87) continue
    wall.glass(0, 1.97, -.124, width, 1.13, Math.max(2, Math.round(width / 1.7)), glazingTone(1))
    wall.box(0, 1.34, -.053, width + .28, .13, .31, 0x979c91)
  }
  portal(f, 2.4, 2.47, white, -.21)
  f.box(0, 3.16, .58, 3.91, .48, .17, g.spec.trim)
  f.label(g.spec.label, 0, 3.18, .671, 3.67, .36, '#fbf4df')
  f.glass(-3.38, 1.96, -.042, 2.66, 1.20, 3, glazingTone(0))
  g.box(-2.08, h + .89, -1.7, .098, .70, .101, 0x8c9691)
}

export function pavilionBuilding(g: BuildingMesh) {
  g.surface(g.plan, -.025, .17, concrete)
  g.surface(g.plan, 3.45, .25, g.spec.roof)
  for (const edge of g.faces(inset(g.plan, .24))) {
    const bays = Math.max(1, Math.round(edge.length / 2.8)), width = edge.length / bays
    edge.box(0, 3.16, 0, edge.length, .62, .22, white)
    edge.box(0, .25, 0, edge.length, .19, .22, concrete)
    for (let i = 0; i < bays; i++) {
      const u = (i + .5 - bays / 2) * width
      edge.glass(u, 1.59, -.071, width - .18, 2.5, 2, glazingTone(i % 3), g.spec.trim)
      edge.box(u - width / 2, 1.58, .01, .15, 2.63, .22, white)
    }
  }
}

export function clinicBuilding(g: BuildingMesh) {
  const [w, d] = g.spec.size, f = g.door(), eave = 3.52, roof = g.spec.roof, brick = g.spec.trim
  g.surface(g.plan, -.025, .22, 0x626966)
  g.surface(inset(g.plan, .13), .19, eave - .19, 0xdeddd0)
  const pitch = .174, span = w / 2 + .5, rise = span * Math.tan(pitch)
  for (const side of [-1, 1]) {
    g.box(side * span / 2, eave + rise / 2, 0, d + 1.02, .17, span / Math.cos(pitch), side > 0 ? roof : 0x647890, Math.PI / 2, false, side * pitch)
    for (let z = -d / 2; z <= d / 2; z += .44) {
      g.box(side * span / 2, eave + rise / 2 + .091, z, .024, .022, span / Math.cos(pitch), 0x8191a2, Math.PI / 2, true, side * pitch)
    }
    for (let y = .055; y < rise - .08; y += .105) {
      const width = Math.min(w - .2, 2 * (span - (y + .044) / Math.tan(pitch)))
      g.box(0, eave + y - .06, side * (d / 2 - .06), width, .108, .19, 0xc4c5b8)
    }
  }
  g.box(0, eave + rise + .027, 0, .18, .113, d + 1.06, 0x718198)
  // Set the drain and markings just above the courtyard pavers.
  const gutter = 6.76, drainLength = 11.4
  f.box(0, .064, gutter, drainLength, .012, .265, 0x42484a)
  for (const s of [-1, 1]) f.box(0, .071, gutter + s * .137, drainLength, .014, .034, 0x969b95)
  for (let x = -drainLength / 2 + .06; x < drainLength / 2; x += .127) {
    f.box(x, .075, gutter, .046, .016, .232, 0x707b78, true)
  }
  f.box(0, .070, gutter + .32, drainLength - .06, .016, .082, 0xece3d0)
  f.box(-.48, .070, 8.65, .11, .016, 3.14, 0xece3d0)
  for (let i = 0; i < 8; i++) {
    const z = 3.28 + i * .87
    for (const x of [-5.75, 5.75]) f.box(x, .067, z, .08, .012, .61, 0xeee7d5)
  }
  f.box(0, .115, 1.05, 11.8, .19, 2.57, 0x5a5e5e)
  f.box(0, .072, 2.49, 8.2, .095, 1.11, 0x686d6b)
  for (const u of [-2.55, -1.7, -.85, 0, .85, 1.7, 2.55]) f.box(u, .211, 1.93, .012, .005, .62, 0x535657)
  for (const offset of [-4.9, -2.65, 0, 2.65, 4.9]) {
    const width = !offset ? 3.48 : 1.52
    f.box(offset, 3.25, .031, width, .56, .102, brick)
    if (offset) {
      f.box(offset, .61, .039, width, .87, .102, brick)
      f.glass(offset, 1.87, .109, width - .16, 1.54, 2, 0x75827b, 0x343b37)
      f.box(offset, 1.08, .13, width + .13, .106, .23, 0xb5b9af)
    } else {
      f.glass(0, 1.52, .11, 3.25, 2.55, 4, 0x71827e, 0x38403c)
      for (const x of [-.13, .13]) f.box(x, 1.31, .238, .055, .39, .066, metal, true)
    }
  }
  f.box(0, 3.30, .16, w - .45, .096, .14, 0xc7c6b9)
  f.box(4.91, 2.75, .365, .63, .62, .31, 0xeaeae6)
  f.box(4.91, 2.75, .531, .124, .40, .019, 0xc53331)
  f.box(4.91, 2.75, .539, .40, .123, .022, 0xc53331)
  f.label('PHÒNG Y TẾ', 0, 3.31, .27, 2.95, .32, '#fff4df')
  f.box(0, .214, 1.1, 1.64, .017, .65, 0x345775)
  for (const s of [-1, 1]) {
    f.box(s * 5.2, .233, 1.3, 1.6, .21, .81, 0x777f70)
    for (let i = 0; i < 9; i++) f.plant(s * (4.49 + i * .18), .42 + (i % 3) * .08, 1.26 + (i % 2) * .21, .69)
    f.box(s * 3.63, .54, .60, .73, .09, .44, 0xa5ae99, true)
    for (const u of [-.25, .25]) f.box(s * 3.63 + u, .347, .60, .065, .39, .35, 0x939d99, true)
  }
  for (const side of [-1, 1]) {
    const wall = g.face(side * w / 2, 0, side * Math.PI / 2)
    for (const u of [-d * .27, 0, d * .25]) {
      wall.box(u, .70, .015, 1.54, 1.03, .15, brick)
      wall.glass(u, 1.88, .102, 1.42, 1.34, 2, 0x7b8c89)
    }
  }
}

export function atmBuilding(g: BuildingMesh) {
  const [w, d] = g.spec.size, front = g.face(-w / 2, 0, -Math.PI / 2), side = g.face(0, d / 2, 0)
  const purple = 0x5d5473, reveal = 0x5b6366
  g.surface(rect(0, .38, w + 2.42, d + 2.48), .015, .048, 0x8f8670)
  g.surface(g.plan, .051, .189, 0x383a3b)
  g.surface(inset(g.plan, .12), .239, .059, 0xdad9d1)
  g.surface(g.plan, 3.03, .13, g.spec.roof)
  g.box(0, 1.64, -d / 2 + .10, w - .15, 2.7, .18, 0xc8c7bd)
  g.box(w / 2 - .12, 1.64, -.25, .18, 2.7, d - .55, 0xbabbb2)
  g.box(0, 2.68, 0, w - .24, .075, d - .24, 0x6f7270)
  for (const f of [front, side]) {
    const width = f === front ? d : w
    f.box(0, 2.93, -.015, width + .11, .61, .16, g.spec.trim)
    f.box(0, 2.93, .066, width + .11, .61, .024, purple)
    f.box(0, .29, -.13, width - .02, .066, .42, reveal)
    f.box(0, 2.69, -.13, width - .02, .097, .42, reveal)
    for (let i = 0; i <= 3; i++) {
      const jamb = i === 0 || i === 3
      f.box(width * (i / 3 - .5), 1.49, jamb ? -.12 : -.29, jamb ? .15 : .051, 2.42, jamb ? .42 : .074, reveal)
    }
    g.glazing(...f.point(0, 1.49, -.32), width - .16, 2.38, f.yaw)
    f.panel(0, 1.24, -.30, width - .24, .12, 0x97798e)
    for (let i = 0; i < 11; i++) {
      const x = width * (.06 + i * .025)
      f.panel(x, 2.72 + i * .021, .084, width * .026, .075 + i * .022, 0xe78d30)
    }
    f.label(f === front ? 'TPBank' : 'LiveBank 24/7', -width * .18, 2.98, .087, width * .48, .26, '#fff7e5')
  }
  front.box(.075, 1.31, -.247, .048, .52, .07, metal, true)
  front.box(-.075, 1.31, -.247, .048, .52, .07, metal, true)
  front.box(0, .306, -.31, 1.41, .04, .21, 0xb2b5af)
  g.box(.92, 1.04, -.93, .75, 1.49, .64, 0xf0efeb)
  g.box(.92, 1.36, -.596, .37, .29, .056, 0x44345d)
  g.box(.92, 1.415, -.562, .27, .15, .019, 0x658cab)
  g.box(.92, 1.14, -.52, .32, .049, .23, 0xa2a2a0)
  g.box(-.90, .70, -.94, .93, .80, .56, 0xe2dad9)
  g.box(-.92, .47, -.31, .55, .35, .49, 0x94738b)
  side.label('TPBank', -.83, 2.03, -d + .23, 1.2, .235, '#584061')
  front.box(0, 2.64, -.68, 2.75, .041, .17, 0xfff8df, true)
  front.label('Vì chúng tôi hiểu bạn', -.68, 2.77, .088, 1.68, .12, '#fff5e6')
  front.box(-1.46, .49, .72, 1.68, .12, .45, 0xa3a59f)
  for (const u of [-2.15, -.77]) front.box(u, .254, .72, .15, .414, .46, 0x989a95)
  side.box(1.16, 1.24, -d + .37, 1.54, 1.12, .084, 0x634271)
  side.label('LIVEBANK', 1.16, 1.46, -d + .419, 1.15, .16, '#fff3ed')
  side.label('24/7', 1.16, 1.17, -d + .419, .81, .28, '#ffb350')
  front.box(1.38, 1.64, -.63, .86, 1.20, .18, 0x383845)
  front.box(1.38, 1.72, -.529, .72, .88, .031, 0x5f4186)
  for (const u of [1.028, 1.732]) front.box(u, 1.72, -.507, .021, .88, .017, 0x9a919e, true)
  front.box(1.38, 1.91, -.51, .66, .37, .012, 0x438baa)
  front.box(1.38, 1.58, -.51, .66, .20, .012, 0xe38939)
  front.label('LiveBank', 1.38, 1.87, -.50, .61, .16, '#fff7e5')
  front.label('24/7', 1.38, 1.58, -.50, .45, .15, '#fff7e5')
  const [x, z] = atmPlanter.at, [width, depth] = atmPlanter.size
  g.surface(rect(x, z, width, depth), .045, .28, 0x928c80)
  g.surface(rect(x, z, width - .16, depth - .16), .33, 0, 0x625748)
  for (const [u, v] of [[-.42, -.29], [.39, -.28], [-.38, .3], [.37, .32]]) {
    g.leaf(x + u, .52, z + v, .27, .22, .24, false, 0x314c2a)
  }
  const curbX = -w / 2 - 1.15, curbZ = d / 2 + 1.54
  const curb = 0xa4a39a
  g.box(curbX, .062, curbZ - 1.16, .18, .115, 2.32, curb)
  g.box(curbX + 1.21, .062, curbZ, 2.6, .115, .18, curb)
  for (let u = .52; u <= 2.1; u += .52) g.box(curbX + u, .119, curbZ, .018, .004, .18, 0x777d76, 0, true)
  for (let v = .52; v <= 2.1; v += .52) g.box(curbX, .119, curbZ - v, .18, .004, .018, 0x777d76, 0, true)
}

export function parkingBuilding(g: BuildingMesh) {
  const [w, d] = g.spec.size, f = g.door()
  const blue = 0x1b608e, gray = 0xa3afa9, post = 0x6d8078
  g.surface(g.plan, -.025, .108, 0xb4b8ae)
  g.surface(g.plan, 4.15, .23, g.spec.roof)
  g.surface(inset(g.plan, .25), 4.386, 0, 0x329390)
  for (const edge of g.faces()) {
    edge.box(0, 4.12, -.10, edge.length, .22, .18, 0x8a9d96)
    const count = Math.max(2, Math.round(edge.length / 3.5))
    for (let j = 0; j < count; j++) {
      const u = edge.length * (j / count - .5) + .18
      edge.box(u, 2.11, -.24, .16, 4.08, .18, post)
      edge.box(u, .15, -.24, .32, .15, .31, concrete, true)
    }
    for (let j = 0; j < 5; j++) edge.box(0, 3.09 + j * .205, -.14, edge.length - .06, .119, .17, gray)
    if (edge.nx * f.nx + edge.nz * f.nz < -.6) edge.box(0, 1.43, -.24, edge.length, 2.81, .12, 0x858f84)
  }
  for (let x = -w / 2 + .54; x < w / 2 - .55; x += .28) {
    const a = facadeExtents(g.plan, x, -1).edge, b = facadeExtents(g.plan, x, 1).edge
    if (b - a > .52) g.box(x, 4.403, (a + b) / 2, .042, .034, b - a - .34, 0x317b77, 0, true)
  }
  for (let x = -w / 2 + 2.9; x < w / 2 - 1; x += 3.6) {
    g.box(x, 3.89, 0, .14, .23, d - .32, post)
    g.box(x, 3.75, -3.5, .11, .076, 1.22, 0xf5e9c9, 0, true)
    g.box(x, 3.75, 3.5, .11, .076, 1.22, 0xf5e9c9, 0, true)
  }
  f.box(0, 3.56, .125, 7.9, .79, .17, blue)
  f.label('KHU ĐỂ XE   P', 0, 3.56, .216, 7.13, .54, '#fff8e8', 750)
  for (const s of [-1, 1]) {
    const u = s * 4.46, [x, , z] = f.point(u, 0, -.92)
    g.surface(rect(x, z, 1.64, 1.39), .12, 1.28, 0xc7cbc1)
    f.glass(u, 1.73, -.178, 1.24, .70, 2, glazingTone(0))
    f.box(u, 2.24, -.91, 1.88, .24, 1.64, gray)
    f.box(s * 2.72, 1.11, .11, 2.35, .072, .078, 0xebe3ca)
    for (let j = 0; j < 3; j++) f.box(s * (1.84 + j * .79), 1.113, .157, .38, .082, .033, 0xb2573d)
  }
}
