import { Suspense, useMemo } from 'react'
import { useQuality } from '@/entities/settings'
import { Camp } from '@/features/camp'
import { Daylight, PoolLights } from '@/features/daylight'
import { Chairs, Flying, Meals, Standing, Talkers } from '@/features/locals'
import { LAYER } from '@/shared/config/scene'
import { withDetail } from '@/shared/lib/detail'
import { strips } from '@/shared/lib/mesh-kit'
import { Birds } from '@/shared/nature/Birds'
import { Grass } from '@/shared/nature/Grass'
import { bush, coconutPalm, fern, shadeTree } from '@/shared/nature/models/foliage'
import { PaperLanterns } from '@/shared/nature/PaperLanterns'
import { Parts } from '@/shared/nature/Parts'
import { Plants } from '@/shared/nature/Plants'
import { landMaterial } from '@/shared/nature/shaders/surface'
import { Signs } from '@/shared/nature/Signs'
import { SkyAndSea } from '@/shared/nature/SkyAndSea'
import { Woods } from '@/shared/nature/Woods'
import { depthInside } from '../lib/cave'
import { BIRDS, KITES, STANDERS } from '../lib/crowd'
import { LANTERNS, POOLS } from '../lib/lights'
import { PEOPLE } from '../lib/people'
import { BUSHES, FERNS, grows, HILL, PALMS, SHADE_TREES } from '../lib/plants'
import { SCENERY } from '../lib/scenery'
import { SIGNS } from '../lib/signs'
import { TABLES } from '../lib/tables'
import { groundHeight } from '../lib/terrain'
import { createIsland, haLongLand } from '../lib/world-shape'
import { Boats } from './Boats'
import { Cave } from './Cave'
import { Karst } from './Karst'

const oneTree = () => shadeTree(3), oneBush = () => bush(4), oneFern = () => fern(7), WOOD = [HILL]

/** Hạ Long bay: Ti Tốp with its crescent beach, the cave on Bồ Hòn, the floating village, and islands to the horizon. */
export function HaLongBay() {
  const low = useQuality() === 'low', land = useMemo(() => { const rough = strips(createIsland(3), 60); return strips(haLongLand.island, 60).map((near, i) => withDetail(`ti top ${i}`, near, rough[i]!, landMaterial, 200)) }, [])
  return (
    <>
      <Daylight darkness={depthInside} />
      {land.map((piece) => <primitive key={piece.name} object={piece} />)}
      <mesh geometry={haLongLand.seaBed} material={landMaterial} />
      <Karst share={low ? 0.35 : 1} />
      <Cave />
      <Parts of={SCENERY} />
      <Woods woods={WOOD} share={low ? 0.5 : 1} />
      <Plants make={coconutPalm} spots={PALMS} />
      <Plants make={oneTree} spots={SHADE_TREES} />
      <Plants make={oneBush} spots={BUSHES} />
      <Plants make={oneFern} spots={FERNS} />
      {!low && <Grass grows={grows} height={groundHeight} />}
      <Suspense><Chairs tables={TABLES} /></Suspense>
      <Meals tables={TABLES} />
      <Camp />
      <group name={LAYER.modern}>
        <Parts of={SCENERY} modern />
        <Signs signs={SIGNS} />
        <Boats />
        <PaperLanterns lanterns={LANTERNS} />
      </group>
      <group name={LAYER.people}>
        <Talkers people={PEOPLE} />
        {STANDERS.map((who, i) => <Standing key={i} who={who} offset={i * 0.77} />)}
      </group>
      <group name={LAYER.people}><Birds flocks={BIRDS} share={low ? 0.6 : 1} /><Flying spots={KITES} /></group>
      <PoolLights pools={POOLS} />
      <SkyAndSea low={low} />
    </>
  )
}
