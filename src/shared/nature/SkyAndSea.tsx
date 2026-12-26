import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import type { Camera, Mesh, Scene, WebGLRenderer } from 'three'
import { gameClock } from '@/shared/lib/game-clock'
import { AIRY } from './lib/roof-map'
import { createSeaGeometry } from './lib/sea-geometry'
import { bayUniforms } from './shaders/common'
import { createSkyMaterial } from './shaders/sky'
import { createWaterMaterial } from './shaders/water'

/** The sea reaches to the horizon of whatever camera is looking: the player's, a photo, or a drawing. */
function centreOnCamera(this: Mesh, _: WebGLRenderer, __: Scene, camera: Camera) {
  const { elements } = camera.matrixWorld
  this.matrixWorld.makeTranslation(elements[12]!, 0, elements[14]!)
}

/** The same sky and the same water for every place by the sea. What makes them different is in lib/place.ts. */
export function SkyAndSea({ low }: { low: boolean }) {
  const seaGeometry = useMemo(() => createSeaGeometry(low ? 130 : 240), [low]), skyMaterial = useMemo(() => createSkyMaterial(), []), waterMaterial = useMemo(() => createWaterMaterial(), [])
  useFrame(() => { bayUniforms.uTime.value = gameClock.elapsed })
  return (
    <>
      {/* After everything solid: most of the sky is hidden behind it. */}
      <mesh name={AIRY} material={skyMaterial} frustumCulled={false} renderOrder={1}>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      <mesh onBeforeRender={centreOnCamera} matrixAutoUpdate={false} geometry={seaGeometry} material={waterMaterial} frustumCulled={false} />
    </>
  )
}
