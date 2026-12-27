import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, ShaderMaterial } from 'three'
import { curtains, falling, WATERY, type Row } from '@/shared/nature/lib/curtain'
import { chance, range } from '@/shared/nature/models/build'
import { bayUniforms, commonGlsl } from '@/shared/nature/shaders/common'
import { sizeSparkle } from '@/shared/nature/shaders/sparkle'
import { BROW } from './land'
import { browAt, CURTAINS } from './models'

/** Spray that rises from the foot of the falls and drifts away. */
const spray = new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 } }, ...WATERY,
  vertexShader: /* glsl */ `attribute vec3 luck; uniform float uTime, uHigh; varying float vOn; varying vec3 vWorld;
    void main() {
      float age = fract(uTime / (4.0 + 4.0 * luck.y) + luck.x), a = luck.z * 6.283;
      vec3 at = position + vec3(cos(a) * 3.0 * age, 0.4 + 7.5 * age * (0.4 + luck.y), 1.5 + 9.0 * age * (0.4 + luck.x) + sin(a));
      vec4 eye = modelViewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * eye; vWorld = at;
      gl_PointSize = clamp((3.0 + 6.0 * age) * projectionMatrix[1][1] * uHigh * 0.5 / max(-eye.z, 0.1), 1.0, 420.0);
      vOn = smoothstep(0.0, 0.2, age) * smoothstep(1.0, 0.45, age) * smoothstep(1.5, 9.0, -eye.z);
    }`,
  fragmentShader: /* glsl */ `${commonGlsl}
    varying float vOn; varying vec3 vWorld;
    void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float d = length(p), cover = 0.13 * vOn * pow(max(1.0 - d, 0.0), 1.4); vec3 away = vWorld - cameraPosition; gl_FragColor = vec4(throughAir((uSunColor * (0.2 + 0.4 * max(uSun.y, 0.0)) + uAmbient * 0.9) * 0.85, away, length(away)) * cover, cover); }`,
})

const river = () => curtains(CURTAINS.map(([from, to]) => {
  const count = Math.ceil((to - from) * 60) + 2
  return { top: BROW + 0.5, foot: -0.2, throw_: 2.2, points: range(count + 1, (i): Row => { const t = from + ((to - from) * i) / count, [x, z] = browAt(t, 0.9), [ix, iz] = browAt(t, 1.9), along = t * 118; return [x, z, ix - x, iz - z, along, Math.min(i, count - i) * ((to - from) / count) * 60] }) }
}))
const mist = () => {
  const COUNT = 130, at = new Float32Array(COUNT * 3), luck = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) { const [from, to] = CURTAINS[i % CURTAINS.length]!, [x, z] = browAt(from + (to - from) * chance(i + 40), 3); at.set([x, 0, z], i * 3); luck.set([chance(i), chance(i + 200), chance(i + 400)], i * 3) }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)).setAttribute('luck', new BufferAttribute(luck, 3))
}

export function Falls() {
  const [water, drops] = useMemo(() => [river(), mist()], [])
  return (
    <>
      <mesh geometry={water} material={falling} renderOrder={2} frustumCulled={false} />
      <points geometry={drops} material={spray} renderOrder={3} onBeforeRender={sizeSparkle} frustumCulled={false} />
    </>
  )
}
