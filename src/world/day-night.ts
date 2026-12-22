import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { minutesPerDay } from './game-time'

function key(hour: number, colors: number[], fill: number, sunlight: number, exposure: number, night: number) {
  const [zenith, horizon, glow, fog, sky, ground, sun] = colors.map(color => new T.Color(color))
  return { minute: hour * 60, zenith, horizon, glow, fog, sky, ground, sun, fill, sunlight, exposure, night }
}

const midnight = [0x111831, 0x303e66, 0x485a8a, 0x303e66, 0xb5c9ff, 0x8794bd, 0xb8ccff]
const keys = [
  key(0, midnight, .83, 0, .93, 1),
  key(4.75, [0x22294e, 0x53496f, 0xa65c7d, 0x4c496a, 0xb6bbf9, 0x8d88ab, 0xffb3a5], .85, 0, .95, .88),
  key(6.1, [0x767eb1, 0xf1ac98, 0xffd78b, 0xe2ac9e, 0xffdfcb, 0xbca8a0, 0xffba86], 1.38, .75, .98, .12),
  key(8.25, [0x78b2df, 0xc5e1ed, 0xffe0ac, 0xbad9e0, 0xfff4e1, 0xa6b69e, 0xffe2b9], 1.9, 1.44, .98, 0),
  key(12, [0x65b7e7, 0xcbe8ee, 0xe7f5ff, 0x9dbdc9, 0xfff7df, 0xa3ab8d, 0xffeac9], 1.95, 1.7, 1.01, 0),
  key(16, [0x70a8de, 0xe3ddde, 0xffdba3, 0xc6d4dd, 0xfff0d8, 0xb0ac94, 0xffdeab], 1.9, 1.42, .98, 0),
  key(18.1, [0x4d4189, 0xd98bab, 0xffa06f, 0xc38fab, 0xffc4d4, 0xa498bc, 0xffaa76], 1.18, .57, .98, .24),
  key(19.65, [0x2b315b, 0x5f4b79, 0xb6768f, 0x564b76, 0xc2b8e9, 0x8d89b9, 0xffad88], .87, 0, .95, .88),
  key(22, midnight, .83, 0, .93, 1),
  key(24, midnight, .83, 0, .93, 1),
]

// Shared between the campus, distant scenery in separate interior scenes, and the lake shader.
export const atmosphere = {
  zenith: { value: new T.Color() },
  horizon: { value: new T.Color() },
  glow: { value: new T.Color() },
  sunDirection: { value: new T.Vector3() },
  moonDirection: { value: new T.Vector3() },
  night: { value: 0 },
}
const vistaTint = { value: new T.Color() }
const nightVista = new T.Color(0x52658e), dayVista = new T.Color(0xffffff)

export const skyGradient = /* glsl */`
  uniform vec3 zenith, horizon, glow, sunDirection, moonDirection;
  uniform float night;
  vec3 skyGradient(vec3 ray) {
    vec3 base = mix(horizon, zenith, smoothstep(-.04, .66, ray.y));
    float halo = max(dot(ray, sunDirection), 0.);
    return mix(base, glow, pow(halo, 6.) * (1. - night) * (.54 - .25 * max(ray.y, 0.)));
  }
`

export function skyDome(outdoor = false) {
  const dome = new T.Mesh(new T.SphereGeometry(8, 24, 12), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, toneMapped: false, uniforms: atmosphere,
    vertexShader: /* glsl */`
      varying vec3 direction;
      void main() {
        direction = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = clip.xyww;
      }
    `,
    fragmentShader: /* glsl */`
      varying vec3 direction;
      ${skyGradient}
      float hash(vec2 p) {
        p = fract(p * vec2(.1031, .11369));
        p += dot(p, p.yx + 19.19);
        return fract((p.x + p.y) * p.x);
      }
      void main() {
        vec3 ray = normalize(direction);
        // The dome bypasses ACES. Apply daylight exposure to the visible sky
        // only, leaving the linear radiance used by water reflections intact.
        float daylight = smoothstep(.08, .76, sunDirection.y);
        vec3 color = skyGradient(ray) * mix(1., ${outdoor ? '.54' : '1.'}, daylight);
        float ds = dot(ray, sunDirection);
        float sunAboveHorizon = smoothstep(-.052, .018, sunDirection.y);
        color += vec3(1., .62, .28) * sunAboveHorizon * (pow(max(ds, 0.), 125.) * .18 + smoothstep(.99946, .99967, ds) * .8);
        if (night > 0. && ray.y > -.025) {
          // A sparse fixed star field, with a few large diamond-shaped stars among the small dots.
          vec2 cellUv = vec2(atan(ray.z, ray.x) * 22., ray.y * 49.);
          vec2 cell = floor(cellUv);
          float seed = hash(cell);
          vec2 q = abs(fract(cellUv) - (.25 + vec2(hash(cell + 3.), hash(cell - 9.)) * .5));
          float radius = seed > .98 ? .13 : .045 + seed * .045;
          float star = 1. - smoothstep(radius * .32, radius, q.x + q.y);
          color += vec3(.65, .78, 1.) * star * step(.78, seed) * night * smoothstep(.015, .26, ray.y) * (seed > .987 ? .82 : .34);
          float dm = dot(ray, moonDirection);
          vec3 right = normalize(cross(vec3(0., 1., 0.), moonDirection));
          vec3 crescentCut = normalize(moonDirection + right * .024 + vec3(0., .014, 0.));
          float crescent = smoothstep(.99902, .99915, dm) * (1. - smoothstep(.99909, .99923, dot(ray, crescentCut)));
          color += vec3(.65, .72, 1.) * night * (crescent + pow(max(dm, 0.), 135.) * .095);
        }
        gl_FragColor = vec4(color, 1.);
        #include <colorspace_fragment>
      }
    `,
  }))
  dome.name = 'Campus sky'; dome.frustumCulled = false; dome.renderOrder = 10; dome.matrixAutoUpdate = false
  return dome
}

/** Time affects only the exterior image, not the room's lights or exposure. */
export function tintWindowView<M extends T.MeshBasicMaterial | T.MeshLambertMaterial | T.MeshPhongMaterial>(material: M) {
  material.onBeforeCompile = shader => {
    shader.uniforms.vistaTint = vistaTint
    shader.fragmentShader = 'uniform vec3 vistaTint;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vistaTint;',
    )
  }
  return material
}

export function nightSign<M extends T.MeshLambertMaterial | T.MeshStandardMaterial>(material: M) {
  material.onBeforeCompile = shader => {
    shader.uniforms.night = atmosphere.night
    shader.fragmentShader = 'uniform float night;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * night * .82;',
    )
  }
  return material
}

const roomExposure = 1.02

export function campusLighting(scene: T.Scene) {
  const background = new T.Color(), fog = new T.Fog(0xaad3db, 585, 1340)
  scene.background = background; scene.fog = fog
  // A low-resolution sunny courtyard HDRI supplies soft, hazy Hanoi-like fill and
  // reflections. Keep the procedural dome as the visible sky and tint the IBL by time.
  new HDRLoader().load('/environment/courtyard_1k.hdr', environment => {
    environment.mapping = T.EquirectangularReflectionMapping
    scene.environment = environment
  }, undefined, () => {
    // The procedural sky and hemisphere remain the offline-safe fallback.
  })
  const sky = skyDome(true), fill = new T.HemisphereLight(), sun = new T.DirectionalLight()
  scene.add(sky, fill, sun, sun.target)
  sun.castShadow = true
  const shadow = sun.shadow, camera = shadow.camera
  // Initialize the depth sampler even when the player joins at midnight.
  shadow.mapSize.set(1024, 1024); shadow.autoUpdate = false; shadow.needsUpdate = true
  camera.left = camera.bottom = -56; camera.right = camera.top = 56
  camera.near = 2; camera.far = 258; camera.updateProjectionMatrix()
  shadow.normalBias = .135; shadow.bias = -.00024
  const shadowAt = new T.Vector3(Infinity, 0, Infinity)
  let shadowMinute = -Infinity, lastMinute = -1, exposure = roomExposure, sunlight = 0
  const direction = atmosphere.sunDirection.value, moon = atmosphere.moonDirection.value, up = new T.Vector3(0, 1, 0)

  function update(minute: number, view: T.Vector3, aerial: boolean, indoors: boolean) {
    if (lastMinute !== minute) {
      const next = keys.findIndex(key => key.minute > minute), a = keys[next - 1], b = keys[next]
      const blend = T.MathUtils.smoothstep(minute, a.minute, b.minute)
      atmosphere.zenith.value.lerpColors(a.zenith, b.zenith, blend)
      atmosphere.horizon.value.lerpColors(a.horizon, b.horizon, blend)
      atmosphere.glow.value.lerpColors(a.glow, b.glow, blend)
      const lerp = T.MathUtils.lerp
      const night = atmosphere.night.value = lerp(a.night, b.night, blend)
      vistaTint.value.lerpColors(dayVista, nightVista, night)
      const angle = (minute / minutesPerDay - .25) * Math.PI * 2, across = Math.cos(angle), altitude = Math.sin(angle)
      // Keep the morning/evening axis. Noon is on the southern arc (+Z):
      // in 56L the parking trees cast north across the brick, as in 16D.
      direction.set(.94 * across - .205 * altitude, .77 * altitude, .34 * across + .56 * altitude).normalize()
      // Give the moon a slightly different inclination so its arc isn't an exact copy of the sun.
      moon.set(-direction.x, -direction.y * .28, -direction.z).applyAxisAngle(up, 1.17).normalize()
      background.copy(atmosphere.horizon.value)
      fog.color.lerpColors(a.fog, b.fog, blend); fog.near = lerp(585, 155, night); fog.far = lerp(1340, 735, night)
      fill.color.lerpColors(a.sky, b.sky, blend); fill.groundColor.lerpColors(a.ground, b.ground, blend)
      fill.intensity = lerp(a.fill, b.fill, blend)
      sun.color.lerpColors(a.sun, b.sun, blend)
      sunlight = sun.intensity = lerp(a.sunlight, b.sunlight, blend)
      exposure = lerp(a.exposure, b.exposure, blend)
      scene.environmentIntensity = lerp(.72, .08, night)
      lastMinute = minute
    }
    if (indoors) return roomExposure
    sky.visible = !aerial
    // Block direct sunlight in full shadow. Hemisphere and environment light remain.
    shadow.intensity = aerial ? 0 : T.MathUtils.smoothstep(sunlight, .12, .7) * T.MathUtils.smoothstep(direction.y, 0, .15)
    if (shadow.intensity > 0 && (Math.abs(shadowMinute - minute) >= 4 || (shadowAt.x - view.x) ** 2 + (shadowAt.z - view.z) ** 2 > 9 ** 2)) {
      shadowMinute = minute; shadowAt.set(view.x, 0, view.z)
      sun.target.position.copy(shadowAt)
      shadow.needsUpdate = true
    }
    sun.position.copy(sun.target.position).addScaledVector(direction, 138)
    // Keep the shadow camera above the horizon during the first and last warm minutes of direct light.
    sun.position.y = Math.max(sun.position.y, 16)
    return exposure
  }
  return { update, refreshShadows() { shadowMinute = -Infinity } }
}
