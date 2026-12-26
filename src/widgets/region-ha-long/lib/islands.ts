import { noise2 } from '@/shared/lib/noise'
import type { Tower } from '@/shared/nature/models/karst'

export interface Island { id: string; towers: Tower[]; /** Near enough to swim to or to stand under. */ solid?: boolean; /** The cave runs through it. */ hollow?: boolean }

let count = 0
const tower = (x: number, z: number, r: number, h: number): Tower => ({ x, z, r, h, seed: ++count * 1.37 })
/** A big tower with smaller ones leaning on it. */
function group(x: number, z: number, r: number, h: number, others: number): Tower[] {
  const seed = count * 0.77 + 3, near = Array.from({ length: others }, (_, i) => {
    const turn = seed + i * (2.1 + noise2(seed, i) * 0.9), size = 0.45 + 0.35 * noise2(seed + i, 7), away = r * (0.8 + 0.5 * noise2(i, seed))
    return tower(x + Math.cos(turn) * away, z + Math.sin(turn) * away, r * size, h * (0.35 + 0.5 * noise2(seed + i * 3, 2)))
  })
  return [tower(x, z, r, h), ...near]
}

/** Bồ Hòn island with Hang Sửng Sốt inside. */
const CAVE_ISLAND = [
  tower(-141, -172, 25, 47), tower(-150, -200, 33, 66), tower(-187, -212, 38, 92), tower(-228, -212, 41, 80), tower(-262, -196, 32, 63), tower(-257, -171, 25, 52), tower(-205, -178, 27, 54), tower(-172, -178, 24, 44), tower(-120, -212, 20, 38), tower(-296, -214, 24, 46),
  // Over the biggest chamber, and around both mouths, so that the cave shows nowhere outside
  { x: -235, z: -177, r: 22, h: 47, seed: 39.2 }, { x: -141, z: -160, r: 22, h: 38, seed: 40.2 }, { x: -259, z: -161, r: 22, h: 43, seed: 41.2 },
]

/** What stands around the boat's way and the floating village. */
export const NEAR: Island[] = [
  { id: 'bo hon', towers: CAVE_ISLAND, solid: true, hollow: true },
  { id: 'left', towers: group(-98, -62, 17, 46, 3), solid: true }, { id: 'right', towers: group(138, -38, 21, 58, 3), solid: true }, { id: 'needle', towers: [tower(28, -158, 7.5, 31), tower(34, -165, 5, 15)], solid: true },
  { id: 'village east', towers: group(236, -152, 25, 64, 3), solid: true }, { id: 'village north', towers: group(216, -232, 24, 74, 3), solid: true }, { id: 'village south', towers: group(214, -92, 15, 36, 2), solid: true },
  { id: 'pair', towers: [tower(-38, -182, 11, 37), tower(-52, -190, 14, 27)], solid: true }, { id: 'middle', towers: group(10, -330, 26, 76, 3), solid: true }, { id: 'boat side', towers: group(-92, -290, 20, 52, 2), solid: true },
  { id: 'behind', towers: group(120, 190, 30, 70, 3) }, { id: 'behind left', towers: group(-130, 150, 26, 60, 3) }, { id: 'back', towers: group(-10, 260, 36, 82, 4) },
]

/** The rest of the bay: about two thousand islands in truth, here as many as one can tell apart in the haze. */
export const FAR: Island[] = Array.from({ length: 46 }, (_, i): Island => {
  const angle = i * 2.39996, away = 410 + (i / 46) ** 0.85 * 1150, x = Math.sin(angle) * away, z = -90 - Math.cos(angle) * away, size = 0.8 + noise2(i * 3.3, 5) * 1.1
  return { id: `far ${i}`, towers: group(x, z, 26 * size, 46 + 62 * noise2(i * 1.9, 11) * size, 2 + (i % 3)) }
})
