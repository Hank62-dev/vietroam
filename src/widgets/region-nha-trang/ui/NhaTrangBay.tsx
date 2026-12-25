import { Suspense, useMemo } from 'react'
import { useQuality } from '@/entities/settings'
import { Cabins } from '@/features/ride-cable-car'
import { withDetail } from '@/shared/lib/detail'
import { strips } from '@/shared/lib/mesh-kit'
import { createFarIslandGeometry, createHonTreGeometry, createMainlandGeometry } from '../lib/land-geometry'
import { darkness } from '../lib/aquarium'
import { CABLE, PLATFORMS } from '../lib/layout'
import { nhaTrangLand } from '../lib/world-shape'
import { landMaterial } from '@/shared/nature/shaders/surface'
import { Aquarium } from './Aquarium'
import { Boats } from './Boats'
import { Camp } from '@/features/camp'
import { Daylight } from '@/features/daylight'
import { Chairs, Meals } from '@/features/locals'
import { SkyAndSea } from '@/shared/nature/SkyAndSea'
import { TABLES } from '../lib/tables'
import { WOODS } from '../lib/forest'
import { Woods } from '@/shared/nature/Woods'
import { Gardens } from './Gardens'
import { Lanterns } from './Lanterns'
import { People } from './People'
import { Greenery } from './Plants'
import { Scenery } from './Scenery'

const PROMENADE = TABLES.filter(({ at }) => at[2] < 50), MARKET = TABLES.filter(({ at }) => at[2] > 50)
const FAR_ISLANDS = [
  { size: [520, 220, 95], seed: 9.4, position: [-520, 0, -1350] },
  { size: [190, 90, 34], seed: 5.7, position: [-190, 0, -900] },
] as const

/** Nha Trang bay. The world is built by code and covered with photographed surfaces. */
export function NhaTrangBay() {
  const land = useMemo(() => {
    const rough = strips(createMainlandGeometry(3), 150)
    return [...strips(nhaTrangLand.mainland, 150).map((near, i) => withDetail(`mainland ${i}`, near, rough[i]!, landMaterial, 330)), withDetail('hon tre', nhaTrangLand.honTre, createHonTreGeometry(2), landMaterial, 500)]
  }, [])
  const low = useQuality() === 'low'
  const islands = useMemo(() => FAR_ISLANDS.map(({ size: [width, depth, height], seed }) => createFarIslandGeometry(width, depth, height, seed)), [])

  return (
    <>
      <Daylight darkness={darkness} />
      {land.map((piece) => <primitive key={piece.name} object={piece} />)}
      <mesh geometry={nhaTrangLand.seaBed} material={landMaterial} receiveShadow />
      {FAR_ISLANDS.map(({ position }, i) => (
        <mesh key={i} geometry={islands[i]} position={position} material={landMaterial} />
      ))}
      <Scenery />
      <Woods woods={WOODS} share={low ? 0.35 : 1} />
      <Boats />
      <Camp />
      <Aquarium />
      <Gardens />
      <Greenery />
      <Suspense><Chairs tables={PROMENADE} /><Chairs tables={MARKET} /></Suspense>
      <Meals tables={TABLES} />
      <People />
      <Lanterns />
      <Cabins loop={CABLE} platforms={PLATFORMS} />
      <SkyAndSea low={low} />
    </>
  )
}
