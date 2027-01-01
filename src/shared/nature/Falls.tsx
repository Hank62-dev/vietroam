import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, ShaderMaterial } from 'three'
import { curtains, falling, WATERY } from './lib/curtain'
import { chance } from './models/build'
import { bayUniforms, commonGlsl } from './shaders/common'
import { sizeSparkle } from './shaders/sparkle'

/** Spray that rises from the foot of falls and drifts away to the south. */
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
const mist = (spots: readonly (readonly [x: number, y: number, z: number])[]) => new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(spots.flat()), 3)).setAttribute('luck', new BufferAttribute(new Float32Array(spots.flatMap((_, i) => [chance(i), chance(i + 200), chance(i + 400)])), 3))

/** Curtains of falling water, and the spray that comes up where they land. Both are made once. */
export function Falls({ lines, foot }: { lines: () => Parameters<typeof curtains>[0]; foot: () => (readonly [x: number, y: number, z: number])[] }) {
  const [water, drops] = useMemo(() => [curtains(lines()), mist(foot())], [lines, foot])
  return (
    <>
      <mesh geometry={water} material={falling} renderOrder={2} frustumCulled={false} />
      <points geometry={drops} material={spray} renderOrder={3} onBeforeRender={sizeSparkle} frustumCulled={false} />
    </>
  )
}
