import { Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { CABINS, cabinPhase, createCableLoop, docking, GONDOLA, PERIOD, secondsToNextStop } from '@/entities/cable-car'

const loop = createCableLoop([{ turn: [230, 3.9, 70] }, { turn: [270, 5.2, -842] }])
const cabins = (time: number) => Array.from({ length: CABINS }, (_, i) => loop.floorAt(cabinPhase(i, time), new Vector3()))

describe('cable car', () => {
  it('never lets two cabins touch', () => {
    let closest = Infinity
    for (let time = 0; time < PERIOD / CABINS; time += 0.1) {
      const all = cabins(time)
      for (let i = 0; i < CABINS; i++) for (let j = 0; j < i; j++) closest = Math.min(closest, all[i]!.distanceTo(all[j]!))
    }
    expect(closest).toBeGreaterThan(Math.hypot(GONDOLA.length, GONDOLA.width))
  })

  it('moves smoothly, about as fast as a car in town', () => {
    const before = new Vector3(), now = new Vector3()
    let fastest = 0, jolt = 0, last = 0
    for (let time = 0; time < PERIOD; time += 0.05) {
      const speed = loop.floorAt(cabinPhase(0, time + 0.05), now).distanceTo(loop.floorAt(cabinPhase(0, time), before)) / 0.05
      jolt = Math.max(jolt, Math.abs(speed - last) / 0.05)
      fastest = Math.max(fastest, speed)
      last = speed
    }
    expect(fastest).toBeLessThan(19)
    expect(jolt).toBeLessThan(4)
  })

  it('stands on the platform for 12 seconds in both stations', () => {
    const spot = new Vector3()
    expect(docking(0)).toEqual({ station: 0, left: 12 })
    expect(docking(PERIOD / 2 + 4)).toEqual({ station: 1, left: 8 })
    expect(docking(40)).toBeNull()
    expect(loop.floorAt(5, spot).y).toBeCloseTo(3.9, 1)
    expect(loop.floorAt(PERIOD / 2 + 5, spot).y).toBeCloseTo(5.2, 1)
    expect(spot.distanceTo(new Vector3(270, 5.2, -846))).toBeLessThan(0.3)
  })

  it('has a cabin at each station at least every 20 seconds', () => {
    for (const station of [0, 1]) for (let time = 0; time < PERIOD; time += 1) {
      const wait = Array.from({ length: 21 }, (_, s) => s).find((s) => Array.from({ length: CABINS }, (_, i) => docking(cabinPhase(i, time + s))).some((dock) => dock?.station === station))
      expect(wait).toBeLessThanOrEqual(8)
    }
  })

  it('knows how long the ride still takes', () => {
    expect(secondsToNextStop(12)).toEqual({ station: 1, seconds: 68 })
    expect(secondsToNextStop(PERIOD - 1)).toEqual({ station: 0, seconds: 1 })
  })

  it('carries passengers high over the bay', () => {
    const [, middle] = loop.ropeAt(0.5)
    expect(middle).toBeGreaterThan(50)
  })
})
