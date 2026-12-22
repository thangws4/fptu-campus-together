import * as T from 'three'
import type { ModelScope, Placement } from '../assets/models'
import { nightSign } from './day-night'
import { pbrMaterial } from './materials'
import { lotusTerrain } from './lotus-lake'
import { parkingScenery } from './parking-scenery'
import type { LampFixture } from './street-lighting'
import * as layout from './campus-layout'
import { avenue, buildings, courts, fromTopview, frontPlaza, groundHeight, inBox, inRing, lakes, lineDistanceSq, local, parkingGate, paths, shadedCourts, thinkerCourt, thinkerPlanters, world, type CampusPath, type Footprint, type Paving, type Point, type Ring } from './campus-layout'

type Boxes = (x: number, y: number, z: number, width: number, height: number, depth: number, color: number, yaw?: number, roll?: number) => void
type Furniture = { box: Boxes; pole: Boxes; ball: Boxes; disk: Boxes; shade: (x: number, y: number, z: number, w: number, d: number, a?: number) => void }
type Tree = (x: number, z: number, size: number, kind: string, seed: number, pit?: 'avenue' | 'planter') => void
type Prop = (model: string, at: Placement, fallback: (b: Furniture) => void) => void
type Vertex = [x: number, z: number, u: number, v: number]
type Bounds = [left: number, right: number, top: number, bottom: number]
type Cut = { triangle: [Point, Point, Point]; bounds: Bounds }
type Section = { x: number; z: number; nx: number; nz: number; s: number }
type Tile = Paving | layout.PavingFinish | 'avenue-brick' | 'bay-brick'
/** `tone` is a linear RGB multiplier per vertex: the slow pigment drift of the avenue pavers. */
type PavingBatch = { vertices: number[]; uv: number[]; tone: number[]; kind: Paving; tile: Tile; position: Point }
// One dogbone layer covers 8 courses × 4 paver lengths: 0.9 m of 0.1125 × 0.225 m pavers.
const avenueScale: Point = [.9, .9]
const tileScale: Record<Paving, Point> = { brick: [2.08, 1.44], 'weathered-brick': [2.08, 1.44], concrete: [5.6, 5.6], asphalt: [4.8, 4.8], gravel: [3.2, 3.2], plaza: [4.28, 4.28], driveway: [4.8, 4.8] }
const paint = { gray: 0xa19d8e, curb: 0xb4afa1, pole: 0x5b625a, grass: 0x809356, white: 0xe4dfce, dark: 0x434941 }

const pavingLayer = { brick: 0, concrete: 1, asphalt: 2, gravel: 3, 'weathered-brick': 4, plaza: 5, driveway: 6,
  'laundry-brick': 7, 'atm-asphalt': 8, 'buff-brick': 9,
  'gate-herringbone': 10, 'bamboo-brick': 11, 'clinic-brick': 12, 'pine-brick': 13, 'avenue-brick': 14, 'bay-brick': 15 } satisfies Record<Tile, number>
const textureSize = 256
const textureLayerBytes = textureSize ** 2 * 4

// A 16 x 16 grid of half bricks. Keep a single world-space bond through the
// bends, junctions and batch boundaries of each paved area.
function bondAxes(turn: number, pitch: number): Point {
  return [Math.cos(turn) / (16 * pitch), Math.sin(turn) / (16 * pitch)]
}
const interlock: Partial<Record<Tile, Point>> = {
  'gate-herringbone': bondAxes(.2, .12),
  'bamboo-brick': bondAxes(.64, .115),
  'clinic-brick': bondAxes(.91, .115),
  'pine-brick': bondAxes(.74, .115),
}
function hash(a: number, b: number) {
  let k = Math.imul(a + 23, 0x9e3779b1) ^ Math.imul(b + 347, 0x85ebca6b)
  k = Math.imul(k ^ k >>> 16, 0x7feb352d)
  return ((k ^ k >>> 15) >>> 0) / 4294967295
}

// Tileable pigment variation, sampled at a larger scale than the joints.
function mottling(x: number, y: number, cells: number) {
  const u = x * cells / textureSize, v = y * cells / textureSize
  const i = Math.floor(u), j = Math.floor(v)
  const row = (r: number) => T.MathUtils.lerp(hash(i, r), hash((i + 1) % cells, r), u - i)
  return T.MathUtils.lerp(row(j), row((j + 1) % cells), v - j)
}
function paintInterlock(pixels: Uint8ClampedArray, tile: Tile, base: readonly number[]) {
  const gate = tile === 'gate-herringbone'
  // Warp both sides of a joint together, including the short ends of the blocks.
  const shoulder = (t: number) => .075 * Math.sin(t * Math.PI * 2)
  for (let y = 0; y < textureSize; y++) for (let x = 0; x < textureSize; x++) {
    const u = (x + .5) * 16 / textureSize, v = (y + .5) * 16 / textureSize
    const grit = hash(x, y) - .5
    const a = u + shoulder(v) + grit * .022, b = v + shoulder(u) - grit * .022
    const col = Math.floor(a), row = Math.floor(b)
    // Diagonals 0,1 pair horizontally and 2,3 vertically for a 90° herringbone.
    const phase = (col + row) & 3, vertical = gate && phase >= 2
    const left = col - (gate ? Number(phase === 1) : (col + row) & 1)
    const top = row - Number(vertical && phase === 3)
    const joint = Math.min(a - left, left + (vertical ? 1 : 2) - a, b - top, top + (vertical ? 2 : 1) - b)
    const block = hash(left & 15, top & 15) - .5
    const grain = (hash(x >> 1, y >> 1) - .5) * 9 + grit * 17
    const bevel = joint < .082 ? -46 + 52 * T.MathUtils.smoothstep(joint - grit * .021, .018, .065) : 0
    const tint = block * 16 + grain + bevel
    const index = ((textureSize - 1 - y) * textureSize + x) * 4
    for (let ch = 0; ch < 3; ch++) pixels[index + ch] = base[ch] + tint
    pixels[index + 3] = 255 * (.58 * mottling(x, y, 8) + .27 * mottling(x, y, 20) + .15 * mottling(x, y, 64))
  }
}

// Zigzag (dogbone) pavers in stretcher bond, the long sides along V. Both faces of a joint
// share one zigzag and neighbouring courses are offset by half a paver, as in pano16D/78D.
function paintDogbone(pixels: Uint8ClampedArray, base: readonly number[]) {
  const courses = 8, width = textureSize / courses, length = textureSize / 4
  for (let y = 0; y < textureSize; y++) for (let x = 0; x < textureSize; x++) {
    const u = (x - 3.6 * Math.sin(y * Math.PI * 4 / length)) / width, course = Math.floor(u), fu = u - course
    const along = y + (course & 1) * length / 2, row = Math.floor(along / length), fv = along / length - row
    const joint = Math.min(fu * width, (1 - fu) * width, fv * length, (1 - fv) * length)
    const paver = (hash((course + courses) % courses, (row & 3) + 8 * (course & 1)) - .5) * 14
    const edge = joint < 1.15 ? -39 : joint < 1.9 ? (fu < .5 || fv < .5 ? 9 : -5) : 0
    const tint = (hash(x, y) - .5) * 15 + paver + edge
    const index = ((textureSize - 1 - y) * textureSize + x) * 4
    for (let ch = 0; ch < 3; ch++) pixels[index + ch] = base[ch] + tint
    pixels[index + 3] = 255
  }
}

const dogbone = (tile: Tile) => tile === 'avenue-brick' || tile === 'buff-brick' || tile === 'bay-brick'

function paintTile(pixels: Uint8ClampedArray, tile: Tile) {
  const colors: Record<Tile, readonly [number, number, number]> = { brick: [179, 122, 74], 'weathered-brick': [146, 140, 124], concrete: [163, 154, 134], asphalt: [105, 105, 97], gravel: [176, 180, 182], plaza: [202, 170, 165], driveway: [147, 146, 136],
    'avenue-brick': [180, 115, 78], 'bay-brick': [144, 138, 122],
    'laundry-brick': [103, 91, 83], 'atm-asphalt': [132, 126, 118], 'buff-brick': [180, 148, 103],
    'gate-herringbone': [136, 119, 104], 'bamboo-brick': [87, 88, 86], 'clinic-brick': [104, 95, 68],
    'pine-brick': [101, 98, 96] }
  if (interlock[tile]) return paintInterlock(pixels, tile, colors[tile])
  if (dogbone(tile)) return paintDogbone(pixels, colors[tile])
  const base = colors[tile], brick = tile.endsWith('brick') || tile === 'plaza'
  const grained = tile === 'gravel' || tile === 'asphalt' || tile === 'atm-asphalt' || tile === 'driveway'
  for (let y = 0; y < textureSize; y++) for (let x = 0; x < textureSize; x++) {
    const cols = tile === 'plaza' ? 22 : brick ? 8 : 4, rows = tile === 'plaza' ? 28 : cols
    const v = y * rows / textureSize, row = Math.floor(v), fv = v - row
    // Dogbone pavers: the repeated shoulders interlock on both sides of the same joint.
    const wave = brick ? .077 * Math.cos(fv * Math.PI * 4) : 0
    const u = x * cols / textureSize + (brick ? 0 : row % 2 * .5) + wave, col = Math.floor(u), fu = u - col
    const edge = Math.min(fu, 1 - fu, fv, 1 - fv), noise = hash(x, y) - .5
    const panel = (hash((col + cols) % cols, row) - .5) * (brick ? 22 : 12)
    const mortar = grained ? 0 : edge < (brick ? .035 : .013) ? -39 : edge < .052 ? (fu < .5 ? 9 : -5) : 0
    const chip = grained ? (hash(Math.floor(x / 3), Math.floor(y / 2)) - .5) * (tile === 'gravel' ? 76 : 31) : panel
    const grid = tile === 'plaza' && (Math.min(x, y, textureSize - x, textureSize - y) < 3 ||
      Math.max(Math.abs(x - textureSize / 2), Math.abs(y - textureSize / 2)) < 5)
    const tint = grid ? 32 + noise * 17 : noise * (tile === 'gravel' ? 37 : 15) + chip + mortar
    // Match CanvasTexture's flipped Y. Each layer wraps and mipmaps independently.
    const index = ((textureSize - 1 - y) * textureSize + x) * 4
    for (let ch = 0; ch < 3; ch++) pixels[index + ch] = base[ch] + tint
    pixels[index + 3] = 255
  }
}

function pavingMaterial() {
  const layers = Object.keys(pavingLayer) as Tile[]
  const pixels = new Uint8ClampedArray(textureLayerBytes * layers.length)
  for (const kind of layers) {
    const offset = pavingLayer[kind] * textureLayerBytes
    paintTile(pixels.subarray(offset, offset + textureLayerBytes), kind)
  }
  const map = new T.DataArrayTexture(new Uint8Array(pixels.buffer), textureSize, textureSize, layers.length)
  map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 4
  map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return pbrMaterial('paving', { vertexColors: true, shader: { key: 'paving', patch(shader) {
    shader.uniforms.pavingTiles = { value: map }
    shader.vertexShader = `attribute float tileLayer;
      flat out float vTileLayer;
      out vec2 vTileUV;
      ${shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vTileLayer = tileLayer;
        vTileUV = uv;`)}`
    shader.fragmentShader = `uniform highp sampler2DArray pavingTiles;
      flat in float vTileLayer;
      in vec2 vTileUV;
      ${shader.fragmentShader.replace('#include <color_fragment>', `
        diffuseColor.rgb *= texture(pavingTiles, vec3(vTileUV, vTileLayer)).rgb;
        bool gate = vTileLayer == ${pavingLayer['gate-herringbone']}.0;
        bool clinic = vTileLayer == ${pavingLayer['clinic-brick']}.0;
        if (gate || clinic || vTileLayer == ${pavingLayer['bamboo-brick']}.0) {
          float wear = texture(pavingTiles, vec3(vTileUV / 5.0, vTileLayer)).a;
          if (gate)
            diffuseColor.rgb *= mix(vec3(1.), vec3(1.82, .60, .34), smoothstep(.62, .79, wear));
          else if (clinic)
            diffuseColor.rgb *= mix(vec3(.39, .47, .76), vec3(1.90, 1.62, 1.26), smoothstep(.36, .64, wear));
          else
            diffuseColor.rgb *= mix(.78, 1.22, wear);
        }
        #include <color_fragment>`)}`
  } } })
}

function boxOutline(f: Footprint): Ring {
  if (f.outline) return f.outline
  const [w, d] = f.size
  return [world(-w / 2, -d / 2, f), world(w / 2, -d / 2, f), world(w / 2, d / 2, f), world(-w / 2, d / 2, f)]
}
function boxBounds(points: readonly (Point | Vertex)[]): Bounds {
  const bounds: Bounds = [Infinity, -Infinity, Infinity, -Infinity]
  for (const [x, z] of points) { bounds[0] = Math.min(bounds[0], x); bounds[1] = Math.max(bounds[1], x); bounds[2] = Math.min(bounds[2], z); bounds[3] = Math.max(bounds[3], z) }
  return bounds
}
const overlaps = (a: Bounds, b: Bounds) => a[1] > b[0] && a[0] < b[1] && a[3] > b[2] && a[2] < b[3]
const turn = (a: Point | Vertex, b: Point | Vertex, c: Point | Vertex) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
function triangulate(ring: Ring, holes: readonly Ring[] = []) {
  const contour = ring.map(([x, z]) => new T.Vector2(x, z)), voids = holes.map(hole => hole.map(([x, z]) => new T.Vector2(x, z)))
  const indices = T.ShapeUtils.triangulateShape(contour, voids), points = contour.concat(...voids)
  return indices.map((ids): [Point, Point, Point] => {
    const [a, b, c] = ids.map(i => points[i].toArray() as Point)
    return turn(a, b, c) > 0 ? [a, b, c] : [a, c, b]
  })
}
/** Sutherland–Hodgman: keep the part of `polygon` inside the convex, counter-clockwise `clip`. */
function clipConvex(polygon: Point[], clip: readonly Point[]) {
  for (let i = 0; i < clip.length && polygon.length >= 3; i++) {
    const a = clip[i], b = clip[(i + 1) % clip.length], kept: Point[] = []
    let prev = polygon[polygon.length - 1], x = turn(a, b, prev)
    for (const next of polygon) {
      const y = turn(a, b, next)
      if ((x >= 0) !== (y >= 0)) kept.push([T.MathUtils.lerp(prev[0], next[0], x / (x - y)), T.MathUtils.lerp(prev[1], next[1], x / (x - y))])
      if (y >= 0) kept.push(next)
      prev = next; x = y
    }
    polygon = kept
  }
  return polygon
}
function subtract(polygon: Vertex[], cut: Cut, result: Vertex[][]) {
  // Peel off the outside of each half-plane; the remainder after all three edges is the cut-out.
  for (let i = 0; i < 3; i++) {
    const a = cut.triangle[i], b = cut.triangle[(i + 1) % 3], inside: Vertex[] = [], outside: Vertex[] = []
    let prev = polygon[polygon.length - 1], x = turn(a, b, prev)
    for (const next of polygon) {
      const y = turn(a, b, next)
      if ((x >= 0) !== (y >= 0)) {
        const t = x / (x - y)
        const hit: Vertex = [T.MathUtils.lerp(prev[0], next[0], t), T.MathUtils.lerp(prev[1], next[1], t), T.MathUtils.lerp(prev[2], next[2], t), T.MathUtils.lerp(prev[3], next[3], t)]
        inside.push(hit); outside.push(hit)
      }
      ;(y >= 0 ? inside : outside).push(next); prev = next; x = y
    }
    if (outside.length >= 3) result.push(outside)
    if (inside.length < 3) break
    polygon = inside
  }
}

function sampledRoute(points: Ring, smooth: boolean, maxStep = 9): Section[] {
  const controls = points.filter((q, i) => !i || Math.hypot(q[0] - points[i - 1][0], q[1] - points[i - 1][1]) > .02)
  const knots: Point[] = [controls[0]]
  if (smooth) for (let i = 1; i < controls.length - 1; i++) {
    const a = controls[i - 1], b = controls[i], c = controls[i + 1]
    const ab = Math.hypot(a[0] - b[0], a[1] - b[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(ab / 3, bc / 3, 14)
    const p: Point = [b[0] + (a[0] - b[0]) * r / ab, b[1] + (a[1] - b[1]) * r / ab]
    const q: Point = [b[0] + (c[0] - b[0]) * r / bc, b[1] + (c[1] - b[1]) * r / bc]
    for (let j = 0; j <= 6; j++) {
      const t = j / 6, h = 1 - t
      knots.push([h * h * p[0] + 2 * h * t * b[0] + t * t * q[0], h * h * p[1] + 2 * h * t * b[1] + t * t * q[1]])
    }
  }
  else knots.push(...controls.slice(1, -1))
  knots.push(controls[controls.length - 1])
  const samples: Point[] = [knots[0]]
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 1], b = knots[i]
    const [left, right, top, bottom] = boxBounds([a, b])
    const sloped = layout.hillTerrainPatches.some(([x0, x1, z0, z1]) =>
      left < x1 + 3 && right > x0 - 3 && top < z1 + 3 && bottom > z0 - 3)
    const d = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (sloped ? Math.min(1.2, maxStep) : maxStep))
    for (let j = 1; j <= d; j++) samples.push([T.MathUtils.lerp(a[0], b[0], j / d), T.MathUtils.lerp(a[1], b[1], j / d)])
  }
  const closed = Math.hypot(samples[0][0] - samples.at(-1)![0], samples[0][1] - samples.at(-1)![1]) < .02
  let s = 0
  return samples.map(([x, z], i): Section => {
    const a = samples[i - 1] ?? (closed ? samples[samples.length - 2] : undefined), b = samples[i + 1] ?? (closed ? samples[1] : undefined)
    if (i) s += Math.hypot(x - samples[i - 1][0], z - samples[i - 1][1])
    const incoming = a ? Math.atan2(z - a[1], x - a[0]) : Math.atan2(b![1] - z, b![0] - x)
    const outgoing = b ? Math.atan2(b[1] - z, b[0] - x) : incoming
    const nx = -Math.sin(incoming) - Math.sin(outgoing), nz = Math.cos(incoming) + Math.cos(outgoing)
    const normal = Math.hypot(nx, nz), miter = (normal * Math.max(.63, normal / 2)) || 1
    return { x, z, nx: nx / miter, nz: nz / miter, s }
  })
}
const mainRoad = sampledRoute(avenue.points, true)
const roadSide = (p: Section, side: number): Point => [p.x + p.nx * side, p.z + p.nz * side]
const roadAt = (a: Section, b: Section, s: number): Section => {
  const t = (s - a.s) / (b.s - a.s)
  return { x: T.MathUtils.lerp(a.x, b.x, t), z: T.MathUtils.lerp(a.z, b.z, t),
    nx: T.MathUtils.lerp(a.nx, b.nx, t), nz: T.MathUtils.lerp(a.nz, b.nz, t), s }
}
// The paver grid stays straight even by the bend at Beta (topview mosaic).
// Project every layer onto the long straight axis in metres, including clipped edges.
const [ax, az] = avenue.points[0], [bx, bz] = avenue.points.find(([x]) => x > 0)!
const axisLength = Math.hypot(bx - ax, bz - az), alongX = (bx - ax) / axisLength, alongZ = (bz - az) / axisLength
function avenueFrame(x: number, z: number): Point {
  return [(z - az) * alongX - (x - ax) * alongZ, (x - ax) * alongX + (z - az) * alongZ]
}
// In the mosaic the forecourt is redder than both stretches of the avenue.
// Ease into the fired-clay variation over the approaches, independent of illumination.
const gammaStart = avenueFrame(-160, 23)[1], gammaEnd = avenueFrame(-80, 23)[1]
function avenueTone(station: number) {
  const weight = T.MathUtils.smoothstep(Math.min(station - gammaStart, gammaEnd - station), 0, 24)
  return [1 + .10 * weight, 1 - .21 * weight, 1 - .05 * weight]
}
const pathLines = paths.flatMap(p => p.points.slice(1).map((b, i) => ({ a: p.points[i], b, r: p.width / 2 })))
const mainLines = mainRoad.slice(1).map((b, i) => ({ a: [mainRoad[i].x, mainRoad[i].z] as Point, b: [b.x, b.z] as Point }))
const footprints: readonly (Footprint & { holes?: readonly Ring[] })[] = [
  ...buildings, ...courts, ...shadedCourts, ...lakes.slice(1),
  { ...lakes[0], outline: lotusTerrain.outline, holes: lotusTerrain.islands }, thinkerCourt, layout.frogGarden.monkeyLawn,
]
const obstacles = footprints.flatMap(f => triangulate(boxOutline(f), f.holes).map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
const plantedCuts = [...layout.plantedVerges, layout.laundryLawnEdge].flatMap(ring => triangulate(ring).map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
const inPlantedVerge = (x: number, z: number) => layout.plantedVerges.some(ring => inRing(x, z, ring))
const avenueCuts = obstacles.concat(plantedCuts, triangulate(lotusTerrain.roadEdge, lotusTerrain.islands).map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
const frontSurfaces = [frontPlaza.outline, frontPlaza.apron, frontPlaza.frontage]
const frontCuts = frontSurfaces.flatMap(ring => triangulate(ring).map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
const pathCuts = obstacles.concat(frontCuts, plantedCuts)
const parkingPads = new Set<layout.PavedArea>(layout.parkingLayout.pads)
const plazaUV: Footprint = { at: frontPlaza.lettering.at, turn: frontPlaza.turn + Math.PI / 4, size: [0, 0] }

/** The buff courses of `layout.avenuePattern`: cross bands and joints, then the median course. */
function avenueCourses() {
  const { origin, period, band, joint: [jointAt, jointWidth], skew, reach, median } = layout.avenuePattern
  const axis = mainRoad.map(p => avenueFrame(p.x, p.z))
  const start = avenueFrame(...origin)[1], last = axis.at(-1)![1]
  const point = (s: number, side: number): Point => [ax + alongX * s - alongZ * side, az + alongZ * s + alongX * side]
  const at = (s: number, side: number) => point(s + skew * side, side)
  const courses: Ring[] = []
  for (let k = Math.floor(-start / period); start + k * period < last; k++) {
    for (const [from, width] of [[0, band], [jointAt, jointWidth]]) {
      const t = start + k * period + from
      if (t < 0 || t + width > last) continue
      // Follow the kerb at the bend without turning individual bands.
      const middle = t + width / 2, i = axis.findIndex(([, station]) => station >= middle)
      const [a, s] = axis[i - 1], [b, e] = axis[i]
      const offset = T.MathUtils.lerp(a, b, (middle - s) / (e - s))
      const left = offset - reach, right = offset + reach
      courses.push([at(t, left), at(t + width, left), at(t + width, right), at(t, right)])
    }
  }
  // One longitudinal course through the two surveyed views, replacing the
  // short duplicate parking mark at Gamma. Extend parallel to the axis.
  const [west, from] = avenueFrame(...median.gamma), [east, to] = avenueFrame(...median.avenue)
  const stops = [[-1, west], [from, west], [to, east], [last + 1, east]]
  const half = median.width / 2
  const stripe = stops.slice(1).map(([s, v], i): Ring => {
    const [prev, u] = stops[i]
    return [point(prev, u - half), point(s, v - half), point(s, v + half), point(prev, u + half)]
  })
  return { courses, stripe }
}

export function isPaved(x: number, z: number, margin = 0) {
  if (inPlantedVerge(x, z) || inRing(x, z, layout.laundryLawnEdge)) return false
  return inBox(x, z, thinkerCourt, margin) ||
    !inRing(x, z, lotusTerrain.roadEdge) && mainLines.some(({ a, b }) => lineDistanceSq(x, z, a, b) < (avenue.width / 2 + margin) ** 2) ||
    pathLines.some(({ a, b, r }) => lineDistanceSq(x, z, a, b) < (r + margin) ** 2) ||
    layout.pavedAreas.some(f => inRing(x, z, f.ring) && !f.holes?.some(hole => inRing(x, z, hole)))
}

function entrancePaths(doors: typeof layout.buildingDoors): CampusPath[] {
  return doors.flatMap(({ building, at, yaw }) => {
    if (building === 'alpha' || isPaved(...at, .42)) return []
    const dx = Math.sin(yaw), dz = Math.cos(yaw), out: Point = [at[0] + dx * 2.1, at[1] + dz * 2.1]
    let target: Point | undefined, cost = 38 ** 2
    for (const { a, b } of [...pathLines, ...mainLines]) {
      const u = b[0] - a[0], v = b[1] - a[1], denom = u * u + v * v
      if (!denom) continue
      const t = T.MathUtils.clamp(((out[0] - a[0]) * u + (out[1] - a[1]) * v) / denom, 0, 1)
      const x = a[0] + t * u, z = a[1] + t * v, px = x - out[0], pz = z - out[1], d = px * px + pz * pz
      if (d >= cost || px * dx + pz * dz < -1 || obstacles.some(({ triangle, bounds }) => {
        const end: Point = [x, z]
        if (!overlaps(boxBounds([out, end]), bounds)) return false
        return triangle.some((a, i) => {
          const b = triangle[(i + 1) % 3]
          return turn(out, end, a) * turn(out, end, b) < 0 && turn(a, b, out) * turn(a, b, end) < 0
        })
      })) continue
      cost = d; target = [x, z]
    }
    return target ? [{ width: 2.2, points: [at, out, target], paving: 'concrete' }] : []
  })
}

/** Shared CPU geometry for rendering and checking clearances without a WebGL context. */
export function campusPaving() {
  const entrances = entrancePaths(layout.buildingDoors)
  const buffers = new Map<string, PavingBatch>()
  function surface(polygon: Vertex[], kind: Paving, rise: number, cuts = obstacles, tile: Tile = kind) {
    const bounds = boxBounds(polygon)
    let pieces = [polygon]
    for (const cut of cuts) {
      if (!overlaps(cut.bounds, bounds)) continue
      const kept: Vertex[][] = []
      for (const piece of pieces) {
        if (overlaps(cut.bounds, boxBounds(piece))) subtract(piece, cut, kept)
        else kept.push(piece)
      }
      if (!kept.length) return
      pieces = kept
    }
    const col = Math.floor((bounds[0] + bounds[1]) / 224), row = Math.floor((bounds[2] + bounds[3]) / 224), key = `${kind}/${tile}/${col}/${row}`
    let bin = buffers.get(key)
    if (!bin) { bin = { vertices: [], uv: [], tone: [], kind, tile, position: [col * 112, row * 112] }; buffers.set(key, bin) }
    const [ox, oz] = bin.position, [sx, sz] = dogbone(tile) ? avenueScale : tileScale[kind], bond = interlock[tile]
    for (const piece of pieces) for (let i = 1; i < piece.length - 1; i++) {
      const a = piece[0], b = piece[i], c = piece[i + 1], cross = turn(a, b, c)
      if (Math.abs(cross) < .00001) continue
      for (const [x, z, u, v] of cross < 0 ? [a, b, c] : [a, c, b]) {
        bin.vertices.push(x - ox, groundHeight(x, z) + rise, z - oz)
        if (bond) bin.uv.push(x * bond[0] - z * bond[1], x * bond[1] + z * bond[0])
        else bin.uv.push(u / sx, v / sz)
        if (tile === 'avenue-brick') bin.tone.push(...avenueTone(v))
        else bin.tone.push(1, 1, 1)
      }
    }
  }
  // Along the avenue the pavers run with the axis (V = station); routes keep the world axes.
  function path(sections: Section[], half: number, kind: Paving, rise: number, along: boolean, cuts = along ? avenueCuts : pathCuts, finish?: layout.PavingFinish) {
    for (let i = 1; i < sections.length; i++) {
      const a = sections[i - 1], b = sections[i]
      const sloped = layout.hillTerrainPatches.some(([x0, x1, z0, z1]) =>
        a.x > x0 - half && a.x < x1 + half && a.z > z0 - half && a.z < z1 + half)
      const across = Math.ceil(half * 2 / (sloped ? 1.2 : 4.5))
      const sample = (p: Section, s: number): Vertex => {
        const x = p.x + p.nx * s, z = p.z + p.nz * s
        return along ? [x, z, ...avenueFrame(x, z)] : [x, z, x, z]
      }
      for (let j = 0; j < across; j++) {
        const l = (2 * j / across - 1) * half, r = (2 * (j + 1) / across - 1) * half
        surface([sample(a, l), sample(b, l), sample(b, r), sample(a, r)], kind, rise, cuts, along ? 'avenue-brick' : finish)
      }
    }
  }
  const routes = paths.concat(entrances).map(p => ({ ...p, sections: sampledRoute(p.points, false) }))
  const stripCuts = (sections: Section[], half: number): Cut[] => sections.slice(1).flatMap((b, i) => {
    const a = sections[i], l = (p: Section): Point => [p.x - p.nx * half, p.z - p.nz * half], r = (p: Section): Point => [p.x + p.nx * half, p.z + p.nz * half]
    return [[l(a), l(b), r(b)], [l(a), r(b), r(a)]].map((triangle): Cut => {
      const [p, q, s] = triangle as [Point, Point, Point]
      return { triangle: turn(p, q, s) > 0 ? [p, q, s] : [p, s, q], bounds: boxBounds(triangle) }
    })
  })
  const strips = routes.map(p => stripCuts(p.sections, p.width / 2))
  const routeBounds = routes.map(p => boxBounds(p.points.flatMap(([x, z]): Point[] => [[x - p.width, z - p.width], [x + p.width, z + p.width]])))
  const areaTriangles = new Map(layout.pavedAreas.map(area => [area, triangulate(area.ring, area.holes)]))
  const replacements = layout.pavedAreas.filter(area => area.replace).flatMap(area =>
    areaTriangles.get(area)!.map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
  const replacedPaths = pathCuts.concat(replacements)
  // A grey stall replaces the road and its markings up to the same straight row edge.
  const stalls = layout.parkingLayout.avenueRows.filter(({ pad }) => pad.bond !== 'avenue').flatMap(({ pad }) =>
    areaTriangles.get(pad)!.map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
  const replacedAvenue = avenueCuts.concat(replacements, stalls)
  const replacedEntry = obstacles.concat(replacements)
  const avenueStrip = stripCuts(mainRoad, avenue.width / 2)
  const apronCuts = replacedPaths.concat(stalls, avenueStrip)
  for (const area of layout.pavedAreas) {
    const entry = area.paving === 'plaza' || area.paving === 'driveway', avenue = area.bond === 'avenue'
    // Only the apron beyond the road and the stalls needs a surface.
    const rise = area.rise ?? (area.paving === 'plaza' ? .057 : area.ring === frontPlaza.frontage ? frontPlaza.frontageRise :
      parkingPads.has(area) && !avenue ? .05 : entry ? .039 : .029)
    const cuts = area.replace ? pathCuts : entry ? replacedEntry : avenue ? apronCuts : replacedPaths
    // A broad triangle with one corner on raised ground tilts as a plane and
    // buries routes laid on the flat; split it until it follows the ground.
    const flat: [Point, Point, Point][] = [], pending = [...areaTriangles.get(area)!]
    for (let tri = pending.pop(); tri; tri = pending.pop()) {
      const mids = tri.map((a, k): Point => { const b = tri[(k + 1) % 3]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] })
      const bent = mids.some(([x, z], k) => {
        const a = tri[k], b = tri[(k + 1) % 3]
        return Math.abs(groundHeight(x, z) - (groundHeight(...a) + groundHeight(...b)) / 2) > .004 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1
      })
      if (!bent) { flat.push(tri); continue }
      const [ab, bc, ca] = mids
      pending.push([tri[0], ab, ca], [ab, tri[1], bc], [ca, bc, tri[2]], [ab, bc, ca])
    }
    for (const tri of flat) {
      const polygon = tri.map(([x, z]): Vertex => {
        if (area.paving === 'plaza') return [x, z, ...local(x, z, plazaUV)]
        if (area.bond === 'avenue') return [x, z, ...avenueFrame(x, z)]
        if (area.bond === undefined) return [x, z, x, z]
        // A parking row: the pavers run along the row, i.e. along the avenue it lines.
        const [along, across] = local(x, z, { at: [0, 0], size: [0, 0], turn: area.bond })
        return [x, z, across, along]
      })
      surface(polygon, area.paving, rise, cuts, area.finish ?? (avenue ? 'avenue-brick' : area.bond !== undefined ? 'bay-brick' : undefined))
    }
  }
  // A route that ends on another paving kind stops at that surface's edge instead
  // of running on to its centreline, and where two routes of different paving
  // cross, the narrower yields: the surface it meets stays continuous.
  // Ends on a boundary (within a joint tolerance) already meet the surface at its edge.
  const joint = .75
  const insideArea = ([x, z]: Point, { ring, holes }: layout.PavedArea) => inRing(x, z, ring) && !holes?.some(hole => inRing(x, z, hole)) &&
    [ring, ...holes ?? []].every(edge => edge.every((a, k) => lineDistanceSq(x, z, a, edge[(k + 1) % edge.length]) > joint ** 2))
  const routeCuts = routes.map((p, i): Cut[] => {
    const ends = [p.points[0], p.points[p.points.length - 1]], hosts: Cut[] = []
    for (const area of layout.pavedAreas) {
      if (area.paving !== p.paving && ends.some(end => insideArea(end, area)))
        hosts.push(...areaTriangles.get(area)!.map(triangle => ({ triangle, bounds: boxBounds(triangle) })))
    }
    if (p.paving !== 'brick' && ends.some(([x, z]) => !inRing(x, z, lotusTerrain.roadEdge) && mainLines.some(({ a, b }) => lineDistanceSq(x, z, a, b) < (avenue.width / 2) ** 2)))
      hosts.push(...avenueStrip)
    for (const [j, q] of routes.entries()) {
      if (q.paving === p.paving || !overlaps(routeBounds[i], routeBounds[j])) continue
      const r = q.width / 2, qEnds = [q.points[0], q.points[q.points.length - 1]]
      // The wider route wins; between equals, the one that ends inside the other
      // yields unless both end at that node (a change of material along one way).
      if (q.width > p.width || q.width === p.width && ends.some(([x, z]) => q.points.slice(1).some((b, k) => lineDistanceSq(x, z, q.points[k], b) < r * r) &&
        !qEnds.some(e => Math.hypot(e[0] - x, e[1] - z) < joint)))
        hosts.push(...strips[j])
    }
    return hosts.length ? replacedPaths.concat(hosts) : replacedPaths
  })
  for (const [i, p] of routes.entries()) path(p.sections, p.width / 2, p.paving, .035 + i * .00002, false, routeCuts[i], p.finish)
  // Two routes of one kind laid a hand's breadth apart over another paving kind
  // would show a hairline of it between them; weld that seam with their paving.
  const seam = 1.2
  const corridors = routes.map(p => p.sections.slice(1).map((b, k) => {
    const a = p.sections[k], half = p.width / 2 + seam, length = Math.hypot(b.x - a.x, b.z - a.z)
    const quad: Point[] = [[a.x - a.nx * half, a.z - a.nz * half], [b.x - b.nx * half, b.z - b.nz * half], [b.x + b.nx * half, b.z + b.nz * half], [a.x + a.nx * half, a.z + a.nz * half]]
    if (turn(quad[0], quad[1], quad[2]) < 0) quad.reverse()
    return { quad, bounds: boxBounds(quad), mid: [(a.x + b.x) / 2, (a.z + b.z) / 2] as Point, ends: [[a.x, a.z], [b.x, b.z]] as [Point, Point],
      dir: [(b.x - a.x) / length, (b.z - a.z) / length] as Point }
  }))
  const foreign = layout.pavedAreas.flatMap(area => areaTriangles.get(area)!.map(triangle => ({ kind: area.paving, triangle, bounds: boxBounds(triangle) })))
  for (const [i, p] of routes.entries()) for (let j = i + 1; j < routes.length; j++) {
    if (routes[j].paving !== p.paving) continue
    const apart = Math.max(p.width, routes[j].width) / 2, edges = (p.width + routes[j].width) / 2
    for (const a of corridors[i]) for (const b of corridors[j]) {
      // Only strips laid side by side less than a metre apart; crossings and end-to-end joints have no seam.
      if (!overlaps(a.bounds, b.bounds) || !(Math.abs(a.dir[0] * b.dir[1] - a.dir[1] * b.dir[0]) <= .34)) continue
      const centres = Math.sqrt(lineDistanceSq(...a.mid, ...b.ends))
      if (centres < apart || centres - edges >= 1) continue
      const weld = clipConvex(a.quad, b.quad)
      if (weld.length < 3) continue
      const bounds = boxBounds(weld)
      for (const under of foreign) {
        if (under.kind === p.paving || !overlaps(under.bounds, bounds)) continue
        const piece = clipConvex(weld, under.triangle)
        if (piece.length >= 3) surface(piece.map(([x, z]): Vertex => [x, z, x, z]), p.paving, .035 + j * .00002, routeCuts[i].concat(routeCuts[j]), p.finish)
      }
    }
  }
  // The grey-beige median meets the buff bands without overlapping them.
  const { courses, stripe } = avenueCourses()
  const layCourses = (rings: Ring[], cuts: Cut[], tile: Tile) => {
    const laid: Cut[] = []
    for (const ring of rings) {
      const bounds = boxBounds(ring)
      for (const strip of avenueStrip) {
        if (!overlaps(bounds, strip.bounds)) continue
        const polygon = clipConvex([...ring], strip.triangle)
        if (polygon.length >= 3) surface(polygon.map(([x, z]): Vertex => [x, z, ...avenueFrame(x, z)]), 'brick', .047, cuts, tile)
      }
      for (const triangle of triangulate(ring)) laid.push({ triangle, bounds: boxBounds(triangle) })
    }
    return cuts.concat(laid)
  }
  const crossCuts = layCourses(courses, replacedAvenue, 'buff-brick')
  const roadCuts = layCourses(stripe, crossCuts, 'bay-brick')
  path(mainRoad, avenue.width / 2, 'brick', .047, true, roadCuts)
  return { entrances, batches: buffers.values() }
}

function streetLabel(scene: T.Scene, text: string, x: number, y: number, z: number, width: number, height: number, yaw: number, bg: string) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 128
  const c = canvas.getContext('2d')!; c.fillStyle = bg; c.fillRect(0, 0, 512, 128)
  c.strokeStyle = '#dce7ec'; c.lineWidth = 4; c.strokeRect(8, 8, 496, 112)
  c.font = 'bold 54px system-ui'; c.textAlign = 'center'; c.fillStyle = '#fff9e8'; c.fillText(text, 256, 83, 472)
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), nightSign(new T.MeshLambertMaterial({ map })))
  mesh.position.set(x, y, z); mesh.rotation.y = yaw; scene.add(mesh)
}
function blocked(x: number, z: number, margin = 0) {
  return inBox(x, z, thinkerCourt, margin) ||
    buildings.some(f => layout.inFootprint(x, z, f, margin)) || lakes.some(f => layout.inLake(x, z, f, margin)) ||
    courts.some(f => layout.inFootprint(x, z, f, margin)) || shadedCourts.some(f => inBox(x, z, f, margin))
}

function bench(b: Furniture, [x, z]: Point, yaw: number) {
  const y = groundHeight(x, z), f = { at: [x, z] as Point, size: [0, 0] as Point, turn: yaw }
  for (const u of [-.73, .73]) {
    const [px, pz] = world(u, 0, f); b.box(px, y + .246, pz, .1, .492, .48, paint.dark, yaw)
    const [tx, tz] = world(u, -.25, f); b.box(tx, y + .71, tz, .068, .521, .078, paint.dark, yaw)
  }
  for (let i = 0; i < 4; i++) {
    const [u, v] = world(0, -.178 + i * .119, f); b.box(u, y + .505, v, 1.91, .083, .103, 0x8f6142, yaw)
  }
  const [u, v] = world(0, -.26, f)
  for (const h of [.745, .867]) b.box(u, y + h, v, 1.9, .102, .062, 0x9c6e48, yaw)
}
function lamp(b: Furniture, [x, z]: Point, yaw: number, twin: boolean) {
  const y = groundHeight(x, z), f = { at: [x, z] as Point, size: [0, 0] as Point, turn: yaw }
  b.pole(x, y + .145, z, .162, .29, .162, paint.gray)
  b.pole(x, y + 2.79, z, .071, 5.47, .071, paint.pole)
  for (const side of (twin ? [-1, 1] : [1])) {
    for (let i = 0; i < 5; i++) {
      const t = i / 5, angle = t * Math.PI / 2, [u, v] = world(side * (1 - Math.cos(angle)) * 1.08, 0, f)
      b.box(u, y + 5.29 + Math.sin(angle) * .68, v, .22, .083, .075, paint.pole, yaw, side * (1.16 - angle))
    }
    const [u, v] = world(side * 1.07, 0, f)
    b.ball(u, y + 5.899, v, .369, .073, .133, paint.dark, yaw)
  }
}
function trash(b: Furniture, [x, z]: Point, yaw: number) {
  const y = groundHeight(x, z), f = { at: [x, z] as Point, size: [0, 0] as Point, turn: yaw }
  for (const side of [-1, 1]) {
    const [u, v] = world(side * .275, 0, f)
    b.box(u, y + .31, v, .49, .62, .43, side === 1 ? 0x6b7b50 : 0x754338, yaw)
    b.box(u, y + .72, v, .54, .13, .48, paint.dark, yaw)
    const [a, c] = world(side * .275, .219, f); b.box(a, y + .41, c, .191, .112, .015, paint.white, yaw)
  }
}
function placeLamp(prop: Prop, lamps: LampFixture[], x: number, z: number, yaw: number, twin: boolean) {
  const at = { x, y: groundHeight(x, z), z, yaw }
  prop(twin ? 'street-lamp-twin' : 'street-lamp', at, fallback => lamp(fallback, [x, z], yaw, twin))
  lamps.push({ ...at, twin })
}

function pavingCurb(b: Furniture, p: Point, q: Point, height = .12, width = .19) {
  const x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2
  b.box(x, groundHeight(x, z) + height / 2 + .031, z, Math.hypot(q[0] - p[0], q[1] - p[1]) + .015,
    height, width, paint.curb, -Math.atan2(q[1] - p[1], q[0] - p[0]))
}

function avenueDetails(scene: T.Scene, b: Furniture, tree: Tree, prop: Prop, lamps: LampFixture[]) {
  const lawn = (x: number, z: number) => !inRing(x, z, lotusTerrain.roadEdge) && !blocked(x, z, .65) &&
    !pathLines.some(({ a, b, r }) => lineDistanceSq(x, z, a, b) < (r + .36) ** 2)
  const onPavedEdge = (x: number, z: number) => lawn(x, z) && isPaved(x, z, -.35)
  let nextTree = 8, station = 0
  for (let i = 1; i < mainRoad.length; i++) {
    const a = mainRoad[i - 1], c = mainRoad[i], dx = c.x - a.x, dz = c.z - a.z, yaw = -Math.atan2(dz, dx)
    const sample = (s: number) => roadAt(a, c, s)
    for (const side of [-1, 1]) {
      const edge = side * (avenue.width / 2 - .1)
      const count = Math.ceil((c.s - a.s) / 2.7)
      for (let j = 0; j < count; j++) {
        const s = a.s + (c.s - a.s) * j / count, t = a.s + (c.s - a.s) * (j + 1) / count
        const middle = sample((s + t) / 2)
        const p = roadSide(sample(s), edge), q = roadSide(sample(t), edge), m = roadSide(middle, edge)
        const verge = roadSide(middle, edge + side * .44)
        if (lawn(...m) && !isPaved(...verge) && !inPlantedVerge(...p) && !inPlantedVerge(...q) && !blocked(...p, .18) && !blocked(...q, .18)) pavingCurb(b, p, q)
      }
    }
    for (; nextTree <= c.s; nextTree += 11.7, station++) {
      const p = sample(nextTree)
      for (const side of [-1, 1]) {
        const loc = roadSide(p, side * 12.25), [x, z] = loc, y = groundHeight(x, z)
        if (!lawn(x, z) || inPlantedVerge(x, z) || frontSurfaces.some(ring => inRing(x, z, ring)) || inBox(x, z, parkingGate, 4)) continue
        b.box(x, y + .056, z, 2.38, .036, 2.04, paint.grass, yaw)
        const bed = { at: loc, size: [0, 0] as Point, turn: yaw }
        for (const s of [-1, 1]) {
          const [u, v] = world(0, s * 1.05, bed); b.box(u, y + .083, v, 2.59, .092, .139, paint.curb, yaw)
          const [r, t] = world(s * 1.23, 0, bed); b.box(r, y + .083, t, .139, .092, 2.18, paint.curb, yaw)
        }
        tree(x, z, 5.9 + (station * 17 % 29) / 11, 'canopy', station + (side > 0 ? 7 : 0), 'avenue')
        if (station % 3 === (side > 0 ? 2 : 0)) {
          const [u, v] = world(3.03, side * 1.26, bed)
          if (onPavedEdge(u, v)) placeLamp(prop, lamps, u, v, yaw + side * Math.PI / 2, station % 2 === 0)
        }
        if (station % 5 === (side > 0 ? 2 : 0)) {
          const seat = roadSide(sample(Math.min(c.s, nextTree + 1.75)), side * 14.25)
          if (onPavedEdge(...seat)) {
            const turn = yaw + (side > 0 ? Math.PI : 0)
            prop('stone-bench', { x: seat[0], y: groundHeight(...seat), z: seat[1], yaw: turn }, fallback => bench(fallback, seat, turn))
          }
          const bin: Point = [seat[0] + Math.cos(yaw) * 2.2, seat[1] - Math.sin(yaw) * 2.2]
          if (onPavedEdge(...bin)) trash(b, bin, yaw)
        }
      }
    }
  }
  // Set the curb on the apron edge where the surveyed parking frontage extends
  // past the nominal carriageway, with openings at the paths into the avenue.
  const frontage: Ring = [[-3, 37.03], [29.8, 40.1], [43, 40.3], [106.97, 37.63]]
  for (let i = 1; i < frontage.length; i++) {
    const [ax, az] = frontage[i - 1], [bx, bz] = frontage[i]
    const count = Math.ceil(Math.hypot(bx - ax, bz - az) / 2.4)
    const at = (t: number): Point => [T.MathUtils.lerp(ax, bx, t), T.MathUtils.lerp(az, bz, t)]
    for (let j = 0; j < count; j++) {
      const [x, z] = at((j + .5) / count)
      if (lawn(x, z) && !isPaved(x, z + .42)) pavingCurb(b, at(j / count), at((j + 1) / count))
    }
  }
  for (const [i, planter] of thinkerPlanters.entries()) {
    const { at: [x, z], size: [w, d], turn } = planter, y = groundHeight(x, z)
    b.box(x, y + .13, z, w, .26, d, paint.curb, turn)
    b.box(x, y + .263, z, w - .19, .024, d - .19, 0x69774a, turn)
    tree(x, z, 5.3 + i * .37, 'canopy', 101 + i, 'planter')
    for (const u of [-.76, .76]) {
      const [a, c] = world(u, .47, planter)
      tree(a, c, .67, 'shrub', 128 + i, 'planter')
    }
  }
  for (const [uv, label, yaw] of [[[438, 269], 'GAMMA  /  CĂNG TIN 2', -1.55], [[505, 576], 'ĐƯỜNG 30M  /  BETA', .15], [[514, 681], 'KÝ TÚC XÁ A – D', -.1], [[568, 853], 'ALPHA  /  HỒ SEN', -.16]] as const) {
    const [x, z] = fromTopview(uv), y = groundHeight(x, z)
    if (blocked(x, z, 1)) continue
    b.pole(x, y + 1.21, z, .053, 2.42, .053, paint.pole)
    streetLabel(scene, label, x + Math.sin(yaw) * .055, y + 2.31, z + Math.cos(yaw) * .055, 2.04, .48, yaw, '#236491')
  }
}

function plazaLetters(scene: T.Scene, b: Furniture, models: ModelScope) {
  // Freestanding orange letters, with the counters in P and R cut through the full depth.
  const outlines: Record<string, Ring> = {
    F: [[0, 0], [.24, 0], [.24, .39], [.66, .39], [.66, .62], [.24, .62], [.24, .77], [.82, .77], [.82, 1], [0, 1]],
    P: [[0, 0], [.235, 0], [.235, .35], [.67, .35], [.85, .53], [.85, .82], [.67, 1], [0, 1]],
    T: [[.33, 0], [.57, 0], [.57, .77], [.9, .77], [.9, 1], [0, 1], [0, .77], [.33, .77]],
    U: [[0, .16], [.16, 0], [.7, 0], [.86, .16], [.86, 1], [.62, 1], [.62, .28], [.57, .23], [.29, .23], [.24, .28], [.24, 1], [0, 1]],
    N: [[0, 0], [.24, 0], [.24, .59], [.68, 0], [.89, 0], [.89, 1], [.65, 1], [.65, .41], [.22, 1], [0, 1]],
    I: [[.07, 0], [.75, 0], [.75, .22], [.53, .22], [.53, .78], [.75, .78], [.75, 1], [.07, 1], [.07, .78], [.29, .78], [.29, .22], [.07, .22]],
    V: [[.33, 0], [.56, 0], [.91, 1], [.65, 1], [.45, .33], [.25, 1], [0, 1]],
    E: [[0, 0], [.83, 0], [.83, .23], [.24, .23], [.24, .41], [.66, .41], [.66, .63], [.24, .63], [.24, .77], [.83, .77], [.83, 1], [0, 1]],
    R: [[0, 0], [.236, 0], [.236, .37], [.42, .37], [.66, 0], [.94, 0], [.65, .43], [.83, .55], [.83, .83], [.67, 1], [0, 1]],
    S: [[0, .14], [.15, 0], [.69, 0], [.86, .17], [.86, .46], [.71, .61], [.29, .61], [.24, .66], [.24, .735], [.28, .776], [.60, .776], [.65, .73], [.858, .79], [.705, 1], [.15, 1], [0, .84], [0, .56], [.15, .4], [.58, .4], [.62, .355], [.62, .27], [.58, .23], [.27, .23], [.21, .27]],
    Y: [[.333, 0], [.573, 0], [.573, .415], [.94, 1], [.66, 1], [.453, .646], [.244, 1], [-.035, 1], [.333, .415]],
  }
  const text = 'FPT UNIVERSITY', shapes: T.Shape[] = []
  for (let i = 0; i < text.length; i++) {
    const letter = text[i], outline = outlines[letter]
    if (!outline) continue
    const offset = 1.11 * (i - (text.length - 1) / 2) - .45
    const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x + offset, y)))
    if (letter === 'P' || letter === 'R') shape.holes.push(new T.Path([
      new T.Vector2(offset + .235, .58), new T.Vector2(offset + .58, .58), new T.Vector2(offset + .62, .62),
      new T.Vector2(offset + .62, .73), new T.Vector2(offset + .58, .77), new T.Vector2(offset + .235, .77),
    ]))
    shapes.push(shape)
  }
  const letters = new T.ExtrudeGeometry(shapes, { depth: .33, bevelEnabled: true, bevelSize: .021, bevelThickness: .021, bevelSegments: 1, curveSegments: 1 })
  letters.scale(2.4, 1.72, 1); letters.translate(0, 0, -.165)
  const { at: [x, z], size: [w, d], turn } = frontPlaza.lettering
  b.box(x, .09, z, w + .35, .18, d, 0xc2bba3, turn)
  b.box(x, .177, z, w + .04, .024, d - .27, 0x7d9052, turn)
  b.box(x, .203, z, w - .27, .07, .68, 0xe2dcc6, turn)
  const mesh = new T.Mesh(letters, nightSign(new T.MeshLambertMaterial({ color: 0xe88b2c })))
  const anchor = new T.Group()
  anchor.name = 'alpha-letters'
  anchor.position.set(x, .238, z); anchor.rotation.y = turn
  anchor.add(mesh); scene.add(anchor)
  models.use(['alpha-letters'], ([model]) => {
    const sign = model.clone(true), materials = new Map<T.MeshStandardMaterial, T.MeshStandardMaterial>()
    sign.traverse(node => {
      if (!(node instanceof T.Mesh) || !(node.material instanceof T.MeshStandardMaterial)) return
      let material = materials.get(node.material)
      if (!material) materials.set(node.material, material = nightSign(node.material.clone()))
      node.material = material
    })
    mesh.visible = false; anchor.add(sign)
    return () => { sign.removeFromParent(); for (const material of materials.values()) material.dispose() }
  })
}

function plazaScenery(scene: T.Scene, b: Furniture, models: ModelScope, tree: Tree, prop: Prop, lamps: LampFixture[]) {
  const plan = frontPlaza, [alpha] = buildings
  plazaLetters(scene, b, models)
  for (const [i, [x, z]] of plan.palms.entries()) tree(x, z, [7.25, 8.8, 9.15, 9.0, 7.9, 6.75][i], 'palm', 19 + i, 'planter')
  for (const [i, uv] of ([[407, 960], [418, 967], [431, 975], [443, 984], [435, 1008], [450, 1020], [467, 1033],
    [489, 1047], [506, 1059], [527, 1073], [542, 1083], [553, 1090], [558, 1061], [568, 1068], [579, 1074], [590, 1081], [604, 1090]] as const).entries()) {
    const [x, z] = fromTopview(uv)
    if (!blocked(x, z, .6)) tree(x, z, 5.1 + (i * 11 % 13) * .35, 'canopy', 250 + i)
  }
  for (const [i, uv] of ([[466, 933], [472, 927], [491, 926], [500, 928], [514, 932], [524, 939], [566, 950], [575, 955], [588, 970], [590, 983], [583, 997], [574, 1009], [566, 1021], [447, 961]] as const).entries()) {
    const [x, z] = fromTopview(uv)
    if (!blocked(x, z, .6)) tree(x, z, 5.9 + (i * 7 % 9) * .37, 'canopy', 210 + i)
  }
  for (const [u, v] of plan.planters) {
    const [x, z] = world(u, v, alpha)
    const y = groundHeight(x, z) + plan.frontageRise
    prop('penrose-planter', { x, y, z, yaw: alpha.turn }, fallback => {
      fallback.box(x, y + .18, z, 1.22, .36, .72, 0xe6932e, alpha.turn)
      fallback.ball(x, y + .727, z, .62, .33, .37, 0x708448)
    })
  }
  for (const [i, [x, z]] of plan.lamps.entries()) {
    // Aim the heads over the pavement rather than along the narrow lettering bed.
    const yaw = plan.turn + (i >= 1 && i <= 3 ? -Math.PI / 2 : i === 4 || i === 5 ? Math.PI : 0)
    placeLamp(prop, lamps, x, z, yaw, false)
  }
  for (const uv of [[465, 938], [577, 995]] as const) {
    const seat = fromTopview(uv), [x, z] = seat
    prop('stone-bench', { x, y: .041, z, yaw: plan.turn + Math.PI / 2 }, fallback => bench(fallback, seat, plan.turn + Math.PI / 2))
  }
  for (const [i, uv] of ([[467, 941], [578, 993]] as const).entries()) {
    const at = fromTopview(uv), [x, z] = at, yaw = plan.turn + i * Math.PI
    prop('plaza-waste-bin', { x, y: .041, z, yaw }, fallback => trash(fallback, at, yaw))
  }
  for (const [i, a] of plan.outline.entries()) {
    const c = plan.outline[(i + 1) % plan.outline.length]
    b.box((a[0] + c[0]) / 2, .075, (a[1] + c[1]) / 2, Math.hypot(c[0] - a[0], c[1] - a[1]), .09, .18,
      0xbbb4a0, -Math.atan2(c[1] - a[1], c[0] - a[0]))
  }
  for (const f of plan.gatePosts) {
    const [x, z] = f.at
    prop('plaza-gate-post', { x, y: .045, z, yaw: f.turn }, fallback => fallback.box(x, .875, z, .76, 1.66, .74, 0x85837a, f.turn))
  }
  for (const f of plan.collapsible) {
    const [x, z] = f.at
    prop('plaza-folded-gate', { x, y: .045, z, yaw: f.turn }, fallback => fallback.box(x, .61, z, 1.13, 1.13, .65, 0x777b76, f.turn))
  }
  const { security: booth, shelter, marker, pole } = plan
  for (const [name, f, h, color] of [
    ['plaza-security-booth', booth, 2.57, 0xc9cdc3], ['plaza-gate-shelter', shelter, 2.8, 0x4c8b72],
    ['plaza-marker', marker, .2, 0x778c46], ['plaza-flagpole', pole, 7.1, 0xc5c6bd],
  ] as const) {
    const [x, z] = f.at
    prop(name, { x, y: .055, z, yaw: f.turn }, fallback => {
      if (name === 'plaza-gate-shelter') {
        fallback.box(x, h, z, f.size[0], .14, f.size[1], color, f.turn)
        for (const u of [-5.56, 5.56]) for (const v of [-1.62, 1.62]) {
          const [a, c] = world(u, v, f)
          fallback.box(a, h / 2, c, .12, h, .12, 0xb3b7ad, f.turn)
        }
      } else if (name === 'plaza-flagpole') fallback.pole(x, h / 2, z, .063, h, .063, color)
      else fallback.box(x, .055 + h / 2, z, f.size[0], h, f.size[1], color, f.turn)
    })
  }
  // Painted rumble strips are on N16, not a pedestrian grid over the roadway.
  for (const uv of [[453, 1007], [476, 1022], [502, 1038], [527, 1055], [549, 1069]] as const) {
    const frame: Footprint = { at: fromTopview(uv), turn: plan.turn, size: [0, 0] }
    for (let i = -2; i <= 2; i++) {
      const [x, z] = world(i * .48, 0, frame)
      b.box(x, .073, z, .162, .009, 7.5, 0xcab97d, frame.turn)
    }
  }
}

function ticketGateMarkings(b: Furniture) {
  for (let i = 0; i < 9; i++) {
    const [u, v] = world(-10 + i * 2.36, 5.5, parkingGate)
    b.box(u, groundHeight(u, v) + .057, v, 1.55, .01, .13, paint.white, parkingGate.turn)
  }
}

export function buildPaths(scene: T.Scene, furniture: Furniture, tree: Tree, prop: Prop, models: ModelScope, addPaving: (batch: PavingBatch) => void) {
  const { entrances, batches } = campusPaving(), material = pavingMaterial()
  const cells = new Map<string, { parts: PavingBatch[]; position: Point; count: number }>()
  for (const part of batches) {
    addPaving(part)
    const id = part.position.join('/')
    let cell = cells.get(id)
    if (!cell) cells.set(id, cell = { parts: [], position: part.position, count: 0 })
    cell.parts.push(part); cell.count += part.vertices.length / 3
  }
  for (const { parts, position, count } of cells.values()) {
    const vertices = new Float32Array(count * 3), uv = new Float32Array(count * 2), tone = new Float32Array(count * 3), layers = new Uint8Array(count)
    let offset = 0
    for (const part of parts) {
      vertices.set(part.vertices, offset * 3); uv.set(part.uv, offset * 2); tone.set(part.tone, offset * 3)
      const end = offset + part.vertices.length / 3
      layers.fill(pavingLayer[part.tile], offset, end)
      offset = end
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.BufferAttribute(vertices, 3))
    geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
    geometry.setAttribute('color', new T.BufferAttribute(tone, 3))
    geometry.setAttribute('tileLayer', new T.BufferAttribute(layers, 1))
    geometry.computeVertexNormals()
    const drawable = new T.Mesh(geometry, material); drawable.name = 'Campus paving'; drawable.receiveShadow = true
    drawable.position.set(position[0], 0, position[1]); drawable.updateMatrix(); drawable.matrixAutoUpdate = false; scene.add(drawable)
  }
  const lamps: LampFixture[] = []
  plazaScenery(scene, furniture, models, tree, prop, lamps)
  ticketGateMarkings(furniture)
  for (let i = 1; i < layout.laundryLawnEdge.length; i++)
    pavingCurb(furniture, layout.laundryLawnEdge[i - 1], layout.laundryLawnEdge[i], .065, .12)
  avenueDetails(scene, furniture, tree, prop, lamps)
  parkingScenery(scene, furniture, streetLabel, (x, z, yaw) => placeLamp(prop, lamps, x, z, yaw, false))
  return { entrances, lamps }
}
