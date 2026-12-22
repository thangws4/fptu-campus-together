import type { Scene } from 'three'
import { alphaShedParking, groundHeight, parkingLayout, world } from './campus-layout'

export function parkingScenery(scene: Scene, b: {
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw?: number, roll?: number): void;
}, label: (scene: Scene, text: string, x: number, y: number, z: number, width: number, height: number, yaw: number, bg: string) => void,
placeLamp: (x: number, z: number, yaw: number) => void) {
  const steel = 0x516266, shades = [0x41575b, 0x748289, 0x546a70], radius = .071
  for (const { at: [x, z], size: [w, d], lift, turn, color } of [...parkingLayout.markers, ...alphaShedParking.marks])
    b.box(x, groundHeight(x, z) + lift, z, w, .006, d, color, turn)
  for (const { at: [x, z], size: [w, d], turn } of parkingLayout.curbs)
    b.box(x, groundHeight(x, z) + .067, z, w, .115, d, 0x9a9385, turn)

  for (const canopy of parkingLayout.canopies) {
    const { size: [w, d], height, turn, roof, posts } = canopy
    const beam = (u: number, y: number, v: number, width: number, h: number, depth: number, color: number, yaw = turn, roll = 0) => {
      const [x,z] = world(u, v, canopy)
      b.box(x, groundHeight(x, z) + y, z, width, h, depth, color, yaw, roll)
    }
    for (const side of [-1, 1]) {
      beam(0, height - .09, side * d * .46, w, .14, .12, steel)
      beam(0, height + .025, side * d * .25, d * .52, .082, w + .1, roof, turn + Math.PI / 2, side * .064)
      beam(0, height - .01, side * d * .50, w + .13, .13, .081, 0x596a6e)
      for (let n = 0; n < 4; n++) {
        const v = side * (.19 + (n + .5) * d / 8), y = height + .08 + .064 * (d * .25 - Math.abs(v))
        beam(0, y, v, w + .07, .027, .05, shades[n % shades.length])
      }
    }
    beam(0, height + .09 + .016 * d, 0, w + .15, .08, .15, 0x6c7d7c)
    for (const { at: [x, z], size: [a, c] } of posts) {
      const y = groundHeight(x, z)
      b.box(x, y + height / 2, z, a, height, c, steel, turn)
      b.box(x, y + .09, z, a + .11, .18, c + .11, 0x9da69d, turn)
    }
    const bayCount = posts.length / 2 - 1, end = w / 2 - .27
    for (let i = 0; i <= bayCount; i++) {
      const u = -end + 2 * end * i / bayCount
      beam(u, height - .19, 0, .096, .145, d - .3, steel)
      if (i % 2 === 1) beam(u, height - .31, 0, .092, .049, 1.12, 0xe9dbb6)
    }
    const [x, z] = world(Math.min(1.1, w / 3), d / 2 + 1.4, canopy)
    if (w > 15) placeLamp(x, z, turn - Math.PI / 2)
    const [u, v] = world(-w / 2 + Math.min(2.4, w / 4), d / 2 + .041, canopy)
    label(scene, 'P', u, groundHeight(u, v) + height - .17, v, .63, .58, turn, '#225c91')
  }

  const { arrival: [x, z] } = parkingLayout.sites.find(site => site.id === 'epsilon-overflow')!
  const u = x + 1.4, v = z + .58, y = groundHeight(u, v)
  b.box(u, y + 1.07, v, radius, 2.12, radius, steel)
  label(scene, 'P', u, y + 1.97, v + .048, .56, .48, 0, '#225c91')
  placeLamp(x - 2.9, z + 2.65, Math.PI / 2)
}
