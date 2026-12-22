import { MathUtils } from 'three'
import type { Pose } from '../network'

// Keep walk/run as the two network intents. Both full-speed inputs use the run clip.
export function movementSpeed(indoor: boolean, sprint: boolean) {
  return indoor ? (sprint ? 5.4 : 3.3) : (sprint ? 7.42 : 4.5)
}

function angleDiff(from: number, to: number) { return Math.atan2(Math.sin(to - from), Math.cos(to - from)) }

export function resolveMotion(pose: Pose, startX: number, startZ: number, sprint: boolean, dt: number) {
  const dx = pose.x - startX, dz = pose.z - startZ
  const moved = Math.hypot(dx, dz) > 1e-6
  if (moved) pose.yaw += angleDiff(pose.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 16))
  pose.motion = !moved ? 'idle' : sprint ? 'run' : 'walk'
  return moved
}

type Sample = { pose: Pose; received: number }

function interpolatePose(a: Sample, b: Sample, time: number) {
  const prev = a.pose, next = b.pose
  const raw = a === b ? 1 : (time - a.received) / Math.max(.001, b.received - a.received)
  const f = Math.hypot(next.x - prev.x, next.z - prev.z) > 8 ? Number(raw >= 1) : MathUtils.clamp(raw, 0, 1)
  const yaw = prev.yaw + angleDiff(prev.yaw, next.yaw) * f
  return { f, yaw, x: MathUtils.lerp(prev.x, next.x, f), z: MathUtils.lerp(prev.z, next.z, f) }
}

const remoteDelay = .10
// server/index.mjs broadcasts at most one snapshot per 67 ms tick. After a stall,
// several arrive together; spread them out so no segment is crossed in one frame.
const minSpacing = .05

/**
 * Plays a remote player's snapshots on a clock that never passes the newest
 * moving pose. The shown position therefore stays on the path the player really
 * walked: a late packet slows the playback instead of an extrapolation that
 * would later walk back, and only real displacement reaches the gait.
 */
export class RemotePlayback<S extends Sample> {
  readonly samples: S[]
  private clock: number

  constructor(first: S) {
    this.samples = [first]
    this.clock = first.received - remoteDelay
  }

  push(sample: S) {
    const samples = this.samples, last = samples[samples.length - 1]
    // Nothing is sent while a player stands still: hold that pose until shortly before the new one.
    if (sample.received - last.received > .2) samples.push({ ...last, received: sample.received - .067 })
    else sample.received = Math.max(sample.received, last.received + minSpacing)
    samples.push(sample)
    if (samples.length > 12) samples.splice(0, samples.length - 12)
  }

  sample(now: number, dt: number) {
    const samples = this.samples, { pose: newest, received } = samples[samples.length - 1], target = now - remoteDelay
    // Catch up gently after a stall, and coast to a halt in the last 20 ms of a moving path.
    let rate = 1 + MathUtils.clamp((target - this.clock) * 2, 0, .25)
    if (newest.motion === 'walk' || newest.motion === 'run') rate = Math.min(rate, MathUtils.clamp((received - this.clock) / .02, 0, 1))
    this.clock = target - this.clock > .6 ? target : Math.min(this.clock + dt * rate, target)
    while (samples.length > 2 && samples[1].received <= this.clock) samples.shift()
    const a = samples[0], b = samples[1] ?? a, pose = interpolatePose(a, b, this.clock)
    return { ...pose, a, b, current: pose.f >= .6 ? b : a }
  }
}
