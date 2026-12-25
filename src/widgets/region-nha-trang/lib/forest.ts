import { scatter, type Tree } from '@/shared/nature/lib/scatter'
import { LETTERS } from './letters'
import { fromPark, groundHeight, ISLAND, ISLAND_PARK, ISLAND_PLAZA, islandHeight, TOWN } from './terrain'

const { x, z, width, depth } = ISLAND
/** Bare ground around the white letters on the hill. */
const onLetters = (x: number, z: number) => LETTERS.some(({ at }) => Math.abs(x - at[0]) < 11 && z > at[2] - 5 && z < at[2] + 26)
/** Two woods that are never seen from close by at the same time. */
export const WOODS: Tree[][] = [[
  ...scatter(1100, 1, [x - width * 0.47, x + width * 0.47], [z - depth * 0.45, z + depth * 0.45], islandHeight, (y, px, pz) => y > 5 && fromPark(px, pz) > ISLAND_PLAZA.radius + 9 && !onLetters(px, pz)),
  // The slope right behind the park
  ...scatter(420, 5, [ISLAND_PARK.from - 60, ISLAND_PARK.to + 60], [ISLAND_PLAZA.z - 100, ISLAND_PLAZA.z - 40], islandHeight, (y, px, pz) => y > ISLAND_PLAZA.y + 1.5 && fromPark(px, pz) > ISLAND_PLAZA.radius + 4 && !onLetters(px, pz)),
], [
  ...scatter(900, 2, [-420, 440], [165, 285], groundHeight, (y) => y > TOWN + 5),
]]
