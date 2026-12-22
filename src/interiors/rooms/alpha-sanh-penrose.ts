import type { RoomBox } from '../builder.ts'
import { centered, infoSpot, seeded } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { box, createArt, fpt, glazing, ink, plant, pulls, tree, words } from './alpha-public-shared.ts'

const width = 21.6, depth = 13.2, height = 5.48
const glassX = -5.65, screenX = 5.95, screenZ = -.52
const columns = [[4.18, -5.62], [6.59, -5.62], [6.59, -2.16], [6.59, .61], [6.59, 5.55], [9.04, -5.62], [9.04, 5.55]] as const
const pots = [-3.05, -1.47, .49, 2.43, 4.86], beds = [-2.43, 1.46]
const layout = {
  id: 'alpha-sanh-penrose', name: 'Sảnh Penrose', building: 'alpha', floor: 1,
  size: [width, depth, height], walkable: [[glassX, -6.3, 10.53, 6.48]],
  colliders: [
    ...columns.map(([x, z]) => centered(x, z, .84, .79, height)),
    centered(screenX, screenZ, .19, 5.57, 2.6),
    ...beds.map(z => centered(5.36, z, 1.03, 2.37, .58)),
    ...pots.map(x => centered(x, 6.14, .85, .65, .62)),
    centered(7.77, -5.07, 2.01, 1.28, .70),
  ],
  spawn: { at: [-4.02, 3.12], yaw: Math.PI / 2 },
  exit: { at: [-5.16, 3.12], range: 1.34 },
  seats: [],
  infoSpots: [
    infoSpot({ id: 'penrose-stone', name: 'Thảm đá Penrose', group: 'Sảnh Penrose', at: [-.3, -.9], icon: '◇', description: 'Hai loại hình thoi, một nhọn và một rộng, ghép thành dãy hoa và ngôi sao không lặp theo một bước tịnh tiến. Sân đá chạy liên tục từ hàng cột tới mặt kính Alpha.', range: 2.5 }),
    infoSpot({ id: 'penrose-alpha', name: 'Cửa sảnh tòa Alpha', group: 'Sảnh Penrose', at: [-4.7, 2.91], icon: 'α', description: 'Cửa kính dưới mái đón dẫn vào tòa Hiệu bộ Alpha. Qua kính có thể thấy cầu thang và tầng lửng; phía đối diện là hàng cọ và chữ nổi của quảng trường.', range: 2.2 }),
    infoSpot({ id: 'penrose-flowers', name: 'Vách hoa dưới mái đón', group: 'Sảnh Penrose', at: [4.52, -.48], icon: '✿', description: 'Hai cụm hoa phía trước vách trắng dưới hàng cột vuông. Khoảng giữa sảnh để trống, mở lối đi vòng hai đầu vách.', range: 1.6 }),
  ],
} satisfies RoomLayout

type V = readonly [number, number]
type Triangle = readonly [0 | 1, V, V, V]
const ratio = (1 + Math.sqrt(5)) / 2
function interpolate(a: V, b: V): V { return [a[0] + (b[0] - a[0]) / ratio, a[1] + (b[1] - a[1]) / ratio] }

function pave(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // P3 Robinson halves: alternate the handedness of ten acute seed triangles,
  // deflate, then pair along each isosceles base into thin and thick rhombi.
  let tris: Triangle[] = []
  const ray = (i: number): V => [16 * Math.cos((2 * i - 1) * Math.PI / 10 + .16), 16 * Math.sin((2 * i - 1) * Math.PI / 10 + .16)]
  for (let i = 0; i < 10; i++) tris.push(i % 2 ? [0, [0, 0], ray(i + 1), ray(i)] : [0, [0, 0], ray(i), ray(i + 1)])
  for (let n = 0; n < 7; n++) {
    const next: Triangle[] = []
    for (const [kind, a, b, c] of tris) {
      if (kind === 0) { const p = interpolate(a, b); next.push([0, c, p, b], [1, p, c, a]) }
      else { const q = interpolate(b, a), r = interpolate(b, c); next.push([1, r, c, a], [1, q, r, b], [0, r, q, a]) }
    }
    tris = next
  }
  const edges = new Map<string, Triangle>(), seed = seeded(48)
  const key = ([x, z]: V) => `${Math.round(x * 1e5)},${Math.round(z * 1e5)}`
  ctx.fillStyle = '#77736c'; ctx.fillRect(0, 0, w, h)
  for (const triangle of tris) {
    const [kind, a, b, c] = triangle
    const edge = [key(b), key(c)].sort().join('|')
    const peer = edges.get(edge)
    if (!peer) { edges.set(edge, triangle); continue }
    edges.delete(edge)
    const polygon = [a, b, peer[1], c]
    const xs = polygon.map(p => (p[0] / width + .5) * w), ys = polygon.map(p => (p[1] / depth + .5) * h)
    if (Math.min(...xs) > w || Math.max(...xs) < 0 || Math.min(...ys) > h || Math.max(...ys) < 0) continue
    const tone = (kind ? 112 : 52) + Math.floor(seed() * (kind ? 22 : 17))
    ctx.beginPath(); xs.forEach((x, i) => { if (i) ctx.lineTo(x, ys[i]); else ctx.moveTo(x, ys[i]) }); ctx.closePath()
    const pigment = ctx.createLinearGradient(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys))
    pigment.addColorStop(0, `rgb(${tone + 8},${tone + 7},${tone + 4})`)
    pigment.addColorStop(.68, `rgb(${tone + 3},${tone + 1},${tone})`)
    pigment.addColorStop(1, `rgb(${tone - 5},${tone - 7},${tone - 10})`)
    ctx.fillStyle = pigment; ctx.fill(); ctx.strokeStyle = '#4c4943'; ctx.lineWidth = 1.3; ctx.stroke()
  }
  // Mottled stone aggregate at two scales rather than uniform specks on flat rhombi.
  for (let i = 0; i < 22_000; i++) {
    const x = seed() * w, y = seed() * h, rx = 1.8 + seed() * 5.1, ry = .6 + seed() * 2.0
    ctx.fillStyle = i % 2 ? '#ded8cb16' : '#15131614'
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, seed() * Math.PI, 0, Math.PI * 2); ctx.fill()
  }
  for (let i = 0; i < 64000; i++) {
    const x = seed() * w, y = seed() * h, size = .6 + seed() * (i < 14000 ? 7 : 2.8)
    ctx.fillStyle = i % 3 ? 'rgba(229,223,208,.11)' : 'rgba(29,27,27,.16)'
    ctx.fillRect(x, y, size, .5 + size * seed() * .69)
  }
  const reflectedSun = (x: number, z: number, radius: number, squash: number, angle: number, strength: number) => {
    ctx.save()
    ctx.translate((x / width + .5) * w, (z / depth + .5) * h); ctx.rotate(angle); ctx.scale(1, squash)
    const sun = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    sun.addColorStop(0, `rgba(255,224,157,${strength})`)
    sun.addColorStop(.12, `rgba(255,184,79,${strength * .83})`)
    sun.addColorStop(.45, `rgba(244,150,54,${strength * .45})`)
    sun.addColorStop(1, 'rgba(221,120,35,0)')
    ctx.fillStyle = sun; ctx.fillRect(-radius, -radius, radius * 2, radius * 2); ctx.restore()
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'
  reflectedSun(-4.67, -.31, w * .173, .093, .17, .88)
  reflectedSun(-3.13, -.18, w * .105, .087, .16, .55)
  reflectedSun(1.65, -5.12, w * .13, .12, .14, .63)
  reflectedSun(3.58, -3.38, w * .085, .16, -.2, .38)
  ctx.restore()
}

export const alphaSanhPenrose = defineRoom({
  ...layout,
  async build() {
    const [T, { canvasTexture, exteriorSky, instanceBatch, instanceRoomBoxes, roomShell, tintWindowView }] = await Promise.all([import('three'), import('../builder.ts')])
    const art = new T.Group(), a = await createArt(T, art)
    const room = roomShell(layout), b: RoomBox[] = [], exterior: RoomBox[] = []
    const ivory = 0xe0c6ad, fascia = 0xdfc7ad, frame = 0x3d3a35, turn = Math.PI / 2
    const flat = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) =>
      b.push(box([x, y, z], [w, h, d], color))
    flat(0, -.105, 0, width, .20, depth, 0xa39b90)
    const canopy = (x1: number, x2: number, z1: number, z2: number, y: number) => {
      const x = (x1 + x2) / 2, z = (z1 + z2) / 2, w = x2 - x1, d = z2 - z1
      flat(x, y + .255, z, w, .43, d, fascia)
      flat(x, y + .020, z, w - .22, .07, d - .20, 0x4c453f)
      for (let cx = x1 + .16; cx < x2 - .12; cx += .105) {
        const grain = Math.round(3 * Math.sin(cx * 21))
        flat(cx, y - .031, z, .092, .033, d - .22, 0x9b9184 + grain * 0x010101)
      }
      for (let xx = x1 + 1.2; xx < x2 - .7; xx += 2.55) for (let cz = z1 + .74; cz < z2 - .6; cz += 2.48) {
        b.push(box([xx, y - .057, cz], [.49, .018, .026], 0xd8cbb6, 0, true))
      }
      flat(x, y + .016, z1 + .055, w, .20, .11, fascia)
      flat(x, y + .016, z2 - .055, w, .20, .11, fascia)
    }
    canopy(-8.84, 6.16, -4.32, 4.97, 5.16)
    canopy(6.16, 11.18, -6.01, 5.97, 4.87)
    canopy(4.03, 6.16, -6.01, -4.30, 4.87)
    flat(6.54, 5.62, -.02, .78, 1.40, 12.53, fascia)
    flat(7.43, 4.98, -5.62, 6.82, .64, .81, fascia)
    for (const [x, z] of columns) {
      flat(x, 2.48, z, .84, 4.96, .79, ivory)
      flat(x, .08, z, .863, .16, .814, 0xc4ab92)
    }

    flat(screenX, 1.3, screenZ, .19, 2.6, 5.57, 0xe1ded1)
    a.label([screenX - .101, 2.36, screenZ], .37, .13, -turn, (ctx, w, h) => fpt(ctx, w * .2, h * .2, h * .57))

    // The west glass wraps the corner and reveals the reception and mezzanine behind it.
    glazing(b, a, glassX, 1.16, 11.93, [.039, 1.26, 2.04, 2.86, 4.62, 5.45], 10, turn, frame)
    flat(glassX - .07, 5.94, 1.16, .67, 1.01, 12.07, fascia)
    glazing(b, a, -7.67, 7.13, 3.98, [.039, 1.26, 2.04, 2.86, 4.62, 5.45], 4, 0, frame)
    flat(-7.67, 5.94, 7.13, 4.07, 1.01, .58, fascia)
    pulls(b, glassX, 3.12, turn)
    a.label([glassX + .056, 2.06, 3.12], .28, .104, turn, (ctx, w, h) => {
      ctx.fillStyle = '#347958'; ctx.fillRect(0, 0, w, h); words(ctx, 'LỐI RA', 69, h * .51, 82, '#f4f1e7', 800, 375)
    })
    for (const z of [4.38, 1.93]) flat(glassX + .053, 1.235, z, .021, .039, 1.14, 0xd6c283)
    flat(-8.14, -.087, .01, 4.89, .174, 11.14, 0x858581)
    flat(-10.10, 2.54, 2.14, .17, 5.08, 6.74, 0x8e8d80)
    flat(-7.4, 2.72, 2.25, 3.14, .23, 6.51, 0xd3cec1)
    flat(-7.94, 5.29, 1.13, 4.5, .23, 11.81, 0x837b70)
    flat(-7.12, 2.72, -2.0, .56, .23, 2.1, 0xd3cec1)
    flat(-6.11, 2.66, -.34, .37, .65, 9.05, 0xd8d0c0)
    for (const z of [-4.47, -.95, 1.44]) flat(-6.13, 4.14, z, .41, 2.41, .68, 0xc9c3b5)
    flat(-7.34, 1.37, -.15, .48, 2.74, .46, 0xd4cabb)
    for (let i = 0; i < 15; i++) {
      const y = .18 + .17 * i, z = -4.7 + i * .241
      flat(-7.47, y - .055, z, 1.57, .20, .27, 0xbdb9af)
      if (i % 2 === 0) flat(-6.69, y + .46, z, .031, .91, .027, 0x4c4941)
    }
    const railLength = Math.hypot(3.36, 2.38)
    a.part('cylinder', [-6.69, 2.28, -3.02], [.065, railLength, .067], 0xa58152, 0, -Math.atan2(3.36, 2.38))
    flat(-7.40, .56, 4.66, 1.39, 1.12, 1.10, 0xad7544)
    flat(-7.40, 1.14, 4.66, 1.48, .075, 1.21, 0xc3b6a2)
    flat(-7.38, 1.32, 4.61, .085, .29, .55, ink)
    plant(a, -7.55, 0, 2.45, 1.12, 0xac8052)
    for (const z of [1.21, 2.72, 4.24]) b.push(box([-7.81, 2.54, z], [.56, .022, .24], 0xf3cb7d, 0, true))
    for (let i = 0; i < 4; i++) a.label([glassX + .057, .39 + (i >> 1) * .49, -4.56 + i % 2 * .44], .417, .47, turn, (ctx, w, h) => {
      ctx.fillStyle = ['#8dba8b', '#e7e6d9', '#eceade', '#e57533'][i]; ctx.fillRect(0, 0, w, h); fpt(ctx, 124, 35, 42)
      words(ctx, ['FPT', 'LỄ HỘI', 'ALPHA', 'SẮC MÀU'][i], 22, 161, 68, '#2c4c43', 800, 294)
      for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? '#ebb76b' : '#657850'; ctx.fillRect(22 + (k % 3) * 101, 224 + Math.floor(k / 3) * 63, 86, 50) }
    })
    glazing(b, a, 10.56, -.5, 8.18, [.025, 2.12, 2.73, 4.34, 4.72], 8, -turn, frame)
    flat(10.82, 2.61, -.5, .57, .24, 8.18, 0xc8baaa)
    flat(10.96, 2.32, -3.39, .25, 4.65, 1.15, 0xb7b2a4)
    flat(8.19, -.173, -6.53, 5.12, .19, .54, 0xb7aa9e)

    // A soft reflected sky on the glazing leaves the actual modeled stairs and desk visible.
    const reflection = canvasTexture(256, 128, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#92aebbb0'); sky.addColorStop(.44, '#bbc8c4c0')
      sky.addColorStop(.71, '#8a986a27'); sky.addColorStop(1, '#b2babc37')
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#97b5c7bd'
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 76); ctx.lineTo(121, 54); ctx.lineTo(72, 0); ctx.fill()
      ctx.fillStyle = '#9bb4c3a0'
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w - 54, 0); ctx.lineTo(w - 101, 61); ctx.lineTo(w, 80); ctx.fill()
      const random = seeded(615)
      for (let i = 0; i < 50; i++) {
        const x = random() * w, y = 74 + random() * 25
        ctx.fillStyle = i % 3 ? '#39452d3d' : '#5764504f'
        ctx.beginPath(); ctx.ellipse(x, y, 2 + random() * 11, 1.1 + random() * 3.6, -.3, 0, Math.PI * 2); ctx.fill()
      }
    })
    const reflectiveFilm = tintWindowView(new T.MeshBasicMaterial({
      map: reflection, transparent: true, opacity: .38, depthWrite: false, toneMapped: false,
    }))
    const glazedFace = new T.Mesh(new T.PlaneGeometry(11.92, 5.4), reflectiveFilm)
    glazedFace.position.set(glassX + .021, 2.74, 1.16); glazedFace.rotation.y = turn
    const glazedEnd = new T.Mesh(new T.PlaneGeometry(3.96, 5.4), reflectiveFilm)
    glazedEnd.position.set(-7.67, 2.74, 7.151)
    art.add(glazedFace, glazedEnd)

    const rand = seeded(252), blooms = [0xfff6e7, 0xe0a1a7, 0xf2b9db, 0xe7c795, 0xed8b26]
    for (const z of beds) {
      a.part('ball', [5.37, .12, z], [1.14, .24, 2.44], 0x3e5b2d)
      for (let i = 0; i < 48; i++) {
        const px = 5.37 + (rand() - .5) * 1.04, pz = z + (rand() - .5) * 2.32, y = .23 + rand() * .30
        a.part('ball', [px, y * .57, pz], [.18, .13, .23], i % 2 ? 0x4a7738 : 0x758747, i)
        a.part('ball', [px, y, pz], [.123, .074, .113], blooms[i % 4], i)
        a.part('ball', [px - .026, y + .029, pz], [.042, .044, .040], 0xe4bf73)
      }
      for (let i = 0; i < 8; i++) {
        const pz = z + (i - 3.5) * .31, x = 5.48 + (rand() - .5) * .34, y = .62 + rand() * 1.17
        a.part('cylinder', [x, y * .49, pz], [.021, y, .024], 0x566d39, 0, (i % 3 - 1) * .14, .15)
        a.part('ball', [x + .04, y * .58, pz + .086], [.083, .071, .28], 0x658c48, 0, .63)
        for (let j = 0; j < 6; j++) {
          const t = j * Math.PI / 3
          a.part('ball', [x - .082, y + Math.cos(t) * .16, pz + Math.sin(t) * .16], [.105, .21, .13], blooms[(i + 4) % blooms.length], 0, t, .16)
        }
        a.part('ball', [x - .14, y, pz], [.113, .15, .14], i % 2 ? 0xeeba6c : 0xe3ad86)
      }
    }
    for (const x of pots) {
      flat(x, .16, 6.14, .835, .32, .623, 0x337866)
      flat(x, .32, 6.14, .86, .041, .643, 0x536948)
      a.label([x, .162, 5.823], .82, .317, Math.PI, (ctx, w, h) => {
        ctx.fillStyle = '#287788'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#be771e'
        ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * .68); ctx.lineTo(w, h * .03); ctx.lineTo(w, h * .55); ctx.lineTo(w * .37, h); ctx.fill()
        ctx.fillStyle = '#3a7b37'; ctx.beginPath(); ctx.moveTo(w * .38, h); ctx.lineTo(w, h * .54); ctx.lineTo(w, h); ctx.fill()
      })
      for (let i = 0; i < 17; i++) {
        const t = 2.4 * i, radius = Math.sqrt(i / 17)
        a.part('faceted', [x + Math.cos(t) * radius * .445, .60 - radius * .08, 6.14 + Math.sin(t) * radius * .30], [.33, .26, .32], [0x35492a, 0x4c6234, 0x607346][i % 3])
      }
    }

    exterior.push(
      box([0, -.39, 0], [98, .29, 83], 0xa09b90),
      box([0, -.274, -13.4], [57, .08, 16.4], 0x969088),
      box([0, -.255, 11], [55, .11, 8.4], 0x888883),
      box([0, -.23, 18.2], [50, .16, 5.15], 0x818e57),
      box([0, -.23, -24], [64, .17, 9.35], 0x8b955b),
      box([0, -.191, 15.8], [49, .08, .18], 0xccc2ac),
      box([1.8, -.16, 19.22], [23, .23, 1.41], 0xc2b9a4),
    )
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.03) * 3.72 + (i % 2) * .17, z = 16.8 + i % 2 * .48, h = 6.88 + i % 3 * .58
      a.model('tree-palm-near', { x, y: -.15, z, size: h, yaw: i * 2.4 }, () => tree(a, x, -.15, z, h, true, i + 13))
    }
    for (let i = 0; i < 33; i++) {
      const across = i < 24, x = across ? -38 + i * 3.05 : 15 + rand() * 8.4, z = across ? -18 - rand() * 13 : -13.8 + (i - 24) * 4.1
      const h = 4.3 + rand() * 4.6
      a.model('tree-canopy-near', { x, y: -.2, z, size: [h * 1.17, h, h * 1.17], yaw: i * 2.4 }, () => tree(a, x, -.2, z, h, false, i * 13))
    }
    for (const [x, z, w, h] of [[2.85, 43.3, 3.1, 9.1], [-6.8, 34.1, 9.5, 4.3], [7.37, 33.2, 8.3, 5.4]]) {
      exterior.push(box([x, h / 2, z], [w, h, 4.8], 0x9caaa9))
      for (let y = .65; y < h; y += .87) exterior.push(box([x, y, z - 2.41], [w * .94, .23, .029], 0xacb8b4))
    }
    a.model('alpha-letters', { x: 1.8, y: -.01, z: 19.22, yaw: 0, size: .86 }, () => {
      a.label([1.8, .52, 19.2], 22.4, 1.04, Math.PI, (ctx, w, h) => {
        ctx.translate(w, 0); ctx.scale(-1, 1); words(ctx, 'FPT UNIVERSITY', 4, h * .5, h * .7, '#cf6c26', 900, w - 8)
      })
    })
    a.model('orange-shuttle', { x: -10.9, y: -.21, z: -20.3, yaw: turn, size: .92 }, () => {
      a.exterior('ball', [-10.9, .39, -20.3], [3.98, .56, 1.56], 0xc87736)
      a.exterior('ball', [-10.9, 1.51, -20.3], [3.85, .26, 1.49], 0xd5c6a9)
      a.exterior('glass', [-10.90, .99, -20.3], [3.74, 1.0, 1.41], 0x73868c)
      for (const dx of [-1.31, 1.36]) for (const dz of [-.64, .64]) {
        a.exterior('cylinder', [-10.9 + dx, .18, -20.3 + dz], [.52, .20, .52], 0x45413c, 0, Math.PI / 2)
      }
    })
    exterior.push(box([7.1, .57, -22.5], [.36, 1.63, .49], 0xc16d37))
    exterior.push(box([7.1, .66, -22.2], [.32, 1.20, .09], 0x565953))

    const wheels: [number, number][] = []
    for (let i = 0; i < 5; i++) {
      const x = 6.87 + i * .45, z = -4.81 - i * .107
      wheels.push([x, z - .38], [x, z + .38])
      const color = i % 2 ? 0xd67f23 : 0x535a55
      a.part('cylinder', [x, .41, z + .21], [.026, .48, .027], color, 0, .72)
      a.part('cylinder', [x, .45, z - .18], [.032, .44, .029], color, 0, -.83)
      a.part('cylinder', [x, .56, z], [.028, .48, .028], color, 0, Math.PI / 2)
      a.part('cylinder', [x, .50, z - .35], [.022, .47, .024], 0x57514b, 0, .13)
      a.part('ball', [x, .65, z + .23], [.10, .04, .19], 0x2c2c2b)
    }
    art.add(instanceBatch(new T.TorusGeometry(.235, .017, 5, 14), new T.MeshLambertMaterial({ color: 0x403d37 }), wheels, (pose, [x, z]) => {
      pose.position.set(x, .244, z); pose.rotation.y = turn
    }))
    const paving = canvasTexture(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#777168'; ctx.fillRect(0, 0, w, h)
      for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) {
        const tone = 134 + Math.floor(rand() * 23)
        ctx.fillStyle = `rgb(${tone + 7},${tone + 1},${tone - 4})`
        const x = i * w / 4 + (j % 2) * w / 8, y = j * h / 8
        ctx.fillRect(x + .8, y + .8, w / 4 - 1.5, h / 8 - 1.5)
      }
    })
    paving.wrapS = paving.wrapT = T.RepeatWrapping; paving.repeat.set(42, 14)
    const plaza = new T.Mesh(new T.PlaneGeometry(44, 14.7), tintWindowView(new T.MeshLambertMaterial({ map: paving })))
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, -.086, -13.96); art.add(plaza)
    exteriorSky(art)
    a.floor(width, depth, pave, 2048)
    const ambient = new T.HemisphereLight(0xe1e9ee, 0xd6cabe, 2.14)
    const sun = new T.DirectionalLight(0xffc17e, 2.10); sun.position.set(3.8, 3.1, -23)
    const opaque = b.filter(part => !part.emissive), fixtures = b.filter(part => part.emissive)
    room.root.add(art, ambient, sun, instanceRoomBoxes(opaque), instanceRoomBoxes(fixtures, true),
      instanceRoomBoxes(exterior, tintWindowView(new T.MeshLambertMaterial())))
    return a.complete(room)
  },
})
