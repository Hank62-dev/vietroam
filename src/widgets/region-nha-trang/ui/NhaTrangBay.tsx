import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Mesh } from 'three'
import { gameClock } from '@/shared/lib/game-clock'
import { createFarIslandGeometry } from '../lib/land-geometry'
import { createSeaGeometry } from '../lib/sea-geometry'
import { nhaTrangLand } from '../lib/world-shape'
import { bayUniforms, HAZE_COLOR } from '../shaders/common'
import { createSkyMaterial } from '../shaders/sky'
import { createWaterMaterial } from '../shaders/water'
import { Greybox } from './Greybox'
import { Palms } from './Palms'
import { Sun } from './Sun'

const FAR_ISLANDS = [
  { size: [520, 220, 95], seed: 9.4, position: [-520, 0, -1350] },
  { size: [190, 90, 34], seed: 5.7, position: [-190, 0, -900] },
] as const

/** Nha Trang bay. Everything is made by code; no model is downloaded. */
export function NhaTrangBay() {
  const sea = useRef<Mesh>(null)
  const seaGeometry = useMemo(() => createSeaGeometry(), [])
  const skyMaterial = useMemo(() => createSkyMaterial(), []), waterMaterial = useMemo(() => createWaterMaterial(), [])
  const islands = useMemo(() => FAR_ISLANDS.map(({ size: [width, depth, height], seed }) => createFarIslandGeometry(width, depth, height, seed)), [])

  useFrame(({ camera }) => {
    bayUniforms.uTime.value = gameClock.elapsed
    sea.current?.position.set(camera.position.x, 0, camera.position.z)
  })

  return (
    <>
      <fog attach="fog" args={[HAZE_COLOR, 250, 2600]} />
      <hemisphereLight args={['#cfe6f5', '#c9b083', 1.5]} />
      <Sun />
      <mesh material={skyMaterial} frustumCulled={false} renderOrder={-1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      {[nhaTrangLand.mainland, nhaTrangLand.honTre].map((geometry, i) => (
        <mesh key={i} geometry={geometry} receiveShadow>
          <meshLambertMaterial vertexColors />
        </mesh>
      ))}
      {FAR_ISLANDS.map(({ position }, i) => (
        <mesh key={i} geometry={islands[i]} position={position}>
          <meshLambertMaterial vertexColors />
        </mesh>
      ))}
      <Greybox />
      <Palms />
      <mesh ref={sea} geometry={seaGeometry} material={waterMaterial} frustumCulled={false} />
    </>
  )
}
