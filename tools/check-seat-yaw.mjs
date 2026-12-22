import assert from 'node:assert/strict'
import '../src/interiors/registry.ts'
import { registeredRooms } from '../src/interiors/types.ts'
import { floorHeight } from '../src/interiors/physics.ts'

const issues = []
let count = 0
for (const room of registeredRooms.values()) for (const seat of room.seats) {
  if (seat.pose !== 'desk' && seat.pose !== 'laptop') continue
  count++
  const [x, y, z] = seat.at, floor = floorHeight(room, x, z)
  let closest = 1.35, angle
  for (const collider of room.colliders) {
    const [left, back, right, front] = collider.footprint, w = right - left, d = front - back
    const top = collider.top - floor, clearance = collider.top - y
    if (top < .69 || top > 1.24 || clearance < .13 || clearance > .70 || Math.min(w, d) < .31 || Math.max(w, d) < .55) continue
    let dx = Math.max(left, Math.min(right, x)) - x, dz = Math.max(back, Math.min(front, z)) - z
    if (!dx && !dz) {
      // Some rooms group the desk and its seat into one rectangular collider.
      // In that case the worktop is on its long centre line, not in the next row.
      if (w > d) dz = (back + front) * .5 - z
      else dx = (left + right) * .5 - x
    }
    const distance = Math.hypot(dx, dz)
    if (distance < .015 || distance >= closest) continue
    closest = distance; angle = Math.atan2(dx, dz)
  }
  if (angle === undefined) { issues.push(`${room.id}/${seat.id}: không thấy mặt bàn gần ghế`); continue }
  const mismatch = Math.abs(Math.atan2(Math.sin(angle - seat.yaw), Math.cos(angle - seat.yaw)))
  if (mismatch >= Math.PI / 6) issues.push(`${room.id}/${seat.id}: lệch ${(mismatch * 180 / Math.PI).toFixed(1)}° (yaw mặt bàn ${angle.toFixed(3)} rad)`)
}
assert.equal(issues.length, 0, issues.join('\n'))
console.log(`PASS: ${count} ghế bàn học/máy tính nhìn về mặt bàn dưới 30°`)
