import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { Color, Object3D, ShaderMaterial, type InstancedMesh } from 'three'
import { playerView } from '@/entities/player'
import { LAYER } from '@/shared/config/scene'
import { LANTERNS, poolLights, POOLS } from '../lib/lanterns'
import { bayUniforms } from '../shaders/common'

/** Real lights are expensive, so three of them move to wherever the player is. */
const LIGHTS = 3
const near = POOLS.map((pool) => ({ pool, away: 0 }))

/** Paper on ribs around a small lamp: brightest where one looks straight at it. */
const paper = new ShaderMaterial({
  uniforms: bayUniforms,
  vertexShader: /* glsl */ `varying vec3 vRound, vPaint, vSide; varying float vFacing;
    void main() {
      vRound = position * 2.0; vPaint = instanceColor;
      vec3 out_ = normalize(mat3(modelMatrix) * normal), at = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
      vSide = out_; vFacing = max(dot(out_, normalize(cameraPosition - at)), 0.0);
      gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
    }`,
  fragmentShader: /* glsl */ `varying vec3 vRound, vPaint, vSide; varying float vFacing;
    uniform float uNight; uniform vec3 uSun, uSunColor, uAmbient;
    void main() {
      float width = max(fwidth(vRound.y) * 7.0, 0.001), rib = smoothstep(0.12 + width, 0.12, abs(fract(vRound.y * 7.0) - 0.5)) * (1.0 - smoothstep(0.3, 1.0, width)), cap = step(0.9, abs(vRound.y));
      vec3 paint = mix(vPaint * vPaint, vec3(0.05, 0.03, 0.02), cap), light = uAmbient + uSunColor * max(dot(normalize(vSide), uSun) * 0.6 + 0.4, 0.0);
      float glow = (0.16 + 0.95 * pow(vFacing, 2.0)) * (1.0 - 0.35 * rib) * (1.0 - cap) * (1.15 - 0.35 * vRound.y);
      gl_FragColor = vec4(paint * light * (1.0 - 0.2 * rib) + mix(paint, vec3(1.0, 0.62, 0.25), 0.3 * vFacing) * glow * 1.5 * clamp(uNight * 1.6, 0.0, 1.0), 1.0);
    }`,
})

/** Lanterns over the food stalls and the night market, and the light of the town. They come on by themselves at dusk. */
export function Lanterns() {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const thing = new Object3D(), color = new Color()
    for (const [i, { position, color: name }] of LANTERNS.entries()) {
      thing.position.set(...position)
      thing.scale.set(0.34, 0.4, 0.34)
      thing.updateMatrix()
      mesh.current!.setMatrixAt(i, thing.matrix)
      mesh.current!.setColorAt(i, color.set(name))
    }
    mesh.current!.computeBoundingSphere()
  }, [])
  useFrame(() => {
    const on = Math.min(bayUniforms.uNight.value * 2, 1), { x, z } = playerView.position
    for (const entry of near) entry.away = entry.pool.at[1] < -20 ? Infinity : Math.hypot(entry.pool.at[0] - x, entry.pool.at[2] - z)
    near.sort((a, b) => a.away - b.away)
    for (let i = 0; i < LIGHTS; i++) {
      const light = poolLights[i], { pool, away } = near[i]!
      if (!light) continue
      light.position.set(...pool.at)
      light.color.set(pool.color)
      light.distance = pool.reach
      // Fades with the distance, so that nobody sees a light move to another place.
      light.intensity = pool.power * Math.max(on, pool.indoors ? 0.75 : 0) * Math.min(Math.max((110 - away) / 30, 0), 1)
    }
  })
  return (
    <>
      <group name={LAYER.modern}>
        <instancedMesh ref={mesh} args={[undefined, paper, LANTERNS.length]}><sphereGeometry args={[0.5, 24, 16]} /></instancedMesh>
      </group>
      {/* Not in the group: when the number of lights changes, every shader has to be made again. */}
      {Array.from({ length: LIGHTS }, (_, i) => <pointLight key={i} ref={(light) => { poolLights[i] = light }} decay={1.6} intensity={0} />)}
    </>
  )
}
