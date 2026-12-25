import type { Vec3 } from '@/shared/lib/world'
import { ISLAND_PLAZA, islandHeight } from './terrain'

/** The name of the island in white letters on the slope, to be read from the sea. */
export const LETTERS = [...'HÒN TRE'].map((letter, i) => ({ letter, x: ISLAND_PLAZA.x - 4 + (i - 3) * 17, z: ISLAND_PLAZA.z - 88 })).filter(({ letter }) => letter !== ' ').map(({ letter, x, z }): { letter: string; at: Vec3 } => ({ letter, at: [x, islandHeight(x, z) + 7.4, z] }))
