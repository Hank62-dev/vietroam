import { describe, expect, it } from 'vitest'
import { judgeShot, judgeSketch, nearestSketch, type Sketch, type View } from '@/entities/sketch'

const shot = { position: [10, 2, 20] as [number, number, number], yaw: 0, pitch: 0, fov: 50 }
const from = (change: Partial<View>): View => ({ ...shot, roll: 0, ...change })
const judge = (change: Partial<View>) => judgeShot(from(change), shot)

describe('judging a picture against the drawing', () => {
  it('accepts the exact spot and small mistakes', () => {
    expect(judge({}).match).toBe(true)
    expect(judge({ position: [11, 2.3, 21], yaw: 0.05, pitch: -0.05, roll: 0.04, fov: 54 }).match).toBe(true)
  })

  // Yaw 0 looks along -z with +x on the right.
  it.each([
    ['Lùi lại một chút', { position: [10, 2, 15] }],
    ['Tiến lên một chút', { position: [10, 2, 25] }],
    ['Bước sang phải một chút', { position: [6, 2, 20] }],
    ['Bước sang trái một chút', { position: [14, 2, 20] }],
    ['Đưa máy lên cao hơn', { position: [10, 0.5, 20] }],
    ['Quay máy sang phải', { yaw: 0.3 }],
    ['Quay máy sang trái', { yaw: -0.3 }],
    ['Quay máy sang trái', { yaw: -2, position: [10, 2, 10] }],
    ['Ngước máy lên', { pitch: 0.3 }],
    ['Chúc máy xuống', { pitch: -0.3 }],
    ['Zoom vào gần hơn', { fov: 75 }],
    ['Zoom ra rộng hơn', { fov: 30 }],
    ['Giữ máy cho thẳng', { roll: 0.3 }],
  ] as [string, Partial<View>][])('says "%s"', (hint, change) => expect(judge(change)).toEqual({ match: false, hint }))

  it('gives directions as seen by the player, whichever way the drawing looks', () => {
    const west = { ...shot, yaw: Math.PI / 2 }                     // looks along -x
    expect(judgeShot({ ...west, roll: 0, position: [15, 2, 20] }, west).hint).toBe('Tiến lên một chút')
    expect(judgeShot({ ...west, roll: 0, position: [10, 2, 25] }, west).hint).toBe('Bước sang phải một chút')
  })

  it('treats a full turn as no turn', () => expect(judge({ yaw: Math.PI * 2 + 0.02 }).match).toBe(true))

  it('demands a better aim when the drawing is zoomed in', () => {
    expect(judgeShot(from({ yaw: 0.08, fov: 25 }), { ...shot, fov: 25 }).match).toBe(false)
    expect(judge({ yaw: 0.08 }).match).toBe(true)
  })
})

it('finds the closest unfinished sketch within reach', () => {
  const sketch = (id: string, x: number) => ({ id, stand: [x, 0, 0] }) as unknown as Sketch
  const all = [sketch('a', 0), sketch('b', 10)]
  expect(nearestSketch(all, [], [2, 0, 0], 20)?.id).toBe('a')
  expect(nearestSketch(all, ['a'], [2, 0, 0], 20)?.id).toBe('b')
  expect(nearestSketch(all, [], [50, 0, 0], 20)).toBeNull()
})

it('asks to wait when only the light is wrong', () => {
  const sketch = { shot, hours: [5, 9] as [number, number], drawnAt: 6 }
  expect(judgeSketch(from({}), sketch, 7).match).toBe(true)
  expect(judgeSketch(from({}), sketch, 13)).toMatchObject({ match: false, early: true, hint: expect.stringContaining('bình minh') })
  expect(judgeSketch(from({ yaw: 0.3 }), sketch, 13)).toEqual({ match: false, hint: 'Quay máy sang phải' })
})
