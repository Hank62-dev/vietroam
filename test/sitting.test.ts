import { describe, expect, it } from 'vitest'
import { stoolBehind, type Seat } from '@/entities/player'
import { createSitting } from '@/features/move-player/lib/sitting'
import type { Vec3 } from '@/shared/lib/world'

const bench: Seat = { position: [10, 2, 30], yaw: 0, view: { yaw: 0, pitch: 0, reach: 4 }, pack: [0.6, 0.45, 0] }
const chair: Seat = { ...bench, yaw: Math.PI / 2, side: 1 }
const away = (a: Readonly<Vec3>, b: Readonly<Vec3>) => Math.hypot(a[0] - b[0], a[2] - b[2])

function sit(seat: Seat, from: Vec3) {
  const sitting = createSitting(seat, from, 1), path: Vec3[] = []
  let pose = sitting.step(0), seconds = 0
  for (; seconds < 12; seconds += 0.02) { pose = sitting.step(0.02); path.push([...pose.position]) }
  return { sitting, path, pose }
}

describe('sitting down', () => {
  it('ends on the seat, looking the right way, from wherever the player comes', () => {
    for (const seat of [bench, chair]) for (let angle = 0; angle < 6.2; angle += 0.4) {
      const { pose } = sit(seat, [10 + Math.sin(angle) * 2, 2, 30 + Math.cos(angle) * 2])
      expect(pose.seated).toBe(true)
      expect(away(pose.position, seat.position)).toBeLessThan(0.1)
      expect(Math.cos(pose.yaw - seat.yaw)).toBeGreaterThan(0.999)
    }
  })

  it('needs no step to the stool behind oneself', () => {
    const seat = stoolBehind([4, 1, -3], 0.7), { path, pose } = sit(seat, [4, 1, -3])
    expect(pose.seated).toBe(true)
    for (const [x, y, z] of path) expect(Math.hypot(x - 4, y - 1, z + 3)).toBeLessThan(0.6)
    // Whoever sits looks the way they stood.
    expect((4 - seat.position[0]) * -Math.sin(0.7) + (-3 - seat.position[2]) * -Math.cos(0.7)).toBeGreaterThan(0.6)
  })
  it('walks around the bench instead of through it', () => {
    const { path } = sit(bench, [10.2, 2, 32])
    for (const [x, , z] of path) if (Math.abs(x - 10) < 0.9 && z > 30.05) expect(z).toBeGreaterThan(30.25)
  })

  it('never jumps, and gets up in front of the seat', () => {
    const { sitting, path } = sit(bench, [8.5, 2, 31])
    for (let i = 1; i < path.length; i++) expect(away(path[i]!, path[i - 1]!)).toBeLessThan(0.08)
    sitting.rise()
    let pose = sitting.step(0.02)
    for (let i = 0; i < 100 && !sitting.done; i++) pose = sitting.step(0.02)
    expect(sitting.done).toBe(true)
    expect(away(pose.position, sitting.entry)).toBeLessThan(0.01)
    expect(pose.position[2]).toBeLessThan(29.5)
  })
})
