import { describe, expect, it } from 'vitest'
import { createStrollers, laneAt, STANDERS, stepStrollers } from '@/widgets/region-nha-trang/lib/crowd'
import { BLOCKS } from '@/widgets/region-nha-trang/lib/layout'
import { TOWN } from '@/widgets/region-nha-trang/lib/terrain'
import { createTraffic, LENGTH, ROAD, stepTraffic } from '@/widgets/region-nha-trang/lib/traffic'

const NOBODY: never[] = []
/** Things of the town that someone at this height would walk into. */
const inTheWay = (x: number, y: number, z: number) => BLOCKS.find(({ shape, position: [bx, by, bz], size: [w, h, d], rotation, solid }) => solid !== false && !rotation && by + h > y + 0.3 && by < y + 1.6
  && (shape === 'box' ? Math.abs(x - bx) < w / 2 + 0.1 && Math.abs(z - bz) < d / 2 + 0.1 : Math.hypot(x - bx, z - bz) < w / 2 + 0.1))

describe('traffic', () => {
  it('never drives into the one in front, also when someone stands on the road for a while', () => {
    const all = createTraffic(14, 5, 2)
    // One comparison at the end: asking `expect` a million times would take longer than driving.
    let tightest = { room: Infinity, who: '' }
    for (let i = 0; i < 60 * 90; i++) {
      stepTraffic(all, i > 1200 && i < 3000 ? [{ x: 0, z: ROAD.z + 1.8 }] : NOBODY, 0, 1 / 30)
      for (const a of all) for (const b of all) {
        if (a === b || a.way !== b.way || Math.abs(a.z - b.z) > 0.55) continue
        const room = Math.abs(a.x - b.x) - (LENGTH[a.kind] + LENGTH[b.kind]) / 2
        if (room < tightest.room) tightest = { room, who: `${a.kind} ${a.seed} and ${b.kind} ${b.seed} after ${i / 30} s` }
      }
    }
    expect(tightest.room, tightest.who).toBeGreaterThan(-0.6)
  })

  it('stops for a person and drives on afterwards', () => {
    const [car] = createTraffic(0, 1, 0), all = [car!], someone = { x: 0, z: car!.z }
    car!.x = -30 * car!.way
    for (let i = 0; i < 600; i++) stepTraffic(all, [someone], 0, 1 / 60)
    expect(car!.speed).toBeLessThan(0.05)
    expect(Math.abs(car!.x)).toBeGreaterThan(LENGTH.car / 2 + 0.5)
    for (let i = 0; i < 300; i++) stepTraffic(all, NOBODY, 0, 1 / 60)
    expect(car!.speed).toBeGreaterThan(5)
  })

  it('stays on the right side of the road', () => {
    const all = createTraffic(14, 5, 2)
    for (let i = 0; i < 1800; i++) stepTraffic(all, NOBODY, i * 0.01, 1 / 30)
    for (const { way, z } of all) expect((z - ROAD.z) * way).toBeGreaterThan(0.8)
  })
})

describe('people of the town', () => {
  it('walk around benches, tables, trees and boats', () => {
    for (const { path, lane } of createStrollers(1)) {
      const [low, high] = path === 'market' ? [81, 120] : path === 'shore' ? [-150, 200] : [-165, 200]
      for (let x = low; x < high; x += 0.25) {
        const z = laneAt(path, lane, x), block = inTheWay(x, path === 'shore' ? 1 : TOWN, z)
        if (block) expect.fail(`${path} ${lane.toFixed(2)} at ${x} / ${z.toFixed(2)}: ${JSON.stringify(block.position)}`)
      }
    }
  })

  it('stand where there is room', () => {
    for (const { at: [x, y, z], act } of STANDERS) if (!['sit', 'look', 'eat', 'table'].includes(act)) expect(inTheWay(x, y, z), `${x} / ${z}`).toBeUndefined()
  })

  it('make way for the player', () => {
    const all = createStrollers(1).filter(({ path }) => path === 'promenade'), player = { x: 0, z: 38.6 }
    let closest = Infinity
    for (let i = 0; i < 60 * 60; i++) {
      stepStrollers(all, player, 1 / 30)
      for (const { x, z } of all) closest = Math.min(closest, Math.hypot(x - player.x, z - player.z))
    }
    expect(closest).toBeGreaterThan(0.3)
  })
})
