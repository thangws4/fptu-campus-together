import { feedFlight, inSwanWater, koiCount, swanNursery as nursery, wildlifeHash, type ShoreTarget, type WildlifeFeed } from './wildlife-layout'
const tau = Math.PI * 2
export const koiStep = 1 / 20

export type Koi = {
  x: number; z: number; prevX: number; prevZ: number; yaw: number; prevYaw: number;
  vx: number; vz: number; seed: number; near: number; eating: boolean; nip: number;
}

export class KoiSchool {
  readonly fish: Koi[] = Array.from({ length: koiCount }, (_, i) => {
    const a = i * 2.39996323, r = 1.5 + .63 * i, seed = wildlifeHash(35 + i)
    let x = nursery[0] + Math.cos(a) * r, z = nursery[1] + Math.sin(a) * r
    if (!inSwanWater(x, z, 1)) { x = nursery[0] + Math.cos(a) * 4; z = nursery[1] + Math.sin(a) * 4 }
    return { x, z, prevX: x, prevZ: z, vx: Math.sin(a), vz: Math.cos(a), yaw: a, prevYaw: a, seed, near: 0, eating: false, nip: 0 }
  })

  step(at: number, visitors: readonly ShoreTarget[], food: readonly WildlifeFeed[]) {
    const t = (at % 10800000) * .001
    for (const fish of this.fish) { fish.prevX = fish.x; fish.prevZ = fish.z; fish.prevYaw = fish.yaw }
    for (let i = 0; i < this.fish.length; i++) {
      const fish = this.fish[i], { x, z, seed } = fish
      let nearest = Infinity, target: ShoreTarget | undefined, meal: WildlifeFeed | undefined
      for (const visitor of visitors) {
        const d = (visitor.x - x) ** 2 + (visitor.z - z) ** 2
        if (d < nearest) { nearest = d; target = visitor }
      }
      let closestMeal = Infinity
      for (const event of food) {
        if (at < event.at + feedFlight - 170) continue
        const d = (event.to[0] - x) ** 2 + (event.to[1] - z) ** 2
        if (d < closestMeal) { closestMeal = d; meal = event }
      }
      const attracted = !!(meal || target)
      const angle = t * (attracted ? .95 : .19) + i * 2.39996323
      let tx: number, tz: number, radius: number
      if (meal) { tx = meal.to[0]; tz = meal.to[1]; radius = .3 + seed * 1.58 }
      else if (target) { tx = target.x; tz = target.z; radius = .75 + seed * 2.35 }
      else { tx = nursery[0] + 1.7 * Math.sin(t * .12); tz = nursery[1] + 1.4 * Math.sin(t * .08); radius = 1.8 + seed * 10.3 }
      const goalX = tx + Math.cos(angle) * radius, goalZ = tz + Math.sin(angle) * radius
      if (inSwanWater(goalX, goalZ, .66)) { tx = goalX; tz = goalZ }
      let dx = tx - x, dz = tz - z
      const distance = Math.hypot(dx, dz)
      const speed = (meal ? 8.7 : attracted ? 6.8 : 2.15) * (.86 + seed * .25)
      const seek = Math.min(speed / Math.max(distance, .01), meal ? 4.8 : 2.7)
      dx *= seek; dz *= seek
      for (let j = 0; j < this.fish.length; j++) {
        if (i === j) continue
        const other = this.fish[j], ox = x - other.prevX, oz = z - other.prevZ, d = ox * ox + oz * oz
        if (d > 4.25) continue
        const repel = d < .67 ? 1.25 * (.67 - d) / Math.max(.035, d) : 0
        dx += ox * repel + other.vx * .019
        dz += oz * repel + other.vz * .019
      }
      fish.vx += (dx - fish.vx) * .30; fish.vz += (dz - fish.vz) * .30
      const moveX = fish.vx * koiStep, moveZ = fish.vz * koiStep
      if (inSwanWater(x + moveX, z + moveZ, .55)) { fish.x += moveX; fish.z += moveZ }
      else if (inSwanWater(x + moveX, z, .55)) { fish.x += moveX; fish.vz = 0 }
      else if (inSwanWater(x, z + moveZ, .55)) { fish.z += moveZ; fish.vx = 0 }
      else { fish.vx *= .2; fish.vz *= .2 }
      if (fish.vx ** 2 + fish.vz ** 2 > .035) {
        const yaw = Math.atan2(fish.vx, fish.vz), delta = yaw - fish.yaw
        fish.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (meal ? .54 : .35)
      }
      fish.near += ((attracted ? 1 : 0) - fish.near) * .16
      fish.eating = !!meal && closestMeal < 3.1 ** 2 && at > meal.at + feedFlight
      const nibble = (t * (fish.eating ? 2.4 : 1.2) + seed * 117) % tau
      fish.nip = attracted && distance < 2.6 ? Math.max(0, Math.cos(nibble)) ** 8 : 0
    }
  }
}
