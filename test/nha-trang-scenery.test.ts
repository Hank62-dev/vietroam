import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { strips } from '@/shared/lib/mesh-kit'
import { SPOTS } from '@/widgets/region-nha-trang/lib/layout'
import { nhaTrangData as nhaTrang } from '@/widgets/region-nha-trang/lib/region'
import { SCENERY } from '@/widgets/region-nha-trang/lib/scenery'
import { groundHeight, TOWN } from '@/widgets/region-nha-trang/lib/terrain'
import { WOODS } from '@/widgets/region-nha-trang/lib/forest'

const parts = SCENERY.map((part) => ({ ...part, geometry: part.build(), far: part.buildFar?.() }))
const triangles = (part: { geometry: { getAttribute: (name: string) => { count: number } } }) => part.geometry.getAttribute('position').count / 3

describe('scenery', () => {
  it.each(parts)('$id is made of real numbers, and its stand-in is much lighter', ({ geometry, far }) => {
    expect((geometry.getAttribute('position').array as Float32Array).every(Number.isFinite)).toBe(true)
    if (far) expect(far.getAttribute('position').count).toBeLessThan(geometry.getAttribute('position').count / 2)
  })

  // Parts that are far away are replaced by their stand-ins, so what counts is what is near one place.
  it.each(SPOTS)('stays within what the plan allows, seen from $id', ({ position }) => {
    const drawn = parts.reduce((sum, { geometry, far, reach }) => {
      geometry.computeBoundingSphere()
      const { center, radius } = geometry.boundingSphere!, near = center.distanceTo(new Vector3(...position)) < reach + radius
      return sum + (near ? triangles({ geometry }) : far ? triangles({ geometry: far }) : 0)
    }, 0)
    expect(drawn).toBeLessThan(230_000)
  })

  it('loses no triangle when it is cut into strips', () => {
    const whole = parts.find(({ id }) => id === 'sea front')!.geometry, cut = strips(whole, 110)
    expect(cut.length).toBeGreaterThan(3)
    expect(cut.reduce((sum, strip) => sum + strip.index!.count, 0)).toBe(whole.getAttribute('position').count)
  })

  it('keeps trees off the plaza of the island and out of the town', () => {
    for (const { at: [x, y, z] } of WOODS.flat()) {
      expect(y).toBeGreaterThan(4)
      if (z > 0) expect(z).toBeGreaterThan(150)
      else expect(Math.hypot(x - 270, z + 862)).toBeGreaterThan(55)
    }
  })
})

describe('sounds', () => {
  const { ground, sea, inside } = nhaTrang.sounds
  it('knows sand, grass, stone and water', () => {
    expect(ground(0, groundHeight(0, 14) + 0.02, 14)).toBe('sand')
    expect(ground(0, 0.05, 1)).toBe('water')
    expect(ground(150, TOWN, 130)).toBe('grass')
    expect(ground(390, TOWN + 0.15, 75)).toBe('hard')
  })
  it('hears the waves at the shore, and hardly on the hill', () => {
    expect(sea(0, 1, 3)).toBeGreaterThan(0.8)
    expect(sea(-330, 14, 68)).toBeLessThan(0.2)
  })
  it('is quieter in the museum', () => {
    expect(inside(390, TOWN, 75)).toBe(true)
    expect(inside(390, TOWN, 50)).toBe(false)
  })
})
