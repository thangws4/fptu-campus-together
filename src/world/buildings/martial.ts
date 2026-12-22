import { martialBays, martialPostDivisions, martialPostInset } from '../campus-layout'
import { concrete, metal, type BuildingMesh } from './kit'

export function martialBuilding(g: BuildingMesh) {
  const [w, d] = g.spec.size, span = w / martialBays, edge = d / 2 - martialPostInset
  const green = 0x398261, gray = 0xa3aca5, red = 0xaf526b, blue = 0x306a9d
  g.surface(g.plan, 0, .12, concrete)
  g.surface(g.plan, 5.05, .22, g.spec.roof)
  for (let j = 0; j < martialBays; j++) {
    const x = (j - 1) * span, color = j === 2 ? red : blue, lining = j === 2 ? gray : green
    g.box(x, 5.31, 0, span - .41, .17, d * .60, 0xe1e1d7)
    g.box(x, 4.95, 0, span - .59, .17, d - .72, lining)
    for (let z = -d / 2 + .95; z < d / 2 - .65; z += .84) {
      g.box(x, 4.833, z, span - .63, .069, .086, j === 2 ? 0x8d9c96 : 0x599e73)
      g.box(x, 5.281, z, span - .58, .043, .115, 0xb3b9b5)
      if (Math.abs(z) < d * .29) g.box(x, 5.415, z, span - .44, .042, .093, 0xb3b9b5)
    }
    for (const z of [-edge, -edge / 2, 0, edge / 2, edge]) {
      const half = (span - .52) / 2
      g.box(x, 4.34, z, 2 * half, .124, .15, 0x687975)
      for (const s of [-1, 1]) {
        g.rod([x + s * half, 4.34, z], [x, 4.85, z], .102, 0x687975, false)
        g.rod([x + s * half * .56, 4.34, z], [x + s * half * .30, 4.71, z], .065, 0x687975)
      }
    }
    for (const s of [-1, 1]) {
      const z = s * edge
      for (let i = 0; i < 9; i++) g.box(x, 3.11 + i * .21, z, span - .39, .112, .24, i % 4 === 0 ? 0xb6beb4 : gray, 0, i % 2 === 1, .10)
      g.box(x, 3.01, z, span - .06, .13, .19, g.spec.trim)
      g.box(x, .48, z - s * .85, span - 2.9, .14, .47, 0xa19c8b)
      for (let n = -2; n <= 2; n++) g.box(x + n * 3.34, .27, z - s * .85, .22, .43, .37, g.spec.trim, 0, true)
    }
    g.box(x, .133, 0, span - 2.09, .036, d - 4.40, color)
    if (j === 2) {
      g.box(x, .153, 0, 1.98, .03, d - 4.35, 0xc2b7aa)
      for (const s of [-1, 1]) g.box(x + s * 7.8, .157, 5.2, 2.26, .031, 2.31, 0x6a9c97)
    }
    for (let xx = x - (span - 2.2) / 2 + 1.45; xx < x + (span - 2.2) / 2; xx += 1.45) {
      g.box(xx, .154, 0, .014, .008, d - 4.46, j === 2 ? 0x964a65 : 0x295e8a, 0, true)
    }
    for (let z = -d / 2 + 3.6; z < d / 2 - 2.6; z += 1.45) g.box(x, .154, z, span - 2.2, .008, .014, j === 2 ? 0x964a65 : 0x295e8a, 0, true)
    for (const z of [-8.7, -.9, 7.5]) g.box(x + .2, 4.67, z, 1.95, .064, .15, 0xf8edcc, 0, true)
  }
  for (let j = 0; j <= martialPostDivisions; j++) {
    const x = (w - 2 * martialPostInset) * (j / martialPostDivisions - .5)
    g.box(x, 4.69, 0, .19, .31, d - .64, metal)
    if (j > 0 && j < martialPostDivisions && j % 3 === 0) {
      g.box(x, 2.75, 0, .13, .11, d - .64, metal)
      for (const z of [-edge, -edge / 2, 0, edge / 2, edge]) g.box(x, 3.66, z, .108, 1.86, .12, metal)
    }
    for (const s of [-1, 1]) {
      g.box(x, 2.51, s * edge, .24, 4.80, .23, g.spec.trim)
      g.box(x, .145, s * edge, .38, .125, .37, 0x919d92, 0, true)
    }
  }
  const f = g.door()
  f.box(0, 4.1, .06, 7.5, .75, .14, 0x416b56)
  f.label(g.spec.label, 0, 4.08, .135, 6.65, .61, '#f7eed3')
  g.box(w / 3, 2.14, edge, 1.22, 1.55, .16, 0xd5bb65)
  g.face(w / 3, edge, Math.PI).label('VOVINAM', 0, 2.22, .10, 1.12, .42, '#234a6a')
  const banner = g.face(w / 3, -edge, 0)
  banner.box(0, 3.62, .13, span - .85, .52, .095, 0xa8463a)
  banner.label('VOVINAM · VIỆT VÕ ĐẠO', 0, 3.63, .181, span - 1.55, .36, '#f5e2a8')
}
