import { useMemo } from 'react'
import { AdditiveBlending, CylinderGeometry, DoubleSide, ShaderMaterial, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mouthStones, tunnelRock } from '@/shared/nature/models/tunnel'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { createCavern, createKarstMaterial } from '@/shared/nature/shaders/rock'
import { CITY, SKYLIGHT, TUNNELS } from './land'

/** Walls and roof of the cave, open where the roof has fallen in. */
export function caveRock(): BufferGeometry {
  const rock = tunnelRock(TUNNELS[0]!), { array } = rock.getAttribute('position'), index = rock.getIndex()!.array, kept: number[] = []
  for (let i = 0; i < index.length; i += 3) {
    const mid = (k: number) => (array[index[i]! * 3 + k]! + array[index[i + 1]! * 3 + k]! + array[index[i + 2]! * 3 + k]!) / 3
    if (mid(1) < 6 || Math.hypot(mid(0) - SKYLIGHT.x, mid(2) - SKYLIGHT.z) > SKYLIGHT.r * (0.85 + 0.25 * Math.sin(mid(0) * 5 + mid(2) * 3))) kept.push(index[i]!, index[i + 1]!, index[i + 2]!)
  }
  rock.setIndex(kept)
  return rock
}

const TOP = 17, beam = new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  vertexShader: /* glsl */ `varying vec3 vAt, vOut, vEye; void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xyz; vOut = normalize(mat3(modelMatrix) * normal); vEye = normalize(cameraPosition - at.xyz); gl_Position = projectionMatrix * viewMatrix * at; }`,
  // Soft at the edges, fainter near the floor, with smoke of incense that drifts through it
  fragmentShader: /* glsl */ `uniform float uTime, uDay; varying vec3 vAt, vOut, vEye;
    void main() {
      float soft_ = pow(abs(dot(vOut, normalize(vec3(vEye.x, 0.0, vEye.z)))), 1.6), low = smoothstep(${CITY.toFixed(1)}, ${TOP.toFixed(1)}, vAt.y);
      float smoke = 0.72 + 0.28 * sin(vAt.y * 0.9 - uTime * 0.35 + sin(vAt.x * 1.3 + uTime * 0.21) * 1.7) * sin(vAt.z * 1.1 + uTime * 0.17);
      gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * soft_ * mix(0.07, 0.2, low) * smoothstep(1.0, 0.86, low) * smoke * uDay, 1.0);
    }`,
})

/** The cave from the inside, the stones around its mouths, and the light that falls through the roof. */
export function Cave() {
  const inside = useMemo(() => createCavern(), []), outside = useMemo(() => createKarstMaterial(0.5), []), rock = useMemo(() => caveRock(), []), mouths = useMemo(() => mergeGeometries(mouthStones(TUNNELS[0]!))!, []), light = useMemo(() => new CylinderGeometry(SKYLIGHT.r * 0.75, SKYLIGHT.r * 1.15, TOP - CITY, 40, 8, true), [])
  return (
    <>
      <mesh geometry={rock} material={inside} receiveShadow /><mesh geometry={mouths} material={outside} castShadow receiveShadow />
      <mesh geometry={light} material={beam} position={[SKYLIGHT.x, (TOP + CITY) / 2, SKYLIGHT.z]} renderOrder={5} />
    </>
  )
}
