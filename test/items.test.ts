import { existsSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { OUTFITS, outfitOf } from '@/entities/character'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { createWalker } from '@/features/move-player/lib/walker'
import { DOOR, GARDENS, gardenAt, FLOWERS, GROWING } from '@/widgets/region-nha-trang/lib/gardens'
import { createLand } from '@/widgets/region-nha-trang/lib/world-shape'

describe('clothes', () => {
  it('have names, pieces and a picture each', () => {
    expect(new Set(OUTFITS.map(({ id }) => id)).size).toBe(OUTFITS.length)
    for (const { id, pieces } of OUTFITS) { expect(pieces.length).toBeGreaterThan(1); expect(existsSync(`src/widgets/bag/assets/${id}.webp`)).toBe(true) }
  })
  it('fall back to the travel clothes', () => expect(outfitOf('gone').id).toBe('traveller'))
})

describe('the glass houses', () => {
  let world: CharacterWorld
  beforeAll(async () => { await loadPhysics(); world = createCharacterWorld(createLand().shape) })
  const walk = (from: [number, number], dir: [number, number], seconds: number) => { const walker = createWalker(world, [from[0], 4.1, from[1]]); for (let i = 0; i < seconds * 60; i++) walker.step({ x: dir[0], z: dir[1], run: false, jump: false }, 1 / 60); return walker.feet }

  it.each(GARDENS)('$kind: in through the door, but not through the glass', ({ at: [x, , z], radius }) => {
    const [, y, inside] = walk([x, z + radius + DOOR.out + 2], [0, -1], 4)
    expect(inside).toBeLessThan(z + radius - 1.5)
    expect(y).toBeCloseTo(4, 0)
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1]] as const) { const feet = walk([x + dx * (radius + 2.5), z - dz * (radius + 2.5)], [-dx, dz], 4); expect(Math.hypot(feet[0] - x, feet[2] - z)).toBeGreaterThan(radius) }
  })
  it('grow nothing outside of their glass', () => {
    for (const { kind, radius, at } of GARDENS) {
      for (const { at: [x, , z] } of [...FLOWERS[kind], ...Object.values(GROWING[kind]).flat()]) expect(Math.hypot(x, z)).toBeLessThan(radius - 0.3)
      expect(gardenAt(at[0], at[2])!.kind).toBe(kind)
    }
  })
})
