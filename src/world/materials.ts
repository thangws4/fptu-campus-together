import * as T from 'three'

/**
 * Surface finishes shared by the outdoor ground batches and the building kit.
 *
 * The real-world albedo comes from the existing palettes (vertex colors, instance
 * colors and painted paving layers). A Poly Haven CC0 diffuse map adds only
 * softened luminance grain on top, projected in world metres so every mesh gets
 * the same texel size regardless of its UVs. `tint` is the per-surface albedo
 * correction calibrated against the noon tour photos (docs/fidelity-audit.md).
 */
export type CampusSurface = 'court' | 'paving' | 'grass' | 'wall'

type Finish = {
  /** Poly Haven asset id; the 1K diffuse map lives at public/textures/pbr/<id>_diff_1k.webp. */
  source: keyof typeof detailGain
  /** Linear-RGB albedo multiplier; may exceed 1 where the palette was authored for Lambert shading. */
  tint: readonly [number, number, number]
  roughness: number
  /** Texture repeats per metre. */
  scale: number
  /** 0 keeps the palette flat, 1 applies the full photo luminance variation. */
  strength: number
}

/** 1 / mean linear luminance of each diffuse map, so the grain averages to 1. */
const detailGain = {
  concrete: 6.553,
  grass_ground: 8.205,
}

const finishes: Record<CampusSurface, Finish> = {
  court: { source: 'concrete', tint: [.71, .71, 1.4], roughness: .76, scale: 1 / 3, strength: .15 },
  paving: { source: 'concrete', tint: [.68, .68, .68], roughness: .86, scale: 1 / 2.6, strength: .22 },
  grass: { source: 'grass_ground', tint: [.84, .72, .55], roughness: .95, scale: 1 / 3.2, strength: .3 },
  wall: { source: 'concrete', tint: [1.02, 1.10, 1.20], roughness: .82, scale: 1 / 4.5, strength: .1 },
}

const maps = new Map<string, T.Texture>()
function detailMap(source: string) {
  let map = maps.get(source)
  if (map) return map
  map = new T.TextureLoader().load(`/textures/pbr/${source}_diff_1k.webp`)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  maps.set(source, map)
  return map
}

const detailVertex = `
  vec4 detailPosition = vec4( transformed, 1.0 );
  vec3 detailAxis = objectNormal;
  #ifdef USE_INSTANCING
    detailPosition = instanceMatrix * detailPosition;
    detailAxis = mat3( instanceMatrix ) * detailAxis;
  #endif
  detailPosition = modelMatrix * detailPosition;
  detailAxis = abs( mat3( modelMatrix ) * detailAxis );
  vDetailUv = detailScale * ( detailAxis.y >= max( detailAxis.x, detailAxis.z ) ? detailPosition.xz :
    detailAxis.x > detailAxis.z ? detailPosition.zy : detailPosition.xy );`

const detailFragment = `
  float detailLuma = dot( texture2D( detailMap, vDetailUv ).rgb, vec3( .2126, .7152, .0722 ) );
  diffuseColor.rgb *= mix( 1., detailLuma * detailGain, detailStrength );`

export type ShaderExtension = { key: string; patch: (shader: T.WebGLProgramParametersWithUniforms) => void }
export type SurfaceOptions = Omit<T.MeshStandardMaterialParameters, 'color'> & { shader?: ShaderExtension }

/**
 * Create a stylized PBR finish. The detail texture is shared per source and the
 * program is shared by every material with the same feature set; instances stay
 * caller-owned so their palettes and flags can differ.
 */
export function pbrMaterial(kind: CampusSurface, options: SurfaceOptions = {}) {
  const { shader: extension, ...parameters } = options
  const finish = finishes[kind]
  const material = new T.MeshStandardMaterial({ roughness: finish.roughness, metalness: 0, ...parameters })
  material.color.setRGB(...finish.tint, T.LinearSRGBColorSpace)
  const uniforms = {
    detailMap: { value: detailMap(finish.source) },
    detailGain: { value: detailGain[finish.source] },
    detailStrength: { value: finish.strength },
    detailScale: { value: finish.scale },
  }
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = 'uniform float detailScale;\nvarying vec2 vDetailUv;\n' +
      shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>' + detailVertex)
    shader.fragmentShader = 'uniform sampler2D detailMap;\nuniform float detailGain, detailStrength;\nvarying vec2 vDetailUv;\n' +
      shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + detailFragment)
    extension?.patch(shader)
  }
  const key = extension ? `campus-detail:${extension.key}` : 'campus-detail'
  material.customProgramCacheKey = () => key
  return material
}
