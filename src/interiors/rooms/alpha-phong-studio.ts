import { centered, infoSpot, seeded } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairBlock, chairSeat, classRoom, front, roomBounds, steps } from './alpha-class-shared.ts'

const id = 'alpha-phong-studio', w = 11.85, d = 9.15, h = 3.13
const uplights = [{ x: -3.47, z: -2.59, angle: 2.32 }, { x: 3.25, z: -2.36, angle: -2.15 }, { x: 4.17, z: -1.7, angle: -2.13 }]
const layout = {
  id, name: 'Phòng Studio', building: 'alpha', floor: 2, size: [w, d, h], walkable: roomBounds(w, d),
  colliders: [centered(0, -3.08, 3.38, .83, .9), chairBlock(0, -3.88), centered(-4.82, .15, 1.00, 2.25, .9),
    ...uplights.map(({ x, z }) => centered(x, z, .65, .62, 2.23)), centered(-4.75, -1.63, .65, .45, 1.15), centered(2.1, .36, .73, .69, 1.69),
    centered(5.36, -.18, .96, 3.17, .9), chairBlock(4.54, -.18), centered(5.5, -2.55, .64, 1.4, 2.15), centered(5.64, -2.85, .42, 3.44, 2.99)],
  spawn: { at: [4.13, 2.7], yaw: -2.49 }, exit: { at: [5.41, 2.7], range: 1.03 },
  seats: [{ ...chairSeat('dan-chuong-trinh', 'Ghế bàn dẫn', 0, -3.88, 0, [.59, -3.88]), pose: 'desk' },
    { ...chairSeat('dung-phim', 'Ghế bàn dựng', 4.54, -.18, Math.PI / 2, [3.92, -.18]), pose: 'laptop' },
    ...[-.53, .15, .83].map((z, i) => ({ ...chairSeat(`sofa-${i + 1}`, 'Ghế sofa', -4.72, z, Math.PI / 2, [-3.93, z], 0, .45), pose: 'sofa' as const }))],
  infoSpots: [infoSpot({ id: `${id}-quay`, name: 'Trường quay phông xanh', group: 'Tòa Alpha', at: [-.59, -1.91], icon: '◉', description: 'Phông xanh phủ góc trường quay, phía trước là bàn dẫn FPT Edu. Ray trên trần, đèn cánh chắn và chân máy tạo bố cục quay.', range: 1.7 }),
    infoSpot({ id: `${id}-hau-ky`, name: 'Bàn dựng và cửa sổ quan sát', group: 'Tòa Alpha', at: [.37, 2.29], icon: '▣', description: 'Bàn dựng có màn hình, bàn phím, loa kiểm âm hai bên và cửa sổ quan sát nhỏ bên dưới biển FPT Edu Hòa Lạc Campus.', range: 1.7 })],
} satisfies RoomLayout

function fpt(c: CanvasRenderingContext2D, w: number, h: number, campus: boolean) {
  c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = 'bold 48px Georgia'
  for (const [i, color] of ['#0868ad', '#ea702c', '#359749'].entries()) {
    const x = w * .277 + i * 43, y = (campus ? h * .405 : h * .5) - i * 2
    c.fillStyle = color; c.beginPath(); c.moveTo(x - 23, y + 29); c.lineTo(x - 14, y - 23); c.lineTo(x + 31, y - 30); c.lineTo(x + 23, y + 25); c.closePath(); c.fill()
    c.fillStyle = '#fff9ea'; c.fillText('FPT'[i], x + 3, y + 1)
  }
  c.fillStyle = '#184062'; c.textAlign = 'left'; c.font = '50px Georgia'; c.fillText('Edu', w * .277 + 134, campus ? h * .397 : h * .49)
  if (campus) { c.fillStyle = '#34794d'; c.textAlign = 'center'; c.font = 'bold 25px sans-serif'; c.fillText('HÒA LẠC CAMPUS', w * .5, h * .76) }
}

export const alphaPhongStudio = defineRoom({
  ...layout,
  async build() {
    const r = await classRoom(layout, { floor: 0xaaa198, walls: 0xc6c6c6, ceiling: 0xb3b2af, finish: 'carpet' })
    const { T, box, tube, rounded } = r
    const acoustic = r.texture('acoustic-panels', 96, 96, (c, cw, ch) => {
      c.fillStyle = '#d9d8d4'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#c2c2bf'; c.fillRect(7, 7, cw - 14, ch - 14)
      c.fillStyle = '#848b89'; for (let y = 11; y < ch - 9; y += 4) for (let x = 11; x < cw - 9; x += 4) { c.beginPath(); c.arc(x, y, .78, 0, 7); c.fill() }
    })
    for (const wall of ['south', 'east', 'west'] as const) for (const y of steps(4, .49, .67)) for (const u of steps(wall === 'south' ? 17 : 13, wall === 'south' ? -5.40 : -4.05, .675)) {
      if (wall === 'east' && (u > 1.7 && u < 3.7 && y < 2.52 || u < .3)) continue
      if (wall === 'west' && u > .95 && u < 2.8 && y < 2.53) continue
      if (wall === 'south' && ((u > -1.65 && u < 2.15 && (y > 1.15 && y < 2.49)) || (u < -3.6 && y < 2.46))) continue
      r.wallPlane(acoustic, wall, u, y, .657, .657, .031)
    }
    r.door('east', 2.7, 1.47, 2.21, 1); r.door('west', 1.87, 1.04, 2.19, 1)
    const cyclorama = r.texture('green-cyclorama', 512, 256, (c, cw, ch) => {
      const g = c.createRadialGradient(cw * .48, ch * .42, 1, cw * .51, ch * .49, cw * .62)
      g.addColorStop(0, '#63af48'); g.addColorStop(.72, '#478d43'); g.addColorStop(1, '#396d38'); c.fillStyle = g; c.fillRect(0, 0, cw, ch)
    }, { unlit: true })
    r.wallPlane(cyclorama, 'north', -.04, 1.435, 11.71, 2.82, .043)
    r.wallPlane(cyclorama, 'west', -3.67, 1.435, 1.72, 2.82, .044)
    box(0, 2.785, -d / 2 + .105, 5.98, .158, .16, 0x333538)
    tube([-3.12, 2.80, -4.43], [3.12, 2.80, -4.43], .053, 0x535757)
    const curtainGeometry = new T.PlaneGeometry(3.44, 2.80, 96, 9), folds = curtainGeometry.attributes.position
    for (let i = 0; i < folds.count; i++) {
      const x = folds.getX(i), y = folds.getY(i), wave = Math.sin(x * 44.5 + y * .81) + Math.sin(x * 73.2 - y * 1.2) * .16
      folds.setZ(i, wave * (.069 + (.6 - y / 3) * .03)); folds.setY(i, y + (y < -1.35 ? Math.sin(x * 32) * .019 : 0))
    }
    curtainGeometry.computeVertexNormals()
    const curtainCanvas = document.createElement('canvas'), cw = 96, ch = 192
    curtainCanvas.width = cw; curtainCanvas.height = ch
    const c = curtainCanvas.getContext('2d')!, rand = seeded(91)
    c.fillStyle = '#35373b'; c.fillRect(0, 0, cw, ch)
    for (let i = 0; i < 750; i++) { c.fillStyle = i % 2 ? '#c6c8d516' : '#0c0e18a0'; c.fillRect(rand() * cw, rand() * ch, .6, 2 + rand() * 9) }
    const cloth = new T.CanvasTexture(curtainCanvas); cloth.colorSpace = T.SRGBColorSpace; cloth.wrapS = T.RepeatWrapping; cloth.repeat.x = 8
    const curtain = new T.Mesh(curtainGeometry, new T.MeshPhongMaterial({ map: cloth, side: T.DoubleSide, shininess: 12, specular: 0x30333d }))
    curtain.position.set(5.69, 1.435, -2.85); curtain.rotation.y = -Math.PI / 2; r.extra.push(curtain)
    box(5.66, 2.873, -2.85, .1, .12, 3.46, 0x4b4b4c)
    box(0, .785, -3.08, 3.39, .078, .85, 0xe6e7e0)
    box(0, .383, -2.68, 3.21, .73, .095, 0xdfe0d9)
    for (const x of steps(56, -1.59, .058)) box(x, .402, -2.627, .027, .665, .016, 0xe9e8e1)
    for (const x of [-1.64, 1.64]) box(x, .383, -3.08, .087, .73, .83, 0xdadcd6)
    r.plane(r.texture('presenter-logo', 512, 140, (c, cw, ch) => fpt(c, cw, ch, false), { unlit: true, alpha: true }), [0, .452, -2.611], 1.75, .425)
    r.chair(0, -3.88, 0, 0x484b4d, 0, true)
    r.shadow(0, -3.13, 4.14, 1.48)
    for (const rail of [-3.78, 3.78]) box(rail, h - .15, -1.63, .056, .08, 5.18, 0x272c2d)
    box(0, h - .15, -.24, 7.59, .062, .06, 0x272c2d)
    function lamp(x: number, y: number, z: number, angle: number, stand: boolean) {
      const a = Math.sin(angle), b = Math.cos(angle), p = (u: number, dy: number, v: number) => [x + b * u + a * v, y + dy, z - a * u + b * v] as const
      if (stand) {
        tube([x, .18, z], [x, y, z], .026, 0x252b2e)
        for (const a of [0, 2.094, 4.188]) { const dx = Math.sin(a), dz = Math.cos(a); tube([x, .39, z], [x + dx * .39, .041, z + dz * .39], .022, 0x333637); tube([x, .2, z], [x + dx * .25, .092, z + dz * .25], .013, 0x353739) }
      } else tube([x, y + .12, z], [x, h - .15, z], .032, 0x272b2d)
      box(...p(0, 0, 0), stand ? .47 : .26, .24, .15, stand ? 0x282d31 : 0x2f5475, angle)
      box(...p(0, 0, .083), stand ? .411 : .223, .179, .024, 0xbcd1b9, angle, true)
      for (const yy of [-.055, 0, .055]) box(...p(0, yy, .101), stand ? .377 : .21, .017, .011, 0x667a73, angle)
      for (const s of [-1, 1]) { box(...p(s * (stand ? .272 : .162), 0, .101), .093, .235, .022, 0x22262a, angle + s * .45); box(...p(0, s * .133, .116), stand ? .43 : .24, .062, .019, 0x22262a, angle) }
    }
    for (const { x, z, angle } of uplights) lamp(x, 1.98, z, angle, true)
    lamp(-3.77, 2.68, -.61, 2.7, false); lamp(-3.77, 2.65, -2.04, 2.66, false); lamp(3.77, 2.64, -2.49, -2.56, false)
    tube([-3.83, 2.83, -.58], [-4.72, .96, -1.68], .008, 0xcfb45b)
    tube([-3.83, 2.83, -2.09], [-4.77, .86, -1.68], .008, 0x343a3b)
    box(-4.75, .57, -1.63, .53, 1.13, .39, 0x3b444b)
    for (const [i, y] of steps(6, .17, .145).entries()) { box(-4.75, y, -1.422, .43, .11, .037, i === 1 || i === 2 ? 0xa2602d : 0x4e6a78); box(-4.62, y, -1.392, .076, .039, .016, 0xc3b9a3) }
    tube([-5.53, .045, -1.23], [-5.53, .42, -1.23], .069, 0xa7352a); box(-5.53, .423, -1.23, .109, .08, .096, 0x494446)
    box(-4.87, .205, .15, .86, .394, 2.28, 0x303638)
    rounded([-5.23, .623, .15], [.222, .585, 2.25], 0, 0x3a3e40)
    for (const z of [-.53, .15, .83]) rounded([-4.72, .395, z], [.626, .108, .656], 0, 0x565855)
    for (const z of [-.976, 1.276]) rounded([-4.85, .54, z], [.92, .28, .17], 0, 0x363c3b)
    r.shadow(-4.73, .15, 1.29, 2.66)
    // Tripod camera facing the presenter, with lens barrel, hood and flip-out display.
    const [cx, cz] = [2.1, .36]
    for (const a of [.18, 2.274, 4.369]) tube([cx, 1.21, cz], [cx + Math.sin(a) * .39, .045, cz + Math.cos(a) * .39], .034, 0x292f32)
    tube([cx, 1.17, cz], [cx, 1.44, cz], .063, 0x3a4042)
    rounded([cx, 1.52, cz], [.24, .208, .324], -.43, 0x232a30)
    tube([cx -.068, 1.525, cz -.144], [cx -.153, 1.525, cz -.323], .084, 0x33393e)
    tube([cx -.154, 1.525, cz -.324], [cx -.16, 1.525, cz -.337], .057, 0x476b7c)
    box(cx + .16, 1.56, cz + .013, .142, .109, .019, 0x343c46, -.24)
    box(cx + .16, 1.56, cz + .026, .119, .082, .008, 0x526d7c, -.24, true)
    r.wallBox('east', -.06, 1.69, .07, 3.74, .99, .141, 0x4d5759)
    const view = r.texture('edit-view', 512, 130, (c, cw, ch) => {
      c.fillStyle = '#bac6b7'; c.fillRect(0, 0, cw, ch); c.fillStyle = '#b2b42c'; c.fillRect(6, 9, cw * .32, ch * .86)
      c.save(); c.translate(-4, 1); c.scale(.5, .73); fpt(c, cw, ch, false); c.restore(); c.fillStyle = '#dde0cd'; c.fillRect(cw * .38, 7, cw * .59, 8)
      c.fillStyle = '#788f94'; for (let i = 1; i <= 4; i++) c.fillRect(cw * (.26 + i * .125), ch - 35, cw * .087, 30)
    }, { unlit: true })
    r.wallPlane(view, 'east', -.06, 1.69, 3.60, .87, .148)
    r.wallPlane(r.texture('studio-sign', 512, 160, (c, cw, ch) => fpt(c, cw, ch, true), { unlit: true, alpha: true }), 'east', -.06, 2.48, 1.82, .52, .145)
    const editBox = (x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0) =>
      box(z + 1.5, y, .17 - x, w, h, d, color, yaw + Math.PI / 2)
    const editTube = (a: readonly [number, number, number], b: readonly [number, number, number], r: number, color: number) =>
      tube([a[2] + 1.5, a[1], .17 - a[0]], [b[2] + 1.5, b[1], .17 - b[0]], r, color)
    editBox(.35, .754, 3.86, 3.17, .071, .96, 0xe1e1d8)
    editBox(.35, .186, 4.02, 3.04, .051, .59, 0xb8b8b2)
    editBox(.35, .867, 4.125, 2.82, .049, .37, 0xcdcfca)
    for (const x of [-1.19, 1.89]) for (const z of [3.43, 4.23]) editBox(x, .376, z, .047, .741, .05, 0x303639)
    r.monitor(5.61, -.18, front + Math.PI / 2, .82, .893, true, 2)
    for (const x of [-.43, 1.12]) {
      editBox(x, 1.079, 4.11, .35, .38, .281, 0x323637)
      editTube([x, 1.032, 3.964], [x, 1.032, 3.941], .105, 0x696657)
      editTube([x, 1.032, 3.941], [x, 1.032, 3.933], .078, 0xa5a173)
      editTube([x, 1.185, 3.965], [x, 1.185, 3.942], .039, 0x25282a)
    }
    editBox(.53, .806, 3.55, .553, .029, .167, 0x292d31, -.06); rounded([5.03, .813, .22], [.078, .039, .117], Math.PI / 2, 0x2d3435)
    editBox(1.53, .962, 3.93, .36, .351, .40, 0xadb6b2); editBox(1.53, .972, 3.720, .3, .272, .022, 0x879a9c)
    r.chair(4.54, -.18, Math.PI / 2, 0x45484c, 0, true); r.television(5.5, 1.65, -2.55, front + Math.PI / 2, 1.36, true)
    for (const x of [-2.1, .25, 2.9]) lamp(x, h - .29, -1.82, .53, false)
    for (const x of [-2.3, 2.3]) for (const z of [-3.11, -.09, 2.84]) { r.lightPanel(x, z); r.socket(x, z + .59) }
    r.cassette(0, .72); r.fan(3.66, 3.63, -1.81)
    r.fill(.15, 2.66, -2.32, 0xfff3df, 7.5, 5); r.fill(.47, 2.58, 2.7, 0xe9f3ff, 5, 4.6)
    return r.finish()
  },
})
