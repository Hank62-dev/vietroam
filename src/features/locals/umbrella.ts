import type { Umbrella } from '@/entities/character'
import { isOpenAbove } from '@/shared/nature/lib/roof-map'
import { chance } from '@/shared/nature/models/build'
import { bayUniforms } from '@/shared/nature/shaders/common'

const KINDS: readonly Umbrella[] = ['du-den', 'du-xanh', 'du-den', 'du-do', 'du-vang']

/** Three of four people have an umbrella with them. The others hurry. */
export const umbrellaOf = (seed: number): Umbrella | null => (chance(seed + 5) < 0.75 ? KINDS[Math.floor(chance(seed + 11) * KINDS.length)]! : null)

/** Whether somebody there would open an umbrella. Each has their own idea of how hard it must rain. */
export const isRainedOn = (seed: number, x: number, y: number, z: number) => bayUniforms.uRain.value > 0.15 + 0.6 * chance(seed + 17) && isOpenAbove(x, y, z) === true
