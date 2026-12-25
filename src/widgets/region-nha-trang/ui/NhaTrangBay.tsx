import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo } from 'react'
import type { Camera, Mesh, Scene, WebGLRenderer } from 'three'
import { useQuality } from '@/entities/settings'
import { Cabins } from '@/features/ride-cable-car'
import { withDetail } from '@/shared/lib/detail'
import { gameClock } from '@/shared/lib/game-clock'
import { strips } from '@/shared/lib/mesh-kit'
import { createFarIslandGeometry, createHonTreGeometry, createMainlandGeometry } from '../lib/land-geometry'
import { darkness } from '../lib/aquarium'
import { CABLE, JOURNAL_SPOT, PLATFORMS } from '../lib/layout'
import { createSeaGeometry } from '../lib/sea-geometry'
import { nhaTrangLand } from '../lib/world-shape'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { createSkyMaterial } from '@/shared/nature/shaders/sky'
import { landMaterial } from '@/shared/nature/shaders/surface'
import { createWaterMaterial } from '@/shared/nature/shaders/water'
import { Aquarium } from './Aquarium'
import { Boats } from './Boats'
import { Camp } from './Camp'
import { Daylight } from '@/features/daylight'
import { Forest } from './Forest'
import { Gardens } from './Gardens'
import { Lanterns } from './Lanterns'
import { Meals } from './Meals'
import { OldJournal } from '@/features/interact'
import { People } from './People'
import { Greenery } from './Plants'
import { Scenery } from './Scenery'
import { Chairs } from './Things'

const FAR_ISLANDS = [
  { size: [520, 220, 95], seed: 9.4, position: [-520, 0, -1350] },
  { size: [190, 90, 34], seed: 5.7, position: [-190, 0, -900] },
] as const

/** The sea reaches to the horizon of whatever camera is looking: the player's, a photo, or a drawing. */
function centreOnCamera(this: Mesh, _: WebGLRenderer, __: Scene, camera: Camera) {
  const { elements } = camera.matrixWorld
  this.matrixWorld.makeTranslation(elements[12]!, 0, elements[14]!)
}

/** Nha Trang bay. The world is built by code and covered with photographed surfaces. */
export function NhaTrangBay() {
  const land = useMemo(() => {
    const rough = strips(createMainlandGeometry(3), 150)
    return [...strips(nhaTrangLand.mainland, 150).map((near, i) => withDetail(`mainland ${i}`, near, rough[i]!, landMaterial, 330)), withDetail('hon tre', nhaTrangLand.honTre, createHonTreGeometry(2), landMaterial, 500)]
  }, [])
  const low = useQuality() === 'low', seaGeometry = useMemo(() => createSeaGeometry(low ? 130 : 240), [low])
  const skyMaterial = useMemo(() => createSkyMaterial(), []), waterMaterial = useMemo(() => createWaterMaterial(), [])
  const islands = useMemo(() => FAR_ISLANDS.map(({ size: [width, depth, height], seed }) => createFarIslandGeometry(width, depth, height, seed)), [])

  useFrame(() => { bayUniforms.uTime.value = gameClock.elapsed })

  return (
    <>
      <Daylight darkness={darkness} />
      {/* After everything solid: most of the sky is hidden behind it. */}
      <mesh material={skyMaterial} frustumCulled={false} renderOrder={1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      {land.map((piece) => <primitive key={piece.name} object={piece} />)}
      <mesh geometry={nhaTrangLand.seaBed} material={landMaterial} receiveShadow />
      {FAR_ISLANDS.map(({ position }, i) => (
        <mesh key={i} geometry={islands[i]} position={position} material={landMaterial} />
      ))}
      <Scenery />
      <Forest />
      <Boats />
      <Camp />
      <Aquarium />
      <Gardens />
      <Greenery />
      <OldJournal at={JOURNAL_SPOT} />
      <Suspense><Chairs /></Suspense>
      <Meals />
      <People />
      <Lanterns />
      <Cabins loop={CABLE} platforms={PLATFORMS} />
      <mesh onBeforeRender={centreOnCamera} matrixAutoUpdate={false} geometry={seaGeometry} material={waterMaterial} frustumCulled={false} />
    </>
  )
}
