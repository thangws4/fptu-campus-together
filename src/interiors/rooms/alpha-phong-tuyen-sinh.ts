import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { box, campusIllustration, createArt, downlights, fpt, glazing, officeChair, orange, plant, pointLight, pulls, sit, sofa, tableRound, tiles, tree, white, words } from './alpha-public-shared.ts'

const w = 13, d = 10, h = 3.35
const row = [-4.55, -3.31, -2.07, -.83, .41]
const wing = [-3.4, -2.29, -1.18]
const gray = 0x575b60
const sideTable = [-.96, 3.0, .55, .57] as const
const orangeBay = { x: 5.29, z: 4.43, width: 2.32 }
const seats = [
  ...row.map((x, i) => ({
    ...sit(`tu-van-${i + 1}`, 'Ghế tư vấn tuyển sinh', x, .42, Math.PI), stand: [x, 1.19] as const,
  })),
  ...wing.map((z, i) => ({
    ...sit(`tu-van-${i + 6}`, 'Ghế tư vấn tuyển sinh', 3.53, z, -Math.PI / 2), stand: [4.3, z] as const,
  })),
  ...[-.72, 0, .72].map((dx, i) => ({
    ...sit(`cho-phai-${i + 1}`, 'Sofa chờ', orangeBay.x + dx, orangeBay.z, Math.PI),
    stand: [Math.min(orangeBay.x + dx, 5.76), orangeBay.z - .85] as const,
  })),
  ...[-.25, 1, 2.25, 3.50].map((x, i) => sit(`cho-kinh-${i + 1}`, 'Băng sofa cạnh kính', x, 4.43, Math.PI, .85)),
  ...[1.4, 2.3, 3.2].map((z, i) => sit(`cho-tv-${i + 1}`, 'Sofa dưới TV', -5.73, z, Math.PI / 2, .85)),
]
const layout = {
  id: 'alpha-phong-tuyen-sinh', name: 'Phòng tuyển sinh', building: 'alpha', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]],
  colliders: [centered(-1.86, -.91, 6.47, 1.28, .93), centered(2.26, -2.78, 1.65, 3.91, .93),
    ...row.flatMap(x => [centered(x, .42, .56, .6, 1.03), centered(x, -1.99, .56, .60, 1.03)]),
    ...wing.flatMap(z => [centered(3.53, z, .6, .55, 1.03), centered(1.23, z, .6, .55, 1.03)]),
    centered(orangeBay.x, orangeBay.z, orangeBay.width, .86, .94), centered(1.62, 4.43, 5.02, .86, .94),
    centered(-5.73, 2.3, .86, 2.74, .94), centered(4.25, 1.92, .58, .58, .61), centered(-4.19, 3.55, .58, .58, .61),
    centered(sideTable[0], sideTable[1], sideTable[3], sideTable[3], sideTable[2]),
    centered(6.33, 3.22, .34, 1.76, 3.16), centered(5.91, -4.48, .6, .56, 1.35), centered(-5.7, -3.5, .6, .59, 1.25)],
  spawn: { at: [5.22, -2.72], yaw: -1.91 }, exit: { at: [5.09, -4.35], range: 1.25 }, seats,
  infoSpots: [
    infoSpot({ id: 'admissions-counter', name: 'Đảo tư vấn tuyển sinh', group: 'Phòng tuyển sinh', at: [-1.94, 1.45], icon: 'i', description: 'Khách ngồi phía ngoài đảo quầy trắng; các trạm có ghế xoay, màn hình hoặc máy tính xách tay để trao đổi thông tin tuyển sinh Đại học FPT.', range: 1.7 }),
    infoSpot({ id: 'admissions-dream', name: 'Dream of Innovation', group: 'Phòng tuyển sinh', at: [4.4, -1.08], icon: 'F', description: 'Dòng chữ “TRƯỜNG ĐẠI HỌC FPT / DREAM OF INNOVATION” trên vách kính đen là điểm nhận diện của phòng tư vấn.', range: 1.45 }),
    infoSpot({ id: 'admissions-wait', name: 'Khu chờ cạnh cửa kính', group: 'Phòng tuyển sinh', at: [.8, 3.27], icon: '●', description: 'Các mô-đun sofa xám và cam đặt sát vách, chừa trục giao thông đến hành lang. Nhìn lên có thể thấy dải LED cong chạy qua lưới trần xanh than.', range: 1.7 }),
  ],
} satisfies RoomLayout

export const alphaPhongTuyenSinh = defineRoom({
  ...layout,
  async build() {
    const [T, { buildRoom, exteriorSky, floorFixtureReflection }] = await Promise.all([import('three'), import('../builder.ts')])
    const art = new T.Group(), a = await createArt(T, art)
    const b = [
      box([-1.86, .45, -.91], [6.45, .81, 1.15], 0x64686b), box([-1.86, .865, -.91], [6.47, .115, 1.28], white),
      box([2.26, .45, -2.78], [1.58, .81, 3.79], 0x666a6d), box([2.26, .865, -2.78], [1.65, .115, 3.91], white),
      box([-1.86, .4, -.294], [6.43, .6, .045], 0xb5b5ac), box([3.05, .4, -2.78], [.045, .6, 3.77], 0xb5b5ac),
      box([-.21, 1.79, -4.63], [8.77, 2.97, .16], 0x19252e),
      box([.59, 2.33, -4.533], [6.35, 1.31, .04], 0x101922),
      box([4.16, 1.78, -4.33], [.15, 2.96, .68], 0x222d34),
      box([4.04, 2.12, -4.18], [.035, 1.3, .92], 0x39434a),
      box([-3.81, 2.22, -4.534], [.94, .96, .022], 0x58676b),
      box([orangeBay.x, 1.59, 4.94], [2.41, 3.17, .10], 0xd4690d),
      box([orangeBay.x, 1.51, 4.875], [orangeBay.width, 2.48, .056], 0xe78625),
      box([-6.39, 1.85, 2.58], [.17, .99, 1.78], 0x212b31), box([-6.291, 1.86, 2.58], [.045, .91, 1.69], 0x303840),
      box([-6.43, 2.13, -.14], [.065, 1.57, .19], orange), box([-6.42, 1.42, 1.31], [.065, .16, 2.75], orange),
    ]
    const exterior = [box([0, -.14, 8.48], [22, .23, 7.47], 0x61764c), box([0, -.065, 6.17], [15, .12, 1.55], 0x8c8c81)]
    for (const x of [-5.12, -3.8, -2.45, -1.11, .21, 1.36]) b.push(box([x, .40, -.262], [.048, .70, .04], 0xf2ede4))
    for (const z of [-4.65, -3.75, -2.66, -1.59, -.9]) b.push(box([3.087, .4, z], [.04, .70, .038], 0xf2ede4))
    const perforation = (ctx: CanvasRenderingContext2D, sw: number, sh: number) => {
      ctx.fillStyle = '#c6c4bf'; ctx.fillRect(0, 0, sw, sh); ctx.fillStyle = '#65686b'
      for (let y = 8; y < sh; y += 23) for (let x = 4; x < sw; x += 7) ctx.fillRect(x + (y % 2) * 3, y, 2, 6)
    }
    a.label([-1.86, .41, -.265], 6.35, .6, 0, perforation)
    a.label([3.079, .41, -2.78], 3.66, .6, Math.PI / 2, perforation)
    for (const [i, x] of row.entries()) {
      officeChair(b, a, x, .42, Math.PI, 0xe6e2d5)
      officeChair(b, a, x, -1.99, 0, 0x666970)
      b.push(box([x + .46, 1.13, -.96], [.036, .43, .67], 0x92989a), box([x, .942, -.66], [.47, .023, .35], 0xaaa8a0),
        box([x, 1.089, -.84], [.46, .292, .029], i % 2 ? 0xbca58c : 0x353c40), box([x - .34, .969, -.47], [.115, .07, .083], white))
      a.part('cylinder', [x + .33, 1.015, -.58], [.065, .178, .066], 0x8dc8df)
    }
    for (const [i, z] of wing.entries()) {
      officeChair(b, a, 3.53, z, -Math.PI / 2, 0xeae6db); officeChair(b, a, 1.23, z, Math.PI / 2, 0x5b6063)
      b.push(box([2.33, 1.14, z + .45], [.68, .44, .04], 0x8d9699), box([2.69, .956, z], [.34, .052, .49], 0x969d9d),
        box([2.54, 1.12, z], [.04, .325, .5], i % 2 ? 0xa99683 : 0x373e42))
    }
    sofa(b, a, orangeBay.x, orangeBay.z, orangeBay.width, Math.PI, [orange, gray, orange])
    sofa(b, a, 1.62, 4.43, 5.02, Math.PI, [orange, gray, gray, orange])
    sofa(b, a, -5.73, 2.3, 2.74, Math.PI / 2, [gray, orange, gray])
    tableRound(a, 4.25, 1.92, .59, .64); tableRound(a, -4.19, 3.55, .59, .64); tableRound(a, ...sideTable)
    plant(a, 5.91, 0, -4.48, 1.04, white, 6); plant(a, -5.7, 0, -3.5, .9, 0x888376, 10)
    for (let i = 0; i < 11; i++) tree(a, i * 2.09 - 10.5, .04, 7.58 + i % 3 * .75, 3 + i % 3 * .8, false, i + 9)
    glazing(b, a, -1.196, 4.998, 10.55, [.04, 2.36, 3.16], 7, Math.PI, 0x383a38)
    // The glazed return looks into the corridor beside the consultation desks.
    // The east return meets the B-facing glass at the tour's 25° rake.
    glazing(b, a, 6.475, -1.23, 7.14, [.05, 2.39, 3.15], 5, -Math.PI / 2 + Math.PI * 25 / 180, 0x404446)
    exterior.push(box([8.41, -.08, -1.23], [3.86, .15, 7.24], 0x999792),
      box([8.41, 3.17, -1.23], [3.86, .13, 7.24], 0xc4c1b7),
      box([10.31, 1.56, -1.23], [.12, 3.12, 7.24], 0xa5a6a2))
    for (const z of [-4.8, 2.34]) exterior.push(box([8.41, 1.56, z], [3.86, 3.12, .12], 0xadafa9))
    for (const z of [-3.7, -1.88, -.06, 1.76]) {
      exterior.push(box([10.22, 1.19, z], [.09, 2.38, 1.53], 0x484c4f),
        box([10.16, 1.17, z], [.045, 2.31, 1.44], 0x7f8d89),
        box([8.41, 3.09, z], [1.31, .037, .15], white, 0, true))
    }
    plant(a, 7.25, 0, -4.14, 1.23, white, 41)
    plant(a, 7.18, 0, 1.86, 1.08, white, 39)
    b.push(box([6.41, 1.58, 3.22], [.15, 3.16, 1.76], orange),
      box([6.315, 1.54, 3.22], [.04, 2.14, 1.28], 0x504239),
      box([.13, 3.07, -4.05], [8.32, .33, .48], white),
      box([4.05, 3.07, -2.54], [.48, .33, 2.58], white))
    for (const y of [.76, 1.29, 1.82]) {
      b.push(box([6.25, y, 3.22], [.16, .04, 1.23], white), box([6.21, y + .25, 3.66], [.07, .46, .04], orange))
      for (const z of [2.92, 3.34]) b.push(box([6.21, y + .17, z], [.06, .29, .21], white),
        box([6.175, y + .22, z], [.015, .09, .18], 0xcb701f))
    }
    a.label([6.289, 2.37, 3.22], 1.1, .27, -Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#504239'; ctx.fillRect(0, 0, sw, sh)
      words(ctx, 'THÔNG TIN TUYỂN SINH', 24, 202, 114, '#fff5de', 700, sw - 48)
    })
    glazing(b, a, 5.35, -4.973, 1.91, [.04, 2.36, 3.17], 2); pulls(b, 5.35, -4.973)
    b.push(box([5.35, -.07, -6.79], [2.1, .13, 3.8], 0x999997), box([6.34, 1.52, -6.79], [.2, 3, 3.8], 0xbcc0b9), box([4.36, 1.52, -6.79], [.2, 3, 3.8], 0x9f9f99), box([5.35, 1.52, -8.7], [2.12, 3, .17], 0x9daca9))
    for (let i = 0; i < 36; i++) b.push(box([0, h - .085, -4.9 + i * .28], [12.93, .068, .018], 0x3b414e))
    for (let i = 0; i < 46; i++) b.push(box([-6.31 + i * .28, h - .089, 0], [.018, .074, 9.94], 0x3b414e))
    for (const sign of [-1, 1]) {
      b.push(box([sign * 6.30, h - .145, 0], [.39, .29, 10], white), box([0, h - .145, sign * 4.80], [13, .29, .39], white))
    }
    const firstStrip = h - .144, secondStrip = h - .146
    a.ceilingLED([[-6, firstStrip, -1.9], [-3.2, firstStrip, -3.3], [.5, firstStrip, -2.72], [3.88, firstStrip, -.55], [6.1, firstStrip, 2.0]], .071)
    a.ceilingLED([[-4.2, secondStrip, 4.6], [-2.8, secondStrip, 1.56], [-1.85, secondStrip, -.46], [-1.19, secondStrip, -2.64], [.08, secondStrip, -4.6]], .074)
    for (const [x, z, s] of [[2.0, 2.65, 1.42], [3.24, 2.84, 1.25], [4.14, 3.42, 1.01], [-4.52, 2.9, 1.21], [-3.63, 2.85, 1]]) {
      a.part('cylinder', [x, h - .187, z], [s, .24, s], 0xe9e6dd)
      a.part('bulb', [x, h - .314, z], [.31, .021, .31], 0xfff7e4)
      pointLight(T, art, x, h - .39, z, 8, 0xffe7c5)
    }
    a.ceilingLED([[.04, firstStrip, 4.61], [.63, firstStrip, 3.1], [2.35, firstStrip, 2.11], [4.42, firstStrip, 1.82], [6.13, firstStrip, 2.46]], .078)
    downlights(b, a, h - .22, [-6.22, 0, 6.22], [-3.86, .48, 4.2])
    a.label([.59, 2.33, -4.507], 6.21, 1.23, 0, (ctx, sw, sh) => {
      ctx.fillStyle = '#141d27'; ctx.fillRect(0, 0, sw, sh)
      const sheen = ctx.createLinearGradient(0, 0, sw, sh)
      sheen.addColorStop(0, '#7eacc660'); sheen.addColorStop(.32, '#22313d14'); sheen.addColorStop(1, '#6296ac41')
      ctx.fillStyle = sheen; ctx.fillRect(0, 0, sw, sh)
      fpt(ctx, 178, 21, 55); words(ctx, 'Education', 306, 51, 36, '#5da6ef', 750)
      words(ctx, 'TRƯỜNG ĐẠI HỌC FPT', 25, 151, 53, '#f59436', 800, sw - 50)
      words(ctx, 'DREAM OF INNOVATION', 25, 235, 50, '#fffdfa', 800, sw - 50)
    })
    a.label([4.019, 2.33, -4.18], .87, 1.23, -Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#17222c'; ctx.fillRect(0, 0, sw, sh)
      fpt(ctx, sw * .12, sh * .12, sw * .28)
      words(ctx, 'ĐẠI HỌC FPT', 18, sh * .59, 57, '#f59436', 800, sw - 36)
      words(ctx, 'DREAM OF INNOVATION', 18, sh * .78, 38, '#fffdfa', 800, sw - 36)
    })
    a.label([-5.59, 1.69, -4.901], 1.27, 1.55, 0, (ctx, sw, sh) => {
      ctx.fillStyle = '#e4e2d9'; ctx.fillRect(0, 0, sw, sh); campusIllustration(ctx, 0, 70, sw, 303, 1)
      words(ctx, 'KHÁM PHÁ', 21, 412, 34, '#6a812d'); words(ctx, 'ĐẠI HỌC FPT', 21, 462, 41, '#e27720')
    })
    for (const [i, dx] of [-.75, 0, .75].entries()) {
      b.push(box([orangeBay.x + dx, 1.7 - i * .23, 4.763], [.49, .43, .16], 0xb2b4ad, Math.PI))
      a.label([orangeBay.x + dx, 1.7 - i * .23, 4.675], .44, .34, Math.PI, (ctx, sw, sh) => { ctx.fillStyle = '#efece3'; ctx.fillRect(0, 0, sw, sh); words(ctx, 'FPT', 104, 157, 109, '#e78421') })
    }
    exteriorSky(art)
    a.floor(w, d, tiles('#929492', 18, 14))
    const room = buildRoom(layout, { floor: 0x929492, walls: 0xa7aaa5, ceiling: 0x232934, boxes: b, exterior, lights: [], openings: [
      { wall: 'east', from: -4.8, to: 2.34, bottom: 0, top: 3.15 },
      { wall: 'south', from: -6.46, to: 4.08, bottom: 0, top: 3.16 }, { wall: 'north', from: 4.4, to: 6.3, bottom: 0, top: 3.17 },
    ] })
    pointLight(T, art, 1.4, 3.02, .9, 12, 0xe5efff); room.root.add(art,
      floorFixtureReflection(w, -d / 2, d / 2, .011, h - .22,
        [-6.22, 0, 6.22].flatMap(x => [-3.86, .48, 4.2].map(z => [x, z] as const)), 0xfff3e2))
    return a.complete(room)
  },
})
