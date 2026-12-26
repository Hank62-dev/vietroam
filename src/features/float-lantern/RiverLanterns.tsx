import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, Object3D, ShaderMaterial, type InstancedMesh } from 'three'
import { dayClock } from '@/entities/time-of-day'
import { gameClock } from '@/shared/lib/game-clock'
import { isWithin } from '@/shared/lib/hours'
import { swellAt } from '@/shared/nature/lib/swell'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { FLOAT_HOURS, useLaunched } from './model'

/** Water they drift down, towards +x. */
export interface Reach { from: number; to: number; /** Half its width. */ half: number; /** Lines along the river that stay free, such as piers. */ avoid?: readonly number[] }

const PAPERS = ['#ffb347', '#ff7a4a', '#ffd36b', '#ff8fa8', '#c9e06a', '#fff0c4'], PACE = 0.32, MINE = 12, thing = new Object3D()
const chance = (i: number) => { const s = Math.sin(i * 57.3 + 1.7) * 9301.13; return s - Math.floor(s) }

/** Four paper walls around a small flame: brightest at the bottom, with darker folds at the corners. */
const paper = new ShaderMaterial({
  uniforms: bayUniforms,
  vertexShader: /* glsl */ `varying vec3 vAt, vPaint;
    void main() { vAt = position; vPaint = instanceColor; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `varying vec3 vAt, vPaint; uniform float uTime;
    void main() {
      float flicker = 0.9 + 0.1 * sin(uTime * 9.0 + vPaint.g * 40.0) * sin(uTime * 5.3), low = 1.0 - smoothstep(-0.5, 0.6, vAt.y), fold = smoothstep(0.98, 0.86, min(abs(vAt.x), abs(vAt.z)) * 2.0);
      gl_FragColor = vec4(vPaint * vPaint * (0.55 + 1.7 * low) * mix(0.55, 1.0, fold) * flicker + vec3(0.9, 0.4, 0.08) * low * low * 0.6, 1.0);
    }`,
})
/** The light around each on the water. */
const shine = new ShaderMaterial({
  uniforms: bayUniforms, transparent: true, depthWrite: false, blending: AdditiveBlending,
  vertexShader: /* glsl */ `varying vec2 vAt; varying vec3 vPaint;
    void main() { vAt = uv * 2.0 - 1.0; vPaint = instanceColor; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `varying vec2 vAt; varying vec3 vPaint; uniform float uTime;
    void main() {
      float away = length(vAt), ripple = 0.75 + 0.25 * sin(away * 22.0 - uTime * 2.4);
      gl_FragColor = vec4(vPaint * vPaint * vec3(1.0, 0.75, 0.45) * pow(max(1.0 - away, 0.0), 2.2) * ripple * 1.3, 1.0);
    }`,
})

/** Paper lanterns that people let float down the river in the evening, the player among them. */
export function RiverLanterns({ reach, count }: { reach: Reach; count: number }) {
  const walls = useRef<InstancedMesh>(null), glow = useRef<InstancedMesh>(null), all = count + MINE
  const afloat = useMemo(() => Array.from({ length: count }, (_, i) => {
    let z = 0
    for (let k = 0; k < 9; k++) { z = (chance(i * 3 + k * 101) * 2 - 1) * reach.half; if (!reach.avoid?.some((line) => Math.abs(line - z) < 1.2)) break }
    return { start: chance(i * 7 + 2), z, turn: chance(i + 5) * 6.3 }
  }), [count, reach])
  useLayoutEffect(() => {
    const color = new Color()
    for (let i = 0; i < all; i++) for (const mesh of [walls.current!, glow.current!]) mesh.setColorAt(i, color.set(PAPERS[i % PAPERS.length]!))
  }, [all])
  useFrame(() => {
    const paperWalls = walls.current!, pools = glow.current!, now = gameClock.elapsed, out = isWithin(dayClock.hour, FLOAT_HOURS)
    paperWalls.visible = pools.visible = out
    if (!out) return
    const { launched } = useLaunched.getState(), long = reach.to - reach.from
    for (let i = 0; i < all; i++) {
      const mine = launched[i - count], some = afloat[i]
      let x = 0, z = 0, size = 0, turn = 0
      if (some) {
        const along = (some.start * long + now * PACE) % long
        x = reach.from + along; z = some.z + Math.sin(now * 0.05 + some.turn) * 0.8; turn = some.turn + now * 0.04; size = Math.min(along / 4, (long - along) / 4, 1)
      } else if (mine) {
        const age = now - mine.since, drift = age * PACE * Math.min(age / 8, 1)
        x = mine.x + drift; z = mine.z + (z - mine.z) * Math.min(age / 90, 0.6) + Math.sin(age * 0.2) * 0.25; turn = age * 0.1; size = Math.min(age / 0.6, 1, Math.max((reach.to - x) / 4, 0))
      }
      const y = swellAt(x, z, bayUniforms.uTime.value)
      thing.rotation.set(0, turn, 0); thing.position.set(x, y + 0.15, z); thing.scale.set(0.3, 0.3, 0.3).multiplyScalar(size); thing.updateMatrix(); paperWalls.setMatrixAt(i, thing.matrix)
      thing.rotation.set(-Math.PI / 2, 0, 0); thing.position.y = y + 0.1; thing.scale.setScalar(2.6 * size); thing.updateMatrix(); pools.setMatrixAt(i, thing.matrix)
    }
    paperWalls.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <instancedMesh ref={glow} args={[undefined, shine, all]} frustumCulled={false} visible={false}><planeGeometry /></instancedMesh>
      <instancedMesh ref={walls} args={[undefined, paper, all]} frustumCulled={false} visible={false}><boxGeometry /></instancedMesh>
    </>
  )
}
