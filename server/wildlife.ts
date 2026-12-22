import { canWalk, fromTopview, inLake, lakes, type Point } from '../src/world/campus-layout.ts'
import { gameMinuteAt } from '../src/world/game-time.ts'
import { feedDuration, gooseFlockSizes, gooseStride, inSwanWater, swanNursery as center, wildlifeActivity as A, wildlifeHash, type BirdPose, type WildlifeFeed, type WildlifeSnapshot } from '../src/world/wildlife-layout.ts'

const tau = 2 * Math.PI
const mod = (x: number, m: number) => (x % m + m) % m
const turn = (a: number, b: number, limit: number) => a + Math.max(-limit, Math.min(limit, Math.atan2(Math.sin(b - a), Math.cos(b - a))))
const dry = (x: number, z: number) => canWalk(x, z) && !lakes.some(lake => inLake(x, z, lake, .42))
const gooseSpacing = 1.08, goosePace = .86, roostPace = 1.64, waryDistance = 2.75
const swim = (x: number, z: number) => inSwanWater(x, z, 1.05)
const courses: Point[][] = [
  [[308, 410], [336, 416], [360, 412], [386, 413], [408, 428], [419, 448], [425, 429], [417, 412], [395, 401], [375, 389], [356, 391], [331, 398]],
  [[531, 451], [550, 450], [576, 451], [591, 461], [587, 482], [567, 495], [549, 486], [535, 470]],
]

function course(points: Point[]) {
  const ring = points.map(fromTopview)
  const samples = ring.flatMap((at, i): Point[] => {
    const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length]
    const start = mixPoint(at, a, .19), end = mixPoint(at, b, .19)
    return Array.from({ length: 8 }, (_, j) => {
      const t = j / 7
      return mixPoint(mixPoint(start, at, t), mixPoint(at, end, t), t)
    })
  })
  let length = 0
  const segments = samples.map((a, i) => {
    const b = samples[(i + 1) % samples.length], dx = b[0] - a[0], dz = b[1] - a[1], span = Math.hypot(dx, dz)
    const segment = { a, dx, dz, span, end: length + span }
    length += span
    return segment
  })
  return {
    length, home: ring[0],
    sample(distance: number, out: [number, number]) {
      const d = mod(distance, length)
      let lo = 0, hi = segments.length - 1
      while (lo < hi) {
        const mid = (lo + hi) >>> 1
        if (segments[mid].end > d) hi = mid; else lo = mid + 1
      }
      const { a, dx, dz, span, end } = segments[lo], t = 1 - (end - d) / span
      out[0] = a[0] + dx * t; out[1] = a[1] + dz * t
    },
  }
}
function mixPoint(a: Point, b: Point, f: number): Point { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] }

// Short, swept steps keep both server motion and the in-between client interpolation on valid ground.
function steer(bird: BirdPose, x: number, z: number, speed: number, dt: number, walkable: typeof dry, turnRate: number, avoid = true, stride = 0) {
  const dx = x - bird[0], dz = z - bird[1], distance = Math.hypot(dx, dz)
  if (distance < .025) return
  const yaw = Math.atan2(dx, dz), step = Math.min(distance, speed * dt)
  for (let i = 0; i < (avoid ? 7 : 1); i++) {
    const heading = yaw + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * .39
    const u = Math.sin(heading) * step, v = Math.cos(heading) * step
    if (walkable(bird[0] + u, bird[1] + v) && walkable(bird[0] + u * .5, bird[1] + v * .5)) {
      bird[0] += u; bird[1] += v; bird[2] = turn(bird[2], heading, turnRate * dt)
      if (stride) bird[4] = (bird[4] + step / stride) % 1
      return
    }
  }
}

type Viewer = { positionX: number; positionZ: number }
export function createWildlife() {
  const flocks = courses.map((points, i) => {
    const route = course(points), position: [number, number] = [0, 0], birds: BirdPose[] = []
    const distance = i ? 24 : 34
    for (let j = 0; j < gooseFlockSizes[i]; j++) {
      route.sample(distance - j * gooseSpacing, position)
      birds.push([position[0], position[1], 0, A.walk, wildlifeHash(j + 72)])
    }
    return { route, birds, distance, cycle: i * 14, nextGrazing: 18, grazeUntil: 0, roosting: false }
  })
  const swans: BirdPose[] = [[center[0] - .85, center[1] + 5.7, Math.PI / 2, A.swim, 0], [center[0] + .85, center[1] + 5, Math.PI / 2, A.swim, 0]]
  const geese = flocks.flatMap(f => f.birds)
  const food: WildlifeFeed[] = []
  let last: number | undefined, phase = .24, age = 0, roostInitialized = false
  const target: [number, number] = [0, 0]
  function step(at: number, viewers: readonly Viewer[]): WildlifeSnapshot {
    const dt = Math.min(.15, Math.max(0, (at - (last ?? at - 100)) / 1000)); last = at; age += dt
    const minute = gameMinuteAt(at), dark = minute >= 19 * 60 || minute < 5.8 * 60
    for (const flock of flocks) {
      const { birds, route } = flock
      flock.cycle += dt
      if (dark && !roostInitialized) { flock.distance = 0; flock.roosting = true }
      if (!dark) {
        flock.roosting = false
        if (flock.cycle >= flock.nextGrazing) { flock.grazeUntil = flock.cycle + 4.6; flock.nextGrazing = flock.cycle + 21 + 10 * wildlifeHash(Math.floor(age) + birds.length) }
        if (flock.cycle >= flock.grazeUntil) flock.distance = mod(flock.distance + dt * goosePace, route.length)
      } else if (!flock.roosting) {
        const distanceHome = flock.distance > route.length * .5 ? flock.distance - route.length : flock.distance
        if (Math.abs(distanceHome) <= roostPace * dt) { flock.distance = 0; flock.roosting = true }
        else flock.distance = mod(flock.distance - Math.sign(distanceHome) * roostPace * dt, route.length)
      }
      for (let j = 0; j < birds.length; j++) {
        const bird = birds[j], seed = wildlifeHash(j + birds.length), wobble = .12 * Math.sin(age * .9 + j * 2.4)
        if (flock.roosting) {
          const angle = j * tau / birds.length, x = route.home[0] + Math.cos(angle) * 1.05, z = route.home[1] + Math.sin(angle) * 1.05
          if (!roostInitialized) { bird[0] = x; bird[1] = z; bird[2] = Math.PI / 2 - angle }
          steer(bird, x, z, 1.75, dt, dry, 4, true, gooseStride)
          bird[3] = (bird[0] - x) ** 2 + (bird[1] - z) ** 2 < .04 ? A.sleep : A.walk
          if (bird[3] === A.sleep) bird[2] = turn(bird[2], Math.PI / 2 - angle, dt * 2)
          continue
        }
        route.sample(flock.distance - j * gooseSpacing, target)
        const x = target[0] + wobble, z = target[1] + (seed - .5) * .35
        let repelX = 0, repelZ = 0
        if (!dark) for (const p of viewers) {
          const dx = bird[0] - p.positionX, dz = bird[1] - p.positionZ, d = dx * dx + dz * dz
          if (d >= waryDistance ** 2) continue
          const force = waryDistance / Math.max(.2, Math.sqrt(d)) - 1
          repelX += (d > .001 ? dx : Math.sin(bird[2])) * force
          repelZ += (d > .001 ? dz : Math.cos(bird[2])) * force
        }
        if (repelX || repelZ) {
          const force = Math.hypot(repelX, repelZ), extent = Math.min(2.2, force * 1.24) / force
          steer(bird, x + repelX * extent, z + repelZ * extent, 1.88, dt, dry, 5, true, gooseStride)
          bird[3] = (age + seed) % 3 < .94 ? A.flap : A.walk
        } else {
          steer(bird, x, z, dark ? 2.26 : 1.29, dt, dry, 4, true, gooseStride)
          bird[3] = !dark && flock.cycle < flock.grazeUntil ? A.graze : A.walk
        }
      }
    }
    roostInitialized = true
    for (let i = food.length - 1; i >= 0; i--) if (at - food[i].at > feedDuration) food.splice(i, 1)
    const ritual = age % 39, heart = ritual > 31, preen = ritual > 19 && ritual < 23.2
    if (!heart && !preen) phase = mod(phase + dt * .115, tau)
    const x = center[0] + 5.6 * Math.sin(phase), z = center[1] + 5.2 * Math.cos(phase)
    const heading = Math.atan2(5.6 * Math.cos(phase), -5.2 * Math.sin(phase))
    for (let i = 0; i < swans.length; i++) {
      const bird = swans[i], side = 2 * i - 1, spread = heart ? .69 : 1.04
      let tx = x + side * spread * Math.cos(heading) - i * .85 * Math.sin(heading) * Number(!heart)
      let tz = z - side * spread * Math.sin(heading) - i * .85 * Math.cos(heading) * Number(!heart)
      let baitDistance = 13 ** 2, bait: WildlifeFeed | undefined
      for (const current of food) {
        const d = (bird[0] - current.to[0]) ** 2 + (bird[1] - current.to[1]) ** 2
        if (d < baitDistance) { bait = current; baitDistance = d }
      }
      if (bait) { tx = bait.to[0] + side * 1.04; tz = bait.to[1] + i * .95 }
      if (!swim(tx, tz)) { tx = x; tz = z }
      steer(bird, tx, tz, bait ? 2.25 : 1.03, dt, swim, 2.5, false)
      if (heart && !bait) bird[2] = turn(bird[2], heading - side * Math.PI / 2, 3 * dt)
      bird[3] = heart && !bait ? A.heart : (preen || baitDistance < 1.4) ? A.preen : A.swim
    }
    return { type: 'wildlife', at, geese, swans }
  }
  return { step, food }
}
