import { fbm2 } from '@/shared/lib/noise'

// World axes: x runs along the beach, -z is out to sea, 1 unit = 1 metre. The sea is at y = 0.

/** Where the water meets the sand. The same formula is in shaders/water.ts. */
export const shoreZ = (x: number) => 5 * Math.sin(x * 0.021) + 2.5 * Math.sin(x * 0.057 + 1.3)

/** Height of the sand: a gentle beach that levels off behind the shore, and falls away under the sea. */
export function sandHeight(x: number, z: number): number {
  const inland = z - shoreZ(x)
  if (inland < 0) return Math.max(inland * 0.09, -8)
  return 2.6 * (1 - Math.exp(-inland * 0.05)) + 0.25 * fbm2(x * 0.12, z * 0.12) * Math.min(inland / 12, 1)
}
