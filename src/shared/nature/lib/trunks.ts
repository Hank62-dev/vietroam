import type { Block } from '@/shared/lib/world'
import type { PlantSpot } from '../Copies'

/** How thick the trunks of the trees in models/foliage.ts are near the ground: radius in metres. */
export const TRUNK = { shade: 0.22, frangipani: 0.15, pine: 0.24, cherry: 0.16, coconut: 0.22, melaleuca: 0.17, sugar: 0.3 } as const

/** The part of each tree that nobody can walk through. */
export const trunks = (spots: readonly PlantSpot[], radius: number): Block[] =>
  spots.map(({ at: [x, y, z], scale }) => ({ shape: 'cylinder', position: [x, y - 0.3, z], size: [radius * 2 * scale, 2.4 * scale + 0.3, radius * 2 * scale], color: '#7a6a58', hidden: true }))
