import { defineRoom, type RoomLayout } from '../types.ts'
import { seeded } from '../kit.ts'
import type { RoomBox } from '../builder.ts'
import type { Beam, Solid } from './epsilon-gamma-shared.ts'
import type { Vector2 } from 'three'

const w = 32.8, d = 28.4, h = 15.5
const heights = [4.03, 7.46, 10.75]
const piers = [-1, 1].flatMap(side => [
  ...[-4.49, 4.49].map(z => ({ x: side * 11.92, z, diameter: .83 })),
  ...[-8.63, 8.63].map(z => ({ x: side * 9.84, z, diameter: .76 })),
  ...[-4.64, 4.64].map(x => ({ x, z: side * 9.14, diameter: .80 })),
])
const stand = { x: -.16, z: -4.77, w: 7.27, h: 2.92 }
const lockerBanks = [[-14.65, -6.58], [14.65, -6.58], [-14.65, 7.7], [14.65, 7.7]] as const
const entryPosts = [-2.48, 2.48] as const
const layout = {
  id: 'gamma-sanh-chinh', name: 'Sảnh thông tầng Gamma', building: 'gamma', floor: 1,
  size: [w, d, h], walkable: [[-15.17, -12.50, 15.17, 13.89]],
  colliders: [
    ...piers.map(({ x, z, diameter }) => ({ footprint: [x - diameter / 2, z - diameter / 2, x + diameter / 2, z + diameter / 2] as const, bottom: 0, top: heights[0] })),
    { footprint: [stand.x - stand.w / 2, stand.z - .42, stand.x + stand.w / 2, stand.z + .16], bottom: 0, top: stand.h },
    ...lockerBanks.map(([x, z]) => ({ footprint: [x - .24, z - .83, x + .24, z + .83] as const, bottom: 0, top: 1.62 })),
    ...entryPosts.map(x => ({ footprint: [x - .29, 11.23, x + .29, 11.78] as const, bottom: 0, top: 3.6 })),
    ...entryPosts.map(x => ({ footprint: [x - .155, 12.35, x + .155, 12.66] as const, bottom: 0, top: 1.36 })),
  ],
  spawn: { at: [.06, 12.38], yaw: Math.PI }, exit: { at: [0, 13.43], range: 1.4 }, seats: [],
  infoSpots: [
    { id: 'gamma-atrium-mosaic', name: 'Hoa lát giếng trời', group: 'Sảnh thông tầng Gamma', icon: '▧', at: [1.35, 1.2], range: 3.1, description: 'Các vòng bát giác nâu ghép từ tám mảnh đá bao quanh nền hạt sáng. Phía trên là mái lưới và ba lớp lan can.' },
    { id: 'gamma-atrium-fschool', name: 'Trường Phổ thông FPT', group: 'Sảnh thông tầng Gamma', icon: 'γ', at: [.02, -3.61], range: 1.25, description: 'Biển Trường Phổ thông FPT nằm phía trên cụm standee TEACHERVERSE màu xanh thời điểm tour được chụp.' },
  ],
} satisfies RoomLayout

export const gammaAtrium = defineRoom({
  ...layout,
  async build() {
    // Keep metadata importable by the Node server without loading the browser-only builder.
    const T = await import('three')
    const { buildRoom, canvasTexture, exteriorSky, instanceRoomBoxes } = await import('../builder.ts')
    const { art, beams, box, lettering, point, sign, solids, surface, tiles, wallPane, windowFrame } = await import('./epsilon-gamma-shared.ts')
    const { pbrMaterial } = await import('../../world/materials.ts')
    const boxes: RoomBox[] = [], outside: RoomBox[] = [], rails: Beam[] = []
    const wall = 0xb1bab9, gray = 0x8e9696, bright = 0xe3e8e4
    const openings = [] as { wall: 'east' | 'west' | 'south'; from: number; to: number; bottom: number; top: number }[]
    const stairFaces = [0x9cbbc3, 0xbb674c, 0xb99c6c, 0x7daa7b, 0x5886a1]
    for (const side of [-1, 1]) {
      const yaw = -side * Math.PI / 2, x = side * 15.24
      openings.push({ wall: side > 0 ? 'east' : 'west', from: -2.51, to: 2.54, bottom: 0, top: 3.24 })
      for (const [z, width] of [[-9.66, 8.92], [9.72, 8.84]]) box(boxes, x, 1.62, z, .26, 3.24, width, wall)
      // Glazed office and storage bays overlook the gallery on either side of each stair.
      for (const z of [-10.03, 5.78, 9.82]) {
        box(boxes, x - side * .219, 1.42, z, .045, 2.78, 3.72, side > 0 ? 0x414f55 : 0x495c61)
        for (const p of [-1.85, -.61, .61, 1.85]) box(boxes, x - side * .255, 1.43, z + p, .035, 2.84, .034, gray)
        for (const p of [-.29, .29]) box(boxes, x - side * .291, 1.13, z + p, .026, .49, .025, 0x98a6a6)
        box(boxes, x - side * .261, 2.19, z, .038, .096, 3.74, 0x738384)
      }
      const stairZ = side * .64, tread = .185
      for (let i = 0; i < 13; i++) {
        const sx = side * (15.31 + i * .091), y = (i + 1) * .17
        box(boxes, sx, y / 2, stairZ, tread, y, 1.92, stairFaces[i % stairFaces.length])
        box(boxes, sx - side * .045, y + .007, stairZ, .108, .016, 1.92, 0xbbb9ab)
      }
      box(boxes, side * 16.53, 1.17, .46, .05, 2.34, 3.94, 0x778888)
      box(boxes, side * 15.93, 1.20, -side * .85, .59, 2.44, 1.21, 0x434c4e)
      box(boxes, side * 16.565, 2.89, stairZ, .041, .55, 1.94, 0xcbd7dc, 0, true)
      for (const dz of [-.89, -.45, 0, .45, .89]) box(boxes, side * 16.537, 2.89, stairZ + dz, .034, .58, .034, 0x76828a)
      rails.push({ a: [side * 15.30, .86, stairZ + .97], b: [side * 16.45, 2.91, stairZ + .97], width: .056, color: 0xaeb8ba })
      for (let i = 0; i < 4; i++) {
        const sx = side * (15.31 + i * .36), y = .18 + i * .59
        box(boxes, sx, y + .37, stairZ + .97, .035, .78, .035, 0x929ea2)
      }
      for (const z of [-3.3, 3.3]) {
        box(boxes, side * 13.53, 2.33, z, 3.22, 1.60, .19, wall)
        box(boxes, side * 14.73, 1.15, z, 1.03, 2.31, .19, wall)
      }
      for (const z of [-3.41, 3.41]) box(boxes, x - side * .24, 1.27, z, .147, 1.23, .39, 0xa23829)
      for (const z of [-6.58, 7.7]) for (let i = 0; i < 12; i++) {
        const yy = .29 + .51 * Math.floor(i / 4), zz = z + (.42 * (i % 4 - 1.5))
        box(boxes, side * 14.66, yy, zz, .44, .49, .40, (i % 3) ? 0x8aa66f : 0x97a9a3)
        box(boxes, side * 14.414, yy, zz + .13, .029, .085, .034, 0x4a6658)
      }
      for (const y of heights) {
        box(boxes, side * 15.23, y + 1.75, 0, .29, 3.5, d, 0x97a1a1)
        box(boxes, side * 15.003, y + 1.52, -.04, .04, .76, 1.83, 0xd3dde3, 0, true)
        for (const z of [-.92, -.47, -.02, .43, .88]) box(boxes, side * 14.975, y + 1.52, z, .029, .78, .026, gray)
        for (const z of [-7.69, 7.70]) {
          box(boxes, side * 15.002, y + 1.57, z, .046, 1.00, 3.25, 0x637177)
          for (const dz of [-1.04, 0, 1.04]) box(boxes, side * 14.973, y + 1.57, z + dz, .028, 1.02, .032, gray)
        }
      }
      windowFrame(boxes, x - side * .294, 9.83, yaw, 3.77, .05, 2.89, 3)
    }

    // North has the school sign and interior clerestories; south is the actual campus entrance.
    for (const side of [-1, 1]) {
      const z = -12.54
      box(boxes, side * 8.26, 1.61, z, 13.96, 3.22, .23, wall)
      box(boxes, side * 7.29, 1.95, z + .135, 5.58, .58, .04, 0x334950)
      for (let i = 0; i <= 5; i++) box(boxes, side * 7.29 + (i - 2.5) * 1.116, 1.95, z + .157, .040, .59, .025, 0x637277)
      box(boxes, side * 3.31, 1.22, z + .16, 1.30, 2.44, .15, 0x987141)
      box(boxes, side * 3.31, 1.21, z + .25, 1.12, 2.35, .04, 0x745331)
      box(boxes, side * 3.02, 1.21, z + .276, .023, .31, .021, 0xb4a291)
      box(boxes, side * entryPosts[1], 1.82, 11.50, .56, 3.64, .55, wall)
    }
    const exitZ = 14.11, exitWidth = 10.45
    openings.push({ wall: 'south', from: -exitWidth / 2, to: exitWidth / 2, bottom: 0, top: 2.94 })
    windowFrame(boxes, 0, exitZ, Math.PI, exitWidth, .022, 2.94, 8)
    for (const dx of [-1.31, 1.31]) box(boxes, dx, 1.08, exitZ - .07, 2.58, .084, .028, 0xc1a65a)
    for (const x of [-8.2, 8.2]) {
      box(boxes, x, 1.41, 12.77, 4.93, 2.69, .10, 0x485d64)
      windowFrame(boxes, x, 12.72, Math.PI, 4.91, .066, 2.77, 4)
    }
    for (const x of entryPosts) box(boxes, x, .23, 12.52, .25, .46, .25, 0xbbbcb0)
    box(outside, 0, -.10, 18.13, 24.2, .20, 8.22, 0xa8a6a2)
    box(outside, 0, -.11, 24.55, 34, .18, 7.56, 0x879780)
    for (let j = -5; j <= 5; j++) {
      box(outside, j * 3.11, .20, 23.18, 2.56, .4, 1.38, 0xa2aaa1)
      box(outside, j * 3.11, .52, 23.19, 2.40, .37, 1.23, 0x5e8e5b)
    }

    // Two long gallery sides widen at each recessed stair bay. Their shoulders round into the corners.
    const corner = new T.CurvePath<Vector2>()
    const v = (x: number, z: number) => new T.Vector2(x, z)
    corner.add(new T.CubicBezierCurve(v(11.94, 4.36), v(11.88, 4.82), v(9.91, 5.64), v(9.84, 7.18)))
    corner.add(new T.CubicBezierCurve(v(9.84, 7.18), v(9.74, 8.56), v(9.66, 9.24), v(8.63, 9.32)))
    corner.add(new T.CubicBezierCurve(v(8.63, 9.32), v(7.01, 9.28), v(6.19, 8.81), v(4.59, 9.18)))
    const arc = corner.getSpacedPoints(25)
    const mapped = (sx: number, sz: number) => arc.map(({ x, y }) => v(x * sx, y * sz))
    const inner = [...mapped(1, 1), ...mapped(-1, 1).reverse(), ...mapped(-1, -1), ...mapped(1, -1).reverse()]
    const outer = [v(-w / 2, -d / 2), v(w / 2, -d / 2), v(w / 2, d / 2), v(-w / 2, d / 2)]
    const lip = inner.map(p => p.clone().multiplyScalar(1.022))
    const deck = new T.Shape(outer); deck.holes.push(new T.Path(inner))
    const parapet = new T.Shape(lip); parapet.holes.push(new T.Path(inner))
    const slabGeometry = new T.ExtrudeGeometry(deck, { depth: .43, bevelEnabled: false, curveSegments: 1 })
    slabGeometry.rotateX(Math.PI / 2)
    const parapetGeometry = new T.ExtrudeGeometry(parapet, { depth: 1.04, bevelEnabled: false, curveSegments: 1 })
    parapetGeometry.rotateX(Math.PI / 2)
    const soffitGeometry = new T.ShapeGeometry(deck)
    const tileUv = soffitGeometry.attributes.uv, positions = soffitGeometry.attributes.position
    for (let i = 0; i < tileUv.count; i++) tileUv.setXY(i, positions.getX(i) / 4.8, positions.getY(i) / 4.8)
    soffitGeometry.rotateX(Math.PI / 2)
    const ceilingMap = canvasTexture(512, 512, (c, W, H) => {
      const rng = seeded(77), step = W / 8
      c.fillStyle = '#c5c6be'; c.fillRect(0, 0, W, H)
      for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
        const x = col * step, y = row * step
        c.fillStyle = `rgba(14,20,25,${.034 + rng() * .08})`; c.fillRect(x, y, step - 1, step - 1)
        if ((row * 3 + col * 7) % 13 === 1) {
          c.fillStyle = '#777e7d'; c.fillRect(x + 4, y + 4, step - 9, step - 9)
          c.fillStyle = '#454c4b'
          for (let a = 8; a < step - 7; a += 4) c.fillRect(x + 8, y + a, step - 17, 1.5)
        }
      }
    })
    ceilingMap.wrapS = ceilingMap.wrapT = T.RepeatWrapping
    const soffitMaterial = new T.MeshLambertMaterial({ map: ceilingMap, emissive: 0x6f6d60, emissiveMap: ceilingMap, emissiveIntensity: .29 })
    const slabMaterial = new T.MeshLambertMaterial({ color: 0xb4b8b1 })
    const parapetMaterial = new T.MeshLambertMaterial({ color: 0xc5c9c5 })
    for (const y of heights) {
      for (let i = 0; i < inner.length; i++) {
        const a = inner[i], b = inner[(i + 1) % inner.length]
        rails.push({ a: [a.x, y + 1.135, a.y], b: [b.x, y + 1.135, b.y], width: .056, color: 0x643d29 })
        const tangentX = b.x - a.x, tangentZ = b.y - a.y, len = Math.hypot(tangentX, tangentZ)
        if (len < 1 && i % 5 !== 1) continue
        const n = Math.ceil(len / 1.49)
        for (let j = 0; j < n; j++) {
          const t = (j + .49) / n, x = a.x + tangentX * t, z = a.y + tangentZ * t
          const turn = -Math.atan2(tangentZ, tangentX)
          box(boxes, x - tangentZ / len * .007, y + .701, z + tangentX / len * .007, .095, .286, .022, 0x78817e, turn)
          box(boxes, x, y + 1.095, z, .042, .09, .041, 0x5e6765)
        }
      }
      for (const x of [-14.18, 14.18]) for (const z of [-9.56, -4.55, 0, 4.55, 9.56]) box(boxes, x, y - .447, z, .19, .024, .19, bright, 0, true)
      for (const z of [-11.45, 11.45]) for (const x of [-7.75, -5.58, -2.64, 0, 2.64, 5.58, 7.75]) box(boxes, x, y - .446, z, .16, .028, .16, bright, 0, true)
    }
    for (let x = -9.78; x <= 9.9; x += .44) box(boxes, x, 15.26, 0, .037, .084, 16.88, 0x777f7b)
    for (let z = -8.36; z <= 8.44; z += .44) box(boxes, 0, 15.27, z, 19.68, .083, .032, 0x929b94)
    for (const x of [-9.84, -4.93, 0, 4.93, 9.84]) box(boxes, x, 15.12, 0, .12, .22, 16.90, 0x6d7b77)
    for (const z of [-8.45, -4.20, 0, 4.20, 8.45]) box(boxes, 0, 15.10, z, 19.70, .24, .12, 0x787e76)
    box(boxes, 0, 15.37, 0, 19.71, .06, 16.94, 0xdce8df, 0, true)
    const room = buildRoom(layout, { walls: wall, floor: 0xa6ada9, ceiling: 0x949f9d, lights: [], boxes, exterior: outside, openings })
    exteriorSky(room.root)
    for (const [geometry, material, offset] of [[slabGeometry, slabMaterial, 0], [parapetGeometry, parapetMaterial, 1.045], [soffitGeometry, soffitMaterial, -.435]] as const) {
      const mesh = new T.InstancedMesh(geometry, material, heights.length), matrix = new T.Matrix4()
      for (const [i, y] of heights.entries()) mesh.setMatrixAt(i, matrix.makeTranslation(0, y + offset, 0))
      room.root.add(mesh)
    }
    beams(room.root, rails, true)
    solids(room.root, new T.CylinderGeometry(.5, .5, 1, 20), piers.flatMap(({ x, z, diameter }) => [0, ...heights].map((y, i) => {
      const top = (heights[i] ?? 15.37) - .42
      return { at: [x, (y + top) / 2, z] as const, size: [diameter, top - y, diameter] as const, color: i === 0 ? 0xc5cbc8 : 0xbfc6c3 }
    })))
    solids(room.root, new T.CylinderGeometry(.5, .5, 1, 20), piers.map(({ x, z, diameter }) => ({
      at: [x, .067, z] as const, size: [diameter + .009, .133, diameter + .009] as const, color: 0xa2814e,
    })))
    wallPane(room.root, [0, 1.49, exitZ], exitWidth, 2.91, Math.PI, .10)
    for (const side of [-1, 1]) for (const [z, width] of [[-10.03, 3.71], [5.78, 3.71], [9.82, 3.71]]) {
      wallPane(room.root, [side * 14.946, 1.48, z], width, 2.68, -side * Math.PI / 2, .24)
    }
    for (const x of [-8.2, 8.2]) wallPane(room.root, [x, 1.40, 12.69], 4.91, 2.66, Math.PI, .18)
    const plants: Solid[] = [], rng = seeded(77)
    for (const x of entryPosts) for (let i = 0; i < 25; i++) {
      const θ = rng() * Math.PI * 2, r = .12 + rng() * .22
      plants.push({ at: [x + Math.cos(θ) * r, .85 + rng() * .48, 12.52 + Math.sin(θ) * r] as const,
        size: [.065, .17, .034] as const, rotate: [rng() * .94, θ, .49] as const, color: i % 2 ? 0x4f714c : 0x335740 })
    }
    solids(room.root, new T.SphereGeometry(1, 6, 4), plants)

    surface(room.root, [0, .002, 0], w, d, tiles(18, 16, [0x919a95, 0xa0a8a3, 0x9fa49f, 0x9ba6a3]))
    const mosaicWidth = 24.72, mosaicDepth = 18.54
    // Gamma 77D is a Penrose P3 rhombus tiling (pano77 down): thin rhombi in
    // polished red-brown terrazzo, fat rhombi in speckled sand terrazzo, edge
    // ~0.72 m. Robinson-triangle deflation of a 10-triangle sun centred on the
    // hall, painted once at full size because the tiling never repeats.
    const mosaic = canvasTexture(2048, 1536, (c, W, H) => {
      type Pt = readonly [number, number]
      type Tri = readonly [thin: boolean, a: Pt, b: Pt, c: Pt]
      const φ = (1 + Math.sqrt(5)) / 2, edge = .72, levels = 7
      const radius = edge * φ ** levels
      const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      let tris: Tri[] = []
      for (let i = 0; i < 10; i++) {
        let b: Pt = [Math.cos((2 * i - 1) * Math.PI / 10) * radius, Math.sin((2 * i - 1) * Math.PI / 10) * radius]
        let d: Pt = [Math.cos((2 * i + 1) * Math.PI / 10) * radius, Math.sin((2 * i + 1) * Math.PI / 10) * radius]
        if (i % 2 === 0) [b, d] = [d, b]
        tris.push([true, [0, 0], b, d])
      }
      for (let n = 0; n < levels; n++) {
        const next: Tri[] = []
        for (const [thin, a, b, d] of tris) {
          if (thin) {
            const p = lerp(a, b, 1 / φ)
            next.push([true, d, p, b], [false, p, d, a])
          } else {
            const q = lerp(b, a, 1 / φ), r = lerp(b, d, 1 / φ)
            next.push([false, r, d, a], [false, q, r, b], [true, r, q, a])
          }
        }
        tris = next
      }
      const s = W / mosaicWidth
      const px = (p: Pt): Pt => [W / 2 + p[0] * s, H / 2 + p[1] * s]
      const half = Math.hypot(mosaicWidth, mosaicDepth) / 2 + edge
      const visible = tris.filter(([, a]) => Math.abs(a[0]) < half && Math.abs(a[1]) < half)
      const fill = (thin: boolean, color: string) => {
        c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 1.2
        for (const [isThin, a, b, d] of visible) {
          if (isThin !== thin) continue
          c.beginPath(); c.moveTo(...px(a)); c.lineTo(...px(b)); c.lineTo(...px(d)); c.closePath()
          c.fill(); c.stroke()
        }
      }
      fill(false, '#B3905F')
      // Sand terrazzo chips; the polished red rhombi are painted over them.
      const rng = seeded(231)
      for (let i = 0; i < 120000; i++) {
        c.fillStyle = ['#7d5b3a40', '#c9a87348', '#e0c58f40', '#5e463240'][i % 4]
        c.fillRect(rng() * W, rng() * H, .6 + rng() * 1.6, .6 + rng() * 1.3)
      }
      fill(true, '#8A431D')
      // Tile joints: each Robinson triangle owns the two rhombus edges a→b, a→c.
      c.strokeStyle = 'rgba(92,66,44,.55)'; c.lineWidth = 1.3; c.beginPath()
      for (const [, a, b, d] of visible) {
        c.moveTo(...px(b)); c.lineTo(...px(a)); c.lineTo(...px(d))
      }
      c.stroke()
    }, 8)
    const terrazzo = new T.Mesh(new T.PlaneGeometry(mosaicWidth, mosaicDepth), pbrMaterial('paving', { map: mosaic, roughness: .72 }))
    terrazzo.rotation.x = -Math.PI / 2
    terrazzo.position.set(0, .009, 0)
    room.root.add(terrazzo)
    const stripes: RoomBox[] = []
    for (const x of [-10.68, -9.27, -3.58, 3.58, 9.27, 10.68]) box(stripes, x, .012, .12, .056, .006, 16.59, 0x526575)
    for (const z of [-7.98, -6.58, 6.58, 7.98]) box(stripes, 0, .012, z, 21.35, .006, .056, 0x526575)
    for (const s of [-1, 1]) box(stripes, s * 6.37, .012, .54, 11.48, .006, .056, 0x526575)
    room.root.add(instanceRoomBoxes(stripes))

    // Soft floor highlights from the three bright openings; a single static pass.
    const floorGlow = canvasTexture(512, 448, (c, W, H) => {
      const pools = [[.51, .83, .18, .32], [.11, .51, .14, .08], [.89, .49, .14, .08], [.49, .34, .14, .065]]
      for (const [x, y, rx, ry] of pools) {
        c.save(); c.translate(x * W, y * H); c.scale(rx * W, ry * H)
        const paint = c.createRadialGradient(0, 0, 0, 0, 0, 1)
        paint.addColorStop(0, '#e0edf457'); paint.addColorStop(.44, '#d9e5f02f'); paint.addColorStop(1, '#d9e5f000')
        c.fillStyle = paint; c.fillRect(-1, -1, 2, 2); c.restore()
      }
      for (const [x, y] of [[.39, .75], [.45, .78], [.62, .71], [.58, .66], [.54, .69], [.31, .78], [.49, .73], [.71, .8]]) {
        const gx = x * W, gy = y * H, paint = c.createRadialGradient(gx, gy, 0, gx, gy, 7)
        paint.addColorStop(0, '#f4fafb68'); paint.addColorStop(.11, '#f4fafb36'); paint.addColorStop(1, '#f4fafb00')
        c.fillStyle = paint; c.fillRect(gx - 7, gy - 7, 14, 14)
      }
    })
    const gloss = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: floorGlow, transparent: true, depthWrite: false, toneMapped: false }))
    gloss.rotation.x = -Math.PI / 2; gloss.position.y = .017; room.root.add(gloss)

    art(room.root, [0, heights[2] + .39, -9.150], 3.48, .94, 0, (c, W, H) => {
      c.fillStyle = '#d4d8d2'; c.fillRect(0, 0, W, H)
      for (const [i, color] of ['#3f809e', '#c66a30', '#4d8c5f'].entries()) {
        const xx = W * .34 + i * 38
        c.fillStyle = color; c.beginPath(); c.roundRect(xx, 20, 35, 39, 7); c.fill()
        lettering(c, 'FPT'[i], xx + 17, 39, 28, '#f5f0e7')
      }
      lettering(c, 'Education', W * .63, 43, 24, '#536267')
      lettering(c, 'TRƯỜNG PHỔ THÔNG FPT', W / 2, H * .75, 44, '#b6602e', W * .93)
    }, [640, 128])
    room.root.add(instanceRoomBoxes([stand.x - 2.48, stand.x + 2.53].map(x => ({
      at: [x, .038, stand.z - .13], size: [.42, .076, .72], color: 0x69656b,
    }))))
    const lightBlue = '#b6d7e1'
    art(room.root, [stand.x, stand.h / 2, stand.z + .13], stand.w, stand.h, 0, (c, W, H) => {
      const rng = seeded(8)
      for (const [x, y, r] of [[.19, .96, .20], [.34, .53, .24], [.48, .64, .205], [.61, .75, .18], [.91, 1.00, .135], [.65, .21, .051], [.27, .20, .055]]) {
        const vx = x * W, vy = y * H, radius = r * W, grad = c.createRadialGradient(vx, vy, 1, vx, vy, radius)
        grad.addColorStop(0, '#7fbccf'); grad.addColorStop(.39, '#367bb7'); grad.addColorStop(1, '#173e70')
        c.fillStyle = grad; c.beginPath(); c.arc(vx, vy, radius, 0, 6.29); c.fill()
        c.strokeStyle = '#7cb7d9'; c.lineWidth = 3; c.stroke()
        c.save(); c.clip()
        for (let i = 0; i < 185; i++) {
          c.fillStyle = i % 4 === 0 ? '#e3f5fb' : '#9ccee56e'
          c.fillRect(vx + (rng() - .5) * 2 * radius, vy + (rng() - .5) * 2 * radius, .55 + 1.7 * rng(), .9 + 1.6 * rng())
        }
        for (let i = 0; i < 7; i++) {
          c.strokeStyle = `rgba(152,201,236,${.11 + .04 * i})`; c.lineWidth = 1.6
          c.beginPath(); c.ellipse(vx, vy, radius * (.27 + i * .072), radius * (.084 + i * .031), -.22, 0, 6.29); c.stroke()
        }
        c.restore()
      }
      const mascot = (x: number, y: number, rx: number, ry: number, color: string, a = 0) => {
        c.fillStyle = color; c.beginPath(); c.ellipse(x * W, y * H, rx * W, ry * H, a, 0, 6.29); c.fill(); c.strokeStyle = '#e3e0d4'; c.lineWidth = 2; c.stroke()
      }
      mascot(.14, .62, .051, .141, '#d76532', -.37); mascot(.14, .40, .066, .128, '#e36b32', -.30)
      mascot(.18, .42, .029, .066, '#f3e6d5', -.23); mascot(.164, .386, .012, .029, '#384852', -.23)
      mascot(.111, .36, .013, .028, '#384852'); mascot(.091, .306, .013, .039, '#4f4644', -.55)
      mascot(.202, .531, .025, .053, '#e7dacf', .41)
      lettering(c, 'Teachers for Life', W * .55, H * .285, 29, '#e4a855')
      for (const [label, center, base, size, max] of [
        ['Mỗi người thầy là một hành tinh', .69, .70, 24, .49],
        ['của tri thức và yêu thương', .69, .766, 22, .44],
        ['TEACHERVERSE', .52, .90, 72, .81],
      ] as const) {
        c.font = `bold ${size}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
        c.lineWidth = size * .22; c.strokeStyle = '#a8d0dc'; c.strokeText(label, center * W, base * H, W * max)
        c.lineWidth = size * .10; c.strokeStyle = '#3f7a9a'; c.strokeText(label, center * W, base * H, W * max)
        lettering(c, label, center * W, base * H, size, lightBlue, W * max)
      }
    }, [896, 396])
    sign(room.root, [0, 3.01, exitZ - .054], .68, .19, Math.PI, 'LỐI RA', '#396951')
    point(room.root, [0, 10.6, .32], 106, 22, 0xeaf4ff)
    point(room.root, [0, 2.74, 11.72], 29, 13, 0xe0edff)
    return room
  },
})
