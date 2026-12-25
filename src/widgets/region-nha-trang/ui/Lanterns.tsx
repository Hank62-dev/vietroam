import { PoolLights } from '@/features/daylight'
import { LAYER } from '@/shared/config/scene'
import { PaperLanterns } from '@/shared/nature/PaperLanterns'
import { LANTERNS, POOLS } from '../lib/lanterns'

/** Lanterns over the food stalls and the night market, and the light of the town. */
export const Lanterns = () => (
  <>
    <group name={LAYER.modern}><PaperLanterns lanterns={LANTERNS} /></group>
    {/* Not in the group: the number of lights must not change. */}
    <PoolLights pools={POOLS} />
  </>
)
