import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { createWalker, type Walker } from '@/features/move-player/lib/walker'
import type { Vec3 } from '@/shared/lib/world'
import { SPOTS } from '@/widgets/region-nha-trang/lib/layout'
import { createLand } from '@/widgets/region-nha-trang/lib/world-shape'
import { pavedShape } from '@/widgets/region-nha-trang/lib/paved'
import { SCENERY } from '@/widgets/region-nha-trang/lib/scenery'
import { BENCH_SEATS } from '@/widgets/region-nha-trang/lib/seats'
import { hangingBenches, sinkings } from './firm-ground'

let world: CharacterWorld
beforeAll(async () => {
  await loadPhysics()
  world = createCharacterWorld(createLand().shape)
})

const at = (id: string) => SPOTS.find((spot) => spot.id === id)!.position

/** Runs in a straight line to each point in turn, like a player who knows the way. */
function follow(walker: Walker, route: [string, number, number][]) {
  for (const [name, x, z] of route) {
    const distance = Math.hypot(x - walker.feet[0], z - walker.feet[2]), limit = (distance / 5.5) * 1.6 + 3
    let time = 0
    for (; time < limit; time += 1 / 60) {
      const dx = x - walker.feet[0], dz = z - walker.feet[2], left = Math.hypot(dx, dz)
      if (left < 0.6) break
      walker.step({ x: dx / left, z: dz / left, run: true, jump: false }, 1 / 60)
      if (walker.swimming) throw new Error(`Fell into the water on the way to ${name}, at ${walker.feet.map((v) => v.toFixed(1))}`)
    }
    if (time >= limit) throw new Error(`Stuck on the way to ${name}, at ${walker.feet.map((v) => v.toFixed(1))}`)
  }
}

describe('Nha Trang on foot', () => {
  it.each(SPOTS.map((spot) => [spot.name, spot.position] as const))('stands firmly at %s', (_, position) => {
    const walker = createWalker(world, position)
    for (let i = 0; i < 90; i++) walker.step({ x: 0, z: 0, run: false, jump: false }, 1 / 60)
    expect(walker.grounded).toBe(true)
    expect(Math.abs(walker.feet[1] - position[1])).toBeLessThan(0.5)
  })

  it('leads from the beach over the bridge to the top of the temple hill', () => {
    const walker = createWalker(world, at('beach'))
    follow(walker, [['promenade', 0, 38], ['bridge', -170, 43], ['far bank', -255, 43], ['foot of the stairs', -330, 21], ['temple', -330, 55]])
    expect(walker.feet[1]).toBeGreaterThan(12)
  })

  it('leads from the beach to the cable car platform, then into the museum hall', () => {
    const walker = createWalker(world, at('beach'))
    follow(walker, [['promenade', 0, 38], ['station', 230, 46], ['platform', 230, 70]])
    expect(walker.feet[1]).toBeCloseTo(2.7 + 1.2, 0)
    follow(walker, [['road', 230, 48], ['museum gate', 390, 50], ['hall', 390, 71], ['round the whale', 377, 78], ['behind it', 384, 87], ['aquarium door', 390, 87], ['dark room', 390, 93.5], ['round tank', 383, 96], ['mouth of the tunnel', 378, 101], ['tunnel', 378.6, 108], ['bend', 384, 113], ['far end', 390, 114.2], ['bend back', 396, 113], ['way out', 401.4, 108], ['dark room again', 402, 100]])
  })

  it('leads around the plaza and up to the station on Hòn Tre', () => {
    const walker = createWalker(world, at('island'))
    follow(walker, [['fountain', 258, -874], ['lookout', 304, -836], ['foot of the stairs', 270, -861], ['door', 270, -855], ['platform', 270, -844]])
  })

  it('keeps zones 150 to 400 m apart, 1 to 3 minutes on foot', () => {
    const gap = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2])
    for (const [a, b] of [['beach', 'temple'], ['beach', 'cable'], ['cable', 'museum']] as const) {
      expect(gap(at(a), at(b))).toBeGreaterThan(150)
      expect(gap(at(a), at(b))).toBeLessThan(400)
    }
  })

  it('never lets anyone fall out of the map, whichever way they run', () => {
    for (let i = 0; i < 24; i++) {
      const walker = createWalker(world, SPOTS[i % SPOTS.length]!.position), angle = i * 2.4
      for (let step = 0; step < 60 * 25 && !walker.swimming; step++) walker.step({ x: Math.cos(angle), z: Math.sin(angle), run: true, jump: step % 90 === 0 }, 1 / 60)
      expect(walker.safe[1]).toBeGreaterThan(0.3)
      if (walker.swimming) expect(walker.feet[1]).toBeGreaterThan(-3)
    }
  })
})

it('stands its benches on the ground', () => expect(hangingBenches(createCharacterWorld(pavedShape), BENCH_SEATS)).toEqual([]))

it('carries the feet on every floor that one sees', () => expect(sinkings(createCharacterWorld(pavedShape), pavedShape, SCENERY, SPOTS.map(({ position }) => position))).toEqual([]), 60_000)
