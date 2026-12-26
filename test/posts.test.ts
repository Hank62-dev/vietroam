import { describe, expect, it } from 'vitest'
import { box, rod } from '@/shared/lib/mesh-kit'
import { postsOf } from '@/shared/nature/lib/posts'

describe('the columns in a building', () => {
  it('finds what stands upright and is as thick as an arm or more', () => {
    const [round, square, ...rest] = postsOf([rod(0.2, 0.25, 3, '#fff', { at: [4, 1.5, -2] }), box(0.4, 2.6, 0.3, '#fff', { at: [0, 1.3, 0] })])
    expect(round).toMatchObject({ shape: 'cylinder', hidden: true })
    expect(round!.position.map((value) => +value.toFixed(2))).toEqual([4, 0, -2])
    expect(square).toMatchObject({ shape: 'box' })
    expect(rest).toEqual([])
  })
  it('leaves out walls, rails, wires, steps and whatever leans', () => {
    expect(postsOf([box(6, 3, 0.2, '#fff'), box(0.4, 0.5, 0.4, '#fff'), rod(0.02, 0.02, 3, '#fff'), rod(0.1, 0.1, 3, '#fff', { turn: [0, 0, 0.28] }), rod(0.1, 0.1, 3, '#fff', { turn: [Math.PI / 2, 0, 0] })])).toEqual([])
  })
})
