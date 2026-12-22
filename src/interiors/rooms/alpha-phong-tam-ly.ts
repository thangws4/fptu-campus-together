import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { box, createArt, downlights, glazing, officeChair, plant, pointLight, pulls, sit, sofa, tableRound, tiles, tree, white, words } from './alpha-public-shared.ts'

const w = 5.45, d = 5.2, h = 2.95
const seats = [
  { ...sit('sofa-kinh', 'Sofa tư vấn, phía cửa kính', 2.12, -1.37, -Math.PI / 2, .89), pose: 'sofa' as const },
  { ...sit('sofa-giua', 'Sofa tư vấn, phía trong', 2.12, -.54, -Math.PI / 2, .89), pose: 'sofa' as const },
  { ...sit('ghe-banh', 'Ghế bành xám', -1.34, -1.74, .56), stand: [-1.38, -.79] as const, pose: 'sofa' as const },
  sit('ghe-xoay', 'Ghế xoay', 1.71, .89, -1.16, .81),
]
const layout = {
  id: 'alpha-phong-tam-ly', name: 'Phòng tâm lý', building: 'alpha', floor: 1,
  size: [w, d, h], walkable: [[-w / 2, -d / 2, w / 2, d / 2]],
  colliders: [centered(2.12, -.96, .84, 1.88, .93), centered(-1.34, -1.74, .93, .96, .92),
    centered(1.71, .89, .64, .68, 1.05), centered(.39, -1.28, .65, .60, .57), centered(2.35, 1.9, .67, 1.21, 2.36),
    centered(-2.29, -1.94, .43, .88, .96), centered(2.28, -2.18, .45, .43, 1.18), centered(.82, -2.24, .48, .42, .63)],
  spawn: { at: [-.87, 1.42], yaw: 2.85 }, exit: { at: [-1.03, 2.24], range: .88 }, seats,
  infoSpots: [
    infoSpot({ id: 'care-share', name: 'Share, we care!', group: 'Phòng tâm lý', at: [.93, -.22], icon: '♡', description: 'Góc trò chuyện có sofa xám, ghế bành và bộ hình minh họa các cảm xúc trên vách. Nội thất tạo bố cục ngồi đối thoại, thay vì dãy ghế hướng lên bảng.', range: .95 }),
    infoSpot({ id: 'care-glass', name: 'Ban công và cửa kính', group: 'Phòng tâm lý', at: [-1.58, .08], icon: '❧', description: 'Cửa kính nhìn ra hàng cây và các chậu cây dọc ban công. Cửa kính mờ ở phía đối diện dẫn về khu trong nhà, không phải lối ra ban công.', range: 1.1 }),
  ],
} satisfies RoomLayout

export const alphaPhongTamLy = defineRoom({
  ...layout,
  async build() {
    const [T, { buildRoom, exteriorSky }] = await Promise.all([import('three'), import('../builder.ts')])
    const art = new T.Group(), a = await createArt(T, art), gray = 0xafb0ab
    const b = [
      box([2.35, 1.17, 1.9], [.67, 2.34, 1.21], white), box([1.999, .64, 1.9], [.035, 1.19, 1.13], 0xd7d6cf),
      box([1.994, 1.397, 1.9], [.045, .24, 1.13], 0xa4aaa5), box([1.993, 1.94, 1.9], [.04, .779, 1.13], white),
      box([-2.29, .91, -1.94], [.43, .067, .88], 0xbb905c), box([-2.29, .35, -1.94], [.42, .06, .87], 0xb98652),
      box([-2.29, .63, -1.94], [.39, .056, .81], 0xbb905c),
      box([2.28, .37, -2.18], [.37, .74, .36], white), box([2.28, .52, -1.983], [.14, .18, .043], 0x384d5b),
      box([.82, .29, -2.24], [.48, .048, .42], 0x956c45), box([.82, .58, -2.24], [.48, .049, .42], 0xa37d52),
      box([-3.6, -.085, 0], [1.67, .16, 5.1], 0x686f70), box([-4.39, .51, 0], [.11, 1.02, 5.1], 0xb7b9ac),
      box([-3.59, .003, -3.35], [1.75, .14, 1.58], 0x737778), box([0, -.11, -4.45], [24, .18, 6], 0x74845d),
      box([-.18, 2.80, 4.13], [5.5, .24, 3.16], 0xb4b3a6), box([-.18, 1.37, 5.76], [5.5, 2.76, .10], 0xacada2),
      box([-.18, -.078, 4.13], [5.5, .15, 3.16], 0x888982),
    ]
    for (const dx of [-.18, .18]) for (const dz of [-.405, .405]) b.push(box([-2.29 + dx, .455, -1.94 + dz], [.04, .91, .04], 0xaf7d4f))
    for (const dx of [-.204, .204]) for (const dz of [-.171, .171]) b.push(box([.82 + dx, .285, -2.24 + dz], [.032, .57, .037], 0x4b4e41))
    for (let i = 0; i < 24; i++) b.push(box([-3.57, -.004, -2.53 + i * .218], [1.65, .033, .205], 0x68696a))
    for (let i = 0; i < 5; i++) {
      plant(a, -4.08, .99, -1.96 + i * .96, .51 + i % 2 * .13, white, 42 + i)
      tree(a, -6.9 + i * 3.05, -.55, -6.8 - i % 2 * .63, 5.31 + i % 2 * .65, true, 23 + i)
    }
    plant(a, -.82, 0, -2.34, .53, 0xb6aa8c, 2); plant(a, .82, .61, -2.28, .55, white, 61)
    plant(a, -2.29, .946, -2.17, .41, white, 54); plant(a, 2.37, 2.34, 1.92, .34, 0x9c5142, 18)
    sofa(b, a, 2.12, -.96, 1.88, -Math.PI / 2, [gray, gray]); sofa(b, a, -1.34, -1.74, .88, .56, [gray])
    a.part('ball', [2.32, .722, -1.36], [.19, .32, .47], 0xc4c1b8, -.13)
    a.part('ball', [2.32, .722, -.58], [.19, .32, .47], 0xbdbcb5, .14)
    officeChair(b, a, 1.71, .89, -1.16, 0x46494c, true)
    tableRound(a, .39, -1.28, .548, .65); a.part('glass', [.39, .579, -1.28], [.61, .016, .555], 0xdff9fa)
    a.part('cylinder', [.35, .613, -1.24], [.093, .089, .093], 0xb8d5d1)
    a.part('cylinder', [2.28, .93, -2.18], [.37, .4, .35], 0x9bbdcc); a.part('glass', [2.28, 1.05, -2.18], [.31, .29, .316], 0xc6e8ee)
    a.part('taper', [-1.81, .16, -2.22], [.44, .32, .42], 0xa08768)
    a.part('ball', [-1.79, .358, -2.22], [.42, .21, .41], 0x8e969b)
    glazing(b, a, 0, -2.572, 5.4, [.035, 2.19, 2.93], 3, 0, 0x3f4546)
    glazing(b, a, -2.691, 0, 5.13, [.035, 2.19, 2.93], 3, Math.PI / 2, 0x596562, true); pulls(b, -2.641, .33, Math.PI / 2)
    glazing(b, a, 0, 2.57, 5.37, [.035, 2.29, 2.93], 4, Math.PI, 0x879593, true); pulls(b, -1.03, 2.537, Math.PI)
    b.push(box([-.008, 2.58, -2.545], [5.397, .63, .041], 0x999e9b), box([-2.66, 2.58, 0], [.041, .63, 5.11], 0x919692))
    for (const x of [-1.87, -.64, .61, 1.87]) for (const z of [-1.59, -.39, .81, 1.95, 3.1, 4.27, 5.41]) {
      b.push(box([x, 2.651, z], [1.08, .084, .96], 0xa49b72), box([x, 2.606, z], [.82, .016, .71], 0xffe6a0, 0, true))
    }
    for (const z of [-1.73, -.01, 1.71]) {
      b.push(box([-2.615, 2.278, z], [.05, .07, 1.62], 0xb2b3aa))
      b.push(box([-2.612, 1.89, z], [.019, .72, 1.57], 0xb0b3aa))
      b.push(box([-2.591, 1.52, z], [.028, .035, 1.58], 0x7c8782))
    }
    downlights(b, a, h, [-1.18, -1.00], [-.14])
    a.part('cylinder', [-2.48, 2.72, -1.59], [.34, .12, .34], 0x9a9e98, 0, 0, Math.PI / 2)
    for (let n = 0; n < 3; n++) a.part('ball', [-2.40, 2.72 + Math.sin(n * 2.09) * .08, -1.59 + Math.cos(n * 2.09) * .08], [.028, .042, .142], 0x757d76, 0, n * 2.09)
    a.label([2.707, 1.83, -.91], 2.81, 1.58, -Math.PI / 2, (ctx, sw, sh) => {
      ctx.fillStyle = '#d2d2c7'; ctx.fillRect(0, 0, sw, sh)
      ctx.strokeStyle = '#bbbfad'; ctx.lineWidth = 2
      for (let n = 0; n < 9; n++) { ctx.beginPath(); ctx.moveTo(318 + n * 17, 0); ctx.lineTo(252 + n * 17, 104); ctx.lineTo(340 + n * 17, 203); ctx.stroke() }
      words(ctx, '♡ share, we care!', 26, 77, 42, '#59655c', 550)
      for (let i = 0; i < 8; i++) {
        const x = 121 + i % 4 * 67, y = 128 + Math.floor(i / 4) * 72
        ctx.fillStyle = ['#e1c8c3', '#add2d3', '#dfe3ce', '#b0cbbc', '#a3cdd4', '#e5e8d8', '#aed4d2', '#debfba'][i]
        ctx.fillRect(x, y, 62, 64)
        for (const dx of [19, 41]) { ctx.fillStyle = '#eeeae1'; ctx.beginPath(); ctx.arc(x + dx, y + 25, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#607986'; ctx.beginPath(); ctx.arc(x + dx + 2, y + 25, 3, 0, 7); ctx.fill() }
        ctx.strokeStyle = '#617e83'; ctx.beginPath(); ctx.moveTo(x + 21, y + 43); ctx.quadraticCurveTo(x + 32, y + (i % 3 ? 53 : 34), x + 44, y + 43); ctx.stroke()
      }
    })
    a.label([-1.02, 1.71, 2.496], .43, .23, Math.PI, (ctx, sw, sh) => {
      ctx.fillStyle = '#f2f1dd'; ctx.beginPath(); ctx.roundRect(5, 18, sw - 10, sh - 36, 91); ctx.fill(); words(ctx, 'WE CARE', 65, 169, 89, '#708b36', 800, sw - 130)
    })
    exteriorSky(art)
    a.floor(w, d, tiles('#858687', 9, 9))
    const room = buildRoom(layout, { floor: 0x858687, walls: 0xd2d2c7, ceiling: 0xb7b9b2, boxes: b, lights: [], openings: [
      { wall: 'north', from: -2.70, to: 2.70, bottom: 0, top: 2.94 }, { wall: 'west', from: -2.58, to: 2.58, bottom: 0, top: 2.94 },
      { wall: 'south', from: -2.684, to: 2.684, bottom: 0, top: 2.94 },
    ] })
    pointLight(T, art, -1.9, 2.56, -1.7, 7, 0xf4faff); room.root.add(art)
    return a.complete(room)
  },
})
