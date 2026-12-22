import * as T from 'three'
import { Avatar } from './avatar'
import type { Ground } from './avatar/legs'
import { movementSpeed, resolveMotion, RemotePlayback } from './avatar/motion'
import { readProfile, sourceOutfit } from './avatar/profile'
import { CampusUI } from './ui'
import { Network, type Emote, type Pose, type Profile } from './network'
import { buildCampus } from './world/campus'
import { WildlifeScene } from './world/wildlife'
import { WalkSurface } from './world/walk-surface'
import { feedCooldown, shoreTarget } from './world/wildlife-layout'
import { fixedGameMinute, gameMinuteAt } from './world/game-time'
import { buildings, canteenInfoSpots, canteenPlacements, canWalk, closestCanteenShopLink, inFootprint, inPenroseOpening, landmarks, lotusFishing, lotusWaterY, outdoorSeats, penrose, spawn, topviewFrame, walkHeight, type BuildingDoor, type Location, type Point } from './world/campus-layout'
import { buildingName, closestDoor, exteriorDoors, getRoom, roomsIn } from './interiors/registry'
import { avatarEyeHeight, avatarHeight, clipToFloor, clipToProps, closestRoomLink, distanceSq, floorHeight, near, onLevel, roomJumpLimit, seatRange, stepFloor } from './interiors/physics'
import type { BuiltRoom, RoomDefinition, RoomLink, RoomReturn, Seat } from './interiors/types'
import { RoomCamera } from './interiors/room-camera'
import './style.css'

const root = document.querySelector<HTMLDivElement>('#app')!
let renderer: T.WebGLRenderer
try {
  renderer = new T.WebGLRenderer({ powerPreference: 'high-performance', alpha: false })
} catch (error) {
  root.textContent = 'Không thể khởi động khuôn viên 3D. Hãy bật tăng tốc đồ họa / WebGL 2 trong trình duyệt rồi tải lại trang.'
  throw error
}
const outdoorScales = [1, .875, .75]
let outdoorScale = 0, resolutionStarted = 0, resolutionFrames = 0, resolutionStreak = 0
let nativePixelRatio = Math.min(devicePixelRatio, 1.5)
renderer.setPixelRatio(nativePixelRatio)
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const scene = new T.Scene()
const inside = new T.Scene(); inside.background = new T.Color(0x444f54)
const camera = new T.PerspectiveCamera(48, innerWidth / innerHeight, .16, 1490)
const aerialCamera = new T.OrthographicCamera(-1, 1, 1, -1, .16, 1490)
const [aerialX, aerialZ] = topviewFrame.at
aerialCamera.up.set(topviewFrame.up[0], 0, topviewFrame.up[1]).normalize()
aerialCamera.position.set(aerialX, 420, aerialZ)
aerialCamera.lookAt(aerialX, 0, aerialZ)
updateAerialProjection()
const campus = buildCampus(scene)
const wildlife = new WildlifeScene(scene, campus.models)
const fixedMinute = fixedGameMinute(location.search)
let serverTimeOffset = Date.now() - performance.now()
const cameraTarget = new T.Vector3(), cameraGoal = new T.Vector3(), cameraLook = new T.Vector3(), normalized = new T.Vector3()
const roomCamera = new RoomCamera()
let manualHeading = false
const outdoorCameraDistance = 12.0, indoorCameraDistance = 3.15
let cameraYaw = spawn.yaw, cameraPitch = .30, cameraDistance = outdoorCameraDistance, overhead = false, cameraSnap = true

const profileStorage = 'campus-together:profile'
function loadProfile(): Profile {
  const stored = localStorage.getItem(profileStorage)
  if (stored) {
    try {
      const valid = readProfile(JSON.parse(stored))
      if (valid) {
        const normalized = JSON.stringify(valid)
        if (normalized !== stored) localStorage.setItem(profileStorage, normalized)
        return valid
      }
    } catch { /* Ignore malformed local storage and start with a fresh profile. */ }
  }
  return { name: `Tân binh ${10 + Math.floor(Math.random() * 90)}`, ...sourceOutfit }
}
let profile = loadProfile()
const state: Pose = { x: spawn.at[0], z: spawn.at[1], y: 0, yaw: spawn.yaw, motion: 'idle' }
const myAvatar = new Avatar(profile); scene.add(myAvatar.root)
// Drawn ground under each sole. Inside a room it exists once the room has loaded;
// until then (and for unindexed meshes) the collision floor stands in.
const outdoorSurface = new WalkSurface(scene, walkHeight)
let surface: WalkSurface | undefined = outdoorSurface
const groundAt = (avatar: Avatar): Ground => (xz, out) => {
  const feet = avatar.root.position.y
  if (surface) surface.heights(xz, out, feet)
  else for (let i = 0; i < xz.length; i += 2) out[i >> 1] = room ? floorHeight(room, xz[i], xz[i + 1], feet) : walkHeight(xz[i], xz[i + 1])
}
myAvatar.ground = groundAt(myAvatar)
myAvatar.trunks = () => surface === outdoorSurface ? campus.trunks : undefined
let jumpOffset = 0, yVelocity = 0, jumpPending = false, t = 0
let place: Location | undefined, online = false, newPose = true
let feedReadyAt = -Infinity, feedPendingUntil = -Infinity, nearKoi = false
let area = 'outdoor', room: RoomDefinition | undefined, builtRoom: BuiltRoom | undefined, roomLabel: Location | undefined
let entryDoor: BuildingDoor | undefined, useDoor: BuildingDoor | undefined, useSeat: Seat | undefined, occupiedSeat: Seat | undefined
let useLink: RoomLink | undefined, returnPoint: RoomReturn | undefined
let exteriorOrigin: Point = spawn.at
let atExit = false, seatBusy = false, actionPending = false, roomLoading = false, loadGeneration = 0
const entryLabels = new Map(exteriorDoors.map(door => [door, {
  id: `entry-${door.id}`, name: door.label ? `${buildingName(door.building)} · ${door.label}` : buildingName(door.building),
  group: 'Tòa nhà', at: door.at, icon: '⌂', description: door.label ? 'Lối vào từ Sảnh Penrose.' : 'Lối vào tòa nhà.',
} satisfies Location]))
const keys = new Set<string>()
let joystickX = 0, joystickY = 0

function makeTag(name: string, self = false) {
  const root = document.createElement('div'), label = document.createElement('bdi'), bubble = document.createElement('bdi')
  root.className = 'avatar-tag'; root.dataset.local = String(self)
  label.className = 'avatar-name'; label.textContent = name
  bubble.className = 'bubble'; bubble.hidden = true
  root.append(bubble, label)
  return { root, label, bubble, until: 0 }
}

type Tag = { root: HTMLDivElement; label: HTMLElement; bubble: HTMLElement; until: number }
type RemoteSample = { pose: Pose; received: number; seat?: Seat }
type Remote = { entity: Avatar; tag: Tag; playback: RemotePlayback<RemoteSample>; at: [number, number] }
const mine = makeTag(profile.name, true)
const remotes = new Map<string, Remote>()
const profiles = new Map<string, Profile>()
function dropPlayer(id: string) {
  profiles.delete(id)
  const player = remotes.get(id)
  if (!player) return
  player.entity.dispose(); player.tag.root.remove(); remotes.delete(id)
}

function clearPlayers() {
  for (const id of remotes.keys()) dropPlayer(id)
  profiles.clear(); lastCount = 1; ui.setConnection(online, lastCount)
}

const ui = new CampusUI(root, {
  chat(text) {
    if (network.chat(text)) return true
    ui.toast('Chat cần kết nối tới máy chủ.'); return false
  },
  emote: sendEmote,
  interact, chooseRooms, enterRoom,
  visit(destination) {
    if (room || occupiedSeat || actionPending) return
    closeFishing()
    const [x, z] = destination.arrival ?? destination.at
    state.x = x; state.z = z; state.y = walkHeight(x, z); jumpOffset = yVelocity = 0
    manualHeading = false
    cameraYaw = destination.yaw ?? spawn.yaw; state.yaw = cameraYaw; cameraPitch = .30; cameraDistance = outdoorCameraDistance
    if (destination.id === 'sen') { cameraPitch = .25; cameraDistance = 19.5 }
    if (destination.id === 'alpha') { cameraPitch = .28; cameraDistance = 14 }
    network.travel(destination.id); newPose = true; overview(false); cameraSnap = true
    updatePlace(); ui.toast(`Đã đến ${destination.name}`)
  },
  overhead: () => overview(!overhead),
  customize(newProfile) {
    profile = newProfile; localStorage.setItem(profileStorage, JSON.stringify(profile)); myAvatar.setProfile(profile)
    mine.label.textContent = profile.name; network.setProfile(profile); ui.setProfile(profile); ui.toast('Đã lưu nhân vật')
  },
  fish: toggleFishing,
  cast: fishAction,
  feed: feedKoi,
  jump: () => { jumpPending = true },
}, profile)
ui.sceneRoot.append(renderer.domElement); ui.overlays.append(mine.root)
void campus.halls.then(() => { renderer.domElement.dataset.canteens = 'ready' })
const outdoorSpots: readonly Location[] = [...landmarks, ...canteenInfoSpots]
renderer.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); ui.toast('Mất kết nối WebGL. Hãy tải lại trang nếu hình không trở lại.') })

const network = new Network(profile, msg => {
  if (msg.type === 'welcome' || msg.type === 'area') {
    if (msg.type === 'welcome' && Number.isFinite(msg.serverTime)) serverTimeOffset = msg.serverTime - performance.now()
    if (msg.type === 'welcome' && msg.resumed && msg.area === area) {
      // Reconnected in place: keep the scene; only reconcile a seat the server could not keep.
      const seated = msg.pose.motion === 'sit' || msg.pose.motion === 'lie'
      if (seated || occupiedSeat) applySeat(msg.pose)
      else newPose = true
    } else changeArea(msg.area, msg.pose, msg.type === 'area' ? msg.roomReturn : undefined)
  } else if (msg.type === 'seat') {
    if (msg.area === area) applySeat(msg.pose)
  } else if (msg.type === 'position') {
    if (msg.area === area && !occupiedSeat) {
      state.x = msg.x; state.z = msg.z; newPose = true
    }
  } else if (msg.type === 'profile') {
    if (msg.id === network.id) return
    const known = profiles.get(msg.id)
    if (known && JSON.stringify(known) === JSON.stringify(msg.profile)) return
    profiles.set(msg.id, msg.profile)
    const remote = remotes.get(msg.id)
    if (remote) { remote.entity.setProfile(msg.profile); remote.tag.label.textContent = msg.profile.name }
  } else if (msg.type === 'snapshot') {
    if (msg.area !== area) return
    const roster = new Set(msg.ids)
    for (const id of profiles.keys()) if (!roster.has(id)) dropPlayer(id)
    const received = performance.now() * .001
    for (const p of msg.poses) {
      if (p.id === network.id) continue
      const remote = remotes.get(p.id), sample = { pose: p, received, seat: seatForPose(p) }
      if (remote) {
        remote.playback.push(sample)
        continue
      }
      const profile = profiles.get(p.id)
      if (!profile) continue
      const entity = new Avatar(profile), tag = makeTag(profile.name)
      entity.ground = groundAt(entity)
      entity.trunks = myAvatar.trunks
      if (room) inside.add(entity.root)
      else scene.add(entity.root)
      ui.overlays.append(tag.root)
      remotes.set(p.id, { entity, tag, playback: new RemotePlayback(sample), at: [p.x, p.z] })
    }
    const count = msg.ids.length + (network.id && !roster.has(network.id) ? 1 : 0)
    if (count !== lastCount) { lastCount = count; ui.setConnection(online, count) }
  } else if (msg.type === 'wildlife') {
    if (area === 'outdoor') wildlife.snapshot(msg)
  } else if (msg.type === 'wildlife-feed') {
    if (area !== 'outdoor') return
    wildlife.feed(msg)
    if (msg.id === network.id) {
      feedReadyAt = msg.at + feedCooldown; feedPendingUntil = -Infinity
      if (performance.now() + serverTimeOffset - msg.at < 900) {
        state.yaw = Math.atan2(msg.to[0] - msg.from[0], msg.to[1] - msg.from[1]); newPose = true
        myAvatar.emoteNow('wave', t)
      }
    } else if (performance.now() + serverTimeOffset - msg.at < 900) remotes.get(msg.id)?.entity.emoteNow('wave', t)
  } else if (msg.type === 'notice') {
    if (msg.code.startsWith('room-')) { actionPending = false; updatePlace() }
    if (msg.code.startsWith('feed-')) { feedPendingUntil = -Infinity; updatePlace() }
    ui.toast(msg.text)
  } else if (msg.type === 'leave') {
    dropPlayer(msg.id)
  } else if (msg.type === 'chat') {
    const self = msg.id === network.id
    ui.appendChat(msg, self)
    const tag = self ? mine : remotes.get(msg.id)?.tag
    if (tag) { tag.bubble.textContent = msg.text; tag.bubble.hidden = false; delete tag.bubble.dataset.kind; tag.until = t + 6.2 }
  } else if (msg.type === 'emote' && msg.id !== network.id) {
    const remote = remotes.get(msg.id)
    if (remote) react(remote.entity, remote.tag, msg.emote)
  }
}, status => {
  online = status
  if (!online) { actionPending = false; feedReadyAt = feedPendingUntil = -Infinity; wildlife.reset(); clearPlayers(); updatePlace() }
  else ui.setConnection(true, 1)
}, () => ({ area, x: state.x, y: state.y, z: state.z, yaw: state.yaw, seat: occupiedSeat?.id }))
window.addEventListener('pointerdown', () => network.wake())
let lastCount = 1

async function loadRoom(definition: RoomDefinition, generation: number) {
  try {
    const built = await definition.build()
    if (generation !== loadGeneration) { built.dispose(); return }
    builtRoom = built; inside.add(built.root)
    surface = new WalkSurface(built.root, (x, z, feet) => floorHeight(definition, x, z, feet))
  } catch (error) {
    if (generation === loadGeneration) {
      console.error(`Không tải được nội thất ${definition.id}`, error)
      ui.toast('Không tải được nội thất. Bạn có thể quay lại cửa ra.')
    }
  } finally {
    if (generation === loadGeneration) { roomLoading = false; updatePlace() }
  }
}

function changeArea(next: string, pose: Pose, returningTo?: RoomReturn) {
  const definition = getRoom(next), wasIndoors = !!room, generation = ++loadGeneration
  closeFishing(); clearPlayers(); keys.clear(); joystickX = joystickY = 0
  builtRoom?.dispose(); builtRoom = undefined; occupiedSeat = undefined; actionPending = false
  area = next; room = definition; roomLoading = !!definition; returnPoint = returningTo
  surface = definition ? undefined : outdoorSurface
  roomLabel = definition && {
    id: definition.id, name: definition.name, group: buildingName(definition.building), icon: '⌂',
    at: definition.spawn.at, description: `${buildingName(definition.building)} · Tầng ${definition.floor}`,
  }
  if (!definition) entryDoor = undefined
  if (definition) wildlife.reset()
  Object.assign(state, pose)
  jumpOffset = yVelocity = 0; jumpPending = false; newPose = true
  if (definition) inside.add(myAvatar.root)
  else scene.add(myAvatar.root)
  if (definition) {
    const inward = pose.yaw + Math.PI
    // Room axes are local. Keep an inward-facing view, but turn away from
    // the exit if the previous room used the opposite coordinate frame.
    if ((!wasIndoors && !manualHeading) || Math.cos(cameraYaw - inward) < .5) cameraYaw = inward
    if (!wasIndoors) cameraDistance = indoorCameraDistance
  } else {
    manualHeading = false
    cameraYaw = pose.yaw
    if (wasIndoors) { cameraPitch = .30; cameraDistance = outdoorCameraDistance }
  }
  camera.near = definition ? .075 : .16; camera.fov = definition ? 57 : 48; camera.updateProjectionMatrix()
  cameraSnap = true; overhead = false; ui.overhead(false); ui.areaAt(definition)
  mine.bubble.hidden = true; mine.until = 0
  updatePlace(); mapTime = -1; fpsStart = performance.now(); frames = 0
  if (definition) void loadRoom(definition, generation)
}

function seatForPose({ motion, x, y, z, yaw }: Pose) {
  if (motion !== 'sit' && motion !== 'lie') return
  return (room?.seats ?? outdoorSeats).find(seat => seat.motion === motion && seat.at[0] === x && seat.at[1] === y && seat.at[2] === z && seat.yaw === yaw)
}

function applySeat(pose: Pose) {
  occupiedSeat = seatForPose(pose)
  Object.assign(state, pose)
  jumpOffset = yVelocity = 0; jumpPending = false; actionPending = false; newPose = true; cameraSnap = true
  updatePlace()
}

function chooseRooms() {
  updatePlace()
  const building = useDoor?.building ?? (atExit && !returnPoint ? room?.building : undefined)
  if (!building || occupiedSeat || actionPending) return
  ui.chooseRooms(buildingName(building), roomsIn(building).filter(option => option !== room))
}

function enterRoom(id: string, viaLink?: true) {
  updatePlace()
  const target = getRoom(id)
  if (!target || actionPending) return
  const link = viaLink ? useLink : undefined
  if (viaLink) {
    if (!link || link.room !== id || room && room.building !== target.building) return
  } else if (room ? room === target || !atExit || returnPoint || room.building !== target.building : useDoor?.building !== target.building) return
  if (useDoor) { entryDoor = useDoor; exteriorOrigin = [state.x, state.z] }
  else if (viaLink && !room && link) {
    // A shop door inside an open canteen hall: leaving the shop returns to this frontage.
    entryDoor = { id: `${link.room}-frontage`, building: target.building, at: link.at, yaw: link.yaw }
    exteriorOrigin = [link.at[0], link.at[1]]
  }
  if (online) {
    network.pose(area, state); actionPending = network.enter(area, id, viaLink); updatePlace()
  } else {
    const { at: [x, z], yaw } = target.spawn
    const back = room && link ? { room: room.id, at: link.at, yaw: link.yaw, previous: returnPoint } : undefined
    changeArea(id, { x, y: floorHeight(target, x, z), z, yaw, motion: 'idle' }, back)
  }
}

function interact() {
  updatePlace()
  if (actionPending || overhead) return
  if (occupiedSeat || useSeat) {
    if (seatBusy) return
    if (online) {
      if (useSeat) network.pose(area, state)
      actionPending = network.seat(area, useSeat?.id); updatePlace()
    } else if (occupiedSeat) {
      const { stand: [x, z], yaw } = occupiedSeat
      applySeat({ x, y: room ? floorHeight(room, x, z, occupiedSeat.height) : walkHeight(x, z), z, yaw, motion: 'idle' })
    } else if (useSeat) {
      const { at: [x, y, z], yaw, motion } = useSeat
      applySeat({ x, y, z, yaw, motion })
    }
    return
  }
  if (room) {
    if (atExit) {
      if (online) {
        network.pose(area, state); actionPending = network.exit(area); updatePlace()
      } else if (returnPoint) {
        const { room: id, at: [x, z], yaw, previous } = returnPoint, parent = getRoom(id)!
        changeArea(id, { x, y: floorHeight(parent, x, z), z, yaw, motion: 'idle' }, previous)
      } else {
        const door = entryDoor ?? closestDoor(...exteriorOrigin, room.building, Infinity)
        if (!door) return
        const { at: [x, z], yaw } = door
        changeArea('outdoor', { x, y: walkHeight(x, z), z, yaw, motion: 'idle' })
      }
    } else if (useLink) enterRoom(useLink.room, true)
    return
  }
  if (useDoor) chooseRooms()
  else if (useLink) enterRoom(useLink.room, true)
  else if (fishing) fishAction()
  else toggleFishing()
}

function overview(on: boolean) {
  if (room) return
  overhead = on; ui.overhead(on); cameraSnap = true; updatePlace()
  if (on) closeFishing()
}
const emoteLabels: Record<string, string> = { wave: '✋ Xin chào!', heart: '♥', dance: '♫', surprise: 'Ồ!', sad: 'Buồn quá…' }
function react(avatar: Avatar, tag: Tag, emote: Emote) {
  avatar.emoteNow(emote, t)
  if (tag.until <= t || tag.bubble.dataset.kind === 'emote') {
    tag.bubble.textContent = emoteLabels[emote]
    tag.bubble.hidden = false; tag.bubble.dataset.kind = 'emote'; tag.until = t + 2.35
  }
}
function sendEmote(emote: Emote) { react(myAvatar, mine, emote); network.emote(emote) }

function feedKoi() {
  updatePlace()
  if (!nearKoi) return false
  const now = performance.now(), serverNow = now + serverTimeOffset
  if (!online || serverNow < feedReadyAt || now < feedPendingUntil) return true
  if (newPose) { network.pose(area, state); newPose = false; lastNet = t }
  if (network.feedWildlife()) { feedPendingUntil = now + 1000; ui.feedAction(true, true) }
  return true
}

const bobber = new T.Group()
const float = new T.Mesh(new T.SphereGeometry(.16, 10, 7), new T.MeshLambertMaterial({ color: 0xf78b67 }))
const ripple = new T.Mesh(new T.RingGeometry(.21, .235, 23).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xbbebdf, transparent: true, opacity: .66, depthWrite: false }))
ripple.position.y = -.035; bobber.add(float, ripple); scene.add(bobber); bobber.visible = false
const scores = 'campus-together:fishing-score'
let fishScore = Number(localStorage.getItem(scores) ?? 0), fishing = false, castAt = -Infinity, zone = .48, fishWidth = .19
const fishPeriod = 1000 / .76
let frameGap = 0
function closeFishing() {
  if (!fishing) return
  fishing = false; ui.showFishing(false); bobber.visible = false; ui.placeAt(place)
}
function toggleFishing() {
  if (fishing) { closeFishing(); return }
  if (place?.id !== 'sen' || overhead) return
  fishing = true; bobber.visible = false; castAt = -Infinity; ui.showFishing(true); ui.placeAt(place, true)
  ui.fishState('Thả câu, rồi giật cần khi vạch chạy vào vùng xanh.', fishScore, 'Thả câu', false)
}
function fishAction() {
  if (!fishing) return
  if (!bobber.visible) {
    castAt = performance.now(); fishWidth = T.MathUtils.clamp(.19 + (frameGap - 25) / fishPeriod, .19, .34)
    zone = .24 + Math.random() * (.88 - fishWidth - .24); bobber.visible = true
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * lotusFishing.radius
    bobber.position.set(lotusFishing.water[0] + Math.cos(a) * r, lotusWaterY + .13, lotusFishing.water[1] + Math.sin(a) * r)
    ui.fishState('Vạch vào vùng xanh rồi giật cần!', fishScore, 'Giật cần', true, zone, zone + fishWidth)
    ui.animateFishMarker(castAt, fishPeriod)
    return
  }
  const progress = ((performance.now() - castAt) % fishPeriod) / fishPeriod
  const win = progress >= zone && progress <= zone + fishWidth
  if (win) { fishScore += 10; localStorage.setItem(scores, String(fishScore)); sendEmote('heart') }
  bobber.visible = false
  ui.fishState(win ? 'Câu được một con cá! +10 điểm.' : 'Cá thoát mất rồi. Thử thả câu lần nữa nhé!', fishScore, 'Thả câu', false)
}

const movement: Record<string, true> = { KeyW: true, KeyA: true, KeyS: true, KeyD: true, ArrowUp: true, ArrowLeft: true, ArrowDown: true, ArrowRight: true, ShiftLeft: true, ShiftRight: true }
window.addEventListener('keydown', e => {
  network.wake()
  const active = document.activeElement
  if (active instanceof HTMLInputElement || document.querySelector('dialog:modal')) return
  if (movement[e.code]) { keys.add(e.code); e.preventDefault(); return }
  if (e.repeat) return
  if (e.code === 'Space' && !(active instanceof HTMLButtonElement)) { e.preventDefault(); jumpPending = true }
  if (e.code === 'KeyM') overview(!overhead)
  if (e.code === 'KeyF' && !feedKoi()) sendEmote('wave')
  if (e.code === 'KeyE') interact()
  if (e.code === 'Escape') { if (fishing) closeFishing(); else if (overhead) overview(false) }
  if (e.code === 'Enter' && !(active instanceof HTMLButtonElement)) { e.preventDefault(); ui.focusChat() }
})
window.addEventListener('keyup', e => keys.delete(e.code))
window.addEventListener('blur', () => { keys.clear(); joystickX = joystickY = 0 })
window.addEventListener('focusin', e => { if (e.target instanceof HTMLInputElement || (e.target instanceof HTMLElement && e.target.closest('dialog'))) keys.clear() })

let drag = -1, dragX = 0, dragY = 0
ui.sceneRoot.onpointerdown = event => {
  if (drag !== -1 || event.button !== 0) return
  drag = event.pointerId; dragX = event.clientX; dragY = event.clientY
  ui.sceneRoot.setPointerCapture(drag)
  if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) document.activeElement.blur()
}
ui.sceneRoot.onpointermove = event => {
  if (event.pointerId !== drag) return
  if (!overhead) {
    if (event.clientX !== dragX) manualHeading = true
    cameraYaw -= (event.clientX - dragX) * .006
    cameraPitch = T.MathUtils.clamp(cameraPitch + (event.clientY - dragY) * .005, .075, 1.2)
  }
  dragX = event.clientX; dragY = event.clientY
}
ui.sceneRoot.onlostpointercapture = event => { if (event.pointerId === drag) drag = -1 }
ui.sceneRoot.addEventListener('wheel', event => {
  if (overhead) return
  cameraDistance = room ? T.MathUtils.clamp(cameraDistance + event.deltaY * .006, 1.25, 5)
    : T.MathUtils.clamp(cameraDistance + event.deltaY * .02, 5.5, 55)
}, { passive: true })

let stickId = -1, stickX = 0, stickY = 0
const thumb = ui.joystick.querySelector('i')!
ui.joystick.onpointerdown = event => {
  if (stickId !== -1) return
  const rect = ui.joystick.getBoundingClientRect()
  stickX = rect.left + rect.width / 2; stickY = rect.top + rect.height / 2
  stickId = event.pointerId; ui.joystick.setPointerCapture(stickId); moveJoystick(event)
}
function moveJoystick(event: PointerEvent) {
  if (event.pointerId !== stickId) return
  const x = event.clientX - stickX, y = event.clientY - stickY, scale = Math.max(34, Math.hypot(x, y))
  joystickX = x / scale; joystickY = y / scale; thumb.style.transform = `translate(${joystickX * 34}px,${joystickY * 34}px)`
}
ui.joystick.onpointermove = moveJoystick
ui.joystick.onlostpointercapture = event => {
  if (event.pointerId === stickId) { stickId = -1; joystickX = joystickY = 0; thumb.style.transform = '' }
}
window.addEventListener('resize', () => {
  nativePixelRatio = Math.min(devicePixelRatio, 1.5)
  renderer.setPixelRatio(nativePixelRatio * (room ? 1 : outdoorScales[outdoorScale]))
  renderer.setSize(innerWidth, innerHeight)
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); updateAerialProjection(); cameraSnap = true
})

function move(dt: number) {
  if (occupiedSeat) {
    jumpPending = false
    myAvatar.root.position.set(state.x, state.y, state.z)
    myAvatar.animate(t, dt, state.motion, 0, state.yaw, occupiedSeat.pose, occupiedSeat.reach)
    return
  }
  let sx = joystickX, sy = joystickY
  if (keys.has('KeyW') || keys.has('ArrowUp')) sy -= 1
  if (keys.has('KeyS') || keys.has('ArrowDown')) sy += 1
  if (keys.has('KeyA') || keys.has('ArrowLeft')) sx -= 1
  if (keys.has('KeyD') || keys.has('ArrowRight')) sx += 1
  const len = Math.hypot(sx, sy)
  const was = state.motion
  let moved = false, floor = room ? floorHeight(room, state.x, state.z, state.y) : 0
  const canMove = !overhead && !fishing && !actionPending && !roomLoading
  if (len > .07 && canMove) {
    sx /= Math.max(1, len); sy /= Math.max(1, len)
    const x = Math.cos(cameraYaw) * sx + Math.sin(cameraYaw) * sy, z = -Math.sin(cameraYaw) * sx + Math.cos(cameraYaw) * sy
    const running = keys.has('ShiftLeft') || keys.has('ShiftRight') || (stickId !== -1 && len > .91)
    const speed = movementSpeed(!!room, running), dx = x * speed * dt, dz = z * speed * dt
    const startX = state.x, startZ = state.z
    if (room) {
      if (dx) {
        const next = stepFloor(room, state.x, state.z, floor, state.x + dx, state.z)
        if (next !== undefined) { state.x += dx; floor = next }
      }
      if (dz) {
        const next = stepFloor(room, state.x, state.z, floor, state.x, state.z + dz)
        if (next !== undefined) { state.z += dz; floor = next }
      }
    } else {
      if (dx && canWalk(state.x + dx, state.z)) state.x += dx
      if (dz && canWalk(state.x, state.z + dz)) state.z += dz
    }
    moved = resolveMotion(state, startX, startZ, running, dt)
  } else state.motion = 'idle'
  const limit = room ? roomJumpLimit(room, floor) : 1.4
  if (jumpPending && jumpOffset < .001 && canMove && limit > 0) yVelocity = 5.4
  jumpPending = false
  if (jumpOffset > 0 || yVelocity > 0) {
    const height = jumpOffset + yVelocity * dt
    jumpOffset = T.MathUtils.clamp(height, 0, limit); yVelocity = !jumpOffset || height > limit ? 0 : yVelocity - 13.1 * dt
    state.motion = jumpOffset ? 'jump' : state.motion
  }
  const y = room ? floor : walkHeight(state.x, state.z); state.y = y + jumpOffset
  myAvatar.root.position.set(state.x, y, state.z)
  myAvatar.animate(t, dt, state.motion, jumpOffset, state.yaw)
  if (moved || was !== state.motion || state.motion === 'jump') newPose = true
}

function updatePlace() {
  let closest: Location | undefined, best = Infinity
  const { x, z } = state
  if (!overhead) {
    for (const f of room ? room.infoSpots : outdoorSpots) {
      const d = distanceSq(x, z, f.infoAt ?? f.at)
      if (room && 'height' in f && !onLevel(room, x, z, state.y, f.height as number)) continue
      if (d < (f.range ?? (room ? 2 : 13)) ** 2 && d < best) { closest = f; best = d }
    }
  }
  useDoor = !room && !overhead && !fishing ? closestDoor(x, z) : undefined
  atExit = !!room && !occupiedSeat && near(x, z, room.exit.at, room.exit.range) && onLevel(room, x, z, state.y, room.exit.height)
  useLink = occupiedSeat || atExit || roomLoading ? undefined
    : room ? closestRoomLink(room, x, z) : closestCanteenShopLink(x, z)
  useSeat = undefined
  if (!overhead && !fishing && !occupiedSeat && !atExit && !useLink && !roomLoading) {
    let nearest = Infinity
    for (const seat of room?.seats ?? outdoorSeats) {
      const d = distanceSq(x, z, seat.stand)
      if (d > (seat.range ?? seatRange) ** 2 || d >= nearest) continue
      if (!room || !('height' in seat) || onLevel(room, x, z, state.y, seat.height as number)) { useSeat = seat; nearest = d }
    }
  }
  seatBusy = false
  if (useSeat) {
    for (const { playback: { samples } } of remotes.values()) if (samples[samples.length - 1].seat === useSeat) {
      seatBusy = true; break
    }
  }
  if (useDoor?.label) closest = entryLabels.get(useDoor)
  else closest ??= roomLabel ?? (useDoor ? entryLabels.get(useDoor) : undefined)
  if (closest !== place) { place = closest; ui.placeAt(place, fishing, !!room) }
  const label = occupiedSeat ? 'Đứng dậy' : atExit ? (returnPoint?.room === 'delta-sanh-chinh' ? 'Về sảnh Delta' : 'Ra ngoài') : useLink ? useLink.label : seatBusy ? 'Đã có người'
    : useSeat ? (useSeat.motion === 'sit' ? 'Ngồi' : 'Nằm') : useDoor ? 'Vào' : ''
  ui.interaction(label, atExit && !!room && !returnPoint && roomsIn(room.building).length > 1, actionPending || seatBusy)
  nearKoi = !room && !overhead && !occupiedSeat && !actionPending && !fishing && state.motion !== 'jump' && !!shoreTarget(x, z)
  const now = performance.now()
  ui.feedAction(nearKoi, !online || now + serverTimeOffset < feedReadyAt || now < feedPendingUntil)
}

function updateAerialProjection() {
  const ratio = camera.aspect, half = topviewFrame.span * .5 * Math.max(1, 1 / ratio)
  aerialCamera.left = -half * ratio; aerialCamera.right = half * ratio; aerialCamera.top = half; aerialCamera.bottom = -half
  aerialCamera.updateProjectionMatrix()
}

function updateCamera(dt: number) {
  if (overhead) return
  const y = state.y - jumpOffset * .63
  const head = occupiedSeat ? (state.motion === 'sit' ? .64 : .27) : avatarEyeHeight
  cameraTarget.set(state.x, room ? Math.min(room.size[2] - .26, y + head + (occupiedSeat ? 0 : .205)) : y + head, state.z)
  if (room) {
    myAvatar.setFade(roomCamera.update(room, camera, cameraTarget, cameraYaw, cameraPitch, cameraDistance, dt, cameraSnap))
    cameraSnap = false
    camera.updateMatrixWorld()
    return
  }
  const c = Math.cos(cameraPitch), dx = Math.sin(cameraYaw) * c, dz = Math.cos(cameraYaw) * c, dy = Math.sin(cameraPitch)
  let distance = cameraDistance
  for (let d = 1.4; d < cameraDistance; d += .72) {
    const x = state.x + dx * d, z = state.z + dz * d, height = cameraTarget.y + dy * d
    // Open canteen halls keep the camera below their roof instead of shortening it at the rails.
    if (canteenPlacements.some(({ building, base, hall }) => height > base + hall.roof - 1.3 && height < base + hall.roof + 1 && inFootprint(x, z, building, .35))) {
      distance = Math.max(1.25, d - .86); break
    }
    if (buildings.some(f => f.style !== 'service' && (f.style === 'martial' ? height > 3.1 && height < 5.6 : height < 3.75 * f.floors + 1) &&
        inFootprint(x, z, f, .35) && (f.style !== 'alpha' ||
          height >= penrose.ground + penrose.height - penrose.ceilingLightDrop - penrose.ceilingLightHeight / 2 ||
          !inPenroseOpening(x, z, .35)))) {
      distance = Math.max(1.25, d - .86); break
    }
  }
  cameraGoal.set(state.x + dx * distance, cameraTarget.y + dy * distance, state.z + dz * distance)
  if (cameraSnap) { camera.position.copy(cameraGoal); cameraLook.copy(cameraTarget); cameraSnap = false }
  else {
    const factor = 1 - Math.exp(-dt * 12)
    camera.position.lerp(cameraGoal, factor); cameraLook.lerp(cameraTarget, factor)
  }
  myAvatar.setFade(1)
  camera.lookAt(cameraLook); camera.updateMatrixWorld()
}

function project(tag: Tag, x: number, y: number, z: number, motion: Pose['motion'], self = false) {
  if (tag.until < t && !tag.bubble.hidden) { tag.bubble.hidden = true; delete tag.bubble.dataset.kind }
  if (overhead || roomLoading) { tag.root.hidden = true; return }
  if (tag.root.dataset.motion !== motion) tag.root.dataset.motion = motion
  const head = y + (motion === 'sit' ? 1.04 : motion === 'lie' ? .50 : avatarHeight + .18), cam = camera.position
  normalized.set(x, head, z)
  const far = !room && !self && (cam.x - x) ** 2 + (cam.z - z) ** 2 > 59 ** 2
  const occluded = !self && !far && (room ? clipToProps(room, normalized, cam) < 1 || clipToFloor(room, normalized, cam, 0) < 1 : buildings.some(f => {
    if (f.style === 'martial' || f.style === 'service') return false
    for (let fraction = .25; fraction <= .75; fraction += .25) if (head + (cam.y - head) * fraction < 3.55 * f.floors && inFootprint(x + (cam.x - x) * fraction, z + (cam.z - z) * fraction, f)) return true
    return false
  }))
  normalized.project(camera)
  tag.root.hidden = far || occluded || Math.abs(normalized.z) > 1 || Math.abs(normalized.x) > 1.03 || Math.abs(normalized.y) > 1.05
  if (!tag.root.hidden) {
    const sx = Math.round((normalized.x * .5 + .5) * innerWidth), sy = Math.round((.5 - normalized.y * .5) * innerHeight)
    tag.root.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-100%)`
  }
}

function updateRenderResolution(now: number) {
  if (room || document.hidden || frameGap > 250) {
    resolutionStarted = 0; resolutionFrames = 0; resolutionStreak = 0
  } else {
    if (!resolutionStarted) resolutionStarted = now
    else resolutionFrames++
    const elapsed = now - resolutionStarted
    if (elapsed >= 750) {
      const fps = resolutionFrames * 1000 / elapsed
      resolutionStarted = now; resolutionFrames = 0
      if (fps < 52) resolutionStreak = Math.min(0, resolutionStreak) - 1
      else if (fps > 58) resolutionStreak = Math.max(0, resolutionStreak) + 1
      else resolutionStreak = 0
      if (resolutionStreak <= -2 && outdoorScale < outdoorScales.length - 1) {
        outdoorScale++; resolutionStreak = 0
      } else if (resolutionStreak >= 6 && outdoorScale > 0) {
        outdoorScale--; resolutionStreak = 0
      }
    }
  }
  const pixelRatio = nativePixelRatio * (room ? 1 : outdoorScales[outdoorScale])
  if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio)
}

let previous = performance.now(), mapTime = -1, fpsStart = previous, frames = 0, lastNet = -1
function frame(now: number) {
  frameGap = now - previous
  const dt = Math.min(.043, frameGap * .001); previous = now; t = now * .001
  surface?.update(t, state.x, state.z)
  move(dt); updateCamera(dt)
  const view = overhead ? aerialCamera : camera
  const minute = fixedMinute ?? gameMinuteAt(serverTimeOffset + now)
  Avatar.light(minute, !!room)
  renderer.toneMappingExposure = campus.light(minute, view.position, overhead, !!room)
  ui.gameTime(Math.floor(minute))
  project(mine, state.x, state.y, state.z, state.motion, true)
  for (const player of remotes.values()) {
    const { f, x, z, yaw: facing, a, b, current: motionSample } = player.playback.sample(t, dt)
    const prev = a.pose, next = b.pose
    player.at[0] = x; player.at[1] = z
    const shown = !overhead && !roomLoading && (room || (x - camera.position.x) ** 2 + (z - camera.position.z) ** 2 < 120 ** 2)
    player.entity.root.visible = !!shown
    if (!shown) { player.tag.root.hidden = true; continue }
    const blend = Math.min(1, f), { motion } = motionSample.pose
    const restSpan = !!a.seat || !!b.seat
    const serverY = T.MathUtils.lerp(prev.y, next.y, blend)
    const y = restSpan ? serverY : room ? floorHeight(room, x, z, serverY) : walkHeight(x, z)
    const jump = restSpan ? 0 : Math.max(0, serverY - y)
    player.entity.root.position.set(x, y, z)
    player.entity.animate(t, dt, motion, jump, facing, motionSample.seat?.pose, motionSample.seat?.reach)
    project(player.tag, x, y + jump, z, motion)
  }
  if (t - mapTime > .10) {
    ui.updateMap(state.x, state.z, state.yaw, remotes.values(), room, state.y - jumpOffset)
    if (!room) campus.setDetail(view.position, overhead)
    mapTime = t; updatePlace()
  }
  if (newPose && !actionPending && !occupiedSeat && t - lastNet > .047) { network.pose(area, state); lastNet = t; newPose = false }
  updateRenderResolution(now)
  if (room) renderer.render(inside, view)
  else {
    if (fishing && bobber.visible) { float.position.y = Math.sin(t * 7) * .055; ripple.scale.setScalar(1 + (t * .9 % 1) * 2) }
    campus.time.value = t
    wildlife.update(serverTimeOffset + now, frameGap * .001, view.position, overhead, state, remotes)
    renderer.render(scene, view)
  }
  frames++
  if (now - fpsStart >= 1100) {
    const { calls, triangles } = renderer.info.render
    ui.fps(frames * 1000 / (now - fpsStart), calls, triangles); fpsStart = now; frames = 0
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)