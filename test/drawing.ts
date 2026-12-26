import { expect } from 'vitest'
import { createCover } from '@/entities/paint'
import type { Edge, Spot } from '@/shared/lib/world'

/** A place is a pencil drawing on arrival, and only the first few steps are in colour. */
export function expectDrawing({ edge }: { edge?: Edge }, [{ position: [x, , z] }]: [Spot, ...Spot[]], isLand: (x: number, z: number) => boolean) {
  const cover = createCover(edge!)
  expect(cover.share(isLand)).toBe(0)
  cover.paint(x, z, 42, 42)
  cover.step(0)
  expect(cover.share(isLand)).toBeGreaterThan(0.002)
  expect(cover.share(isLand)).toBeLessThan(0.5)
}
