import * as T from 'three'
import { campusBoundary, fromTopview, inRing, lakes, lineDistanceSq, type Point, type Ring } from './campus-layout'
import { pbrMaterial } from './materials'
import { isPaved } from './paths'
import { bakeColored, sceneryCellKey, sceneryMaterial, type ColoredPart } from './scenery-batches'

// The 28D photograph fixes the first part of these lines. Beyond its crop the
// scenery tapers into low fields and roof groups in the four horizontal faces.
const lakeTraces: readonly Ring[] = [
  [[755, 120], [776, 95], [823, 80], [869, 59], [921, 23], [984, -5], [1014, 6], [1034, 46], [1023, 101],
    [982, 142], [953, 154], [922, 161], [898, 157], [878, 174], [841, 176], [826, 198], [808, 216], [790, 213], [776, 191], [762, 166]],
  [[806, 533], [818, 514], [850, 509], [879, 493], [905, 482], [924, 487], [932, 513], [930, 542],
    [921, 569], [897, 590], [872, 603], [841, 627], [825, 622], [818, 600], [810, 570]],
  [[945, 248], [972, 228], [1012, 187], [1044, 189], [1083, 208], [1105, 247], [1107, 309],
    [1081, 337], [1046, 367], [1009, 398], [985, 411], [957, 401], [944, 366], [933, 340], [930, 309]],
  [[16, 294], [52, 300], [77, 323], [104, 327], [123, 354], [116, 379], [91, 404], [75, 422], [38, 426], [1, 413], [-34, 380], [-42, 337]],
]
const backgroundLakes = lakeTraces.map(ring => ring.map(fromTopview))

const roadTraces: readonly { width: number; color: number; uv: Ring }[] = [
  { width: 13, color: 0xc2b29a, uv: [[381, 49], [368, 23], [348, -13], [310, -84], [248, -166], [182, -286]] },
  { width: 7.8, color: 0xc3af88, uv: [[788, 85], [760, 109], [765, 153], [783, 198], [823, 251], [836, 319], [826, 405], [844, 454], [885, 466], [936, 460], [1000, 436], [1100, 378]] },
  { width: 10.4, color: 0xbb8861, uv: [[977, 498], [943, 560], [918, 622], [902, 686], [895, 743], [876, 803], [842, 884], [799, 965], [753, 1042], [708, 1151], [634, 1285]] },
  { width: 8.2, color: 0xaca99d, uv: [[-164, 466], [-210, 441], [-265, 403], [-327, 367], [-393, 344], [-465, 311], [-582, 287]] },
  { width: 8, color: 0xbeb18e, uv: [[28, 214], [51, 200], [97, 200], [127, 224], [142, 201], [160, 155], [186, 111], [220, 78], [270, 27], [314, -23]] },
  { width: 6.2, color: 0xcdb28d, uv: [[533, -32], [562, -33], [629, -22], [702, 3], [760, 32], [788, 85], [842, 57], [912, 24], [976, -7], [1080, -67]] },
  { width: 13.5, color: 0xa8a69b, uv: [[757, 1203], [887, 1284], [1034, 1355], [1281, 1519], [1510, 1660]] },
]
const roads = roadTraces.map(({ uv, width, color }) => ({ width, color, points: uv.map(fromTopview) }))

const groundPatches: readonly { color: number; uv: Ring }[] = [
  { color: 0xbb8755, uv: [[389, 15], [456, -9], [507, -22], [552, 20], [577, 58], [599, 119], [609, 191],
    [577, 187], [551, 143], [510, 108], [468, 81], [433, 64], [400, 42]] },
  { color: 0xc29d67, uv: [[460, 20], [498, 8], [539, 19], [559, 47], [553, 86], [529, 86], [497, 68], [457, 37]] },
  { color: 0xb48d60, uv: [[862, 864], [911, 769], [950, 703], [1010, 670], [1069, 601], [1095, 688],
    [1070, 775], [1018, 858], [976, 910], [919, 932]] },
  { color: 0x909959, uv: [[769, 211], [790, 211], [826, 237], [849, 228], [886, 202], [937, 186], [975, 177],
    [935, 231], [901, 267], [896, 310], [903, 346], [874, 405], [859, 452], [825, 414], [809, 382]] },
  { color: 0x9da568, uv: [[784, 522], [816, 544], [837, 636], [875, 604], [921, 585], [927, 630], [895, 694], [875, 715], [853, 653], [825, 623]] },
  { color: 0x799157, uv: [[-155, 733], [-35, 742], [93, 826], [193, 878], [291, 942], [389, 1012], [412, 1049], [293, 1035], [131, 979], [18, 910], [-134, 854]] },
]

const belts = [
  [[-220, 435], [-98, 431], [8, 437], [73, 421], [127, 382], [146, 367]],
  [[-16, 264], [54, 261], [107, 255], [151, 213], [188, 146], [216, 88], [281, 41], [351, 13]],
  [[-200, 653], [-132, 675], [-61, 716], [1, 757], [71, 802], [154, 854], [215, 886], [275, 923], [396, 1008]],
  [[98, 590], [92, 642], [80, 682], [84, 725], [123, 753], [174, 752], [219, 736], [234, 697], [225, 652], [209, 597], [194, 560], [173, 534]],
  [[545, 128], [578, 153], [603, 184], [621, 211]],
  [[569, 97], [596, 128], [614, 168], [631, 198], [650, 216]],
  [[626, -15], [645, 25], [648, 72], [668, 110], [682, 157], [679, 190], [674, 223]],
  [[719, 103], [757, 170], [785, 224], [801, 273], [814, 322], [829, 355]],
  [[798, 209], [848, 191], [883, 178], [928, 148], [983, 146], [1072, 132]],
  [[792, 429], [821, 454], [857, 463], [902, 445], [956, 425], [1011, 388]],
  [[802, 534], [799, 579], [821, 626], [861, 640], [890, 609], [924, 580], [956, 525], [995, 476]],
  [[917, 699], [891, 773], [856, 849], [813, 943], [760, 1030], [713, 1128], [660, 1198]],
  [[-209, 180], [-97, 159], [27, 146], [104, 113], [194, 21], [300, -66]],
  [[294, -161], [409, -151], [490, -107], [601, -104], [698, -58], [762, -49]],
  [[1077, 104], [1137, 164], [1164, 254], [1146, 344], [1092, 402], [1021, 447]],
  [[1094, 543], [1075, 663], [1111, 749], [1044, 883], [999, 935], [957, 1061]],
  [[674, 1294], [546, 1309], [428, 1248], [274, 1227], [164, 1132], [53, 1108], [-93, 1025]],
] as readonly Ring[]

function roadStrip(points: Ring, width: number): Ring {
  const normals = points.slice(1).map(([x, z], i) => {
    const dx = x - points[i][0], dz = z - points[i][1], length = Math.hypot(dx, dz)
    return new T.Vector2(-dz / length, dx / length)
  })
  const edge = (side: number) => points.map(([x, z], i): Point => {
    const a = normals[Math.max(0, i - 1)], b = normals[Math.min(i, normals.length - 1)]
    const miter = a.clone().add(b).normalize()
    miter.multiplyScalar(side * width / (2 * Math.max(.6, miter.dot(b))))
    return [x + miter.x, z + miter.y]
  })
  return [...edge(1), ...edge(-1).reverse()]
}

function surface(ring: Ring, y: number) {
  const points = ring.map(([x, z]) => new T.Vector2(x, -z))
  return new T.ShapeGeometry(new T.Shape(points)).rotateX(-Math.PI / 2).translate(0, y, 0)
}

export function buildCampusPeriphery(scene: T.Scene) {
  const root = new T.Group(); root.name = 'Campus surroundings'; scene.add(root)
  const materials = {
    field: pbrMaterial('grass', { vertexColors: true }),
    stone: pbrMaterial('paving', { vertexColors: true }),
    water: pbrMaterial('paving', { vertexColors: true, roughness: .63 }),
  }
  const box = new T.BoxGeometry(), crown = new T.IcosahedronGeometry(1, 0), trunk = new T.CylinderGeometry(.58, 1, 1, 5)
  const temporary: T.BufferGeometry[] = [], palette = [0x406b46, 0x4b7347, 0x5a8049, 0x66894b, 0x567645]
  const batches = new Map<string, { material: T.Material; parts: ColoredPart[] }>()
  const transform = new T.Object3D()
  let seed = 317191
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  function add(part: ColoredPart, x: number, z: number, material: T.Material) {
    const id = `${material.uuid}/${sceneryCellKey(x / 3, z / 3)}`
    let cell = batches.get(id)
    if (!cell) batches.set(id, cell = { material, parts: [] })
    cell.parts.push(part)
  }
  function piece(geometry: T.BufferGeometry, x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0) {
    transform.position.set(x, y, z); transform.scale.set(w, h, d); transform.rotation.y = yaw; transform.updateMatrix()
    add({ geometry, color, matrix: transform.matrix.clone() }, x, z, sceneryMaterial)
  }
  function tile(ring: Ring, y: number, color: number, material: T.Material) {
    const geometry = surface(ring, y); temporary.push(geometry)
    const center = ring.reduce(([u, v], [x, z]) => [u + x / ring.length, v + z / ring.length], [0, 0])
    add({ geometry, color, matrix: new T.Matrix4() }, center[0], center[1], material)
  }
  const pale = new T.Color(0xa5b385), dark = new T.Color(0x6e8d63), tone = new T.Color()
  const skirtBounds = [[-2040, -900, -2040, 2040], [900, 2040, -2040, 2040], [-900, 900, -2040, -675], [-900, 900, 675, 2040]]
  for (const [left, right, top, bottom] of skirtBounds) {
    const width = right - left, depth = bottom - top
    const ground = new T.PlaneGeometry(width, depth, Math.ceil(width / 44), Math.ceil(depth / 44))
      .rotateX(-Math.PI / 2).translate((left + right) / 2, -.065, (top + bottom) / 2)
    const pos = ground.attributes.position, vertexColors = new Float32Array(pos.count * 3)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i)
      const hills = Math.sin(x * .004 + z * .003) * Math.cos(z * .0062 - x * .0019)
      const skirt = T.MathUtils.smoothstep(Math.max(Math.abs(x) / 900, Math.abs(z) / 675), 1.0, 1.6)
      pos.setY(i, -.065 + skirt * (5 * hills + 3 * Math.sin(z * .0018 + x * .0028)))
      tone.copy(pale).lerp(dark, .5 + .23 * hills + .23 * Math.sin(x * .032 - z * .015)).toArray(vertexColors, i * 3)
    }
    ground.computeVertexNormals(); ground.setAttribute('color', new T.BufferAttribute(vertexColors, 3))
    root.add(new T.Mesh(ground, materials.field))
  }
  for (const { uv, color } of groundPatches) tile(uv.map(fromTopview), -.016, color, materials.field)
  for (const [i, ring] of backgroundLakes.entries()) {
    tile(ring, .008, [0x879481, 0x78916d, 0x929a7d, 0xb7b99a][i], materials.water)
  }
  const roadLines = roads.flatMap(({ points, width }) => points.slice(1).map((b, i) => ({ a: points[i], b, width })))
  for (const { points, width, color } of roads) {
    tile(roadStrip(points, width + 1.3), .016, 0x7d7857, materials.stone)
    tile(roadStrip(points, width), .023, color, materials.stone)
  }
  const allowed = (x: number, z: number) =>
    !inRing(x, z, campusBoundary) && !isPaved(x, z, 1.1) &&
    !lakes.some(f => inRing(x, z, f.outline)) && !backgroundLakes.some(ring => inRing(x, z, ring)) &&
    !roadLines.some(({ a, b, width }) => lineDistanceSq(x, z, a, b) < (width / 2 + .85) ** 2)
  for (const belt of belts) {
    const points = belt.map(fromTopview)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
      for (let at = 1.8; at < length; at += 2.5 + random() * 3.8) {
        const t = at / length, side = (random() - .5) * 12
        const x = a[0] + t * dx - side * dz / length, z = a[1] + t * dz + side * dx / length
        if (!allowed(x, z)) continue
        const height = 3.6 + 5.4 * random(), radius = height * (.30 + .23 * random()), color = palette[Math.floor(random() * palette.length)]
        piece(trunk, x, height * .30, z, .14, height * .61, .14, 0x726047)
        piece(crown, x, height * .74, z, radius, height * .34, radius * .9, color, random() * 6.3)
        piece(crown, x + radius * .4, height * .62, z - radius * .32, radius * .75, height * .23, radius * .78, color)
      }
    }
  }
  const settlements: readonly Point[] = [
    [-132, 99], [104, -192], [324, -323], [696, -199], [1009, -118], [1350, 311],
    [1235, 654], [1101, 1017], [1111, 1309], [684, 1481], [176, 1252], [-186, 928],
    [-352, 508], [-414, 792], [-111, 1148], [440, 1327], [887, 1338], [1410, 1046],
    [1450, 507], [1213, 64], [1166, -184], [517, -350], [-195, -131],
  ]
  const walls = [0xd4cec0, 0xbfc5bf, 0xb8a892, 0xc9bfa6, 0xe2dfd4]
  const roofs = [0x889597, 0x9a7560, 0xa59c89, 0x84958c]
  for (const [u, v] of settlements) {
    const [x0, z0] = fromTopview([u, v]), yaw = Math.PI * .62 + random() * .4
    for (let i = 0; i < 42; i++) {
      const [x, z] = fromTopview([u + (i % 7 - 3) * 17 + random() * 8, v + (Math.floor(i / 7) - 2) * 20 + random() * 8])
      if (!allowed(x, z)) continue
      const height = 3.8 + random() * (i % 9 ? 7 : 26), width = 4.5 + random() * 8.5, depth = 5.1 + random() * 8.6
      piece(box, x, height / 2, z, width, height, depth, walls[i % walls.length], yaw)
      piece(box, x, height + .23, z, width + .29, .46, depth + .32, roofs[i % roofs.length], yaw)
    }
    const edge: Ring = [[x0 - 42, z0 + 24], [x0 + 32, z0 - 32], [x0 + 39, z0 - 25], [x0 - 35, z0 + 31]]
    if (edge.every(([x, z]) => allowed(x, z))) tile(edge, .026, 0xaaa89d, materials.stone)
  }
  for (const { material, parts } of batches.values()) {
    const mesh = new T.Mesh(bakeColored(parts), material); mesh.matrixAutoUpdate = false; root.add(mesh)
  }
  for (const geometry of [...temporary, box, crown, trunk]) geometry.dispose()
  return () => {
    root.removeFromParent()
    for (const mesh of root.children as T.Mesh[]) mesh.geometry.dispose()
    for (const material of Object.values(materials)) material.dispose()
  }
}
