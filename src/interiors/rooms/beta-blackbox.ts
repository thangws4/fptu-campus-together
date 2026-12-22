import { centered, infoSpot } from '../kit.ts'
import { defineRoom, type RoomLayout } from '../types.ts'
import { chairCollider, footprint, ink, rect, roomArt, seat, tau, type Chair } from './beta-delta-shared.ts'

const chairs: Chair[] = [-5.75, -4.96, -4.17, -3.38].map(x => ({ x, z: 4.79, yaw: Math.PI, kind: 'student', color: 0x272a29 }))
const layout = {
  id: 'beta-blackbox', name: 'Blackbox', building: 'beta', floor: 1,
  size: [14.6, 11.6, 3.94], walkable: [rect(13.95, 11.05)],
  colliders: [...chairs.map(chairCollider), centered(-6.89, .13, .4, .49, 3.46), centered(6.91, 2.63, .38, .48, 3.46)],
  spawn: { at: [0, 4.34], yaw: Math.PI }, exit: { at: [0, 5.01], range: 1.29 },
  seats: chairs.map((chair, i) => seat(chair, i, [chair.x, 4], 'Ghế rời hậu đài')),
  infoSpots: [
    infoSpot({ id: 'blackbox-mirror', name: 'Gương tập toàn thân', group: 'Blackbox · Beta', at: [0, -4.6], icon: '▣', description: 'Mảng gương lớn ở cuối phòng dùng để quan sát đội hình và động tác khi tập trên sàn gỗ.', range: 1.8 }),
    infoSpot({ id: 'blackbox-stage', name: 'Sàn diễn Blackbox', group: 'Blackbox · Beta', at: [0, -.25], icon: '★', description: 'Rèm đen và hệ rọi trần bao kín sàn tập. Phòng dùng sàn phẳng thay vì sân khấu và hàng ghế cố định, nên có thể thay đổi cách bố trí.', range: 2.2 }),
  ],
} satisfies RoomLayout

export const betaBlackbox = defineRoom({
  ...layout,
  async build() {
    const a = await roomArt(layout, { floor: 0xad621e, walls: 0x292926, ceiling: 0x38302b })
    const { T, root, box, tube, round, floor, cassette, door, chair } = a
    // Reflector is only needed when the client builds the Blackbox, not by the server.
    const { Reflector } = await import('three/addons/objects/Reflector.js')
    const [w, d, h] = layout.size
    const parquet = floor('herringbone', 0x9c541a, 1.78)
    const varnish = parquet.material as InstanceType<typeof T.MeshPhongMaterial>
    varnish.specular.setHex(0x76634b)
    varnish.shininess = 75
    // Generate one pleated mesh for all curtain runs, including the short legs at the mirror.
    const vertices: number[] = [], colors: number[] = [], elements: number[] = [], color = new T.Color()
    const curtainTop = h - .43
    function curtain(x: number, z: number, nx: number, nz: number, length: number, phase: number) {
      const sx = nz, sz = -nx
      const segments = Math.ceil(length * 39), vertical = 3, start = vertices.length / 3
      for (let u = 0; u <= segments; u++) {
        const s = u / segments * length, a = s * tau / .115 + phase, side = Math.cos(a)
        for (let v = 0; v <= vertical; v++) {
          const f = v / vertical, wave = (.055 * side + .009 * Math.cos(a * 2.0) + .016 * Math.sin(s * 2.2 + f * 2.1)) * (1.07 - f * .22)
          vertices.push(x + sx * s + nx * wave, .039 + f * curtainTop + (1 - f) * .031 * Math.cos(s * 9), z + sz * s + nz * wave)
          color.setHex(v === vertical ? 0x3c4141 : 0x363c3d).multiplyScalar(.90 + side * .13 + Math.cos(u * .17) * .04)
          colors.push(color.r, color.g, color.b)
        }
      }
      for (let u = 0; u < segments; u++) for (let v = 0; v < vertical; v++) {
        const n = start + u * (vertical + 1) + v, b = n + vertical + 1
        elements.push(n, b, b + 1, n, b + 1, n + 1)
      }
      function rail(y: number, tint: number, width: number) {
        tube([x, y, z], [x + sx * length, y, z + sz * length], width, tint)
      }
      rail(h - .402, 0x50575c, .026); rail(h - .382, 0x465d6b, .016)
    }
    curtain(-7.03, 5.55, 1, 0, 5.13, .4); curtain(-7.03, -.28, 1, 0, 5.28, 1.7)
    curtain(7.03, -5.56, -1, 0, 7.93, 1.3); curtain(7.03, 2.91, -1, 0, 2.63, 2.5)
    curtain(-7.02, -5.56, 0, 1, 3.37, .2); curtain(3.65, -5.56, 0, 1, 3.37, .6)
    curtain(7.04, 5.59, 0, -1, 6.16, 1.4); curtain(-.88, 5.59, 0, -1, 6.16, 2.3)
    const cloth = new T.BufferGeometry()
    cloth.setAttribute('position', new T.Float32BufferAttribute(vertices, 3)); cloth.setAttribute('color', new T.Float32BufferAttribute(colors, 3)); cloth.setIndex(elements); cloth.computeVertexNormals()
    root.add(new T.Mesh(cloth, new T.MeshPhongMaterial({
      vertexColors: true, side: T.DoubleSide,
      emissive: 0x101619, specular: 0x252629, shininess: 12,
    })))
    const mirror = new Reflector(new T.PlaneGeometry(7.26, 2.47), { color: 0x9a9c96, textureWidth: 512, textureHeight: 264, clipBias: .003, multisample: 0 })
    mirror.position.set(0, 1.48, -5.74); root.add(mirror); a.cleanup.push(() => mirror.dispose())
    for (const x of [-3.64, -1.83, .0, 1.83, 3.64]) box(x, 1.47, -5.727, .025, 2.49, .032, 0x494a48)
    for (const y of [.237, 2.72]) box(0, y, -5.721, 7.28, .052, .045, 0x4f4b47)
    box(0, 3.05, -5.62, 7.27, .37, .38, 0x3b3735)
    for (const [x, z] of [[-6.89, .13], [6.91, 2.63]]) box(x, 1.73, z, .4, 3.46, .49, 0x393837)
    for (let x = -7; x < 7.1; x += .69) box(x, h - .21, 0, .021, .034, d, 0x4f4944)
    for (let z = -5.55; z <= 5.56; z += .68) box(0, h - .204, z, w, .028, .024, 0x5a5149)
    for (const x of [-5.21, -.02, 5.25]) {
      box(x, h - .35, 0, .053, .084, d - .4, 0x201f1e)
      for (const z of [-4.01, -2.03, .12, 2.19, 4.39]) {
        const tilt = Math.atan2(x, 7.5)
        round([x, h - .47, z], [.091, .196, .091], ink, [0, 0, -tilt]); box(x - .024 * x, h - .572, z, .122, .024, .125, 0xfff1d9, 0, true)
        tube([x, h - .33, z + .43], [x + .22, h - .235, z + .1], .009, 0x776951)
      }
    }
    cassette(-2.45, -2.35, h - .215, .87, 0xd9a46a); cassette(2.51, 2.61, h - .22, .91, 0xd2a067)
    for (const [x, z] of [[-3.3, -2.6], [2.5, 1.8], [0, -3.7]]) {
      const light = new T.PointLight(0xffd5a0, 26, 8.5, 2); light.position.set(x, h - .48, z); root.add(light)
    }
    door('south', 0, 1.42, 0x343432)
    for (const c of chairs) chair(c)
    return a.finish()
  },
})
