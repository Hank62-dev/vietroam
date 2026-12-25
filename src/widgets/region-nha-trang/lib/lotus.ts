import type { Vec3 } from '@/shared/lib/world'
import { TOWN } from './terrain'

/** Middle of the Trầm Hương tower. Its square lies between the beach and the promenade. */
export const LOTUS: Vec3 = [-60, TOWN, 20.6]
/** Whether something at this place would stand on the square. */
export const onLotusSquare = (x: number, z: number) => Math.abs(x - LOTUS[0]) < 20 && z > LOTUS[2] - 12.4 && z < 36
