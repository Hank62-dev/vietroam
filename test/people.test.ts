import { PlaneGeometry } from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { squeezePast } from '@/features/move-player/lib/rider'
import { createWalker } from '@/features/move-player/lib/walker'
import type { Vec3 } from '@/shared/lib/world'

const flat = new PlaneGeometry(60, 60).rotateX(-Math.PI / 2)
const lane = (half: number) => createCharacterWorld({ grounds: [{ positions: flat.getAttribute('position').array as Float32Array, indices: new Uint32Array(flat.getIndex()!.array) }], blocks: [-1, 1].map((side) => ({ shape: 'box' as const, position: [side * (half + 0.5), 0, 0] as Vec3, size: [1, 3, 20] as Vec3, color: '#888' })) })
let wide: CharacterWorld, narrow: CharacterWorld
beforeAll(async () => { await loadPhysics(); wide = lane(8); narrow = lane(0.45) })

/** Walks 6 m straight ahead; somebody stands in the middle of the way. */
function pass(world: CharacterWorld, aside: number, run: boolean) {
  const walker = createWalker(world, [aside, 0, 3]), body = { x: 0, y: 0, z: 0 }
  let nearest = Infinity, time = 0
  for (; time < 14 && walker.feet[2] > -3; time += 1 / 60) {
    walker.step({ x: 0, z: -1, run, jump: false }, 1 / 60)
    squeezePast(world, walker.feet, [body], 1 / 60)
    nearest = Math.min(nearest, Math.hypot(walker.feet[0], walker.feet[2]))
  }
  return { nearest, time }
}

describe('Bumping into somebody', () => {
  it.each([0, 0.05, 0.2, -0.3])('slides around them, %f m from the middle', (aside) => { const { nearest, time } = pass(wide, aside, false); expect(time).toBeLessThan(6); expect(nearest).toBeGreaterThan(0.2) })
  it('never locks anybody in, not even in the narrowest lane', () => { expect(pass(narrow, 0, false).time).toBeLessThan(12); expect(pass(narrow, 0.1, true).time).toBeLessThan(6) })
  it('leaves people on the bridge above alone', () => { const feet: Vec3 = [0.1, 0, 0]; squeezePast(wide, feet, [{ x: 0, y: 4, z: 0 }], 1); expect(feet[0]).toBe(0.1) })
})
