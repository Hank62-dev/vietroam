import { Color, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { sunDirection, sunlight } from '@/widgets/region-nha-trang/lib/atmosphere'
import { createDaylight, daylightAt } from '@/widgets/region-nha-trang/lib/daylight'
import { GRAVITY, spectrum, TILES, wavesOf } from '@/widgets/region-nha-trang/lib/ocean'

describe('the sea', () => {
  it('has waves as high as oceanographers expect for the wind', () => {
    // The highest third of the waves is four times the root of all the energy: 0.21 U² / g for a fully grown sea.
    for (const wind of [4, 5.4, 9]) {
      let energy = 0
      for (let omega = 0.2; omega < 12; omega += 0.002) energy += spectrum(omega, wind) * 0.002
      expect((4 * Math.sqrt(energy) * GRAVITY) / wind ** 2).toBeCloseTo(0.21, 1)
    }
  })

  it('fits whole waves into every tile, so that no seam shows', () => {
    for (const [i, tile] of TILES.entries()) {
      for (const { x, y, z } of wavesOf(tile, 77 + i)) {
        expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true)
        const length = tile.size / Math.hypot(x, y)
        expect(length).toBeGreaterThan(tile.shortest * 0.6)
        expect(length).toBeLessThan(tile.longest * 1.6)
        expect(z / length).toBeLessThan(0.07)                       // steeper waves would break
      }
    }
  })

  it('runs towards the beach', () => {
    const push = wavesOf(TILES[0], 77).reduce((sum, { y, z }) => sum + Math.sign(y) * z, 0)
    expect(push).toBeGreaterThan(0)
  })
})

describe('the light', () => {
  const at = new Vector3(), color = new Color()

  it('comes up over the sea and is highest around noon', () => {
    expect(sunDirection(6, at).z).toBeLessThan(-0.8)
    expect(at.y).toBeGreaterThan(0)
    expect(sunDirection(17.5, at).z).toBeGreaterThan(0.8)
    expect(sunDirection(11.75, at).y).toBeGreaterThan(0.9)
    expect(sunDirection(0, at).y).toBeLessThan(0)
  })

  it('turns red and weak at the horizon', () => {
    const noon = sunlight(sunDirection(12, at), color).clone(), evening = sunlight(sunDirection(17.7, at), color).clone()
    expect(noon.r / noon.b).toBeLessThan(1.6)
    expect(evening.r / evening.b).toBeGreaterThan(5)
    expect(evening.g).toBeLessThan(noon.g / 2)
    expect(sunlight(sunDirection(22, at), color).r).toBe(0)
  })

  it('never jumps, also not over midnight', () => {
    let before = { ...daylightAt(0, createDaylight()) }
    for (let hour = 0.05; hour <= 24; hour += 0.05) {
      const now = { ...daylightAt(hour % 24, createDaylight()) }
      for (const key of Object.keys(now) as (keyof typeof now)[]) expect(Math.abs(now[key] - before[key])).toBeLessThan(0.16)
      before = now
    }
  })
})
