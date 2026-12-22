import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { Emote, Motion, Profile } from './network'
import { avatarEyeHeight, avatarHeight } from './interiors/physics'
import type { Seat } from './interiors/types'
import { appearanceOf, avatarModels, eyes, skin, type Appearance } from './avatar/profile'
import { LegMotion, type Ground } from './avatar/legs'
import type { TrunkClearance } from './avatar/trunk-clearance'
import { PropClearance } from './avatar/prop-clearance'
import { HandReach } from './avatar/reach'
type Body = Appearance['body']
const studioLight = { value: new T.Color(1, 1, 1) }
const worldLight = { value: new T.Color(1, 1, 1) }
const empty = new T.BufferGeometry()
const contact = new T.PlaneGeometry(.72, .62).rotateX(-Math.PI / 2)
const shadeSize = 32, shadeData = new Uint8Array(shadeSize * shadeSize * 4)
for (let y = 0; y < shadeSize; y++) for (let x = 0; x < shadeSize; x++) {
  const i = (y * shadeSize + x) * 4, r = Math.hypot(2 * (x + .5) / shadeSize - 1, 2 * (y + .5) / shadeSize - 1)
  shadeData[i] = shadeData[i + 1] = shadeData[i + 2] = 255
  shadeData[i + 3] = Math.round(255 * Math.max(0, 1 - r * r) ** 2)
}
const shadowMap = new T.DataTexture(shadeData, shadeSize, shadeSize)
shadowMap.magFilter = shadowMap.minFilter = T.LinearFilter; shadowMap.needsUpdate = true
const shadowMaterial = new T.MeshBasicMaterial({ map: shadowMap, color: 0x3b3b49, transparent: true, opacity: .35, depthWrite: false })
const censor = `uniform float avatarFade;\n`
const dither = `if (avatarFade < .999 && fract(dot(floor(gl_FragCoord.xy), vec2(.75487766, .56984029))) >= avatarFade) discard;`
const tuckedHats: Partial<Record<Appearance['hat'], true>> = { beanie: true, bucket: true, beret: true, cap: true }

const seatedClips = { chair: 'sitChair', desk: 'sitDesk', laptop: 'sitLaptop', sofa: 'sitSofa', auditorium: 'sitAuditorium' } as const
type Track = { action: T.AnimationAction; from: number; weight: number }
const blendDuration = .19
const runtimeAngles = { nod: 1.5 * Math.PI / 180, turn: 3 * Math.PI / 180 } as const

type BoneKit = { rig: T.Group; parts: ReadonlyMap<string, T.SkinnedMesh>; clips: ReadonlyMap<string, T.AnimationClip>; atlas: T.Texture; body: Body }
const sourceColors = [0xead7cf, 0xd8b476, 0x85a264, 0x8b8b8b, 0x343942, 0x26252d].map(hex => new T.Color(hex))
const paintedHair = new T.Color(0x684638)
const loaded = new Map<Body, BoneKit>()
const loading = new Set<Body>()
let fallbackBody: T.CapsuleGeometry | undefined, fallbackHead: T.SphereGeometry | undefined

function expandQuantizedMesh(mesh: T.SkinnedMesh, cache: Map<T.BufferGeometry, Map<string, T.BufferGeometry>>) {
  // Meshopt quantizes each part into a different box; glTF folds that box into its inverse binds.
  // Recover bind-space metres once so all active layers can use the same skeleton and bone texture.
  const { geometry, skeleton } = mesh
  const decode = skeleton.bones[0].matrixWorld.clone().multiply(skeleton.boneInverses[0])
  let variants = cache.get(geometry)
  if (!variants) { variants = new Map(); cache.set(geometry, variants) }
  const key = decode.elements.join(','), existing = variants.get(key)
  if (existing) { mesh.geometry = existing; return }
  const vector = new T.Vector3(), linear = new T.Matrix3().setFromMatrix4(decode)
  const expand = (source: T.BufferAttribute | T.InterleavedBufferAttribute, relative: boolean) => {
    const data = new Float32Array(source.count * 3)
    for (let i = 0; i < source.count; i++) {
      vector.set(source.getX(i), source.getY(i), source.getZ(i))
      if (relative) vector.applyMatrix3(linear)
      else vector.applyMatrix4(decode)
      vector.toArray(data, i * 3)
    }
    return new T.BufferAttribute(data, 3)
  }
  const decoded = new T.BufferGeometry()
  decoded.setIndex(geometry.getIndex())
  for (const [name, attr] of Object.entries(geometry.attributes)) if (name !== 'position') decoded.setAttribute(name, attr)
  decoded.setAttribute('position', expand(geometry.getAttribute('position'), false))
  decoded.setAttribute('avatarStyle', geometry.getAttribute('uv1'))
  decoded.morphAttributes = { ...geometry.morphAttributes }
  decoded.morphTargetsRelative = geometry.morphTargetsRelative
  if (geometry.morphAttributes.position) decoded.morphAttributes.position = geometry.morphAttributes.position.map(attribute => {
    const target = expand(attribute, geometry.morphTargetsRelative)
    target.name = attribute.name
    return target
  })
  variants.set(key, decoded); mesh.geometry = decoded
}

async function loadKit(body: Body) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  for (let delay = 350; ; delay *= 2) {
    try { return await readKit(loader, body) } catch (error) {
      if (delay > 1400) throw error
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
}

async function readKit(loader: GLTFLoader, body: Body): Promise<BoneKit> {
  const asset = await loader.loadAsync(import.meta.env.BASE_URL + 'models/' + avatarModels[body].file)
  const parts = new Map<string, T.SkinnedMesh>(), decoded = new Map<T.BufferGeometry, Map<string, T.BufferGeometry>>()
  asset.scene.updateMatrixWorld(true)
  asset.scene.traverse(obj => {
    const mesh = obj as T.SkinnedMesh
    if (mesh.isSkinnedMesh) {
      if (body === 'femme') expandQuantizedMesh(mesh, decoded)
      parts.set(mesh.userData.name ?? mesh.name, mesh)
    }
  })
  const atlas = (parts.get(avatarModels[body].mesh)?.material as T.MeshStandardMaterial | undefined)?.map
  if (!atlas) throw new Error('Không có bảng màu nhân vật trong GLB')
  atlas.colorSpace = T.SRGBColorSpace
  for (const mesh of parts.values()) mesh.removeFromParent()
  return { rig: asset.scene, parts, clips: new Map(asset.animations.map(clip => [clip.name, clip])), atlas, body }
}

export class Avatar {
  static readonly height = avatarHeight
  static readonly eyeHeight = avatarEyeHeight
  static light(minute: number, indoors = false) {
    const smooth = T.MathUtils.smoothstep
    const day = smooth(minute, 330, 475) * (1 - smooth(minute, 995, 1215))
    const at = worldLight.value
    if (indoors) at.setRGB(.94, .92, .90)
    else at.setRGB(.40 + .60 * day, .48 + .52 * day, .65 + .35 * day)
  }
  private static readonly waiting = new Set<Avatar>()
  readonly root = new T.Group()
  readonly model = new T.Group()
  private readonly fade = { value: 1 }
  private fixedMesh?: T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>
  private readonly lids = { value: 0 }
  private readonly palette = { value: Array.from({ length: 10 }, () => new T.Color()) }
  private readonly coveredSkin = { value: new T.Vector3() }
  private readonly material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
  private readonly shade = new T.Mesh(contact, shadowMaterial)
  private readonly near = new T.Group()
  private readonly lod = new T.LOD()
  private readonly skinMesh = new T.SkinnedMesh(empty, this.material)
  private readonly face = new T.SkinnedMesh(empty, this.material)
  private readonly hair = new T.SkinnedMesh(empty, this.material)
  private readonly top = new T.SkinnedMesh(empty, this.material)
  private readonly bottom = new T.SkinnedMesh(empty, this.material)
  private readonly shoes = new T.SkinnedMesh(empty, this.material)
  private readonly hat = new T.SkinnedMesh(empty, this.material)
  private readonly glasses = new T.SkinnedMesh(empty, this.material)
  private readonly accessory = new T.SkinnedMesh(empty, this.material)
  private readonly far = new T.Group()
  private readonly distant = new T.SkinnedMesh(empty, this.material)
  private readonly farHair = new T.SkinnedMesh(empty, this.material)
  private readonly seed = Math.random() * 4.5
  private template?: BoneKit
  private rig?: T.Group
  private skeleton?: T.Skeleton
  private mixer?: T.AnimationMixer
  private prop?: PropClearance
  private handReach?: HandReach
  private readonly tracks = new Map<string, Track>()
  private head?: T.Bone
  private readonly headPose = new T.Quaternion()
  private readonly headOffset = new T.Quaternion()
  private readonly runtimeEuler = new T.Euler()
  private readonly lastPosition = new T.Vector3()
  private readonly seatOffset = new T.Vector3()
  private readonly seatFrom = new T.Vector3()
  /** Rendered walk surface under this avatar; unset in the editor, where the floor is the root height. */
  ground?: Ground
  trunks?: () => TrunkClearance | undefined
  // Render-only lift from the collision height to the drawn ground under the body.
  private surfaceLift = 0
  private readonly center = [0, 0]
  private readonly under = [0]
  private poseKey = ''
  private fadeTime = blendDuration
  private seatTime = blendDuration
  private legs?: LegMotion
  private yaw = 0
  private headTurn = 0
  private hasPose = false
  private landedAt = -Infinity
  private emote?: Emote
  private emoteStart = -Infinity
  private motion: Motion = 'idle'
  private style: Appearance
  private fallback?: { root: T.Group; body: T.MeshLambertMaterial; head: T.MeshLambertMaterial }

  constructor(profile: Profile, studio = false) {
    this.style = appearanceOf(profile)
    const palette = this.palette, fade = this.fade, lids = this.lids, covered = this.coveredSkin
    const channels = `
      varying vec3 avatarWorld;
      varying vec3 avatarTint;
      varying vec4 avatarPaint;
      varying vec3 avatarCover;
    `
    this.material.onBeforeCompile = shader => {
      shader.uniforms.avatarPalette = palette; shader.uniforms.avatarFade = fade
      shader.uniforms.avatarSourceColors = { value: sourceColors }; shader.uniforms.avatarLids = lids
      shader.uniforms.avatarPaintedHair = { value: paintedHair }
      shader.uniforms.avatarLight = studio ? studioLight : worldLight; shader.uniforms.avatarCoveredSkin = covered
      shader.vertexShader = `${channels}
        attribute vec2 avatarStyle;
        uniform vec3 avatarPalette[10];
        uniform vec3 avatarSourceColors[6];
        uniform vec3 avatarPaintedHair;
        uniform float avatarLids;
        ${shader.vertexShader}`
        .replace('#include <color_vertex>', `#include <color_vertex>
          int region = int(avatarStyle.x * 16.0 + 0.5);
          avatarPaint = vec4(0.0);
          avatarTint = vec3(1.0);
          avatarPaint.y = float(region == 6 && abs(avatarStyle.y - .75) < .025);
          avatarCover = vec3(float(region == 11 && abs(avatarStyle.y - .22) < .018),
            float((region == 11 || region == 16) && abs(avatarStyle.y - .33) < .018),
            float(region == 11 && abs(avatarStyle.y - .38) < .012));
          if (region == 0 && abs(avatarStyle.y - .82) < .025) {
            vColor.rgb *= mix(vec3(1.0), avatarPalette[0] / .799, avatarLids);
          } else if (region >= 11) {
            int slot = region == 11 ? 0 : region == 12 ? 1 : region == 13 ? 2 : region == 14 ? 3 : region == 15 ? 4 : 6;
            vec3 reference = avatarSourceColors[region - 11];
            if (region == 12 && uv.x > .80) reference = avatarPaintedHair;
            vec3 tint = avatarPalette[slot];
            // TEXCOORD_1 is post-export: Blender's .94 flag is .06 in glTF.
            bool fixedPaint = abs(avatarStyle.y - .06) < .012;
            // Fixed paint and the named donor swatches bypass color replacement.
            avatarPaint.x = float(!fixedPaint && distance(tint, reference) > .0001);
            avatarPaint.w = dot(reference, vec3(.2126, .7152, .0722));
            avatarTint = tint;
          } else if (region == 1) {
            vColor.rgb = avatarPalette[0] * (vColor.rgb / vec3(1.0, .565, .366));
          } else if (region == 8) {
            vColor.rgb *= avatarPalette[7] / vec3(.2195, .3372, .402);
          } else if (region > 1 && region != 6) {
            vColor.rgb = mix(vColor.rgb, avatarPalette[region - 1], clamp(1.0 - avatarStyle.y, 0.0, 1.0));
          }`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          avatarWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`)
      shader.fragmentShader = censor + channels + `
        uniform vec3 avatarLight;
        uniform vec3 avatarCoveredSkin;
        ${shader.fragmentShader}`
        .replace('#include <opaque_fragment>', `
          ${dither}
          if (dot(avatarCover, avatarCoveredSkin) > .5) discard;
          vec3 painted = diffuseColor.rgb;
          if (avatarPaint.x > .5) {
            float shade = dot(painted, vec3(.2126, .7152, .0722)) / avatarPaint.w;
            painted = avatarTint * mix(1.0, shade, .90);
          }
          // Hand-painted parts receive no directional modulation at noon.
          // Unpainted wardrobe pieces get only a soft hint of their large facets.
          if (avatarPaint.w < .0001 && avatarPaint.y < .5) {
            vec3 plane = normalize(cross(dFdx(avatarWorld), dFdy(avatarWorld)));
            float facing = dot(plane, normalize(vec3(-.25,.83,.47)));
            painted *= mix(.957, 1.0, smoothstep(-.3,.67,facing));
          }
          outgoingLight = painted * mix(avatarLight, vec3(1.0), avatarPaint.y * .90);
          #include <opaque_fragment>`)
    }
    // Never index another player's body or shoes as ground.
    this.root.userData.walkSurface = false
    this.root.add(this.model)
    this.shade.name = 'Avatar contact'; this.shade.position.y = .014
    this.far.add(this.distant, this.farHair)
    this.lod.addLevel(this.near, 0); this.lod.addLevel(this.far, 40, .08)
    this.near.add(this.shade, this.skinMesh, this.face, this.hair, this.top, this.bottom, this.shoes, this.glasses, this.accessory)
    // Hats affect the silhouette. Keep the same lightweight piece in both LODs.
    this.lod.add(this.hat); this.hat.visible = false
    this.lod.visible = false; this.shade.visible = false
    this.requestKit()
  }

  private requestKit() {
    const kit = loaded.get(this.style.body)
    if (kit) { this.mount(kit); return }
    if (!this.fallback) {
      const root = new T.Group(), body = new T.MeshLambertMaterial(), head = new T.MeshLambertMaterial()
      const torso = new T.Mesh(fallbackBody ??= new T.CapsuleGeometry(.15, .38, 4, 10), body)
      const face = new T.Mesh(fallbackHead ??= new T.SphereGeometry(.232, 12, 8).scale(1.05, 1.04, .95), head)
      torso.position.y = .472; face.position.y = 1.034
      root.add(torso, face); this.model.add(root)
      this.fallback = { root, body, head }
    }
    this.colorFallback()
    Avatar.waiting.add(this); this.retryKit()
  }

  retryKit() {
    const body = this.style.body
    if (!this.fallback || loading.has(body)) return
    loading.add(body)
    loadKit(body).then(kit => {
      loaded.set(body, kit)
      for (const avatar of Avatar.waiting) if (avatar.style.body === body) avatar.mount(kit)
    }, error => console.warn('Không thể tải nhân vật 3D; giữ hình tạm.', error)).finally(() => loading.delete(body))
  }

  private colorFallback() {
    const { body, head } = this.fallback!, p = this.style
    if (p.body !== 'femme') {
      body.color.set(avatarModels[p.body].fallback); head.color.set(0xedd0bc)
      return
    }
    body.color.set(p.onePiece !== 'none' ? p.onePieceColor : p.top === 'fpt' ? 0xf58025 : p.top === 'sport' ? 0x253b5c : p.shirt)
    head.color.set(skin[p.skin])
  }

  private releaseFallback() {
    if (!this.fallback) return
    const { root, body, head } = this.fallback
    root.removeFromParent(); body.dispose(); head.dispose()
    this.fallback = undefined
  }

  private mount(kit: BoneKit) {
    this.template = kit
    Avatar.waiting.delete(this)
    this.releaseFallback()
    const model = avatarModels[kit.body]
    const rig = this.rig = kit.rig.clone(true), source = kit.parts.get(model.mesh)!
    const bones = source.skeleton.bones.map(bone => rig.getObjectByName(bone.name) as T.Bone)
    const inverses = source.skeleton.bones.map(bone => bone.matrixWorld.clone().invert())
    this.skeleton = new T.Skeleton(bones, inverses)
    this.legs = new LegMotion(rig, model.sole)
    this.model.add(rig)
    this.mixer = new T.AnimationMixer(rig)
    if (kit.body !== 'femme') {
      this.head = this.skeleton.getBoneByName('Head')
      this.headPose.copy(this.head!.quaternion)
      const material = (source.material as T.MeshStandardMaterial).clone()
      material.onBeforeCompile = shader => {
        shader.uniforms.avatarFade = this.fade
        shader.fragmentShader = censor + shader.fragmentShader.replace('#include <opaque_fragment>', dither + '\n#include <opaque_fragment>')
      }
      const mesh = this.fixedMesh = new T.SkinnedMesh(source.geometry, material)
      mesh.name = model.mesh
      mesh.bind(this.skeleton, source.bindMatrix)
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, .6, 0), 1.55)
      if (kit.body === 'robot' || kit.body === 'skeleton')
        this.prop = new PropClearance(mesh, kit.body === 'robot' ? 'HandL' : 'BagSwing')
      this.model.add(mesh, this.shade)
      return
    }
    this.material.map = kit.atlas
    this.material.needsUpdate = true
    this.model.add(this.lod)
    this.near.add(this.shade)
    for (const mesh of [this.skinMesh, this.face, this.hair, this.top, this.bottom, this.shoes, this.hat,
      this.glasses, this.accessory, this.distant, this.farHair]) {
      mesh.bind(this.skeleton, source.bindMatrix)
      mesh.matrixAutoUpdate = false
      // Root-space bound covers the longest seated and lying poses, not just bind pose.
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, .65, 0), 1.21)
    }
    this.applyStyle()
    this.lod.visible = true
  }

  private part(mesh: T.SkinnedMesh, key: string) {
    const source = this.template!.parts.get(key)!
    const geometry = source.geometry
    if (mesh.geometry === geometry) return
    mesh.geometry = geometry; mesh.matrix.copy(source.matrixWorld); mesh.matrixWorldNeedsUpdate = true
    mesh.updateMorphTargets()
    if (source.morphTargetDictionary) mesh.morphTargetDictionary = source.morphTargetDictionary
  }

  setProfile(profile: Profile) {
    this.style = appearanceOf(profile)
    if (this.template?.body === this.style.body) {
      if (this.style.body === 'femme') this.applyStyle()
      return
    }
    this.unmount()
    this.requestKit()
  }

  private applyStyle() {
    const p = this.style
    const [complexion, hair, iris, shirt, pants,, shoes, hat, glasses, accessory] = this.palette.value
    const separate = p.onePiece === 'none', hairPart = `${tuckedHats[p.hat] ? 'Tucked' : 'Hair'}_${p.hairStyle}`
    complexion.set(skin[p.skin]); hair.set(p.hair); iris.set(eyes[p.eyes])
    shirt.set(!separate ? p.onePieceColor : p.top === 'fpt' ? 0xf58025 : p.top === 'sport' ? 0x253b5c : p.shirt)
    pants.set(separate ? p.pants : p.onePieceColor)
    shoes.set(p.shoesColor); hat.set(p.hatColor); glasses.set(p.glassesColor); accessory.set(p.accessoryColor)
    this.part(this.skinMesh, 'Skin')
    this.part(this.face, 'Face_femme')
    const parts = this.template!.parts
    this.part(this.hair, hairPart)
    this.part(this.top, separate ? `Top_${p.top}` : `OnePiece_${p.onePiece}`)
    this.bottom.visible = separate
    if (separate) this.part(this.bottom, `Bottom_${p.bottom}`)
    this.part(this.shoes, `Shoes_${p.shoes}`)
    this.hat.visible = p.hat !== 'none'; this.glasses.visible = p.glasses !== 'none'; this.accessory.visible = p.accessory !== 'none'
    const clip = p.hat === 'ears' || p.hat === 'bow'
    if (this.hat.visible) {
      const hat = 'Hat_' + p.hat
      const fittedClip = hat + '_' + p.hairStyle
      this.part(this.hat, clip && parts.has(fittedClip) ? fittedClip : hat)
    }
    if (this.glasses.visible) this.part(this.glasses, `Glasses_${p.glasses}`)
    if (this.accessory.visible) this.part(this.accessory, `Accessory_${p.accessory}`)
    const far = (separate ? p.bottom === 'pleated' : p.onePiece !== 'pajamas') ? 'FarSkirt'
      : separate && p.bottom === 'shorts' ? 'FarShorts' : 'Far'
    this.part(this.distant, far)
    const farHair = 'Far' + hairPart
    this.part(this.farHair, !clip && parts.has(farHair) ? farHair : hairPart)
    const trousers = separate ? !['shorts', 'pleated'].includes(p.bottom) : p.onePiece === 'pajamas' || p.onePiece === 'aodai'
    const sleeves = separate ? !['casual', 'fpt', 'polo', 'sport', 'stripes'].includes(p.top) : p.onePiece === 'pajamas' || p.onePiece === 'aodai'
    // The exposed forearm meets the short cuff, but sits inside long sleeves.
    const socks = p.shoes === 'boots'
    this.coveredSkin.value.set(Number(socks || trousers), Number(trousers), Number(sleeves))
  }

  setFade(alpha: number) {
    this.fade.value = alpha
    this.model.visible = alpha > .015
    this.shade.visible = alpha > .32 && !!this.template && this.motion !== 'sit'
  }

  emoteNow(emote: Emote, t: number) { this.emote = emote; this.emoteStart = t }

  private track(key: string) {
    const found = this.tracks.get(key)
    if (found) return found
    const action = this.mixer!.clipAction(this.template!.clips.get(key)!)
    const once = key === 'jump' || key === 'land' || key === 'wave' || key === 'dance' || key === 'heart' || key === 'surprise' || key === 'sad'
    action.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity)
    action.clampWhenFinished = once
    const track = { action, from: 0, weight: 0 }
    this.tracks.set(key, track)
    return track
  }

  private runtimePose(time: number, motion: Motion) {
    if (!this.head) return
    this.headPose.copy(this.head.quaternion)
    const moving = motion === 'walk' || motion === 'run'
    const nod = moving ? Math.sin(time * 2.1 + this.seed) * runtimeAngles.nod : 0
    this.runtimeEuler.set(nod, this.headTurn, 0)
    this.head.quaternion.multiply(this.headOffset.setFromEuler(this.runtimeEuler))
  }

  private blend(key: string, dt: number, phase?: number) {
    if (key !== this.poseKey) {
      const restart = (track: Track) => {
        if (track.weight < .001) track.action.reset()
        if (key === 'idle' && !this.poseKey) track.action.time = this.seed % track.action.getClip().duration
        track.action.play()
      }
      for (const track of this.tracks.values()) track.from = track.weight
      const next = this.track(key)
      restart(next)
      this.fadeTime = this.poseKey ? 0 : blendDuration; this.poseKey = key
    }
    this.fadeTime = Math.min(blendDuration, this.fadeTime + dt)
    const gain = T.MathUtils.smoothstep(this.fadeTime, 0, blendDuration)
    for (const [id, track] of this.tracks) {
      const walkRun = id === 'walk' || id === 'run'
      const target = Number(id === key)
      track.weight = T.MathUtils.lerp(track.from, target, gain)
      track.action.enabled = target > 0 || track.weight > .0001
      track.action.setEffectiveWeight(track.weight)
      if (walkRun && phase !== undefined) {
        track.action.time = phase * track.action.getClip().duration
        track.action.setEffectiveTimeScale(0)
      }
    }
    this.prop?.restore()
    this.legs!.restore()
    this.head?.quaternion.copy(this.headPose)
    this.mixer!.update(dt)
  }

  animate(time: number, delta: number, motion: Motion, jump: number, yaw: number, seatPose?: Seat['pose'], reach?: Seat['reach']) {
    const dt = Math.min(Math.max(delta, 0), .055)
    const previous = this.motion, seated = motion === 'sit' || motion === 'lie', wasSeated = previous === 'sit' || previous === 'lie'
    const p = this.root.position
    const dx = p.x - this.lastPosition.x, dz = p.z - this.lastPosition.z
    const distance = Math.hypot(dx, dz)
    const speed = this.hasPose && dt && distance < 1.2 && !wasSeated ? distance / dt : 0
    const placed = this.hasPose
    if (this.hasPose) {
      const diff = Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw))
      this.headTurn = T.MathUtils.clamp(diff * .42, -runtimeAngles.turn, runtimeAngles.turn)
      this.yaw = dt ? this.yaw + diff * (1 - Math.exp(-dt * 18)) : yaw
      if (seated !== wasSeated && distance < 2) {
        this.seatFrom.copy(this.lastPosition).sub(p).add(this.seatOffset); this.seatTime = 0
      } else if (distance >= 2) {
        this.seatTime = blendDuration; this.yaw = yaw
      }
    } else { this.yaw = yaw; this.headTurn = 0; this.hasPose = true }
    this.seatTime = Math.min(blendDuration, this.seatTime + dt)
    this.seatOffset.copy(this.seatFrom).multiplyScalar(1 - T.MathUtils.smoothstep(this.seatTime, 0, blendDuration))
    this.model.rotation.y = this.yaw
    // Brick paving is drawn 47 mm above the collision floor and lawn 26 mm below.
    // Seats keep their exact server height.
    const step = this.prop && !seated ? this.trunks?.()?.step(p.x, p.z, this.yaw) ?? 0 : 0
    const sideX = step * Math.cos(this.yaw), sideZ = -step * Math.sin(this.yaw)
    let lift = 0
    if (this.ground && !seated) {
      this.center[0] = p.x + sideX; this.center[1] = p.z + sideZ
      this.ground(this.center, this.under)
      lift = this.under[0] - p.y
    }
    this.surfaceLift = !placed || distance >= 2 || Math.abs(lift - this.surfaceLift) < 1e-4 ? lift
      : T.MathUtils.damp(this.surfaceLift, lift, 18, dt)
    this.model.position.copy(this.seatOffset); this.model.position.y += jump + this.surfaceLift
    this.model.position.x += sideX; this.model.position.z += sideZ
    if (previous === 'jump' && motion !== 'jump') this.landedAt = time
    this.motion = motion
    if (!this.mixer) { this.lastPosition.copy(p); return }
    const age = time - this.emoteStart
    const showEmote = motion === 'idle' && this.emote && age >= 0 && age < 2.4
    // An interpolated player may already be moving while the earlier packet still says idle.
    const moving = speed > .015 && this.seatTime >= blendDuration && !seated && motion !== 'jump'
    const key = motion === 'sit' ? seatedClips[seatPose ?? 'chair'] : seated || motion === 'jump' ? motion
      : time - this.landedAt < .24 ? 'land'
      : showEmote ? this.emote! : moving ? speed < 1.6 ? 'walk' : 'run' : 'idle'
    const gait = key === 'walk' || key === 'run'
    const legs = this.legs!
    if ((!gait && key !== 'idle') || distance >= 1.2 || this.seatTime < blendDuration) legs.reset()
    const phase = gait ? legs.advance(dx, dz, dt) : undefined
    this.blend(key, dt, phase)
    this.runtimePose(time, motion)
    const worktop = motion === 'sit' && (seatPose === 'desk' || seatPose === 'laptop')
    const lap = !!this.fixedMesh && motion === 'sit' && (!seatPose || seatPose === 'chair' || seatPose === 'sofa')
    // The equipped clips keep the bow and the two-handed wrench in their grips.
    const freeHands = this.style.body === 'masc' || this.style.body === 'femme'
    if (freeHands && (worktop || lap) && !this.handReach) this.handReach = new HandReach(this.rig!)
    this.handReach?.animate(this.model, dt, time, worktop, seatPose, reach)
    this.handReach?.restOnLap(this.model, dt, lap)
    if (gait || key === 'idle') legs.apply(this.model, p, this.lastPosition, dt, gait, this.ground)
    else if (this.fixedMesh && !seated) legs.clearGround(this.model, jump, this.ground)
    if (!seated) this.prop?.apply(this.ground, p.y)
    this.lastPosition.copy(p)
    this.shade.visible = this.fade.value > .32 && motion !== 'sit'
    if (this.shade.visible) {
      if (motion === 'lie') {
        this.shade.position.set(0, .008, -.28)
        this.shade.scale.set(.91, 1, 1.76)
      } else {
        this.shade.position.set(0, .014, 0)
        this.shade.scale.setScalar(1 - Math.min(.32, jump * .27))
      }
    }
    if (this.fixedMesh) return
    const activeFace = this.near.visible ? this.face : this.distant
    const face = activeFace.morphTargetInfluences!, d = activeFace.morphTargetDictionary!
    const blinkPeriod = 3.8 + this.seed * .33, blink = (time + this.seed) % blinkPeriod
    face[d.Blink] = motion === 'lie' ? 1 : blink < .14 ? Math.sin(blink / .14 * Math.PI) : 0
    const amount = showEmote ? Math.min(1, age * 7, (2.4 - age) * 5) : 0
    face[d.Smile] = this.emote === 'wave' || this.emote === 'dance' ? amount : 0
    this.lids.value = Math.max(face[d.Blink], face[d.Smile])
    face[d.Surprise] = this.emote === 'surprise' ? amount : motion === 'jump' ? .26 : 0
    face[d.Sad] = this.emote === 'sad' ? amount : 0
    face[d.Heart] = this.emote === 'heart' ? amount : 0
  }

  private unmount() {
    if (this.mixer) { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.rig!) }
    this.skeleton?.dispose()
    this.rig?.removeFromParent()
    this.lod.removeFromParent()
    this.fixedMesh?.removeFromParent()
    this.fixedMesh?.material.dispose()
    this.shade.removeFromParent()
    this.fixedMesh = this.template = this.skeleton = this.rig = this.legs = this.mixer = this.handReach = undefined
    this.prop = undefined
    this.head = undefined; this.tracks.clear(); this.poseKey = ''
  }

  dispose() {
    Avatar.waiting.delete(this); this.releaseFallback(); this.root.removeFromParent()
    this.unmount()
    this.material.dispose()
  }
}
