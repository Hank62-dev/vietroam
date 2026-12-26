import { describe, expect, it } from 'vitest'
import { land } from '@/widgets/journey/ha-noi/land'
import { LAP, nearTower, turtleAt } from '@/widgets/journey/ha-noi/turtle'
import { PLAN } from '@/widgets/journey/ha-noi/plan'
import { checkPlace } from './journey'

checkPlace(PLAN, [
  ['from the shore along the lake to the bridge, over it and into the yard of the temple', [-51, 1.35, 46], [[-46, 72], [-24, 97], [4, 103], [32, 88], [50, 50], [55, 10], [52, -30], [51, -50], [54, -58], [47, -58], [38, -58.8], [29, -59.5], [20, -60.3], [12, -61], [6, -61], [-2, -57], [-5, -60]]],
  ['across the road into the old quarter and its lane', [-45, 1.35, -90], [[-20, -113], [-6, -117], [-6, -130], [-6, -152], [-39, -153], [30, -152.6]]],
  ['through the gate of the Temple of Literature to the big hall', [-60, 1.35, 46], [[-74, 60], [-80, 74], [-138, 74], [-138, 52], [-138, 28], [-138, 22], [-138, 15], [-127.8, 13.4], [-127, -13], [-138, -14.6], [-138, -26], [-134, -38], [-134, -43]]],
])

describe('the golden turtle', () => {
  it('stays in open water all the way round, clear of the shore and of the islet', () => {
    for (let time = 0; time < LAP; time++) {
      const swim = turtleAt(time)
      expect(land.plan.offShore(swim.x, swim.z), `${swim.x.toFixed(1)}, ${swim.z.toFixed(1)}`).toBeGreaterThan(2.2)
      expect(nearTower(swim)).toBeLessThan(45)
    }
  })
  it('comes up for most of the time and goes down in between', () => {
    const ups = Array.from({ length: 700 }, (_, i) => turtleAt(i / 5).up)
    expect(Math.min(...ups)).toBe(0)
    expect(ups.filter((up) => up > 0.9).length).toBeGreaterThan(400)
  })
})
