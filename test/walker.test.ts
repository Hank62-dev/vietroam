import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics } from '@/features/move-player/lib/character-world'
import { createWalker, type WalkInput } from '@/features/move-player/lib/walker'
import type { Block } from '@/shared/lib/world'

const FLOOR: Block = { shape: 'box', position: [0, -1, 0], size: [100, 1, 100], color: '' }
const wall = (height: number): Block => ({ shape: 'box', position: [0, 0, -5], size: [10, height, 4], color: '' })
const idle: WalkInput = { x: 0, z: 0, run: false, jump: false }, ahead: WalkInput = { ...idle, z: -1 }

function start(...blocks: Block[]) {
  const world = createCharacterWorld({ grounds: [], blocks: [FLOOR, ...blocks] }), walker = createWalker(world, [0, 0.05, 0])
  const go = (input: WalkInput, seconds: number, fps = 60) => { for (let i = 0; i < seconds * fps; i++) walker.step(input, 1 / fps) }
  go(idle, 0.5)
  return { world, walker, go }
}

beforeAll(loadPhysics)

describe('walker', () => {
  it('walks at 2.2 m/s and runs at 5.5 m/s', () => {
    const { walker, go } = start()
    go(ahead, 1)
    expect(walker.speed).toBeCloseTo(2.2, 1)
    go({ ...ahead, run: true }, 1)
    expect(walker.speed).toBeCloseTo(5.5, 1)
  })

  it.each([20, 60, 144])('jumps 1.1 m high at %i frames per second', (fps) => {
    const { walker, go } = start(), ground = walker.feet[1]
    let highest = 0
    walker.step({ ...idle, jump: true }, 1 / fps)
    for (let i = 0; i < fps * 1.5; i++) { walker.step(idle, 1 / fps); highest = Math.max(highest, walker.feet[1] - ground) }
    expect(highest).toBeGreaterThan(1.02)
    expect(highest).toBeLessThan(1.15)
    go(idle, 0.2)
    expect(walker.grounded).toBe(true)
  })

  it('does not jump again in mid-air', () => {
    const { walker, go } = start()
    walker.step({ ...idle, jump: true }, 1 / 60)
    go(idle, 0.3)
    const height = walker.feet[1]
    walker.step({ ...idle, jump: true }, 1 / 60)
    go(idle, 0.2)
    expect(walker.feet[1]).toBeLessThan(height + 0.1)
  })

  it('climbs a step of 0.3 m but not one of 0.6 m', () => {
    const low = start(wall(0.3)), high = start(wall(0.6))
    low.go(ahead, 2.5)
    high.go(ahead, 2.5)
    expect(low.walker.feet[1]).toBeGreaterThan(0.28)
    expect(high.walker.feet[1]).toBeLessThan(0.1)
    expect(high.walker.feet[2]).toBeGreaterThan(-3)
  })

  it('stops the camera in front of a wall', () => {
    const { world } = start(wall(5))
    expect(world.clearDistance([0, 1.5, 0], [0, 0, -1], 6)).toBeCloseTo(2.78, 1)
    expect(world.clearDistance([0, 1.5, 0], [0, 0, 1], 6)).toBe(6)
  })
})
