import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { range } from '@/shared/nature/models/build'
import { createLand, wayAt } from '../kit/land'

// -z is north. The lake lies in the middle with a road around it, the old quarter in the north, and the Temple of Literature in the west. In the city they are 2 km apart.

export const CITY = 1.3
/** Ngọc Sơn, the island of the temple; the islet of the turtle tower; the well in the Temple of Literature. */
export const JADE = { x: -2, z: -62, r: 15 }, TURTLE = { x: 4, z: 40, r: 7.5 }, WELL = { x: -138, z: 0, half: 8.5 }

/** The shore, `out` metres further from the lake. */
export const ringAround = (out: number, count = 64): Vec3[] => range(count, (i): Vec3 => { const a = (i / count) * Math.PI * 2, bend = 1.6 * Math.sin(a * 3 + 1) + 1.1 * Math.sin(a * 5); return [Math.cos(a) * (50 + out + bend), CITY, Math.sin(a) * (98 + out + bend)] })
const shore = ringAround(0, 96), edge = wayAt([...shore, shore[0]!])
const offShore = (x: number, z: number) => {
  const well = WELL.half - Math.max(Math.abs(x - WELL.x), Math.abs(z - WELL.z))
  if (x < -66) return Math.max(well, -40)
  const a = Math.atan2(z / 98, x / 50), bend = 1.6 * Math.sin(a * 3 + 1) + 1.1 * Math.sin(a * 5), inside = Math.hypot(x / (50 + bend), z / (98 + bend)) < 1
  return Math.max(Math.min((inside ? 1 : -1) * edge(x, z).away, Math.hypot(x - JADE.x, z - JADE.z) - JADE.r, Math.hypot(x - TURTLE.x, z - TURTLE.z) - TURTLE.r), well)
}

/** Middle of the road around the lake. */
export const ROAD = { x: 74, z: 122, half: 5 }
export const LITERATURE = { x: -138, west: -176, east: -100, north: -64, south: 62 }
export const inLiterature = (x: number, z: number, margin = 0) => x > LITERATURE.west - margin && x < LITERATURE.east + margin && z > LITERATURE.north - margin && z < LITERATURE.south + margin
const LAWN = '#6f8f45', EARTH = '#8d8373', MUD = '#5c5844'
const shorePath = wayAt([...ringAround(5.2), ringAround(5.2)[0]!])
export const onShorePath = (x: number, z: number) => shorePath(x, z).away < 2.3
/** Between the lake and its road, and in the courts of the temple, away from their paths. */
export const onLawn = (x: number, z: number) => {
  if (inLiterature(x, z, -2)) return Math.abs(x - LITERATURE.x) > 3.2 && Math.abs(x - LITERATURE.x) < 34 && ((z > 27 && z < 56) || (z < -24 && z > -34 && Math.abs(x - LITERATURE.x) > 6))
  if (Math.hypot(x - JADE.x, z - JADE.z) < JADE.r - 1.6) return true
  return Math.abs(x) < ROAD.x - ROAD.half - 3.4 && Math.abs(z) < ROAD.z - ROAD.half - 3.4 && offShore(x, z) < -1.4 && shorePath(x, z).away > 2.4 && !(x > 44 && Math.abs(z + 58) < 4)
}

export const land = createLand({
  middle: [0, 0], half: 190, cell: 2, far: 1500, bed: 1.9, bank: 0.7, offShore, dry: () => CITY, calm: 0.05, surf: 0, murk: 0.75, swallows: [0.8, 0.34, 0.75],
  shallows: [0.034, 0.064, 0.022], deep: [0.026, 0.052, 0.02], haze: [0.0009, 0.00098, 0.00112], underWater: [0.03, 0.08, 0.03],
  paint: (x, _, z, off) => (off > -0.5 ? MUD : onLawn(x, z) ? LAWN : noise2(x * 0.1, z * 0.1) > 0.9 ? LAWN : EARTH),
})
