import type { SoundMap } from '@/shared/lib/world'
import { AQUARIUM } from './aquarium'
import { gardenAt } from './gardens'
import { MUSEUM } from './layout'
import { inPool } from './park'
import { groundHeight, islandHeight, shoreZ } from './terrain'
import { musicAt } from './venues'

const FAR_SIDE = -400
/** Where the water meets Hòn Tre in front of the station. */
const ISLAND_SHORE = -802

/** What the ground and the air sound like around Nha Trang. */
export const soundMap: SoundMap = {
  ground(x, y, z) {
    const land = z < FAR_SIDE ? islandHeight(x, z) : groundHeight(x, z)
    if (y < 0.12 || (z < FAR_SIDE && inPool(x, z))) return 'water'
    if (y > land + 0.09) return 'hard'                              // standing on something that was built
    return z > FAR_SIDE && z < shoreZ(x) + 25 ? 'sand' : 'grass'
  },
  sea(x, y, z) {
    const away = z < FAR_SIDE ? Math.abs(z - ISLAND_SHORE) * 0.7 : Math.max(z - shoreZ(x), 0)
    return 0.06 + 0.94 * Math.exp(-away / 26) * Math.exp(-Math.max(y - 4, 0) / 22)
  },
  music: (x, y, z, night) => musicAt(x, y, z) * (night ? 1 : 0.3),
  inside(x, _, z) {
    const { at, size } = MUSEUM
    if (z < FAR_SIDE) return gardenAt(x, z) !== undefined
    return Math.abs(x - at[0]) < size[0] / 2 && z > at[2] - size[2] / 2 && z < AQUARIUM.at[2] + AQUARIUM.deep
  },
}
