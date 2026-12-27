import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { fly, startGlide } from '@/features/move-player/lib/glider'
import type { Block, Vec3 } from '@/shared/lib/world'

const box = (position: Vec3, size: Vec3): Block => ({ shape: 'box', position, size, color: '#fff' })
/** A cliff of 40 m above a plain, a wall far ahead, and a lake on the left. */
let world: CharacterWorld
beforeAll(async () => {
  await loadPhysics()
  world = createCharacterWorld({ grounds: [], blocks: [box([150, -1, 0], [400, 1, 600]), box([0, 0, 10], [20, 40, 20])], edge: { x: [-280, 280], z: [-280, 280] } })
})
const flight = (steer: number, push: number, from: Vec3 = [0, 40, 2], limit = 90) => {
  const glide = startGlide([...from], 0)
  let end: ReturnType<typeof fly> = null, top = -Infinity
  while (!end && glide.time < limit) { end = fly(world, glide, { steer, push }, 1 / 60); top = Math.max(top, glide.feet[1]) }
  return { ...glide, end, top }
}

describe('the paraglider', () => {
  it('carries somebody a long way from a height, and sets them down gently', () => {
    const { end, far, time, climb, top, feet } = flight(0, 0)
    expect(end).toBe('land')
    expect(far).toBeGreaterThan(160)
    expect(time).toBeGreaterThan(20)
    expect(climb).toBeGreaterThan(-1.3)
    expect(top).toBeLessThan(44)
    expect(feet[1]).toBeCloseTo(0, 0)
  })
  it('dives fast and brakes slowly', () => {
    const dive = flight(0, 1), float = flight(0, -1), plain = flight(0, 0)
    expect(dive.time).toBeLessThan(plain.time * 0.6)
    expect(float.time).toBeGreaterThan(plain.time * 1.1)
    expect(float.far).toBeLessThan(plain.far)
  })
  it('turns to the side it leans to, and loses more height in a turn', () => {
    const glide = startGlide([0, 40, 2], 0)
    for (let i = 0; i < 90; i++) fly(world, glide, { steer: 1, push: 0 }, 1 / 60)
    expect(glide.feet[0]).toBeGreaterThan(0.5)
    expect(glide.yaw).toBeLessThan(-0.6)
    expect(flight(1, 0).time).toBeLessThan(flight(0, 0).time)
  })
  it('comes back from the end of the page', () => {
    const glide = startGlide([0, 200, -262], 0)
    for (let i = 0; i < 60 * 12; i++) expect(fly(world, glide, { steer: 0, push: 0 }, 1 / 60)).toBeNull()
    expect(glide.feet[2]).toBeGreaterThan(-281)
    expect(world.atEdge(glide.feet[0], glide.feet[2])).toBe(false)
  })
  it('ends in the water as a swimmer', () => expect(flight(-0.35, 0, [-60, 20, 0]).end).toBe('water'))
  it('is the same at any frame rate', () => {
    const run = (fps: number) => { const glide = startGlide([0, 40, 2], 0); for (let i = 0; i < fps * 6; i++) fly(world, glide, { steer: 0.3, push: 0 }, 1 / fps); return glide.feet }
    const [slow, fast] = [run(20), run(120)]
    expect(Math.hypot(slow[0] - fast[0], slow[1] - fast[1], slow[2] - fast[2])).toBeLessThan(0.6)
  })
})
