import { concrete, frame, glazingTone, inset, metal, portal, rect, white, type BuildingMesh, type Facade } from './kit'
import { deltaSecondFloor } from './delta'

const fh = 3.78, plinth = .21, balcony = 1.52
const darkSteel = 0x65716d
const skylight = 0xf5f4f2
const roofTile = { delta: 0xfa7057, epsilon: 0xff805f, gamma: 0xf36b50 } as const
const epsilonWell = rect(9.2, 0, 22.9, 11.1)
const epsilonCores = [[-8.2, -9.5, 11.2, 8.2], [-7.9, 8.3, 11.4, 8.3]] as const
const deltaCovers = [[-21.8, -.1, 17.6, 22.2], [-.7, .2, 17.4, 7.9], [21, .4, 18.5, 22.6]] as const

function vine(f: Facade, u: number, height: number, depth: number, density: number) {
  const g = f.g, rise = .74 - density * .27
  let displacement = 0
  for (let y = .65; y < height; y += rise) {
    displacement = displacement * .63 + (g.random() - .5) * .68
    if (g.random() < .08) continue
    const width = (.42 + g.random() * .42) * density
    g.leaf(...f.point(u + displacement, y, depth + g.random() * .15), width, .46 + g.random() * .25, .37)
    if (g.random() < .45) g.leaf(...f.point(u + displacement - .28, y + .18, depth + .19), width * .61, .31, .26, true)
  }
}

function roofEquipment(g: BuildingMesh, x: number, z: number, y: number, w: number, d: number) {
  g.box(x, y + .2, z, w + .65, .4, d + .52, 0x9b9e96)
  g.box(x, y + .59, z, w * .87, .65, d * .76, 0x646962)
  for (const s of [-1, 1]) {
    for (let dx = -w / 2 + .35; dx < w / 2; dx += 1.66) g.box(x + dx, y + .64, z + s * (d / 2 - .20), .071, 1.1, .08, darkSteel, 0, true)
    g.box(x, y + .68, z + s * (d / 2 - .23), w, .075, .068, metal, 0, true)
  }
  g.box(x, y + 1.17, z, w + .15, .19, d + .22, 0xc4c3b6)
  for (let dx = -w / 2 + .08; dx < w / 2; dx += 1.65) g.box(x + dx, y + 1.28, z, .065, .027, d + .2, 0xa6a79b, 0, true)
}

function roofCover(g: BuildingMesh, x: number, z: number, y: number, w: number, d: number, screen: boolean) {
  g.box(x, y + .15, z, w, .30, d, skylight)
  g.box(x, y + .54, z, w - .58, .54, d - .58, screen ? 0x5d655c : white)
  g.box(x, y + .92, z, w - .12, .22, d - .12, skylight)
  if (!screen) g.box(x, y + 1.046, z, w - .98, .032, d - .96, roofTile.epsilon)
  for (const f of g.faces(rect(x, z, w - .7, d - .7))) {
    if (!screen) continue
    for (const level of [.4, .54, .68]) f.box(0, y + level, .05, f.length, .048, .09, darkSteel, true)
  }
}

function roof(g: BuildingMesh, h: number) {
  switch (g.spec.id) {
    case 'beta':
      g.box(3.2, h + .32, -1.1, 19.1, .61, 20.2, 0x969285)
      g.box(3.2, h + .71, -1.1, 17.7, .22, 18.8, 0xd5c6a7)
      for (let x = -18.3; x < 20; x += 6.1) for (let z = -17.1; z < 18; z += 5.8) {
        if (Math.abs(x - 3.2) < 12 && Math.abs(z + 1.1) < 11.5) continue
        g.box(x, h + .021, z, 4.86, .032, 4.8, g.random() < .47 ? 0x6e6e64 : 0x646761, 0, true)
      }
      break
    case 'delta':
      for (const [x, z, w, d] of deltaCovers) roofCover(g, x, z, h, w, d, true)
      for (const x of [-32.4, 31.2]) for (const z of [-15.3, 16.3]) {
        g.box(x, h + .59, z, 7.5, 1.14, 5.7, white)
        g.box(x, h + 1.24, z, 7.53, .15, 5.73, 0x7e827b)
      }
      break
    case 'epsilon':
      for (const [x, z, w, d] of epsilonCores) roofCover(g, x, z, h, w, d, false)
      g.box(-16, h + 1.3, -17, .11, 2.55, .11, 0xadb7b5)
      break
    case 'gamma':
      roofEquipment(g, -6.6, .5, h, 20.4, 27.1)
      for (const x of [-20.8, -16.9]) {
        g.box(x, h + .22, .12, 3.74, .43, 43.1, skylight)
        g.box(x + 1.83, h + .46, .12, .13, .082, 43, 0x9ca6a1)
      }
      for (const s of [-1, 1]) {
        g.box(9.9, h + .17, s * 16.9, 9.8, .30, 6.4, 0x599490)
        g.box(10, h + .32, s * 16.9, 11.1, .09, .16, 0xb6bcb3, 0, true)
      }
      g.box(13.9, h + .35, 3.5, 3.4, .61, 4.8, white)
      break
  }
}

function climbingCurtain(f: Facade, height: number, doorU: number, portalWidth: number, frontFacing: boolean) {
  const g = f.g
  const colors = [0x233b20, 0x314c2a, 0x395632, 0x455d34, 0x4f6540]
  const end = f.length / 2
  for (let u = -end + .23, column = 0; u < end; u += .66, column++) {
    const entry = frontFacing && Math.abs(u - doorU) < portalWidth / 2 + .34
    const drop = entry ? 3.87 : .58 + 1.05 * g.random()
    const top = height - .25 - .16 * g.random()
    for (let y = top - (column % 2) * .26; y > drop; y -= .57) {
      const drift = Math.sin(y * .68 + u * .71) * .13 + (g.random() - .5) * .17
      const depth = .33 + .32 * g.random()
      const color = colors[Math.floor(g.random() * colors.length)]
      g.curtainLeaf(...f.point(u + drift, y, depth), .60 + .13 * g.random(), .55 + .18 * g.random(), .26, color)
      if (g.random() < .17) g.leaf(...f.point(u + drift, y - .15, depth + .19), .29, .32, .19, true, color)
    }
  }
}

export function academicBuilding(g: BuildingMesh) {
  const beta = g.spec.id === 'beta', epsilon = g.spec.id === 'epsilon'
  const { id } = g.spec
  const roofColor = id === 'delta' || id === 'epsilon' || id === 'gamma' ? roofTile[id] : g.spec.roof
  const loggias = epsilon || g.spec.id === 'delta'
  const gamma = g.spec.id === 'gamma'
  const height = plinth + g.spec.floors * fh, front = g.door()
  const well = epsilon ? epsilonWell : undefined
  const holes = well ? [well] : []
  g.surface(g.plan, 0, plinth, concrete)
  g.surface(inset(g.plan, balcony), plinth, height - plinth - .17, 0xd7d9d5, holes)
  g.surface(g.plan, height - .35, .53, white, holes)
  g.surface(inset(g.plan, .31), height + .19, 0, roofColor, holes)
  roof(g, height + .19)
  const portalWidth = beta ? 10.3 : g.spec.id === 'delta' ? 12.4 : 10.8
  for (const f of g.faces()) {
    if (f.length < .7) continue
    const frontFacing = f.nx * front.nx + f.nz * front.nz > .89
    const doorU = (front.x - f.x) * f.nz - (front.z - f.z) * f.nx
    const screened = !frontFacing && beta && f.nx * front.nx + f.nz * front.nz > -.4
    const veil = beta && (frontFacing || f.nx < -.8)
    const wallEnd = loggias ? 2.2 : 3.1
    const margin = f.length > 33 ? wallEnd : 1.4
    const run = Math.max(.6, f.length - margin * 2)
    const bayWidth = loggias ? 5.85 : screened ? 3.85 : beta ? 4.27 : frontFacing ? 7.9 : 6.3
    const bays = Math.max(1, Math.round(run / bayWidth)), pitch = run / bays
    const foliage = epsilon ? .31 : .61
    f.box(0, height - .25, -.22, f.length + .035, .76, .46, white)
    f.box(0, height + .35, -.16, f.length + .025, .42, .32, white)
    for (const s of [-1, 1]) {
      if (f.length > 16) f.box(s * (f.length / 2 - margin / 2), height / 2, -.55, margin, height - .4, 1.1, white)
    }
    for (let floor = 0; floor < g.spec.floors; floor++) {
      const y = plinth + (id === 'delta' && floor === 1 ? deltaSecondFloor : fh * floor)
      if (floor > 0) {
        f.box(0, y - .035, -.53, run + .6, loggias ? .39 : .28, 1.99, white)
        if (!screened || veil) f.rail(0, y + .13, .34, run + .29, loggias ? .99 : .89, loggias ? 0x778f94 : 0xb3bcbc)
        f.box(0, y - .23, -.47, run, .105, loggias ? 1.99 : .65, loggias ? 0x5d655c : 0xa7aca7, !loggias)
        if (loggias) {
          f.box(0, y - .035, .28, run + .57, .46, .37, white)
          f.box(0, y - .28, .235, run + .53, .071, .33, 0x5d655c)
          f.box(0, y + .17, .34, run + .35, .072, .11, 0x778f94)
        }
      }
      for (let j = 0; j < bays; j++) {
        const u = (j + .5 - bays / 2) * pitch, door = frontFacing && Math.abs(u - doorU) < (portalWidth + pitch) / 2
        if (floor === 0 && door) continue
        const upperGlass = loggias ? 2.08 : 2.19
        const glassY = y + (floor === 0 ? 1.59 : 1.96)
        const tones = epsilon ? [0x617472, 0x5c777b, 0x6b8079] : [0x4e82b3, 0x5c93bd, 0x5084af]
        const glassTint = loggias ? tones[(floor + j) % 3] : glazingTone((floor + j * 3) % 5)
        f.glass(u, glassY, -balcony + .078, pitch * (loggias || screened ? .91 : .76), floor ? upperGlass : 2.94,
          screened ? 3 : 4, glassTint, epsilon ? frame : 0x7d8e8b, loggias)
        if (floor > 0 && screened && !veil) {
          f.box(u - pitch * .48, y + 1.7, -.49, .16, 3.06, .91, white)
          f.box(u + pitch * .44, y + 1.7, -.49, .12, 3.06, .91, white)
          for (let k = 0; k < 9; k++) f.box(u, y + .45 + .275 * k, -.047, pitch * .89, .085, .29, k % 3 === 2 ? 0xa9b3b3 : 0xc1cbca, k % 2 === 1)
        } else if (floor) {
          f.box(u - pitch * .48, y + 1.67, -1.18, loggias ? .18 : .3, 3.07, .65, white)
          f.box(u, y + fh - .34, -1.37, .48, .052, .15, 0xf7e8bd, true)
        }
      }
    }
    if (veil) climbingCurtain(f, height, doorU, portalWidth, frontFacing)
    else if (!loggias && (frontFacing || !screened)) {
      for (let u = -run / 2 + .5; u < run / 2; u += 1.45) {
        const windy = g.random() > .45 ? 1 : -1
        const insideEntry = frontFacing && Math.abs(u - doorU) < portalWidth / 2 + .5
        const anchor = f.point(u, height - .13, .065), foot = f.point(u + windy * 1.95, .64, .65)
        g.rod(anchor, foot, .026, darkSteel)
        if (!insideEntry && g.random() < foliage) vine(f, u, 3.5 + g.random() * (height - 4.4), .51, beta ? 1.05 : .65)
      }
    }
    if (f.length > 9) {
      for (const s of [-1, 1]) {
        const u = s * (f.length / 2 - 1.01)
        if (g.spec.id === 'delta' && (frontFacing || f.nx < -.8)) {
          for (const offset of [-.83, -.30, .25, .78]) vine(f, u + offset, height * (.84 + g.random() * .12), .25, 1.23)
        } else if (!veil && (!epsilon || frontFacing && s > 0)) vine(f, u, height * (.68 + g.random() * .27), .06, beta ? 1.25 : .84)
      }
      f.box(0, .33, .21, f.length - .24, .3, .5, 0xa9ad9d)
    }
  }
  portal(front, portalWidth, 3.18, white, -1.29, g.spec.label)
  if (beta || gamma) {
    front.box(0, 3.65, -.63, portalWidth + 1.6, .31, 2.38, white)
    front.box(0, 3.47, -.63, portalWidth + 1.6, .066, 2.38, 0x5d655c)
  }
  if (gamma) {
    const band = g.spec.trim
    front.box(0, 3.89, .39, portalWidth + .07, .39, .19, band)
    front.label('TÒA GAMMA', 0, 3.89, .492, 5.2, .28, '#f5f4f2')
    for (const s of [-1, 1]) front.box(s * (portalWidth / 2 + .14), 1.8, -.35, .31, 3.59, .65, band)
  }
  if (g.spec.id === 'delta') {
    const u = portalWidth * .68
    front.box(u, .32, .15, .85, .64, .32, 0x5d655c)
    front.box(u, 1.55, .15, .78, 1.82, .18, white)
    front.box(u, 1.55, .253, .62, 1.60, .04, g.spec.trim)
    front.label('DELTA', u, 1.91, .278, .54, .27, '#f5f4f2')
  }
  for (let i = 0; i < 3; i++) front.box(0, .055 + i * .057, 1.20 - i * .32, portalWidth + 1.15, .102 + i * .115, .38, 0xc5bcaa)
  front.box(0, .219, .61, g.spec.id === 'gamma' ? 2.75 : 3.05, .021, 1.86, 0x98443b)
  if (well) {
    for (const f of g.faces(well, true)) {
      f.box(0, height + .32, -.10, f.length, .34, .22, skylight)
      for (let j = 1; j < g.spec.floors; j++) {
        const y = plinth + j * fh
        f.box(0, y, .21, f.length, .23, .68, white)
        f.rail(0, y + .12, .52, f.length, 1, 0xa7b4b3)
        f.glass(0, y + 1.72, .025, f.length - .42, 2.3, Math.round(f.length / 1.75), glazingTone(j))
      }
    }
  }
}
