import { domCafe } from '../campus-layout'
import { concrete, metal, rect, type BuildingMesh } from './kit'

const steel = 0x424440, shade = 0x8f9187, orange = 0xd68128, tile = 0xb6b6ac

export function domCafeBuilding(g: BuildingMesh) {
  const [w, d] = g.spec.size, { slab, deck, roof, posts, planters, sign, steps, tables, chairs } = domCafe
  const h = 3.66, fascia = 5.05, front = d / 2
  g.surface(deck, -.045, slab + .045, concrete)
  g.surface(deck, slab + .002, 0, tile)
  // Tile joints stop at the polygon edge instead of drawing through the planting beds.
  for (const alongX of [true, false]) for (let line = -8.4; line < (alongX ? 9.1 : 12); line += .72) {
    const ends: number[] = []
    for (let i = 0; i < deck.length; i++) {
      const a = deck[i], b = deck[(i + 1) % deck.length], n = alongX ? 0 : 1
      if ((a[n] > line) === (b[n] > line)) continue
      ends.push(a[1 - n] + (b[1 - n] - a[1 - n]) * (line - a[n]) / (b[n] - a[n]))
    }
    if (ends.length < 2) continue
    const [a, b] = ends, center = (a + b) / 2, length = Math.abs(b - a) - .02
    if (length > 0) g.box(alongX ? line : center, slab + .006, alongX ? center : line,
      alongX ? .017 : length, .006, alongX ? length : .017, 0x95968e, 0, true)
  }
  g.surface(g.plan, h + slab, .13, 0x777973)
  g.surface(roof, fascia, .22, g.spec.roof)
  for (const face of g.faces(roof)) face.box(0, fascia + .065, 0, face.length, .215, .105, shade)
  for (const [i, [x, z]] of posts.entries()) {
    g.box(x, (fascia + slab) / 2, z, .24, fascia - slab, .24, orange)
    g.box(x, slab + .11, z, .27, .22, .27, 0x9e744f)
    if (i) {
      const [u, v] = posts[i - 1]
      g.rod([u, fascia - .14, v], [x, fascia - .14, z], .19, steel, false)
    }
  }
  // Gray louver skirts shelter the open veranda without closing it off at eye level.
  for (const edge of [g.face(8.79, -.59, Math.PI / 2, 9.42), g.face(8.23, 6.12, 1.89, 4.68)]) {
    for (let i = 0; i < 7; i++) edge.box(0, 3.83 + i * .173, 0, edge.length, .122, .19, i % 3 ? shade : 0xa8a89b)
  }
  for (const [x, z] of [[-6.55, 4.73], [-1.9, 6.25], [3.75, 7.67], [7.45, 5.79]]) {
    g.rod([x, fascia, z], [x, h + slab - .18, z], .048, steel)
    g.box(x, h + slab - .18, z, .15, .09, .69, steel, 0, true)
    g.nightLens(x, h + slab - .239, z, .09, .035, .54)
  }

  const glazing = (x: number, z: number, yaw: number, span: number, count: number) => {
    const face = g.face(x, z, yaw)
    face.box(0, slab + .135, 0, span, .27, .15, orange)
    face.box(0, slab + 3.52, 0, span, .27, .16, orange)
    g.glazing(...face.point(0, slab + 1.8, .007), span, 3.14, yaw)
    for (let i = 0; i <= count; i++) face.box(span * (i / count - .5), slab + 1.78, .02, .066, 3.08, .091, steel)
  }
  const door = g.door(), dx = door.x, halfDoor = 1.14
  const l = dx - halfDoor + w / 2, r = w / 2 - dx - halfDoor
  glazing(-w / 2 + l / 2, front, 0, l, 3)
  glazing(dx + halfDoor + r / 2, front, 0, r, 4)
  glazing(-w / 2, .15, -Math.PI / 2, d - .31, 5)
  glazing(w / 2, 1.17, Math.PI / 2, 7.98, 4)
  g.box(0, slab + h / 2, -front, w, h, .21, 0xc18a54)
  g.box(w / 2, slab + h / 2, -3.96, .19, h, 2.61, 0xab7645)
  for (const x of [-w / 2, w / 2]) for (const z of [-front, front]) {
    g.box(x, slab + h / 2, z, .25, h, .26, orange)
  }
  // Double glass door: orange jambs, warm white fascia and the paired pull handles.
  door.box(0, slab + 3.35, 0, 2.56, .66, .22, orange)
  door.box(0, slab + 3.33, .129, 2.31, .424, .10, 0x315b49)
  door.label('TWITTER BEANS COFFEE', 0, slab + 3.34, .186, 2.17, .28, '#fff4dd', 800)
  g.glazing(...door.point(0, slab + 1.505, .028), 2.22, 3.01, door.yaw)
  door.box(0, slab + 1.5, .038, .035, 3, .055, steel)
  for (const side of [-1, 1]) {
    door.box(side * 1.17, slab + 1.51, .0, .207, 3.02, .29, orange)
    door.box(side * .125, slab + 1.13, .115, .038, .60, .053, metal, true)
  }
  door.label('WELCOME', -.57, slab + 1.03, .055, .53, .16, '#fff7d4', 750)
  g.box(dx, slab + .012, 6.02, 1.73, .025, .77, 0x514e43, 0, true)

  // Interior silhouettes remain visible through the outside glazing.
  g.box(3.95, slab + .55, -2.85, 6.06, 1.10, .83, 0x986642)
  g.box(3.95, slab + 1.105, -2.86, 6.3, .13, .95, 0x6d5039)
  g.box(6.1, slab + 1.32, -2.85, 1.31, .35, .68, 0xb7b09b)
  for (const x of [1.7, 3.7, 5.7]) {
    g.box(x, slab + 2.52, -5.1, 1.8, .82, .08, 0x9b4029)
    g.nightLens(x, slab + 2.52, -5.043, 1.64, .65, .024)
  }
  g.box(-4.55, slab + .74, -.65, 1.14, .11, 4.2, 0xe6dbbc)
  g.box(.6, slab + .28, .8, 1.44, .52, 3.77, 0x8b6145)
  g.box(.6, slab + .69, .8, .48, .54, 3.62, 0x795241)
  for (const x of [-4.15, 3.43]) {
    g.rod([x, slab + h, -.65], [x, slab + 3.06, -.65], .03, steel)
    g.drum(x, slab + 3.02, -.65, 1.21, .134, 0xca9a5c, 0, false)
    g.nightLens(x, slab + 2.938, -.65, 1.47, .037, 1.41)
  }

  // Outdoor furniture uses the same plan as movement and multiplayer seating.
  for (const [x, z] of tables) {
    g.drum(x, slab + .735, z, .392, .056, 0xa77648, 0, false)
    g.drum(x, slab + .35, z, .042, .69, steel)
    g.drum(x, slab + .031, z, .255, .035, steel)
    g.drum(x + .07, slab + .798, z + .07, .052, .063, 0xf1e1c5)
  }
  for (const { x, z, yaw } of chairs) {
    const ch = g.face(x, z, yaw)
    ch.box(0, slab + .435, 0, .47, .05, .43, orange)
    ch.box(0, slab + .739, -.202, .463, .192, .08, orange)
    for (const s of [-1, 1]) {
      g.rod(ch.point(s * .192, slab + .016, .19), ch.point(s * .174, slab + .41, .148), .032, steel)
      g.rod(ch.point(s * .206, slab + .016, -.213), ch.point(s * .185, slab + .808, -.197), .035, steel)
      ch.box(s * .228, slab + .579, -.009, .031, .039, .35, steel, true)
    }
  }
  for (const [x, z, w, d, y] of steps) g.surface(rect(x, z, w, d), 0, y, 0x99988a)
  for (const [x, z] of planters) {
    g.drum(x, .22, z, .42, .44, 0x766956, 0, false)
    g.leaf(x, .72, z, .63, .63, .59)
    g.leaf(x + .28, .46, z, .46, .35, .52)
  }
  // Green roadside wayfinding board visible in pano16, kept off the avenue.
  const board = g.face(...sign, -1.2)
  board.box(0, .735, 0, .81, 1.22, .16, 0x365d4b)
  for (const [i, text] of ['TWITTER', 'BEANS', 'COFFEE'].entries()) {
    board.label(text, 0, .93 - i * .215, .088, .70, .206, '#fff2d6', 800)
  }
}
