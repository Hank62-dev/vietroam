import type { BufferGeometry } from 'three'
import { ball, box, loft, move, ring, rod, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { MOUTHS } from '../lib/cave'
import { BOARD_SPOTS, CAVE_STAIRS, GANGWAY, JETTY, PAVILION, PIER, POSTS, TERRACE, VILLAGE, WALK } from '../lib/layout'
import { CLIMB, groundHeight, PEAK } from '../lib/terrain'

const STONE = '#a59c8a', WOOD = '#6f4f36', RED = '#9c3b2c', TILE = '#a5553f', TAU = Math.PI * 2
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))

/** A straight beam between two places. */
export function beam(a: Vec3, b: Vec3, thick: number, color: string): BufferGeometry {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], flat = Math.hypot(dx, dz)
  return box(Math.hypot(flat, dy), thick, thick, color, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: [0, Math.atan2(-dz, dx), Math.atan2(dy, flat)] })
}
/** Posts with two rails along a line. */
function railing(a: Vec3, b: Vec3, color = WOOD, step = 2.2): BufferGeometry[] {
  const count = Math.max(Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / step), 1), up = ([x, y, z]: Vec3, h: number): Vec3 => [x, y + h, z]
  return [...range(count + 1, (i) => { const t = i / count; return rod(0.05, 0.06, 1.02, color, { at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.51, a[2] + (b[2] - a[2]) * t] }, 6) }), beam(up(a, 0.98), up(b, 0.98), 0.08, color), beam(up(a, 0.52), up(b, 0.52), 0.05, color)]
}

/** Four hundred steps, they say. Here there are some fewer, of rough stone, with a rail on the side of the drop. */
export function climb(): BufferGeometry[] {
  return CLIMB.slice(1).flatMap((to, k) => {
    const from = CLIMB[k]!, dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], long = Math.hypot(dx, dz), count = Math.round(dy / 0.17), yaw = Math.atan2(-dz, dx), side: Vec3 = [(-dz / long) * 1.45, 0, (dx / long) * 1.45]
    if (dy < 0.1) { const out = Math.sign(from[0]) * 1.45; return [box(long + 2.9, 0.3, 2.9, STONE, { at: [from[0], from[1] - 0.12, (from[2] + to[2]) / 2], turn: [0, yaw, 0], surface: 'concrete' }), ...railing([from[0] + out, from[1], from[2] - 1.2], [to[0] + out, to[1], to[2] + 1.2], '#7d7566')] }
    const down = side[2] > 0 ? -1 : 1, along = (t: number, aside: number): Vec3 => [from[0] + dx * t + side[0] * aside, from[1] + dy * t, from[2] + dz * t + side[2] * aside]
    return [
      ...range(count, (i) => { const [x, y, z] = along((i + 0.5) / count, 0); return box(long / count + 0.12, 0.34, 2.7, i % 7 === 3 ? '#998f7c' : STONE, { at: [x, y - 0.13, z], turn: [0, yaw, 0], surface: 'concrete' }) }),
      ...railing(along(0.03, down), along(0.97, down), '#7d7566', 2.6),
    ]
  })
}

/** The pavilion on top: red posts, two roofs of tiles with corners that turn up. */
export function pavilion(): BufferGeometry[] {
  const [px, , pz] = PAVILION
  const roof = (low: number, high: number, y: number, h: number): BufferGeometry[] => range(6, (k) => {
    const a = (k / 6) * TAU + Math.PI / 6, b = a + TAU / 6
    // Each side sags in the middle and rises to its corners.
    const rows = range(7, (j): Vec3[] => { const t = j / 6, r = low + (high - low) * t; return range(9, (i): Vec3 => { const s = i / 8, corner = Math.abs(s * 2 - 1) ** 3, x = Math.cos(a) * (1 - s) + Math.cos(b) * s, z = Math.sin(a) * (1 - s) + Math.sin(b) * s; return [x * r * (1 + corner * 0.05 * (1 - t)), y + h * t ** 1.45 + corner * 0.42 * (1 - t) ** 3, z * r * (1 + corner * 0.05 * (1 - t))] }) })
    return [loft(rows.map((row) => [...row].reverse()), TILE, { surface: 'roof' }), loft(rows.map((row) => row.map(([x, up, z]): Vec3 => [x, up - 0.09, z])), '#7a4a33', { surface: 'planks' }), beam([Math.cos(a) * low * 1.05, y + 0.46, Math.sin(a) * low * 1.05], [Math.cos(a) * high, y + h + 0.06, Math.sin(a) * high], 0.15, '#8a3f30')]
  }).flat()
  return move([
    ...POSTS.flatMap(([x, z]) => [rod(0.17, 0.18, 3.5, RED, { at: [x - px, 1.95, z - pz] }, 14), rod(0.27, 0.3, 0.26, STONE, { at: [x - px, 0.33, z - pz], surface: 'concrete' }, 14)]),
    ...range(6, (k) => { const [a, b] = [POSTS[k]!, POSTS[(k + 1) % 6]!]; return [beam([a[0] - px, 3.55, a[1] - pz], [b[0] - px, 3.55, b[1] - pz], 0.24, RED), beam([a[0] - px, 3.12, a[1] - pz], [b[0] - px, 3.12, b[1] - pz], 0.1, '#d9a53a')] }).flat(),
    // Benches between the posts, except where one comes in
    ...[1, 2, 3, 5].flatMap((k) => { const [a, b] = [POSTS[k]!, POSTS[(k + 1) % 6]!], at = (t: number, y: number): Vec3 => [(a[0] - px) * (1 - t) + (b[0] - px) * t, y, (a[1] - pz) * (1 - t) + (b[1] - pz) * t]; return [beam(at(0.06, 0.62), at(0.94, 0.62), 0.09, WOOD), beam(at(0.06, 1.05), at(0.94, 1.05), 0.07, RED), ...range(7, (i) => rod(0.025, 0.025, 0.42, RED, { at: at(0.12 + i * 0.127, 0.84) }, 5))] }),
    ...roof(5.1, 1.9, 3.75, 1.7), ...roof(2.7, 0.12, 6, 1.75), ...range(6, (k) => { const a = (k / 6) * TAU + Math.PI / 6; return rod(0.09, 0.09, 1, RED, { at: [Math.cos(a) * 1.75, 5.75, Math.sin(a) * 1.75] }, 8) }),
    turned([[0.02, 0], [0.24, 0.05], [0.16, 0.2], [0.26, 0.42], [0.12, 0.62], [0.02, 0.95]], '#d9b65a', { at: [0, 7.7, 0] }, 14), ball(0.12, '#ffe2b0', { at: [0, 3.1, 0], surface: 'lamp' }, 9),
  ], { at: PAVILION })
}

/** The terrace in front of the summit, on pillars over the slope. */
export function terrace(): BufferGeometry[] {
  const { from, to, z, deep } = TERRACE, y = PEAK.y + 0.04, front = z - deep / 2 + 0.12
  return [
    ...railing([from + 0.12, y, front], [to - 0.1, y, front], '#7d7566', 1.9), ...railing([from + 0.12, y, z + deep / 2 - 0.3], [from + 0.12, y, front], '#7d7566', 1.9), box(to - from + 0.3, 0.2, 0.3, '#8f8778', { at: [(from + to) / 2, y - 0.16, front - 0.1], surface: 'concrete' }),
    ...[from + 0.8, from + 5.4, to - 5.4, to - 0.8].map((x) => { const foot = groundHeight(x, front + 0.5) - 1; return box(0.5, y - foot, 0.5, '#8f8778', { at: [x, (y + foot) / 2 - 0.2, front + 0.5], surface: 'concrete' }) }),
  ]
}

/** Stilts, edges and ropes of the pier on the beach. */
export function pier(): BufferGeometry[] {
  const { x, from, to, y, wide } = PIER
  return [
    ...range(8, (i) => i).flatMap((i) => { const z = from - 1 - (i * (from - to)) / 7.4, foot = groundHeight(x, z) - 0.5; return [-1, 1].map((side) => rod(0.13, 0.15, y - foot + 0.5, '#5d4a38', { at: [x + side * (wide / 2 - 0.1), (y + 0.4 + foot) / 2, z], surface: 'bark' }, 8)) }),
    ...[-1, 1].flatMap((side) => [...railing([x + side * (wide / 2 - 0.1), y, from - 0.5], [x + side * (wide / 2 - 0.1), y, to + 1.4]), rod(0.14, 0.16, 9, '#5d4a38', { at: [x + side * 3.8, y - 3.6, to - 3.8], surface: 'bark' }, 8), rod(0.13, 0.13, 0.5, '#33383c', { at: [x + side * 2.6, y + 0.25, to - 3.6] }, 10)]),
    rod(0.05, 0.06, 3.4, WOOD, { at: [x - 3.7, y + 1.7, to + 0.6] }, 7), ball(0.17, '#ffe2b0', { at: [x - 3.7, y + 3.4, to + 0.6], surface: 'lamp' }, 9),
    // The gate on the side of the beach
    ...[-1, 1].map((side) => rod(0.12, 0.14, 4.4, WOOD, { at: [x + side * 1.95, y + 1.4, from + 0.2], surface: 'bark' }, 9)), box(4.7, 0.16, 0.2, WOOD, { at: [x, y + 3.5, from + 0.2] }), box(3.5, 0.74, 0.08, '#5a3a2c', { at: [x, y + 3, from + 0.2], surface: 'planks' }), ...[-1, 1].map((side) => box(2.7, 0.07, 0.9, TILE, { at: [x + side * 1.25, y + 3.86, from + 0.2], turn: [0, 0, side * -0.2], surface: 'roof' })),
  ]
}

/** The planks along the cliff, the jetty where the boat lands, and the stairs to both mouths. */
export function cliffWalk(): BufferGeometry[] {
  const edge = WALK.z + WALK.deep / 2 - 0.1, posts = range(38, (i) => WALK.from + 1 + i * 3.95)
  return [
    rod(0.05, 0.06, 1.9, WOOD, { at: [MOUTHS[1].at[0] + 3.4, MOUTHS[1].at[1] + 0.8, MOUTHS[1].at[2] - 4.94] }, 7),
    ...posts.flatMap((x) => [rod(0.13, 0.16, 10, '#5d4a38', { at: [x, WALK.y - 5.1, edge], surface: 'bark' }, 7), beam([x, WALK.y - 0.32, edge], [x, WALK.y - 0.32, WALK.z - 2.4], 0.18, WOOD)]),
    ...railing([WALK.from + 0.2, WALK.y, edge], [JETTY.x - 2.6, WALK.y, edge]), ...railing([JETTY.x + 2.6, WALK.y, edge], [WALK.to - 0.2, WALK.y, edge]),
    ...[-1, 1].flatMap((side) => range(3, (i) => rod(0.14, 0.16, 9.4, '#5d4a38', { at: [JETTY.x + side * 2.3, WALK.y - 5, JETTY.from + 5 + i * 5], surface: 'bark' }, 7))), ...[-1, 1].map((side) => rod(0.13, 0.13, 0.5, '#33383c', { at: [JETTY.x + side * 1.9, WALK.y - 0.3, JETTY.to - 0.6] }, 10)),
    ...CAVE_STAIRS.flatMap(({ from, to }, k) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], count = Math.round(dy / 0.17), wide = 3
      return [...range(count, (i) => box(Math.abs(dx) / count + 0.06, 0.4, wide, STONE, { at: [from[0] + (dx * (i + 0.5)) / count, from[1] + (dy * (i + 0.6)) / count - 0.2, from[2]], surface: 'concrete' })), ...railing([from[0], from[1], from[2] + wide / 2 - 0.12], [to[0], to[1], to[2] + wide / 2 - 0.12], '#7d7566'),
        ...range(4, (i) => { const t = (i + 0.7) / 4, y = from[1] + dy * t; return box(0.6, y + 4, wide - 0.4, '#8f8778', { at: [from[0] + dx * t, (y - 4.4) / 2, from[2]], surface: 'concrete' }) }), ...railing([MOUTHS[k]!.at[0] - 5.4, MOUTHS[k]!.at[1], -130.6], [MOUTHS[k]!.at[0] + 2.4, MOUTHS[k]!.at[1], -130.6], '#7d7566')]
    }),
  ]
}

/** From the berth to the eating house. */
export function gangway(): BufferGeometry[] {
  const { from, to, z, wide } = GANGWAY, { y } = VILLAGE
  return [
    ...range(5, (i) => [-1, 1].map((side) => rod(0.3, 0.3, 1, '#2b66a6', { at: [from + 1 + i * ((to - from - 2) / 4), y - 0.5, z + side * 0.7], turn: [0, 0, Math.PI / 2] }, 9))).flat(), ...[-1, 1].flatMap((side) => railing([from + 1.6, y, z + side * (wide / 2 - 0.08)], [to - 0.6, y, z + side * (wide / 2 - 0.08)])),
    ...[-1, 1].map((side) => ring(0.3, 0.1, '#1d1f21', { at: [from - 0.06, y - 0.25, z + side * 0.7], turn: [0, Math.PI / 2, 0] }, 12)),
    // A post with a board that names the place
    ...[-1, 1].map((side) => rod(0.08, 0.09, 3.2, WOOD, { at: [from + 0.5, y + 1.6, z + side * (wide / 2 + 0.1)] }, 7)), box(0.08, 0.7, wide + 0.7, '#5a3a2c', { at: [from + 0.5, y + 2.85, z], surface: 'planks' }),
  ]
}

/** A slanted panel on two legs, as at every sight. */
export const boards = (): BufferGeometry[] => Object.values(BOARD_SPOTS).flatMap(({ at, turn }) => move([
  ...[-0.42, 0.42].map((x) => rod(0.04, 0.045, 1.1, WOOD, { at: [x, 0.55, 0.08] }, 7)), box(1.14, 0.78, 0.05, '#5b4632', { at: [0, 1.2, 0], turn: [0.5, 0, 0] }), box(1.02, 0.66, 0.02, '#f3e9d0', { at: [0, 1.215, -0.03], turn: [0.5, 0, 0] }),
  box(0.5, 0.3, 0.012, '#7fa0a4', { at: [-0.2, 1.25, -0.022], turn: [0.5, 0, 0] }), ...range(5, (i) => box(0.36, 0.018, 0.012, '#6b5a48', { at: [0.28, 1.36 - i * 0.055, 0.045 - i * 0.03], turn: [0.5, 0, 0] })), box(1.3, 0.05, 0.5, '#7a4a33', { at: [0, 1.66, 0.12], turn: [0.2, 0, 0] }),
], { at, turn: [0, turn, 0] }))
