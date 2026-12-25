import type { BufferGeometry } from 'three'
import { ball, box, loft, move, ring, rod, soft } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam } from './places'

// The old sailing boats of Hạ Long: dark varnished wood and brown sails with ribs, like the wings of a bat. The bow points to +x.

const HULL = '#4e2f1e', DECK = '#8a6040', TRIM = '#b98a4a', SAIL = '#8f3f22', SPAR = '#3e291b'
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
/** Place, half the width, keel, rim. */
const RIBS: [number, number, number, number][] = [[-7.6, 1.55, 0.1, 2.15], [-6.8, 1.85, -0.5, 1.9], [-4.6, 2.1, -0.9, 1.5], [-1.5, 2.2, -1, 1.3], [1.6, 2.1, -0.95, 1.35], [4.4, 1.65, -0.75, 1.65], [6.3, 0.95, -0.3, 2.1], [7.6, 0.28, 0.5, 2.6]]
export const JUNK = { half: [7.6, 2.2] as [number, number], deck: 0.85 }

const skin = (low: number, high: number, grow: number, color: string, inside = false) => loft(RIBS.map(([x, half, keel, rim]): Vec3[] => {
  const side = range(6, (i): Vec3 => { const s = low + (high - low) * (i / 5); return [x, keel + (rim - keel) * s, (half + grow) * Math.min(1, Math.sin(Math.min(s * 1.2 + 0.1, 1) * Math.PI * 0.5) * 1.02)] }), whole = [...[...side].reverse(), ...side.map(([a, b, c]): Vec3 => [a, b, -c])]
  return inside ? whole.reverse() : whole
}), color, { surface: 'planks' })

/** A sail between ribs of bamboo that open like a fan. Its luff stands `ahead` of the mast. Drawn from both sides. */
function sail(mast: Vec3, high: number, wide: number, foot: number): BufferGeometry[] {
  const RIB = 7, edge = (t: number): [number, number, number] => [wide * 0.24 * (1 - t * 0.5), -wide * (0.95 - 0.55 * t ** 1.6) - 0.35 * Math.sin(t * Math.PI), foot + (high - foot) * t]
  const lift = (t: number) => 0.18 + 0.75 * t, at = (t: number, s: number): Vec3 => {
    const [front, back, y] = edge(t), u = t * RIB, sag = Math.sin((u % 1) * Math.PI) * 0.16
    return [mast[0] + front + (back - front) * s, mast[1] + y + s * lift(t) * wide * 0.45, mast[2] + 0.16 + Math.sin(s * Math.PI) * 0.34 + sag * Math.sin(s * Math.PI)]
  }
  const rows = range(RIB * 4 + 1, (j) => range(13, (i) => at(j / (RIB * 4), i / 12)))
  return [
    loft(rows, SAIL), loft(rows.map((row) => [...row].reverse()), SAIL),
    ...range(RIB + 1, (j) => j / RIB).flatMap((t) => range(6, (i) => { const [a, b] = [at(t, i / 6), at(t, (i + 1) / 6)]; return beam([a[0], a[1], a[2] + 0.04], [b[0], b[1], b[2] + 0.04], 0.07, TRIM) })),
    ...range(RIB, (j) => { const a = at((j + 1) / RIB, 1), end: Vec3 = [mast[0] - wide * 1.25, mast[1] + 0.9, mast[2]]; return beam(a, end, 0.016, '#cbbd98') }),
  ]
}

export function junk(): BufferGeometry[] {
  const { deck } = JUNK, stern = RIBS[0]!
  return [
    skin(0, 1, 0, HULL), skin(0.45, 1, -0.06, '#6b4630', true), skin(0.86, 1.02, 0.05, TRIM), skin(0.66, 0.71, 0.03, '#a8402c'),
    box(0.14, 2.1, 3, HULL, { at: [stern[0], 1.1, 0], surface: 'planks' }), box(0.16, 0.2, 3.2, TRIM, { at: [stern[0], 2.1, 0] }), box(0.2, 2, 0.18, SPAR, { at: [7.62, 1.75, 0], turn: [0, 0, -0.2] }),
    loft(RIBS.slice(0, 7).map(([x, half]): Vec3[] => [[x, deck, -half * 0.97], [x, deck, half * 0.97]]), DECK, { surface: 'planks' }),
    // A roof of slats over the benches, with rolled mats and lanterns
    ...[-5.6, -2.9, -0.2].flatMap((x) => [-1.5, 1.5].map((z) => rod(0.06, 0.07, 2.15, SPAR, { at: [x, deck + 1.07, z] }, 7))), box(6.3, 0.09, 3.7, '#7a5232', { at: [-2.9, deck + 2.2, 0], surface: 'planks' }), box(6.5, 0.07, 0.14, TRIM, { at: [-2.9, deck + 2.16, 1.86] }), box(6.5, 0.07, 0.14, TRIM, { at: [-2.9, deck + 2.16, -1.86] }),
    ...[-1, 1].flatMap((side) => [box(5, 0.07, 0.42, DECK, { at: [-2.9, deck + 0.45, side * 1.45] }), box(4.9, 0.42, 0.06, SPAR, { at: [-2.9, deck + 0.21, side * 1.28] }), ...range(3, (i) => soft(0.62, 0.09, 0.4, ['#a8402c', '#d9b65a', '#3f7f7a'][i]!, { at: [-4.4 + i * 1.5, deck + 0.52, side * 1.45] })), rod(0.09, 0.09, 5.4, '#c9ab6e', { at: [-2.9, deck + 2.02, side * 1.7], turn: [0, 0, Math.PI / 2] }, 8)]),
    ...[-4.6, -1.2].map((x) => ball(0.15, '#ffd39a', { at: [x, deck + 1.86, 0], surface: 'lamp' }, 9)),
    // A bench at the bow for whoever wants to see everything
    box(0.44, 0.07, 1.7, DECK, { at: [3.55, deck + 0.45, 0] }), ...[-0.65, 0.65].map((z) => box(0.36, 0.44, 0.08, SPAR, { at: [3.55, deck + 0.22, z] })),
    rod(0.09, 0.15, 10.6, SPAR, { at: [0.5, deck + 5.3, 0] }, 10), rod(0.07, 0.11, 7, SPAR, { at: [5.3, deck + 3.5, 0], turn: [0, 0, -0.06] }, 9), ...sail([0.5, deck, 0], 10.2, 5.2, 2.7), ...sail([5.4, deck, 0], 6.7, 2.7, 1.9),
    beam([0.5, deck + 10.4, 0], [7.5, 2.7, 0], 0.03, '#cbbd98'), beam([0.5, deck + 10.4, 0], [-7.5, 2.3, 0], 0.03, '#cbbd98'),
    // Rudder, coil, barrels, tyres, the flag at the stern
    box(0.9, 1.9, 0.09, SPAR, { at: [-7.95, 0.2, 0] }), rod(0.035, 0.04, 2, SPAR, { at: [-6.9, 2.25, 0], turn: [0, 0, 1.45] }, 6), ...move([ring(0.27, 0.06, '#c9b98f', { turn: [Math.PI / 2, 0, 0] }, 14), ring(0.24, 0.06, '#c9b98f', { at: [0, 0.09, 0], turn: [Math.PI / 2, 0, 0] }, 14)], { at: [5.9, deck + 0.42, 0] }),
    ...[-4, 0.5, 3.6].flatMap((x) => [-1, 1].map((side) => ring(0.29, 0.1, '#1d1f21', { at: [x, 0.75, side * (x > 3 ? 1.95 : 2.28)] }, 12))), rod(0.025, 0.03, 2.2, '#e9e6dc', { at: [-7.4, 3.1, 0] }, 6), box(0.9, 0.6, 0.02, '#d3222a', { at: [-7.88, 3.85, 0] }),
  ]
}

/** A slim rowing boat of bamboo, tarred black, 4.6 m long. */
export const sampan = (): BufferGeometry[] => {
  const ribs: [number, number, number, number][] = [[-2.3, 0.35, 0.12, 0.5], [-1.5, 0.58, -0.05, 0.4], [0, 0.66, -0.1, 0.36], [1.5, 0.55, -0.04, 0.42], [2.35, 0.2, 0.2, 0.6]]
  const side = (grow: number) => ribs.map(([x, half, keel, rim]): Vec3[] => [[x, rim, half + grow], [x, (keel + rim) / 2, half * 0.92 + grow], [x, keel, half * 0.55], [x, keel, -half * 0.55], [x, (keel + rim) / 2, -half * 0.92 - grow], [x, rim, -half - grow]])
  return [loft(side(0), '#2f2a24'), loft(side(-0.03).map((rib) => rib.reverse()), '#8a6a42', { surface: 'planks' }), box(0.24, 0.04, 1.2, '#8a6a42', { at: [-0.6, 0.3, 0] }), box(0.24, 0.04, 1.15, '#8a6a42', { at: [0.9, 0.3, 0] }), ...[-1, 1].map((z) => rod(0.02, 0.025, 2.4, '#b98a5a', { at: [0.25, 0.45, z * 1.15], turn: [z * 1.15, 0, 0.1] }, 6)), ...[-1, 1].map((z) => soft(0.16, 0.5, 0.03, '#b98a5a', { at: [0.32, 0, z * 2.25], turn: [z * 1.15, 0, 0] }))]
}
