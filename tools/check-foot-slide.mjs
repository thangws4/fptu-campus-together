import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChrome } from './chrome.mjs'

const port = Number(process.env.E2E_VITE_PORT ?? 5711)
const outDir = resolve(process.env.FOOTSLIDE_DIR ?? 'docs/screenshots/review-opus')
const samples = 32
const userAvatars = process.argv.includes('--user-avatars')
const profiles = [
  { name: 'Nữ', body: 'femme', hairStyle: 'short', hair: '#684638', skin: 'peach', eyes: 'espresso', top: 'casual', shirt: '#e07c5b', bottom: 'jeans', pants: '#486275', shoes: 'sneakers' },
  { name: 'Nam', body: 'masc', hairStyle: 'short', hair: '#684638', skin: 'honey', eyes: 'amber', top: 'fpt', shirt: '#f58025', bottom: 'chinos', pants: '#464859', shoes: 'campusSneakers', onePiece: 'none' },
]
const html = '<!doctype html><meta charset="utf-8"><script type="module" src="/__footslide.js"></script>'
const source = `
import * as T from 'three'
import { Avatar } from '/src/avatar.ts'
import { avatarModels, sourceOutfit } from '/src/avatar/profile.ts'
import { floorHeight, stepFloor } from '/src/interiors/physics.ts'
import { movementSpeed, resolveMotion, RemotePlayback } from '/src/avatar/motion.ts'
import { WalkSurface } from '/src/world/walk-surface.ts'
const profiles = ${JSON.stringify(profiles)}
const samples = ${samples}, height = Avatar.height
if (${userAvatars}) {
  profiles.splice(0, profiles.length, ...Object.entries(avatarModels).filter(([,m]) => m.sole === 'robot' || m.sole === 'skeleton')
    .map(([body,m]) => ({...sourceOutfit, name:m.label, body})))
  if (profiles.length !== 2) throw Error('Expected two user avatars')
} else profiles.push({name:'FPTU',...sourceOutfit})
const avatars = profiles.map(profile => new Avatar(profile))
while (!avatars.every(a => a.model.getObjectByName('Head'))) await new Promise(requestAnimationFrame)

// Follow material points, not the lowest vertex (which can switch at toe-off).
function sole(mesh, side) {
  const p = mesh.geometry.attributes.position, ids = []
  for (let i = 0; i < p.count; i++)
    if (Math.sign(p.getX(i)) === side && p.getY(i) < .025) {
      // The archer's cape ends 17 mm above the floor. It is checked for
      // penetration below, but is not a material point on the right heel.
      if (mesh.name === 'SkeletonArcher' && mesh.skeleton.bones[mesh.geometry.attributes.skinIndex.getX(i)].name === 'BagSwing') continue
      ids.push(i)
    }
  ids.sort((a,b) => p.getZ(a) - p.getZ(b))
  if (!ids.length) throw Error('Missing sole')
  return [ids[0], ids.at(-1)]
}
const markers = avatars.map(a => [-1,1].map(side => sole(a.fixedMesh ?? a.shoes, side)))
const lengths = avatars.map(a => ['L','R'].map(side =>
  ['Shin','Foot'].map(name => a.model.getObjectByName(name + side).position.length())))
// Height of the drawn surface below a point; level ground at y = 0 by default.
const flat = () => 0
function measure(a, floorAt = flat) {
  a.root.updateMatrixWorld(true)
  for (const [i,side] of ['L','R'].entries()) {
    const joints = ['Thigh','Shin','Foot'].map(name =>
      new T.Vector3().setFromMatrixPosition(a.model.getObjectByName(name + side).matrixWorld))
    lengths[avatars.indexOf(a)][i].forEach((length,j) => {
      if (Math.abs(length - joints[j].distanceTo(joints[j+1])) > .0001) throw Error('Leg length changed')
    })
  }
  const mesh = a.fixedMesh ?? a.shoes, p = mesh.geometry.attributes.position, v = new T.Vector3()
  const low = [Infinity, Infinity]
  for (let i = 0; i < p.count; i++) {
    // A fixed mesh also contains the rest of the avatar.
    // Include the complete shoes, cuffs and lower legs on both sides.
    if (mesh === a.fixedMesh && p.getY(i) > .19) continue
    mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld)
    const side = Number(p.getX(i) > 0)
    low[side] = Math.min(low[side], v.y - floorAt(v.x, v.z, v.y + .3))
  }
  return markers[avatars.indexOf(a)].map((ids, side) => ({
    low: low[side], down: low[side] <= .01 * height,
    points: ids.map(i => mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld))
  }))
}

function summarize(a, scenario, rows, mode, back) {
  const max = [0,0], contact = [0,0], travel = [[0,0],[0,0]]
  let floor = Infinity, air = 0, prev
  for (const row of rows) {
    if (row.every(f => !f.down)) air++
    row.forEach((f,i) => {
      floor = Math.min(floor, f.low)
      if (f.down) contact[i]++
      f.points.forEach((v,j) => {
        const old = prev?.[i], q = old?.points[j]
        travel[i][j] = f.down && old?.down ? travel[i][j] + Math.hypot(v.x-q.x,v.z-q.z) : 0
        max[i] = Math.max(max[i],travel[i][j])
      })
    })
    prev = row
  }
  // A shown position may move back only by rounding (under 1 µm).
  const pass = floor >= 0 && max.every(d => d <= height * .05) && !(back > 1e-6) &&
    contact.every(n => n >= 2) && (mode === 'run' ? air > 0 : mode === 'walk' ? air === 0 : true)
  const mm = m => +(1000*m).toFixed(2)
  return { profile: profiles[avatars.indexOf(a)].name, scenario, n: rows.length, contact: contact.join('/'), air,
    leftMm:mm(max[0]), rightMm:mm(max[1]), floorMm:mm(floor), ...(back === undefined ? {} : { backUm: +(1e6*back).toFixed(3) }), pass }
}

function prepare(a, speed, motion) {
  a.root.position.set(0,0,-20)
  for(let i = 0; i < 40; i++) a.animate(i/60,1/60,'idle',0,0)
  let now = 1
  function step(dt) {
    now += dt
    a.root.position.z += speed * dt
    a.animate(now,dt,motion,0,0)
  }
  for(let i=0; i<120; i++) step(1/60)
  if(a.poseKey !== (speed<1.6?'walk':'run')) throw Error('Unexpected clip ' + a.poseKey)
  const action = a.tracks.get(a.poseKey).action
  const phase = () => action.time / action.getClip().duration
  const before = phase()
  step(1/120)
  const rate = ((phase()-before+1)%1)*120
  if (!(rate > .1 && rate < 6)) throw Error('Invalid cycle rate ' + rate)
  // Align the first sample to phase zero. Step in small increments to respect the runtime dt cap.
  const toZero = (1-phase())/rate
  const count = Math.ceil(toZero * 90)
  for(let i=0; i<count; i++) step(toZero/count)
  return n => {
    step(1/(n*rate))
    return phase()
  }
}
function cycle(a,speed,motion,n,draw) {
  const step = prepare(a,speed,motion)
  const rows = []
  // Two periods let each foot finish a full stance across the wrap at zero.
  for(let i=0; i<2*n; i++) {
    const phase = step(n)
    if(Math.abs(phase*n - Math.round(phase*n)) > .001 ||
      Math.abs(Math.round(phase*n) - i - 1) % n !== 0) throw Error('Phase mismatch ' + [phase,i,n])
    if(draw && i<n) draw(i)
    rows.push(measure(a))
  }
  return rows
}
function transitions(a, indoor, hz, remote) {
  const dt = 1/hz, jog = movementSpeed(indoor,false), sprint = movementSpeed(indoor,true)
  const rows = [], packets = []
  let time = 0
  const state = {x:0,y:0,z:0,yaw:0,motion:'idle'}
  const wall = {walkable:[[-10,-10,10,10]], colliders:[]}
  a.root.position.set(0,0,0)
  for(let i=0; i<40; i++) a.animate(i/60,1/60,'idle',0,0)
  // Resolved path: start, Shift, corner, reversal, slow transfer, blocked input, restart, release.
  const segments = [[.15,0,0],[.43,jog,0],[.34,sprint,0],[.3,sprint,Math.PI/2],
    [.39,jog,-Math.PI/2],[.48,1.1,0],[.4,jog,0,true],[.27,sprint,0],[.05,0,0],[.23,jog,-Math.PI/2],[.08,0,0],[.3,sprint,Math.PI/2],[.55,0,0]]
  const step = remote ? .05 : dt
  for(const [duration,speed,angle,blocked] of segments) {
    wall.colliders = blocked ? [{bottom:0,top:2,footprint:[-10,state.z+.34,10,state.z+.55]}] : []
    for(let i=0; i<Math.round(duration/step); i++) {
      time += step
      const {x,z} = state
      const dx = Math.sin(angle)*speed*step, dz = Math.cos(angle)*speed*step
      if(stepFloor(wall,x,z,0,x+dx,z)!==undefined) state.x += dx
      if(stepFloor(wall,state.x,z,0,state.x,z+dz)!==undefined) state.z += dz
      const moved = resolveMotion(state,x,z,speed===sprint,step)
      if (blocked && (moved || state.motion!=='idle')) throw Error('Walked through wall')
      packets.push({received: time + (remote ? .008*Math.sin(time*44) : 0),pose:{...state}})
    }
  }
  const animate = (t,x,z,yaw,motion) => {
    a.root.position.set(x,0,z)
    a.animate(t+1,dt,motion,0,yaw)
    rows.push(measure(a))
  }
  if(remote) {
    let index=0, playback
    for(let t=0; t<time+.2; t+=dt) {
      // The game's remote playback; push() may reschedule a packet, so hand it a copy.
      for(; index<packets.length && packets[index].received<=t; index++)
        playback ? playback.push({...packets[index]}) : playback = new RemotePlayback({...packets[index]})
      if (!playback) continue
      const {x,z,yaw,current}=playback.sample(t,dt)
      animate(t,x,z,yaw,current.pose.motion)
    }
  } else for(const {received,pose} of packets) animate(received,pose.x,pose.z,pose.yaw,pose.motion)
  if (!rows.slice(-Math.round(.18*hz)).every(row=>row.every(foot=>foot.down))) throw Error('No double support on stop')
  if (a.poseKey !== 'idle') throw Error('Still moving at rest')
  return rows
}
// A sprint that stops while the viewer's link stalls: the stop and the last moving
// snapshots arrive together, late. Sender as in main.ts (pose on change, >47 ms apart),
// server as in server/index.mjs (latest pose per 67 ms tick), viewer as in main.ts.
function lateStop(a, hz, stall) {
  const dt = 1/hz, speed = movementSpeed(false,true), runUntil = 1.3, end = 2.4
  const state = {x:0,y:0,z:0,yaw:0,motion:'idle'}, sent = []
  let lastNet = -1, changed = true
  for(let i=0; i<=end*60; i++) {
    const t = i/60, was = state.motion, z = state.z
    if (t > .2 && t < runUntil) state.z += speed/60
    resolveMotion(state,state.x,z,true,1/60)
    changed ||= state.z !== z || was !== state.motion
    if (changed && t - lastNet > .047) { sent.push({time:t+.03,pose:{...state}}); lastNet = t; changed = false }
  }
  const packets = []
  let k = 0, latest, dirty = false, arrival = 0
  for(let tick=0; tick<end+.5; tick+=.067) {
    while(k<sent.length && sent[k].time<=tick) { latest = sent[k++].pose; dirty = true }
    if (!dirty) continue
    dirty = false
    let at = tick + .04 + .006*Math.sin(packets.length*2.7)
    if (tick >= runUntil - .15 && tick <= runUntil + .1) at = runUntil + .1 + stall
    arrival = Math.max(arrival, at)
    packets.push({received:arrival,pose:{...latest}})
  }
  const final = packets.at(-1).pose, rows = []
  if (final.motion !== 'idle' || final.z < speed) throw Error('Bad late-stop script')
  a.root.position.set(0,0,0)
  for(let i=0; i<40; i++) a.animate(i/60,1/60,'idle',0,0)
  let index = 1, back = 0, shown = 0
  const playback = new RemotePlayback({...packets[0]})
  for(let t=packets[0].received; t<end+1.2; t+=dt) {
    for(; index<packets.length && packets[index].received<=t; index++) playback.push({...packets[index]})
    const {x,z,yaw,current} = playback.sample(t,dt)
    if (x !== 0) throw Error('Left the sent path')
    back = Math.max(back, shown - z); shown = z
    a.root.position.set(x,0,z)
    a.animate(t+1,dt,current.pose.motion,0,yaw)
    rows.push(measure(a))
  }
  if (shown !== final.z) throw Error('Did not reach the final pose')
  if (!rows.slice(-Math.round(.18*hz)).every(row=>row.every(foot=>foot.down))) throw Error('No double support on stop')
  if (a.poseKey !== 'idle') throw Error('Still moving at rest')
  return { rows, back }
}
// Sit, lie, jump and emotes keep their authored legs, on any surface.
function overrides(a) {
  let t = 10
  const start = a.root.position.clone()
  for(const clip of ['sit','lie','jump','wave','dance','heart','surprise','sad']) {
    t+=3
    a.root.position.z += .075
    a.animate(t,1/60,'walk',0,0)
    const emote = !['sit','lie','jump'].includes(clip)
    if(emote) a.emoteNow(clip,t+1)
    a.animate(t+1,1/60,emote?'idle':clip,0,0,'chair')
    if(a.legs.applied || a.poseKey !== (clip==='sit'?'sitChair':clip)) throw Error('Unexpected override in '+clip)
  }
  a.root.position.copy(start)
  a.animate(t+4,1/60,'idle',0,0)
}
function test() {
  const summary = []
  for(const a of avatars) for(const indoor of [false,true]) for(const sprint of [false,true]) {
    const speed = movementSpeed(indoor,sprint)
    const label = (indoor ? 'indoor ' : 'outdoor ') + (sprint ? 'sprint ' : 'jog ') + speed
    for(const n of [samples,128])
      summary.push(summarize(a,label,cycle(a,speed,sprint?'run':'walk',n),'run'))
  }
  for(const a of avatars) {
    for(const speed of [.45,1.1,1.5]) for(const n of [samples,128])
      summary.push(summarize(a,'slow '+speed,cycle(a,speed,'walk',n),'walk'))
    for(const indoor of [false,true]) for(const remote of [false,true]) for(const hz of [24,30,60,120]) {
      const scenario = (remote?'remote ':'local ')+(indoor?'indoor ':'outdoor ')+hz
      summary.push(summarize(a,scenario,transitions(a,indoor,hz,remote)))
    }
    for(const stall of [.12,.25]) for(const hz of [30,60,120]) {
      const {rows,back} = lateStop(a,hz,stall)
      summary.push(summarize(a,'late stop '+stall*1000+' ms '+hz,rows,'run',back))
    }
  }
  for(const a of avatars) overrides(a)
  return summary
}

// ---- Drawn surfaces: avenue brick, lawn, hill slope and the Delta library stair ----
// The game's own index (WalkSurface) drives the avatar. Measurement uses a separate
// grid of every opaque triangle near the path, instanced ones included.
function drawnFloor(root, box) {
  const size = .25, cells = new Map(), m = new T.Matrix4(), sphere = new T.Sphere()
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3()
  root.updateMatrixWorld(true)
  root.traverseVisible(o => {
    if (!o.isMesh || o.isSkinnedMesh) return
    const materials = Array.isArray(o.material) ? o.material : [o.material]
    if (!materials.some(x => x.visible && !x.transparent && x.depthWrite)) return
    const g = o.geometry, p = g.attributes.position, index = g.index, n = index ? index.count : p.count
    if (!g.boundingSphere) g.computeBoundingSphere()
    for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, m); m.premultiply(o.matrixWorld) } else m.copy(o.matrixWorld)
      sphere.copy(g.boundingSphere).applyMatrix4(m)
      if (sphere.center.x + sphere.radius < box[0] || sphere.center.x - sphere.radius > box[1] ||
        sphere.center.z + sphere.radius < box[2] || sphere.center.z - sphere.radius > box[3]) continue
      for (let i = 0; i < n; i += 3) {
        a.fromBufferAttribute(p, index ? index.getX(i) : i).applyMatrix4(m)
        b.fromBufferAttribute(p, index ? index.getX(i+1) : i+1).applyMatrix4(m)
        c.fromBufferAttribute(p, index ? index.getX(i+2) : i+2).applyMatrix4(m)
        const x0 = Math.min(a.x,b.x,c.x), x1 = Math.max(a.x,b.x,c.x), z0 = Math.min(a.z,b.z,c.z), z1 = Math.max(a.z,b.z,c.z)
        if (x1 < box[0] || x0 > box[1] || z1 < box[2] || z0 > box[3]) continue
        if (Math.abs((b.x-a.x)*(c.z-a.z) - (b.z-a.z)*(c.x-a.x)) < 1e-9) continue
        for (let ix = Math.floor(Math.max(x0,box[0])/size); ix <= Math.floor(Math.min(x1,box[1])/size); ix++)
          for (let iz = Math.floor(Math.max(z0,box[2])/size); iz <= Math.floor(Math.min(z1,box[3])/size); iz++) {
            const key = ix*65536 + iz
            if (!cells.has(key)) cells.set(key, [])
            cells.get(key).push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
          }
      }
    }
  })
  return (x, z, top) => {
    let best = -Infinity
    const t = cells.get(Math.floor(x/size)*65536 + Math.floor(z/size)) ?? []
    for (let i = 0; i < t.length; i += 9) {
      const bx = t[i+3]-t[i], bz = t[i+5]-t[i+2], cx = t[i+6]-t[i], cz = t[i+8]-t[i+2], px = x-t[i], pz = z-t[i+2], d = bx*cz - bz*cx
      const u = (px*cz - pz*cx)/d, v = (bx*pz - bz*px)/d
      if (u < -1e-7 || v < -1e-7 || u + v > 1 + 1e-7) continue
      const y = t[i+1] + u*(t[i+4]-t[i+1]) + v*(t[i+7]-t[i+1])
      if (y <= top && y > best) best = y
    }
    return best
  }
}

let world
async function loadWorld() {
  if (world) return world
  const [{ buildCampus }, layout, { deltaLibrary }] = await Promise.all([import('/src/world/campus.ts'),
    import('/src/world/campus-layout.ts'), import('/src/interiors/rooms/delta-thu-vien.ts')])
  const scene = new T.Scene(), campus = buildCampus(scene)
  await campus.halls; await campus.models.ready()
  // Late GLB props keep arriving after ready(): index once the scene stops growing.
  for (let last = -1, count = 0; count !== last; await new Promise(done => setTimeout(done, 1500))) {
    last = count; count = 0
    scene.traverse(() => count++)
  }
  campus.light(720, new T.Vector3(), false, false)
  const outdoor = new WalkSurface(scene, layout.walkHeight)
  outdoor.update(0, 0, 0, Infinity)
  const room = await deltaLibrary.build(), library = new T.Scene()
  library.background = new T.Color(0x444f54); library.add(room.root)
  const indoor = new WalkSurface(room.root, (x, z) => floorHeight(deltaLibrary, x, z))
  indoor.update(0, 0, 0, Infinity)
  return world = { scene, campus, layout, outdoor, library, indoor, deltaLibrary }
}

// Straight 16 m lines on the avenue brick, the lawn and across a hill, chosen by the
// drawn height above the collision floor along the line and on both sole tracks.
// The line must also be open: nothing else drawn there (plants, kerbs, props), as
// seen by the independent measurement grid.
function findPath(kind) {
  const { layout, outdoor, scene } = world, { walkHeight, canWalk } = layout, length = kind === 'slope' ? 12 : 16
  const track = (x0, z0, dx, dz, visit) => {
    for (let s = -.6; s <= length + .6; s += .2) for (const o of [-.3, 0, .3])
      if (visit(x0 + dx*s - dz*o, z0 + dz*s + dx*o) === false) return false
    return true
  }
  const fits = (x0, z0, dx, dz) => {
    let low = Infinity, high = -Infinity
    const ok = track(x0, z0, dx, dz, (x, z) => {
      if (!canWalk(x, z)) return false
      const ground = walkHeight(x, z), lift = outdoor.height(x, z) - ground
      low = Math.min(low, ground); high = Math.max(high, ground)
      return kind === 'brick' ? Math.abs(lift - .047) <= .002 : kind === 'grass' ? Math.abs(lift + .026) <= .001 : lift <= -.012 && lift >= -.04
    })
    return ok ? high - low : undefined
  }
  const open = (x0, z0, dx, dz) => {
    const x1 = x0 + dx*length, z1 = z0 + dz*length
    const floorAt = drawnFloor(scene, [Math.min(x0,x1)-1, Math.max(x0,x1)+1, Math.min(z0,z1)-1, Math.max(z0,z1)+1])
    return track(x0, z0, dx, dz, (x, z) => Math.abs(floorAt(x, z, walkHeight(x, z) + .6) - outdoor.height(x, z)) < .001)
  }
  const line = (x0, z0, dx, dz, rise) => ({ rise, from: [x0, z0], to: [x0 + dx*length, z0 + dz*length] })
  if (kind === 'brick') {
    const points = layout.avenue.points
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i-1], [bx, bz] = points[i], span = Math.hypot(bx-ax, bz-az), dx = (bx-ax)/span, dz = (bz-az)/span
      for (let along = 1; along + length < span; along += 2) for (const o of [-9, -6, -3, 3, 6, 9]) {
        const x0 = ax + dx*along - dz*o, z0 = az + dz*along + dx*o
        if (fits(x0, z0, dx, dz) < .005 && open(x0, z0, dx, dz)) return line(x0, z0, dx, dz, 0)
      }
    }
  }
  let seed = 41
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { west, east, north, south } = layout.bounds, slopes = []
  for (let i = 0; i < 40000; i++) {
    const x0 = west + random()*(east-west), z0 = north + random()*(south-north), a = random()*2*Math.PI
    const dx = Math.sin(a), dz = Math.cos(a), rise = fits(x0, z0, dx, dz)
    if (rise === undefined) continue
    if (kind === 'grass' && rise < .005 && open(x0, z0, dx, dz)) return line(x0, z0, dx, dz, 0)
    if (kind === 'slope' && rise >= .5) slopes.push([x0, z0, dx, dz, rise])
  }
  const best = slopes.sort((p, q) => q[4] - p[4]).find(p => open(...p))
  if (!best) throw Error('No path for ' + kind)
  const path = line(...best)
  return walkHeight(...path.to) > walkHeight(...path.from) ? path : { rise: path.rise, from: path.to, to: path.from }
}

function surfaceRun(a, place, from, to, speed, sprint, drawn, draw) {
  const { surface, collision, valid } = place, dt = 1/60
  const dx = to[0]-from[0], dz = to[1]-from[1], length = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz)
  a.trunks = () => place.indoor ? undefined : world.campus.trunks
  a.ground = drawn ? (xz, out) => surface.heights(xz, out) : undefined
  const floorAt = drawnFloor(place.root, [Math.min(from[0],to[0])-1.5, Math.max(from[0],to[0])+1.5, Math.min(from[1],to[1])-1.5, Math.max(from[1],to[1])+1.5])
  a.root.position.set(from[0], collision(...from), from[1])
  let t = Math.max(50, a.landedAt + 1), s = 0, x = from[0], z = from[1]
  const rows = [], frames = Math.ceil(length / (speed*dt))
  for (let i = 0; i < 20; i++) a.animate(t += dt, dt, 'idle', 0, yaw)
  for (let i = 0; i < 30; i++) { a.animate(t += dt, dt, 'idle', 0, yaw); rows.push(measure(a, floorAt)) }
  for (let i = 1; i <= frames; i++) {
    s = Math.min(length, i*speed*dt)
    const u = from[0] + dx/length*s, v = from[1] + dz/length*s
    if (!valid(x, z, u, v)) throw Error('Path blocked at ' + [u, v])
    x = u; z = v
    a.root.position.set(x, collision(x, z), z)
    a.animate(t += dt, dt, sprint ? 'run' : 'walk', 0, yaw)
    rows.push(measure(a, floorAt))
    draw?.(i, frames)
  }
  for (let i = 0; i < 36; i++) { a.animate(t += dt, dt, 'idle', 0, yaw); rows.push(measure(a, floorAt)) }
  a.ground = undefined
  return rows
}

async function places() {
  const { scene, layout, outdoor, library, indoor, deltaLibrary } = await loadWorld()
  if (world.places) return world.places
  const campus = { root: scene, surface: outdoor, collision: layout.walkHeight, valid: (x, z, u, v) => layout.canWalk(u, v), indoor: false }
  const stair = { root: library, surface: indoor, collision: (x, z) => floorHeight(deltaLibrary, x, z), indoor: true,
    valid: (x, z, u, v) => stepFloor(deltaLibrary, x, z, floorHeight(deltaLibrary, x, z), u, v) !== undefined }
  const brick = findPath('brick'), grass = findPath('grass'), slope = findPath('slope')
  return world.places = [
    ['avenue brick', campus, brick], ['lawn', campus, grass], ['hill up ' + slope.rise.toFixed(2) + ' m', campus, slope],
    ['hill down', campus, { from: slope.to, to: slope.from }],
    // Both directions of the lower flight and each return, including a stop mid-flight.
    ['Delta centre up', stair, { from: [-2.85, -2.85], to: [-8.7, -2.85] }],
    ['Delta centre down', stair, { from: [-8.7, -2.85], to: [-3.5, -2.85] }],
    ...[-5, -.7].flatMap(z => [
      ['Delta return up ' + z, stair, { from: [-8.7, z], to: [-3.75, z] }],
      ['Delta return down ' + z, stair, { from: [-3.75, z], to: [-6.55, z] }],
    ]),
  ]
}

async function surfaces(drawn = true) {
  const summary = [], list = await places()
  for (const a of avatars) for (const [name, place, path] of list) for (const sprint of [false, true]) {
    const speed = movementSpeed(place.indoor, sprint)
    const rows = surfaceRun(a, place, path.from, path.to, speed, sprint, drawn)
    const row = summarize(a, name + (sprint ? ' sprint ' : ' jog ') + speed, rows, 'run')
    // Both soles on the surface for the last 180 ms after the stop.
    row.stopDown = rows.slice(-11).every(row => row.every(foot => foot.down))
    row.pass &&= row.stopDown
    summary.push(row)
  }
  // Seated, jumping and emote poses stay untouched on the brick as well.
  const [, campus, brick] = list[0]
  for (const a of avatars) {
    a.ground = (xz, out) => campus.surface.heights(xz, out)
    a.root.position.set(brick.from[0], world.layout.walkHeight(...brick.from), brick.from[1])
    overrides(a)
    a.ground = undefined
  }
  return { summary, paths: list.map(([name, , path]) => ({ name, from: path.from.map(n => +n.toFixed(2)), to: path.to.map(n => +n.toFixed(2)) })) }
}

// Side view of one avatar on a drawn surface: top rows collision-only, bottom rows with the surface index.
async function surfaceStrip(which) {
  const list = await places(), [name, place, path] = list[which === 'stair' ? 4 : 0]
  const a = avatars[1], sprint = true, speed = movementSpeed(place.indoor, sprint)
  const renderer = new T.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true })
  const w=288, h=288, canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')
  canvas.width=w*8; canvas.height=h*4
  renderer.setSize(w,h); renderer.toneMapping = T.ACESFilmicToneMapping
  Avatar.light(720, place.indoor)
  const dx = path.to[0]-path.from[0], dz = path.to[1]-path.from[1], length = Math.hypot(dx, dz)
  // Looking 22° down so the drawn ground and treads show under the soles. The near
  // plane cuts the stair's side panels 1.6 m from the avatar.
  const camera = new T.OrthographicCamera(-.75,.75,1.05,-.45,2.9,8)
  place.root.add(a.root)
  for (const drawn of [false, true]) {
    const shot = new Set(Array.from({length:16}, (_, i) => i))
    surfaceRun(a, place, path.from, path.to, speed, sprint, drawn, (i, frames) => {
      if (a.poseKey !== 'run') throw Error('Expected sprint frames')
      const k = Math.floor((i - 1) * 16 / frames)
      if (!shot.delete(k)) return
      const p = a.root.position.clone().add(new T.Vector3(0, a.model.position.y + .4, 0))
      camera.position.copy(p).add(new T.Vector3(dz/length*4, 1.6, -dx/length*4))
      camera.lookAt(p)
      if (!place.indoor) world.campus.setDetail(camera.position, false)
      renderer.render(place.root, camera)
      const x = k%8*w, y = (Number(drawn)*2 + (k>>3))*h
      ctx.drawImage(renderer.domElement, x, y)
      ctx.fillStyle='#ffffff'; ctx.fillText((drawn ? 'sau ' : 'trước ') + name + ' ' + (k+1) + '/16', x+6, y+14)
    })
  }
  place.root.remove(a.root)
  renderer.dispose()
  return canvas.toDataURL().split(',')[1]
}
function strip(kind) {
  const renderer = new T.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true })
  const w=184,h=288, canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')
  const runners = ${userAvatars} ? avatars : avatars.slice(0,2)
  canvas.width=w*8; canvas.height=h*2*runners.length
  renderer.setSize(w,h); renderer.setClearColor(0x172438)
  const camera = new T.OrthographicCamera(-.46,.46,1.39,-.05,.01,20)
  const scene = new T.Scene()
  scene.add(new T.HemisphereLight(0xffffff,0xc3a9aa,2), new T.DirectionalLight(0xfff1dc,1.6))
  const sprint=kind==='sprint'
  const stats=[]
  runners.forEach((a,index) => {
    scene.add(a.root)
    cycle(a,movementSpeed(false,sprint),sprint?'run':'walk',samples,i=>{
      if (i%2===0) return
      camera.position.set(4,0,a.root.position.z)
      camera.lookAt(0,0,a.root.position.z)
      renderer.render(scene,camera)
      const x=(i>>1)%8*w, y=(index*2+(i>>4))*h
      ctx.drawImage(renderer.domElement,x,y)
      ctx.fillStyle='#8aa1bc'; ctx.fillRect(x,y+h-10,w-2,1)
      ctx.fillText(kind+' '+profiles[index].name+' '+(i+1)+'/32',x+6,y+14)
    })
    const {calls,triangles}=renderer.info.render
    stats.push({profile:profiles[index].name,calls,triangles})
    scene.remove(a.root)
  })
  renderer.dispose()
  return {png:canvas.toDataURL().split(',')[1],stats}
}

function promenadeSupport() {
  const scene = new T.Scene(), geometry = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
  const material = new T.MeshBasicMaterial()
  const promenade = new T.Mesh(geometry, material)
  promenade.name = 'Waterfront promenade'; promenade.position.y = .047
  const planter = new T.Group(), lowDecoration = new T.InstancedMesh(geometry, material, 1)
  planter.userData.walkSurface = false
  lowDecoration.setMatrixAt(0, new T.Matrix4().makeTranslation(0, .18, 0))
  planter.add(lowDecoration); scene.add(promenade, planter)
  const index = new WalkSurface(scene, flat)
  index.update(0, 0, 0, Infinity)
  const height = index.height(0, 0)
  lowDecoration.dispose(); material.dispose(); geometry.dispose()
  return height
}

// Exercise the same jump arc as the local player. Check actual skinned shoe
// vertices against the independent triangle index, including landing blend.
async function jumps() {
  const results = [], routes = await places()
  for (const a of ${userAvatars} ? avatars : [avatars[1]]) for (const [name,place,path] of routes) {
    const [x,z]=path.from.map((v,i)=>v+.44*(path.to[i]-v))
    const yaw=Math.atan2(path.to[0]-x,path.to[1]-z)
    const floorAt=drawnFloor(place.root,[x-1,x+1,z-1,z+1])
    a.root.position.set(x,place.collision(x,z),z)
    a.trunks = () => place.indoor ? undefined : world.campus.trunks
    a.ground=(xz,out)=>place.surface.heights(xz,out)
    let velocity=5.4, lift=0, low=Infinity, peak=0, t=90
    const dt=1/60
    for(let i=0;i<36;i++) a.animate(t+=dt,dt,'idle',0,yaw)
    for(let i=0;i<99;i++) {
      lift=Math.max(0,lift+velocity*dt)
      velocity=lift?velocity-13.1*dt:0
      a.animate(t+=dt,dt,lift?'jump':'idle',lift,yaw)
      const row=measure(a,floorAt)
      const clearance=Math.min(...row.map(foot=>foot.low))
      low=Math.min(low,clearance)
      peak=Math.max(peak,clearance)
      if(i===98 && !row.every(foot=>foot.down)) throw Error('Landing failed on '+name)
    }
    results.push({profile:profiles[avatars.indexOf(a)].name,name,low,peak})
    a.ground=undefined
  }
  return results
}

globalThis.footSlide = { jumps, test, strip, surfaces, surfaceStrip, promenadeSupport }
`
let vite, browser
try {
  vite = await createServer({ cacheDir: 'node_modules/.vite/footslide', server: { host: '127.0.0.1', port, strictPort: true, watch: null, hmr: false }, plugins: [{
    name: 'foot-slide-check', configureServer(server) { server.middlewares.use((req, res, next) => { if (req.url === '/__footslide') { res.setHeader('Content-Type', 'text/html'); res.end(html) } else next() }) },
    resolveId(id) { return id === '/__footslide.js' ? '\0footslide' : null }, load(id) { return id === '\0footslide' ? source : null },
  }] })
  await vite.listen(); browser = await launchChrome(); const page = await browser.newPage({ viewport: { width: 1920, height: 420 }, deviceScaleFactor: 1 })
  await page.goto(vite.resolvedUrls.local[0] + '__footslide')
  await page.waitForFunction(() => globalThis.footSlide)
  const support = await page.evaluate(() => footSlide.promenadeSupport())
  assert(Math.abs(support - .047) < 1e-6, `Bàn chân phải đứng trên mặt lát ven hồ, không đứng trên luống trang trí: ${support} m`)
  console.log('PASS: Mặt lát ven hồ đỡ chân dù tên chứa “water”; khóm trang trí nằm phía trên không đỡ chân')
  await mkdir(outDir, { recursive: true })
  for (const kind of ['jog', 'sprint']) {
    const { png, stats } = await page.evaluate(kind => footSlide.strip(kind), kind)
    console.log(kind, stats)
    const filename = userAvatars ? `fix-avatar-user-${kind}.png` : `fix-footslide-${kind}-${process.env.FOOTSLIDE_LABEL ?? 'after'}.png`
    await writeFile(resolve(outDir, filename), Buffer.from(png, 'base64'))
  }
  const summary = await page.evaluate(() => footSlide.test())
  console.table(summary)
  // FOOTSLIDE_BASELINE=collision reports feet placed on the collision floor only, as before the surface index.
  const baseline = process.env.FOOTSLIDE_BASELINE === 'collision'
  const drawn = await page.evaluate(drawn => footSlide.surfaces(drawn), !baseline)
  console.table(drawn.paths)
  console.table(drawn.summary)
  if (!baseline) {
    const jumps = await page.evaluate(() => footSlide.jumps())
    console.table(jumps)
    assert.equal(jumps.length, userAvatars ? 20 : 10)
    assert(jumps.every(row=>row.low>=0 && row.peak>1), 'Jump clearance')
  }
  if (!baseline) for (const which of ['stair', 'brick']) {
    const png = await page.evaluate(which => footSlide.surfaceStrip(which), which)
    const filename = userAvatars ? `fix-avatar-user-${which}.png` : `fix-footslide-surface-${which}.png`
    await writeFile(resolve(outDir, filename), Buffer.from(png, 'base64'))
  }
  const rows = [...summary, ...drawn.summary]
  if (!baseline) assert.equal(rows.length, userAvatars ? 112 : 168)
  console.log(`${rows.filter(row => row.pass).length}/${rows.length} pass`)
  if (!baseline) assert(rows.every(row => row.pass), 'Foot slide, penetration or missing support/flight')
} finally { await browser?.close(); await vite?.close() }
