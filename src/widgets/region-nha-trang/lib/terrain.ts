import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { fbm2 } from '@/shared/lib/noise'

// World axes: x runs along the beach (-x is north), -z is out to sea, 1 unit = 1 metre. The sea is at y = 0.

/** Height of the flat town behind the beach. */
export const TOWN = 2.7

export const TEMPLE_HILL = { x: -330, z: 68, top: 18, foot: 45, height: 10 }
export const ISLAND = { x: 270, z: -960, width: 640, depth: 300, height: 150, seed: 3.1 }
/** Flat land on Hòn Tre where the cable car arrives. */
export const ISLAND_PLAZA = { x: 270, z: -862, radius: 55, y: 4 }
/** The flat strip along the shore on both sides of the plaza, with the amusement park. */
export const ISLAND_PARK = { from: 165, to: 425 }
/** Metres from the middle line of that strip. */
export const fromPark = (x: number, z: number) => Math.hypot(x - clamp(x, ISLAND_PARK.from, ISLAND_PARK.to), z - ISLAND_PLAZA.z)

// The next two formulas are repeated in shaders/water.ts.

/** Where the water meets the sand. */
export const shoreZ = (x: number) => 5 * Math.sin(x * 0.021) + 2.5 * Math.sin(x * 0.057 + 1.3)

/** Metres inside the river Cái; negative on its banks. */
export const riverInside = (x: number, z: number) => 14 - Math.abs(x + 210 - 6 * Math.sin(z * 0.03))

export function groundHeight(x: number, z: number): number {
  const sea = shoreZ(x) - z, river = riverInside(x, z)
  if (sea > 0 || river > 0) return Math.max(Math.min(-Math.max(sea, 0) * 0.09, -Math.max(river, 0) * 0.15), -8)

  const beach = 1 - (1 - clamp(-sea / 26, 0, 1)) ** 2, bank = 1 - Math.exp(river * 0.15)
  let y = TOWN * Math.min(beach, bank)
  y += 0.25 * fbm2(x * 0.12, z * 0.12) * Math.min(-sea / 12, 1) * (1 - smoothstep(14, 24, -sea)) * bank
  y += TEMPLE_HILL.height * smoothstep(TEMPLE_HILL.foot, TEMPLE_HILL.top, Math.hypot(x - TEMPLE_HILL.x, z - TEMPLE_HILL.z))
  // Hills behind the town close the view inland.
  return y + smoothstep(150, 290, z) * 90 * fbm2(x * 0.009 + 4, z * 0.009, 4) * bank
}

/** A forested island: tallest in the middle, sinking below the sea at its edges. Coordinates start at its centre. */
export function moundHeight(x: number, z: number, width: number, depth: number, height: number, seed: number): number {
  const u = x / (width / 2), v = z / (depth / 2)
  const mound = Math.max(0, 1 - u * u) * Math.max(0, 1 - v * v)
  return height * mound ** 0.8 * (0.3 + 1.1 * fbm2(x * 0.013 + seed, z * 0.013 + seed, 5)) - 3
}

/** Hòn Tre in world coordinates. */
export function islandHeight(x: number, z: number): number {
  const wild = moundHeight(x - ISLAND.x, z - ISLAND.z, ISLAND.width, ISLAND.depth, ISLAND.height, ISLAND.seed)
  const away = fromPark(x, z), slope = z < ISLAND_PLAZA.z ? 62 : 34
  return lerp(ISLAND_PLAZA.y, wild, smoothstep(ISLAND_PLAZA.radius, ISLAND_PLAZA.radius + slope, away))
}

/** Street lamps: one row on the promenade, another across the road and `shift` metres further. In rows, so that a shader finds the nearest of them without a list. */
export const LAMP_ROW = { from: -290, step: 20, count: 34, z: 42.6, across: 54.9, shift: 5, high: 4.6 }
/** Whether the second row has a post here; there is no bank beside the bridge. */
export const hasPost = (x: number) => Math.abs(x + 210) > 43
/** The shops across the road, whose light falls on the pavement. */
export const SHOP_LIGHT = { from: -175.5, to: 118, z: 75 }
