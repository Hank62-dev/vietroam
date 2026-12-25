import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, MeshBasicMaterial, Object3D, ShaderMaterial, type InstancedMesh, type PointLight } from 'three'
import { playerView } from '@/entities/player'
import { LAYER } from '@/shared/config/scene'
import { LANTERNS, POOLS } from '../lib/lanterns'
import { LAMPS } from '../lib/scenery'
import { bayUniforms } from '../shaders/common'

const paper = new MeshBasicMaterial(), dark = new Color('#6b5a48'), lit = new Color('#ffffff')
/** Real lights are expensive, so three of them move to wherever the player is. */
const LIGHTS = 3
const near = POOLS.map((pool) => ({ pool, away: 0 }))

/** Light on the ground below a street lamp, painted instead of computed. */
const createHalo = () => new ShaderMaterial({
  uniforms: { uNight: bayUniforms.uNight }, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform float uNight; varying vec2 vUv;
    void main() {
      float edge = 1.0 - min(length(vUv - 0.5) * 2.0, 1.0);
      gl_FragColor = vec4(vec3(1.0, 0.74, 0.42) * edge * edge * uNight * 0.5, 1.0);
      #include <colorspace_fragment>
    }`,
})

/** Lanterns over the food stalls and the night market, and the light of the town. They come on by themselves at dusk. */
export function Lanterns() {
  const mesh = useRef<InstancedMesh>(null), halos = useRef<InstancedMesh>(null), lights = useRef<(PointLight | null)[]>([]), halo = useMemo(() => createHalo(), [])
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
    thing.rotation.x = -Math.PI / 2
    thing.scale.setScalar(1)
    for (const [i, [x, y, z]] of LAMPS.entries()) {
      thing.position.set(x, y + 0.07, z)
      thing.updateMatrix()
      halos.current!.setMatrixAt(i, thing.matrix)
    }
    halos.current!.computeBoundingSphere()
  }, [])
  useFrame(() => {
    const on = Math.min(bayUniforms.uNight.value * 2, 1), { x, z } = playerView.position
    paper.color.lerpColors(dark, lit, on).multiplyScalar(1 + on * 0.9)
    halos.current!.visible = on > 0
    for (const entry of near) entry.away = Math.hypot(entry.pool.at[0] - x, entry.pool.at[2] - z)
    near.sort((a, b) => a.away - b.away)
    for (let i = 0; i < LIGHTS; i++) {
      const light = lights.current[i], { pool, away } = near[i]!
      if (!light) continue
      light.position.set(...pool.at)
      light.color.set(pool.color)
      light.distance = pool.reach
      // Fades with the distance, so that nobody sees a light move to another place.
      light.intensity = pool.power * Math.max(on, pool.indoors ? 0.75 : 0) * Math.min(Math.max((110 - away) / 30, 0), 1)
    }
  })
  return (
    <group name={LAYER.modern}>
      <instancedMesh ref={mesh} args={[undefined, paper, LANTERNS.length]}><sphereGeometry args={[0.5, 12, 8]} /></instancedMesh>
      <instancedMesh ref={halos} args={[undefined, halo, LAMPS.length]} renderOrder={1}><planeGeometry args={[11, 11]} /></instancedMesh>
      {Array.from({ length: LIGHTS }, (_, i) => <pointLight key={i} ref={(light) => { lights.current[i] = light }} decay={1.6} intensity={0} />)}
    </group>
  )
}
