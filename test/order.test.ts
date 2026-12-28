import { MeshBasicMaterial } from 'three'
import { describe, expect, it } from 'vitest'
import { inOrder, late } from '@/shared/lib/order'
import { hedge, pineTree, shadeTree } from '@/shared/nature/models/foliage'

const item = (material: MeshBasicMaterial, z: number, renderOrder = 0) => ({ groupOrder: 0, renderOrder, material, z, id: z })

describe('The order of drawing', () => {
  const ground = late(new MeshBasicMaterial(), 2), leaves = late(new MeshBasicMaterial(), 1), house = new MeshBasicMaterial()
  it('puts the ground behind what stands on it, although it was made first', () => {
    const near = item(house, 1), far = item(house, 9), tree = item(leaves, 0), land = item(ground, 0)
    expect([land, far, tree, near].sort(inOrder)).toEqual([near, far, tree, land])
  })
  it('still obeys an order that was asked for', () => { const sky = item(house, 0, 1), land = item(ground, 0); expect([sky, land].sort(inOrder)).toEqual([land, sky]) })
})

describe('Plants from afar', () => {
  it.each([['a tree', shadeTree(1)], ['a hedge', hedge(3, 1, 2)], ['a pine', pineTree(1)]])('have fewer leaves but fill the same space: %s', (_, { leaves, far }) => {
    expect(far!.leaves.index!.count).toBeLessThan(leaves.index!.count * 0.6)
    leaves.computeBoundingBox(); far!.leaves.computeBoundingBox()
    const full = leaves.boundingBox!, thin = far!.leaves.boundingBox!
    for (const axis of ['x', 'y', 'z'] as const) expect(Math.abs((thin.max[axis] - thin.min[axis]) / (full.max[axis] - full.min[axis]) - 1)).toBeLessThan(0.35)
  })
})
