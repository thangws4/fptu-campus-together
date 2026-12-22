import type { Group } from 'three'
import type { BuiltRoom } from '../interiors/types.ts'
import { ModelScope, disposeInstances, instanceModel, type Placement } from './models.ts'

/** One instanced batch per asset in each room. Build its old geometry only when loading fails. */
export class RoomModels {
  #scope = new ModelScope()
  #entries = new Map<string, { placements: Placement[]; fallback: (() => void)[]; loaded: boolean }>()

  add(name: string, at: Placement | Placement[], fallback: () => void) {
    let entry = this.#entries.get(name)
    if (!entry) this.#entries.set(name, entry = { placements: [], fallback: [], loaded: false })
    if (Array.isArray(at)) entry.placements.push(...at)
    else entry.placements.push(at)
    entry.fallback.push(fallback)
  }

  async #mount(root: Group) {
    if (!this.#entries.size) return
    for (const [name, entry] of this.#entries) this.#scope.use([name], ([template]) => {
      const instances = instanceModel(template, entry.placements)
      instances.name = name; root.add(instances); entry.loaded = true
      return () => disposeInstances(instances)
    })
    await this.#scope.ready()
    for (const entry of this.#entries.values()) if (!entry.loaded) for (const build of entry.fallback) build()
    this.#entries.clear()
  }

  async complete(room: BuiltRoom, finish?: () => void, modelRoot = room.root) {
    const release = room.dispose.bind(room)
    room.dispose = () => { this.#scope.dispose(); release() }
    try {
      await this.#mount(modelRoot)
      finish?.()
      return room
    } catch (error) {
      if (modelRoot !== room.root && modelRoot.parent !== room.root) room.root.add(modelRoot)
      room.dispose()
      throw error
    }
  }
}

export function schoolChair(x: number, y: number, z: number, yaw: number, color: number, seatHeight = .47, width = .455, depth = .51): Placement {
  return { x, y, z, yaw, size: [width / .44, seatHeight / .477, depth / .51], paint: { 'Orange molded classroom back': color } }
}

export function schoolDesk(x: number, y: number, z: number, yaw: number, width: number, depth: number, height = .76): Placement {
  return { x, y, z, yaw: yaw + Math.PI, size: [width / 1.35, height / .7645, depth / .57] }
}
