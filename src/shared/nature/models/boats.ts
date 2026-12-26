import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, loft, move, ring, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boat } from './beach'

// Boats that float: y = 0 is the water line, the bow points to +x.

const RED = '#c8412f', OXIDE = '#7d3226', WHITE = '#f0ede2', YELLOW = '#e8b83c', WOOD = '#8a5a3c', PALE_WOOD = '#b98a5a', DARK = '#39434a', STEEL = '#aab3b8', LIGHT = '#eafff4'

type Rib = [x: number, half: number, keel: number, rim: number]
const RIBS: Rib[] = [[-7.6, 1.6, -0.2, 1.8], [-6.6, 1.95, -0.8, 1.62], [-4, 2.2, -1, 1.45], [-1, 2.25, -1.05, 1.4], [2, 2.12, -1, 1.55], [4.4, 1.7, -0.8, 1.95], [6.3, 1.05, -0.35, 2.5], [7.7, 0.42, 0.35, 3], [8.6, 0.04, 1.3, 3.45]]
const SHARES = [0, 0.2, 0.45, 0.72, 1]

/** Planks between two heights, each a share of the way from keel to rim. */
function skin(low: (rib: Rib) => number, high: (rib: Rib) => number, grow: number, color: string, inside = false) {
  return loft(RIBS.map((rib): Vec3[] => {
    const [x, half, keel, rim] = rib, from = low(rib), to = high(rib)
    const side = SHARES.map((step): Vec3 => { const share = from + (to - from) * step; return [x, keel + (rim - keel) * share, (half + grow) * Math.min(1, Math.sin(Math.min(share * 1.25 + 0.12, 1) * Math.PI * 0.5) * 1.02)] })
    const whole = [...[...side].reverse(), ...side.map(([a, b, c]): Vec3 => [a, b, -c])]
    return inside ? whole.reverse() : whole
  }), color, { surface: inside ? 'planks' : undefined })
}
const water = ([, , keel, rim]: Rib) => Math.min(Math.max((0.12 - keel) / (rim - keel), 0), 1), all = (share: number) => () => share

/** Rows of lamps that call the squid at night. */
const lampRow = (from: number, to: number, y: number, z: number) => [rod(0.03, 0.03, to - from, STEEL, { at: [(from + to) / 2, y + 0.18, z], turn: [0, 0, Math.PI / 2] }, 5), ...Array.from({ length: 7 }, (_, i) => ball(0.13, LIGHT, { at: [from + ((i + 0.5) / 7) * (to - from), y, z], scale: [1, 1.4, 1], surface: 'lamp' }, 7))]

/** Five points, for the flag. */
const star = Array.from({ length: 10 }, (_, i): [number, number] => { const angle = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.075 : 0.19; return [Math.cos(angle) * r, Math.sin(angle) * r] })

/** A wooden fishing vessel of central Vietnam, 16 m long: high bow with eyes, wheelhouse at the back, booms and lamps for squid. */
export function trawler(paint: string, house: string): BufferGeometry[] {
  const stern = RIBS[0]!, deck = 1.05
  return [
    skin(all(0), all(1), 0, paint), skin(all(0), water, 0.015, OXIDE), skin(all(0.86), all(1.02), 0.05, RED), skin(all(0.76), all(0.85), 0.035, YELLOW), skin(all(0.7), all(0.755), 0.03, WHITE), skin(all(0.5), all(1), -0.05, PALE_WOOD, true),
    box(0.12, 1.75, 3.1, paint, { at: [stern[0] + 0.02, 0.92, 0] }), box(0.14, 0.24, 3.2, RED, { at: [stern[0], 1.7, 0] }),
    loft(RIBS.slice(0, 8).map(([x, half]): Vec3[] => [[x, deck, -half * 0.97], [x, deck, half * 0.97]]), PALE_WOOD, { surface: 'planks' }), loft([[4.6, 1.62, 1.55], [6.3, 2.05, 0.98], [7.7, 2.5, 0.4]].map(([x, y, z]): Vec3[] => [[x!, y!, -z!], [x!, y!, z!]]), PALE_WOOD, { surface: 'planks' }),
    // Stem post, with the red cloth of the first voyage, and the eyes
    box(0.22, 2.5, 0.2, RED, { at: [8.42, 2.55, 0], turn: [0, 0, -0.33] }), box(1.1, 0.12, 0.14, WOOD, { at: [8.2, 3.45, 0], turn: [0, 0, 0.2] }),
    ...[-1, 1].flatMap((side) => [ball(0.34, WHITE, { at: [6.62, 1.72, side * 0.86], scale: [1.35, 0.72, 0.22], turn: [side * 0.25, side * 0.42, 0] }, 12), ball(0.17, '#16191c', { at: [6.68, 1.72, side * 0.925], scale: [1, 1, 0.3], turn: [side * 0.25, side * 0.42, 0] }, 10)]),
    // Wheelhouse with windows all round, a berth behind it and a roof one can stand on
    box(2.6, 1.9, 2.5, house, { at: [-4.1, deck + 0.95, 0] }), box(2.66, 0.62, 2.56, DARK, { at: [-4.1, deck + 1.35, 0] }), ...[-3.1, -4.1, -5.1].flatMap((x) => [-1, 1].map((side) => box(0.1, 0.7, 0.06, house, { at: [x, deck + 1.35, side * 1.27] }))), box(3.2, 0.12, 3, RED, { at: [-4, deck + 1.98, 0] }), box(3.24, 0.05, 3.04, WHITE, { at: [-4, deck + 1.89, 0] }),
    box(1.5, 1.3, 2, house, { at: [-6.1, deck + 0.65, 0] }), box(1.8, 0.08, 2.5, '#2d6f9e', { at: [-6.2, deck + 1.38, 0], turn: [0, 0, 0.03] }),
    // Mast, booms and their ropes, the radio, a flag
    rod(0.05, 0.11, 6.2, WOOD, { at: [0.4, deck + 3.1, 0] }, 8), rod(0.03, 0.05, 2.6, WOOD, { at: [-4, deck + 3.2, 0.7] }, 6), rod(0.015, 0.015, 2.4, STEEL, { at: [-4.8, deck + 3.1, -0.9] }, 4),
    ...[-1, 1].map((side) => rod(0.04, 0.06, 6.4, WOOD, { at: [0.4, deck + 2.9, side * 2.6], turn: [side * 0.95, 0, 0] }, 6)),
    ...([[[0.4, 7, 0], [7.6, 3, 0]], [[0.4, 7, 0], [-6.8, 3.2, 0]], [[0.4, 7, 0], [0.4, 5.6, 5.1]], [[0.4, 7, 0], [0.4, 5.6, -5.1]]] as [Vec3, Vec3][]).map(([a, b]) => { const long = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return rod(0.012, 0.012, long, DARK, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: b[2] ? [Math.atan2(b[2], b[1] - a[1]), 0, 0] : [0, 0, Math.atan2(a[0] - b[0], b[1] - a[1])] }, 4) }),
    box(0.96, 0.64, 0.02, '#d3222a', { at: [-4.5, deck + 4.1, 0.7] }), ...[-1, 1].map((side) => slab(star, 0.012, '#f7d417', { at: [-4.5, deck + 4.1, 0.7 + side * 0.014] })),
    ...[-1, 1].flatMap((side) => [...lampRow(-2.2, 3.8, deck + 2.1, side * 1.75), ...[-2.1, 0.8, 3.7].map((x) => rod(0.03, 0.03, 2.2, STEEL, { at: [x, deck + 1.1, side * 1.75] }, 5))]),
    // On deck: heaps of net, floats, blue barrels, the winch, crates; old tyres along the side
    ball(0.8, '#3f7f56', { at: [2.3, deck + 0.15, 0.5], scale: [1.4, 0.55, 1] }, 10), ball(0.6, '#2f6f86', { at: [3.4, deck + 0.12, -0.6], scale: [1.2, 0.55, 1] }, 10), ...Array.from({ length: 9 }, (_, i) => ball(0.11, i % 2 ? '#e7772c' : WHITE, { at: [2.3 + Math.cos(i * 0.7) * 0.9, deck + 0.42, 0.5 + Math.sin(i * 0.7) * 0.6] }, 6)),
    ...[[-1.9, -1.1], [-1.9, -0.45], [-1.2, -1.15]].map(([x, z]) => rod(0.27, 0.27, 0.85, '#2360a8', { at: [x!, deck + 0.43, z!] }, 10)), rod(0.22, 0.22, 1.3, DARK, { at: [-0.4, deck + 0.55, 0], turn: [Math.PI / 2, 0, 0] }, 10), ...[-1, 1].map((side) => box(0.5, 0.6, 0.08, STEEL, { at: [-0.4, deck + 0.35, side * 0.6] })), ...[0, 1].map((i) => box(0.75, 0.3, 0.5, ['#d8762f', '#3f8f5b'][i]!, { at: [1, deck + 0.16 + i * 0.31, 1.25], turn: [0, i * 0.2, 0] })),
    ...[-5, -2, 1, 3.6].flatMap((x) => [-1, 1].map((side) => ring(0.3, 0.1, '#1d1f21', { at: [x, 0.95, side * (x > 3 ? 2 : 2.33)] }, 12))),
  ]
}

/** Smaller boat with a round roof of woven bamboo, for people and vegetables: a “ghe”. 8 m long. */
export function ghe(paint: string): BufferGeometry[] {
  const arch = (x: number, out = 0): Vec3[] => Array.from({ length: 9 }, (_, i) => { const angle = (i / 8) * Math.PI; return [x, 0.95 + Math.sin(angle) * (1.12 + out), Math.cos(angle) * (1.13 + out)] })
  return [
    ...move(boat(paint, { at: [0, 0, 0], turn: [0, 0, 0] }), { at: [0, -0.35, 0], scale: [1.5, 1.32, 1.45] }),
    loft([arch(-0.2), arch(2.3)], '#a9854f', { surface: 'planks' }), loft([arch(-0.2, -0.04).reverse(), arch(2.3, -0.04).reverse()], '#6f5636', { surface: 'planks' }), ...[-0.2, 1.05, 2.3].map((x) => ring(1.14, 0.035, '#7a5a34', { at: [x, 0.95, 0], turn: [0, Math.PI / 2, 0] }, 14, Math.PI)),
    ball(0.09, '#ffd9a0', { at: [1, 1.9, 0], surface: 'lamp' }, 7), soft(0.7, 0.35, 0.6, '#d8c38f', { at: [-0.6, 0.85, 0.5] }), ring(0.33, 0.1, '#e7772c', { at: [2.45, 1.6, 0], turn: [0, Math.PI / 2, 0] }, 14),
  ]
}

/** A round basket boat the right way up, with its paddle. */
export const coracle = (): BufferGeometry[] => [
  turned([[0.05, -0.2], [0.55, -0.16], [0.88, 0.05], [1.02, 0.42], [0.96, 0.42], [0.82, 0.1], [0.5, -0.08], [0.05, -0.1]], '#a07a48', { surface: 'planks' }, 24), ring(1, 0.05, '#7a5a34', { at: [0, 0.42, 0], turn: [Math.PI / 2, 0, 0] }, 24), box(0.3, 0.08, 1.75, PALE_WOOD, { at: [-0.35, 0.3, 0] }),
  rod(0.022, 0.022, 1.7, PALE_WOOD, { at: [0.75, 0.55, 0.5], turn: [0.4, 0, -0.9] }, 6), soft(0.4, 0.03, 0.18, PALE_WOOD, { at: [1.42, 0.05, 0.72], turn: [0.4, 0, 0.7] }), ball(0.28, '#3f7f56', { at: [0.35, 0.1, -0.35], scale: [1, 0.5, 1] }, 8), capsule(0.12, 0.18, '#e7772c', { at: [0.1, 0.15, 0.5] }), cone(0.2, 0.2, '#d9c48c', { at: [0.35, 0.28, -0.35] }, 10),
]

/** A slim rowing boat of bamboo, tarred black, 4.6 m long. */
export const sampan = (): BufferGeometry[] => {
  const ribs: [number, number, number, number][] = [[-2.3, 0.35, 0.12, 0.5], [-1.5, 0.58, -0.05, 0.4], [0, 0.66, -0.1, 0.36], [1.5, 0.55, -0.04, 0.42], [2.35, 0.2, 0.2, 0.6]]
  const side = (grow: number) => ribs.map(([x, half, keel, rim]): Vec3[] => [[x, rim, half + grow], [x, (keel + rim) / 2, half * 0.92 + grow], [x, keel, half * 0.55], [x, keel, -half * 0.55], [x, (keel + rim) / 2, -half * 0.92 - grow], [x, rim, -half - grow]])
  return [loft(side(0), '#2f2a24'), loft(side(-0.03).map((rib) => rib.reverse()), '#8a6a42', { surface: 'planks' }), box(0.24, 0.04, 1.2, '#8a6a42', { at: [-0.6, 0.3, 0] }), box(0.24, 0.04, 1.15, '#8a6a42', { at: [0.9, 0.3, 0] }), ...[-1, 1].map((z) => rod(0.02, 0.025, 2.4, '#b98a5a', { at: [0.25, 0.45, z * 1.15], turn: [z * 1.15, 0, 0.1] }, 6)), ...[-1, 1].map((z) => soft(0.16, 0.5, 0.03, '#b98a5a', { at: [0.32, 0, z * 2.25], turn: [z * 1.15, 0, 0] }))]
}

/** Flat boats of the river, 6.9 m long, with boards to sit on. */
export const rowingBoat = (): BufferGeometry[] => [...move(sampan(), { scale: [1.5, 1.35, 1.45] }), ...[1.9, 0.5, -0.9].map((x) => box(0.42, 0.05, 1.5, '#a98a5c', { at: [x, 0.42, 0], surface: 'planks' })), ...[1.9, 0.5].flatMap((x) => [-0.4, 0.4].map((z) => soft(0.34, 0.3, 0.12, '#e7772c', { at: [x - 0.3, 0.52, z] })))]
export const BOAT_HALF = [3.45, 0.98] as const
