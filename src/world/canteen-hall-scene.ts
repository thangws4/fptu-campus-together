import * as T from 'three'
import type { Decor } from '../interiors/rooms/service-shared'
import { canteenFloor, coffeeColumn, westHall, westSupports, type CanteenHall } from './canteen-halls'
import { canteenPlacements } from './campus-layout'
import { pbrMaterial } from './materials'

type Part = { object: T.Object3D; center: T.Vector3; radius: number }
/** Whole halls disappear past this distance; small batches (chair chunks, signs) earlier. */
const hallRange = 175, detailRange = 70

/**
 * Builds the furniture, stalls and shopfronts of both canteen halls into the outdoor scene,
 * reusing the interior decor batches. Returns the per-frame distance culling.
 */
export async function buildCanteenHalls(scene: T.Scene) {
  const [builder, { Decor, renderCanteenHall }, { renderCanteenOneShops }, { RoomModels }] = await Promise.all([
    import('../interiors/builder'), import('../interiors/rooms/service-shared'),
    import('../interiors/rooms/canteen-one-shops'), import('../assets/room-models'),
  ])
  // Counters, columns and shop walls share the outdoor shell's softened photo finish.
  const surface = pbrMaterial('wall')
  const halls = canteenPlacements.map(({ hall, plan: frame, base }) => {
    const group = new T.Group()
    group.name = hall.name
    group.position.set(frame.at[0], base + canteenFloor, frame.at[1]); group.rotation.y = frame.turn
    const decor = new Decor(T, group, builder, new RoomModels())
    // Hall 2 has two continuous rows of counters instead of the standard display cases.
    renderCanteenHall(decor, hall.west ? { ...hall, stalls: [], backStalls: [] } : hall)
    if (hall.west) {
      const [width, depth] = hall.size
      // The dark tile band on 84D follows the cross-aisle between the blue benches.
      const floor = decor.surface([0, .003, 0], width, depth, 'tile', '#565b60', .6)
      floor.material.specular.setHex(0x404040)
      for (const z of westSupports) decor.box([0, .004, z], [width, .004, .59], 0x424142)
      // A soft footprint under each table, batched across both orientations.
      const shade = builder.canvasTexture(64, 64, (ctx, w, h) => {
        const fade = ctx.createLinearGradient(0, 0, w, 0)
        for (const [at, opacity] of [[0, 0], [.24, .15], [.5, .26], [.76, .15], [1, 0]]) {
          fade.addColorStop(at, `rgba(24,19,18,${opacity})`)
        }
        ctx.fillStyle = fade; ctx.fillRect(0, 0, w, h)
        const end = ctx.createLinearGradient(0, 0, 0, h)
        end.addColorStop(0, 'transparent'); end.addColorStop(.1, 'black')
        end.addColorStop(.9, 'black'); end.addColorStop(1, 'transparent')
        ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = end; ctx.fillRect(0, 0, w, h)
      })
      group.add(builder.instanceBatch(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }), hall.rows,
        (pose, row) => {
          pose.position.set(row.x, .008, row.z); pose.rotation.y = row.transverse ? Math.PI / 2 : 0
          pose.scale.set(2.65, 1, row.length + .3)
        }))
      westCounters(decor, hall)
      const [mango, chicken] = hall.stalls
      for (const x of [mango.x, chicken.x - chicken.width / 4, chicken.x + chicken.width / 4]) {
        decor.sign([x, 2.47, 1.28 - westHall.wallZ], 2.53, .49, (ctx, w, h) => {
          ctx.fillStyle = '#f7e5bc'; ctx.fillRect(0, 0, w, h)
          for (let i = 0; i < 5; i++) {
            ctx.fillStyle = ['#dc8631', '#b63f1b', '#f5b743', '#587835', '#924b2e'][i]
            ctx.beginPath(); ctx.ellipse(54 + 101 * i, 97, 42, 73, 0, 0, Math.PI * 2); ctx.fill()
            ctx.fillStyle = '#553827'; ctx.fillRect(17 + 101 * i, 196, 72, 21)
          }
        })
      }
      const mat = hall.openings.find(gap => gap.side < 0 && gap.to < 0)!
      const matX = -width / 2 + 1.9, matZ = (mat.from + mat.to) / 2
      decor.box([matX, .008, matZ], [1.55, .01, 2.05], 0x11742d)
      for (let i = -9; i <= 9; i++) decor.box([matX + i * .076, .015, matZ], [.027, .004, 1.94], 0x259437)
    }
    if (hall.fronts.length) renderCanteenOneShops(decor, hall)
    const coffee = hall.fronts.find(front => front.kind === 'coffee')
    if (coffee) {
      // The bands run flush across the arcade and turn at the coffee counter.
      const [x, z] = coffeeColumn, end = coffee.x + coffee.width / 2
      const stripe = 0x454443
      decor.box([end, .002, (z + coffee.z) / 2], [.42, .004, z - coffee.z - .42], stripe)
      decor.box([x, .002, z], [13.4, .004, .42], stripe)
      decor.box([coffee.x + .105, .002, coffee.z], [coffee.width + .21, .004, .42], stripe)
      const mat = coffee.x - coffee.width / 2 + .65
      decor.box([mat, .006, z - 2.43], [1.55, .012, 2.34], 0x17613a)
      for (let i = -9; i <= 9; i++) decor.box([mat + i * .074, .014, z - 2.43], [.025, .005, 2.2], 0x267441)
    }
    decor.finish(surface)
    group.updateMatrixWorld(true)
    scene.add(group)
    const parts: Part[] = []
    group.traverse(object => {
      if (!(object instanceof T.Mesh)) return
      if (object instanceof T.InstancedMesh) object.computeBoundingSphere()
      else object.geometry.computeBoundingSphere()
      const sphere = (object instanceof T.InstancedMesh ? object.boundingSphere : object.geometry.boundingSphere)!
      const center = sphere.center.clone().applyMatrix4(object.matrixWorld)
      if (sphere.radius < 18) parts.push({ object, center, radius: sphere.radius })
    })
    return { group, center: new T.Vector3(frame.at[0], base, frame.at[1]), parts }
  })
  return (camera: T.Vector3, aerial: boolean) => {
    for (const { group, center, parts } of halls) {
      group.visible = !aerial && center.distanceToSquared(camera) < hallRange ** 2
      if (!group.visible) continue
      for (const part of parts) part.object.visible = part.center.distanceTo(camera) - part.radius < detailRange
    }
  }
}

// Serving windows along the two long sides. +z is the Gamma side (84B).
function westCounters(decor: Decor, hall: CanteenHall) {
  const { width, wallZ, sideWall, counterDepth } = westHall
  const trim = 0x44494c, worktop = 0xbdbeba, wall = 0xcac8bf
  const colors = [0x9b3a19, 0xefab34, 0x638242, 0xb2452a, 0xedcf72]
  for (const end of [-1, 1]) {
    const stalls = end < 0 ? hall.stalls : hall.backStalls
    const yaw = end < 0 ? 0 : Math.PI
    const z = (offset: number) => end * (wallZ - offset)
    decor.box([0, 3.25, z(0)], [width - 2 * sideWall, 6.5, .16], wall)
    for (const stall of stalls) {
      const { x, width: w, name, tagline, titleColor, base, fg, shutter } = stall
      const kitchen = end > 0 && stall === stalls[0]
      decor.box([x, .5, z(.74)], [w, 1, 1.36], base)
      decor.box([x, .09, z(1.43)], [w, .18, .045], trim)
      decor.box([x, 1.025, z(counterDepth / 2 + .02)], [w, .08, counterDepth - .04], worktop)
      decor.box([x, 4.66, z(.12)], [w - .12, 1.69, .11], 0x656a69)
      for (let j = 0; j < 10; j++) decor.box([x, 3.95 + j * .16, z(.22)], [w, .083, .1], 0x999a94)
      const bays = Math.ceil(w / 3.9), bay = w / bays
      for (let i = 0; i < bays; i++) {
        const u = x + (i - (bays - 1) / 2) * bay
        decor.box([u, 1.94, z(.14)], [bay - .08, 1.78, .1], kitchen ? wall : trim)
        if (shutter || (end > 0 && !kitchen && i > 2)) {
          decor.box([u, 1.94, z(1.04)], [bay - .09, 1.74, .09], 0xbfb9a9)
          for (let j = 0; j < 17; j++) decor.box([u, 1.12 + j * .1, z(1.1)], [bay - .09, .082, .055], 0xd4cfbf)
        } else if (kitchen) {
          // Recessed kitchen hatches with a central mullion.
          decor.box([u, 1.91, z(.26)], [bay - .53, 1.35, .14], 0x77736b)
          decor.box([u, 1.91, z(.4)], [.072, 1.58, .16], trim)
          decor.box([u, 2.35, z(.4)], [bay - .28, .071, .16], trim)
        } else {
          for (const y of [1.15, 1.66, 2.17]) {
            decor.box([u, y, z(.48)], [bay - .18, .05, .58], worktop)
            decor.bottles(u, y + .035, z(.47), 10, .24, colors)
          }
          decor.box([u, 1.24, z(1.13)], [.52, .35, .29], trim)
        }
      }
      for (const edge of [-1, 1]) decor.box([x + edge * (w / 2 - .05), 1.93, z(.63)], [.1, 1.78, 1.15], worktop)
      if (kitchen) continue
      const yellow = end < 0 && stall === stalls[stalls.length - 1]
      decor.box([x, 3.25, z(.84)], [w, yellow ? 1.45 : 1, .44], yellow ? 0x423628 : end > 0 ? base : trim)
      const signWidth = end > 0 ? 7.1 : yellow ? 8.2 : w - .035
      const signX = x - (w - signWidth) / 2
      decor.label([signX, 3.25, z(1.08)], signWidth, yellow ? 1.42 : .96, name, tagline, titleColor, fg, yaw)
      // Break up the long shuttered sections with matching fascia above each group of bays.
      if (w > 2 * signWidth) {
        for (const u of [x, x + (w - signWidth) / 2]) {
          decor.label([u, 3.25, z(1.08)], signWidth, yellow ? 1.42 : .96, name, tagline, titleColor, fg, yaw)
        }
      }
      decor.glow([x, 2.72, z(.92)], [w - .24, .035, .07])
    }
  }
}
