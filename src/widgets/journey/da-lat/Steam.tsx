import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, ShaderMaterial, type Points } from 'three'
import { chance } from '@/shared/nature/models/build'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { sizeSparkle } from '@/shared/nature/shaders/sparkle'
import { CHIMNEY } from './models'

const COUNT = 46, blow = { value: 0 }
const steam = new ShaderMaterial({
  uniforms: { ...bayUniforms, uHigh: { value: 600 }, uBlow: blow }, transparent: true, depthWrite: false,
  vertexShader: /* glsl */ `attribute vec3 luck; uniform float uTime, uHigh, uBlow; varying float vThick;
    void main() {
      float age = fract(uTime / 3.4 + luck.x), busy = min(abs(uBlow) / 3.0, 1.0);
      vec3 at = position + vec3(-uBlow * age * 2.3 + (luck.y - 0.5) * age, 0.2 + age * (1.6 + 1.6 * busy), (luck.z - 0.5) * 1.3 * age);
      vec4 eye = modelViewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * eye;
      gl_PointSize = clamp((0.35 + 1.9 * age) * projectionMatrix[1][1] * uHigh * 0.5 / max(-eye.z, 0.1), 1.0, 260.0);
      vThick = (0.1 + 0.3 * busy) * smoothstep(0.0, 0.08, age) * (1.0 - age);
    }`,
  fragmentShader: /* glsl */ `uniform float uDay; varying float vThick; void main() { float d = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4(vec3(0.9, 0.92, 0.95) * (0.12 + 0.88 * uDay), vThick * smoothstep(1.0, 0.1, d)); }`,
})
const puffs = () => {
  const at = new Float32Array(COUNT * 3), luck = new Float32Array(COUNT * 3)
  for (let i = 0; i < COUNT; i++) { at.set(CHIMNEY, i * 3); luck.set([chance(i), chance(i + 300), chance(i + 700)], i * 3) }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(at, 3)).setAttribute('luck', new BufferAttribute(luck, 3))
}

/** Steam from the chimney, left behind by a moving engine. */
export function Steam() {
  const points = useRef<Points>(null), geometry = useMemo(() => puffs(), [])
  useFrame(() => { blow.value = Number(points.current?.parent?.userData.speed ?? 0) })
  return <points ref={points} geometry={geometry} material={steam} onBeforeRender={sizeSparkle} frustumCulled={false} />
}
