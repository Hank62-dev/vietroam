import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { gameClock } from '@/shared/lib/game-clock'
import { createBeachGeometry, createIslandGeometry } from '../lib/land-geometry'
import { createSeaGeometry } from '../lib/sea-geometry'
import { bayUniforms, HAZE_COLOR } from '../shaders/common'
import { createSkyMaterial } from '../shaders/sky'
import { createWaterMaterial } from '../shaders/water'
import { Palms } from './Palms'

const ISLANDS = [
  { size: [420, 150, 74], seed: 3.1, position: [120, 0, -430] },
  { size: [260, 110, 40], seed: 9.4, position: [-330, 0, -620] },
  { size: [120, 60, 24], seed: 5.7, position: [-110, 0, -390] },
] as const

const SUN = bayUniforms.uSun.value.clone().multiplyScalar(100).toArray()

/** The bay seen from Trần Phú beach. Everything is made by code; no model is downloaded. */
export function NhaTrangBay() {
  const sea = useMemo(() => createSeaGeometry(), []), beach = useMemo(() => createBeachGeometry(), [])
  const skyMaterial = useMemo(() => createSkyMaterial(), []), waterMaterial = useMemo(() => createWaterMaterial(), [])
  const islands = useMemo(() => ISLANDS.map(({ size: [width, depth, height], seed }) => createIslandGeometry(width, depth, height, seed)), [])

  useFrame(() => { bayUniforms.uTime.value = gameClock.elapsed })

  return (
    <>
      <fog attach="fog" args={[HAZE_COLOR, 150, 1700]} />
      <hemisphereLight args={['#cfe6f5', '#c9b083', 1.5]} />
      <directionalLight position={SUN} color="#ffe6bd" intensity={2.6} />
      <mesh material={skyMaterial} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      <mesh geometry={beach}>
        <meshLambertMaterial vertexColors />
      </mesh>
      {ISLANDS.map(({ position }, i) => (
        <mesh key={i} geometry={islands[i]} position={position}>
          <meshLambertMaterial vertexColors />
        </mesh>
      ))}
      <Palms />
      <mesh geometry={sea} material={waterMaterial} frustumCulled={false} />
    </>
  )
}
