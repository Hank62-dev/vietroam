import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import type { Bike } from '@/entities/player'
import { besideBike, rideBike } from '@/features/move-player/lib/rider'
import { createWalker } from '@/features/move-player/lib/walker'
import { PLAYER } from '@/shared/config/player'
import { inPark, QUAY } from '@/widgets/region-nha-trang/lib/park'
import { ISLAND } from '@/widgets/region-nha-trang/lib/terrain'
import { nhaTrangData as nhaTrang } from '@/widgets/region-nha-trang/lib/region'
import { createLand } from '@/widgets/region-nha-trang/lib/world-shape'

let world: CharacterWorld
beforeAll(async () => {
  await loadPhysics()
  world = createCharacterWorld(createLand().shape)
})

const STEP = 1 / 60
const bikeAt = (x: number, y: number, z: number, yaw: number): Bike => ({ position: [x, y, z], yaw, lift: 0, lean: 0, leaning: 0, bar: 0, gas: 0, steer: 0, nod: 0, foot: 0, pitch: 0, speed: 0, rolled: 0, blocked: 0, paint: '#fff' })
const drive = (bike: Bike, seconds: number, throttle: number, steer = 0, fast = false) => { for (let t = 0; t < seconds; t += STEP) rideBike(world, bike, { throttle, steer, fast }, [], STEP) }

describe('The motorbike', () => {
  it('drives along the road and stops again', () => {
    const bike = bikeAt(-60, 2.8, 51, -Math.PI / 2)
    drive(bike, 6, 1)
    expect(bike.position[0]).toBeGreaterThan(-34)
    expect(bike.speed).toBeGreaterThan(8)
    drive(bike, 3, -1)
    expect(bike.speed).toBeLessThanOrEqual(0)
    expect(bike.speed).toBeGreaterThan(-3)
  })

  it('turns left and leans into it', () => {
    const bike = bikeAt(-60, 2.8, 51, -Math.PI / 2)
    drive(bike, 1.5, 1)
    drive(bike, 0.3, 0.3, -1)
    expect(bike.yaw).toBeGreaterThan(-Math.PI / 2 + 0.1)
    expect(bike.lean).toBeGreaterThan(0.1)
  })

  it('does not go into the sea', () => {
    const bike = bikeAt(0, 2.8, 28, 0)
    drive(bike, 12, 1, 0, true)
    expect(bike.position[1]).toBeGreaterThan(-0.4)
  })

  it('gives way to vehicles', () => {
    const bike = bikeAt(-60, 2.8, 51, -Math.PI / 2)
    for (let t = 0; t < 5; t += STEP) rideBike(world, bike, { throttle: 1, steer: 0, fast: false }, [{ x: -50, z: 51, halfX: 4, halfZ: 1.2 }], STEP)
    expect(bike.position[0]).toBeLessThan(-54)
  })

  it('waits at a place where one can get on, and off', () => {
    const { position, yaw } = nhaTrang.bike, bike = bikeAt(...position, yaw), feet = besideBike(world, bike)
    expect(Math.hypot(feet[0] - position[0], feet[2] - position[2])).toBeGreaterThan(0.6)
    drive(bike, 1.5, 1)
    expect(Math.hypot(bike.position[0] - position[0], bike.position[2] - position[2])).toBeGreaterThan(2)
  })
})

describe('Swimming', () => {
  const go = (walker: ReturnType<typeof createWalker>, seconds: number, input: Partial<Parameters<typeof walker.step>[0]>) => { for (let t = 0; t < seconds; t += STEP) walker.step({ x: 0, z: 0, run: false, jump: false, ...input }, STEP) }

  it('floats where the water gets deep, and walks out again', () => {
    const walker = createWalker(world, [40, 2.5, 20])
    go(walker, 25, { z: -1, run: true })
    expect(walker.swimming).toBe(true)
    go(walker, 3, {})
    expect(walker.feet[1]).toBeCloseTo(-PLAYER.floatDepth, 0)
    go(walker, 60, { z: 1, run: true })
    expect(walker.swimming).toBe(false)
    expect(walker.feet[1]).toBeGreaterThan(0)
  })

  it('dives to the floor of the bay and comes up when the air is gone', () => {
    const walker = createWalker(world, [0, -1.3, -80])
    go(walker, 1, {})
    go(walker, 8, { dive: true })
    const deep = walker.feet[1]
    expect(deep).toBeLessThan(-2.5)
    expect(deep).toBeGreaterThan(-PLAYER.deepest - 0.1)
    expect(walker.breath).toBeLessThan(0.9)
    go(walker, PLAYER.breathSeconds + 8, { dive: true })
    expect(walker.feet[1]).toBeGreaterThan(-PLAYER.deepest - 0.1)
    go(walker, 25, {})
    expect(walker.feet[1]).toBeCloseTo(-PLAYER.floatDepth, 0)
    expect(walker.breath).toBe(1)
  })

  it('calls for a boat only in the middle of the bay', () => {
    expect(nhaTrang.lost(0, -1.3, -100)).toBe(false)
    expect(nhaTrang.lost(0, -1.3, -500)).toBe(true)
    expect(nhaTrang.lost(258, 4, -874)).toBe(false)
  })

  it('never gets below the island, from any side, on the surface or diving', () => {
    const inside = ([x, , z]: readonly number[]) => Math.abs(x! - ISLAND.x) < ISLAND.width / 2 - 1 && Math.abs(z! - ISLAND.z) < ISLAND.depth / 2 - 1
    for (const dive of [false, true]) for (const [x, z, dx, dz] of [[270, -790, 0, -1], [180, -790, 0, -1], [400, -790, 0, -1], [-65, -960, 1, 0], [605, -960, -1, 0], [270, -1125, 0, 1]] as const) {
      const walker = createWalker(world, [x, -1.3, z])
      for (let t = 0; t < 22; t += STEP) {
        walker.step({ x: dx, z: dz, run: true, jump: false, dive }, STEP)
        if (inside(walker.feet)) expect(world.sightDistance([walker.feet[0], walker.feet[1] + 0.5, walker.feet[2]], [0, 1, 0], 200), `${walker.feet}`).toBeGreaterThan(150)
      }
    }
  })

  it('knows someone who is stuck below the island', () => {
    expect(nhaTrang.lost(270, -1.3, -870)).toBe(true)
    expect(nhaTrang.lost(270, 4, -870)).toBe(false)
    expect(nhaTrang.refuge(270, -1.3, -870).id).toBe('island')
    expect(nhaTrang.refuge(20, -1.3, -350).id).toBe('beach')
    for (const { position } of nhaTrang.spots) expect(nhaTrang.lost(...position)).toBe(false)
  })

  it('climbs out of the bay on the stairs of the island', () => {
    for (const x of QUAY.stairs) {
      const [px, top, pz] = inPark(x, QUAY.z), walker = createWalker(world, [px, -1.3, pz + 16])
      go(walker, 16, { z: -1, run: true })
      expect(walker.feet[1]).toBeGreaterThan(top - 0.4)
      expect(walker.swimming).toBe(false)
    }
  })
})
