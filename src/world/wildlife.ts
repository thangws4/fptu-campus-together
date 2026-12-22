import * as T from 'three'
import { ModelScope } from '../assets/models'
import { swanWaterY as waterY, walkHeight, type Point } from './campus-layout'
import { KoiSchool, koiStep } from './koi'
import { isPaved } from './paths'
import {
  feedDuration, feedFlight, gooseFlockSizes, gooseStride, inSwanWater, koiCount, mayBeNearSwanLake, shoreTarget, swanCount,
  wildlifeActivity as A, wildlifeHash, type BirdPose, type ShoreTarget, type WildlifeFeed, type WildlifeSnapshot,
} from './wildlife-layout'

const gooseCount = gooseFlockSizes.reduce((n, size) => n + size, 0)
const interpolate = T.MathUtils.lerp
const effectLimit = 4, rippleLimit = 32
type AnimalBatch = { mesh: T.InstancedMesh<T.BufferGeometry, T.Material>; motion: T.InstancedBufferAttribute }

function batch(geometry: T.BufferGeometry, material: T.Material, count: number, name: string) {
  const mesh = new T.InstancedMesh(geometry, material, count)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  // Batches are compacted against the camera each frame; their instance bounds are not static.
  mesh.frustumCulled = false; mesh.count = 0; mesh.name = name
  return mesh
}

function animatedModel(source: T.Group, count: number, name: string, clock: { value: number }, kind: 'goose' | 'swan' | 'koi', detail = true): AnimalBatch {
  source.updateMatrixWorld(true)
  const model = source.getObjectByProperty('isMesh', true) as T.Mesh
  const geometry = model.geometry.clone()
  // Meshopt stores normalized shorts: coordinates above 1 m would wrap if transformed in place.
  const sourcePosition = geometry.getAttribute('position')
  const decoded = new T.Float32BufferAttribute(sourcePosition.count * 3, 3)
  for (let i = 0; i < sourcePosition.count; i++) decoded.setXYZ(i, sourcePosition.getX(i), sourcePosition.getY(i), sourcePosition.getZ(i))
  geometry.setAttribute('position', decoded).applyMatrix4(model.matrixWorld)
  const motion = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('animalMotion', motion)
  const koi = kind === 'koi'
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  if (detail) {
    material.customProgramCacheKey = () => `wildlife-${kind}`
    material.onBeforeCompile = shader => {
      shader.uniforms.animalTime = clock
      shader.vertexShader = `uniform float animalTime; attribute vec4 animalMotion; varying vec4 vAnimal;
        varying vec3 vAnimalPosition;
        vec2 bend(vec2 p, float a) { float c = cos(a), s = sin(a); return mat2(c,s,-s,c) * p; }
        ${shader.vertexShader}`.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vAnimal = animalMotion;
        vAnimalPosition = position;
        float time = animalTime;
        float phase = animalMotion.x * 6.28318531;
        ${kind === 'goose' ? `
          float walking = 1.0 - max(animalMotion.y, animalMotion.w);
          float stride = sin(phase);
          float toe = (1.0 - smoothstep(.07,.28,position.y)) * walking;
          float stepPhase = fract(animalMotion.x + (position.x > 0.0 ? .5 : 0.0));
          float swing = max(0.0, stepPhase * 2.0 - 1.0);
          // During stance the foot travels backward by exactly the bird's forward travel.
          float stepZ = stepPhase < .5 ? .25 - stepPhase : .5 * swing - .25;
          transformed.z += toe * stepZ * ${gooseStride} / length(instanceMatrix[2].xyz);
          transformed.y += toe * sin(swing*3.14159265) * .108 + walking*(1.0-toe)*abs(stride)*.019;
          transformed.xy = bend(transformed.xy - vec2(0.0,.38), stride*.053*walking) + vec2(0.0,.38);
          float head = smoothstep(.56,.88,position.y);
          float peck = animalMotion.y * (.58+.55*pow(.5+.5*sin(time*5.0+phase),3.0));
          transformed.yz = bend(transformed.yz-vec2(.55,.25), head*peck) + vec2(.55,.25);
          float tuck = max(0.0,position.y-.48) * animalMotion.w;
          transformed.y -= tuck * .67;
          transformed.z -= tuck * .84;
          transformed.x += tuck * .34 * sign(sin(phase));
          float wing = smoothstep(.19,.34,abs(position.x)) * smoothstep(.30,.47,position.y) * (1.0-smoothstep(.56,.72,position.y));
          transformed.xy = bend(transformed.xy - vec2(sign(position.x)*.12,.47),
            sign(position.x) * wing * animalMotion.z * (.63+.62*sin(time*17.0+phase))) + vec2(sign(position.x)*.12,.47);
          transformed.y -= head * animalMotion.z * .035 * sin(time * 13.0);
          transformed.y *= 1.0 - animalMotion.w * .34;
        ` : kind === 'swan' ? `
          float neck = smoothstep(.35,1.10,position.y);
          transformed.yz = bend(transformed.yz-vec2(.41,.39), neck*.24*animalMotion.z) + vec2(.41,.39);
          transformed.y -= neck * .53 * animalMotion.y;
          transformed.z -= neck * .72 * animalMotion.y;
          transformed.x += neck * .23 * animalMotion.y * sin(time * 3.0 + phase);
          transformed.y += .019 * sin(time*2.5+phase);
        ` : `
          float tail = smoothstep(-.38,.62,-position.z);
          transformed.x += tail*tail * sin(time*(7.2+5.0*animalMotion.y)+phase-position.z*6.0) * .136;
        `}
      `)
      if (koi) shader.fragmentShader = `varying vec4 vAnimal; varying vec3 vAnimalPosition;\n${shader.fragmentShader}`
        .replace('#include <color_fragment>', `
        #include <color_fragment>
        vec3 p = vAnimalPosition;
        float seed = vAnimal.x;
        float spots = sin(11.0*p.z+seed*31.0+5.0*p.x) + .51*sin(25.0*p.x-7.0*p.z+seed*17.0);
        float dark = sin(21.0*p.z+seed*46.0+10.0*p.x);
        vec3 cream = vec3(.91,.81,.64);
        vec3 red = mix(vec3(.96,.32,.028),vec3(.86,.106,.021),step(.45,seed));
        float pattern = seed < .21 ? .96 : smoothstep(-.20,.18,spots);
        vec3 skin = mix(cream,red,pattern*smoothstep(-.16,.01,p.y));
        if (seed > .68) skin = mix(skin,vec3(.075,.08,.069),smoothstep(.60,.78,dark)*smoothstep(-.08,.082,p.y));
        diffuseColor.rgb *= mix(skin, vec3(.45,.55,.43), .22 - vAnimal.y*.10);
      `)
    }
  }
  return { mesh: batch(geometry, material, count, name), motion }
}

type Viewer = { at: Point }

export class WildlifeScene {
  private readonly group = new T.Group()
  private readonly clock = { value: 0 }
  private readonly snapshots: WildlifeSnapshot[] = []
  private readonly food: WildlifeFeed[] = []
  private readonly school = new KoiSchool()
  private readonly dummy = new T.Object3D()
  private readonly color = new T.Color()
  private readonly visitors: ShoreTarget[] = []
  private readonly contact = batch(new T.CircleGeometry(1, 12).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0x31381a, opacity: .22, transparent: true, depthWrite: false }), gooseCount, 'Goose contact shadows')
  private readonly wake = batch(new T.RingGeometry(.89, 1, 18, 1, Math.PI * .05, Math.PI * 1.90).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xcbe4d5, transparent: true, opacity: .31, depthWrite: false }), rippleLimit, 'Wildlife wakes and ripples')
  private readonly pellets = batch(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial({ color: 0x9e6233 }), effectLimit * 14, 'Koi food pellets')
  private readonly drops = batch(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: 0xbce4e1 }), effectLimit * 18, 'Koi splashes')
  private readonly animated: AnimalBatch[] = []
  private readonly effects = [this.contact, this.wake, this.pellets, this.drops]
  private audienceAt = -Infinity
  private accumulator = 0

  constructor(scene: T.Scene, models: ModelScope) {
    this.group.name = 'Campus wildlife'
    this.wake.renderOrder = 4
    this.group.add(...this.effects); scene.add(this.group)
    models.use(['goose', 'goose-far', 'swan', 'swan-far', 'koi'], sources => {
      this.animated.push(
        animatedModel(sources[0], gooseCount, 'Geese near', this.clock, 'goose'),
        animatedModel(sources[1], gooseCount, 'Geese far', this.clock, 'goose', false),
        animatedModel(sources[2], swanCount, 'Swans near', this.clock, 'swan'),
        animatedModel(sources[3], swanCount, 'Swans far', this.clock, 'swan', false),
        animatedModel(sources[4], koiCount, 'Koi', this.clock, 'koi'),
      )
      for (const { mesh } of this.animated) this.group.add(mesh)
      return () => {
        for (const { mesh } of this.animated) {
          mesh.removeFromParent(); mesh.dispose(); mesh.geometry.dispose(); mesh.material.dispose()
        }
        this.animated.length = 0
      }
    })
  }

  snapshot(message: WildlifeSnapshot) {
    const { snapshots } = this
    if (snapshots.length === 8) snapshots.shift()
    snapshots.push(message)
  }

  feed(event: WildlifeFeed) {
    if (this.food.some(food => food.id === event.id && food.at === event.at)) return
    this.food.push(event)
  }

  reset() { this.snapshots.length = this.food.length = 0; this.audienceAt = -Infinity }

  update(at: number, dt: number, camera: T.Vector3, overhead: boolean, player: { x: number; z: number }, remotes: ReadonlyMap<string, Viewer>) {
    this.group.visible = !overhead
    if (overhead || !this.animated.length) return
    this.clock.value = at % 10800000 * .001
    const { food, snapshots } = this
    for (let i = food.length - 1; i >= 0; i--) if (at - food[i].at > feedDuration) food.splice(i, 1)
    const playback = at - 205
    while (snapshots.length > 2 && snapshots[1].at <= playback) snapshots.shift()
    const [older, newer = older] = snapshots
    const [goose, gooseFar, swan, swanFar, koi] = this.animated
    for (const { mesh } of this.animated) mesh.count = 0
    this.contact.count = this.wake.count = this.pellets.count = this.drops.count = 0
    if (older) {
      const blend = older === newer ? 0 : T.MathUtils.clamp((playback - older.at) / (newer.at - older.at), 0, 1)
      this.showBirds(older.geese, newer.geese, blend, camera, goose, gooseFar, false)
      this.showBirds(older.swans, newer.swans, blend, camera, swan, swanFar, true)
    }
    if (camera.y < 34 && mayBeNearSwanLake(camera.x, camera.z, 12)) {
      if (at >= this.audienceAt + 180) {
        this.audienceAt = at; this.visitors.length = 0
        const own = shoreTarget(player.x, player.z)
        if (own) this.visitors.push(own)
        for (const { at: [x, z] } of remotes.values()) { const visitor = shoreTarget(x, z); if (visitor) this.visitors.push(visitor) }
      }
      this.accumulator += Math.min(.15, dt)
      while (this.accumulator >= koiStep) {
        this.accumulator -= koiStep
        this.school.step(at - this.accumulator * 1000, this.visitors, food)
      }
      this.showKoi(koi, camera, this.accumulator / koiStep)
      this.showFood(at, camera)
    }
    for (const { mesh, motion } of this.animated) if (mesh.count) { mesh.instanceMatrix.needsUpdate = true; motion.needsUpdate = true }
    for (const mesh of this.effects) if (mesh.count) mesh.instanceMatrix.needsUpdate = true
  }

  private place(mesh: T.InstancedMesh, x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, pitch = 0, roll = 0) {
    const { dummy } = this
    dummy.position.set(x, y, z); dummy.rotation.set(pitch, yaw, roll, 'YXZ'); dummy.scale.set(sx, sy, sz); dummy.updateMatrix()
    const i = mesh.count++
    mesh.setMatrixAt(i, dummy.matrix)
    return i
  }

  private showBirds(a: BirdPose[], b: BirdPose[], f: number, camera: T.Vector3, close: AnimalBatch, distant: AnimalBatch, floating: boolean) {
    for (let i = 0; i < a.length; i++) {
      const [ax, az, ayaw, action, aGait] = a[i], [bx, bz, byaw, next, bGait] = b[i]
      const x = interpolate(ax, bx, f), z = interpolate(az, bz, f), d = (x - camera.x) ** 2 + (z - camera.z) ** 2
      if (d >= 100 ** 2) continue
      const yaw = interpolate(ayaw, byaw, f), y = floating ? waterY + .025 : walkHeight(x, z)
      const change = f * f * (3 - 2 * f)
      const pose = (state: number) => (action === state ? 1 - change : 0) + (next === state ? change : 0)
      const near = d < 37 ** 2, { mesh, motion } = near ? close : distant
      const pavedRise = near && !floating && isPaved(x, z) ? .037 : 0
      const seed = wildlifeHash(i + 131), variation = floating ? .985 + seed * .03 : .95 + seed * .10
      const size = (floating ? .93 : .62) * variation, height = (floating ? .43 : .62) * variation
      const rest = floating ? 0 : pose(A.sleep)
      const run = near && !floating ? Math.sin(yaw) : 0, across = near && !floating ? Math.cos(yaw) : 0
      const pitch = near && !floating ? Math.atan2(y - walkHeight(x + run * .26, z + across * .26), .26) : 0
      const roll = near && !floating ? Math.atan2(walkHeight(x + across * .22, z - run * .22) - y, .22) : 0
      const slot = this.place(mesh, x, y + pavedRise, z, yaw, size, near ? height : height * (1 - rest * .34), size, pitch, roll)
      if (!floating && i % 4 === 2) this.color.setHex(0xc2b3a4)
      else this.color.setHex(0xffffff)
      if (!floating) mesh.setColorAt(slot, this.color)
      if (near) {
        const phase = floating ? seed : interpolate(aGait, bGait + Number(bGait < aGait), f)
        motion.setXYZW(slot, phase, pose(floating ? A.preen : A.graze), pose(floating ? A.heart : A.flap), rest)
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      if (!near) continue
      if (floating) {
        if (pose(A.heart) > .5 || pose(A.preen) > .6) continue
        for (let k = 0; k < 2; k++) {
          const fade = (this.clock.value * .69 + k * .5 + i * .23) % 1
          const back = .19 + fade * 1.62
          const u = x - Math.sin(yaw) * back, v = z - Math.cos(yaw) * back, width = .41 + fade * .86
          if (inSwanWater(u, v, width)) this.place(this.wake, u, waterY + .024, v, yaw, width, 1, .25 + fade * .50)
        }
      } else {
        const u = x - run * .04, v = z - across * .04
        this.place(this.contact, u, walkHeight(u, v) + pavedRise + .013, v, yaw, .34 * size, 1, .51 * size, pitch, roll)
      }
    }
  }

  private showKoi(model: AnimalBatch, camera: T.Vector3, f: number) {
    for (const fish of this.school.fish) {
      const { seed, near, nip } = fish
      const x = interpolate(fish.prevX, fish.x, f), z = interpolate(fish.prevZ, fish.z, f)
      const distance = (x - camera.x) ** 2 + (z - camera.z) ** 2
      if (distance > 42 ** 2) continue
      const yaw = interpolate(fish.prevYaw, fish.yaw, f), size = .60 + .37 * seed
      const y = waterY - .13 - seed * .079 + nip * .17
      const slot = this.place(model.mesh, x, y, z, yaw, size, size, size, -.33 * nip)
      model.motion.setXYZW(slot, seed, near, 0, 0)
      if (nip > .36 && distance < 26 ** 2) {
        const u = x + .32 * Math.sin(yaw), v = z + .32 * Math.cos(yaw), r = .13 + (1 - nip) * .34
        if (this.wake.count < rippleLimit) this.place(this.wake, u, waterY + .035, v, 0, r, 1, r * .8)
        if (fish.eating && nip > .68 && this.drops.count < 30) {
          const s = .022 + seed * .018
          this.place(this.drops, u + .13 * Math.cos(yaw), waterY + .19 + nip * .15, v - .13 * Math.sin(yaw), yaw, s, s * 1.7, s)
        }
      }
    }
  }

  private showFood(now: number, camera: T.Vector3) {
    const { food } = this
    let visible = 0
    for (let i = food.length - 1; i >= 0 && visible < effectLimit; i--) {
      const event = food[i], [x, z] = event.to, age = now - event.at
      if (age < 0 || (camera.x - x) ** 2 + (camera.z - z) ** 2 > 50 ** 2) continue
      visible++
      const [startX, startZ] = event.from
      const seed = 123 * (event.at % 10037)
      for (let j = 0; j < 14; j++) {
        const a = wildlifeHash(seed + j * 3) * 6.2831853, r = wildlifeHash(seed + j * 3 + 1) ** .5 * 1.24
        const u = x + Math.cos(a) * r, v = z + Math.sin(a) * r
        if (!inSwanWater(u, v, .16)) continue
        const landAt = feedFlight + j * 11, f = Math.min(1, age / landAt)
        if (age < 1330 + wildlifeHash(seed + j * 3 + 2) * 3600) {
          const height = interpolate(waterY + .045, event.y + 1.21, 1 - f) + 3.65 * f * (1 - f)
          this.place(this.pellets, interpolate(startX, u, f), height, interpolate(startZ, v, f), a + f * 8, .042, .038, .043)
        }
      }
      const surge = age - feedFlight
      for (let burst = 0; burst < 3; burst++) {
        const life = (surge - burst * 530) / 760
        if (life <= 0 || life >= 1) continue
        if (this.wake.count < rippleLimit) {
          const r = .12 + life * 1.25
          this.place(this.wake, x, waterY + .043, z, burst * 1.35, r, 1, r)
        }
        for (let j = 0; j < 6 && this.drops.count < effectLimit * 18; j++) {
          const a = (j / 6 + burst * .29) * 6.2831853, r = life * (.60 + .18 * (j % 3)), s = .050 * (1 - .66 * life)
          this.place(this.drops, x + Math.cos(a) * r, waterY + (1.6 + .26 * (j % 3)) * life * (1 - life),
            z + Math.sin(a) * r, a, s, s * 1.6, s, life * 2)
        }
      }
    }
  }
}
