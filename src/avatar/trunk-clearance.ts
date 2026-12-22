import { MathUtils } from 'three'

// Wide props need more side clearance than the collision capsule. Anticipate
// a passing trunk with a lateral step, keeping the gameplay path unchanged.
type Trunk = { x: number; z: number; radius: number }
const cell = 4
const key = (x: number, z: number) => x * 65536 + z
export class TrunkClearance {
  private readonly cells = new Map<number, Trunk[]>()

  add(x: number, z: number, radius: number) {
    const k = key(Math.floor(x / cell), Math.floor(z / cell))
    const group = this.cells.get(k) ?? []
    group.push({ x, z, radius })
    this.cells.set(k, group)
  }

  step(x: number, z: number, yaw: number) {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    let offset = 0
    for (let i = Math.floor((x - 2) / cell); i <= Math.floor((x + 2) / cell); i++)
      for (let j = Math.floor((z - 2) / cell); j <= Math.floor((z + 2) / cell); j++) {
        const group = this.cells.get(key(i, j))
        if (!group) continue
        for (const trunk of group) {
          const dx = x - trunk.x, dz = z - trunk.z
          const side = dx * c - dz * s, along = dx * s + dz * c
          const clearance = trunk.radius + .51 - Math.abs(side)
          if (clearance <= 0) continue
          const approach = 1 - MathUtils.smoothstep(Math.abs(along), .62, 1.85)
          const shift = Math.min(.34, clearance) * approach * MathUtils.smoothstep(Math.abs(side), 0, .2)
          if (shift > Math.abs(offset)) offset = Math.sign(side) * shift
        }
      }
    return offset
  }
}
