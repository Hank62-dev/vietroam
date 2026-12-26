import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, BufferAttribute, BufferGeometry, ShaderMaterial, type Points } from 'three'
import { dayClock } from '@/entities/time-of-day'
import { clamp, smoothstep } from '@/shared/lib/math'
import { chance } from '@/shared/nature/models/build'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { bulbPoints, createSparkle, sizeSparkle, type Bulb } from '@/shared/nature/shaders/sparkle'
import { DECK } from './land'
import { BACK, MOUTH, onBack } from './models'

const colours = createSparkle(0.8)
/** Lamps along the tubes. Laid out from left to right and turned afterwards, because the colours run that way. */
const bulbs = () => bulbPoints(BACK.flatMap((joint, i) => ([[1.15, 0.5], [-1.15, 0.5], [0, 1.5]] as const).map(([aside, out]): Bulb => { const [x, y, z] = onBack(joint, aside, out); return { at: [-z, y, x], color: '#ffc02e', turn: i / 30, size: 2.3 } })))

const FIRST = 20.4, LAST = 22, SPARKS = 900
/** Fire and then water, over and over, for as long as the show lasts. Each number goes from 0 to 1. */
export function breathAt(hour: number, time: number) {
  if (hour < FIRST || hour > LAST) return { fire: 0, water: 0 }
  const second = time % 26, burst = (from: number, to: number) => smoothstep(from, from + 0.3, second) * smoothstep(to, to - 0.6, second)
  return { fire: Math.max(burst(0, 2.6), burst(4, 6.6), burst(8, 11.5)), water: burst(14, 23) }
}

const breath = new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 }, uFire: { value: 0 }, uWater: { value: 0 } }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: /* glsl */ `attribute vec3 luck; uniform float uTime, uHigh, uFire, uWater; varying vec4 vTint;
    void main() {
      float wet = step(uFire, uWater), life = mix(1.15, 2.3, wet), age = fract(uTime / life + luck.x), sec = age * life, on = max(uFire, uWater);
      vec2 wide = (luck.yz - 0.5) * mix(2.4 + 9.0 * age, 1.0 + 4.6 * age, wet);
      float far = mix(17.0 * (1.0 - exp(-2.1 * sec)) / 1.2, 12.5 * sec, wet), lift = mix(3.4 * sec * sec + 0.4 * sec, 1.6 * sec - 4.9 * sec * sec, wet);
      vec3 at = position + vec3(wide.x + sin(uTime * 7.0 + luck.x * 40.0) * age * 0.5, lift + wide.y * 0.7, -far);
      vec4 eye = modelViewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * eye;
      float size = mix(0.7 + 3.6 * age, 0.25 + 1.5 * age, wet); gl_PointSize = clamp(size * projectionMatrix[1][1] * uHigh * 0.5 / max(-eye.z, 0.1), 1.0, 240.0);
      vec3 hot = mix(vec3(1.5, 0.85, 0.28), vec3(1.05, 0.24, 0.03), smoothstep(0.05, 0.4, age)); hot = mix(hot, vec3(0.28, 0.03, 0.006), smoothstep(0.45, 1.0, age));
      vTint = vec4(mix(hot * 0.34, vec3(0.32, 0.42, 0.5) * 0.45, wet), on * smoothstep(1.0, 0.7, age) * smoothstep(0.0, 0.03, age));
    }`,
  fragmentShader: /* glsl */ `varying vec4 vTint; void main() { float d = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4(vTint.rgb * vTint.a * pow(max(1.0 - d, 0.0), 1.7), 1.0); }`,
})
const sparks = () => {
  const geometry = new BufferGeometry(), at = new Float32Array(SPARKS * 3), luck = new Float32Array(SPARKS * 3)
  for (let i = 0; i < SPARKS; i++) { at.set(MOUTH, i * 3); luck.set([chance(i), chance(i + 1300), chance(i + 2600)], i * 3) }
  return geometry.setAttribute('position', new BufferAttribute(at, 3)).setAttribute('luck', new BufferAttribute(luck, 3))
}

/** After dark the dragon runs through all colours, and in the evening it breathes fire and water. */
export function DragonShow() {
  const lights = useRef<Points>(null), flames = useRef<Points>(null), along = useMemo(() => bulbs(), []), fire = useMemo(() => sparks(), [])
  useFrame(() => {
    if (!lights.current || !flames.current) return
    const { fire: hot, water } = breathAt(dayClock.hour, bayUniforms.uTime.value)
    lights.current.visible = bayUniforms.uNight.value > 0.02
    flames.current.visible = hot + water > 0.01
    breath.uniforms.uFire!.value = clamp(hot, 0, 1); breath.uniforms.uWater!.value = clamp(water, 0, 1)
  })
  return (
    <>
      <points ref={lights} geometry={along} material={colours} position={[0, DECK, 0]} rotation-y={Math.PI / 2} onBeforeRender={sizeSparkle} visible={false} />
      <points ref={flames} geometry={fire} material={breath} onBeforeRender={sizeSparkle} frustumCulled={false} visible={false} />
    </>
  )
}
