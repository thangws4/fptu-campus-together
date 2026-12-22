import * as T from 'three'
import { canvasTexture, instanceBatch } from '../../interiors/builder'
import type { RoomLayout } from '../../interiors/types'
import { pbrMaterial } from '../materials'

type Vector = readonly [number, number, number]
type Piece = { at: Vector; size: Vector; color: number; rotate?: Vector }

export function mountMartialRoof(root: T.Group, room: RoomLayout, eave: number, red: boolean, panels: readonly Piece[], stagger: number) {
  const [width, depth] = room.size, d = depth / 2
  const spans: Piece[] = []
  const frame = 0x758485, silver = 0x9aa7a2
  const box = (x: number, y: number, z: number, w: number, h: number, l: number, color: number, roll = 0) =>
    spans.push({ at: [x, y, z], size: [w, h, l], color, rotate: [0, 0, roll] })
  const material = pbrMaterial('wall', {
    roughness: red ? .48 : .63,
    shader: {
      key: red ? 'dojo-roof-rose' : 'dojo-roof-green',
      patch(shader) {
        const fill = red ? 'vec3(.047, .039, .041)' : 'vec3(.001, .081, .017)'
        shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          totalEmissiveRadiance += ${fill};`)
      }
    }
  })
  const batch = (parts: readonly Piece[], finish: T.Material) =>
    root.add(instanceBatch(new T.BoxGeometry(), finish, parts, (pose, { at, size, color, rotate }) => {
      pose.position.set(...at); pose.scale.set(...size); pose.rotation.set(...(rotate ?? [0, 0, 0]))
      return color
    }))
  batch(panels, material)
  if (red) {
    const x = width / 2 - .26
    const banner = canvasTexture(1024, 96, (ctx, w, h) => {
      ctx.fillStyle = '#9b352b'; ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#f5df98'; ctx.font = 'bold 50px Arial, sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText('VOVINAM · VIỆT VÕ ĐẠO', w / 2, h / 2, w - 40)
    })
    const sign = new T.Mesh(new T.PlaneGeometry(8, .46), new T.MeshBasicMaterial({ map: banner, toneMapped: false }))
    sign.position.set(x - .057, eave - .19, .15); sign.rotation.y = -Math.PI / 2
    root.add(sign)
    box(x, eave - .19, .15, .11, .51, 8.1, frame)
    batch(spans, pbrMaterial('wall'))
    return
  }

  // These two rooms look toward each other from opposite sides of the same gap.
  const side = room.id === 'vo-duong-1' ? -1 : 1
  const edge = width / 2 + 1.62, neighborWidth = 11.7, length = depth - .8
  const centerX = side * (edge + neighborWidth / 2), z = stagger * .49
  const roof = 0x216e42, rise = .74, pitch = Math.atan2(rise, neighborWidth / 2)
  const span = Math.hypot(neighborWidth / 2, rise)
  box(centerX, -.018, z, neighborWidth, .095, length, 0x235a84)
  for (const s of [-1, 1]) {
    box(centerX + s * neighborWidth / 4, eave + rise * .5, z, span + .18, .13, length, roof, -s * pitch)
    for (let i = 0; i < 6; i++) {
      box(centerX + s * (neighborWidth / 2 - .15), eave - .13 - i * .143, z, .15, .078, length, silver)
    }
  }
  for (const x of [side * (edge - .05), side * (edge + neighborWidth - .17)]) {
    for (let i = 0; i < 6; i++) {
      const u = z + (i / 5 - .5) * length
      box(x, eave / 2, u, .15, eave, .16, frame)
      box(x, .12, u, .25, .24, .25, silver)
    }
    for (const y of [.62, 1.13, 2.16, eave - .22]) box(x, y, z, .095, .086, length, frame)
  }
  for (let i = 0; i < 6; i++) {
    const u = z + (i / 5 - .5) * length
    box(centerX, eave - .23, u, neighborWidth, .11, .12, frame)
    for (const s of [-1, 1]) {
      box(centerX + s * neighborWidth / 4, eave + rise * .45, u, span, .105, .11, frame, -s * pitch)
    }
  }
  const threshold = side * (width / 2 + .63)
  box(threshold, -.052, z, 1.08, .105, length + 1.4, 0xa69989)
  box(side * (edge + .31), .465, z, .42, .094, length - 1.9, 0x8a8980)
  for (const offset of [-d / 2, 0, d / 2]) box(side * (edge + .31), .22, z + offset, .32, .44, .17, frame)
  batch(spans, pbrMaterial('wall'))
}
