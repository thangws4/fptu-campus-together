import * as T from 'three'
import { buildings, fromTopview, inFootprint, inLake, offsetRing, swanBank, swanBankWidth, swanFountains, swanWaterline, swanWaterY, world, type Point, type Ring } from './campus-layout'
import type { Plant } from './campus'
import { isPaved } from './paths'
import { swanShadeBays } from './landscape-layout'

type Place = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw?: number, roll?: number) => void
type ShoreBatch = { box: Place; pole: Place; disk: Place; ball: Place }
const steps = ([[542, 346], [584, 437]] as const).map(fromTopview)
const tau = 2 * Math.PI
const sign = fromTopview([516.4, 366.2])
const signEnd = fromTopview([522, 357])
const angle = -Math.atan2(signEnd[1] - sign[1], signEnd[0] - sign[0])
// Pano22 reads FPTU from the plaza, while pano14 on the opposite shore reads its mirror.
const signTurn = (swanBank.at[0] - sign[0]) * Math.sin(angle) + (swanBank.at[1] - sign[1]) * Math.cos(angle) < 0 ? angle : angle + Math.PI

const beds = [[506.8, 351.2, 1.57], [520, 356.5, 1.89], [506.8, 361.5, 2.73], [506.3, 377.4, 2.38]] as const
// The bank and plaza hedges are HedgeRows in landscape-layout.ts (traced on the 4608 px mosaic).

function letter(shape: Ring, eyes: readonly Ring[] = []) {
  const trace = (p: T.Path, r: Ring) => {
    p.moveTo(...r[0]); for (let i = 1; i < r.length; i++) p.lineTo(...r[i]); p.closePath()
  }
  const glyph = new T.Shape(); trace(glyph, shape)
  for (const r of eyes) { const eye = new T.Path(); trace(eye, r); glyph.holes.push(eye) }
  return new T.ExtrudeGeometry(glyph, { depth: .25, bevelEnabled: true, bevelSegments: 1, bevelSize: .027, bevelThickness: .043 })
}
function lettering(root: T.Group) {
  const material = new T.MeshLambertMaterial({ color: 0xd24e31 })
  const sides = new T.MeshLambertMaterial({ color: 0xa73822 })
  const glyphs = [
    letter([[0,0],[.19,0],[.19,.63],[1.03,.63],[1.03,.81],[.19,.81],[.19,1.26],[1.11,1.26],[1.11,1.45],[0,1.45]]),
    letter([[0,0],[.19,0],[.19,.53],[.79,.53],[1.03,.62],[1.15,.84],[1.15,1.14],[1.03,1.35],[.79,1.45],[0,1.45]],
      [[[.19,.72],[.19,1.26],[.76,1.26],[.91,1.17],[.97,1.04],[.97,.91],[.89,.78],[.76,.72]]]),
    letter([[0,1.26],[.52,1.26],[.52,0],[.71,0],[.71,1.26],[1.22,1.26],[1.22,1.45],[0,1.45]]),
    letter([[0,1.45],[0,.43],[.12,.13],[.37,0],[.79,0],[1.05,.13],[1.18,.43],[1.18,1.45],[.99,1.45],[.99,.48],[.88,.27],[.73,.19],[.42,.19],[.27,.28],[.19,.48],[.19,1.45]]),
  ]
  const letters = new T.Group(); letters.name = 'Hồ Thiên Nga — FPTU'
  letters.position.set(sign[0], .34, sign[1]); letters.rotation.y = signTurn
  for (const [i, geometry] of glyphs.entries()) {
    const mesh = new T.Mesh(geometry, [material, sides]); mesh.position.x = (i - 1.5) * 2.22 - .47
    mesh.scale.x = 1.32; letters.add(mesh)
  }
  const mark = letter([[0,.23],[.08,.43],[.29,.46],[.36,.66],[.53,.75],[.71,.65],[.82,.49],[.86,.15],[.81,0],[.20,0],[.06,.08]],
    [[[.13,.22],[.23,.12],[.73,.12],[.73,.41],[.65,.56],[.53,.61],[.45,.54],[.40,.33],[.18,.33]]])
  const icon = new T.Mesh(mark, [material, sides]); icon.position.x = -5.01; letters.add(icon)
  root.add(letters)
  return () => { glyphs.forEach(g => g.dispose()); mark.dispose(); material.dispose(); sides.dispose() }
}

export function swanWaterGeometry() {
  const outer = swanWaterline.slice(0, -1), inner = offsetRing(outer, -13.8), n = outer.length
  const geo = new T.BufferGeometry(), positions = new Float32Array(6 * n), depth = new Float32Array(2 * n), faces: number[] = []
  for (let i = 0; i < n; i++) {
    positions.set([outer[i][0], 0, outer[i][1]], i * 3)
    positions.set([inner[i][0], 0, inner[i][1]], (n + i) * 3); depth[n + i] = 1
  }
  const ccw = !T.ShapeUtils.isClockWise(outer.map(([x, z]) => new T.Vector2(x, -z)))
  const triangle = (a: number, b: number, c: number) => { faces.push(a, ccw ? b : c, ccw ? c : b) }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    triangle(i, j, n + i); triangle(j, n + j, n + i)
  }
  const contour = inner.map(([x, z]) => new T.Vector2(x, -z))
  for (const [a, b, c] of T.ShapeUtils.triangulateShape(contour, [])) {
    const u = contour[a], v = contour[b], w = contour[c]
    if ((v.x - u.x) * (w.y - u.y) > (v.y - u.y) * (w.x - u.x)) faces.push(n + a, n + b, n + c)
    else faces.push(n + a, n + c, n + b)
  }
  geo.setAttribute('position', new T.BufferAttribute(positions, 3)); geo.setAttribute('swanDepth', new T.BufferAttribute(depth, 1)); geo.setIndex(faces)
  return geo
}

const fountainVertex = `attribute float phase; attribute vec2 throwDir; uniform float time; varying float life;
  void main() {
    life=fract(time*.85+phase); vec3 p=position;
    p.xz+=throwDir*life;
    p.y+=4.*life*(1.-life)*(.78+phase*1.85);
    vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(172./max(1., -v.z), 2.25, 6.5);
  }`
const fountainFragment = `varying float life; uniform float night;
  void main(){ float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(mix(vec3(.94,.99,.92),vec3(.21,.32,.47),night), (1.-smoothstep(.12,.5,d))*(.85-.38*life));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

export function swanShore(scene: T.Scene, b: ShoreBatch, plant: Plant, time: T.IUniform<number>, night: T.IUniform<number>) {
  const root = new T.Group(); root.name = 'Hồ Thiên Nga — bờ và đài phun'; scene.add(root)
  const disposeLetters = lettering(root)
  b.box(sign[0], .166, sign[1], 10.1, .33, .94, 0xece8d9, signTurn)
  for (const [i, [u, v, r]] of beds.entries()) {
    const [x, z] = fromTopview([u, v]); b.disk(x, .14, z, r, .27, r, 0xd1c3a3, i * .51)
    b.disk(x, .278, z, r - .16, .019, r - .16, i === 1 ? 0xb9a186 : i === 3 ? 0x81765d : 0x5a6541)
    if (i === 0) plant(x, z, 4.7, 'canopy', 418, .28)
    if (i === 2) plant(x, z, 1.3, 'shrub', 420, .28)
    for (let j = 0; j < 16; j++) {
      const a = j * tau / 16, x0 = x + Math.cos(a) * (r - .35), z0 = z + Math.sin(a) * (r - .35)
      if (i < 3) b.ball(x0, .34, z0, .16, .109, .16, [0xb74825, 0xdf872c, 0xe5ac4e][(i + j) % 3])
    }
  }
  // The six shade-cloth bays, separated by hedge-lined aisles (landscape-layout.ts).
  for (const [i, corners] of swanShadeBays.entries()) {
    const [a, c, d0, e] = corners.map(fromTopview), w = Math.hypot(c[0] - a[0], c[1] - a[1]), d = Math.hypot(e[0] - a[0], e[1] - a[1])
    const frame = { at: [(a[0] + d0[0]) * .5, (a[1] + d0[1]) * .5] as Point, size: [w, d] as Point, turn: -Math.atan2(c[1] - a[1], c[0] - a[0]) }
    const [x, z] = frame.at
    b.box(x, 2.53, z, w, .095, d, [0x2e4a49, 0x2d4647, 0x344f52][i % 3], frame.turn)
    for (const k of [-1, 1]) for (const t of [-1, 0, 1]) {
      const [a, c] = world(t * w * .46, k * d * .45, frame)
      b.pole(a, 1.22, c, .075, 2.48, .075, 0x617571)
    }
    for (let j = -2; j <= 2; j++) {
      const [a, c] = world(j * w / 5, 0, frame)
      b.box(a, 2.585, c, .045, .028, d, 0x54706c, frame.turn)
    }
  }
  const edge = offsetRing(swanBank.outline.slice(0, -1), -.23)
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i], c = edge[(i + 1) % edge.length], dx = c[0] - a[0], dz = c[1] - a[1]
    b.box((a[0] + c[0]) / 2, -.019, (a[1] + c[1]) / 2, Math.hypot(dx, dz) + .062, .056, .65,
      [0x6a9e44, 0x78a04a, 0x74964a][i % 3], -Math.atan2(dz, dx))
  }
  const rim = offsetRing(swanBank.outline.slice(0, -1), -swanBankWidth - .75)
  const south = rim.slice(18, 35), postSpacing = 3.1
  let next = 0, previous: Point | undefined
  for (let i = 1; i < south.length; i++) {
    const a = south[i - 1], c = south[i], dx = c[0] - a[0], dz = c[1] - a[1], d = Math.hypot(dx, dz)
    while (next < d) {
      const p: Point = [a[0] + (next / d) * dx, a[1] + (next / d) * dz]; next += postSpacing
      if (steps.some(s => Math.hypot(s[0] - p[0], s[1] - p[1]) < 1.27)) { previous = undefined; continue }
      b.pole(p[0], swanWaterY + .48, p[1], .072, .83, .072, 0x424a3f)
      if (previous) {
        const [x, z] = previous, yaw = -Math.atan2(p[1] - z, p[0] - x), f = { at: previous, size: [0, 0] as Point, turn: yaw }
        const width = Math.hypot(p[0] - x, p[1] - z) / 5
        const y = (t: number) => swanWaterY + .81 - .64 * t * (1 - t)
        for (let k = 0; k < 5; k++) {
          const [u, v] = world((k + .5) * width, 0, f), a = y(k / 5), c = y((k + 1) / 5)
          b.box(u, (a + c) / 2, v, Math.hypot(width, c - a) + .012, .026, .026, 0x717561, yaw, Math.atan2(c - a, width))
        }
      }
      previous = p
    }
    next -= d
  }
  for (const [i, at] of steps.entries()) {
    const turn = i ? swanBank.turn : swanBank.turn + Math.PI, f = { at, size: [0, 0] as Point, turn }
    const [u, v] = world(0, 1, f), direction = (u - at[0]) * (swanBank.at[0] - at[0]) + (v - at[1]) * (swanBank.at[1] - at[1]) > 0 ? 1 : -1
    for (let j = 0; j < 4; j++) {
      const [x, z] = world(0, direction * (.32 * j - .37), f)
      b.box(x, .014 - j * .14, z, 2.6, .18, .38, 0xb9b59f, turn)
    }
  }
  for (let i = 0; i < rim.length; i += 2) {
    if (i >= 18 && i < 35) continue
    const [x, z] = offsetPoint(i, 2.65)
    if (!isPaved(x, z, .6) && !inLake(x, z, swanBank, .5) && !buildings.some(f => inFootprint(x, z, f, 1.1))) {
      plant(x, z, 5.1 + i % 5, 'canopy', 502 + i, undefined, true, { spread: 1.29, tint: .63 })
    }
  }
  const pos: number[] = [], phases: number[] = [], dir: number[] = []
  for (const [x, z] of swanFountains) {
    b.disk(x, swanWaterY - .05, z, .54, .17, .54, 0x7d8172)
    for (let i = 0; i < 126; i++) {
      pos.push(x, swanWaterY + .014, z)
      phases.push(i * .618034 % 1)
      dir.push(Math.cos(i * 2.4) * (i % 9) * .265, Math.sin(i * 2.4) * (i % 9) * .265)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geometry.setAttribute('phase', new T.Float32BufferAttribute(phases, 1))
  geometry.setAttribute('throwDir', new T.Float32BufferAttribute(dir, 2))
  geometry.computeBoundingSphere(); geometry.boundingSphere!.radius += 3.1
  const mat = new T.ShaderMaterial({ uniforms: { time, night }, vertexShader: fountainVertex, fragmentShader: fountainFragment, transparent: true, depthWrite: false })
  const spray = new T.Points(geometry, mat); spray.renderOrder = 3; root.add(spray)
  return () => { root.removeFromParent(); geometry.dispose(); mat.dispose(); disposeLetters() }
}

const treeLine = offsetRing(swanBank.outline.slice(0, -1), 3.25)
function offsetPoint(index: number, inside: number): Point {
  const [x, z] = treeLine[index], [a, b] = swanBank.outline[index]
  return [x + inside / 3.25 * (x - a), z + inside / 3.25 * (z - b)]
}
