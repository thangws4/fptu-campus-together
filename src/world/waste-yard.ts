import * as T from 'three'
import { world, type Footprint, type Ring } from './campus-layout'
import { pbrMaterial } from './materials'
import { wasteYard } from './waste-yard-layout'

type Ground = { slab(ring: Ring, y: number, color: number, painted: boolean): void }
type Part = { matrix: T.Matrix4; color: number }

export function buildWasteYard(scene: T.Scene, ground: Ground) {
  const { sheds, turf, slab, tracks, fences, basin, tanks, stacks } = wasteYard
  const boxes: Part[] = [], rounds: Part[] = [], sacks: Part[] = []
  const transform = new T.Object3D()
  const steel = 0x46575a, zinc = 0x94a5a6, concrete = 0xada598
  function place(parts: Part[], f: Footprint, u: number, y: number, v: number,
    w: number, h: number, d: number, color: number, roll = 0, yaw = 0) {
    const [x, z] = world(u, v, f)
    transform.position.set(x, y, z)
    transform.rotation.set(0, f.turn + yaw, roll, 'YXZ')
    transform.scale.set(w, h, d)
    transform.updateMatrix()
    parts.push({ matrix: transform.matrix.clone(), color })
  }

  ground.slab(slab, .032, 0xb4a67b, true)
  for (const track of tracks) ground.slab(track, .027, 0xc1823a, true)
  ground.slab(turf, .046, 0x579034, true)
  // Subtle joins between the rolls of turf, clipped at the flared edge.
  const [a, b, c, d] = turf
  for (let i = 1; i < 6; i++) {
    const t = i / 6
    const u = a[0] + t * (b[0] - a[0]), v = a[1] + t * (b[1] - a[1])
    const x = d[0] + t * (c[0] - d[0]), z = d[1] + t * (c[1] - d[1])
    ground.slab([[u, v], [x, z], [x, z + .024], [u, v + .024]], .048, 0x417638, true)
  }
  for (const f of sheds) {
    const { size: [w, d], height: h, rise } = f
    const box = (u: number, y: number, v: number, width: number, height: number, depth: number, color: number, roll = 0) =>
      place(boxes, f, u, y, v, width, height, depth, color, roll)
    const half = w / 2 + .42, slope = Math.atan2(rise, half), pitch = Math.hypot(half, rise)
    const eave = h + .42 * Math.tan(slope)
    box(0, eave / 2, 0, w, eave, d, 0xbdc3b9)
    box(0, .33, 0, w + .07, .66, d + .07, 0x7d837c)
    // Each half roof slopes from the common ridge to a projecting gutter.
    for (const side of [-1, 1]) {
      const roll = -side * slope
      box(side * half / 2, h + rise / 2, 0, pitch, .13, d + .88, f.roof, roll)
      const ribs = Math.ceil((d + .8) / .35)
      for (let i = 0; i <= ribs; i++)
        box(side * half / 2, h + rise / 2 + .078, (d + .8) * (i / ribs - .5), pitch, .044, .036, zinc, roll)
      box(side * half, h - .065, 0, .13, .18, d + .95, steel)
      for (const end of [-1, 1]) {
        box(side * half / 2, h + rise / 2 - .04, end * (d / 2 + .46), pitch, .22, .08, 0x44677b, roll)
        box(side * (w / 2 - .14), eave / 2, end * (d / 2 + .05), .18, eave, .12, steel)
      }
      // High side windows above the blockwork.
      for (let i = -1; i <= 1; i++) {
        box(side * (w / 2 + .02), h - .85, i * d * .31, .07, .77, d * .25, steel)
        for (let j = -1; j <= 1; j++)
          box(side * (w / 2 + .058), h - .85, i * d * .31 + j * d * .08, .025, .65, d * .073, 0x617c80)
      }
    }
    box(0, h + rise + .07, 0, .25, .12, d + .99, zinc)
    // Close the two triangular gables with horizontal siding.
    for (let i = 0; i < 12; i++)
      box(0, eave + (i + .5) * (h + rise - eave) / 12, 0, w * (1 - i / 12), (h + rise - eave) / 12, d, 0x93a5a6)
    const front = -d / 2, door = h * .77
    box(0, door / 2, front - .055, w * .56, door, .13, steel)
    for (let i = 0; i < 18; i++)
      box(0, .11 + i * (door - .18) / 18, front - .13, w * .51, (door - .22) / 18, .055, i % 2 ? 0x748a90 : 0x809499)
    box(0, door + .19, front - .49, w * .65, .12, 1.06, f.roof)
    box(w * .36, 1.58, front - .045, .63, .43, .04, 0x336b5d)
    for (const y of [1.55, 1.65]) box(w * .36, y, front - .07, .42, .032, .02, 0xf4edd8)
  }

  for (const f of fences) {
    const w = f.size[0], bays = Math.ceil(w / 2.65), wires = Math.ceil(w / .19)
    for (let i = 0; i <= bays; i++)
      place(boxes, f, (i / bays - .5) * w, 1.37, 0, .084, 2.74, .084, steel)
    for (let i = 1; i < wires; i++)
      place(boxes, f, (i / wires - .5) * w, 1.37, 0, .013, 2.54, .013, 0x496b58)
    for (let i = 0; i <= 14; i++) {
      const edge = i === 0 || i === 14
      place(boxes, f, 0, .1 + i * .18, 0, w, edge ? .065 : .013, edge ? .065 : .013, steel)
    }
  }

  const width = basin.size[0]
  place(boxes, basin, 0, .47, 0, width, .94, width, concrete)
  place(boxes, basin, 0, .95, 0, width - .28, .04, width - .28, 0x506761)
  for (const side of [-1, 1]) {
    const offset = side * (width - .21) / 2
    place(boxes, basin, offset, 1.13, 0, .21, .4, width, concrete)
    place(boxes, basin, 0, 1.13, offset, width - .42, .4, .21, concrete)
  }
  for (const [i, { at, radius: r, height: h }] of tanks.entries()) {
    const frame = { at, size: [2 * r, 2 * r] as const, turn: basin.turn }
    const drum = (y: number, radius: number, height: number, color: number) =>
      place(rounds, frame, 0, y, 0, radius, height, radius, color)
    drum(.14, r + .09, .28, concrete)
    drum(h / 2, r, h, i === 1 ? 0xaf825c : 0xa6b2b1)
    for (const t of [.12, .52, .96]) drum(h * t, r + .045, .108, steel)
    drum(h, r, .13, 0xd4d5c5)
    drum(h + .16, r * .34, .24, zinc)
    drum(h + .29, r * .37, .06, steel)
    place(rounds, frame, r * .85, h / 2 + .22, -.56 * r, .066, h + .34, .066, steel)
    place(rounds, frame, r * .55, h + .38, -.56 * r, .066, .72 * r, .066, steel, Math.PI / 2)
  }

  // Tied sacks nest in staggered courses, with fewer bags near the top.
  for (const [index, f] of stacks.entries()) {
    const cols = 4 - index
    for (let layer = 0; layer < 3; layer++) for (let row = layer; row < 8 - layer; row++) {
      for (let col = 0; col < cols - layer; col++) {
        const k = index * 31 + layer * 17 + row * 9 + col
        if (layer && k % 7 === 0) continue
        const u = (col - (cols - layer - 1) / 2) * .57 + Math.sin(k) * .062
        const v = (row - 3.5) * .62 + Math.cos(3 * k) * .07
        const y = .31 + layer * .49, color = [0xd5cfc0, 0xd3d2cd, 0xd1bca8, 0xe6e1d7][k % 4]
        place(sacks, f, u, y, v, .34, .32 + .035 * Math.sin(k), .38, color, .24 * Math.sin(k), k)
      }
    }
  }

  // Wide folded base, cinched neck and flared tie.
  const bag = new T.LatheGeometry([[0, -.9], [.79, -.9], [1, -.46], [.92, .34], [.56, .72],
    [.15, .97], [.33, 1.23], [0, 1.16]].map(([x, y]) => new T.Vector2(x, y)), 7)
  const material = pbrMaterial('wall')
  const meshes = [batch('Yard structures', new T.BoxGeometry(), boxes),
    batch('Process tanks', new T.CylinderGeometry(1, 1, 1, 16), rounds),
    batch('Bag stacks', bag, sacks)]
  function batch(name: string, geometry: T.BufferGeometry, parts: Part[]) {
    const mesh = new T.InstancedMesh(geometry, material, parts.length), color = new T.Color()
    mesh.name = name
    parts.forEach(({ matrix, color: tint }, i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color.setHex(tint))
    })
    mesh.computeBoundingSphere()
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  return () => {
    for (const mesh of meshes) { mesh.removeFromParent(); mesh.dispose(); mesh.geometry.dispose() }
    material.dispose()
  }
}
