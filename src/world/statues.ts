import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { ModelScope } from '../assets/models'
import { frogGarden, groundHeight, landmarks, local, thinkerBed, thinkerCourt, world, type Point } from './campus-layout'
import { pbrMaterial } from './materials'
import { sceneryMaterial } from './scenery-batches'
import { atmosphere } from './day-night'

type Vec = readonly [number, number, number]
type Section = readonly [...Vec, number, number?]
const ellipsoid = new T.SphereGeometry(1, 14, 10), cube = new T.BoxGeometry(1, 1, 1)
const pebble = new T.DodecahedronGeometry(1, 0), leaf = new T.IcosahedronGeometry(1, 0)
const cylinder = new T.CylinderGeometry(1, .77, 1, 10)
const coarseEllipsoid = new T.SphereGeometry(1, 7, 5)
const coarseCylinder = new T.CylinderGeometry(1, .77, 1, 6)
const glossyFinish = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x615848, shininess: 29 })
const up = new T.Vector3(0, 1, 0)
const bronze = 0x423c32, darkBronze = 0x34322c, bronzeEdge = 0x575045
const limestone = 0xb7b6a9, whiteStone = 0xd6d3bd, ink = 0x282b26, iron = 0x54544c

/** Local coordinates: the visitor stands in front of +Z. Bake each finish into a static mesh. */
function sculpt(group: T.Group, distant = false) {
  const sheets = new Map<string, { parts: T.BufferGeometry[]; glossy: boolean }>()
  const obj = new T.Object3D(), tint = new T.Color()
  function add(geometry: T.BufferGeometry, color: number, glossy = false, n = 0) {
    const key = glossy ? 'bronze' : 'stone & planting'
    let sheet = sheets.get(key)
    if (!sheet) { sheet = { parts: [], glossy }; sheets.set(key, sheet) }
    const positions = geometry.attributes.position, v = new Float32Array(positions.count * 3)
    const tone = new T.Color(color)
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i)
      const weather = Math.sin(x * 19.3 + z * 27.2 - y * 23.2) * Math.cos(y * 31 + z * 17 + x * 17)
      tint.copy(tone).multiplyScalar(1 + weather * n).toArray(v, i * 3)
    }
    geometry.setAttribute('color', new T.BufferAttribute(v, 3)); sheet.parts.push(geometry)
  }
  function stamp(g: T.BufferGeometry, at: Vec, size: Vec, color: number, angles: Vec = [0, 0, 0], glossy = false, n = .08) {
    if (distant) {
      if (Math.max(...size) < .085) return
      if (g === ellipsoid) g = coarseEllipsoid
      else if (g === cylinder) g = coarseCylinder
    }
    obj.position.set(...at); obj.scale.set(...size); obj.rotation.set(...angles); obj.updateMatrix()
    const mesh = g.index ? g.toNonIndexed() : g.clone()
    add(mesh.applyMatrix4(obj.matrix), color, glossy, n)
  }
  function limb(points: readonly Section[], color = bronze, glossy = true, n = .055, sides = 12) {
    if (distant) {
      if (!points.some(point => point[3] >= .05)) return
      sides = Math.min(sides, 6)
    }
    const curve = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)), false, 'catmullrom', .45)
    const count = (points.length - 1) * (distant ? 2 : 4), frames = curve.computeFrenetFrames(count, false)
    const vertices: number[] = [], uv: number[] = [], index: number[] = []
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * (points.length - 1), j = Math.min(Math.floor(t), points.length - 2), a = points[j], b = points[j + 1]
      const rx = T.MathUtils.lerp(a[3], b[3], t - j), rz = T.MathUtils.lerp(a[4] ?? a[3], b[4] ?? b[3], t - j)
      const center = curve.getPoint(i / count), normal = frames.normals[i], binormal = frames.binormals[i]
      for (let k = 0; k <= sides; k++) {
        const phi = 2 * Math.PI * k / sides, u = Math.cos(phi) * rx, v = Math.sin(phi) * rz
        vertices.push(center.x + u * normal.x + v * binormal.x, center.y + u * normal.y + v * binormal.y, center.z + u * normal.z + v * binormal.z)
        uv.push(k / sides, i / count)
        if (i && k) { const d = i * (sides + 1) + k, c = d - 1, b = d - sides - 1, a = b - 1; index.push(a, d, c, a, b, d) }
      }
    }
    const g = new T.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals()
    // Weld the normal (not UV) at the seam of each elliptical section.
    const normal = g.attributes.normal, p = new T.Vector3(), q = new T.Vector3()
    for (let i = 0; i <= count; i++) {
      const a = i * (sides + 1), b = a + sides
      p.fromBufferAttribute(normal, a).add(q.fromBufferAttribute(normal, b)).normalize()
      normal.setXYZ(a, p.x, p.y, p.z); normal.setXYZ(b, p.x, p.y, p.z)
    }
    add(g.toNonIndexed(), color, glossy, n)
  }
  function beam(a: Vec, b: Vec, width: number, color: number, shape: T.BufferGeometry = cube, depth = width, glossy = false) {
    const direction = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const rotation = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up, direction.clone().normalize()))
    stamp(shape, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [width, direction.length(), depth], color, [rotation.x, rotation.y, rotation.z], glossy)
  }
  function plaque(title: string, subtitle: string, at: Vec, width: number, background = '#4c473d', angle = 0) {
    const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 144
    const c = canvas.getContext('2d')!; c.fillStyle = background; c.fillRect(0, 0, 512, 144)
    c.strokeStyle = '#a99b78'; c.lineWidth = 3; c.strokeRect(9, 9, 494, 126)
    c.fillStyle = '#d9cdab'; c.textAlign = 'center'; c.font = 'bold 43px Georgia'; c.fillText(title, 256, 71, 464)
    c.font = '25px Georgia'; c.fillText(subtitle, 256, 113, 435)
    const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
    const mesh = new T.Mesh(new T.PlaneGeometry(width, width * .28125), new T.MeshLambertMaterial({ map }))
    mesh.position.set(...at); mesh.rotation.x = angle; group.add(mesh)
  }
  function finish(matte: T.Material = sceneryMaterial) {
    for (const { parts, glossy } of sheets.values()) {
      const mesh = new T.Mesh(mergeGeometries(parts), glossy ? glossyFinish : matte)
      mesh.receiveShadow = true
      group.add(mesh)
      for (const part of parts) part.dispose()
    }
    sheets.clear()
    group.updateMatrix(); group.matrixAutoUpdate = false
  }
  return { stamp, limb, beam, plaque, finish }
}
type Sculpt = ReturnType<typeof sculpt>

function head(s: Sculpt, [x, y, z]: Vec, size: number, tilt: number, yaw: number, monkey = false) {
  const place = (g: T.BufferGeometry, u: number, v: number, w: number, dx: number, dy: number, dz: number, color: number, roll = 0) => {
    const cz = Math.cos(yaw), sz = Math.sin(yaw), yt = v * Math.cos(tilt) - w * Math.sin(tilt), zt = w * Math.cos(tilt) + v * Math.sin(tilt)
    s.stamp(g, [x + (u * cz + zt * sz) * size, y + yt * size, z + (zt * cz - u * sz) * size], [dx * size, dy * size, dz * size], color, [tilt, yaw, roll], true)
  }
  place(ellipsoid, 0, .09, -.03, .72, .91, .66, bronze)
  place(ellipsoid, 0, -.39, .10, .47, .43, .47, bronzeEdge)
  for (const side of [-1, 1]) {
    place(ellipsoid, side * .65, -.02, -.03, monkey ? .29 : .15, monkey ? .32 : .25, .18, bronze)
    place(ellipsoid, side * .71, -.02, .115, monkey ? .16 : .085, .15, .052, darkBronze)
    place(ellipsoid, side * .31, -.01, .547, .19, .105, .051, darkBronze)
    place(ellipsoid, side * .31, .111, .553, .28, .097, .096, bronzeEdge, -.16 * side)
    place(ellipsoid, side * .36, -.24, .414, .265, .175, .147, bronze)
  }
  place(ellipsoid, 0, -.20, .591, monkey ? .30 : .133, .246, .22, bronze)
  place(ellipsoid, 0, -.425, .529, monkey ? .40 : .215, monkey ? .222 : .11, monkey ? .269 : .103, bronzeEdge)
  place(ellipsoid, 0, -.466, monkey ? .739 : .61, monkey ? .28 : .18, .035, .041, darkBronze)
  place(ellipsoid, 0, .51, -.19, .66, .46, .52, darkBronze)
  if (!monkey) for (let i = 0; i < 13; i++) {
    const a = i * 2.4
    place(pebble, Math.cos(a) * .51, .6 + .19 * Math.sin(i * 3.5), Math.sin(a) * .48 - .07, .19, .22, .17, i % 3 ? bronze : darkBronze)
  }
}

function hand(s: Sculpt, [x, y, z]: Vec, size: number, spread: number, direction: 1 | -1, across = 0) {
  s.stamp(ellipsoid, [x, y, z], [size * .48, size * .61, size * .28], bronze, [0, 0, across], true)
  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * size * .22, length = (1 - Math.abs(i - 1.25) * .12) * size * .54
    s.limb([[x + a, y + direction * size * .25, z, size * .127], [x + a + across * length * .24, y + direction * (size * .48 + length), z + spread * length, size * .108], [x + a + across * length * .36, y + direction * (size * .49 + length), z + spread * length + size * .09, .003]], bronzeEdge, true, .06, 8)
  }
  s.limb([[x + size * .34, y - direction * size * .16, z, size * .14], [x + size * .57, y + direction * size * .19, z + size * .13, size * .108], [x + size * .53, y + direction * size * .38, z + size * .22, .003]], bronze, true, .06, 8)
}

function thinker(base: Sculpt | undefined, s: Sculpt) {
  base?.stamp(cube, [0, .57, 0], [1.68, 1.14, 1.42], limestone, [0, 0, 0], false, .19)
  base?.stamp(cube, [0, 1.113, 0], [1.74, .08, 1.52], 0xc0bdb1)
  base?.plaque('THE THINKER', 'Auguste Rodin', [0, .79, .714], 1.06)
  s.stamp(pebble, [0, 1.46, -.22], [.72, .36, .57], darkBronze, [.05, .25, .07], true, .2)
  s.stamp(pebble, [.1, 1.31, .21], [.7, .22, .55], darkBronze, [.11, -.13, 0], true, .2)
  s.limb([[.04, 1.53, -.26, .16], [.02, 1.73, -.24, .32, .26], [-.045, 2, -.19, .29, .24], [-.095, 2.24, -.13, .34, .39], [-.075, 2.52, .03, .29, .36], [.06, 2.62, .135, .18], [.07, 2.73, .2, .13]])
  for (const side of [-1, 1]) {
    s.stamp(ellipsoid, [-.09 + side * .21, 2.39, .133], [.24, .195, .14], bronze, [.27, .09, side * .18], true)
    s.stamp(ellipsoid, [-.1 + side * .22, 2.31, -.31], [.22, .35, .14], bronze, [-.4, 0, side * .14], true)
  }
  s.limb([[-.21, 1.72, -.23, .24], [-.39, 1.82, .14, .235], [-.44, 1.86, .46, .175], [-.42, 1.78, .58, .15], [-.36, 1.56, .5, .139], [-.32, 1.32, .43, .107]])
  s.limb([[.26, 1.67, -.22, .23], [.34, 1.77, .08, .235], [.42, 1.84, .42, .171], [.43, 1.75, .5, .144], [.34, 1.52, .44, .13], [.31, 1.32, .38, .096]])
  for (const side of [-1, 1]) {
    s.stamp(ellipsoid, [side * .31, 1.3, .52], [.13, .12, .26], bronze, [.08, -.22 * side, 0], true)
    for (let i = 0; i < 5; i++) s.stamp(ellipsoid, [side * (.222 + i * .043), 1.268, .73 - i * .015], [.036, .052, .077], bronze, [0, 0, 0], true)
  }
  // Rodin's right elbow crosses onto his left knee; the bent wrist props the chin.
  s.limb([[-.41, 2.43, .02, .184], [-.44, 2.33, .23, .171], [-.28, 2.16, .42, .139], [.13, 1.99, .48, .122], [.35, 1.91, .49, .12], [.29, 2.15, .52, .111], [.18, 2.36, .52, .101], [.126, 2.52, .48, .079]])
  hand(s, [.12, 2.54, .487], .177, -.38, 1, .22)
  s.limb([[.23, 2.46, .04, .164], [.38, 2.3, .05, .155], [.451, 2.14, .16, .128], [.41, 2.01, .35, .117], [.26, 1.94, .59, .086]])
  hand(s, [.205, 1.925, .64], .178, .4, -1, -.62)
  head(s, [.02, 2.706, .315], .278, .48, -.24)
}

function selfMade(base: Sculpt | undefined, s: Sculpt) {
  base?.stamp(cube, [0, .72, 0], [1.84, 1.44, 1.52], limestone, [0, 0, 0], false, .24)
  base?.stamp(cube, [0, 1.43, 0], [1.96, .16, 1.61], 0x969484)
  base?.plaque('SELF MADE MAN', 'BOBBIE CARLYLE', [0, 1.09, .765], 1.08, '#6e532f')
  const rings = [[1.5, .66, .54, -.07], [1.78, .62, .49, -.08], [2.33, .59, .46, -.08], [2.83, .52, .43, -.09]] as const
  const edges = 11, rock: number[] = [], index: number[] = [], uv: number[] = []
  for (let j = 0; j < rings.length; j++) for (let i = 0; i < edges; i++) {
    const [h, rx, rz, z] = rings[j], a = i * Math.PI * 2 / edges, facet = 1 + .16 * Math.sin(i * 3.9)
    rock.push(Math.cos(a) * rx * facet, h + (j === rings.length - 1 ? .15 : .02) * Math.sin(i * 1.7), z + Math.sin(a) * rz * facet)
    uv.push(i / edges, j / (rings.length - 1))
    if (j) { const k = i === edges - 1 ? 1 - edges : 1, d = j * edges + i; index.push(d - edges, d, d + k, d - edges, d + k, d - edges + k) }
  }
  for (let i = 1; i < edges - 1; i++) index.push(3 * edges, 3 * edges + i + 1, 3 * edges + i)
  const g = new T.BufferGeometry(); g.setIndex(index); g.setAttribute('position', new T.Float32BufferAttribute(rock, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const stone = g.toNonIndexed(); stone.computeVertexNormals()
  // Rock vertices are already in their world-independent sculpt position.
  s.stamp(stone, [0, 0, 0], [1, 1, 1], 0x544d43, [0, 0, 0], true, .3)
  for (const [i, a] of [-1.03, -.58, -.24, .18, .7, 1.19].entries()) {
    s.limb([[a * .43, 1.54, Math.cos(a) * .50, .006], [a * .44 + .028, 1.99, Math.cos(a) * .455, .025], [a * .35 - .045, 2.35 + (i % 3) * .14, Math.cos(a) * .42, .017], [a * .37, 2.57 + (i % 2) * .15, Math.cos(a) * .406, .003]], darkBronze, true, .17, 6)
  }
  s.limb([[-.1, 2.62, .11, .21], [-.12, 2.87, .13, .29, .24], [-.11, 3.15, .084, .28, .22], [-.058, 3.42, .069, .36, .25], [.055, 3.68, .064, .40, .261], [.13, 3.86, .055, .29, .234], [.24, 3.93, .08, .137]])
  s.limb([[-.12, 2.91, .25, .217], [-.18, 2.69, .38, .207], [-.25, 2.41, .48, .15], [-.29, 2.27, .43, .119], [-.29, 2.17, .37, .004]])
  for (const side of [-1, 1]) {
    s.stamp(ellipsoid, [.025 + side * .19, 3.59 + side * .08, .25], [.216, .175, .115], bronzeEdge, [.18, .06, .29], true)
    for (let i = 0; i < 3; i++) s.stamp(ellipsoid, [-.07 + side * .093 + i * .017, 3.13 + i * .134, .265], [.13, .13, .072], bronze, [.17, 0, .20], true)
  }
  s.limb([[-.26, 3.69, .10, .17], [-.43, 3.92, .11, .15], [-.52, 4.14, .102, .122], [-.63, 4.37, .17, .095], [-.61, 4.62, .25, .08], [-.585, 4.744, .256, .073]])
  hand(s, [-.58, 4.76, .26], .126, -.6, 1)
  s.beam([-.64, 4.63, .22], [-.375, 5.14, .335], .034, 0x625747, cylinder, .034, true)
  s.stamp(cube, [-.386, 5.152, .334], [.354, .145, .155], bronze, [.15, .09, -.40], true, .22)
  for (const end of [-1, 1]) s.stamp(pebble, [-.383 + end * .169, 5.151 - end * .067, .332], [.09, .093, .107], darkBronze, [0, 0, -.40], true)
  s.limb([[.32, 3.69, .058, .16], [.47, 3.48, .10, .135], [.49, 3.25, .15, .103], [.485, 3.055, .21, .084], [.47, 2.96, .27, .075]])
  hand(s, [.46, 2.91, .28], .124, .6, -1)
  s.beam([.5, 2.79, .381], [.427, 3.067, .28], .025, 0x767065, cylinder, .025, true)
  head(s, [.30, 3.988, .122], .225, .37, .47)
}

function monkeys(s: Sculpt) {
  for (const x of [-1.46, 1.46]) {
    s.limb([[x, .015, .39, .035], [x, .22, .35, .042], [x, .62, .24, .052], [x, .66, -.12, .043], [x, .83, -.39, .047], [x, 1.25, -.42, .04]], iron)
    s.limb([[x, .018, -.44, .032], [x, .33, -.4, .047], [x, .62, -.28, .044]], iron)
  }
  for (let i = 0; i < 5; i++) s.stamp(cube, [0, .641, .29 - i * .149], [2.98, .061, .135], i % 2 ? 0x625b50 : 0x514d42)
  for (let i = 0; i < 3; i++) s.stamp(cube, [0, .84 + i * .155, -.393 - i * .019], [2.98, .115, .071], 0x4b473e, [-.08, 0, 0])
  for (const [i, x] of [-1.02, -.31, .43].entries()) {
    const y = i === 1 ? .04 : i === 2 ? -.045 : 0, h = y + 1.54
    s.limb([[x, .64, -.17, .13], [x, .79, -.12, .23, .197], [x - .025, y + 1.03, -.125, .212, .18], [x, y + 1.27, -.14, .25, .17], [x + .018, y + 1.42, -.093, .109]])
    for (let f = 0; f < 6; f++) {
      const v = y + .818 + f * .063
      s.limb([[x - .205, v + .09, -.068, .006], [x - .113, v + .046, .046, .016], [x + .004, v, .071, .014], [x + .117, v + .033, .051, .013], [x + .181, v + .09, -.013, .006]], f % 2 ? bronzeEdge : darkBronze, true, .07, 7)
    }
    head(s, [x + .023, h, -.001], .227, i === 1 ? -.08 : .1, .06 * (1 - i), true)
    for (const sign of [-1, 1]) {
      const crossing = i < 2 && sign === (i === 0 ? 1 : -1), knee = x + sign * (i === 2 ? .162 : .247)
      s.limb([[x + sign * .12, .765, -.06, .122], [knee, .785 + (i === 2 ? .08 : 0), .228, .103], crossing ? [x + sign * .08, .703, .327, .078] : [knee, .509, .338, .076], crossing ? [x - sign * .142, .658, .234, .07] : [knee - sign * .026, .327 + i * .15, .354, .063]])
      s.stamp(ellipsoid, crossing ? [x - sign * .145, .665, .283] : [knee - sign * .03, .304 + i * .15, .396], [.081, .064, .132], bronzeEdge, [.12, .2 * sign, 0], true)
      const palm: Vec = i === 0 ? [x + sign * .195, h + .005, .077] : i === 1 ? [x + sign * .088, h + .09, .149] : [x + sign * .082, h - .11, .181]
      s.limb([[x + sign * .2, y + 1.26, -.108, .105], [x + sign * .315, y + 1.13, .045, .082], [x + sign * (i === 2 ? .224 : .276), y + 1.30, .125, .071], [...palm, .061]])
      hand(s, palm, .095, -.7, i === 1 ? -1 : 1, sign * .4)
    }
  }
}

function monkeyMarker(s: Sculpt) {
  for (const [x, z, r] of [[-1.51, .1, .15], [-1.38, .09, .17], [-1.43, .26, .15], [-1.68, .17, .13], [-1.25, .11, .11]]) s.stamp(pebble, [x, r * .76, z], [r * 1.4, r, r * 1.24], 0x87867a, [.22, r * 5, r], false, .26)
  s.stamp(pebble, [-1.47, .237, .09], [.37, .16, .27], 0x88877e, [.39, .15, -.13], false, .29)
  s.plaque('FOUR WISE MONKEYS', 'SEE NO EVIL · HEAR NO EVIL · SPEAK NO EVIL', [-1.463, .278, .299], .53, '#48443b', -.12)
  for (const [x, z] of [[.80, .82], [.55, 1.17], [.77, 1.52]]) {
    s.stamp(cube, [x, .011, z], [.225, .018, .303], 0xa6a18d, [0, -.13, 0])
    s.stamp(ellipsoid, [x, .023, z], [.059, .007, .096], 0x594b3e)
    for (let j = 0; j < 4; j++) s.stamp(ellipsoid, [x + (j - 1.5) * .033, .024, z - .095 + j * .006], [.018, .008, .027], 0x594b3e)
  }
}

function frog(s: Sculpt) {
  s.stamp(ellipsoid, [0, .46, -.02], [.415, .356, .26], whiteStone)
  s.stamp(ellipsoid, [0, .79, .02], [.303, .243, .198], whiteStone)
  s.stamp(ellipsoid, [0, 1.22, .102], [.462, .257, .343], whiteStone)
  s.stamp(ellipsoid, [0, 1.32, -.028], [.395, .277, .293], whiteStone)
  for (const side of [-1, 1]) {
    s.stamp(ellipsoid, [side * .31, 1.405, .14], [.131, .145, .146], whiteStone)
    s.stamp(ellipsoid, [side * .314, 1.41, .287], [.071, .066, .025], ink, [0, side * .4, 0])
    s.stamp(ellipsoid, [side * .22, .074, .065], [.158, .074, .219], whiteStone)
    s.limb([[side * .231, .85, .01, .102], [side * .368, .705, .04, .125], [side * .425, .53, .125, .101]], whiteStone, false)
  }
  s.limb([[-.356, 1.15, .31, .004], [-.2, 1.127, .412, .006], [0, 1.124, .436, .006], [.2, 1.127, .412, .006], [.356, 1.15, .31, .004]], ink, false)
  s.stamp(pebble, [0, .835, .222], [.053, .118, .035], ink)
  s.stamp(cylinder, [0, 1.576, .016], [.273, .158, .255], whiteStone)
  s.stamp(cube, [0, 1.7, .015], [.782, .044, .782], whiteStone, [.06, Math.PI / 4, 0])
  s.beam([.18, .68, .307], [.496, .447, .32], .056, whiteStone, cylinder)
  s.beam([.319, .58, .313], [.385, .534, .317], .062, ink, cylinder)
}

function planting(s: Sculpt, x: number, z: number, seed: number, size: number, palette: readonly number[], y = 0) {
  for (let k = 0; k < 7; k++) {
    const a = seed * 1.91 + k * 2.4, r = size * (.16 + (k % 3) * .17)
    s.stamp(leaf, [x + Math.cos(a) * r, y + size * (.31 + .32 * Math.sin(k * 1.36) ** 2), z + Math.sin(a) * r], [size * .225, size * (.25 + k % 3 * .05), size * .26], palette[(k + seed) % palette.length], [.23 * Math.sin(a), a, .27 * Math.cos(a)], false, .17)
  }
}

/** A local uplight on the sculpture's finish; it doesn't add a light to every campus shader. */
function frogUplight(material: T.MeshStandardMaterial) {
  const [x, z] = world(...frogGarden.uplights[0], frogGarden.court)
  const fixture = new T.Vector3(x, groundHeight(x, z) + .15, z)
  const aim = new T.Vector3(frogGarden.court.at[0], fixture.y + .8, frogGarden.court.at[1]).sub(fixture).normalize()
  material.onBeforeCompile = shader => {
    shader.uniforms.frogNight = atmosphere.night
    shader.uniforms.frogFixture = { value: fixture }; shader.uniforms.frogAim = { value: aim }
    shader.fragmentShader = `uniform float frogNight;
      uniform vec3 frogFixture, frogAim;\n` + shader.fragmentShader.replace('#include <emissivemap_fragment>', `
      #include <emissivemap_fragment>
      if (frogNight > 0.0) {
        vec3 incident = (viewMatrix * vec4(frogFixture, 1.0)).xyz + vViewPosition;
        float distanceSquared = dot(incident, incident);
        vec3 ray = incident * inversesqrt(max(0.01, distanceSquared));
        float cone = smoothstep(0.85, 0.98, dot(-ray, mat3(viewMatrix) * frogAim));
        float angle = max(0.0, dot(normal, ray));
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.84, 0.63) * (5.8 * frogNight * angle * cone / distanceSquared);
      }
    `)
  }
}

export function buildStatues(scene: T.Scene, models: ModelScope) {
  const placements: { file: string; group: T.Group; detail: T.Group; distant: T.Group; anchor: T.Group; fallback: T.Group; preloaded: boolean }[] = []
  for (const [id, file, lift] of [['thinker', 'thinker', 1.153], ['monkeys', 'monkeys', 0], ['self', 'self-made-man', 1.506], ['frogs', 'graduate-frog', frogGarden.plinthTop]] as const) {
    const spot = landmarks.find(landmark => landmark.id === id)!
    const group = new T.Group(), detail = new T.Group(), distant = new T.Group(), anchor = new T.Group(), fallback = new T.Group()
    group.name = spot.name; group.position.set(spot.at[0], groundHeight(...spot.at), spot.at[1]); group.rotation.y = spot.yaw ?? 0
    anchor.position.y = lift; anchor.updateMatrix(); anchor.matrixAutoUpdate = false
    detail.matrixAutoUpdate = false; detail.add(anchor, fallback); group.add(detail, distant)
    const s = sculpt(group), old = sculpt(fallback), far = sculpt(distant, true)
    if (id === 'thinker') {
      thinker(s, old); thinker(undefined, far)
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8
        planting(s, 1.15 * Math.cos(a), .98 * Math.sin(a), i, .56, [0x5c8343, 0x466c32, 0x688940])
      }
      const [bedWidth, bedDepth] = thinkerBed.size
      s.stamp(cube, [0, .072, 0], [bedWidth, .144, bedDepth], 0x6c6855)
      const [courtX, courtZ] = local(...thinkerCourt.at, thinkerBed), [width, depth] = thinkerCourt.size
      // The concrete bands lead across the courtyard from Alpha toward the pavilion.
      const bands = Math.round(width / .60), w = width / bands, lo = courtZ - depth / 2, hi = courtZ + depth / 2
      const paving = sculpt(group)
      const band = (x: number, a: number, b: number) => paving.stamp(cube, [x, .019, (a + b) / 2], [w * .75, .031, b - a], 0x6a6968, [0, 0, 0], false, .28)
      for (let i = 0; i < bands; i++) {
        const x = courtX + (i + .5 - bands / 2) * w
        if (Math.abs(x) < (bedWidth + w) / 2) {
          band(x, lo, -bedDepth / 2); band(x, bedDepth / 2, hi)
        } else band(x, lo, hi)
      }
      paving.finish(pbrMaterial('paving', { vertexColors: true }))
    } else if (id === 'self') {
      selfMade(s, old); selfMade(undefined, far)
      for (let i = 0; i < 9; i++) {
        const a = 1.4 + i * .42
        planting(s, Math.cos(a) * 1.21, Math.sin(a) * .92, i, .55 + i % 2 * .31, [0x6b8a3d, 0x567738, 0x829545])
      }
    } else if (id === 'monkeys') {
      fallback.scale.setScalar(.67); distant.scale.setScalar(.67)
      monkeys(old); monkeys(far); monkeyMarker(s)
    } else {
      anchor.name = 'Graduate frog model'
      fallback.position.y = distant.position.y = lift
      frog(old); frog(far)
    }
    s.finish(); old.finish(); far.finish(); scene.add(group)
    placements.push({ file, group, detail, distant, anchor, fallback, preloaded: false })
  }
  return (position: T.Vector3, aerial: boolean) => {
    for (const p of placements) {
      const { x, z } = p.group.position, distance = (x - position.x) ** 2 + (z - position.z) ** 2
      const frog = p.file === 'graduate-frog'
      const threshold = frog ? (p.detail.visible ? 34 : 28) : (p.detail.visible ? 84 : 74)
      p.detail.visible = !aerial && distance < threshold ** 2
      p.distant.visible = !p.detail.visible
      if (aerial || p.preloaded || distance > (frog ? 48 : 112) ** 2) continue
      p.preloaded = true
      if (p.file !== 'graduate-frog') models.attach(p.file, p.anchor, p.fallback)
      else models.use([p.file], ([source]) => {
        const model = source.clone(), finishes = new Map<T.MeshStandardMaterial, T.MeshStandardMaterial>()
        const prepare = (source: T.MeshStandardMaterial) => {
          let material = finishes.get(source)
          if (!material) { material = source.clone(); frogUplight(material); finishes.set(source, material) }
          return material
        }
        model.traverse(object => {
          if (!(object instanceof T.Mesh)) return
          object.material = Array.isArray(object.material) ? object.material.map(prepare) : prepare(object.material)
          object.castShadow = true; object.receiveShadow = true
        })
        p.anchor.add(model); p.fallback.visible = false
        return () => {
          model.removeFromParent(); p.fallback.visible = true
          for (const material of finishes.values()) material.dispose()
        }
      })
    }
  }
}
