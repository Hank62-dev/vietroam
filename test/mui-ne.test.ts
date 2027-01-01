import { describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics } from '@/entities/physics'
import { slide, startSlide } from '@/features/move-player/lib/sled'
import { shapeOf } from '@/widgets/journey/kit/region'
import { crestAt, FALLS, HILL, land, middleAt, TOWN, WAY } from '@/widgets/journey/mui-ne/land'
import { BULBS, LOST_BOARDS, STARTS } from '@/widgets/journey/mui-ne/layout'
import { PLAN } from '@/widgets/journey/mui-ne/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['from the road into the stream and up to its falls', [-106, TOWN, 16], [[-107, 2], [-112, -14], ...WAY.slice(1, 5).reverse().map(([x, , z]): [number, number] => [x + 2, z]), [FALLS.x + 3, -164]]],
  ['up the stairs to the towers', [-174, TOWN, 10], [[-174, 3], [-174, -12], [-174, -25], [-170, -34]], HILL.top],
  ['into the garden', [-36, TOWN, 16], [[-36, -10], [-36, BULBS[2]![2]], [BULBS[2]![0], BULBS[2]![2]]], TOWN],
  ['up the front dune', [15, TOWN, 16], [[15, -6], [22, -30], [40, -48], [56, -60], [66, crestAt(66)]], land.height(66, crestAt(66))],
  ['down to the net', [20, TOWN, 36], [[26, 46], [34, 55]], land.height(34, 55)],
])

describe('the slide at Mũi Né', () => {
  it.each(STARTS.map((at, i) => [i, at] as const))('carries a board from crest %i far down the dune', async (_, at) => {
    await loadPhysics()
    const world = createCharacterWorld(shapeOf(PLAN.stage)), run = startSlide([at[0], at[1] + 0.05, at[2]], Math.PI)
    let end: ReturnType<typeof slide> = null, top = 0
    while (!end && run.time < 40) { end = slide(world, run, { steer: 0, push: 0 }, 1 / 60); top = Math.max(top, run.speed) }
    expect(end).toBe('stop')
    expect(run.far).toBeGreaterThan(30)
    expect(top).toBeGreaterThan(5)
    expect(at[1] - run.feet[1]).toBeGreaterThan(12)
  }, 60_000)
  it('leaves the lost boards on the sand, and the stream shallow', () => {
    for (const [x, y, z] of LOST_BOARDS) expect(Math.abs(land.height(x, z) - y)).toBeLessThan(0.05)
    for (let z = -165; z < 20; z += 3) expect(land.height(middleAt(z), z)).toBeGreaterThan(-0.75)
  })
})
