import { useMemo } from 'react'
import { useQuality } from '@/entities/settings'
import { LAYER } from '@/shared/config/scene'
import { Copies, type PlantSpot } from '@/shared/nature/Copies'
import { Grass } from '@/shared/nature/Grass'
import { bush, coconutPalm, creeper, frangipani, hedge, shadeTree } from '@/shared/nature/models/foliage'
import { Plants } from '@/shared/nature/Plants'
import { foliageMaterial } from '@/shared/nature/shaders/foliage'
import { PALMS } from '../lib/palms'
import { CREEPERS, FLOWERS, FRANGIPANIS, HEDGES, isLawn, SHADE_TREES, SHRUBS } from '../lib/plants'
import { groundHeight } from '../lib/terrain'

const LONG = [...HEDGES.long, ...HEDGES.borders], SHORT = [...HEDGES.short, ...HEDGES.beds]

const palms = PALMS.map(({ position, turn, scale }): PlantSpot => ({ at: position, turn, scale }))
const TREES = [0, 1].map((k) => ({ make: () => shadeTree(3 + k * 8), spots: SHADE_TREES.filter((_, i) => i % 2 === k) }))
const shrub = () => bush(4), flowers = () => bush(12, true)
const oneFrangipani = () => frangipani(9), longHedge = () => hedge(14, 1, 4), shortHedge = () => hedge(7, 2, 6)

/** Everything that grows, apart from the woods on the hills. */
export function Greenery() {
  const low = useQuality() === 'low', vine = useMemo(() => creeper(), [])
  return (
    <>
      <Plants make={coconutPalm} spots={palms} />
      {TREES.map(({ make, spots }, i) => <Plants key={i} make={make} spots={spots} />)}
      <Plants make={oneFrangipani} spots={FRANGIPANIS} />
      <Plants make={shrub} spots={SHRUBS} />
      <Plants make={flowers} spots={FLOWERS} />
      <Copies geometry={vine} material={foliageMaterial} spots={CREEPERS} shadow={false} />
      <group name={LAYER.modern}>
        <Plants make={longHedge} spots={LONG} />
        <Plants make={shortHedge} spots={SHORT} />
      </group>
      {!low && <Grass grows={isLawn} height={groundHeight} />}
    </>
  )
}
