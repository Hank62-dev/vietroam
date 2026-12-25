import { expect, it } from 'vitest'
import { pickTarget, type Interactable } from '@/entities/interactable'

const thing = (id: string, x: number, z: number, y = 0): Interactable => ({ id, position: [x, y, z], radius: 3, prompt: '', action: { type: 'photo' } })

it('offers nothing out of reach, near or high', () => {
  expect(pickTarget([thing('far', 0, -4), thing('above', 0, -1, 6)], [0, 0, 0], 0)).toBeNull()
})

it('prefers what the player looks at over something slightly closer behind', () => {
  const things = [thing('behind', 0, 1.6), thing('ahead', 0, -2)]
  expect(pickTarget(things, [0, 0, 0], 0)?.id).toBe('ahead')
  expect(pickTarget(things, [0, 0, 0], Math.PI)?.id).toBe('behind')
})
