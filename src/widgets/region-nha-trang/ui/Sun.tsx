import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { DirectionalLight } from 'three'
import { playerView } from '@/entities/player'
import { bayUniforms } from '../shaders/common'

const RANGE = 32, TEXEL = (RANGE * 2) / 1024, AWAY = 90

/** Sunlight whose shadow covers the surroundings of the player and moves along. */
export function Sun() {
  const light = useRef<DirectionalLight>(null)
  useFrame(() => {
    if (!light.current) return
    // Moving in whole shadow pixels keeps the edges from crawling.
    const snap = (value: number) => Math.round(value / TEXEL / 8) * TEXEL * 8
    const { x, y, z } = playerView.position, { target, position } = light.current
    target.position.set(snap(x), snap(y), snap(z))
    target.updateMatrixWorld()
    position.copy(bayUniforms.uSun.value).multiplyScalar(AWAY).add(target.position)
  })
  return (
    <directionalLight ref={light} color="#ffe6bd" intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.06} shadow-bias={-0.0006}>
      <orthographicCamera attach="shadow-camera" args={[-RANGE, RANGE, RANGE, -RANGE, 1, 200]} />
    </directionalLight>
  )
}
