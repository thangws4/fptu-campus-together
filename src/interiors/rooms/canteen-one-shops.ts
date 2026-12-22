import { cafeChairs, coffeeColumn, lakeFreezer, type CanteenHall } from '../../world/canteen-halls.ts'
import type { Decor, XYZ } from './service-shared.ts'

const doorWidth = { mart: 1.72, salon: 1.38, meditation: 1.18, coffee: 0 } as const

function highlandsMark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const x = w / 2, y = h / 2, r = w * .461
  ctx.fillStyle = '#7a261d'; ctx.strokeStyle = '#fff0c4'; ctx.lineWidth = 9
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.stroke()
  ctx.strokeStyle = '#e5b779'; ctx.lineWidth = 4
  ctx.beginPath(); ctx.ellipse(x, y, r * .69, r * .48, -.33, 0, 6.283); ctx.stroke()
  ctx.strokeStyle = '#ffe2a5'; ctx.lineWidth = 12; ctx.lineCap = 'round'
  for (const off of [-21, 12, 44]) {
    ctx.beginPath(); ctx.moveTo(x - 123, y + 45 + off)
    ctx.bezierCurveTo(x - 55, y - 40 + off, x + 16, y - 61 + off, x + 124, y - 64 + off); ctx.stroke()
  }
  ctx.fillStyle = '#fff0ce'; ctx.font = 'bold 46px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  for (const [text, start, delta, reverse] of [['HIGHLANDS', -.78, .195, false], ['COFFEE', -.53, .21, true]] as const) {
    for (let i = 0; i < text.length; i++) {
      const a = start + i * delta, d = r * .814
      ctx.save(); ctx.translate(x + Math.sin(a) * d, y + (reverse ? 1 : -1) * Math.cos(a) * d)
      ctx.rotate(reverse ? -a : a); ctx.fillText(text[i], 0, 0); ctx.restore()
    }
  }
}

/** Shopfronts along the Căng tin 1 hall: the open Highlands counter and the doors of the enclosed shops. */
export function renderCanteenOneShops(m: Decor, { fronts, cafeTables, walls, size: [w, d] }: CanteenHall) {
  // The orange four-tops occupy the middle bay. Long red runs continue towards the lake.
  for (const [x, z] of cafeTables) {
    m.shape('cylinder', [x, .744, z], [1.02, .052, 1.02], 0xd6d0bc)
    m.box([x, .365, z], [.075, .73, .075], 0x858681, Math.PI / 4)
    m.box([x, .022, z], [.5, .044, .5], 0x737572, Math.PI / 4)
    for (const [dx, dz] of cafeChairs) {
      const cx = x + dx * .78, cz = z + dz * .78
      m.shape('canteen-chair', [cx, 0, cz], [1, 1, 1], 0xe76c20, Math.atan2(-dx, -dz))
      // Two bars cross under the seat from corner to opposite foot, half the cost of four legs.
      for (const a of [-1, 1]) m.span([cx + a * .15, .458, cz + .15], [cx - a * .22, .025, cz - .22], .023, 0x929798)
    }
  }
  const [fx, fz] = lakeFreezer
  m.box([fx, .46, fz], [.74, .86, 1.76], 0xc6cccc)
  for (const side of [-1, 1]) {
    m.box([fx, .91, fz + side * .44], [.76, .045, .86], 0xe4e6e2)
    m.box([fx + .31, .951, fz + side * .44], [.046, .046, .24], 0x909391)
  }
  for (let i = 0; i < 7; i++) m.box([fx + .377, .15 + i * .034, fz - .55], [.012, .013, .47], 0x747b7b)
  // Thin grout of the 0.6 m floor tiles, laid diagonally to the rows (pano82D/86D), clipped to the dining floor.
  const [left, right, near, far] = [-w / 2 + .5, w / 2 - .5, fronts[0].z + .2, d / 2 - 2.1]
  for (const sign of [-1, 1]) {
    // Lines z = c + sign·x, 0.6·√2 apart in c, clipped to the rectangle.
    const [first, last] = sign > 0 ? [near - right, far - left] : [near + left, far + right]
    for (let c = Math.ceil(first / .85) * .85; c < last; c += .85) {
      const x1 = Math.max(left, sign > 0 ? near - c : c - far), x2 = Math.min(right, sign > 0 ? far - c : c - near)
      if (x2 - x1 < .1) continue
      const x = (x1 + x2) / 2
      m.box([x, .002, c + sign * x], [.009, .003, (x2 - x1) * Math.SQRT2], 0x707271, sign * Math.PI / 4)
    }
  }
  // The front arcade and cross-aisles are continuous, dark tile bands in 82F/B and 86R.
  const [cx, cz] = coffeeColumn
  for (const z of [-.98, 14.96]) m.box([10.6, .009, z], [20, .006, .42], 0x454443)
  m.box([(cx + 20.6) / 2, .009, cz], [20.6 - cx, .006, .42], 0x454443)
  m.box([cx, .009, (cz + 24.96) / 2], [.42, .006, 24.96 - cz], 0x454443)
  m.box([6.45, .009, 6.96], [.42, .006, 17.28], 0x454443)
  // Blank white walls between the fronts; pano86F shows the red hose cabinet beside the salon.
  for (const wall of walls) m.box([wall.x, 1.75, wall.z - wall.depth / 2], [wall.width, 3.5, wall.depth], 0xe6e5df)
  const salon = fronts.find(front => front.kind === 'salon')
  if (salon) {
    const x = salon.x - salon.width / 2 - .95
    m.box([x, 1.35, salon.z + .05], [.52, .78, .1], 0xb3262a)
    m.box([x, 1.35, salon.z + .103], [.42, .66, .008], 0xd8d2c4)
  }

  for (const front of fronts) {
    const { x, z, width, yaw, depth, kind } = front, half = width / 2, c = Math.cos(yaw), s = Math.sin(yaw)
    const at = (u: number, y: number, v = 0): XYZ => [x + c * u + s * v, y, z - s * u + c * v]
    const warm = kind === 'coffee' || kind === 'meditation', back = warm ? 0x9e7449 : 0xdad9ce
    const color = kind === 'mart' ? 0xaa2426 : kind === 'coffee' ? 0x42403d : kind === 'salon' ? 0x292625 : 0xa98856
    const frame = kind === 'mart' ? 0x979f9d : kind === 'meditation' ? 0x775933 : 0x494d4b
    m.box(at(0, .057, -depth / 2), [width + .04, .11, depth + .02], warm ? 0xa98153 : 0xc8cccb, yaw)
    const displayDepth = kind === 'coffee' ? 2.05 : 1.63
    m.box(at(0, 1.64, -displayDepth), [width, 3.3, .10], back, yaw)
    m.box(at(0, 1.64, -depth), [width, 3.3, .10], back, yaw)
    m.box(at(0, 3.3, -depth / 2 - .08), [width, .16, depth], 0xe2d9c6, yaw)
    for (const side of [-1, 1]) m.box(at(side * (half - .035), 1.68, -depth / 2), [.12, 3.34, depth], frame, yaw)
    const [signY, signHeight] = kind === 'coffee' ? [3.78, 1.94] : kind === 'mart' ? [3.64, 2.13] : [3.09, .72]
    m.box(at(0, signY, -.02), [width, signHeight, .15], color, yaw)
    m.glow(at(0, 2.57, -.48), [width - .26, .032, .09], warm ? 0xffd095 : 0xedfcff, yaw)
    if (kind === 'mart') {
      m.sign(at(0, signY, .061), width - .14, 2.06, (ctx, w, h) => {
        ctx.fillStyle = '#ae2124'; ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = '#f9ddd1'; ctx.lineWidth = 2; ctx.strokeRect(4, 5, w - 8, h - 10)
        ctx.font = 'bold 114px Georgia'; ctx.fillStyle = '#fff5df'; ctx.fillText('AnViet', w * .085, h * .64, w * .49)
        ctx.font = 'italic bold 82px Georgia'; ctx.fillStyle = '#fbc758'; ctx.fillText('Mart', w * .55, h * .59, w * .22)
        ctx.strokeStyle = '#fbc758'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(w * .55, h * .66); ctx.lineTo(w * .76, h * .66); ctx.lineTo(w * .80, h * .40); ctx.stroke()
        ctx.font = 'bold 24px sans-serif'; ctx.fillStyle = '#ffe9cc'; ctx.fillText('SIÊU THỊ  ·  SMART MART FOR YOUNG STUDENTS', w * .087, h * .85, w * .85)
      }, yaw)
      const tones = [0xeba52a, 0xb94437, 0x679a64, 0x4195b2, 0xdfc453, 0x966a95]
      for (const middle of [-half * .67, -half * .25, half * .20, half * .64]) {
        const span = width * .192
        for (const u of [middle - span / 2, middle + span / 2]) m.box(at(u, 1.1, -1.26), [.055, 2.05, .49], 0x78858a, yaw)
        for (let level = 0; level < 5; level++) {
          const y = .34 + level * .35
          m.box(at(middle, y, -1.25), [span, .044, .48], 0xdadbd4, yaw)
          m.box(at(middle, y, -1.005), [span, .051, .032], 0x3e749a, yaw)
          for (let i = 0; i < 10; i++) {
            const u = middle + span * ((i + .5) / 10 - .5), h = .17 + ((i + 3 * level) % 4) * .031
            m.box(at(u, y + h * .5 + .028, -1.17 - (i % 2) * .07), [span / 11.2, h, .205], tones[(level * 3 + (i >> 1)) % tones.length], yaw)
          }
        }
      }
      m.box(at(half - 1.1, .48, -.48), [1.86, .94, .64], 0xc43834, yaw)
      m.box(at(half - 1.1, .99, -.48), [1.90, .08, .66], 0x4a4e50, yaw)
      m.box(at(half - 1.23, 1.17, -.51), [.34, .26, .15], 0x3b4345, yaw)
      m.glow(at(half - 1.23, 1.18, -.427), [.25, .16, .017], 0x91b6b9, yaw)
      m.box(at(-half + .58, .99, -.64), [.93, 1.96, .74], 0xe0e6e4, yaw)
      m.box(at(-half + .58, 1.03, -.255), [.77, 1.47, .041], 0x527487, yaw)
      for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) m.box(at(-half + .29 + j * .113, .425 + i * .267, -.224), [.079, .165, .033], tones[(i + j) % tones.length], yaw)
    } else if (kind === 'coffee') {
      // Pano86L: the round mark sits over the middle of the fascia (-52.8°).
      m.sign(at(-.1, 4.23, .063), 1.22, 1.22, highlandsMark, yaw, false)
      m.box(at(0, 2.73, -.98), [width - .2, .12, 1.85], 0xc78a45)
      for (let i = -2; i <= 2; i++) {
        m.glow(at(i * 1.02, 2.65, -.3), [.19, .034, .15], 0xffdf9c)
        m.box(at(i * 1.02, 1.42, -2), [.99, 1.68, .025], 0x5b3824)
      }
      m.box(at(0, .55, -.52), [width - .64, 1.1, .80], 0xb88d58, yaw)
      m.box(at(0, 1.13, -.54), [width - .57, .072, .88], 0x3d3b36, yaw)
      m.label(at(0, .58, -.104), 2.6, .56, 'PHA PHIN', 'CÀ PHÊ TRUYỀN THỐNG', '#b68125', '#f9dd9e', yaw)
      for (let i = 0; i < 8; i++) m.box(at(-1.21 + .185 * i, 1.32, -.34), [.164, .30, .121],
        [0xb13924, 0xe4b345, 0xad5139, 0x83543c][i % 4])
      m.espresso(x + 1.2, z - .58, 1.16)
      m.pastryCase(x - 1.97, z - .41, 1.12, 1.16, .60)
      for (let i = -1; i <= 1; i++) {
        m.label(at(i * 1.50, 2.31, -1.84), 1.46, .64, i ? (i < 0 ? 'PHIN' : 'TRÀ') : 'MENU', 'HIGHLANDS COFFEE', '#37342c', '#ffdb9e')
      }
      for (const y of [1.40, 1.65, 1.91]) {
        m.box(at(-1.8, y, -1.70), [1.94, .045, .32], 0xab793e, yaw)
        m.bottles(x - 1.8, y + .026, z - 1.6, 9, .176, [0xb87a36, 0xc64635, 0x87956a, 0xe8cf9c], .72)
      }
    } else if (kind === 'salon') {
      m.label(at(0, 3.09, .068), width - .18, .60, 'HAIR SALON & NAILS', 'TÓC · MÓNG', '#322c28', '#f9e6c4')
      for (const side of [-1, 1]) {
        const u = side * 4.12
        m.box(at(u, 1.62, -1.56), [1.67, 1.13, .064], 0xbac5c4)
        m.box(at(u, .86, -1.27), [1.96, .095, .50], 0xa2714b)
        m.chair(x + u, z - .54, Math.PI, 0x343737, 'salon')
      }
      m.box(at(-1.71, .69, -.94), [1.53, 1.02, .50], 0x97704c)
      m.box(at(-1.71, 1.71, -1.46), [1.12, .87, .046], 0xbac5c4)
      m.chair(x - 1.68, z - .49, Math.PI, 0x343737, 'salon')
      for (const y of [.51, .84, 1.15, 1.47, 1.79, 2.10]) {
        m.box(at(1.78, y, -1.26), [1.34, .063, .37], 0x966f4e)
        m.bottles(x + 1.78, y + .04, z - 1.13, 8, .151, [0xa45c85, 0x546b85, 0xe6dac8, 0x9fabb1], .83)
      }
      for (const u of [-1.78, 1.78]) m.glass(at(u, .47, .011), [1.56, .63, .015], yaw, .45, 0xe5e4d6)
    } else {
      m.label(at(0, 3.11, .066), width - .2, .48, 'PHÒNG THIỀN', 'XIN GIỮ YÊN LẶNG', '#916e45', '#fff6de', yaw)
      // A shoji screen inside the white door bay.
      const screen = width - .3
      m.box(at(0, 1.41, -1.40), [screen, 2.46, .071], 0xe4d7b7, yaw)
      for (let i = 0; i <= 6; i++) m.box(at(screen * (i / 6 - .5), 1.41, -1.34), [.037, 2.42, .040], 0xa37e47, yaw)
      for (let i = 0; i < 7; i++) m.box(at(0, .26 + i * .39, -1.34), [screen, .038, .041], 0xa37e47, yaw)
    }
    if (kind !== 'coffee') {
      m.layoutWindow(x, z, width - .135, .15, 2.56, yaw, kind === 'mart' ? 8 : kind === 'meditation' ? 1 : 4, frame, true)
      m.box(at(0, .027, .27), [1.59, .040, .45], kind === 'mart' ? 0x525d5a : 0x655f50, yaw)
      const door = doorWidth[kind]
      m.glass(at(0, 1.30, -.045), [door, 2.45, .035], yaw, .25, 0x567474)
      for (const side of [-1, 1]) m.box(at(side * (door / 2 + .025), 1.31, .002), [.052, 2.48, .09], frame, yaw)
      m.box(at(0, 2.55, .002), [door + .10, .075, .09], frame, yaw)
      m.box(at(door * .30, 1.27, .055), [.035, .16, .035], 0xd8b76c, yaw)
      m.label(at(0, 2.19, .075), Math.min(door - .16, 1.42), .22, `VÀO ${kind === 'mart' ? 'SIÊU THỊ' : kind === 'salon' ? 'SALON' : 'PHÒNG THIỀN'}`, '', '', '#f4e7c8', yaw)
    }
  }
}
