import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'

export interface Tree { at: Vec3; size: number; shade: number }

/** Crowns scattered over a slope, always in the same places. `keep` says where trees may grow. */
export function scatter(count: number, seed: number, [x0, x1]: [number, number], [z0, z1]: [number, number], height: (x: number, z: number) => number, keep: (y: number, x: number, z: number) => boolean) {
  const trees: Tree[] = [], random = (i: number, k: number) => noise2(i * 12.9898 + seed, k * 78.233 + i * 0.37)
  for (let i = 0; trees.length < count && i < count * 6; i++) {
    const x = x0 + (x1 - x0) * ((i * 0.61803) % 1), z = z0 + (z1 - z0) * ((i * 0.754877 + random(i, 1) * 0.2) % 1), y = height(x, z)
    if (keep(y, x, z)) trees.push({ at: [x, y, z], size: 2.6 + random(i, 2) * 3.4, shade: random(i, 3) })
  }
  return trees
}
