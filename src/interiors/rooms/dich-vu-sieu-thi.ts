import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { charcoal, decorate, halfTurn, ivory, metal, quarterTurn } from './service-shared.ts'

const gondolas = [-6.65, -4.12, -1.59, .94, 3.47, 6].map((x, i) => ({ x, z: i === 5 ? -.72 : -.98, d: i === 5 ? 8.73 : 9.25 }))
const checkouts = [[4.23, 6.83], [6.63, 6.83]] as const
const snackRack = { x: 5.51, z: 9.77, width: 4.36, depth: .74 }
const sideRack = { x: -2.83, z: 6.98, width: 5.12, depth: .74 }
const fridges = [-6, -4.56, -3.12]
const layout = {
  id: 'dich-vu-sieu-thi', name: 'Siêu thị AnViet Mart', building: 'service', floor: 1, linkOnly: true,
  size: [17.4, 20.6, 5.38], walkable: [[-8.7, -10.3, 8.7, 10.3]],
  colliders: [
    ...gondolas.map(({ x, z, d }) => centered(x, z, 1.2, d + .92, 2.16)),
    ...checkouts.map(([x, z]) => centered(x, z, 1.22, 2, 1.48)),
    ...fridges.map(x => centered(x, -9.76, 1.4, .87, 2.42)),
    centered(2.45, -9.81, 7.65, .86, 2.08), centered(-6.86, 5.22, .62, .69, .7),
    centered(6.85, 8.92, .53, .59, .68), centered(7.98, -2.0, .8, 9.1, 2.26),
    centered(snackRack.x, snackRack.z, snackRack.width, snackRack.depth, 1.93),
    centered(sideRack.x, sideRack.z, sideRack.width, sideRack.depth, 1.93),
    centered(-1.46, 4.52, .51, .4, .57), centered(-7.49, -6.46, .51, .4, .57),
  ],
  spawn: { at: [1.84, 8.22], yaw: halfTurn }, exit: { at: [1.84, 9.62], range: 1.17 },
  seats: [], infoSpots: [
    infoSpot({ id: 'gondola-mart', name: 'Dãy kệ siêu thị', group: 'Khu dịch vụ', at: [-.25, 3.35], icon: '🛒', description: 'Kệ hai mặt viền xanh, nhiều tầng bánh, mì, gia vị và đồ uống; đầu dãy là các gói hàng trưng bày và giỏ nhựa.', range: 2 }),
    infoSpot({ id: 'checkout-mart', name: 'Quầy thanh toán', group: 'Khu dịch vụ', at: [5.43, 7.5], icon: '▣', description: 'Quầy thu ngân nằm gần lối ra. Trong tour có một màn hình quan sát treo cao phía trên khu này.', range: 2 }),
    infoSpot({ id: 'fridge-mart', name: 'Tủ đồ uống', group: 'Khu dịch vụ', at: [-4.58, -8.3], icon: '❄', description: 'Tủ mát cửa kính có các tầng lon và chai. Các nhãn và hàng hóa được vẽ để minh họa, không phản ánh tồn kho hay giá thực.', range: 2 }),
  ],
} satisfies RoomLayout

export const dichVuSieuThi = defineRoom({
  ...layout,
  build() {
    return decorate(layout, {
      walls: 0xd2d2cb, ceiling: 0xafafaa,
      openings: [
        { wall: 'south', from: -5.45, to: -.23, bottom: .36, top: 2.9 },
        { wall: 'south', from: .53, to: 3.22, bottom: 0, top: 2.96 },
        { wall: 'south', from: 3.35, to: 8.18, bottom: .36, top: 2.9 },
        { wall: 'east', from: -9.83, to: 9.83, bottom: 1.97, top: 4.29 },
      ],
    }, m => {
      const blue = 0x1665a2, shelf = 0xd4d6cf, white = 0xf0e9d6
      const palettes = [
        [0xe4bc29, 0xf1d264, 0xdf8c2a, 0xe8dc93], [0xbc2426, 0xdf5932, 0xeb8337, 0xf1c16c],
        [0x38834a, 0x92ad39, 0xb2bb48, 0x2a7162], [0x277daf, 0x56a7bc, 0xaec8d4, 0x4a4781],
        [0xece4c8, 0xdbb878, 0xae8760, 0xdddfd8], [0xbc7648, 0xba4841, 0xdbbbb5, 0x8e4b86],
      ] as const
      m.surface([0, .003, 0], 17.4, 20.6, 'tile', '#bbbdb9', .69, .69, Math.PI / 4)
      m.box([1.84, .011, 9.5], [2.53, .017, 1.31], 0x454b4a)
      m.layoutWindow(-2.84, 10.281, 5.22, .36, 2.9, halfTurn, 4, charcoal)
      m.outdoorEdge('south', 10.33, -2.84, 5.66, 3.2)
      m.layoutWindow(1.875, 10.288, 2.69, .025, 2.94, halfTurn, 2, charcoal, true)
      m.layoutWindow(5.765, 10.281, 4.83, .36, 2.9, halfTurn, 4, charcoal)
      m.outdoorEdge('south', 10.33, 5.57, 5.3, 3.2)
      m.label([1.84, 3.11, 10.15], 1.15, .24, 'LỐI RA', 'EXIT', '#32634b', '#f5ffeb', halfTurn)
      m.surface([-1.51, 3.16, 0], 14.38, 20.6, 'tile', '#aeb0a7', .69, .69, 0, true)
      m.box([5.72, 3.21, 0], [.18, .24, 20.6], 0xb1b2ac)
      for (let i = 0; i < 9; i++) {
        const z = -9.57 + i * 2.38
        m.box([7.13, 4.07, z], [3.04, .094, .112], metal)
        m.span([5.73, 3.46, z], [8.66, 4.99, z], .083, charcoal)
        m.span([5.73, 4.91, z], [8.66, 4.08, z], .065, charcoal)
      }
      for (const x of [-6.68, -3.91, -.47, 2.26, 4.4, 7.18]) for (const z of [-8.61, -5.15, -1.69, 1.77, 5.23, 8.69]) {
        const y = x < 5 ? 3.147 : 4.02
        m.box([x, y, z], [.635, .054, .635], 0x9fa6a0)
        m.glow([x, y - .034, z], [.581, .018, .581], 0xf9fff7)
      }
      for (const [x, z] of [[-4.76, -5.46], [-1.2, 2.06], [3.61, -4.18], [3.68, 6.74]]) m.fan(x, z, 3.15, 1.34, 3, 0x82aaa0, .29)
      m.layoutWindow(8.68, 0, 19.66, 1.97, 4.29, -quarterTurn, 10, 0x949c97)
      m.outdoorEdge('east', 10.75, 0, 21, 4.9)
      for (const z of [-9, -4.5, 0, 4.5, 9]) m.box([10.2, 2.34, z], [.49, 4.68, .52], 0xd78128)
      m.louver('east', 10.22, 20, 3.39, 4.63, 5)
      m.point([-2.5, 2.95, 4], 9, 0xf4f9ff)
      m.point([2.6, 2.95, -6.2], 19, 0xf4f9ff)

      for (const [i, { x, z, d }] of gondolas.entries()) {
        m.box([x, 1.07, z], [.068, 2.13, d], 0xa9ada8)
        m.box([x, .069, z], [1.17, .137, d + .85], 0x969d99)
        for (const end of [-1, 1]) {
          m.box([x, 1.08, z + end * d / 2], [1.03, 2.16, .052], shelf)
          for (let level = 0; level < 6; level++) {
            const y = .25 + level * .316, e = z + end * (d * .5 + .24)
            m.box([x, y, e], [1.15, .04, .44], shelf)
            m.box([x, y, e + end * .227], [1.16, .043, .018], blue)
            const colors = palettes[(i + level + 1) % palettes.length]
            for (let j = 0; j < 7; j++) {
              const px = x - .469 + j * .153, h = .183 + (j % 3) * .023, col = colors[j % 4]
              m.box([px, y + .019 + h / 2, e], [.133, h, .15], col)
              m.shape('tag', [px, y + .035 + h * .69, e + end * .079], [.094, .037, 1], white, end > 0 ? 0 : halfTurn)
              m.shape('tag', [px, y + .046 + h * .28, e + end * .079], [.066, .042, 1], j % 2 ? 0xe8a451 : 0x9c502b, end > 0 ? 0 : halfTurn)
            }
          }
        }
        for (let level = 0; level < 6; level++) {
          const y = .25 + level * .316
          m.box([x, y, z], [1.12, .038, d], shelf)
          for (const side of [-1, 1]) {
            m.box([x + side * .565, y - .012, z], [.024, .059, d], blue)
            for (let j = 0; j < Math.floor(d / .224); j++) {
              const shade = (i + level + Math.floor(j / 9) + (side > 0 ? 1 : 0)) % palettes.length
              const palette = palettes[level === 5 && j % 9 < 6 ? 0 : level === 3 && j % 11 > 3 ? 1 : shade]
              const pz = z - d / 2 + .109 + j * .225, px = x + side * (.355 + (j % 3) * .011), h = .155 + ((j + level) % 4) * .03
              const product = palette[(Math.floor(j / 3) + level) % 4]
              if ((i + level) % 7 === 1) {
                m.shape('cone', [px, y + .021 + h / 2, pz], [.138, h, .132], product)
                m.shape('cylinder', [px, y + h + .038, pz], [.074, .025, .074], white)
              } else if ((level + i) % 3) {
                m.shape('bag', [px, y + .04 + h / 2, pz], [.22, h, .207], product, (j % 3 - 1) * .115)
              } else m.box([px, y + .03 + h / 2, pz], [.218, h, .203], product)
              m.shape('tag', [px + side * .114, y + h * .65, pz], [.142, .034 + (level % 2) * .025, 1], j % 5 ? white : 0xe4b84b, side * quarterTurn)
              if (j % 3 === 1) m.shape('tag', [x + side * .58, y - .008, pz], [.123, .026, 1], ivory, side * quarterTurn)
            }
          }
        }
      }
      for (const [x, z, title, color] of [[-1.59, 4.145, 'BÁNH QUẾ', '#ba5333'], [.94, 4.145, 'AFC', '#789137'], [3.47, 4.145, 'BÁNH GẠO', '#b58728']] as const) {
        m.label([x, 2.075, z], .69, .22, title, '', color)
      }
      for (const x of fridges) {
        m.box([x, 1.21, -9.77], [1.38, 2.42, .78], 0x979f9a)
        m.box([x, 1.20, -9.333], [1.29, 1.97, .092], 0x303a3b)
        m.glow([x, 2.099, -9.264], [1.23, .042, .074], 0xf2fff8)
        m.label([x, 2.282, -9.369], 1.28, .207, 'ĐỒ UỐNG', '', '#245772')
        for (let k = 0; k < 6; k++) {
          const y = .31 + k * .284
          m.box([x, y, -9.245], [1.24, .028, .21], 0xbfc6bf)
          m.bottles(x, y + .015, -9.24, 10, .114, palettes[k % 4], 1.16)
        }
        m.glass([x, 1.19, -9.077], [1.27, 1.92, .016], 0, .2)
        for (const dx of [-.64, 0, .64]) m.box([x + dx, 1.19, -9.07], [.043, 1.94, .056], charcoal)
        for (const dx of [-.075, .075]) m.box([x + dx, 1.24, -9.027], [.027, .34, .045], metal)
      }
      const wallRacks = [
        { x: 2.45, z: -9.82, width: 7.65, d: .8, face: 0 },
        { x: 7.98, z: -2, width: .8, d: 9.1, face: -1 },
      ]
      for (const { x, z, width, d, face } of wallRacks) {
        const length = face ? d : width
        m.box([x, 1.02, z], [width, 2.03, d], 0x9da6a0)
        for (let i = 0; i < 6; i++) {
          const h = .24 + i * .31
          m.box([x + face * (width / 2 - .01), h, face ? z : z + .39], face ? [.128, .053, d] : [width, .053, .128], blue)
          for (let j = 0; j < length / .19 - 1; j++) {
            const p = -length / 2 + j * .19 + .13, color = palettes[(i + (j >> 3)) % 6][j % 4]
            m.shape('bag', [face ? x + face * (width / 2 + .082) : x + p, h + .13, face ? z + p : z + .48], [.176, .24, .17], color)
          }
        }
      }
      for (const rack of [snackRack, sideRack]) {
        m.box([rack.x, .98, rack.z + .32], [rack.width, 1.9, .065], shelf)
        for (let level = 0; level < 5; level++) {
          const y = .23 + level * .346
          m.box([rack.x, y, rack.z], [rack.width, .041, rack.depth], shelf)
          m.box([rack.x, y, rack.z - .367], [rack.width, .05, .019], blue)
          const count = Math.floor(rack.width / .19)
          for (let i = 0; i < count; i++) {
            const x = rack.x + (i + .5 - count / 2) * .19, z = rack.z - .19 - (i % 3) * .036
            const height = .175 + (i % 4) * .027, color = palettes[(level + Math.floor(i / 6)) % palettes.length][i % 4]
            m.shape('bag', [x, y + .019 + height / 2, z], [.172, height, .128], color, .05 * (i % 3 - 1))
            m.shape('tag', [x, y + height * .56, z - .066], [.087, .055, 1], i % 3 ? white : 0xd1ab46, halfTurn)
            if (level === 4) m.span([x, y + .235, z + .08], [x, y + .235, z - .05], .009, metal, true)
          }
        }
      }
      for (const [x, z] of checkouts) {
        m.box([x, .47, z], [1.13, .94, 1.94], 0xd9d9d2)
        m.box([x, .98, z], [1.22, .083, 2], 0xb82629)
        m.box([x, 1.027, z + .27], [.81, .022, .98], 0x444647)
        m.box([x - .31, 1.29, z - .62], [.55, .34, .105], charcoal)
        m.glow([x - .31, 1.29, z - .676], [.47, .254, .011], 0xa9cdf0)
        m.box([x + .34, 1.078, z - .35], [.23, .079, .22], 0x373b3c)
        m.shape('cylinder', [x + .25, .051, z - 1.22], [.29, .081, .29], metal)
      }
      m.sign([6.28, 2.52, 10.192], 1.34, .76, (ctx, w, h) => {
        ctx.fillStyle = '#232a2c'; ctx.fillRect(0, 0, w, h)
        for (let i = 0; i < 9; i++) {
          const x = 8 + 166 * (i % 3), y = 9 + 81 * Math.floor(i / 3)
          ctx.fillStyle = ['#879aa8', '#a8afaf', '#78888f'][i % 3]; ctx.fillRect(x, y, 159, 76)
          ctx.fillStyle = '#353f44'; ctx.beginPath(); ctx.moveTo(x, y + 76); ctx.lineTo(x + 70, y + 24); ctx.lineTo(x + 97, y + 24); ctx.lineTo(x + 157, y + 76); ctx.fill()
          ctx.fillStyle = '#edf6ef'; ctx.font = '11px monospace'; ctx.fillText(`CAM 0${i + 1}`, x + 6, y + 15)
        }
      }, halfTurn)
      for (const [x, z] of [[-6.86, 5.22], [6.85, 8.92], [-7.49, -6.46], [-1.46, 4.52]]) {
        for (let i = 0; i < 10; i++) {
          const y = .105 + i * .046, color = i > 6 ? 0x31867a : 0x206ca6
          m.box([x, y, z], [.48, .038, .361], color)
          for (const dx of [-.23, .23]) m.box([x + dx, y + .012, z], [.033, .049, .371], color)
          for (const dz of [-.183, .183]) m.box([x, y + .012, z + dz], [.48, .049, .026], color)
        }
      }
    })
  },
})
