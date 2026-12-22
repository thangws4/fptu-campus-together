import type { Group } from 'three'
import type { Location, Point } from '../world/campus-layout'

export type RoomRect = readonly [minX: number, minZ: number, maxX: number, maxZ: number]
export type FloorLevel = {
  footprint: RoomRect
  height: number
  /** Slab over a walkable ground floor. The value selects the level for XZ-only queries. */
  suspended?: 'upper' | 'lower'
  rise?: { axis: 'x' | 'z'; to: number }
}
export type Collider = { footprint: RoomRect; bottom: number; top: number }
export type RoomSpawn = { at: Point; yaw: number }
export type RoomExit = { height?: number; at: Point; range: number }
export type RoomLink = RoomExit & { room: string; label: string; yaw: number }
export type RoomReturn = { room: string; at: Point; yaw: number; previous?: RoomReturn }
export type Seat = {
  id: string; name: string; motion: 'sit' | 'lie'
  pose?: 'chair' | 'desk' | 'laptop' | 'sofa' | 'auditorium'
  reach?: { forward: number; height: number; lateral?: number }
  at: readonly [x: number, surface: number, z: number]; yaw: number
  stand: Point; height?: number; range?: number
}
export type RoomLayout = {
  id: string; name: string; building: string; floor: number
  center?: Point
  size: readonly [width: number, depth: number, height: number]
  walkable: readonly RoomRect[]; colliders: readonly Collider[]
  floorLevels?: readonly FloorLevel[]
  spawn: RoomSpawn; exit: RoomExit; links?: readonly RoomLink[]; seats: readonly Seat[]; infoSpots: readonly (Location & { height?: number })[]
  /** Entered only through a frontage link (e.g. a shop door inside an outdoor hall), not from the building door menu. */
  linkOnly?: true
}
export type BuiltRoom = Pick<RoomLayout, 'walkable' | 'colliders' | 'floorLevels' | 'spawn' | 'exit' | 'links' | 'seats' | 'infoSpots'> & {
  root: Group; dispose(): void
}
export type RoomDefinition = RoomLayout & { build(): Promise<BuiltRoom> }

const definitions = new Map<string, RoomDefinition>()
export const registeredRooms: ReadonlyMap<string, RoomDefinition> = definitions

export function defineRoom(definition: RoomDefinition) {
  if (definition.id === 'outdoor' || definitions.has(definition.id)) throw new Error(`ID phòng không hợp lệ: ${definition.id}`)
  definitions.set(definition.id, definition)
  return definition
}
