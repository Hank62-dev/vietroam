import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { BLOCKS } from './layout'
import { LOTUS, onLotusSquare } from './lotus'
import { inPark, PARK_BEDS, PARK_TREES } from './park'
import { onVenue } from './venues'
import { groundHeight, shoreZ, TEMPLE_HILL, TOWN } from './terrain'

export interface PlantSpot { at: Vec3; turn: number; scale: number }

const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
const onLand = (x: number, z: number): Vec3 => [x, groundHeight(x, z), z]

/** Along the shops, and around the square on the island. */
export const SHADE_TREES: PlantSpot[] = [
  ...range(17, (i): Vec3 => [-146 + i * 21.5, TOWN, i % 2 ? 56.8 : 58]), ...PARK_TREES,
].map((at, i) => ({ at, turn: i * 1.7, scale: 0.88 + ((i * 7) % 5) * 0.08 }))

/** In the yard of the towers and in front of the museum. */
export const FRANGIPANIS: PlantSpot[] = [...[[-16, -9], [16, -11], [18, 11], [-17, 1], [3, 15]].map(([x, z]) => onLand(TEMPLE_HILL.x + x!, TEMPLE_HILL.z + z!)), [362, TOWN, 60] as Vec3, [418, TOWN, 60] as Vec3].map((at, i) => ({ at, turn: i * 2.1, scale: 1.05 + (i % 3) * 0.15 }))

/** Hedges between promenade and road, 14 m long, and two on the island. */
export const HEDGES = { long: range(11, (i): PlantSpot => ({ at: [-118 + i * 40, TOWN, 43.2], turn: i % 2 ? Math.PI : 0, scale: 1 })), short: PARK_BEDS.map(({ x, z, turn }): PlantSpot => ({ at: inPark(x, z), turn, scale: 1 })),
  // Beds on the lotus square
  beds: [-1, 1].map((side): PlantSpot => ({ at: [LOTUS[0] + side * 7.2, TOWN + 0.02, LOTUS[2] + 8.6], turn: 0, scale: 0.76 })), borders: [-1, 1].map((side): PlantSpot => ({ at: [LOTUS[0] + side * 16.8, TOWN + 0.02, LOTUS[2] - 1], turn: Math.PI / 2, scale: 0.92 })) }

/** Beach morning glory where the sand gets dry. */
export const CREEPERS: PlantSpot[] = range(190, (i) => {
  const patch = Math.floor(i / 7), x = -190 + patch * 15.5 + (noise2(i * 3.1, 7) - 0.5) * 9, z = shoreZ(x) + 21.5 + noise2(i * 5.3, 2) * 5
  return { at: onLand(x, z), turn: noise2(i * 9.7, 4) * 6.28, scale: 0.55 + noise2(i * 2.3, 9) * 0.5 }
}).filter(({ at: [x, , z] }) => !onLotusSquare(x, z) && !onVenue(x, z))

/** The solid things near the ground, cut into squares of 8 m, to find those near a place quickly. */
const SQUARE = 8, squares = new Map<string, [number, number, number, number][]>()
for (const { position: [x, y, z], size: [w, h, d], hidden } of BLOCKS) {
  if (w > 600 || (hidden && y > TOWN + 0.5) || y + h < TOWN - 0.05) continue
  const box: [number, number, number, number] = [x - w / 2 - 0.12, x + w / 2 + 0.12, z - d / 2 - 0.12, z + d / 2 + 0.12]
  for (let a = Math.floor(box[0] / SQUARE); a <= Math.floor(box[1] / SQUARE); a++) for (let b = Math.floor(box[2] / SQUARE); b <= Math.floor(box[3] / SQUARE); b++) {
    const key = `${a} ${b}`, list = squares.get(key)
    if (list) list.push(box); else squares.set(key, [box])
  }
}

/** Whether grass grows here: on the flat land behind the beach, but not under anything that was built. */
export function isLawn(x: number, z: number): boolean {
  if (z < shoreZ(x) + 27.5 || z > 150 || Math.abs(x) > 440) return false
  return !squares.get(`${Math.floor(x / SQUARE)} ${Math.floor(z / SQUARE)}`)?.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1)
}
