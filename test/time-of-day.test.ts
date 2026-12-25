import { expect, it } from 'vitest'
import { advanceDay, dayClock, setHour, skipTo } from '@/entities/time-of-day'
import { formatHour, isWithin, partOfDay } from '@/shared/lib/hours'

it('passes one day in 24 minutes, over midnight', () => {
  setHour(23.5)
  for (let i = 0; i < 60 * 60; i++) advanceDay(1 / 60)
  expect(dayClock.hour).toBeCloseTo(0.5, 3)
})

it('races forward to the chosen hour, never backward, and then goes on as usual', () => {
  setHour(20)
  skipTo(5.5)
  let last = 20
  for (let i = 0; i <= 300; i++) {
    advanceDay(1 / 60)
    const now = dayClock.hour < 12 ? dayClock.hour + 24 : dayClock.hour
    expect(now).toBeGreaterThanOrEqual(last)
    last = now
  }
  expect(dayClock.hour).toBeCloseTo(5.5, 1)
  advanceDay(60)
  expect(dayClock.hour).toBeCloseTo(6.5, 1)
})

it('understands stretches that pass midnight', () => {
  expect(isWithin(23, [18, 5])).toBe(true)
  expect(isWithin(4, [18, 5])).toBe(true)
  expect(isWithin(12, [18, 5])).toBe(false)
  expect(isWithin(6, [5, 9])).toBe(true)
  expect(isWithin(9.5, [5, 9])).toBe(false)
})

it('names and prints hours', () => {
  expect([0, 6, 12, 17, 20].map(partOfDay)).toEqual(['Đêm khuya', 'Bình minh', 'Trưa', 'Hoàng hôn', 'Buổi tối'])
  expect(formatHour(17.99)).toBe('17:50')
  expect(formatHour(0.2)).toBe('00:10')
})
