import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { charcoal, decorate, halfTurn, ivory, metal, quarterTurn, seat, type Decor } from './service-shared.ts'

const chairs = [1.06, 1.85, 2.64, 3.43, 4.22, 5.01, 5.8]
const beds = [-4.76, -2.62]
const cabinet = { x: -6.344, z: -2.03, width: 2.08, depth: .58 }
const lightRows = [-6.34, -4.24, -2.06, .47, 2.8, 5.18, 6.36]
const lightColumns = [-5.61, -2.91, -.22, 2.56, 5.32]
const downlights = lightRows.flatMap(z => lightColumns.map(x => [x, z] as const))
const layout = {
  id: 'dich-vu-phong-y-te', name: 'Phòng y tế', building: 'clinic', floor: 1,
  size: [13.4, 13.6, 3.16], walkable: [[-6.7, -6.8, 6.7, 6.8]],
  colliders: [
    centered(-.04, .63, 5.38, .95, 1.08), centered(.15, -.115, 7.61, .13, 3.1),
    centered(5.34, -.115, 2.72, .18, 3.13), centered(-3.5, .96, .43, .44, 1.32),
    centered(-5.53, 3.68, .72, 2.02, .97), centered(-5.88, 6, .72, .53, .7), centered(5.65, 6.47, .58, .51, .7),
    ...chairs.map(z => centered(6.13, z, .54, .55, .91)),
    ...beds.map(x => centered(x, -4.95, 1.02, 2.34, .97)),
    ...[.58, 1.26, 1.94].map(x => centered(x, -.61, .49, .48, .88)),
    centered(.63, -5.84, 1.8, .63, .83), centered(.7, -6.5, .52, .49, .88), centered(.56, -4.94, .37, .37, .47),
    centered(5.83, -2.08, .55, 1.32, .83), centered(6.12, -2.98, .56, .54, .93),
    centered(cabinet.x + .025, cabinet.z, cabinet.depth + .075, cabinet.width, 1.95), centered(2.9, -6.39, .64, .51, .83),
    centered(4.74, -1.11, .66, .58, 1.05), centered(5.74, -.85, .34, .35, 1.39),
    centered(-3.69, -5.87, .34, .32, 2.14), centered(-5.66, -4.94, .12, 1.25, 2.97, .54),
    centered(-3.59, -5.03, .12, .95, 2.97, .54),
  ],
  spawn: { at: [-.58, 5.13], yaw: halfTurn }, exit: { at: [-.58, 6.39], range: 1.13 },
  seats: [
    ...chairs.map((z, i) => seat(`waiting-${i + 1}`, 'Ghế chờ y tế', [6.13, .47, z], -quarterTurn, [5.41, z], 'sit', .69)),
    ...beds.map((x, i) => seat(`bed-${i + 1}`, 'Giường chăm sóc', [x, .703, -4.94], 0, [x, -3.3], 'lie', .84)),
    ...[.58, 1.26, 1.94].map((x, i) => seat(`folding-${i + 1}`, 'Ghế xếp đỏ', [x, .45, -.61], halfTurn, [x, -1.29], 'sit', .66)),
    seat('desk-chair', 'Ghế góc làm việc', [6.12, .49, -2.98], halfTurn, [5.34, -3.11], 'sit', .76),
    seat('desk-stool', 'Đôn inox', [.56, .47, -4.94], 0, [.56, -4.39], 'sit', .67),
    seat('nurse-chair', 'Ghế bàn làm việc', [.7, .49, -6.5], 0, [1.97, -5.83], 'sit', 1.43),
  ],
  infoSpots: [
    infoSpot({ id: 'medical-reception', name: 'Quầy tiếp nhận y tế', group: 'Khu dịch vụ', at: [-.52, 2.11], icon: '✚', description: 'Quầy gỗ trước vách kính mang chữ Phòng Y tế – Trường Đại học FPT. Hàng ghế gỗ nằm cạnh bảng sơ đồ ở bên phải.', range: 2 }),
    infoSpot({ id: 'medical-ward', name: 'Phòng chăm sóc', group: 'Khu dịch vụ', at: [-2.82, -2.79], icon: '✚', description: 'Sau vách kính là khu chăm sóc với hai giường, rèm xanh và ray riêng. Có thể nằm trên giường trong game.', range: 2 }),
    infoSpot({ id: 'medical-cabinet', name: 'Góc trang bị', group: 'Khu dịch vụ', at: [-5.26, -2.03], icon: '▧', description: 'Tủ thuốc kính cạnh cửa gỗ. Xe dụng cụ inox, bình ôxy và chậu rửa nằm ở các góc phòng chăm sóc.', range: 1.55 }),
  ],
} satisfies RoomLayout

function bed(m: Decor, x: number, z: number, blue: boolean) {
  const enamel = 0xdddfe0, trim = 0x3882be
  m.box([x, .52, z], [.954, .12, 2.13], enamel)
  m.box([x, .635, z], [.925, .14, 2.015], blue ? 0x2360ae : 0xe4e7e4)
  m.shape('pebble', [x, .714, z - .712], [.63, .127, .248], blue ? 0xc9d4db : 0xc8d8de)
  if (!blue) m.box([x, .704, z + .38], [.896, .032, 1.21], 0xeef0ed)
  for (const end of [-1, 1]) {
    const zz = z + end * 1.102
    m.box([x, .646, zz], [1.01, .292, .065], enamel)
    m.box([x, .641, zz + end * .037], [.76, .149, .015], trim)
    m.span([x - .43, .897, zz], [x + .43, .897, zz], .051, enamel, true)
    for (const dx of [-.43, .43]) {
      m.span([x + dx, .143, z + end * .88], [x + dx, .878, zz], .057, enamel, true)
      m.shape('cylinder', [x + dx, .083, z + end * .883], [.179, .116, .181], 0x9da6a9)
      m.shape('cylinder', [x + dx, .09, z + end * .883], [.133, .031, .134], 0x396492)
    }
  }
  for (const dx of [-.477, .477]) {
    m.span([x + dx, .542, z - .48], [x + dx, .858, z - .51], .036, metal, true)
    m.span([x + dx, .858, z - .51], [x + dx, .858, z + .38], .032, metal, true)
    m.span([x + dx, .858, z + .38], [x + dx, .542, z + .39], .036, metal, true)
  }
}

export const phongYTe = defineRoom({
  ...layout,
  async build() {
    const reflection = import('../builder.ts').then(({ floorFixtureReflection }) =>
      floorFixtureReflection(13.4, -6.8, 6.8, .006, 3.11, downlights, 0xf2f7ff))
    const room = await decorate(layout, {
      walls: 0xb8bfbe, ceiling: 0xbabebc,
      openings: [
        { wall: 'south', from: -2.9, to: -1.89, bottom: .84, top: 2.66 },
        { wall: 'south', from: -1.82, to: .66, bottom: 0, top: 2.66 },
        { wall: 'south', from: .76, to: 1.86, bottom: .84, top: 2.66 },
        { wall: 'west', from: 2.52, to: 5.8, bottom: .92, top: 2.68 },
      ],
    }, m => {
      const steel = 0xaeb5b4, cream = 0xc3b5a3, dark = 0x353a3b
      m.surface([0, .004, 0], 13.4, 13.6, 'tile', '#868b90', .725, .725, Math.PI / 4)
      for (const z of [-6.68, 6.67]) m.box([0, .073, z], [13.39, .139, .2], 0x3c4143)
      for (const x of [-6.67, 6.67]) m.box([x, .073, 0], [.061, .139, 13.36], 0x3c4143)
      m.outdoorEdge('south', 6.84, -1.2, 11, 3.65)
      m.outdoorEdge('west', -6.7, 3.33, 6.2, 3.75)
      m.layoutWindow(-.58, 6.781, 2.48, .024, 2.66, halfTurn, 2, dark, true)
      m.layoutWindow(-2.395, 6.782, 1.01, .84, 2.66, halfTurn, 1, dark)
      m.layoutWindow(1.31, 6.782, 1.1, .84, 2.66, halfTurn, 1, dark)
      m.layoutWindow(-6.684, 4.16, 3.28, .92, 2.68, quarterTurn, 3, dark)
      m.label([-.58, 2.817, 6.754], 1.06, .267, 'LỐI RA', 'EXIT', '#326d52', '#faffec', halfTurn)
      m.box([-.58, .011, 6.43], [1.23, .016, .56], 0x427da9)
      m.layoutWindow(.15, -.115, 7.61, .018, 3.1, 0, 5, 0x8b9693)
      m.box([5.34, 1.58, -.115], [2.72, 3.16, .18], 0xd9dbd7)
      for (const y of [1.175, 1.292, 1.412]) m.box([.15, y, -.116], [7.6, .057, .024], 0xdce3df)
      m.boxWood([-.04, .525, .64], [5.38, 1.046, .92], 0xc69b63, '#cba671')
      m.box([-.04, 1.079, .641], [5.48, .078, .987], 0xdac19d)
      for (let i = 0; i < 12; i++) {
        m.box([-.04, .087 + i * .079, 1.101], [5.34, .009, .006], i % 2 ? 0xd5ac78 : 0xb88b5b)
      }
      m.sign([-.17, 2.144, -.059], 2.87, .79, (ctx, w, h) => {
        const colors = ['#176c9e', '#ed781f', '#2d8b52']; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        for (let i = 0; i < 3; i++) {
          ctx.save(); ctx.translate(w * .34 + i * 26, h * .165); ctx.transform(1, -.09, -.21, 1, 0, 0)
          ctx.fillStyle = colors[i]; ctx.fillRect(-12, -15, 24, 30)
          ctx.fillStyle = '#fff'; ctx.font = 'bold 23px sans-serif'; ctx.fillText('FPT'[i], 0, 1); ctx.restore()
        }
        ctx.fillStyle = '#23698e'; ctx.font = 'bold 22px sans-serif'; ctx.fillText('Education', w * .59, h * .181)
        ctx.fillStyle = '#be6836'; ctx.font = 'bold 32px serif'; ctx.fillText('TRƯỜNG ĐẠI HỌC FPT', w * .5, h * .404)
        ctx.fillStyle = '#22648e'; ctx.font = 'bold 47px sans-serif'; ctx.fillText('PHÒNG Y TẾ', w * .5, h * .697)
      })
      m.planter(1.72, .92, .32, 81, 1.12)
      m.box([2.12, 1.249, .89], [.342, .25, .026], 0xa5a6a2)
      m.label([2.12, 1.25, .906], .31, .212, 'TIẾP NHẬN', '', '#efefed', '#526169')
      for (const x of [-1.9, -.64, .53]) {
        m.box([x, 1.237, .236], [.48, .29, .048], charcoal)
        m.box([x, 1.116, .242], [.19, .023, .1], dark)
      }
      m.box([-3.5, .503, .96], [.413, 1.003, .419], 0xf3f3ee)
      m.shape('cylinder', [-3.5, 1.143, .96], [.301, .302, .301], 0x82c3de)
      m.shape('cylinder', [-3.5, 1.3, .96], [.144, .058, .144], 0xa9d1e2)
      m.box([-3.5, .787, 1.18], [.21, .083, .026], 0x3c758d)
      m.box([-5.53, .713, 3.68], [.72, .078, 2.02], 0x6b6e68)
      for (const x of [-5.827, -5.233]) {
        m.span([x, .29, 2.79], [x, .29, 4.57], .029, steel, true)
        for (const z of [2.82, 4.54]) {
          m.span([x, .105, z], [x, .735, z], .038, steel, true)
          m.shape('cylinder', [x, .068, z], [.128, .079, .128], 0x798484)
        }
        m.span([x, .924, 3.04], [x, .924, 3.84], .026, steel, true)
      }
      for (const z of chairs) m.chair(6.13, z, -quarterTurn, 0x977755, 'wood', .47)
      m.sign([6.667, 1.91, 3.95], 2.69, 1.08, (ctx, w, h) => {
        ctx.fillStyle = '#f1ece3'; ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = '#ae4734'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, w - 8, h - 8)
        ctx.fillStyle = '#b54732'; ctx.fillRect(8, 8, w - 16, 37)
        ctx.fillStyle = '#fff4df'; ctx.font = 'bold 23px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SƠ ĐỒ TIẾP NHẬN · PHÒNG Y TẾ', w / 2, 34)
        for (let i = 0; i < 4; i++) {
          const x = i * 124 + 13
          ctx.fillStyle = '#bc604b'; ctx.fillRect(x, 65, 109, 26)
          ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#fff9e8'; ctx.fillText(['CỬA VÀO', 'TIẾP NHẬN', 'KHU CHỜ', 'CHĂM SÓC'][i], x + 55, 83)
          ctx.fillStyle = '#cdccc0'; ctx.fillRect(x, 104, 110, 119)
          ctx.fillStyle = '#737a73'; ctx.fillRect(x + 19, 110 + (i % 2) * 22, 69, 48)
          ctx.fillStyle = '#f0e9db'; ctx.fillRect(x + 28, 120 + (i % 2) * 22, 49, 29)
        }
      }, -quarterTurn)
      m.box([5.65, .062, 6.47], [.47, .123, .44], 0x747f7f)
      m.span([5.65, .092, 6.64], [5.65, 1.18, 6.64], .035, steel, true)
      m.box([5.65, 1.18, 6.62], [.192, .102, .083], ivory)
      for (const [x, z, color] of [[-5.89, 6, 0x329968], [-6.38, 5.99, 0xd6af39], [4.07, -1.3, 0x348d55]] as const) {
        m.box([x, .285, z], [.365, .57, .333], color)
        m.box([x, .577, z], [.405, .085, .37], color)
        m.box([x, .351, z + .171], [.128, .113, .012], ivory)
      }
      m.shape('cylinder', [-6.34, .297, 5.43], [.225, .59, .225], 0xb43128)
      m.span([-6.34, .59, 5.43], [-6.26, .53, 5.56], .032, charcoal, true)

      for (const x of beds) bed(m, x, -4.95, x > -3)
      for (const [i, x] of beds.entries()) {
        const x0 = x - .9, x1 = x + .84, z0 = -6.48, z1 = -3.79, y = 2.95
        m.span([x0, y, z0], [x0, y, z1 - .2], .034, steel, true)
        m.span([x0, y, z1 - .2], [x0 + .17, y, z1], .034, steel, true)
        m.span([x0 + .17, y, z1], [x1 - .17, y, z1], .034, steel, true)
        m.span([x1 - .17, y, z1], [x1, y, z1 - .2], .034, steel, true)
        m.span([x1, y, z1 - .2], [x1, y, z0], .034, steel, true)
        for (const dz of [z0 + .25, z1 - .29]) m.span([x0, y, dz], [x0, 3.154, dz], .022, steel, true)
        for (let j = 0; j < 25; j++) {
          const z = -5.52 + j * (i ? .04 : .05), xx = x0 + Math.sin(j * 1.7) * .024, tone = [0x9ac6d7, 0xa7cbda, 0x85adc1, 0x9fc5d6][j % 4]
          m.box([xx, 1.756, z], [.035, 2.25, .056], tone, j % 2 ? .29 : -.29)
          m.box([xx, 2.846, z], [.035, .117, .056], 0xc3e2e7, j % 2 ? .29 : -.29)
        }
      }
      m.span([-3.69, .08, -5.87], [-3.69, 1.98, -5.87], .039, steel, true)
      m.span([-3.88, 2.02, -5.87], [-3.5, 2.02, -5.87], .024, steel, true)
      m.box([-3.55, 1.819, -5.869], [.102, .24, .052], 0xb9dee2)
      m.span([-3.55, 1.719, -5.868], [-3.55, 1.118, -5.868], .006, 0x91b6be, true)
      for (const dx of [-.15, .15]) m.box([-3.69 + dx, .059, -5.87], [.195, .038, .031], steel)
      for (const x of [.58, 1.26, 1.94]) m.chair(x, -.61, halfTurn, 0xc7483c, 'folding', .45)
      for (const y of [.26, .59, .92]) {
        m.box([4.74, y, -1.11], [.634, .042, .556], steel)
        for (const x of [4.44, 5.04]) for (const z of [-1.363, -.86]) m.box([x, y + .039, z], [.038, .082, .043], 0xbec3c2)
        m.box([4.74, y + .091, -1.15], [.36, .143, .29], y > .75 ? 0xf1efe4 : 0x6e7979)
        m.box([4.74, y + .097, -.999], [.26, .052, .018], y > .75 ? 0x86a9ba : 0x353d40)
      }
      for (const x of [4.44, 5.04]) for (const z of [-1.36, -.86]) m.box([x, .493, z], [.031, .924, .034], steel)
      m.shape('cylinder', [5.74, .594, -.85], [.296, 1.14, .296], 0x2879ad)
      m.shape('cone', [5.74, 1.178, -.85], [.189, .152, .189], 0x2c83b3)
      m.box([5.74, 1.309, -.85], [.163, .134, .077], steel)
      m.shape('cylinder', [5.81, 1.334, -.841], [.095, .053, .097], 0x67a6cb)

      const cabinetAt = (u: number, y: number, v: number) => [cabinet.x + v, y, cabinet.z - u] as const
      const cabinetBox = (u: number, y: number, v: number, w: number, h: number, d: number, color: number) =>
        m.box(cabinetAt(u, y, v), [w, h, d], color, quarterTurn)
      cabinetBox(0, .32, 0, cabinet.width, .64, cabinet.depth, 0xaeb6b5)
      cabinetBox(0, 1.25, -.27, cabinet.width, 1.235, .035, 0x70817f)
      for (const u of [-1.02, 0, 1.02]) cabinetBox(u, 1.255, .277, .047, 1.365, .038, steel)
      for (const u of [-1.02, 1.02]) cabinetBox(u, 1.27, 0, .047, 1.31, cabinet.depth, steel)
      cabinetBox(0, 1.92, 0, cabinet.width, .064, cabinet.depth, steel)
      for (const y of [.664, 1.03, 1.4, 1.78]) {
        cabinetBox(0, y, 0, cabinet.width, .037, .51, steel)
        for (let i = 0; i < 12; i++) cabinetBox(-.96 + i * .17, y + .076 + (i % 3) * .019, .12,
          .11, .128 + (i % 3) * .033, .105, [0xeee7cf, 0x92adb0, 0xb1b979, 0xdfb286][i % 4])
      }
      m.glass(cabinetAt(0, 1.257, .292), [2.06, 1.34, .016], quarterTurn, .22)
      m.shape('cone', [2.9, .357, -6.39], [.208, .716, .18], 0xe7e8e3)
      m.shape('cone', [2.9, .756, -6.39], [.63, .155, .51], 0xe9ece8)
      m.shape('cylinder', [2.9, .836, -6.39], [.511, .021, .402], 0xc3cfce)
      m.span([2.9, .821, -6.553], [2.9, .956, -6.553], .032, steel, true)
      m.span([2.9, .957, -6.553], [2.9, .957, -6.45], .031, steel, true)
      for (const [x, z, yaw] of [[.63, -5.84, 0], [5.83, -2.08, quarterTurn]] as const) {
        m.box([x, .422, z], [1.38, .84, .56], cream, yaw)
        m.box([x, .857, z], [1.81, .062, .66], 0xe0d9c8, yaw)
        m.box([x, 1.077, z], [.334, .221, .039], charcoal, yaw)
        m.box([x, .9, z], [.342, .043, .241], dark, yaw)
      }
      m.chair(.7, -6.5, 0, 0x4d5353, 'folding', .49)
      m.chair(6.12, -2.98, halfTurn, 0x4d5554, 'folding', .49)
      m.cafeTable(.56, -4.94, .375, .47, steel)
      m.boxWood([-.8, 1.08, -6.763], [1.02, 2.16, .059], 0x6d5443, '#7b6559')
      m.box([-.427, 1.04, -6.71], [.046, .089, .08], charcoal)
      m.span([-.8, 2.59, -6.735], [-.8, 2.59, -6.697], .353, 0x5e5751, true)
      m.label([-.8, 2.59, -6.688], .26, .24, '◷', '', '#f5efe5', '#56534f')
      m.boxWood([-6.648, 1.09, -.51], [.88, 2.18, .079], 0x795c46, '#806858', quarterTurn)
      m.box([-6.591, 1.04, -.19], [.069, .112, .053], charcoal)
      m.label([-.8, 2.32, -6.757], .77, .19, 'PHÒNG CHĂM SÓC', '', '#72604e')
      for (const z of [6.55, .36, -.52, -6.54]) m.box([0, 3.035, z], [13.35, .244, .44], 0xd9dad7)
      for (const x of [-6.405, 6.405]) m.box([x, 3.035, 0], [.59, .244, 13.56], 0xd9dad7)
      m.glow([0, 3.085, 6.318], [12.21, .021, .027], 0xf2fcff)
      for (const [x, z] of downlights) m.downlight(x, Math.abs(z) > 6.2 || z === .47 ? 2.904 : 3.127, z)
      m.cassette(1.45, 3.107, 2.22); m.cassette(-1.13, 3.107, -2.81)
      m.point([.98, 2.88, 3.7], 18, 0xf1f9ff, 7.5)
      m.point([-2.38, 2.86, -4.11], 17, 0xf2f8fc, 7.1)
    })
    room.root.add(await reflection)
    return room
  },
})
