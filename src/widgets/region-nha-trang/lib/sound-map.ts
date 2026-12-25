import type { SoundMap } from '@/shared/lib/world'
import { MUSEUM } from './layout'
import { groundHeight, islandHeight, shoreZ } from './terrain'

const FAR_SIDE = -400
/** Where the water meets Hòn Tre in front of the station. */
const ISLAND_SHORE = -802

/** What the ground and the air sound like around Nha Trang. */
export const soundMap: SoundMap = {
  ground(x, y, z) {
    const land = z < FAR_SIDE ? islandHeight(x, z) : groundHeight(x, z)
    if (y < 0.12) return 'water'
    if (y > land + 0.09) return 'hard'                              // standing on something that was built
    return z > FAR_SIDE && z < shoreZ(x) + 25 ? 'sand' : 'grass'
  },
  sea(x, y, z) {
    const away = z < FAR_SIDE ? Math.abs(z - ISLAND_SHORE) * 0.7 : Math.max(z - shoreZ(x), 0)
    return 0.06 + 0.94 * Math.exp(-away / 26) * Math.exp(-Math.max(y - 4, 0) / 22)
  },
  inside(x, _, z) {
    const { at, size } = MUSEUM
    return Math.abs(x - at[0]) < size[0] / 2 && Math.abs(z - at[2]) < size[2] / 2
  },
}
