import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DESTINATIONS } from '@/shared/config/destinations'
import { BADGES, HEIGHT, NORTH, project, SCALE, through, WEST, WIDTH } from '@/widgets/vietnam-map/outline'
import { ABOUT } from '@/widgets/vietnam-map/places'

describe('the map of Việt Nam', () => {
  it('has a picture, a sentence and room for every place', () => {
    for (const { id, at } of DESTINATIONS) {
      expect(ABOUT[id], id).toBeTruthy()
      for (const [x, y] of [project(at), BADGES[id]!]) { expect(x).toBeGreaterThan(20); expect(x).toBeLessThan(WIDTH - 20); expect(y).toBeGreaterThan(18); expect(y).toBeLessThan(HEIGHT - 40) }
    }
  })

  it('hangs no picture over another one', () => {
    const all = Object.values(BADGES)
    for (const [i, [ax, ay]] of all.entries()) for (const [bx, by] of all.slice(i + 1)) expect(Math.hypot(ax - bx, ay - by)).toBeGreaterThan(44)
  })

  it('lies exactly on the painted relief', () => {
    const painter = readFileSync('scripts/assets/map.mjs', 'utf8')
    expect(painter).toContain(`WIDTH = ${WIDTH}, HEIGHT = ${HEIGHT}, WEST = ${WEST}, NORTH = ${NORTH}, SCALE = ${SCALE}`)
  })

  it('paints Hoàng Sa and Trường Sa, and names both', () => {
    const { atolls } = JSON.parse(readFileSync('scripts/assets/map-points.json', 'utf8')) as { atolls: [number, number, number][] }
    expect(atolls.filter(([east, north]) => east > 111 && east < 113 && north > 15.5 && north < 17.2).length).toBeGreaterThanOrEqual(6)
    expect(atolls.filter(([east, north]) => east > 111 && north > 6.8 && north < 12).length).toBeGreaterThanOrEqual(10)
    const chart = readFileSync('src/widgets/vietnam-map/Chart.tsx', 'utf8')
    for (const name of ['Quần đảo Hoàng Sa', '(Đà Nẵng)', 'Quần đảo Trường Sa', '(Khánh Hòa)']) expect(chart).toContain(name)
  })

  it('draws the way through every place', () => {
    expect(through([[0, 0], [10, 0], [10, 10]])).toMatch(/^M0\.0 0\.0C.* 10\.0 0\.0C.* 10\.0 10\.0$/)
  })
})
