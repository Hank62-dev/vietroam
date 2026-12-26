import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, frustum, loft, move, ring, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { boat } from '@/shared/nature/models/beach'
import { beam, chance, railing, range } from '@/shared/nature/models/build'
import { bend } from '../kit/roads'
import { BRIDGE, DECK } from './land'

const GOLD = '#efb41f', AMBER = '#d98c1a', WHITE = '#e9e8e2', CONCRETE = '#b7b5ad', MARBLE = '#e8e5dd', VEINED = '#cfcac0'

// ——— The Dragon Bridge ———

/** From the tip of the tail to the neck: height over the deck, and place along the bridge. */
const SPINE: Vec3[] = [[0, 5.6, 84], [0, 2.6, 81.4], [0, 0.9, 77], [0, 3.6, 70], [0, 4.9, 64.5], [0, 3.2, 58], [0, 0.8, 52], [0, 3.6, 45], [0, 8.8, 34], [0, 11.2, 21], [0, 9.2, 8], [0, 3.8, -4], [0, 0.8, -10.5], [0, 2.6, -17], [0, 3.6, -22], [0, 2.1, -28], [0, 1.6, -32.4], [0, 3.6, -36.6], [0, 6.2, -39.6]]
/** The same with many points, and which way is forward and up at each. */
export const BACK = (() => {
  const points = bend(SPINE, 1)
  return points.map((at, i) => {
    const a = points[Math.max(i - 1, 0)]!, b = points[Math.min(i + 1, points.length - 1)]!, long = Math.hypot(b[1] - a[1], b[2] - a[2]), ty = (b[1] - a[1]) / long, tz = (b[2] - a[2]) / long
    return { at, forward: [ty, tz] as const, up: [-tz, ty] as const, size: Math.min(0.2 + i * 0.045, 1) }
  })
})()
type Joint = (typeof BACK)[number]
/** A place on the body: metres to the side, and out along its back. */
export const onBack = ({ at: [, y, z], up, size }: Joint, aside: number, out: number): Vec3 => [aside * size, y + up[0] * out * size, z + up[1] * out * size]
const TUBES: [aside: number, out: number, thick: number][] = [[0, 1.05, 0.36], [0.98, 0.42, 0.3], [-0.98, 0.42, 0.3], [0.74, -0.7, 0.3], [-0.74, -0.7, 0.3]]
const tube = ([aside, out, thick]: [number, number, number]) => loft(BACK.map((joint): Vec3[] => { const [x, y, z] = onBack(joint, aside, out), r = thick * joint.size; return range(9, (k): Vec3 => { const a = (-k / 8) * Math.PI * 2, u = Math.sin(a) * r; return [x + Math.cos(a) * r, y + joint.up[0] * u, z + joint.up[1] * u] }) }), GOLD, { surface: 'steel' })

/** The head looks out to sea. Built with its nose at +x and turned around. */
const head = (): BufferGeometry[] => {
  const curl = (points: Vec3[], thick: number, color: string) => points.slice(1).map((to, i) => beam(points[i]!, to, thick * (1 - (i / points.length) * 0.8), color))
  const heart = range(26, (i): [number, number] => { const t = (i / 26) * Math.PI * 2; return [0.021 * 16 * Math.sin(t) ** 3, 0.021 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] })
  return [
    soft(2.8, 2, 2.1, GOLD, { at: [-0.1, 0.35, 0] }, 0.7), soft(2.9, 0.95, 1.5, GOLD, { at: [2, 0.5, 0], turn: [0, 0, 0.1] }, 0.4), soft(0.9, 0.7, 1.25, '#f6c63a', { at: [3.35, 0.98, 0] }, 0.3), ...[-1, 1].map((k) => ball(0.17, '#7a4a10', { at: [3.72, 1.12, k * 0.3] }, 9)),
    // The open mouth
    soft(2.7, 0.4, 1.3, GOLD, { at: [1.85, -0.98, 0], turn: [0, 0, -0.32] }, 0.18), soft(2.1, 0.12, 0.8, '#b3261a', { at: [1.8, -0.7, 0], turn: [0, 0, -0.24] }, 0.05), box(1.4, 1.1, 1.1, '#4a120c', { at: [0.7, -0.25, 0] }),
    ...[-1, 1].flatMap((k) => [...range(7, (i) => cone(0.09, i === 6 ? 0.72 : 0.34, WHITE, { at: [0.9 + i * 0.4, 0.02 + i * 0.045 - (i === 6 ? 0.2 : 0), k * 0.62], turn: [Math.PI, 0, 0] }, 7)), ...range(6, (i) => cone(0.08, i === 5 ? 0.6 : 0.28, WHITE, { at: [1 + i * 0.38, -0.62 - i * 0.12, k * 0.5] }, 7))]),
    // Eyes, which have the shape of hearts on the real one too
    ...[-1, 1].flatMap((k) => [ball(0.5, WHITE, { at: [0.95, 1.05, k * 0.82], scale: [1, 0.9, 0.55] }, 14), slab(heart, 0.12, '#c8231c', { at: [1.02, 1.07, k * 1.12] }), soft(1.2, 0.22, 0.4, AMBER, { at: [0.85, 1.52, k * 0.85], turn: [k * 0.3, 0, 0.2] })]),
    ...[-1, 1].flatMap((k) => [
      ...curl([[-0.4, 1.2, k * 0.55], [-1.3, 2.3, k * 0.9], [-2.4, 3, k * 1.15], [-3.5, 3.2, k * 1.2], [-4.2, 3.9, k * 1.25]], 0.36, '#f6d060'), ...curl([[-2.4, 3, k * 1.15], [-2.9, 3.8, k * 1.5], [-3.3, 4.3, k * 1.55]], 0.2, '#f6d060'),
      ...curl([[3, 0.6, k * 0.62], [3.5, 0.2, k * 1.3], [3, -0.5, k * 1.9], [2, -0.7, k * 2.3], [1.2, -0.2, k * 2.6]], 0.13, AMBER), cone(0.3, 1.1, AMBER, { at: [-0.8, 0.8, k * 1.25], turn: [k * 1.1, 0, 0.8] }, 9),
      // The mane, like flames blown back
      ...range(9, (i) => { const a = -0.5 + i * 0.3; return cone(0.27, 1.9 + (i % 2) * 0.7, i % 2 ? AMBER : '#f6c63a', { at: [-1.7 - (i % 2) * 0.3, 0.3 + Math.sin(a) * 1.15, k * Math.cos(a) * 1.05], turn: [k * Math.cos(a) * -0.35, 0, Math.PI / 2 - Math.sin(a) * 0.45] }, 8) }),
    ]),
    ...range(5, (i) => cone(0.13, 1 + (i % 2) * 0.4, AMBER, { at: [0.9 + i * 0.35, -1.35 - i * 0.1, 0], turn: [Math.PI, 0, 0.3] }, 7)),
  ]
}
export const HEAD: Vec3 = [0, DECK + 6.9, -42.2], MOUTH: Vec3 = [0, DECK + 6.4, -46.2]

/** Five steel tubes with golden scales that rise over the road and dive down again. */
export function dragon(): BufferGeometry[] {
  const angle = ({ forward }: Joint) => Math.atan2(-forward[0], forward[1]), wide = 1.02
  return [
    ...move([
      ...TUBES.map(tube), ...BACK.filter((_, i) => i % 3 === 0).map((joint) => ring(0.98 * joint.size, 0.07, AMBER, { at: joint.at, turn: [angle(joint), 0, 0] }, 14)),
      // Scales, corner up, in two rows that overlap
      ...BACK.flatMap((joint, i) => [-1, 1].map((k) => { const row = i % 2 ? 0.42 : -0.38, size = 1.02 * joint.size; return box(0.05, size, size, (i + (k > 0 ? 1 : 0)) % 4 < 2 ? '#f4c235' : '#e3a51d', { at: onBack(joint, k * (wide + (i % 2 ? 0.02 : -0.06)), row), turn: [angle(joint) + Math.PI / 4, 0, k * (i % 2 ? 0.16 : -0.2)], surface: 'steel' }) })),
      ...BACK.filter((_, i) => i % 2 === 0 && i > 2).map((joint) => cone(0.3 * joint.size, 1.25 * joint.size, AMBER, { at: onBack(joint, 0, 1.8), turn: [Math.atan2(joint.up[1], joint.up[0]) + 0.35, 0, 0], scale: [0.35, 1, 1.2] }, 7)),
      // Cables that hold the deck
      ...BACK.filter(({ at: [, y, z] }, i) => i % 3 === 0 && y > 3 && z < 48 && z > -8).flatMap(({ at: [, y, z] }) => [-1, 1].map((k) => rod(0.045, 0.045, y - 0.8, WHITE, { at: [k * 0.8, (y - 0.8) / 2, z] }, 6))),
      ...range(3, (i) => move([cone(0.34 - i * 0.05, 2 - i * 0.3, i % 2 ? GOLD : AMBER, {}, 8)], { at: [0, 6.2 + i * 0.5, 84.8 + i * 0.25], turn: [0.5 + i * 0.35, 0, 0], scale: [0.4, 1, 1] })).flat(),
    ], { at: [0, DECK, 0] }), ...move(head(), { at: HEAD, turn: [0, Math.PI / 2, 0], scale: 1.12 }),
  ]
}

export const PIERS = [50, -10], SMALL_PIERS = [71, -29]
export function deck(): BufferGeometry[] {
  const { z0, z1, half } = BRIDGE, long = z1 - z0, mid = (z0 + z1) / 2
  return [
    box(half * 2, 0.5, long, CONCRETE, { at: [0, DECK - 0.29, mid], surface: 'concrete' }), box(half * 1.5, 0.9, long - 0.1, '#a3a29b', { at: [0, DECK - 0.9, mid], surface: 'concrete' }), ...[-1, 1].flatMap((k) => [box(5.3, 0.03, long, '#4c4e50', { at: [k * 4.7, DECK, mid], surface: 'asphalt' }), box(1.55, 0.12, long, '#c2bbab', { at: [k * 8.15, DECK + 0.02, mid], surface: 'tiles' }), box(0.2, 0.32, long, WHITE, { at: [k * 2, DECK + 0.14, mid], surface: 'concrete' })]),
    ...range(Math.floor(long / 6), (i) => [-1, 1].map((k) => box(0.12, 0.035, 2.4, WHITE, { at: [k * 4.9, DECK + 0.003, z0 + 3 + i * 6] }))).flat(),
    ...PIERS.flatMap((z) => [frustum(6.5, 3, 13, 3.4, 8, CONCRETE, { at: [0, -1.6, z], surface: 'concrete' }), box(9, 1.6, 6, '#a3a29b', { at: [0, -0.4, z], surface: 'concrete' })]), ...SMALL_PIERS.flatMap((z) => [-1, 1].map((k) => rod(0.7, 0.8, DECK - 1, CONCRETE, { at: [k * 5, (DECK - 1) / 2 + 0.4, z], surface: 'concrete' }, 18))),
  ]
}

// ——— Things of marble ———

/** A lion on its base, 1.7 m high, looking to +z. */
export function lion(at: Vec3, turn = 0, color = MARBLE): BufferGeometry[] {
  const cut = { surface: 'concrete' } as const, ring = (y: number, z: number, wide: number, deep: number, tip = 0): Vec3[] => range(17, (i) => { const a = (i / 16) * Math.PI * 2; return [Math.sin(a) * wide, y + Math.cos(a) * deep * Math.sin(tip), z + Math.cos(a) * deep * Math.cos(tip)] })
  const curl = (x: number, y: number, z: number, r: number) => turned([[0, r * 0.55], [r * 0.4, r * 0.5], [r * 0.62, r * 0.2], [r * 0.72, r * 0.32], [r, 0.02], [r, -r * 0.4]], color, { at: [x, y, z], turn: [Math.atan2(z - 0.02, y - 1.32) || 0, 0, -Math.asin(Math.max(-1, Math.min(1, x / 0.42)))], ...cut }, 9)
  return move([
    // A base with a moulding
    box(0.86, 0.12, 1.28, VEINED, { at: [0, 0.06, 0], ...cut }), box(0.74, 0.16, 1.14, VEINED, { at: [0, 0.2, 0], ...cut }), box(0.84, 0.06, 1.24, VEINED, { at: [0, 0.31, 0], ...cut }),
    // Haunches, back and chest in one sweep
    loft([ring(0.34, -0.2, 0.3, 0.34), ring(0.5, -0.22, 0.34, 0.36), ring(0.72, -0.12, 0.29, 0.31, 0.25), ring(0.95, 0.04, 0.25, 0.25, 0.3), ring(1.14, 0.13, 0.24, 0.21, 0.2), ring(1.3, 0.16, 0.2, 0.17)].map((one) => [...one].reverse()), color, cut),
    ...[-1, 1].flatMap((k) => [
      ball(0.2, color, { at: [k * 0.27, 0.52, -0.16], scale: [0.62, 1, 1.35], ...cut }, 16), soft(0.17, 0.12, 0.34, color, { at: [k * 0.3, 0.4, 0.12], ...cut }, 0.05),
      rod(0.085, 0.095, 0.62, color, { at: [k * 0.17, 0.68, 0.34], turn: [-0.1, 0, k * 0.05], ...cut }, 14), ball(0.12, color, { at: [k * 0.18, 0.98, 0.24], scale: [1, 1.3, 1], ...cut }, 14), soft(0.2, 0.13, 0.26, color, { at: [k * 0.185, 0.41, 0.42], ...cut }, 0.05), ...[-0.06, 0, 0.06].map((x) => ball(0.036, color, { at: [k * 0.185 + x, 0.39, 0.55], ...cut }, 8)),
      // Brow, eye and ear
      soft(0.17, 0.07, 0.14, color, { at: [k * 0.115, 1.47, 0.41], turn: [0.3, 0, k * 0.35], ...cut }, 0.03), ball(0.045, '#d9d5ca', { at: [k * 0.115, 1.405, 0.45] }, 12), ball(0.02, '#4a463f', { at: [k * 0.12, 1.402, 0.488] }, 8), cone(0.07, 0.17, color, { at: [k * 0.27, 1.5, 0.2], turn: [0.2, 0, -k * 0.7], ...cut }, 9),
      ball(0.085, color, { at: [k * 0.085, 1.27, 0.54], scale: [1, 0.8, 0.9], ...cut }, 12),
    ]),
    // Head, muzzle, an open mouth with teeth, a wide nose
    ball(0.26, color, { at: [0, 1.36, 0.24], scale: [1, 0.94, 1], ...cut }, 20), soft(0.27, 0.13, 0.26, color, { at: [0, 1.3, 0.46], ...cut }, 0.05), soft(0.23, 0.06, 0.2, color, { at: [0, 1.12, 0.45], turn: [0.18, 0, 0], ...cut }, 0.025), soft(0.2, 0.1, 0.12, '#7d776a', { at: [0, 1.19, 0.44] }, 0.02), ...range(6, (i) => box(0.022, 0.03, 0.02, '#e9e5da', { at: [(i - 2.5) * 0.034, 1.215, 0.575] })), soft(0.13, 0.075, 0.08, color, { at: [0, 1.36, 0.585], ...cut }, 0.03),
    // The mane in rows of curls, a tail like a flame, a ball under one paw, a bell at the neck
    ...[[13, 0.31, 0.17, 0.082], [12, 0.3, 0.05, 0.085], [11, 0.25, -0.05, 0.085]].flatMap(([n, r, z, size]) => range(n!, (i) => { const a = (i / n!) * Math.PI * 2 + z! * 4; return curl(Math.sin(a) * r!, 1.33 + Math.cos(a) * r! * 1.02, z!, size!) })),
    ...range(5, (i) => ball(0.085 - Math.abs(i - 1.5) * 0.012, color, { at: [Math.sin(i * 1.3) * 0.03, 0.55 + i * 0.13, -0.56 + i * 0.035], scale: [0.9, 1.35, 0.7], turn: [0.25, 0, Math.sin(i * 1.3) * 0.5], ...cut }, 10)),
    ball(0.13, color, { at: [0.185, 0.47, 0.5], ...cut }, 16), ball(0.065, color, { at: [0, 1, 0.36], ...cut }, 12), turned([[0.235, 1.04], [0.262, 1.06], [0.235, 1.09]], color, { at: [0, 0, 0.12], ...cut }, 20),
  ], { at, turn: [0, turn, 0] })
}
/** Bowls, vases and lanterns of stone. */
export const vase = (at: Vec3, high: number, color = MARBLE): BufferGeometry[] => [turned([[0, 0], [0.24, 0], [0.26, 0.05], [0.2, 0.1], [0.38, 0.42], [0.42, 0.62], [0.3, 0.86], [0.17, 0.96], [0.25, 1.06], [0.22, 1.06], [0.13, 0.96], [0, 0.94]], color, { at, scale: high, surface: 'concrete' }, 20)]
export const basin = (at: Vec3, color = MARBLE): BufferGeometry[] => move([turned([[0, 0], [0.34, 0], [0.36, 0.08], [0.16, 0.16], [0.16, 0.42], [0.62, 0.64], [0.66, 0.78], [0.58, 0.78], [0.5, 0.66], [0, 0.62]], color, { surface: 'concrete' }, 24), turned([[0, 0.72], [0.56, 0.72]], '#3f6b6a', { surface: 'broth' }, 20), ...range(10, (i) => ball(0.2, color, { at: [Math.cos(i * 0.628) * 0.5, 0.6, Math.sin(i * 0.628) * 0.5], scale: [0.6, 0.9, 0.6] }, 7))], { at })
export const stoneLantern = (at: Vec3): BufferGeometry[] => move([box(0.62, 0.16, 0.62, VEINED, { at: [0, 0.08, 0], surface: 'concrete' }), rod(0.13, 0.17, 0.95, MARBLE, { at: [0, 0.6, 0], surface: 'concrete' }, 8), box(0.52, 0.1, 0.52, MARBLE, { at: [0, 1.1, 0], surface: 'concrete' }), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.08, 0.34, 0.08, MARBLE, { at: [a * 0.16, 1.32, b * 0.16] }))), ball(0.1, '#ffd9a0', { at: [0, 1.3, 0], surface: 'lamp' }, 8), frustum(0.82, 0.82, 0.14, 0.14, 0.34, MARBLE, { at: [0, 1.49, 0], surface: 'concrete' }), ball(0.09, MARBLE, { at: [0, 1.88, 0] }, 8)], { at })
/** Raw blocks, chips on the ground, and an open shed with a tin roof. Open to +z. */
export const workshop = (at: Vec3, w: number, seed: number): BufferGeometry[] => move([
  ...[-w / 2, 0, w / 2].flatMap((x) => [[-2.4, 3.2], [2.4, 2.8]].map(([z, h]) => rod(0.07, 0.08, h!, '#6d7478', { at: [x, h! / 2, z!], surface: 'steel' }, 8))), box(w + 1, 0.06, 6, '#7f9297', { at: [0, 3.05, 0], turn: [0.083, 0, 0], surface: 'steel' }), box(w, 2.6, 0.12, '#cbbfa6', { at: [0, 1.3, -2.5], surface: 'plaster' }), box(w + 0.6, 0.06, 5.6, '#b9b3a6', { at: [0, 0.02, 0], surface: 'concrete' }),
  ...range(5, (i) => box(0.7 + chance(seed + i) * 0.7, 0.55 + chance(seed + i * 3) * 0.8, 0.6 + chance(seed + i * 5) * 0.4, i % 2 ? MARBLE : VEINED, { at: [(chance(seed + i * 7) - 0.5) * (w - 1.4), 0.36, -1.5 + chance(seed + i) * 0.9], turn: [0, chance(seed + i * 9) * 0.8, 0], surface: 'concrete' })),
  ...range(46, (i) => box(0.05 + chance(i + seed) * 0.14, 0.04, 0.04 + chance(i + seed * 2) * 0.1, i % 3 ? '#efede7' : VEINED, { at: [(chance(i * 3 + seed) - 0.5) * w, 0.07, (chance(i * 5 + seed) - 0.3) * 4.4], turn: [0, i, 0.1] })), box(1.5, 0.75, 0.7, '#8a6a48', { at: [w / 2 - 1.3, 0.4, 1], surface: 'planks' }), ...range(4, (i) => rod(0.02, 0.02, 0.3, '#555b5e', { at: [w / 2 - 1.8 + i * 0.25, 0.8, 1], turn: [Math.PI / 2, 0.3 * i, 0] }, 5)),
], { at })

/** The Lady of Mercy of Sơn Trà, white, on a lotus: 67 m to the top. Looks to +z. */
export const ladyOfMercy = (): BufferGeometry[] => [
  turned([[0, 0], [11, 0], [11, 1.2], [8, 1.6], [7, 3], [9.6, 5], [10.2, 6.8], [7.4, 7.4], [0, 7.4]], '#e3e1da', { surface: 'concrete' }, 40), ...range(2, (row) => range(16, (i) => { const a = ((i + row / 2) / 16) * Math.PI * 2; return ball(2, row ? '#f1efe8' : '#e6e4dc', { at: [Math.cos(a) * (9.4 - row * 1.4), 5 + row * 1.6, Math.sin(a) * (9.4 - row * 1.4)], scale: [0.62, 1.15, 0.62] }, 9) })).flat(),
  turned([[6.6, 7.2], [6.3, 12], [5.5, 22], [5, 34], [5.2, 42], [5.7, 48], [5.3, 52], [3.6, 55], [2, 56.6], [0, 57]], '#f1efe8', { scale: [1, 1, 0.78], surface: 'plaster' }, 40), ...range(9, (i) => { const a = -1.1 + i * 0.275; return beam([Math.sin(a) * 6.3, 8, Math.cos(a) * 5], [Math.sin(a) * 4.6, 43, Math.cos(a) * 3.7], 0.5, '#e2dfd6') }),
  ball(2.7, '#f1efe8', { at: [0, 59.4, 0.4], scale: [0.86, 1.12, 0.9] }, 18), turned([[4.4, 50], [4, 55], [3.2, 59], [2.9, 62], [1.6, 64.4], [0.5, 65.6], [0, 67]], '#f6f4ee', { at: [0, 0, -0.9], scale: [1, 1, 0.8] }, 28), cone(1, 2.4, '#eae7de', { at: [0, 63.6, 1.3] }, 12),
  ...[-1, 1].flatMap((k) => [capsule(1.5, 9, '#f1efe8', { at: [k * 4.9, 47, 1.4], turn: [-0.3, 0, k * 0.14] }), turned([[0.4, 0], [1.6, 0.6], [2.2, 9], [1.7, 13]], '#ebe8e0', { at: [k * 5.2, 30, 2.6] }, 14)]), capsule(1, 6.5, '#f1efe8', { at: [3.3, 47, 4], turn: [0.35, 0, -0.45] }), ball(1.05, '#f1efe8', { at: [1.9, 51.4, 4.9], scale: [0.7, 1.3, 0.6] }, 10), capsule(1, 6, '#f1efe8', { at: [-3.2, 42.4, 4], turn: [1.1, 0, 0.5] }), turned([[0, 0], [0.8, 0.2], [1.1, 1.4], [0.5, 2.6], [0.7, 3.4], [0, 3.4]], '#f6f4ee', { at: [-1.9, 43, 6] }, 14),
]

// ——— Boats and the beach ———

const star = range(10, (i): [number, number] => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.062 : 0.16; return [Math.cos(a) * r, Math.sin(a) * r] })
export const TOUR_HALF = [7, 1.8] as const
/** A white boat with two decks for trips on the Hàn. Bow at +x. */
export function tourBoat(): BufferGeometry[] {
  const rail = (y: number, x0: number, x1: number) => [-1, 1].flatMap((k) => [...range(9, (i) => rod(0.025, 0.025, 0.8, WHITE, { at: [x0 + ((x1 - x0) * i) / 8, y + 0.4, k * 1.55] }, 6)), ...[0.45, 0.8].map((up) => box(x1 - x0, 0.045, 0.045, WHITE, { at: [(x0 + x1) / 2, y + up, k * 1.55] }))])
  return [
    ...move(boat('#e9ecec', { at: [0, 0, 0], turn: [0, 0, 0] }), { at: [0, -0.35, 0], scale: [2.55, 1.35, 2.2] }), box(10.8, 0.1, 3, '#a98a5c', { at: [-0.3, 0.72, 0], surface: 'planks' }), ...[-1, 1].map((k) => box(9.4, 0.3, 0.05, '#1f6f94', { at: [-0.8, 0.48, k * 1.72] })),
    ...[-1, 1].flatMap((k) => [box(7.6, 0.62, 0.07, WHITE, { at: [-0.9, 1.06, k * 1.48] }), box(7.6, 0.07, 0.14, '#1f6f94', { at: [-0.9, 1.4, k * 1.48] }), ...range(7, (i) => rod(0.045, 0.045, 2, WHITE, { at: [-4.6 + i * 1.23, 1.75, k * 1.48] }, 8)), ...range(10, (i) => ball(0.075, '#ffd27a', { at: [-4.5 + i * 0.8, 2.52, k * 1.5], surface: 'lamp' }, 6))]),
    box(8.8, 0.12, 3.4, WHITE, { at: [-0.8, 2.76, 0] }), box(8.4, 0.04, 3.1, '#a98a5c', { at: [-0.8, 2.84, 0], surface: 'planks' }), ...rail(2.84, -5, 3.4), ...[-4.6, -1.4].flatMap((x) => [-1.3, 1.3].map((z) => rod(0.04, 0.04, 2, WHITE, { at: [x, 3.84, z] }, 7))), box(4.4, 0.08, 3.2, '#1f6f94', { at: [-3, 4.86, 0], surface: 'stripes' }),
    ...[-0.62, 0.62].map((z) => box(6.6, 0.3, 0.4, '#d8a14a', { at: [-0.9, 0.92, z], surface: 'planks' })), ...[0.6, 2].flatMap((x) => [-0.7, 0.7].map((z) => soft(0.45, 0.4, 0.45, '#e7772c', { at: [x, 3.08, z] }))), ring(0.3, 0.09, '#e7772c', { at: [3.35, 1.2, 1.52] }, 14), rod(0.03, 0.03, 1.6, WHITE, { at: [5.8, 1.7, 0] }, 6), box(0.02, 0.5, 0.75, '#d3222a', { at: [5.8, 2.25, 0.38] }), ...[-1, 1].map((k) => slab(star, 0.01, '#ffd21e', { at: [5.8 + k * 0.016, 2.25, 0.38], turn: [0, Math.PI / 2, 0] })),
  ]
}
/** Where the lifeguards sit. */
export const watchtower = (at: Vec3): BufferGeometry[] => move([
  ...[-0.9, 0.9].flatMap((x) => [-0.9, 0.9].map((z) => rod(0.07, 0.08, 2.4, '#e4e0d4', { at: [x, 1.2, z] }, 8))), box(2.2, 0.12, 2.2, '#b98a5a', { at: [0, 2.4, 0], surface: 'planks' }), ...railing([-1.05, 2.42, 1.05], [-1.05, 2.42, -1.05], '#d8402c', 1), ...railing([1.05, 2.42, 1.05], [1.05, 2.42, -1.05], '#d8402c', 1), ...railing([-1.05, 2.42, -1.05], [1.05, 2.42, -1.05], '#d8402c', 1),
  ...[-0.95, 0.95].flatMap((x) => [-0.95, 0.95].map((z) => rod(0.04, 0.04, 2, '#e4e0d4', { at: [x, 3.4, z] }, 7))), frustum(2.9, 2.9, 0.3, 0.3, 0.9, '#d8402c', { at: [0, 4.4, 0], surface: 'planks' }), ...range(8, (i) => box(0.8, 0.05, 0.2, '#b98a5a', { at: [0, 0.28 + i * 0.29, 1.15 + (7 - i) * 0.14], surface: 'planks' })), rod(0.03, 0.03, 2.6, '#e4e0d4', { at: [1.3, 3.6, -1] }, 6), box(0.9, 0.55, 0.02, '#e6b91e', { at: [1.76, 4.6, -1] }), box(0.9, 0.27, 0.025, '#d3222a', { at: [1.76, 4.74, -1] }),
], { at })
