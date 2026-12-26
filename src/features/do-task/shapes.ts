import type { BufferGeometry } from 'three'
import { ball, blob, capsule, cone, move, rod, slab, turned, type Place } from '@/shared/lib/mesh-kit'

/** A leaf hat, upright. */
export const hatShape = (color: string, place: Place) => turned([[0.21, 0], [0.105, 0.09], [0.012, 0.165], [0, 0.166]], color, { ...place, surface: 'planks' }, 28)
/** A small stove of clay with embers in it. */
export const bowlOfCoals = (): BufferGeometry[] => [turned([[0.2, 0], [0.22, 0.05], [0.18, 0.16], [0.27, 0.4], [0.25, 0.42], [0.19, 0.32], [0, 0.3]], '#a8603c', { surface: 'plaster' }, 22), ...Array.from({ length: 14 }, (_, i) => blob(0.04, i % 3 ? '#ff7a2c' : '#2a2320', { at: [Math.cos(i * 2.4) * 0.12 * ((i % 4) / 3), 0.35, Math.sin(i * 2.4) * 0.12 * ((i % 4) / 3)], surface: i % 3 ? 'lamp' : 'plain' }, 0))]
/** Silver, head up, as it hangs from the hook. */
export const fishShape = (): BufferGeometry[] => [
  capsule(0.052, 0.2, '#9fb4bd', { scale: [0.62, 1, 1.15] }), capsule(0.046, 0.19, '#e4e6dc', { at: [0, 0, -0.018], scale: [0.6, 1, 0.9] }), ...[-1, 1].map((k) => ball(0.011, '#1c1f22', { at: [k * 0.03, 0.115, 0.0] }, 7)),
  ...move([slab([[0, 0], [0.07, -0.11], [0.0, -0.07], [-0.07, -0.11]], 0.008, '#7f959e')], { at: [0, -0.14, 0], turn: [0, Math.PI / 2, 0] }), cone(0.03, 0.1, '#7f959e', { at: [0, 0.0, 0.075], scale: [0.2, 1, 1] }, 5), rod(0.004, 0.004, 0.05, '#dfe3e4', { at: [0, 0.17, 0] }, 4),
]
/** Hangs by its arms: the arms up, the fins at the bottom. */
export const squidShape = (): BufferGeometry[] => [
  turned([[0, -0.2], [0.02, -0.17], [0.045, -0.06], [0.05, 0.03], [0.044, 0.08], [0, 0.085]], '#e6b8ae', {}, 18), ...Array.from({ length: 26 }, (_, i) => ball(0.0045, '#a8504a', { at: [Math.cos(i * 2.4) * 0.046, -0.08 + (i / 26) * 0.14, Math.sin(i * 2.4) * 0.046] }, 5)),
  slab([[0, -0.2], [0.085, -0.13], [0.02, -0.06], [-0.02, -0.06], [-0.085, -0.13]], 0.008, '#dca49a'), ball(0.036, '#e2aca2', { at: [0, 0.1, 0] }, 12), ...[-1, 1].map((k) => ball(0.013, '#1c1f22', { at: [k * 0.032, 0.1, 0] }, 8)),
  ...Array.from({ length: 8 }, (_, i) => rod(0.003, 0.009, 0.13, '#d9988e', { at: [Math.cos(i * 0.785) * 0.03, 0.18, Math.sin(i * 0.785) * 0.03], turn: [Math.sin(i * 0.785) * 0.3, 0, -Math.cos(i * 0.785) * 0.3] }, 5)),
]
export const goatShape = (): { body: BufferGeometry[]; leg: BufferGeometry[]; head: BufferGeometry[] } => ({
  // Looks towards -z
  body: [capsule(0.17, 0.42, '#efeae0', { at: [0, 0.62, 0.02], turn: [Math.PI / 2, 0, 0], scale: [1, 1, 1.12] }), blob(0.15, '#e4ddd0', { at: [0, 0.56, 0.12], scale: [1.05, 0.9, 1.3] }, 2), rod(0.075, 0.11, 0.3, '#efeae0', { at: [0, 0.79, -0.33], turn: [-0.75, 0, 0] }, 10), cone(0.035, 0.13, '#dcd4c6', { at: [0, 0.76, 0.33], turn: [0.7, 0, 0] }, 7)],
  leg: [rod(0.042, 0.03, 0.26, '#e6dfd2', { at: [0, -0.12, 0] }, 8), rod(0.026, 0.024, 0.22, '#d9d0c0', { at: [0, -0.34, 0.01] }, 8), rod(0.03, 0.034, 0.05, '#3a2f28', { at: [0, -0.465, 0] }, 8)],
  head: [capsule(0.07, 0.12, '#f2ede4', { at: [0, 0.02, -0.08], turn: [Math.PI / 2 - 0.35, 0, 0] }), ball(0.045, '#e0c8b8', { at: [0, -0.035, -0.17] }, 9), ...[-1, 1].flatMap((k) => [rod(0.008, 0.017, 0.17, '#6a5a48', { at: [k * 0.045, 0.14, 0.05], turn: [0.55, 0, -k * 0.14] }, 7), cone(0.028, 0.12, '#e6dccd', { at: [k * 0.1, 0.03, 0.01], turn: [0, 0, -k * 1.9], scale: [1, 1, 0.45] }, 6), ball(0.012, '#2a2018', { at: [k * 0.058, 0.045, -0.07] }, 7)]), cone(0.022, 0.1, '#d8cfbf', { at: [0, -0.1, -0.13], turn: [Math.PI, 0, 0] }, 6)],
})

const dice = (i: number) => { const s = Math.sin(i * 63.1 + 2.3) * 7919.7; return s - Math.floor(s) }, some = <T,>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
/** Daisies in a ridge of earth that hands have heaped up: heads down on the ground when thirsty, up in the light once watered. */
export const flowerBed = (seed: number, fresh: boolean): BufferGeometry[] => [
  ...some(26, (i) => blob(0.13 + dice(i + seed) * 0.05, ['#553c29', '#5f4530', '#4a3323'][i % 3]!, { at: [((i % 13) / 12 - 0.5) * 1.15, 0.015 + dice(i + 3) * 0.02, (Math.floor(i / 13) - 0.5) * 0.24 + (dice(i + 7) - 0.5) * 0.08], scale: [1.1, 0.62, 1.05], turn: [0, i * 1.3, 0], surface: 'concrete' }, 2)),
  ...some(12, (i) => {
    const x = ((i % 6) - 2.5) * 0.19 + (dice(i + seed) - 0.5) * 0.07, z = (Math.floor(i / 6) - 0.5) * 0.22 + (dice(i + 11) - 0.5) * 0.06, tall = 0.3 + dice(i * 3 + seed) * 0.12, way = i * 2.1 + seed, green = fresh ? ['#4f8a35', '#5d9a3c'][i % 2]! : ['#8b8748', '#7a7a44'][i % 2]!
    // The stem in four pieces, each of which leans a little more than the one below.
    const bend = fresh ? 0.07 : 0.62, dots: [number, number, number][] = [[x, 0.06, z]]
    for (let k = 0; k < 4; k++) { const [a, b, c] = dots[k]!, lean = bend * (k + 0.4), long = tall / 4; dots.push([a + Math.sin(lean) * long * Math.cos(way), Math.max(b + Math.cos(lean) * long, 0.09), c + Math.sin(lean) * long * Math.sin(way)]) }
    const head = dots[4]!, tip = fresh ? 0.25 + dice(i + 5) * 0.3 : 2.1, petals = fresh ? ['#e87aa6', '#f4c23c', '#f6f1e6', '#d8485a', '#e9e2f4'][(i + seed) % 5]! : '#b09a78'
    return [
      ...some(4, (k) => { const [a, b, c] = dots[k]!, [d, e, f] = dots[k + 1]!, lean = Math.atan2(Math.hypot(d - a, f - c), e - b); return move([rod(0.008, 0.009, Math.hypot(d - a, e - b, f - c) + 0.008, green, {}, 6)], { at: [(a + d) / 2, (b + e) / 2, (c + f) / 2], turn: [0, -way, -lean] }) }).flat(),
      ...some(6, (k) => { const [a, b, c] = dots[k % 3]!, round = way + k * 2.4, drop = fresh ? 0.45 : -0.5; return move([blob(0.075, green, { at: [0.07, 0, 0], scale: [1, 0.07, 0.36] }, 1)], { at: [a, b + 0.02 + (k > 2 ? 0.03 : 0), c], turn: [0, round, drop] }) }).flat(),
      ...move([...some(11, (k) => { const a = k * 0.571; return blob(0.032, petals, { at: [Math.cos(a) * 0.043, 0.004, Math.sin(a) * 0.043], turn: [0, -a, fresh ? 0.18 : -0.7], scale: [1, 0.14, 0.36] }, 1) }), ball(0.02, fresh ? '#d99a26' : '#6f5a3a', { at: [0, 0.008, 0], scale: [1, 0.6, 1] }, 10)], { at: head, turn: [0, -way, -tip] }),
    ]
  }).flat(),
]
