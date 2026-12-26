import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial } from 'three'
import { chance, range } from '@/shared/nature/models/build'
import { bayUniforms, commonGlsl } from '@/shared/nature/shaders/common'
import { sizeSparkle } from '@/shared/nature/shaders/sparkle'
import { BROW, SPRING } from './land'
import { browAt, CURTAINS, SPOUTS } from './models'

const look = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } as const

/** Falling water: threads that get longer the faster they fall, torn at both sides. `at` holds metres across, metres fallen, and how close the edge is. */
const falling = new ShaderMaterial({
  uniforms: bayUniforms, side: DoubleSide, ...look,
  vertexShader: /* glsl */ `attribute vec3 way; varying vec3 vWay, vWorld; void main() { vWay = way; vWorld = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0); }`,
  fragmentShader: /* glsl */ `
    ${commonGlsl}
    varying vec3 vWay, vWorld;
    void main() {
      // Seconds since this drop left the edge
      float fell = sqrt(max(vWay.y, 0.0) * 0.2039 + 0.02), clock = fell - uTime;
      float wide = noise(vec2(vWay.x * 0.55, clock * 1.3)), threads = noise(vec2(vWay.x * 3.1, clock * 3.4)) * 0.6 + noise(vec2(vWay.x * 8.7 + 9.0, clock * 7.0)) * 0.4;
      float body = smoothstep(0.16, 0.62, threads * 0.75 + wide * 0.45 - 0.08), torn = smoothstep(0.0, 0.5, vWay.z - 0.3 * noise(vec2(vWay.y * 0.4, clock * 2.0 + vWay.x)));
      float cover = clamp(body * torn, 0.0, 1.0) * 0.93;
      vec3 light = mix(vec3(0.36, 0.40, 0.36), vec3(0.88, 0.9, 0.9), body * (0.55 + 0.45 * threads)) * (uSunColor * (0.18 + 0.3 * max(uSun.y, 0.0)) + uAmbient * 0.9);
      vec3 away = vWorld - cameraPosition;
      gl_FragColor = vec4(max(throughAir(light, away, length(away)), 0.0) * cover, cover);
    }`,
})
/** Spray that rises from the foot of the falls and drifts away. */
const spray = new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 } }, ...look,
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

type Row = readonly [x: number, z: number, outX: number, outZ: number, along: number, edge: number]
/** A curtain that falls from each point of a line, bending outwards on its way. */
function curtains(lines: { points: Row[]; top: number; foot: number; throw_: number }[]) {
  const at: number[] = [], way: number[] = [], index: number[] = [], DOWN = 14
  for (const { points, top, foot, throw_ } of lines) {
    const first = at.length / 3
    for (const [x, z, ox, oz, along, edge] of points) for (let k = 0; k <= DOWN; k++) {
      const fell = (k / DOWN) ** 1.5 * (top - foot), out = 0.1 + throw_ * Math.sqrt(fell / (top - foot))
      at.push(x + ox * out, top - fell, z + oz * out); way.push(along, fell, edge)
    }
    for (let i = 0; i + 1 < points.length; i++) for (let k = 0; k < DOWN; k++) { const a = first + i * (DOWN + 1) + k, b = a + DOWN + 1; index.push(a, a + 1, b, b, a + 1, b + 1) }
  }
  const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('way', new BufferAttribute(new Float32Array(way), 3))
  geometry.setIndex(index)
  return geometry
}
const river = () => curtains(CURTAINS.map(([from, to]) => {
  const count = Math.ceil((to - from) * 60) + 2
  return { top: BROW + 0.5, foot: -0.2, throw_: 2.2, points: range(count + 1, (i): Row => { const t = from + ((to - from) * i) / count, [x, z] = browAt(t, 0.9), [ix, iz] = browAt(t, 1.9), along = t * 118; return [x, z, ix - x, iz - z, along, Math.min(i, count - i) * ((to - from) / count) * 60] }) }
}))
/** The water of the spring, out of its five pipes. */
const pipes = () => curtains(SPOUTS.map((z, n) => ({ top: SPRING.y + 1.36, foot: SPRING.y + 0.14, throw_: 0.32, points: [-0.05, 0, 0.05].map((aside, i): Row => [SPRING.x - 2.72, SPRING.z + z + aside, 1, 0, n * 3 + aside * 6, i === 1 ? 2 : 0.5]) })))
const mist = () => {
  const COUNT = 130, at = new Float32Array(COUNT * 3), luck = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) { const [from, to] = CURTAINS[i % CURTAINS.length]!, [x, z] = browAt(from + (to - from) * chance(i + 40), 3); at.set([x, 0, z], i * 3); luck.set([chance(i), chance(i + 200), chance(i + 400)], i * 3) }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)).setAttribute('luck', new BufferAttribute(luck, 3))
}

export function Falls() {
  const [water, spouts, drops] = useMemo(() => [river(), pipes(), mist()], [])
  return (
    <>
      <mesh geometry={water} material={falling} renderOrder={2} frustumCulled={false} />
      <mesh geometry={spouts} material={falling} renderOrder={2} />
      <points geometry={drops} material={spray} renderOrder={3} onBeforeRender={sizeSparkle} frustumCulled={false} />
    </>
  )
}
