import { describe, expect, it } from 'vitest'
import { BRANCH, BRIDGE, DECK, lane, land, TOWER, TOWN, WAY, YARD } from '@/widgets/journey/tra-su/land'
import { FLEET, MELALEUCAS, ROWERS, TRAPS } from '@/widgets/journey/tra-su/layout'
import { CLIMB } from '@/widgets/journey/tra-su/models'
import { PLAN } from '@/widgets/journey/tra-su/plan'
import { checkPlace } from './journey'

const TOP = DECK + CLIMB.at(-1)![1], flat = (points: readonly (readonly number[])[]) => points.map(([x, , z]): [number, number] => [x!, z!])
checkPlace(PLAN, [
  ['down to the boats', [4, TOWN, 104], [[4, 97], [4, 88]], DECK],
  ['over the bamboo bridge to the tower, and up to its top', [60, TOWN, 99], [...flat(BRIDGE), [11.4, -113], [3.4, -113], ...CLIMB.map(([x, , z]): [number, number] => [TOWER.x + x, TOWER.z + z]), [TOWER.x + 2.6, TOWER.z - 3.3], [TOWER.x - 2.6, TOWER.z - 3]], TOP],
  ['from the bridge to the sugar stoves', [75.2, DECK, 32], [[72.4, 6], [73.9, 4], ...flat(BRANCH.slice(1)), [110, 4], [114, 10], [YARD.x - 2, YARD.z - 2.4]], TOWN],
  ['along the dike', [110, TOWN, 104], [[110, 84], [110, 44]], land.height(110, 44)],
  ['up to the porch of a weaver', [-82, TOWN, 118], [[-82, 115], [-82, 110.4]], TOWN + 2.5],
])

describe('the water of Trà Sư', () => {
  it('leaves the lanes of the boats free of trees', () => {
    const trees = MELALEUCAS.flat()
    expect(trees.length).toBeGreaterThan(800)
    for (const { at: [x, , z] } of trees) expect(lane(x, z)).toBeGreaterThan(5)
    for (const [x, z] of WAY) expect(land.offShore(x, z)).toBeGreaterThan(3)
  })
  it('has traps over the water and boats that move', () => {
    for (const [x, y, z] of TRAPS) { expect(y).toBeGreaterThan(DECK); expect(land.offShore(x, z)).toBeGreaterThan(1) }
    for (const i of ROWERS) expect(FLEET[i]!.round).toBeDefined()
  })
})
