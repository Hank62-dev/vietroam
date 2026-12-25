import type { SoundMap } from '@/shared/lib/world'
import { insideCave } from './cave'
import { groundHeight, offShore, onSand } from './terrain'

/** What the ground and the air sound like in the bay. It is calm: the water only laps. */
export const soundMap: SoundMap = {
  ground(x, y, z) {
    if (y < 0.12) return 'water'
    if (offShore(x, z) > 0 || y > groundHeight(x, z) + 0.09) return 'hard'
    return onSand(x, z) ? 'sand' : 'grass'
  },
  sea(x, y, z) { return insideCave(x, y + 1, z) > 0 ? 0.03 : 0.05 + 0.5 * Math.exp(-Math.max(-offShore(x, z), 0) / 24) * Math.exp(-Math.max(y - 3, 0) / 16) },
  inside: (x, y, z) => insideCave(x, y + 1, z) > 0.5,
}
