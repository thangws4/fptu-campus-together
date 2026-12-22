import { courtFences, local, parkingGate, world, type Building } from '../campus-layout'
import { BuildingMesh, rect } from './kit'
import { ticketGateFence } from './site-fixtures'

const paint = 0xe8e4d7, rail = 0x9ca29a, booth = 0xdfdfd4, dark = 0x526361
const blue = 0x205884, red = 0xae392e

export function ticketGateBuilding() {
  const spec: Building = {
    ...parkingGate, id: 'ticket-gate', label: 'Cổng soát vé xe', style: 'parking', floors: 1,
    outline: rect(0, 0, ...parkingGate.size).map(([u, v]) => world(u, v, parkingGate)),
    roof: 0x297f78, trim: blue,
  }
  const g = new BuildingMesh(spec)
  g.box(0, 4.11, 0, 20.4, .18, 6.3, spec.roof)
  for (const z of [-3.04, 3.04]) {
    g.box(0, 4.01, z, 20.48, .24, .18, paint)
    g.box(0, 3.28, z * .91, 20.18, 1.22, .13, dark)
    for (let i = 0; i < 7; i++) {
      g.box(0, 2.78 + i * .18, z, 20.32, .065, .48, i % 3 === 0 ? rail : 0xc5c6ba)
    }
  }
  for (const side of [-1, 1]) {
    g.box(side * 10.14, 4.01, 0, .18, .24, 6.16, paint)
    g.box(side * 9.96, 3.28, 0, .13, 1.22, 5.62, dark)
    for (let i = 0; i < 7; i++) {
      g.box(side * 10.02, 2.78 + i * .18, 0, .48, .065, 5.62, i % 3 === 0 ? rail : 0xc5c6ba)
    }
  }
  for (let i = 0; i < 6; i++) {
    // These axes also locate the posts and booths in the pedestrian collision map.
    const x = -9.84 + i * 3.93
    for (const z of [-2.67, 2.67]) g.box(x, 2.026, z, .14, 4.04, .14, booth)
    g.box(x, 3.93, 0, .15, .26, 5.8, rail)
    if (i === 0 || i === 5) continue
    g.box(x, .12, .05, .77, .24, 3.13, 0x383732)
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) g.box(x + side * .388, .15, k * .64 - 1.23, .012, .18, .31, 0xc08a22, 0, true)
      g.box(x + side * .2, .15, 1.62, .18, .18, .024, 0xc08a22, 0, true)
    }
    g.box(x, .57, -.19, .93, .67, 1.43, booth)
    g.box(x, 1.53, -.19, .93, 1.26, 1.43, 0x3e4b49)
    g.box(x, 2.21, -.19, .99, .11, 1.48, paint)
    for (const s of [-1, 1]) {
      const front = g.face(x, -.19 + s * .72, s > 0 ? 0 : Math.PI)
      front.glass(0, 1.55, .008, .72, 1.03, 2, 0x74837e, booth)
      g.face(x + s * .47, -.19, s * Math.PI / 2).glass(0, 1.55, .008, 1.21, 1.03, 2, 0x74837e, booth)
    }
    for (let k = 0; k < 5; k++) g.box(x, .62, .83 + k * .14, .037, .76, .037, paint, 0, true)
    g.box(x, 1, 1.11, .055, .055, .64, rail)
    g.box(x, .46, 1.53, .23, .72, .25, booth)
    g.box(x, .87, 1.56, .094, .078, 1.30, paint)
    for (const z of [1.10, 1.44, 1.78, 2.12]) g.box(x, .87, z, .096, .08, .115, red, 0, true)
    for (const z of [-1.7, 1.7]) g.box(x + 1.96, 3.79, z, 1.14, .05, .18, paint, 0, true)
  }
  const front = g.face(.55, 3.36, 0)
  front.box(0, 3.52, 0, 5.88, .72, .105, blue)
  front.box(-2.40, 3.52, .059, 1.08, .71, .025, booth)
  front.label('FPT', -2.40, 3.52, .076, .69, .25, '#b4562e', 750)
  front.label('KHU ĐỂ XE   P', .52, 3.52, .058, 4.42, .46, '#f8f6eb', 750)
  for (let lane = 0; lane < 5; lane++) {
    const x = -7.875 + lane * 3.93 - (lane === 1 ? .54 : 0), y = 2.74, z = 3.49
    g.box(x, y + .11, 3.38, .058, .24, .18, rail)
    g.drum(x, y, z, .35, .068, lane < 2 ? red : blue, Math.PI / 2, false)
    if (lane < 2) g.box(x, y, z + .04, .46, .085, .015, paint)
    else {
      const tip = [x, y + .15, z + .044] as const
      g.rod([x, y - .15, z + .044], tip, .045, paint, false)
      for (const s of [-1, 1]) g.rod([x + s * .09, y + .036, z + .044], tip, .045, paint, false)
    }
  }
  const { at: [x, z], size: [w, d] } = ticketGateFence
  const wall = g.face(x, z, -Math.PI / 2)
  wall.box(0, .98, 0, d, 1.83, w, 0x718784)
  for (const level of [.18, 1.87]) wall.box(0, level, 0, d + .08, .071, w + .045, dark)
  for (let i = 0; i <= 4; i++) wall.box(d * (i / 4 - .5), 1, 0, .115, 2, .145, dark)
  for (let u = -d / 2 + .15; u < d / 2; u += .145) wall.box(u, .99, w / 2, .026, 1.78, .026, rail, true)

  // Pano12L and 98F: tall open ball screens, distinct from the opaque parking fence.
  for (const screen of courtFences) {
    const face = g.face(...local(...screen.at, parkingGate), screen.turn - parkingGate.turn)
    const length = screen.size[0], count = Math.ceil(length / 3.4)
    for (let i = 0; i <= count; i++) face.box(length * (i / count - .5), 1.6, 0, .09, 3.2, .09, rail)
    for (const y of [.15, 1.32, 3.16]) face.box(0, y, 0, length, .055, .055, rail)
    for (let i = 1; i < 14; i++) face.box(0, .15 + i * .214, 0, length, .013, .013, dark, true)
    for (let i = 0; i < count * 14; i++) face.box(length * (i / (count * 14) - .5), 1.65, 0, .012, 3, .012, dark, true)
  }
  return g
}
