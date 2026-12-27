import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial, type Points } from 'three'
import type { Vec3 } from '@/shared/lib/world'
import { chance } from './models/build'
import { bayUniforms } from './shaders/common'
import { sizeSparkle } from './shaders/sparkle'

const COUNT = 120
const flames = new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: /* glsl */ `attribute vec3 luck; uniform float uTime, uHigh; varying vec4 vTint;
    void main() {
      float spark = step(0.86, luck.z), life = mix(0.7 + 0.5 * luck.y, 2.2, spark), age = fract(uTime / life + luck.x), a = luck.y * 6.283;
      vec3 at = position + vec3(cos(a), 0.0, sin(a)) * 0.34 * luck.z * (1.0 - age * 0.8) + vec3(sin(uTime * 3.0 + luck.x * 30.0) * 0.12 * age, 0.15 + mix(1.35, 3.6, spark) * age, cos(uTime * 2.3 + luck.y * 30.0) * 0.12 * age);
      vec4 eye = modelViewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * eye;
      gl_PointSize = clamp(mix(0.62 * (1.0 - 0.72 * age), 0.035, spark) * projectionMatrix[1][1] * uHigh * 0.5 / max(-eye.z, 0.1), 1.0, 200.0);
      vTint = vec4(mix(mix(vec3(1.5, 0.8, 0.25), vec3(1.0, 0.2, 0.03), smoothstep(0.1, 0.8, age)) * 0.3, vec3(1.6, 0.7, 0.2), spark), smoothstep(1.0, 0.6, age) * smoothstep(0.0, 0.1, age));
    }`,
  fragmentShader: /* glsl */ `varying vec4 vTint; void main() { float d = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4(vTint.rgb * vTint.a * pow(max(1.0 - d, 0.0), 1.5), 1.0); }`,
})
const sparks = (fire: Vec3) => {
  const at = new Float32Array(COUNT * 3), luck = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) { at.set(fire, i * 3); luck.set([chance(i), chance(i + 300), chance(i + 700)], i * 3) }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)).setAttribute('luck', new BufferAttribute(luck, 3))
}

/** Logs in the open that burn from dusk on. `at` must stay the same. */
export function Fire({ at }: { at: Vec3 }) {
  const points = useRef<Points>(null), geometry = useMemo(() => sparks(at), [at])
  useFrame(() => { if (points.current) points.current.visible = bayUniforms.uNight.value > 0.05 })
  return <points ref={points} geometry={geometry} material={flames} onBeforeRender={sizeSparkle} frustumCulled={false} visible={false} />
}
