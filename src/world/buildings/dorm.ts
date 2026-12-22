import { concrete, facadeExtents, frame, glazingTone, inset, metal, portal, rect, white, type BuildingMesh } from './kit'
import { dormLaundry } from '../dorm-laundry'

const base = .26, fh = 3.16, recessed = 1.12
const steel = 0x8f9c9c
const cloth = [0xb85b53, 0xeee0ce, 0x5c80a5, 0x556367, 0x9d8456, 0xecece4, 0x8a6b8b]

export function dormBuilding(g: BuildingMesh) {
  const front = g.door(), [width] = g.spec.size, h = base + g.spec.floors * fh
  const older = g.spec.id === 'dom-a' || g.spec.id === 'dom-b'
  const laundry = g.spec.id === dormLaundry.building
  const gableColor = laundry ? 0xf57035 : g.spec.trim
  const slotWidth = older ? 1.55 : 1.16
  const slotLength = width - (older ? 20 : 16)
  const slot = rect(0, 0, slotLength, slotWidth)
  g.surface(g.plan, -.015, base + .015, concrete)
  const core = inset(g.plan, recessed)
  g.surface(core, base, h - base - .67, 0xc8ceca)
  g.surface(slot, h - .665, 0, 0x576562)
  g.surface(g.plan, h - .67, .80, 0xe8e9e5, [slot])
  g.surface(inset(g.plan, .24), h + .135, 0, g.spec.roof, [slot])
  for (const s of [-1, 1]) {
    g.box(0, h + .20, s * (slotWidth / 2 + .095), slotLength + .32, .136, .18, 0xd4d7d7)
  }
  for (const f of g.faces()) {
    if (f.length < 1.8) continue
    f.box(0, h + .20, -.11, f.length + .025, .23, .23, 0xe4e7e5)
    const frontFacing = front.nx * f.nx + front.nz * f.nz > .87
    if (frontFacing) {
      const doorU = (front.x - f.x) * f.nz - (front.z - f.z) * f.nx
      // The colored gable is split by the narrow vertical stairwell glazing.
      const left = doorU + .82, gap = 2.0
      for (const s of [-1, 1]) {
        const edge = s * f.length / 2, end = left + s * gap / 2
        const lo = Math.min(edge, end), hi = Math.max(edge, end)
        const openingX = doorU + dormLaundry.center, half = dormLaundry.width / 2
        const u = Math.max(lo, openingX - half), v = Math.min(hi, openingX + half)
        if (laundry && u < v) {
          const lintel = dormLaundry.fascia + .32
          f.box((lo + hi) / 2, (h + lintel) / 2, -.22, hi - lo + .02, h - lintel, .46, gableColor)
          for (const [a, b] of [[lo, u], [v, hi]]) if (b - a > .01) {
            f.box((a + b) / 2, (.31 + lintel) / 2, -.22, b - a + .01, lintel - .31, .46, gableColor)
          }
        } else f.box((edge + end) / 2, (h + .33) / 2, -.22, hi - lo + .02, h - .30, .46, gableColor)
      }
      f.box(left, h * .55, -.48, gap, h * .87, .55, white)
      for (let j = 1; j < g.spec.floors; j++) {
        f.glass(left, base + j * fh + .88, -.145, 1.4, 1.43, 2, glazingTone(j))
        if (older) f.box(left, base + j * fh + .16, -.13, 1.39, .34, .26, 0xc56b36)
        f.box(left, base + j * fh + .15, -.14, 1.59, .11, .42, white, true)
      }
      f.label(g.spec.label.replace(' ', ''), doorU - 3.02, h - 2.58, .028, 3.65, .78, '#3d4642', 500)
      continue
    }
    if (Math.abs(f.nx) > .26 && Math.abs(f.nx) > .39 * Math.abs(f.nz)) {
      f.box(0, h / 2, -.25, f.length, h - .12, .50, 0xa8b1ad)
      for (let j = 0; j < 28; j++) f.box(0, .54 + j * (h - 1) / 28, .015, f.length - .33, .09, .14, 0xc1c9c6, j % 2 === 1)
      if (g.spec.id === 'dom-c' || g.spec.id === 'dom-d') {
        for (let u = -f.length * .43; u < f.length * .45; u += .75) {
          const yMax = h * (.41 + g.random() * .43)
          for (let y = .72; y < yMax; y += .85) g.leaf(...f.point(u + (g.random() - .5) * .57, y, .19), .61, .57, .23)
        }
      }
      continue
    }
    const bays = Math.max(1, Math.round(f.length / 3.32)), w = f.length / bays
    for (let j = 0; j < g.spec.floors; j++) {
      const y = base + j * fh
      f.box(0, y + .03, -.46, f.length + .026, .27, 1.25, white)
      for (let k = 0; k < bays; k++) {
        const u = (k + .5 - bays / 2) * w
        f.box(u - w * .49, y + 1.55, -.47, .23, fh - .19, 1.24, 0xe4e7e3)
        f.glass(u - .09, y + 1.67, -recessed + .064, w * .8, 2.34, 3, glazingTone((j + k * 2) % 5), frame)
        f.box(u + w * .37, y + 1.57, -.36, .49, 2.82, .11, 0xaeb7b1)
        // Thin vertical dividers hide the condenser and create the small repeated loggias.
        for (let i = -1; i <= 1; i++) f.box(u + w * .37 + i * .13, y + 1.57, -.289, .043, 2.81, .045, 0xc9cfca, true)
        f.rail(u - .11, y + .13, .038, w * .86, .91, steel)
        if ((k * 7 + j * 11) % 4 === 0) {
          f.box(u + w * .22, y + .48, -.69, .54, .4, .38, 0xdadcd3, true)
          f.box(u + w * .22, y + .48, -.487, .31, .25, .03, 0x7e8c86, true)
        }
        if (j > 0 && (k * 13 + j * 7) % 11 < 2) {
          f.box(u - .18, y + 1.1, -.23, 1.15, .035, .036, metal, true)
          for (let i = 0; i < 3; i++) f.box(u - .54 + i * .29, y + .89 - i * .025, -.21, .236, .39 + i * .05, .046, cloth[(j + k + i) % cloth.length], true)
        }
      }
    }
    f.box(f.length / 2 - .105, h / 2, -.47, .22, h - .12, 1.22, white)
  }
  portal(front, 3.78, 2.64, white, -.83)
  front.box(0, 3.2, .50, 6.8, .29, 1.85, 0xd9dcd6)
  front.box(0, 3.11, 1.43, 6.8, .12, .077, g.spec.trim)
  for (const s of [-1, 1]) {
    front.box(s * 2.97, 1.56, 1.21, .18, 3.07, .19, steel)
    front.box(s * 1.82, 1.96, -.81, .18, .095, .08, 0xf8e5b9, true)
  }
  for (let j = 0; j < 3; j++) front.box(0, .044 + j * .055, .94 - j * .27, 4.7, .085 + j * .11, .32, 0xc6c4b7)
  if (laundry) {
    const { center, width, platform, fascia, recess } = dormLaundry
    front.box(center, platform * .5, -.23, width + .65, platform, 1.5, 0x827f75)
    front.box(center, 1.59, recess - .39, width, 2.62, .19, 0xdbd9ca)
    front.box(center, 3.08, .125, width + .68, .24, 2.48, concrete)
    front.box(center, 2.937, .12, width + .65, .055, 2.42, 0x696257)
    front.box(center, 3.045, 1.367, width + .69, .158, .055, 0xa9a9a1)
    for (const s of [-1, 1]) {
      front.box(center + s * (width / 2 + .035), 1.6, -.19, .22, 2.63, 1.23, white)
      front.box(center + s * (width / 2 + .035), 1.61, .433, .11, 2.62, .026, gableColor)
      front.box(center + s * width * .29, 2.91, .18, .68, .038, .13, 0xf5f4f2, true)
    }
    for (let i = 0; i < 3; i++) front.box(center, .043 + .052 * i, .96 - .19 * i, width + .65, .084 + .106 * i, .23, 0x878780)
    front.box(center, fascia, recess + .38, width - .28, .52, .055, 0x8a3b34)
    front.label('K · LAUNDRO', center, fascia + .077, recess + .414, width - .47, .265, '#f4e5d1')
    front.label('GIẶT SẤY TỰ ĐỘNG', center, fascia - .153, recess + .415, width - .67, .132, '#ffebd3')
  }
  if (older) {
    for (const s of [-1, 1]) {
      const x = s * 9.8 - 3
      g.surface(rect(x, .2, 4.65, 5.2), h + .15, 1.72, 0xe1e4de)
      g.surface(rect(x, .2, 4.73, 5.28), h + 1.87, .20, g.spec.roof)
      g.box(x, h + 1.07, 2.84, 1.1, 1.38, .08, 0x6f807e)
    }
  } else {
    for (let x = -slotLength / 2 + 1.35; x < slotLength / 2 - .8; x += 4.25) {
      g.box(x, h + .15, 0, 1.19, .22, slotWidth + .26, 0x687a7a)
      g.drum(x, h + .47, 0, .333, slotWidth + .17, 0xb4c4cd, Math.PI / 2, false)
      g.drum(x, h + .47, (slotWidth + .19) / 2, .28, .04, 0x768d9e, Math.PI / 2)
    }
  }
  for (let x = -width / 2 + .65; x < width / 2 - .42; x += .88) {
    const frontZ = facadeExtents(g.plan, x, 1).edge, backZ = facadeExtents(g.plan, x, -1).edge
    if (frontZ - backZ < 2) continue
    const half = Math.abs(x) < slotLength / 2 ? slotWidth / 2 + .19 : 0
    for (const [a, b] of [[backZ + .235, -half], [half, frontZ - .235]]) {
      if (b - a > .12) g.box(x, h + .151, (a + b) / 2, .036, .022, b - a, 0xaab5b0, 0, true)
    }
  }
}
