// Game rules and shared world state. A host (Node `ws` in server/index.mjs, a
// Cloudflare Durable Object in worker/index.mjs) hands each socket to connect().
// Sockets need the `ws` surface: on(message|close|error|pong), send, close,
// terminate, ping, readyState and bufferedAmount.
import { readProfile } from '../src/avatar/profile.ts'
import { canWalk, campusBoundary, closestCanteenShopLink, inRing, landmarks, outdoorSeats, spawn, walkHeight, world } from '../src/world/campus-layout.ts'
import { canWalkRoom, closestRoomLink, floorHeight, near, onLevel, roomJumpLimit, seatRange, stepFloor } from '../src/interiors/physics.ts'
import { closestDoor, getRoom } from '../src/interiors/registry.ts'
import { feedCooldown, feedDuration, shoreTarget } from '../src/world/wildlife-layout.ts'
import { createWildlife } from './wildlife.ts'

const OPEN = 1, maxPayload = 2048
const players = new Map(), ipCounts = new Map()
// A dropped connection keeps its avatar for resumeGrace ms so a reconnect
// after a network blip or a host restart is seamless.
const sessions = new Map(), resumeGrace = 5000, idleLimit = 10 * 60_000
const destinations = new Map(landmarks.map(location => [location.id, location]))
const motions = new Set(['idle', 'walk', 'run', 'jump'])
const emotes = new Set(['wave', 'heart', 'dance', 'surprise', 'sad'])
const maxQueue = 512_000, snapshotQueue = 128_000, msgRate = 30, burst = 40
const heartbeatMs = 5000, roomActionCooldown = 400
const maxSpeed = 11.4, moveBurst = 3.15
const dirtyRosters = new Set()
let wildlife
const outdoorViewers = []

function text(value, max) {
  const clean = value.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/\s+/gu, ' ').trim()
  return Array.from(clean).slice(0, max).join('')
}
function rounded(x, units) { return Math.round(x * units) / units }
function poseAt(x, z, yaw, room, feet) {
  return room ? { x, y: floorHeight(room, x, z, feet), z, yaw: rounded(yaw, 1000), motion: 'idle' }
    : { x: rounded(x, 100), y: rounded(walkHeight(x, z), 100), z: rounded(z, 100), yaw: rounded(yaw, 1000), motion: 'idle' }
}
function send(socket, data) {
  if (socket.readyState !== OPEN) return false
  if (socket.bufferedAmount >= maxQueue) { socket.terminate(); return false }
  socket.send(data); return true
}
function broadcast(message, area, except) {
  const data = JSON.stringify(message)
  for (const [socket, player] of players) if (player.profile && socket !== except && (area === undefined || area === player.area)) send(socket, data)
}
function notice(socket, code, text) {
  send(socket, JSON.stringify({ type: 'notice', code, text }))
}
function sendProfiles(socket, area) {
  for (const [other, p] of players) if (p.profile && p.area === area && other !== socket) {
    send(socket, JSON.stringify({ type: 'profile', id: p.id, profile: p.profile }))
  }
}
function changePose(player, next) {
  const prev = player.pose
  if (next.x === prev.x && next.y === prev.y && next.z === prev.z && next.yaw === prev.yaw && next.motion === prev.motion) return
  player.pose = next; player.dirty = true
}

function placePlayer(player, pose, now) {
  player.positionX = pose.x; player.positionZ = pose.z
  player.allowance = moveBurst; player.movedAt = now
  changePose(player, pose)
}
function switchArea(socket, player, room, pose, door, now) {
  const before = player.area
  broadcast({ type: 'leave', id: player.id }, before, socket)
  player.area = room?.id ?? 'outdoor'; player.room = room; player.door = door; player.seat = undefined
  placePlayer(player, pose, now)
  player.dirty = player.full = true
  dirtyRosters.add(before); dirtyRosters.add(player.area)
  send(socket, JSON.stringify({ type: 'area', area: player.area, pose: player.pose, roomReturn: player.roomReturn }))
  if (!room) sendCurrentFood(socket)
  sendProfiles(socket, player.area)
  broadcast({ type: 'profile', id: player.id, profile: player.profile }, player.area, socket)
}
function everyone() { return [...players.values(), ...Array.from(sessions.values(), held => held.player)] }
function seatTaken(area, seat) { return everyone().some(p => p.area === area && p.seat === seat) }
function expireSession(token) {
  const held = sessions.get(token)
  if (!held) return
  sessions.delete(token)
  dirtyRosters.add(held.player.area); broadcast({ type: 'leave', id: held.player.id }, held.player.area)
}
// The reconnecting client reports where it is; accept it only where the server would let it stand.
function reportedPose(query, area, room) {
  const x = Number(query.get('x')), y = Number(query.get('y')), z = Number(query.get('z')), yaw = Number(query.get('yaw'))
  if (query.get('area') !== area || ![x, y, z, yaw].every(Number.isFinite)) return
  if (room) return canWalkRoom(room, x, z) ? poseAt(x, z, yaw, room, y) : undefined
  return canWalk(x, z) && inRing(x, z, campusBoundary) ? poseAt(x, z, yaw) : undefined
}
function sendCurrentFood(socket) {
  const now = Date.now()
  for (const food of wildlife.food) if (now - food.at < feedDuration) send(socket, JSON.stringify(food))
}
const spawnOffsets = [0, 1.35, -1.35]
function roomArrival(room) {
  const { at: [x, z], yaw } = room.spawn
  for (let i = 0; i < 9; i++) {
    const u = x + spawnOffsets[i % 3], v = z - Math.floor(i / 3) * 1.35
    if (!canWalkRoom(room, u, v)) continue
    let clear = true
    for (const p of players.values()) if (p.area === room.id && (p.positionX - u) ** 2 + (p.positionZ - v) ** 2 < 1.15 ** 2) { clear = false; break }
    if (clear) return poseAt(u, v, yaw, room)
  }
  return poseAt(x, z, yaw, room)
}

function connect(socket, { url, ip }) {
  const count = ipCounts.get(ip) ?? 0
  const query = new URL(url ?? '/', 'http://campus').searchParams
  const resume = query.get('resume'), held = sessions.get(resume)
  if (!held && players.size + sessions.size >= 48 || count >= 12) { socket.close(1013, 'Phòng đã đầy hoặc quá nhiều kết nối'); return }
  if (held) { clearTimeout(held.timer); sessions.delete(resume) }
  const now = performance.now()
  let player = held?.player, resumed = !!held
  if (player) {
    // Same instance: restore the exact room context; position follows the client if it is valid.
    const pose = !player.seat && reportedPose(query, player.area, player.room)
    if (pose) placePlayer(player, pose, now)
    Object.assign(player, { alive: true, idle: false, lastRefill: now, tokens: burst, lastInput: now, full: true, resumeProfile: true })
  } else {
    const used = new Set(everyone().map(player => player.slot))
    let slot = 0
    while (used.has(slot)) slot++
    const i = slot % 9
    const candidate = world(i ? ((i % 3) - 1) * 2.25 + 2.25 : 0, i ? -Math.ceil(i / 3) * 1.65 : 0, { at: spawn.at, size: [1, 1], turn: spawn.yaw })
    const [x, z] = canWalk(...candidate) ? candidate : spawn.at
    player = {
      id: crypto.randomUUID(), slot, alive: true, profile: null, area: 'outdoor', pose: poseAt(x, z, spawn.yaw),
      lastChat: -Infinity, lastEmote: -Infinity, lastAction: -Infinity, lastRefill: now, tokens: burst, movedAt: now,
      positionX: x, positionZ: z, allowance: moveBurst, dirty: true, full: true,
      lastFeed: -Infinity, lastInput: now,
    }
    // Another instance (or an expired grace) reconnecting: rebuild the place from the client's report.
    const room = query.has('resume') ? getRoom(query.get('area') ?? '') : undefined
    const pose = query.has('resume') && reportedPose(query, room?.id ?? 'outdoor', room)
    if (pose) {
      player.area = room?.id ?? 'outdoor'; player.room = room
      placePlayer(player, pose, now); resumed = true
      const seat = (room?.seats ?? outdoorSeats).find(item => item.id === query.get('seat'))
      if (seat && !seatTaken(player.area, seat) && near(player.positionX, player.positionZ, seat.stand, (seat.range ?? seatRange) + 1)) {
        player.seat = seat
        const [sx, y, sz] = seat.at
        placePlayer(player, { x: sx, y, z: sz, yaw: seat.yaw, motion: seat.motion }, now)
      }
    }
  }
  const { id } = player
  player.token = crypto.randomUUID()
  players.set(socket, player); ipCounts.set(ip, count + 1)
  const profileDeadline = setTimeout(() => { if (!player.profile) socket.close(1008, 'Cần gửi hồ sơ nhân vật') }, 10_000)
  socket.on('error', () => socket.terminate())
  socket.on('pong', () => { player.alive = true })
  socket.on('close', () => {
    clearTimeout(profileDeadline); players.delete(socket)
    const count = ipCounts.get(ip)
    if (count === 1) ipCounts.delete(ip); else ipCounts.set(ip, count - 1)
    if (!player.profile) return
    if (player.idle) { dirtyRosters.add(player.area); broadcast({ type: 'leave', id }, player.area); return }
    const token = player.token
    sessions.set(token, { player, timer: setTimeout(() => expireSession(token), resumeGrace) })
  })
  send(socket, JSON.stringify({ type: 'welcome', id, area: player.area, pose: player.pose, serverTime: Date.now(), resume: player.token, resumed }))
  if (held) {
    sendProfiles(socket, player.area)
    if (!player.room) sendCurrentFood(socket)
  }
  socket.on('message', (raw, binary) => {
    const now = performance.now()
    player.tokens = Math.min(burst, player.tokens + (now - player.lastRefill) * msgRate / 1000)
    player.lastRefill = now
    if (player.tokens < 1) { socket.close(1008, 'Gửi quá nhiều tin'); return }
    player.tokens--
    if (binary) return
    if (raw.length > maxPayload) { socket.close(1009, 'Tin quá lớn'); return }
    let message
    try { message = JSON.parse(raw.toString()) } catch { return }
    if (!message || typeof message !== 'object') return
    player.lastInput = now
    if (player.profile && now - player.lastAction < roomActionCooldown &&
        (message.type === 'enter' || message.type === 'exit' || message.type === 'seat')) {
      notice(socket, 'room-cooldown', 'Hãy chờ một chút trước khi tương tác tiếp.'); return
    }
    switch (message.type) {
      case 'profile': {
        const profile = readProfile(message)
        if (!profile) { notice(socket, 'bad-profile', 'Hồ sơ nhân vật không hợp lệ.'); return }
        // A resumed client re-sends its unchanged profile; do not make everyone rebuild the avatar.
        const repeat = player.resumeProfile && JSON.stringify(player.profile) === JSON.stringify(profile)
        player.resumeProfile = false
        if (repeat) return
        if (!player.profile) {
          clearTimeout(profileDeadline); dirtyRosters.add(player.area)
          sendProfiles(socket, player.area)
          if (player.area === 'outdoor') sendCurrentFood(socket)
        }
        player.profile = profile
        broadcast({ type: 'profile', id, profile }, player.area)
        break
      }
      case 'travel': {
        const location = destinations.get(message.location)
        if (!player.profile || !location) return
        if (player.room) { notice(socket, 'room-travel', 'Hãy ra khỏi tòa nhà trước khi dịch chuyển.'); return }
        if (player.seat) { notice(socket, 'room-seat', 'Hãy đứng dậy trước khi dịch chuyển.'); return }
        const [x, z] = location.arrival ?? location.at
        if (!canWalk(x, z)) return
        placePlayer(player, poseAt(x, z, location.yaw ?? spawn.yaw), now)
        break
      }
      case 'enter': {
        if (!player.profile || message.area !== player.area) return
        const room = getRoom(message.room), current = player.room
        if (!room || current && (current.building !== room.building || current === room) || room.linkOnly && message.viaLink !== true) {
          notice(socket, 'room-invalid', 'Không thể vào phòng này.'); return
        }
        const { positionX: x, positionZ: z } = player
        const shopLink = !current ? closestCanteenShopLink(x, z, room.id) : undefined
        const door = current ? player.door ?? closestDoor(...(player.exteriorOrigin ?? spawn.at), room.building, Infinity) :
          shopLink ? { id: `${room.id}-frontage`, building: room.building, at: shopLink.at, yaw: shopLink.yaw } :
          closestDoor(x, z, room.building)
        if (message.viaLink === true) {
          const link = current && closestRoomLink(current, x, z, room.id)
          if (!door || player.seat || current && !link || !current && !shopLink) {
            notice(socket, 'room-link', 'Hãy đứng gần mặt tiền để vào.'); return
          }
          if (current && link) player.roomReturn = { room: current.id, at: link.at, yaw: link.yaw, previous: player.roomReturn }
        } else if (!door || player.seat || current && (player.roomReturn || !near(x, z, current.exit.at, current.exit.range) || !onLevel(current, x, z, player.pose.y, current.exit.height))) {
          notice(socket, 'room-door', 'Hãy đứng gần cửa để vào phòng.'); return
        }
        if (!current) player.exteriorOrigin = [x, z]
        player.lastAction = now
        switchArea(socket, player, room, roomArrival(room), door, now)
        break
      }
      case 'exit': {
        if (!player.profile || message.area !== player.area) return
        const { room, roomReturn, positionX: x, positionZ: z } = player
        const door = room && (player.door ?? closestDoor(...(player.exteriorOrigin ?? spawn.at), room.building, Infinity))
        if (!room || !door || player.seat || !near(x, z, room.exit.at, room.exit.range) || !onLevel(room, x, z, player.pose.y, room.exit.height) || !roomReturn && !canWalk(...door.at)) {
          notice(socket, 'room-exit', 'Hãy đứng gần cửa ra.'); return
        }
        player.lastAction = now
        if (roomReturn) {
          const { room: destination, at, yaw, previous } = roomReturn, parent = getRoom(destination)
          player.roomReturn = previous
          switchArea(socket, player, parent, poseAt(at[0], at[1], yaw, parent), door, now)
        } else {
          switchArea(socket, player, undefined, poseAt(door.at[0], door.at[1], door.yaw), undefined, now)
        }
        break
      }
      case 'seat': {
        if (!player.profile || message.area !== player.area) return
        const { room, positionX: x, positionZ: z } = player
        if (message.seat === undefined && player.seat) {
          const { stand, yaw, height } = player.seat
          player.seat = undefined
          placePlayer(player, poseAt(stand[0], stand[1], yaw, room, height), now)
        } else {
          const seat = (room?.seats ?? outdoorSeats).find(item => item.id === message.seat)
          if (!seat || player.seat || !near(x, z, seat.stand, seat.range ?? seatRange) || room && !onLevel(room, x, z, player.pose.y, seat.height)) {
            notice(socket, 'room-seat', 'Hãy đứng cạnh chỗ ngồi.'); return
          }
          if (seatTaken(player.area, seat)) { notice(socket, 'room-occupied', 'Chỗ này đã có người.'); return }
          player.seat = seat
          const [sx, y, sz] = seat.at
          placePlayer(player, { x: sx, y, z: sz, yaw: seat.yaw, motion: seat.motion }, now)
        }
        player.lastAction = now
        send(socket, JSON.stringify({ type: 'seat', area: player.area, pose: player.pose }))
        break
      }
      case 'pose': {
        if (!player.profile || message.area !== player.area || player.seat ||
            ![message.x, message.y, message.z, message.yaw].every(Number.isFinite) || !motions.has(message.motion)) return
        if (!player.room && !inRing(message.x, message.z, campusBoundary)) return
        player.allowance = Math.min(moveBurst, player.allowance + maxSpeed * (now - player.movedAt) / 1000)
        player.movedAt = now
        const { room, positionX: startX, positionZ: startZ } = player
        let floor = room ? floorHeight(room, startX, startZ, player.pose.y) : 0, jump = 0
        if (room) {
          const targetFloor = floorHeight(room, message.x, message.z, floor), offset = message.y - targetFloor
          const maxJump = message.motion === 'jump' ? roomJumpLimit(room, targetFloor) : 0
          if (offset < -.06 || offset > maxJump + .06) {
            send(socket, JSON.stringify({ type: 'position', area: player.area, x: startX, z: startZ }))
            return
          }
          jump = Math.max(0, Math.min(maxJump, offset))
        }
        const dx = message.x - startX, dz = message.z - startZ, distance = Math.hypot(dx, dz)
        const travel = Math.min(distance, player.allowance), steps = Math.ceil(travel / (room ? .18 : .38))
        let x = startX, z = startZ, blocked = false
        for (let i = 1; i <= steps; i++) {
          const fraction = (travel / distance) * (i / steps), u = startX + dx * fraction, v = startZ + dz * fraction
          if (room) {
            const next = stepFloor(room, x, z, floor, u, v)
            if (next === undefined) { blocked = true; break }
            floor = next
          } else if (!canWalk(u, v)) { blocked = true; break }
          x = u; z = v
        }
        if (room && blocked && (message.x - x) ** 2 + (message.z - z) ** 2 > .36 ** 2) {
          send(socket, JSON.stringify({ type: 'position', area: player.area, x, z }))
        }
        player.allowance -= Math.hypot(x - startX, z - startZ); player.positionX = x; player.positionZ = z
        const yaw = rounded(message.yaw % (2 * Math.PI), 1000)
        if (room) changePose(player, { x, y: floor + Math.min(jump, roomJumpLimit(room, floor)), z, yaw, motion: message.motion })
        else {
          floor = walkHeight(x, z)
          const y = Math.max(floor, Math.min(floor + 1.4, message.y))
          changePose(player, { x: rounded(x, 100), y: rounded(y, 100), z: rounded(z, 100), yaw, motion: message.motion })
        }
        break
      }
      case 'wildlife-feed': {
        if (!player.profile) return
        const { positionX: x, positionZ: z } = player
        const target = player.area === 'outdoor' && !player.seat && player.pose.motion !== 'jump' && shoreTarget(x, z)
        if (!target) { notice(socket, 'feed-shore', 'Hãy đứng sát bờ Hồ Thiên Nga để cho cá ăn.'); return }
        if (now - player.lastFeed < feedCooldown) {
          notice(socket, 'feed-cooldown', 'Chờ một chút rồi cho cá ăn tiếp nhé.'); return
        }
        player.lastFeed = now
        const food = { type: 'wildlife-feed', id, at: Date.now(), from: [rounded(x, 100), rounded(z, 100)],
          y: rounded(walkHeight(x, z), 100), to: [rounded(target.x, 100), rounded(target.z, 100)] }
        wildlife.food.push(food)
        broadcast(food, 'outdoor')
        break
      }
      case 'chat': {
        if (!player.profile || typeof message.text !== 'string') return
        if (now - player.lastChat < 600) { send(socket, JSON.stringify({ type: 'notice', code: 'chat-cooldown', text: 'Bạn gửi quá nhanh. Chờ một chút rồi thử lại.' })); return }
        const content = text(message.text, 120)
        if (!content) return
        player.lastChat = now
        broadcast({ type: 'chat', id, name: player.profile.name, text: content })
        break
      }
      case 'emote': {
        if (!player.profile || !emotes.has(message.emote) || now - player.lastEmote < 450) return
        player.lastEmote = now
        broadcast({ type: 'emote', id, emote: message.emote }, player.area)
        break
      }
    }
  })
}

function tickRoster() {
  if (!dirtyRosters.size) {
    let needed = false
    for (const player of players.values()) if (player.profile && (player.dirty || player.full)) { needed = true; break }
    if (!needed) return
  }
  const groups = new Map()
  for (const [socket, player] of players) {
    if (!player.profile || socket.readyState !== OPEN) continue
    if (socket.bufferedAmount >= maxQueue) { socket.terminate(); continue }
    let group = groups.get(player.area)
    if (!group) { group = { clients: [], ids: [], changed: [] }; groups.set(player.area, group) }
    group.clients.push([socket, player]); group.ids.push(player.id)
    if (player.dirty) { group.changed.push({ id: player.id, ...player.pose }); player.dirty = false }
  }
  const held = Array.from(sessions.values(), ({ player }) => player)
  for (const [area, { clients, ids, changed }] of groups) {
    const hasDelta = changed.length || dirtyRosters.has(area)
    const waiting = held.filter(player => player.area === area)
    for (const player of waiting) ids.push(player.id)
    let full, delta
    for (const [socket, player] of clients) {
      if (!player.full && !hasDelta) continue
      if (socket.bufferedAmount >= snapshotQueue) { player.full = true; continue }
      if (player.full) {
        full ??= JSON.stringify({ type: 'snapshot', area, ids, poses: [...clients.map(([, p]) => p), ...waiting].map(p => ({ id: p.id, ...p.pose })) })
        send(socket, full); player.full = false
      } else {
        delta ??= JSON.stringify({ type: 'snapshot', area, ids, poses: changed })
        send(socket, delta)
      }
    }
  }
  dirtyRosters.clear()
}
function tickWildlife() {
  outdoorViewers.length = 0
  for (const player of players.values()) if (player.profile && player.area === 'outdoor') outdoorViewers.push(player)
  const snapshot = wildlife.step(Date.now(), outdoorViewers)
  if (!outdoorViewers.length) return
  const data = JSON.stringify(snapshot, (_, value) => typeof value === 'number' && !Number.isInteger(value) ? rounded(value, 1000) : value)
  for (const [socket, player] of players) {
    if (player.profile && player.area === 'outdoor' && socket.bufferedAmount < snapshotQueue) send(socket, data)
  }
}
function tickHeartbeat() {
  const now = performance.now()
  for (const [socket, player] of players) {
    // Idle tabs are closed for good so an open tab does not keep the host busy.
    if (now - player.lastInput > idleLimit) { player.idle = true; socket.close(4000, 'idle') }
    else if (!player.alive) socket.terminate()
    else { player.alive = false; socket.ping() }
  }
}

// One game per process; timers start here because Workers forbid them at module scope.
export function createGame() {
  wildlife = createWildlife()
  const timers = [setInterval(tickRoster, 67), setInterval(tickWildlife, 125), setInterval(tickHeartbeat, heartbeatMs)]
  return {
    connect,
    stop() {
      for (const timer of timers) clearInterval(timer)
      for (const { timer } of sessions.values()) clearTimeout(timer)
      for (const socket of players.keys()) socket.terminate()
    },
  }
}
