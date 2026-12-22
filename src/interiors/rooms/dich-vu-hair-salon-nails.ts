import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { charcoal, decorate, halfTurn, ivory, metal, quarterTurn, seat, type Decor } from './service-shared.ts'

const nailStations = [-2.42, -1.41, -.4, .61, 1.62]
const salonStations = [[-2.87, -2.32, -quarterTurn], [-2.87, -3.77, -quarterTurn], [.97, -3.67, halfTurn], [-2.87, -1.19, -quarterTurn]] as const
const layout = {
  id: 'dich-vu-hair-salon-nails', name: 'Hair Salon & Nails', building: 'service', floor: 1, linkOnly: true,
  size: [7.8, 10.2, 3.16], walkable: [[-3.9, -5.1, 3.9, 5.1]],
  colliders: [
    centered(-.36, -.54, .82, 3.89, 2.38), centered(3.54, -.57, .68, 4.99, .92),
    ...nailStations.map(z => centered(2.58, z, .53, .52, .98)),
    ...salonStations.map(([x, z]) => centered(x, z, .76, .76, 1.1)),
    centered(-2.9, 3.85, .79, .76, 1.07), centered(-2.87, 2.8, .59, .59, .64),
    centered(2.96, 3.93, .78, .75, 1.06), centered(3.25, -3.7, .82, .58, .78),
    centered(-1.98, -4.68, 2.74, .72, .9), centered(1.14, -4.71, 1.63, .66, .91),
    centered(-3.49, -.46, .5, .65, 1.04), centered(.16, -3.53, .36, .46, .95),
  ],
  spawn: { at: [0, 3.63], yaw: halfTurn }, exit: { at: [0, 4.66], range: .94 },
  seats: [
    ...nailStations.map((z, i) => seat(`nail-${i + 1}`, 'Ghế làm móng', [2.58, .49, z], quarterTurn, [1.83, z])),
    ...salonStations.map(([x, z, yaw], i) => seat(`hair-${i + 1}`, 'Ghế làm tóc', [x, .57, z], yaw, [x - Math.sin(yaw) * .85, z - Math.cos(yaw) * .94])),
    seat('wait-glass', 'Ghế đợi sát kính', [-2.9, .56, 3.85], quarterTurn, [-2.02, 3.85]),
    seat('wait-mirror', 'Ghế đợi cạnh gương', [2.96, .55, 3.93], -quarterTurn, [2.09, 3.93]),
  ],
  infoSpots: [
    infoSpot({ id: 'hair-station', name: 'Ghế làm tóc', group: 'Khu dịch vụ', at: [-1.81, -3.25], icon: '✂', description: 'Ghế bọc đen, tay đỡ kim loại và gương đứng thuộc khu làm tóc. Vách kính nhìn sang dãy cột cam của nhà ăn.', range: 1.45 }),
    infoSpot({ id: 'nail-station', name: 'Bàn làm móng', group: 'Khu dịch vụ', at: [1.72, .34], icon: '✦', description: 'Bàn gỗ dài đặt dưới gương viền vàng, cùng các ghế mây và khay màu. Dãy kệ đối diện bày chai lọ chăm sóc tóc và móng.', range: 1.49 }),
  ],
} satisfies RoomLayout

function mirror(m: Decor, x: number, y: number, z: number, w: number, h: number, yaw: number) {
  m.box([x, y, z], [w + .088, h + .084, .068], 0xb68b4a, yaw)
  m.sign([x + Math.sin(yaw) * .037, y, z + Math.cos(yaw) * .037], w, h, (ctx, a, b) => {
    const shade = ctx.createLinearGradient(a * .12, 0, a * .52, b)
    shade.addColorStop(0, '#d7d8cc'); shade.addColorStop(.4, '#b9bdb4'); shade.addColorStop(1, '#8d968e')
    ctx.fillStyle = shade; ctx.fillRect(0, 0, a, b)
    ctx.strokeStyle = '#e9e7d5'; ctx.lineWidth = 6; ctx.strokeRect(7, 7, a - 14, b - 14)
    ctx.fillStyle = '#eff4e750'; ctx.beginPath(); ctx.moveTo(a * .24, 0); ctx.lineTo(a * .42, 0); ctx.lineTo(a * .07, b); ctx.lineTo(0, b); ctx.fill()
    ctx.strokeStyle = '#848d8660'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, b * .79); ctx.lineTo(a, b * .86); ctx.stroke()
  }, yaw)
}

function flowers(m: Decor, x: number, y: number, z: number, color: number) {
  m.shape('cone', [x, y + .13, z], [.18, .26, .18], 0x8c8365)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.3999, r = .05 + .018 * i, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r
    const h = y + .3 + (i % 3) * .077
    m.span([x, y + .19, z], [px, h, pz], .011, 0x648144, true)
    m.shape('pebble', [px, h, pz], [.109, .082, .109], i % 3 === 1 ? ivory : color, a)
  }
}

export const hairSalonNails = defineRoom({
  ...layout,
  async build() {
    const reflection = Promise.all([import('three/addons/objects/Reflector.js'), import('three')])
    const room = await decorate(layout, {
      walls: 0xc3c4bd, ceiling: 0xccccca,
      openings: [
        { wall: 'west', from: -4.36, to: 4.78, bottom: .17, top: 2.98 },
        { wall: 'south', from: -3.69, to: 1.01, bottom: 0, top: 2.99 },
      ],
    }, m => {
      const oak = 0x986a42, dark = 0x28292a
      m.surface([0, .003, 0], 7.8, 10.2, 'plank', '#705646', 2.41, 1.46, quarterTurn)
      m.layoutWindow(-3.883, .21, 9.14, .17, 2.98, quarterTurn, 8, charcoal)
      m.layoutWindow(-2.29, 5.075, 2.8, .15, 2.99, halfTurn, 2, charcoal)
      m.layoutWindow(-.06, 5.076, 1.67, .026, 2.99, halfTurn, 2, charcoal, true)
      for (const y of [.98, 2.43]) m.box([-3.875, y, .21], [.071, .055, 9.14], charcoal)
      m.glass([-3.861, .57, .21], [9.14, .79, .022], quarterTurn, .67, 0xaeb9b4)
      m.glass([-2.29, .56, 5.067], [2.8, .8, .018], halfTurn, .66, 0xa9b4af)
      for (const y of [.861, .897]) {
        m.box([-3.846, y, .21], [.012, .011, 9.09], 0xd8dfd8)
        m.box([-2.29, y, 5.052], [2.75, .011, .012], 0xd8dfd8)
      }
      m.box([-5.65, -.08, .4], [3.55, .154, 11.1], 0xb5b6b0)
      m.outdoorEdge('west', -7.52, .2, 11.7, 4.2)
      for (const z of [-4.2, .19, 4.62]) m.box([-6.04, 2.02, z], [.49, 4.05, .46], 0xd17b23)
      m.louver('west', -6.25, 10.4, 2.91, 3.99, 3)
      for (const z of [-2.55, 2.82]) {
        m.table(-5.76, z, .68, 2.82, .78)
        for (const dz of [-.88, -.21, .44, 1.11]) m.chair(-5.16, z + dz, -quarterTurn, 0xdd771e)
      }

      m.box([-2.83, 3.01, 0], [2.14, .27, 10.18], 0xd7d7ce)
      m.box([2.93, 3.01, 0], [1.9, .27, 10.18], 0xd7d7ce)
      for (const x of [-1.742, 1.991]) m.glow([x, 3.097, -.25], [.034, .024, 9.37], 0xffd784)
      m.glow([.124, 3.097, -4.918], [3.72, .024, .034], 0xffd784)
      for (const z of [-3.12, -.65, 1.9]) for (const x of [-2.64, 2.6]) {
        m.span([x, 2.91, z], [x, 2.65, z], .023, charcoal, true)
        m.shape('cone', [x, 2.56, z], [.189, .2, .189], 0xb27531)
        m.glow([x, 2.46, z], [.118, .027, .118], 0xffddb1, Math.PI / 4)
      }
      m.glow([-3.42, 2.88, -.06], [.086, .051, 2.1], 0xfffaf0)
      m.glow([3.567, 2.87, 1.13], [.082, .051, 1.53], 0xfffaf0)
      m.point([2.53, 2.69, -1.65], 17, 0xffddaa, 8)
      m.point([-2.42, 2.71, .46], 13, 0xffedcb, 8)

      m.box([-.36, 1.17, -.54], [.105, 2.34, 3.88], 0x986839)
      for (const z of [-2.46, -1.2, .09, 1.38]) m.box([-.36, 1.18, z], [.815, 2.37, .072], oak)
      for (let i = 0; i < 5; i++) {
        const y = .18 + i * .49
        m.box([-.36, y, -.54], [.84, .048, 3.9], oak)
        for (let j = 0; j < 23; j++) {
          const z = -2.347 + j * .161
          const color = [0x754eaa, 0xe1dfdf, 0x9d79c0, 0x334965, 0xd7dce1, 0x437ca1][Math.floor(j / 3 + i * 2) % 6], h = .125 + (j % 4) * .036
          for (const side of [-1, 1]) {
            const x = -.36 + side * .25
            if (j % 7 < 2) m.box([x, y + .045 + h / 2, z], [.165, h, .121], color)
            else {
              m.shape('cone', [x, y + .045 + h / 2, z], [.111, h, .109], color)
              m.shape('cylinder', [x, y + h + .062, z], [.065, .044, .065], j % 4 ? ivory : charcoal)
            }
            m.box([x + side * (j % 7 < 2 ? .083 : .05), y + .065 + h * .55, z], [.013, .052, .068], j % 3 ? 0xe3ded9 : 0xe7cff8)
          }
        }
      }
      m.box([-.36, 2.369, -.54], [.844, .061, 3.91], oak)
      m.box([3.54, .415, -.56], [.66, .83, 4.99], 0xa47849)
      m.box([3.52, .861, -.56], [.753, .073, 5.07], 0xb48a56)
      m.box([3.862, 1.73, -.56], [5.058, 1.374, .068], 0xb68b4a, -quarterTurn)
      for (const z of [-1.39, .27]) m.box([3.816, 1.73, z], [.021, 1.289, .036], 0xae884f)
      m.glow([3.791, 2.392, -.56], [.024, .027, 4.98], 0xffdc94)
      for (const [i, z] of nailStations.entries()) {
        m.chair(2.58, z, quarterTurn, 0xa68052, 'wood', .49)
        for (let j = 0; j < 3; j++) {
          m.box([3.203, .36 + j * .163, z], [.019, .139, .83], i % 2 ? 0x986b44 : 0xa6794f)
          m.box([3.184, .36 + j * .163, z], [.023, .031, .18], 0x684d32)
        }
        m.box([3.48, .916, z], [.31, .045, .41], ivory)
        for (let j = 0; j < 5; j++) {
          const nz = z - .17 + j * .073
          m.shape('cylinder', [3.62, .957, nz], [.047, .06, .047], [0xa33e4c, 0x773737, 0xcc7c6f, 0x96647c, 0x594b73][j])
          m.shape('cylinder', [3.62, 1.007, nz], [.027, .049, .027], 0x333035)
        }
      }
      flowers(m, 3.54, .904, 1.85, 0xaa2430)
      m.boxWood([-1.98, .414, -4.68], [2.74, .83, .7], oak, '#946743')
      m.boxWood([1.14, .413, -4.71], [1.63, .83, .66], oak, '#946743')
      mirror(m, -1.99, 1.738, -5.045, 2.64, 1.37, 0)
      mirror(m, 1.32, 1.68, -5.037, 1.17, 1.46, 0)
      mirror(m, 3.851, 1.52, 4.12, .86, 1.89, -quarterTurn)
      for (const [x, z, yaw] of salonStations) m.chair(x, z, yaw, dark, 'salon', .57)
      m.chair(-2.9, 3.85, quarterTurn, dark, 'salon', .56)
      m.chair(2.96, 3.93, -quarterTurn, dark, 'salon', .55)
      m.cafeTable(-2.87, 2.8, .58, .65, 0x976731)
      flowers(m, -2.87, .65, 2.77, 0xa7a5d0)
      flowers(m, -2.92, .865, -4.62, 0xd28a5f)
      m.bottles(.94, .853, -4.61, 8, .119, [0x9085b1, 0xbfa8d4, 0xf0eee1, 0x3f7087], 1.15)
      m.box([3.25, .345, -3.7], [.82, .69, .58], 0xb69873)
      m.shape('cone', [3.24, .734, -3.7], [.52, .125, .45], 0x343435)
      m.shape('cylinder', [3.24, .8, -3.7], [.369, .012, .311], 0x202325)
      m.box([3.39, .87, -3.89], [.026, .18, .027], metal)
      for (const [x, z] of [[-3.49, -.46], [.16, -3.53]]) {
        for (const y of [.26, .52, .88]) m.box([x, y, z], [.42, .062, .47], 0x353a39)
        for (const ax of [-.18, .18]) for (const az of [-.19, .19]) {
          m.box([x + ax, .47, z + az], [.027, .88, .027], metal)
          m.shape('cylinder', [x + ax, .06, z + az], [.067, .041, .067], 0x434545)
        }
      }
      m.label([2.76, 2.62, 5.083], 1.81, .44, 'HAIR SALON', '& NAILS', '#382b25', '#eecb99', halfTurn)
      m.box([.66, 2.785, -5.038], [1.17, .249, .127], 0xe4e3dc)
    })
    try {
      const [{ Reflector }, { PlaneGeometry }] = await reflection
      const reflector = new Reflector(new PlaneGeometry(4.97, 1.29), {
        color: 0xb4b6ac, textureWidth: 512, textureHeight: 144, clipBias: .003, multisample: 0,
      })
      reflector.rotation.y = -quarterTurn
      reflector.position.set(3.822, 1.73, -.56)
      room.root.add(reflector)
      return {
        ...room,
        dispose() {
          reflector.removeFromParent()
          reflector.geometry.dispose()
          reflector.dispose()
          room.dispose()
        },
      }
    } catch (error) {
      room.dispose()
      throw error
    }
  },
})
