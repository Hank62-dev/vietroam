import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { slide, startSlide } from '@/features/move-player/lib/sled'
import type { Vec3 } from '@/shared/lib/world'
import { slopes } from '@/widgets/journey/kit/ways'

/** A slope of 27 degrees, 40 m long, towards -z, and flat land at its foot. */
let world: CharacterWorld
beforeAll(async () => {
  await loadPhysics()
  world = createCharacterWorld({ grounds: [], blocks: [...slopes([[0, 20, 6], [0, 20, 0], [0, 0, -40]], 60), { shape: 'box', position: [0, -1, -200], size: [200, 1, 330], color: '#fff' }], edge: { x: [-90, 90], z: [-300, 90] } })
})
const run = (steer: number, push: number, fps = 60) => {
  const ride = startSlide([0, 20.05, -0.5] as Vec3, 0)
  let end: ReturnType<typeof slide> = null, top = 0
  while (!end && ride.time < 60) { end = slide(world, ride, { steer, push }, 1 / fps); top = Math.max(top, ride.speed) }
  return { ...ride, end, top }
}

describe('sliding down a dune', () => {
  it('gets faster downhill and runs out on the flat', () => {
    const { end, top, far, feet, time } = run(0, 0)
    expect(end).toBe('stop')
    expect(top).toBeGreaterThan(7)
    expect(top).toBeLessThan(16)
    expect(far).toBeGreaterThan(50)
    expect(time).toBeLessThan(25)
    expect(feet[1]).toBeCloseTo(0, 0)
  })
  it('is faster leaning forward and can be stopped with the heels', () => {
    expect(run(0, 1).top).toBeGreaterThan(run(0, 0).top)
    expect(run(0, -1).far).toBeLessThan(15)
  })
  it('turns to the side one steers to', () => {
    const ride = startSlide([0, 20.05, -0.5], 0)
    for (let i = 0; i < 90; i++) slide(world, ride, { steer: 1, push: 0 }, 1 / 60)
    expect(ride.feet[0]).toBeGreaterThan(0.4)
    expect(ride.yaw).toBeLessThan(-0.3)
  })
  it('is much the same at any frame rate', () => { const slow = run(0, 0, 20).far; expect(Math.abs(slow - run(0, 0, 120).far) / slow).toBeLessThan(0.08) })
})
