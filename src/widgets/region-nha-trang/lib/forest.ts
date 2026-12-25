import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { LETTERS } from './letters'
import { fromPark, groundHeight, ISLAND, ISLAND_PARK, ISLAND_PLAZA, islandHeight, TOWN } from './terrain'

export interface Tree { at: Vec3; size: number; shade: number }

/** Crowns scattered over a slope, always in the same places. `keep` says where trees may grow. */
function scatter(count: number, seed: number, [x0, x1]: [number, number], [z0, z1]: [number, number], height: (x: number, z: number) => number, keep: (y: number, x: number, z: number) => boolean) {
  const trees: Tree[] = [], random = (i: number, k: number) => noise2(i * 12.9898 + seed, k * 78.233 + i * 0.37)
  for (let i = 0; trees.length < count && i < count * 6; i++) {
    const x = x0 + (x1 - x0) * ((i * 0.61803) % 1), z = z0 + (z1 - z0) * ((i * 0.754877 + random(i, 1) * 0.2) % 1), y = height(x, z)
    if (keep(y, x, z)) trees.push({ at: [x, y, z], size: 2.6 + random(i, 2) * 3.4, shade: random(i, 3) })
  }
  return trees
}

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
