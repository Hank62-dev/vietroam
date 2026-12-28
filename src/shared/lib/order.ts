import type { Material, WebGLRenderer } from 'three'

// The ground is behind nearly everything and costs the most per pixel, so it comes after all that stands on it: what is
// hidden then is never worked out. Leaves have holes and come in between.

const ranks = new WeakMap<Material, number>()
/** Has things of this material drawn after the others: 1 for leaves, 2 for the ground. */
export function late<M extends Material>(material: M, rank: 1 | 2): M {
  ranks.set(material, rank)
  return material
}

interface Item { groupOrder: number; renderOrder: number; material: Material; z: number; id: number }
/** Like three's own order, with the rank of the material before its number. */
export const inOrder = (a: Item, b: Item) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (ranks.get(a.material) ?? 0) - (ranks.get(b.material) ?? 0) || a.material.id - b.material.id || a.z - b.z || a.id - b.id
export const sortThings = (gl: WebGLRenderer) => gl.setOpaqueSort(inOrder as unknown as Parameters<WebGLRenderer['setOpaqueSort']>[0])
