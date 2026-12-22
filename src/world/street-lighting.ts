import * as T from 'three'
import { atmosphere } from './day-night'
import { groundHeight } from './campus-layout'

export type LampFixture = { x: number; y: number; z: number; yaw: number; twin: boolean }

export function streetLighting(scene: T.Scene, lamps: LampFixture[]) {
  const count = lamps.reduce((n, lamp) => n + (lamp.twin ? 2 : 1), 0)
  const bulb = new T.MeshLambertMaterial({ color: 0xdfd8ac, emissive: 0xffc573, emissiveIntensity: 0 })
  const bulbs = new T.InstancedMesh(new T.SphereGeometry(1, 10, 6), bulb, count)
  const poolGeometry = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
  const haloGeometry = new T.PlaneGeometry(1, 1)
  function glowDraw(geometry: T.BufferGeometry, billboard: boolean) {
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
      uniforms: { night: atmosphere.night },
      vertexShader: /* glsl */`
        varying vec2 uvGlow;
        varying float range;
        void main() {
          uvGlow = uv * 2. - 1.;
          vec4 center = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.);
          range = 1. - smoothstep(92., 194., -center.z);
          ${billboard ? 'center.xy += position.xy * length(instanceMatrix[0].xyz);' : 'center = modelViewMatrix * instanceMatrix * vec4(position, 1.);'}
          gl_Position = projectionMatrix * center;
        }
      `,
      fragmentShader: /* glsl */`
        uniform float night;
        varying vec2 uvGlow;
        varying float range;
        void main() {
          float radial = max(0., 1. - dot(uvGlow, uvGlow));
          float strength = ${billboard ? '.15 * radial * radial * radial' : '.28 * radial * radial'};
          gl_FragColor = vec4(1., ${billboard ? '.54, .17' : '.66, .27'}, strength * night * range);
        }
      `,
    })
    return new T.InstancedMesh(geometry, material, count)
  }
  const pools = glowDraw(poolGeometry, false), halos = glowDraw(haloGeometry, true)
  bulbs.name = 'Streetlamp bulbs'; pools.name = 'Streetlamp pools'; halos.name = 'Streetlamp halos'
  // The visible lens itself remains opaque, so a warm additive halo never draws through its cap.
  const pose = new T.Object3D()
  let i = 0
  for (const { x, y, z, yaw, twin } of lamps) for (const side of twin ? [-1, 1] : [1]) {
    const dx = Math.cos(yaw) * side, dz = -Math.sin(yaw) * side
    pose.rotation.y = yaw
    pose.position.set(x + dx * 1.12, y + 5.843, z + dz * 1.12)
    pose.scale.set(.258, .037, .093); pose.updateMatrix(); bulbs.setMatrixAt(i, pose.matrix)
    pose.position.y -= .035; pose.scale.setScalar(2.75); pose.updateMatrix(); halos.setMatrixAt(i, pose.matrix)
    const px = x + dx * 2.1, pz = z + dz * 2.1
    pose.position.set(px, groundHeight(px, pz) + .085, pz)
    pose.scale.set(11.8, 1, 8.8); pose.updateMatrix(); pools.setMatrixAt(i++, pose.matrix)
  }
  for (const mesh of [bulbs, halos, pools]) {
    mesh.computeBoundingSphere(); mesh.matrixAutoUpdate = false; scene.add(mesh)
  }
  return {
    update() { bulb.emissiveIntensity = 2.35 * atmosphere.night.value },
    dispose() {
      for (const mesh of [bulbs, halos, pools]) {
        mesh.removeFromParent(); mesh.dispose(); mesh.geometry.dispose(); mesh.material.dispose()
      }
    },
  }
}
