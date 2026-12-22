import { centered } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { dormArt } from './dorm-shared.ts'

const layout = {
  id: 'ktx-khu-giat-la', name: 'Khu giặt là · K·LAUNDRO', building: 'dom-e', floor: 1,
  size: [10.8, 10.6, 7.2], walkable: [[-4.0, -3.96, 3.35, 4.57]],
  floorLevels: [
    { footprint: [-3.94, -1.279, 3.24, -.981], height: .088 },
    { footprint: [-3.94, -1.555, 3.24, -1.257], height: .178 },
    { footprint: [-3.94, -1.831, 3.24, -1.533], height: .268 },
    { footprint: [-3.94, -4.435, 3.24, -1.685], height: .302 },
  ],
  colliders: [centered(-1.30, -3.90, 4.88, .70, 2.45), centered(3.22, -2.84, .37, 2.9, 3.0),
    centered(-3.85, -1.94, .34, .42, 3.0), centered(0, -4.23, 8.0, .2, 3.0)],
  spawn: { at: [-1.13, 1.50], yaw: Math.PI }, exit: { at: [-.60, 4.18], range: .82 },
  seats: [], infoSpots: [
    { id: 'laundry-machines', name: 'K·LAUNDRO · Giặt sấy tự động', group: 'DOM E', icon: '◉', at: [-1.65, -2.95], range: 1.52,
      description: 'Hiên giặt tự động ở chân Dom E. Ba bộ máy cửa tròn xếp chồng: sáu cửa quay về phía sân.' },
    { id: 'laundry-guide', name: 'Bảng hướng dẫn giặt sấy', group: 'DOM E', icon: 'ℹ', at: [-2.94, -2.06], range: 1.04,
      description: 'Cạnh trái dãy máy là bảng hướng dẫn màu xanh. Khung cảnh 360° được chụp từ sân, phía trước ba bậc đá dẫn lên hiên.' },
  ],
} satisfies RoomLayout

export const dormLaundry = defineRoom({
  ...layout,
  async build() {
    // The room registry is read in Node; rendering imports are browser-only.
    const { buildRoom, exteriorSky } = await import('../builder.ts')
    const result = buildRoom(layout, {
      floor: 0xa19783, walls: 0xd5d8d0, ceiling: 0xc4dbe3, lights: [], openings: [
        { wall: 'south', from: -5.59, to: 5.59, bottom: 0, top: 7.2 },
        { wall: 'east', from: -5.3, to: 5.3, bottom: 0, top: 7.2 },
        { wall: 'west', from: -5.3, to: 5.3, bottom: 0, top: 7.2 },
      ],
    })
    const a = await dormArt(result.root, layout.id), { T, add, box, graphic, bar, tile, random } = a
    const cream = 0xddd9c8, orange = 0xd97730, canopy = 0xc5c6bb, dark = 0x485559
    tile(10.8, 7.2, 0, 1.70, 0xb9a593, .19, .008, true)
    box(-.35, .15, -3.06, 7.18, .30, 2.75, 0x817e73)
    tile(7.16, 2.73, -.35, -3.06, 0xada79c, .47, .302)
    for (let i = 0; i < 3; i++) {
      const y = .044 + i * .045, z = -1.13 - i * .276
      box(-.35, y, z, 7.18, y * 2, .298, 0x777972)
      box(-.35, y * 2 - .007, z + .136, 7.18, .023, .027, 0x97988b)
    }
    box(-.35, 3.08, -3.06, 7.4, .235, 2.94, canopy)
    box(-.35, 3.195, -1.61, 7.4, .21, .095, 0xd1d3cc)
    box(-3.85, 1.62, -1.94, .34, 2.64, .42, cream)
    box(3.24, 1.62, -2.91, .42, 2.64, 3.0, cream)
    box(-.52, 1.65, -4.26, 7.74, 2.72, .21, 0xdfded3)
    box(.09, 5.23, -1.75, 8.81, 4.01, .27, orange)
    box(4.80, 3.60, -1.73, 1.48, 7.22, .29, 0xd87539)
    box(3.96, 3.60, -1.67, 1.23, 7.22, .33, 0xd6d9d1)
    graphic(1.70, .29, -.84, 6.78, -1.612, c => {
      c.fillStyle = '#b65320'; c.fillRect(0, 0, 512, 256)
      c.fillStyle = '#e1d9c5'; c.textAlign = 'center'; c.font = '700 175px system-ui'
      c.fillText('DOME', 256, 181)
    })
    for (const y of [1.45, 4.29, 6.65]) {
      box(3.96, y, -1.479, 1.04, 1.24, .064, dark)
      box(3.96, y, -1.436, .944, 1.14, .048, 0x728d88)
      box(3.96, y + .344, -1.398, 1.0, .04, .021, dark)
      box(3.96, y, -1.40, .052, 1.22, .064, dark)
      box(3.77, y + .424, -1.398, .38, .25, .038, 0xbac2bb)
      for (let i = 0; i < 8; i++) box(3.96, y - .485 + i * .109, -1.398, .94, .014, .022, dark)
      box(3.96, y - .68, -1.42, 1.20, .109, .31, canopy)
    }
    box(2.99, 1.38, -3.64, .051, 2.14, .89, 0x657c76)
    for (const zz of [-4.09, -3.64, -3.19]) box(2.955, 1.38, zz, .057, 2.18, .047, dark)
    for (const y of [.31, 1.13, 2.43]) box(2.95, y, -3.64, .052, .04, .94, dark)

    const signZ = -3.64
    box(-1.45, 2.58, signZ, 4.61, .68, .055, 0x8c392f)
    graphic(4.56, .65, -1.45, 2.58, signZ + .032, c => {
      c.fillStyle = '#862d22'; c.fillRect(0, 0, 512, 256)
      c.fillStyle = '#eee1c7'; c.fillRect(0, 167, 512, 89)
      c.strokeStyle = '#f4e7d1'; c.lineWidth = 4
      for (const x of [19, 30, 41]) { c.beginPath(); c.moveTo(x + 24, 8); c.lineTo(x, 82); c.lineTo(x + 24, 156); c.stroke() }
      c.fillStyle = '#f4e7d1'; c.font = 'bold 52px sans-serif'; c.textAlign = 'center'; c.fillText('K · L A U N D R O', 284, 112)
      c.fillStyle = '#8d3927'; c.font = '900 43px sans-serif'; c.fillText('GIẶT SẤY TỰ ĐỘNG', 256, 227)
    })
    box(-1.45, 1.29, -3.855, 4.62, 1.97, .40, cream)
    for (const x of [-3.37, -.02, .54]) {
      box(x, 1.265, -3.634, x === -3.37 ? .72 : .48, 1.91, .047, 0xebe7db)
      box(x - .17, 1.16, -3.601, .019, .103, .029, 0x808b83)
    }
    graphic(.49, .51, -3.36, 1.36, -3.601, c => {
      c.fillStyle = '#167caa'; c.fillRect(0, 0, 512, 256)
      c.fillStyle = '#eff6f4'; c.textAlign = 'center'; c.font = 'bold 45px sans-serif'; c.fillText('HƯỚNG DẪN', 256, 58)
      for (const [i, text] of ['Chọn máy', 'Chọn chương trình', 'Bắt đầu'].entries()) {
        c.fillStyle = '#ebd291'; c.beginPath(); c.arc(63, 106 + i * 52, 16, 0, 2 * Math.PI); c.fill()
        c.fillStyle = '#f0f8f7'; c.font = 'bold 27px sans-serif'; c.fillText(text, 274, 115 + i * 52)
      }
    })
    const machines = [-2.58, -1.66, -.74]
    a.models.add('laundry-stack', machines.map(x => ({ x, y: .329, z: -3.835, yaw: 0, size: [.88 / .84, .956 / .942, .59 / .76] as const })), drawMachineFallback)
    function drawMachineFallback() {
      for (const x of machines) for (const y of [.794, 1.75]) {
        add('round', x, y, -3.824, .88, .927, .59, 0x6d7069)
        box(x, y + .346, -3.520, .841, .165, .027, 0x9ea49b)
        box(x + .068, y + .35, -3.498, .238, .072, .014, 0x313938)
        box(x + .075, y + .355, -3.488, .105, .027, .016, 0x46837a)
        add('door-glass', x + .308, y + .348, -3.48, .040, .035, .040, 0xa9b1ad, [Math.PI / 2, 0, 0])
        add('door-glass', x - .32, y + .337, -3.477, .044, .037, .044, 0xdee4da, [Math.PI / 2, 0, 0])
        add('torus', x, y - .015, -3.493, .300, .300, .38, 0xbfc6c2)
        add('torus', x, y - .015, -3.512, .256, .256, .32, 0x828d89)
        add('door-glass', x, y - .015, -3.500, .248, .058, .248, 0x46504b, [Math.PI / 2, 0, 0])
        add('sphere', x, y - .022, -3.472, .22, .216, .055, 0x667266)
        add('sphere', x - .071, y + .092, -3.426, .105, .030, .011, 0x9da393, [0, 0, .24])
        box(x, y - .375, -3.495, .791, .104, .020, 0xd6cdb9)
        box(x + .30, y - .375, -3.480, .132, .090, .016, 0xad4940)
        if (y < 1) for (let p = 0; p < 4; p++) box(x + p * .028 - .042, y - .435, -3.496, .016, .017, .017, 0x435048)
      }
    }
    for (const [i, x] of machines.entries()) for (const y of [.794, 1.75]) {
      const machineNumber = i + (y > 1 ? 4 : 1)
      graphic(.19, .066, x, y - .375, -3.478, c => {
        c.fillStyle = '#eee4cf'; c.fillRect(0, 0, 512, 256)
        c.fillStyle = '#51473b'; c.font = '900 154px sans-serif'; c.textAlign = 'center'; c.fillText(`0${machineNumber}`, 256, 183)
      })
    }
    for (const x of [-2.87, -.95, 1.19, 2.5]) {
      add('cylinder', x, 2.948, -2.59, .066, .046, .066, dark)
      add('glow', x, 2.922, -2.59, .075, .014, .075, 0xfff6dd)
    }
    for (const x of [-5.2, 4.48]) {
      box(x, .11, -.74, 1.37, .22, 1.16, 0x919386)
      box(x, .223, -.74, 1.20, .036, .99, 0x76765b)
      for (let i = 0; i < 10; i++) {
        const xx = x + (random() - .5) * .87, zz = -.74 + (random() - .5) * .75
        bar('cylinder', [xx, .23, zz], [xx + .047, .47, zz], .018, 0x736748)
        add('leaf', xx + .05, .42 + random() * .22, zz, .24, .22, .18, i % 2 ? 0x668843 : 0x59743d)
      }
    }
    exteriorSky(result.root)
    box(0, -.16, 6, 37, .2, 30, 0x8e9c65)
    box(0, -.055, 8, 25, .02, 3.6, 0xaaa398)
    for (const [x, z] of [[-10.2, 4.8], [-6.8, -4.1], [-5.3, 2.29], [1.9, 9.6], [5.35, 1.39], [7.9, -5.2], [11.2, 4.8]]) {
      const y = 4.8 + random() * 1.1
      bar('cylinder', [x, -.05, z], [x + .24, y, z], .11, 0x796343)
      for (let i = 0; i < 18; i++) {
        const xx = x + (random() - .5) * 3.6, cy = y - 1.1 + random() * 2.5, zz = z + (random() - .5) * 2.7
        if (i % 3 === 0) bar('cylinder', [x + .1, y - 1.8, z], [xx, cy, zz], .033, 0x796343)
        add('leaf', xx, cy, zz, .7 + random() * .44, .34 + random() * .50, .69, i % 2 ? 0x809451 : 0x607747)
      }
    }
    const lighting = new T.PointLight(0xffe9cb, 17, 6)
    lighting.position.set(-.79, 2.68, -2.1); result.root.add(lighting)
    return a.models.complete(result, a.finish)
  },
})
