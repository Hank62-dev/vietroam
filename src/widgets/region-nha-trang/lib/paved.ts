import { floorsOf } from '@/shared/nature/lib/paving'
import { SCENERY } from './scenery'
import { groundHeight, islandHeight } from './terrain'
import { nhaTrangShape } from './world-shape'

/** Where floors and squares are drawn a little above the ground. */
const PAVED = ['temple', 'island grounds', 'island square', 'island castle', 'island hotel']

export const pavedShape = { ...nhaTrangShape, blocks: [...nhaTrangShape.blocks, ...SCENERY.flatMap(({ posts }) => posts())], ...floorsOf(SCENERY.filter(({ id }) => PAVED.includes(id)), (x, z) => (z < -400 ? islandHeight(x, z) : groundHeight(x, z))) }
