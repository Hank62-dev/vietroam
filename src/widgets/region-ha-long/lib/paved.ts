import { floorsOf } from '@/shared/nature/lib/paving'
import { SCENERY } from './scenery'
import { groundHeight } from './terrain'
import { haLongLand } from './world-shape'

/** With the floors that are drawn a little above the ground. */
export const pavedShape = { ...haLongLand.shape, ...floorsOf(SCENERY, groundHeight, haLongLand.shape.blocks), blocks: [...haLongLand.shape.blocks, ...SCENERY.flatMap(({ posts }) => posts())] }
