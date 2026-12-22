import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { avatarModels } from '../src/avatar/profile.ts'
import { launchChrome } from './chrome.mjs'

const args = new Set(process.argv.slice(2))
const photos = args.has('--screenshots')
const size = { width: 1920, height: 1080 }
const dir = resolve(process.env.AVATAR_SHOT_DIR ?? 'docs/screenshots')
const selected = process.env.AVATAR_SHOTS?.split(',')
const reference = process.env.AVATAR_REFERENCE ? JSON.parse(await readFile(process.env.AVATAR_REFERENCE, 'utf8')) : null
const benchmarkAsset = process.env.AVATAR_BENCH_GLB ? await readFile(process.env.AVATAR_BENCH_GLB) : null
const profiles = [
  { name: 'Linh', body: 'femme', hairStyle: 'puffs', hair: '#583833', eyes: 'jade', top: 'fpt', bottom: 'jeans', shoes: 'sneakers', accessory: 'student', shirt: '#ed804c', pants: '#486275' },
  { name: 'Nam', body: 'masc', hairStyle: 'short', hair: '#3d3041', skin: 'honey', eyes: 'amber', top: 'fpt', bottom: 'jeans', shoes: 'campusSneakers', shoesColor: '#455670', shirt: '#f58025', pants: '#425a71' },
  { name: 'An', body: 'masc', hairStyle: 'shortCurls', hair: '#583b42', skin: 'cocoa', eyes: 'ocean', top: 'polo', bottom: 'chinos', shoes: 'campusSneakers', accessory: 'headphones', accessoryColor: '#9e7999', shirt: '#78aa91', pants: '#b49976' },
  { name: 'Thu', body: 'femme', hairStyle: 'bob', hair: '#a4583b', skin: 'fair', eyes: 'ocean', top: 'formal', bottom: 'slacks', shoes: 'loafers', glasses: 'round', shirt: '#ebdcbe', pants: '#586982' },
  { name: 'Vy', body: 'femme', hairStyle: 'fringe', hair: '#46344d', eyes: 'violet', onePiece: 'babydoll', onePieceColor: '#f2c66e', shoes: 'slippers', shoesColor: '#dc9aaa', hat: 'bucket', hatColor: '#d8ae65', accessory: 'bearBag', accessoryColor: '#ab7454', shirt: '#b86380', pants: '#6a5b75' },
  { name: 'Hà', body: 'masc', hairStyle: 'middle', hair: '#503842', skin: 'honey', eyes: 'amber', top: 'shirtTie', bottom: 'slacks', shoes: 'loafers', shoesColor: '#43374b', shirt: '#dce9ef', pants: '#4a465e' },
  { name: 'Minh', body: 'masc', hairStyle: 'wolf', hair: '#48373a', skin: 'tan', eyes: 'jade', top: 'fptJacket', bottom: 'joggers', shoes: 'trainers', shirt: '#e79983', pants: '#374959' },
  { name: 'Mai', body: 'femme', hairStyle: 'bun', hair: '#804c39', skin: 'fair', eyes: 'jade', top: 'cardigan', bottom: 'pleated', shoes: 'flats', shoesColor: '#b47783', hat: 'bow', hatColor: '#e498ac', accessory: 'scarf', accessoryColor: '#8885bb', shirt: '#e4abbe', pants: '#686192' },
]
const fixedBody = process.env.AVATAR_FIXED_BODY
if (fixedBody) {
  assert(photos && selected && args.has('--screenshots-only') && Object.hasOwn(avatarModels, fixedBody) && fixedBody !== 'femme')
  profiles[1].body = fixedBody
}
const source = `
import * as T from 'three'
import { Avatar } from '/src/avatar.ts'
import { choices, sourceOutfit } from '/src/avatar/profile.ts'
import { palmHeight, palmForward } from '/src/avatar/reach.ts'
import { WalkSurface } from '/src/world/walk-surface.ts'
import { buildCampus } from '/src/world/campus.ts'
import { buildings, walkHeight, world } from '/src/world/campus-layout.ts'
import { registeredRooms } from '/src/interiors/types.ts'
import '/src/interiors/rooms/alpha-phong-hoc-dien-hinh-30-cho.ts'
import '/src/interiors/rooms/alpha-phong-lab-1.ts'
import '/src/interiors/rooms/gamma-hoi-truong.ts'
import '/src/interiors/rooms/ktx-phong-4-giuong.ts'
import '/src/interiors/rooms/ktx-phong-6-giuong.ts'
const r = new T.WebGLRenderer({ powerPreference: 'high-performance', antialias: true })
r.setSize(${size.width}, ${size.height}); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02
Object.assign(document.body.style, { margin: '0', overflow: 'hidden' }); document.body.append(r.domElement)
const camera = new T.PerspectiveCamera(45, 16 / 9, .1, 1500), profiles = ${JSON.stringify(profiles)}
const avatarList = []
const frame = () => new Promise(requestAnimationFrame)
for (const profile of profiles.slice(0,2)) {
  const preload = new Avatar(profile)
  while (!preload.model.getObjectByName('Head')) await frame()
  preload.dispose()
}
let campus, campusState
const alpha = buildings.find(b => b.id === 'alpha'), d = alpha.size[1] / 2 + 13
const [centerX, centerZ] = world(4.5, d, alpha), ground = walkHeight(centerX, centerZ)
function clear() { for (const avatar of avatarList) avatar.dispose(); avatarList.length = 0 }
function getCampus() {
  if (!campus) { campus = new T.Scene(); campusState = buildCampus(campus) }
  return campus
}
const sourceProfile = { name: 'Malfoid', ...sourceOutfit }
const maleProfile = profiles[1]
const alternateMale = { ...maleProfile, hairStyle:'korean', bottom:'jeans', pants:'#536b89' }
function add(scene, p, x, y, z, yaw, motion = 'idle', pose, reach) {
  const avatar = new Avatar(p); scene.add(avatar.root); avatar.root.position.set(x, y, z)
  if (motion === 'bind') avatar.model.rotation.y = yaw
  else for (let i = 0; i < 21; i++) avatar.animate(.3 + i / 60, 1 / 60, motion, 0, yaw, pose, reach)
  avatarList.push(avatar); return avatar
}
async function sample(count, far, atAlpha = false) {
  clear()
  Avatar.light(720)
  const scene = atAlpha ? getCampus() : new T.Scene(), z = far ? 51 : 13.4
  let yaw = 0
  if (atAlpha) {
    const [cx, cz] = world(4.5, d + z, alpha)
    const [tx, tz] = world(4.5, d - 2, alpha)
    camera.position.set(cx, 5 + ground, cz); camera.lookAt(tx, 1.15 + ground, tz)
    r.toneMappingExposure = campusState.light(780, camera.position, false, false)
    campusState.setDetail(camera.position, false)
    yaw = Math.atan2(cx - centerX, cz - centerZ)
  } else {
    scene.background = new T.Color(0xd4e4de)
    const sun = new T.DirectionalLight(0xffeac9, 1.7); sun.position.set(3, 6, 5)
    scene.add(new T.HemisphereLight(0xfff7df, 0xa3ab8d, 2.05), sun)
    camera.position.set(0, far ? 14 : 5, z); camera.lookAt(0, 1.15, count === 1 ? 0 : -2)
  }
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : (i % 5 - 2) * 2.17, v = Math.floor(i / 5) * -2.65
    if (atAlpha) {
      const [x, z] = world(4.5 + u, d + v, alpha)
      add(scene, profiles[i % profiles.length], x, walkHeight(x, z), z, yaw)
    } else add(scene, profiles[i % profiles.length], u, 0, v, yaw)
  }
  const origins = avatarList.map(a => a.root.position.clone())
  let now = await frame(), last = now - 16, n = 0
  const warm = now + 380, end = warm + 1500
  let first = 0
  do {
    if (atAlpha) campusState.time.value = now * .001
    for (let i = 0; i < avatarList.length; i++) {
      const avatar = avatarList[i], wave = now * .005 + i
      avatar.root.position.z = origins[i].z - Math.abs(Math.sin(wave)) * (i % 3 === 0 ? .62 : .41)
      avatar.animate(now * .001, Math.min(.05, (now - last) * .001), i % 3 === 0 ? 'run' : 'walk', 0, yaw + Math.sin(i) * .45)
    }
    r.render(scene, camera)
    if (now >= warm) { if (!first) first = now; else n++ }
    last = now; now = await frame()
  } while (last < end)
  return { scene: atAlpha ? 'Alpha' : 'Avatar', avatars: count, LOD: far ? 'xa' : 'gần', calls: r.info.render.calls, triangles: r.info.render.triangles, frameMs: +((last - first) / n).toFixed(2), fps: +(1000 * n / (last - first)).toFixed(1) }
}
const roomShots = {
  dorm: 'dom-f-phong-6-giuong', 'dorm-upper': 'dom-f-phong-6-giuong', laptop: 'dom-f-phong-4-giuong',
  'closeup-fair-indoor': 'dom-f-phong-6-giuong', 'closeup-cocoa-indoor': 'dom-f-phong-6-giuong',
  classroom: 'alpha-phong-hoc-dien-hinh-30-cho', lab: 'alpha-phong-lab-1', auditorium: 'gamma-hoi-truong',
}
const portraitProfile = dark => ({ ...profiles[0], skin: dark ? 'cocoa' : 'fair', hairStyle: 'short', accessory: 'none' })
let photographedRoom
async function roomPicture(mode, male) {
  const def = registeredRooms.get(roomShots[mode]), room = await def.build(), scene = new T.Scene()
  photographedRoom = room
  Avatar.light(720, true)
  r.toneMappingExposure = 1.02
  scene.background = new T.Color(0x93aaa8); scene.add(room.root)
  let reachError
  if (mode.startsWith('closeup-')) {
    const seat = def.seats.find(seat => seat.motion === 'lie' && seat.at[1] < 1)
    const [a, b] = seat.stand, x = a + .26, z = b + .14
    camera.position.set(x+.19, 1.12, z+.82); camera.lookAt(x, 1.02, z)
    add(scene, mode.includes('cocoa') ? portraitProfile(true) : sourceProfile, x, 0, z, Math.atan2(.19, .93))
  } else if (mode === 'dorm' || mode === 'dorm-upper') {
    const upper = mode === 'dorm-upper'
    const bed = def.seats.find(seat => seat.motion === 'lie' && (seat.at[1] > 1) === upper)
    const [x, y, z] = bed.at
    camera.position.set(.13, upper ? 3.13 : 1.79, z+.41); camera.lookAt(x, y+.23, z-.42)
    const sleeper = male ?? { ...sourceProfile, onePiece: 'pajamas', onePieceColor: '#9ab9eb',
      shoes: 'slippers', shoesColor: '#e8a0b4' }
    add(scene, sleeper, x, y, z, bed.yaw, 'lie')
  } else {
    const seat = def.seats.find(s => mode === 'classroom' ? s.id === 'giang-vien'
      : mode === 'lab' ? s.id === 'tram-1-5' : mode === 'auditorium' ? s.id === 'g-0-2-1-0' : s.pose === 'laptop')
    const [x, y, z] = seat.at
    if (mode === 'classroom') { camera.position.set(x+1.85, 1.20, z+.10); camera.lookAt(x+.04, .77, z+.21) }
    else if (mode === 'auditorium') { camera.position.set(x-1.72, 1.23, z-1.68); camera.lookAt(x+.18, .84, z+.30) }
    else if (mode === 'lab') { camera.position.set(x-1.04, 1.25, z+1.45); camera.lookAt(x+.25, .82, z-.05) }
    else {
      const s = Math.sign(x), towardDesk = Number(seat.id.slice(-1)) <= 2 ? 1 : -1
      camera.position.set(x+s*.17, 1.32, z+towardDesk*1.14); camera.lookAt(x+s*.23, .92, z)
    }
    const avatar = add(scene, male ?? (mode === 'lab' ? profiles[3] : sourceProfile), x, y, z, seat.yaw, 'sit', seat.pose, seat.reach)
    if (seat.pose === 'desk' || seat.pose === 'laptop') {
      const typing = seat.pose === 'laptop'
      const height = seat.reach?.height ?? (typing ? .32 : .30)
      const forward = seat.reach?.forward ?? (typing ? .36 : .45)
      const lateral = seat.reach?.lateral ?? 0
      reachError = ['HandL', 'HandR'].map((name, i) => {
        const local = new T.Vector3(lateral + (i === 0 ? -.075 : .075), height + palmHeight, forward - palmForward)
        avatar.model.localToWorld(local).sub(avatar.model.position)
        const wrist = avatar.model.getObjectByName(name).getWorldPosition(new T.Vector3())
        return +wrist.distanceTo(local).toFixed(3)
      })
    }
  }
  r.render(scene, camera)
  return reachError
}

async function photograph(mode) {
  clear(); photographedRoom?.dispose(); photographedRoom = undefined
  const roomMode = mode.replace(/-male(?:-alt)?$/, '')
  const isMale = mode !== roomMode
  if (roomMode in roomShots) return roomPicture(roomMode,isMale ? mode.endsWith('-alt') ? alternateMale : maleProfile : undefined)
  getCampus()
  const portrait = mode.startsWith('closeup')
  const showcase = mode.startsWith('source-')
  const shot = mode === 'lineup' ? { z: 6.25, eye: 1.26, target: .70 }
    : portrait ? { z: .92, eye: 1.03, target: .99 }
    : { z: 2.18, eye: .69, target: .645 }
  const [cx, cz] = world(4.5, d + shot.z, alpha)
  const yaw = Math.atan2(cx - centerX, cz - centerZ)
  camera.position.set(cx, ground + shot.eye, cz); camera.lookAt(centerX, ground + shot.target, centerZ)
  const minute = mode === 'closeup-night' ? 1320 : mode === 'closeup-dusk' ? 1080 : 720
  Avatar.light(minute)
  r.toneMappingExposure = campusState.light(minute, camera.position, false, false)
  campusState.setDetail(camera.position, false)
  if (mode === 'lineup') {
    profiles.forEach((profile, i) => {
      const [x, z] = world(4.5 + (i - 3.5) * .97, d - Math.abs(i - 3.5) * .035, alpha)
      add(campus, profile, x, walkHeight(x, z), z, yaw + [-.20, .12, -.21, .16, -.11, .22, -1.02, .30][i])
    })
  } else if (portrait) {
    add(campus, isMale ? maleProfile : mode.includes('cocoa') ? portraitProfile(true) : sourceProfile, centerX, ground, centerZ, yaw, 'bind')
  } else if (showcase) {
    const turn = roomMode === 'source-three' ? (isMale ? Math.PI / 4 : .66) : roomMode === 'source-side' ? Math.PI / 2 : roomMode === 'source-back' ? Math.PI : 0
    if (isMale) {
      const floor = new WalkSurface(campus,walkHeight)
      floor.update(0,centerX,centerZ,Infinity)
      const avatar = add(campus,maleProfile,centerX,ground,centerZ,yaw+turn,'bind')
      avatar.ground = (xz,out) => floor.heights(xz,out)
      avatar.animate(1,0,'idle',0,yaw+turn)
    } else add(campus,sourceProfile,centerX,ground,centerZ,yaw+turn,'bind')
  } else {
    add(campus, profiles[0], centerX, ground, centerZ, yaw - .20)
  }
  r.render(campus, camera)
}
function finishedWardrobes() {
  clear()
  const scene = new T.Scene(), required = ['Blink','Smile','Surprise','Sad','Heart']
  const combinations = []
  for (const profile of [sourceProfile]) {
    const avatar = add(scene,profile,0,0,0,0,'bind')
    const {skinMesh, face, hair, top, bottom, shoes} = avatar
    const triangles = [skinMesh,face,hair,top,bottom,shoes].reduce((n,m)=>n+m.geometry.index.count/3,0)
    const extents = mesh => {
      mesh.geometry.computeBoundingBox()
      return mesh.geometry.boundingBox
    }
    const height = extents(hair).max.y-extents(shoes).min.y
    for (const hairStyle of Object.keys(choices.hairStyle)) {
      for (const hat of Object.keys(choices.hat)) avatar.setProfile({...profile,hat,hairStyle})
      for (const glasses of Object.keys(choices.glasses)) avatar.setProfile({...profile,glasses,hairStyle})
      for (const accessory of ['mask','headphones']) avatar.setProfile({...profile,accessory,hairStyle})
    }
    for (const slot of ['top','bottom','onePiece','shoes','hat','glasses','accessory']) {
      for (const key of Object.keys(choices[slot])) avatar.setProfile({...profile,[slot]:key})
    }
    for (const bottom of ['jeans','shorts','pleated']) {
      avatar.setProfile({...profile,bottom})
      for (const mesh of [avatar.face, avatar.distant]) {
        if (!required.every(key=>Object.hasOwn(mesh.morphTargetDictionary,key))) throw Error('Thiếu morph ở '+profile.body+'/'+bottom)
      }
    }
    combinations.push({body:profile.body, triangles, height:+height.toFixed(4)})
  }
  clear()
  return combinations
}

function sleeveMotionPicture() {
  clear(); Avatar.light(720)
  const scene = new T.Scene()
  scene.background = new T.Color(0x737a88)
  const tops = [
    {top:'fpt'}, {top:'polo'}, {top:'casual'}, {top:'sport'}, {top:'stripes'},
    {onePiece:'babydoll'}, {onePiece:'pinafore'},
  ]
  const clips = ['walk','run','wave','sitChair']
  const w=215,h=197, canvas=document.createElement('canvas')
  canvas.width=w*4; canvas.height=h*tops.length+39
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#242b34'; ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.fillStyle='#fff4e2'; ctx.font='600 17px system-ui'
  ctx.fillText('NỮ',7,24)
  const belt = new T.OrthographicCamera(-.61,.61,.61*h/w,-.61*h/w,.1,20)
  belt.position.set(.80,.77,2.0); belt.lookAt(0,.72,0)
  r.setSize(w,h,false)
  const p=new T.Vector3(), q=new T.Vector3(), rows=[]
  for (const [bodyIndex,profile] of [sourceProfile].entries()) {
    const avatar=add(scene,profile,0,0,0,0,'bind')
    avatar.model.getObjectByName('Avatar contact').visible=false
    const {skinMesh,top}=avatar
    const mixer=new T.AnimationMixer(avatar.rig)
    for (const [row,outfit] of tops.entries()) {
      const title=outfit.top ? choices.top[outfit.top] : choices.onePiece[outfit.onePiece]
      avatar.setProfile({...profile,shirt:'#d59565',...outfit})
      avatar.root.updateMatrixWorld(true)
      const skin=skinMesh.geometry.attributes, fabric=top.geometry.attributes
      const pairs=[]
      for (let i=0; i<skin.position.count; i++) {
        if (Math.round(skin.avatarStyle.getX(i)*16)!==11 || Math.abs(skin.avatarStyle.getY(i)-.38)>.008) continue
        p.fromBufferAttribute(skin.position,i)
        for (let j=0;j<fabric.position.count;j++) {
          q.fromBufferAttribute(fabric.position,j)
          if (p.distanceToSquared(q)<.000000035) { pairs.push([i,j]); break }
        }
      }
      if (pairs.length<12) throw Error('Không đủ mốc ghép bo tay: '+profile.body+'/'+title)
      let max=0
      for (const [col,name] of clips.entries()) {
        const clip=avatar.template.clips.get(name), action=mixer.clipAction(clip).play()
        for (let i=0; i<16; i++) {
          mixer.setTime(clip.duration*i/16); avatar.root.updateMatrixWorld(true)
          for (const [a,b] of pairs) {
            skinMesh.localToWorld(skinMesh.getVertexPosition(a,p))
            top.localToWorld(top.getVertexPosition(b,q))
            max=Math.max(max,p.distanceTo(q))
          }
          if (i===7) {
            belt.position.y=name==='sitChair'?.56:.77; belt.lookAt(0,name==='sitChair'?.50:.72,0)
            r.render(scene,belt)
            const x=(bodyIndex*4+col)*w,z=39+h*row
            ctx.drawImage(r.domElement,x,z)
            ctx.fillStyle='#fff4e2'; ctx.font='600 11px system-ui'
            ctx.fillText(title+' / '+name,x+6,z+14)
          }
        }
        action.stop()
      }
      rows.push({body:profile.body,item:title,points:pairs.length,maxGapMM:+(max*1000).toFixed(3)})
    }
    mixer.uncacheRoot(avatar.rig); clear()
  }
  r.setSize(${size.width},${size.height},false)
  return {rows,png:canvas.toDataURL('image/png').split(',')[1]}
}

function proportionPicture(reference) {
  clear(); Avatar.light(720)
  const w = 520, h = 730, span = 1.38
  const scene = new T.Scene()
  scene.background = new T.Color(0x706f74)
  const front = new T.OrthographicCamera(-span*w/h/2, span*w/h/2, span/2, -span/2, .1, 20)
  const avatar = add(scene, sourceProfile, 0, 0, 0, 0, 'bind')
  avatar.model.getObjectByName('Avatar contact').visible = false
  avatar.root.updateMatrixWorld(true)
  const { skinMesh, hair, face, shoes, top, bottom } = avatar
  const point = new T.Vector3()
  function vertices(mesh, test) {
    const { position, uv, avatarStyle } = mesh.geometry.attributes
    const points = []
    for (let i = 0; i < position.count; i++) {
      if (test && !test(i, uv, avatarStyle)) continue
      points.push(mesh.localToWorld(mesh.getVertexPosition(i, point)).clone())
    }
    return points
  }
  function bounds(points) { return new T.Box3().setFromPoints(points) }
  const [earU,earV]=reference?.earUV ?? [-1,-1]
  // The head island is the first 512px tile plus two pixels of padding per edge.
  const {width: atlasWidth, height: atlasHeight} = skinMesh.material.map.image
  const headU=516/atlasWidth, headV=1-516/atlasHeight
  const headBounds = bounds(vertices(skinMesh, (i, uv) => {
    const u=uv.getX(i), v=uv.getY(i)
    // Ear geometry is not part of the original frontal face measurement.
    return u<headU && v>headV && (Math.abs(u-earU)>.0001 || Math.abs(v-(1-earV))>.0001)
  }))
  const hairBox = bounds(vertices(hair))
  const feet = bounds(vertices(shoes))
  const iris = vertices(face, (i, _, style) => Math.round(style.getX(i)*16) === 13)
  const split = bounds(iris).getCenter(new T.Vector3()).x
  const eyes = [bounds(iris.filter(v => v.x < split)), bounds(iris.filter(v => v.x > split))]
  const [left,right] = eyes.map(eye => eye.getCenter(new T.Vector3()))
  const [lSize,rSize] = eyes.map(eye => eye.getSize(new T.Vector3()))
  const bone = name => avatar.model.getObjectByName(name).getWorldPosition(new T.Vector3())
  const shin = bone('ShinR'), hips = bone('Hips')
  const shoulder = bone('UpperArmR'), elbow = bone('ForearmR'), hand = bone('HandR')
  const lengths = {
    height: hairBox.max.y-feet.min.y, headHair: hairBox.max.y-headBounds.min.y,
    shoulders: shoulder.distanceTo(bone('UpperArmL')), torso: shoulder.y-hips.y,
    legs: hips.y-feet.min.y, knee: shin.y-feet.min.y,
    arm: shoulder.distanceTo(elbow)+elbow.distanceTo(hand),
    faceWidth: headBounds.max.x-headBounds.min.x, faceHeight: headBounds.max.y-headBounds.min.y,
    eyeGap: right.x-left.x, eyeY: (left.y+right.y)/2-headBounds.min.y,
    eyeWidth: (lSize.x+rSize.x)/2, eyeHeight: (lSize.y+rSize.y)/2,
  }
  const measured = {}
  for (const [key, {mesh, bind, axis}] of Object.entries(reference?.sections ?? {})) {
    const points = vertices(avatar[mesh])
    let error = 0
    const [a,b] = bind.map(coords => {
      const v = new T.Vector3(...coords)
      let nearest, best=Infinity
      for (const p of points) {
        const d = p.distanceToSquared(v)
        if (d < best) { nearest=p; best=d }
      }
      error = Math.max(error, Math.sqrt(best))
      return nearest
    })
    const delta = a.clone().sub(b)
    measured[key] = {length: axis ? Math.abs(delta.dot(new T.Vector3(...axis))) : delta.length(), vertexError: error}
  }
  const canvas = document.createElement('canvas')
  canvas.width = w*2; canvas.height = h
  const ctx = canvas.getContext('2d')
  r.setSize(w, h, false)
  for (const [i, name] of ['Chính diện', 'Nghiêng'].entries()) {
    front.position.set(i ? -4 : 0, .645, i ? 0 : 4); front.lookAt(0,.645,0); front.updateMatrixWorld()
    r.render(scene, front); ctx.drawImage(r.domElement,i*w,0)
    ctx.font = '600 16px system-ui'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff9'
    ctx.fillText(name, i*w+19, 25)
    for (const [z, label] of [[hairBox.max.y,'Đỉnh đầu'],[shoulder.y,'Vai'],[hips.y,'Hông'],[shin.y,'Gối'],[feet.min.y,'Đế giày']]) {
      const row = (.5-new T.Vector3(0,z,0).project(front).y*.5)*h
      ctx.beginPath(); ctx.moveTo(i*w+12,row); ctx.lineTo((i+1)*w-100,row); ctx.stroke()
      ctx.fillText(label,(i+1)*w-95,row+4)
    }
  }
  const triangles = [skinMesh,hair,face,shoes,top,bottom].reduce((count,mesh)=>count+mesh.geometry.index.count/3,0)
  clear(); r.setSize(${size.width},${size.height},false)
  const skull = {width: lengths.faceWidth, depth: headBounds.max.z-headBounds.min.z}
  return {lengths, measured, triangles, skull, png: canvas.toDataURL('image/png').split(',')[1]}
}
function headAngles(landmarks, body) {
  clear()
  const scene = new T.Scene(), avatar = add(scene, body === 'masc' ? maleProfile : sourceProfile, 0, 0, 0, 0, 'bind')
  avatar.root.updateMatrixWorld(true)
  const point = new T.Vector3(), result = []
  const locate = (mesh, coords, iris = false) => {
    const target = new T.Vector3(...coords), {position, avatarStyle} = mesh.geometry.attributes
    let best = Infinity, index = -1
    for (let i=0; i<position.count; i++) {
      if (iris && Math.round(avatarStyle.getX(i)*16)!==13) continue
      const d = mesh.localToWorld(mesh.getVertexPosition(i,point)).distanceToSquared(target)
      if (d<best) { best=d; index=i }
    }
    if (best>1e-6) throw Error('Không tìm thấy mốc định hướng mặt trong GLB')
    return index
  }
  function tracker(face, skin) {
    const eyes = landmarks.eyes.map(eye => ({...eye, indices:eye.iris.map(p=>locate(face,p,true))}))
    const center = landmarks.centerline.map(p=>locate(skin,p))
    const position = (mesh,i) => mesh.localToWorld(mesh.getVertexPosition(i,new T.Vector3()))
    const deg = T.MathUtils.radToDeg
    return () => {
      avatar.root.updateMatrixWorld(true)
      const forward = new T.Vector3()
      const centers = eyes.map(({plane,indices}) => {
        const points = indices.map(i=>position(face,i))
        const [a,b,c] = plane.map(i=>points[i])
        forward.add(b.clone().sub(a).cross(c.clone().sub(a)).normalize())
        return points.reduce((sum,p)=>sum.add(p),new T.Vector3()).divideScalar(points.length)
      })
      const eyeLine = centers[0].sub(centers[1]), vertical = position(skin,center[1]).sub(position(skin,center[0]))
      return {
        roll: deg(Math.atan2(eyeLine.y,eyeLine.x)),
        yaw: deg(Math.atan2(forward.x,forward.z)),
        pitch: deg(Math.atan2(forward.y,Math.hypot(forward.x,forward.z))),
        centerline: deg(Math.atan2(vertical.x,vertical.y)),
      }
    }
  }
  const near = tracker(avatar.face, avatar.skinMesh)
  const far = tracker(avatar.distant, avatar.distant)
  result.push({clip:'rest', midpoint:near()}, {clip:'rest LOD xa', midpoint:far()})
  const mixer = new T.AnimationMixer(avatar.rig)
  for (const clip of avatar.template.clips.values()) {
    const action = mixer.clipAction(clip).play()
    const range = {roll:0,yaw:0,pitch:0}
    let midpoint
    for (let i=0; i<16; i++) {
      mixer.setTime(clip.duration * i/16)
      const angles = near()
      if (i===8) midpoint=angles
      for (const axis of Object.keys(range)) range[axis]=Math.max(range[axis], Math.abs(angles[axis]))
    }
    result.push({clip:clip.name,midpoint,range})
    action.stop()
  }
  mixer.uncacheRoot(avatar.rig)
  clear()
  return result
}

function eyePicture() {
  clear()
  Avatar.light(1320)
  const scene = new T.Scene()
  scene.background = new T.Color(0x555566)
  scene.add(new T.HemisphereLight(0xdfebff, 0x352d35, .68))
  const avatar = new Avatar({ ...portraitProfile(true), eyes: 'amber' })
  avatarList.push(avatar); scene.add(avatar.root)
  const { width: w, height: h } = r.domElement
  const camera = new T.PerspectiveCamera(45, w/h, .1, 90)
  const frame = document.createElement('canvas')
  frame.width=w; frame.height=h
  const inFrame = frame.getContext('2d', { willReadFrequently: true })
  const board = document.createElement('canvas')
  board.width=1050; board.height=330
  const out = board.getContext('2d')
  out.fillStyle='#f8eee4';out.fillRect(0,0,1050,330)
  out.fillStyle='#443141'; out.font='700 18px system-ui'
  out.fillText('CAMPUS TOGETHER · KIỂM TRA ĐIỂM SÁNG MẮT TRONG ÁNH SÁNG YẾU',20,32)
  out.imageSmoothingEnabled=false
  const samples=[]
  for (const [i,distance] of [3,36,43,55].entries()) {
    // Optical zoom keeps the glint resolvable without changing the camera
    // distance used to select LOD; a tiny spec of white is subpixel at 55 m.
    camera.zoom=Math.max(1,distance/3); camera.updateProjectionMatrix()
    camera.position.set(0,Avatar.eyeHeight,distance);camera.lookAt(0,Avatar.eyeHeight,0);camera.updateMatrixWorld()
    r.render(scene,camera);inFrame.drawImage(r.domElement,0,0)
    const px = (x,y,z) => {
      const p = new T.Vector3(x,y,z).project(camera)
      return [(p.x*.5+.5)*w,(.5-p.y*.5)*h]
    }
    const [left,top] = px(-.29,1.27,.16), [right,bottom] = px(.29,.76,.16)
    const face = distance < 40 ? avatar.face : avatar.distant
    const {position, avatarStyle} = face.geometry.attributes
    const glints=[-1,1].map(side => {
      const point = new T.Vector3()
      let peak=0
      for (let j=0; j<position.count; j++) {
        if (side*position.getX(j) <= .04 || Math.round(avatarStyle.getX(j)*16)!==6 || Math.abs(avatarStyle.getY(j)-.75)>.04) continue
        face.localToWorld(point.fromBufferAttribute(position,j))
        const [x,y] = px(point.x,point.y,point.z)
        const pixels = inFrame.getImageData(Math.floor(x)-1,Math.floor(y)-1,4,4).data
        for(let i=0;i<pixels.length;i+=4) peak=Math.max(peak,Math.min(pixels[i],pixels[i+1],pixels[i+2]))
      }
      return peak
    })
    samples.push({distance,glints})
    const x = 20+258*i
    out.drawImage(frame,Math.floor(left),Math.floor(top),Math.ceil(right-left),Math.ceil(bottom-top),x,52,238,218)
    out.fillText(distance + ' m · LOD ' + (distance < 40 ? 'gần' : 'xa'),x,300)
    if (i) {
      out.font='500 12px system-ui'
      out.fillText('Ống kính zoom, giữ nguyên cự ly LOD',x,319)
      out.font='700 18px system-ui'
    }
  }
  clear()
  return {samples,png:board.toDataURL('image/png').split(',')[1]}
}
async function motionSheet() {
  clear(); photographedRoom?.dispose(); photographedRoom = undefined
  const def = registeredRooms.get(roomShots.classroom), room = await def.build(), scene = new T.Scene()
  scene.background = new T.Color(0x93aaa8); scene.add(room.root)
  const seat = def.seats.find(s => s.id === 'giang-vien'), [x, y, z] = seat.at
  const avatar = add(scene, profiles[0], x+2.6, 0, z, -Math.PI/2)
  const canvas = document.createElement('canvas'); canvas.width = 1920; canvas.height = 580
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f7ebd6'; ctx.fillRect(0, 0, 1920, 580)
  ctx.fillStyle = '#263d35'; ctx.font = '700 27px system-ui'
  ctx.fillText('CAMPUS TOGETHER  ·  Đi → Chạy → Dừng → Ngồi', 16, 37)
  const w = 380, h = 216, ticks = [7, 16, 25, 31, 37, 43, 49, 55, 61, 72]
  r.setSize(w, h, false)
  let thumbnail = 0
  for (let step = 0; step <= ticks.at(-1); step++) {
    const t = step / 60
    const motion = step < 24 ? 'walk' : step < 45 ? 'run' : step < 55 ? 'idle' : 'sit'
    const dx = step < 24 ? 2.6 - t * 2.4 : step < 45 ? 1.64 - (t-.4)*4.1 : .20
    avatar.root.position.set(x + (motion === 'sit' ? 0 : dx), motion === 'sit' ? y : 0, z)
    avatar.animate(3+t, 1/60, motion, 0, step < 45 ? -Math.PI/2 : seat.yaw, seat.pose, seat.reach)
    if (step !== ticks[thumbnail]) continue
    const vx = avatar.root.position.x
    camera.position.set(vx+1.30, 1.07, z+1.96); camera.lookAt(vx, .68, z)
    r.render(scene, camera)
    const col = thumbnail % 5, row = Math.floor(thumbnail / 5), u = 5 + col * 383, v = 54 + row * 262
    ctx.drawImage(r.domElement, u, v, w, h)
    ctx.fillStyle = '#263d35'; ctx.font = '600 15px system-ui'
    ctx.fillText(String(thumbnail+1).padStart(2,'0') + ' · ' + t.toFixed(2) + ' s · ' + ({walk:'Đi',run:'Chạy',idle:'Dừng',sit:'Ngồi'})[motion], u+7, v+h+22)
    thumbnail++
  }
  room.dispose(); clear(); r.setSize(1920, 1080, false)
  return canvas.toDataURL('image/png').split(',')[1]
}
const gl = r.getContext(), probe = gl.getExtension('WEBGL_debug_renderer_info')
globalThis.avatarDemo = { sample, photograph, motionSheet, proportionPicture, eyePicture, headAngles, finishedWardrobes, sleeveMotionPicture, gpu: probe ? gl.getParameter(probe.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) }
`
const html = '<!doctype html><meta charset="utf-8"><title>Campus Together · Avatar</title><link rel="icon" href="data:,"><script type="module" src="/__avatars.js"></script>'
let game, exited, vite, browser
const errors = []
try {
  let proxy
  if (photos) {
    game = spawn(process.execPath, ['--experimental-strip-types', 'server/index.mjs'], { env: { ...process.env, PORT: '0', HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'inherit'] })
    exited = new Promise(resolve => game.once('close', resolve))
    const port = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('WebSocket server did not start')), 5000)
      game.once('error', error => { clearTimeout(timer); reject(error) })
      game.stdout.on('data', bytes => {
        const match = bytes.toString().match(/:(\d+)\/play/)
        if (match) { clearTimeout(timer); resolve(Number(match[1])) }
      })
    })
    proxy = { '/play': { target: `ws://127.0.0.1:${port}`, ws: true } }
  }
  vite = await createServer({ cacheDir: 'node_modules/.vite/avatar-capture', server: { host: '127.0.0.1', port: Number(process.env.E2E_VITE_PORT ?? 5268), strictPort: true, watch: null, hmr: false, proxy }, plugins: [{
    name: 'avatar-bench',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (benchmarkAsset && req.url === '/models/avatar-campus.glb') {
          res.setHeader('Content-Type', 'model/gltf-binary'); res.end(benchmarkAsset)
        } else if (req.url === '/__avatars') {
          res.setHeader('Content-Type', 'text/html'); res.end(html)
        } else next()
      })
    },
    resolveId(id) { if (id === '/__avatars.js') return '\0campus-avatar-capture' },
    load(id) { if (id === '\0campus-avatar-capture') return source },
  }] })
  await vite.listen(); browser = await launchChrome()
  const url = vite.resolvedUrls.local[0]
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  page.on('pageerror', error => errors.push(String(error)))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  await page.goto(url + '__avatars')
  try {
    await page.waitForFunction(() => globalThis.avatarDemo != null, undefined, { timeout: 12_000 })
  } catch (error) {
    if (errors.length) throw new Error(errors.join('\n'), { cause: error })
    throw error
  }
  if (!args.has('--screenshots-only')) {
    const results = await page.evaluate(async () => {
      const demo = globalThis.avatarDemo
      return { gpu: demo.gpu, samples: [await demo.sample(1, false), await demo.sample(1, true),
        await demo.sample(20, false), await demo.sample(20, true), await demo.sample(20, false, true)] }
    })
    console.log(`${size.width}×${size.height} · ${results.gpu}`)
    console.table(results.samples)
    const [near,far,crowdNear,crowdFar] = results.samples
    assert(near.calls <= 10 && far.calls <= 2 && crowdNear.calls <= 200 && crowdFar.calls <= 40)
    assert(far.triangles < near.triangles, 'LOD xa phải giảm tam giác của avatar')
  }
  if (photos) {
    await mkdir(dir, { recursive: true })
    for (const mode of selected ?? ['lineup', 'source-front', 'source-three', 'source-side', 'closeup', 'closeup-male', 'closeup-dusk', 'closeup-night', 'closeup-cocoa-outdoor', 'closeup-fair-indoor', 'closeup-cocoa-indoor', 'after', 'dorm', 'dorm-upper', 'dorm-male', 'classroom', 'classroom-male', 'lab', 'laptop', 'laptop-male', 'auditorium']) {
      if (mode === 'proportions') continue
      const wrists = await page.evaluate(mode => globalThis.avatarDemo.photograph(mode), mode)
      if (wrists) {
        console.log(`${mode} · sai số cổ tay đến vị trí thao tác (m): ${wrists.join(' / ')}`)
        assert(wrists.every(error => error < .03), `Cổ tay vượt 3 cm khỏi vị trí thao tác trong ảnh ${mode}`)
      }
      await page.screenshot({ path: resolve(dir, `avatar-${mode}.png`) })
    }
  }
  if (args.has('--sleeves')) {
    const {rows,png} = await page.evaluate(() => globalThis.avatarDemo.sleeveMotionPicture())
    await mkdir(dir,{recursive:true})
    await writeFile(resolve(dir,'avatar-sleeve-motion.png'),Buffer.from(png,'base64'))
    console.table(rows)
    assert(rows.every(row=>row.maxGapMM<.6),'Bo tay và da tách khỏi nhau khi chuyển động')
  }
  if (photos && !selected) console.table(await page.evaluate(() => globalThis.avatarDemo.finishedWardrobes()))
  if (photos && (!selected || selected.includes('proportions'))) {
    const shape = await page.evaluate(ref => globalThis.avatarDemo.proportionPicture(ref), reference)
    await writeFile(resolve(dir, 'avatar-proportions.png'), Buffer.from(shape.png, 'base64'))
    console.log('Tam giác bộ trang phục gốc trong game:', shape.triangles)
    if (reference) {
      const metrics = Object.entries(reference.lengths).map(([part, length])=>[part, length, shape.lengths[part]])
      for (const [part, expected] of Object.entries(reference.sections)) {
        assert(shape.measured[part].vertexError < .001, `Không tìm thấy điểm mốc ${part} trong lưới đã dựng`)
        metrics.push([part, expected.source, shape.measured[part].length])
      }
      const comparison = metrics.map(([part, source, game]) => {
        const scaled = source * reference.uniformScale
        return {part, source, scaled, game, delta: +(100*(game/scaled-1)).toFixed(3)}
      })
      console.table(comparison)
      assert(comparison.every(row => Math.abs(row.delta) <= 2), 'Có số đo lệch quá 2% so với mẫu FBX')
      const {width,sourceDepth,closedDepth}=reference.skull
      const stages=[['FBX',width,sourceDepth],['Blender',width,closedDepth],['Game',shape.skull.width,shape.skull.depth]]
      console.table(stages.map(([stage,width,depth])=>({stage,width,depth,ratio:depth/width})))
      assert(Math.abs(shape.skull.depth-closedDepth)<.001,'Chiều sâu sọ xuất GLB khác lưới Blender')
      assert(shape.skull.depth/shape.skull.width>=.85 && shape.skull.depth/shape.skull.width<=1,
        'Sọ phải tròn đủ sau khi xuất GLB')
      if (reference.landmarks) for (const body of ['femme']) {
        const head = await page.evaluate(({ ref, body }) => globalThis.avatarDemo.headAngles(ref, body), { ref: reference.landmarks, body })
        console.log('Góc đầu:', body)
        const round = n => +n.toFixed(3)
        console.table(head.map(({clip,midpoint,range})=>({
          clip, roll:round(midpoint.roll), yaw:round(midpoint.yaw), pitch:round(midpoint.pitch),
          centerline:round(midpoint.centerline), maxRoll:range && round(range.roll),
        })))
        assert.equal(head.length,18,'Thiếu góc đo rest, LOD hoặc clip')
        for (const {clip,midpoint:p,range} of head) {
          if (clip.startsWith('rest')) assert(Math.abs(p.roll)<=1 && Math.abs(p.yaw)<=1 && Math.abs(p.pitch)<=1 &&
            Math.abs(p.centerline)<=1, 'Mặt ở tư thế gốc chưa thẳng')
          if (range) assert(range.roll<=1, 'Đầu nghiêng ngang trong chu kỳ: '+clip)
          if (clip==='idle' || clip==='walk' || clip==='run') assert(range.yaw<=1 && range.pitch<=2,
            'Đầu không thẳng trong chu kỳ đứng/di chuyển: '+clip)
        }
      }
    } else {
      const {headHair, height} = shape.lengths
      assert(headHair/height >= .38 && headHair/height <= .42)
    }
  }
  if (photos && !selected) {
    const gaze = await page.evaluate(() => globalThis.avatarDemo.eyePicture())
    await writeFile(resolve(dir, 'avatar-eye-lod.png'), Buffer.from(gaze.png, 'base64'))
    console.log('Điểm sáng mắt trong ánh sáng yếu (pixel RGB):', gaze.samples)
    assert(gaze.samples.every(sample => sample.glints.every(peak => peak >= 155)), 'Thiếu điểm sáng trên mắt ở một cự ly kiểm tra')
    const strip = await page.evaluate(() => globalThis.avatarDemo.motionSheet())
    await writeFile(resolve(dir, 'avatar-motion.png'), Buffer.from(strip, 'base64'))
    await page.addInitScript(profile => localStorage.setItem('campus-together:profile', JSON.stringify(profile)), profiles[1])
    await page.goto(new URL('?time=12:00', url).href)
    await page.getByText('Trực tuyến', { exact: true }).waitFor()
    await page.locator('.profile-button').click()
    assert(await page.getByRole('radio', { name: 'Nam', exact: true }).isChecked())
    await page.locator('.wardrobe-preview-stage canvas').waitFor()
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    await page.screenshot({ path: resolve(dir, 'avatar-customize.png') })
  }
  assert.deepEqual(errors, [])
} finally {
  try { await browser?.close() } finally {
    try { await vite?.close() } finally { if (game) { game.kill('SIGTERM'); await exited } }
  }
}
