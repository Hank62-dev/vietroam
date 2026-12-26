import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, ShaderMaterial } from 'three'
import { chance } from '@/shared/nature/models/build'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { sizeSparkle } from '@/shared/nature/shaders/sparkle'
import { CHERRIES } from './layout'

const EACH = 9
const petals = new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 } }, transparent: true, depthWrite: false,
  vertexShader: /* glsl */ `attribute vec3 luck; uniform float uTime, uHigh; varying float vShade, vThick;
    void main() {
      float age = fract(uTime / (7.0 + 4.0 * luck.y) + luck.x), a = luck.z * 6.283, turn = uTime * (1.0 + luck.y) + a;
      vec3 at = position + vec3(cos(a) * 1.7 + sin(turn) * 0.25 + age * 1.9, 4.0 * (1.0 - age) + 0.04, sin(a) * 1.7 + cos(turn * 0.8) * 0.25 + age * 0.7);
      vec4 eye = modelViewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * eye;
      gl_PointSize = clamp(0.055 * (0.6 + 0.4 * abs(sin(turn * 2.0))) * projectionMatrix[1][1] * uHigh * 0.5 / max(-eye.z, 0.1), 0.0, 40.0);
      vShade = 0.8 + 0.3 * sin(turn * 2.0); vThick = smoothstep(46.0, 22.0, -eye.z) * smoothstep(0.0, 0.06, age);
    }`,
  fragmentShader: /* glsl */ `uniform float uDay; varying float vShade, vThick; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; if (dot(p * vec2(1.0, 1.5), p * vec2(1.0, 1.5)) > 1.0) discard; gl_FragColor = vec4(vec3(0.93, 0.55, 0.68) * vShade * (0.12 + 0.88 * uDay), vThick); }`,
})
const falling = () => {
  const count = CHERRIES.length * EACH, at = new Float32Array(count * 3), luck = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) { at.set(CHERRIES[Math.floor(i / EACH)]!.at, i * 3); luck.set([chance(i), chance(i + 3000), chance(i + 7000)], i * 3) }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)).setAttribute('luck', new BufferAttribute(luck, 3))
}

/** Petals drift down from the cherry trees. */
export function Petals() {
  const geometry = useMemo(() => falling(), [])
  return <points geometry={geometry} material={petals} onBeforeRender={sizeSparkle} frustumCulled={false} />
}
