import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import type { Camera, Mesh, Scene, WebGLRenderer } from 'three'
import { Cabins } from '@/features/ride-cable-car'
import { gameClock } from '@/shared/lib/game-clock'
import { createFarIslandGeometry } from '../lib/land-geometry'
import { CABLE, PLATFORMS } from '../lib/layout'
import { createSeaGeometry } from '../lib/sea-geometry'
import { nhaTrangLand } from '../lib/world-shape'
import { bayUniforms } from '../shaders/common'
import { createSkyMaterial } from '../shaders/sky'
import { createWaterMaterial } from '../shaders/water'
import { Daylight } from './Daylight'
import { Greybox } from './Greybox'
import { Lanterns } from './Lanterns'
import { Palms } from './Palms'
import { People } from './People'

const FAR_ISLANDS = [
  { size: [520, 220, 95], seed: 9.4, position: [-520, 0, -1350] },
  { size: [190, 90, 34], seed: 5.7, position: [-190, 0, -900] },
] as const

/** The sea reaches to the horizon of whatever camera is looking: the player's, a photo, or a drawing. */
function centreOnCamera(this: Mesh, _: WebGLRenderer, __: Scene, camera: Camera) {
  const { elements } = camera.matrixWorld
  this.matrixWorld.makeTranslation(elements[12]!, 0, elements[14]!)
}

/** Nha Trang bay. Everything is made by code; no model is downloaded. */
export function NhaTrangBay() {
  const seaGeometry = useMemo(() => createSeaGeometry(), [])
  const skyMaterial = useMemo(() => createSkyMaterial(), []), waterMaterial = useMemo(() => createWaterMaterial(), [])
  const islands = useMemo(() => FAR_ISLANDS.map(({ size: [width, depth, height], seed }) => createFarIslandGeometry(width, depth, height, seed)), [])

  useFrame(() => { bayUniforms.uTime.value = gameClock.elapsed })

  return (
    <>
      <Daylight />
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
      <People />
      <Lanterns />
      <Cabins loop={CABLE} platforms={PLATFORMS} />
      <mesh onBeforeRender={centreOnCamera} matrixAutoUpdate={false} geometry={seaGeometry} material={waterMaterial} frustumCulled={false} />
    </>
  )
}
