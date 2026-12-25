import type { BufferGeometry } from 'three'
import { ball, box, cone, frustum, loft, move, ring, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { QUAY, ARCH, CAROUSEL, CASTLE, CASTLE_TOWERS, GATE, HOUSE, PATHS, RAILS, RAIL_Z, ROWS } from '../lib/park'

// Fairy-tale buildings in the axes of the park, see lib/park.ts. All fronts face +z unless they are turned.

const WHITE = '#f3efe4', GOLD = '#d9a83c', SLATE = '#5b7283', LIGHT = '#ffd99a', DARK = '#2c3a44'
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
type Outline = [x: number, y: number][]

/** A pointed arch, from its right foot over the tip to its left foot. */
const over = (w: number, h: number, steps = 5): Outline => { const spring = h - w * 0.8, right = range(steps + 1, (i): [number, number] => { const t = i / steps; return [(w / 2) * Math.cos((t * Math.PI) / 2) ** 0.75, spring + w * 0.8 * Math.sin((t * Math.PI) / 2)] }); return [[w / 2, 0], ...right, ...right.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y]), [-w / 2, 0]] }
/** A wall with a pointed way through it. */
const doorway = (W: number, H: number, w: number, h: number): Outline => [[W / 2, 0], [W / 2, H], [-W / 2, H], [-W / 2, 0], ...over(w, h).reverse()]
/** A lit window with a white frame, on a wall that faces +z. */
const lancet = (at: Vec3, w: number, h: number, frame = WHITE): BufferGeometry[] => [slab(over(w + 0.36, h + 0.3), 0.3, frame, { at: [at[0], at[1] - 0.12, at[2]] }), slab(over(w, h), 0.36, DARK, { at, surface: 'glass' }), box(w + 0.6, 0.16, 0.5, frame, { at: [at[0], at[1] - 0.18, at[2]] })]
const tip = ([x, y, z]: Vec3, size = 1): BufferGeometry[] => [rod(0.02 * size, 0.07 * size, 1.5 * size, GOLD, { at: [x, y + 0.7 * size, z] }, 5), ball(0.17 * size, GOLD, { at: [x, y + 0.15 * size, z] }, 6)]
const merlons = (long: number, [x, y, z]: Vec3, turn = 0, color = WHITE): BufferGeometry[] => { const count = Math.max(Math.round(long / 1.5), 2); return move([box(long, 0.45, 0.8, color, { at: [0, 0.2, 0] }), ...range(count, (i) => box(0.8, 0.75, 0.6, color, { at: [((i + 0.5) / count - 0.5) * long, 0.8, 0] }))], { at: [x, y, z], turn: [0, turn, 0] }) }
/** Corner stones, alternately long and short. */
const quoins = (high: number, [x, y, z]: Vec3, color: string): BufferGeometry[] => range(Math.floor(high / 0.8), (i) => box(i % 2 ? 0.7 : 1.05, 0.72, i % 2 ? 1.05 : 0.7, color, { at: [x, y + 0.4 + i * 0.8, z] }))
/** A dormer window on a steep roof. */
const dormer = ([x, y, z]: Vec3, roof: string, w = 1.3): BufferGeometry[] => [box(w, 1.5, 1.5, WHITE, { at: [x, y + 0.75, z] }), box(w * 0.62, 1.05, 0.1, DARK, { at: [x, y + 0.78, z + 0.76], surface: 'glass' }), slab([[-w * 0.7, 0], [w * 0.7, 0], [0, w * 0.75]], 1.9, roof, { at: [x, y + 1.5, z] })]

interface Look { wall: string; roof: string; base?: string }
/** A round tower with a crown of battlements, a narrower drum, and a pointed roof. */
function roundTower([x, y, z]: Vec3, r: number, high: number, { wall, roof, base }: Look, windows = 2): BufferGeometry[] {
  return move([
    rod(r, r * 1.08, high, wall, { at: [0, high / 2, 0], surface: 'stone' }, 18), ...(base ? [rod(r * 1.12, r * 1.22, 1.7, base, { at: [0, 0.85, 0], surface: 'stone' }, 18)] : []),
    rod(r * 1.22, r * 1.02, 0.7, WHITE, { at: [0, high + 0.2, 0] }, 18), rod(r * 1.22, r * 1.22, 0.55, WHITE, { at: [0, high + 0.8, 0] }, 18), ...range(9, (i) => { const a = (i / 9) * Math.PI * 2; return box(0.75, 0.75, 0.42, WHITE, { at: [Math.sin(a) * r * 1.1, high + 1.4, Math.cos(a) * r * 1.1], turn: [0, a, 0] }) }),
    rod(r * 0.78, r * 0.78, 2.6, WHITE, { at: [0, high + 2.2, 0], surface: 'plaster' }, 14), rod(r * 1.02, r * 0.96, 0.22, WHITE, { at: [0, high + 3.5, 0] }, 16), cone(r * 1.02, r * 2.1, roof, { at: [0, high + 3.6 + r * 1.05, 0], surface: 'roof' }, 16), ...tip([0, high + 3.55 + r * 2.1, 0]),
    ...range(windows, (i) => i * 0.9 - 0.45).flatMap((a) => move(lancet([0, high * 0.52, r * 1.02], 0.6, 1.7), { turn: [0, a, 0] })), box(0.45, 1.1, 0.1, LIGHT, { at: [0, high + 2.3, r * 0.78], surface: 'lamp' }),
  ], { at: [x, y, z] })
}

const PATCH = '#a8705a', GRANITE = '#c39a86', CORAL = '#d98a62'
/** Great gate: square towers of motley stone under slate roofs, and between them a gable with a round window over the way in. */
export function gate(): BufferGeometry[] {
  const { deep, door } = GATE, front = deep / 2, parts: BufferGeometry[] = []
  for (const side of [-1, 1]) {
    const x = side * 11.6
    parts.push(
      frustum(10.8, deep + 1.4, 10, deep + 0.6, 4.2, GRANITE, { at: [x, 0, 0], surface: 'stone' }), box(9.6, 11, deep + 0.2, PATCH, { at: [x, 9.7, 0], surface: 'stone' }), box(10.4, 0.45, deep + 1, WHITE, { at: [x, 4.3, 0] }), box(10.6, 0.7, deep + 1.2, WHITE, { at: [x, 15.4, 0] }),
      // Balustrade on top, then the roof
      ...[-1, 1].flatMap((d) => [box(10.4, 0.14, 0.24, WHITE, { at: [x, 16.7, d * (front + 0.4)] }), ...range(12, (i) => box(0.2, 0.9, 0.2, WHITE, { at: [x - 4.8 + i * 0.87, 16.2, d * (front + 0.4)] }))]), ...[-1, 1].flatMap((d) => [box(0.24, 0.14, deep + 0.8, WHITE, { at: [x + d * 5.1, 16.7, 0] }), ...range(11, (i) => box(0.2, 0.9, 0.2, WHITE, { at: [x + d * 5.1, 16.2, -5 + i] }))]),
      frustum(9, deep - 0.6, 4.4, deep - 5.6, 7.4, SLATE, { at: [x, 15.7, 0], surface: 'roof' }), box(4.9, 0.4, deep - 5, WHITE, { at: [x, 23.2, 0] }), ...[-2.1, 2.1].flatMap((dx) => tip([x + dx, 23.4, 1.6], 1.2)), ...dormer([x, 17.6, 3.2], SLATE, 1.7),
      ...lancet([x, 5.4, front + 0.1], 1.9, 4.2), ...lancet([x, 11.2, front + 0.1], 1.2, 2.8), ...[-1, 1].flatMap((d) => quoins(11, [x + d * 4.7, 4.4, front], WHITE)),
      // Lanterns beside the door
      box(0.3, 0.9, 0.3, LIGHT, { at: [side * 5.2, 4.6, front + 0.9], surface: 'lamp' }), box(0.16, 0.16, 1.1, DARK, { at: [side * 5.2, 5.2, front + 0.5] }),
    )
  }
  parts.push(
    slab(doorway(13.6, 11, door, 7.4), deep - 0.8, CORAL, { surface: 'stone' }), slab(doorway(door + 1.6, 8.6, door - 0.16, 7.3), deep + 0.5, WHITE, {}), box(14, 0.6, deep, WHITE, { at: [0, 11.1, 0] }),
    ...range(15, (i) => box(0.24, 0.95, 0.24, WHITE, { at: [-6.6 + i * 0.94, 11.8, front] })), box(13.6, 0.16, 0.34, WHITE, { at: [0, 12.35, front] }),
    // Gable
    slab([[-5.6, 0], [5.6, 0], [5.6, 6], [3.2, 7], [1.6, 11], [0, 12.4], [-1.6, 11], [-3.2, 7], [-5.6, 6]], 1.4, CORAL, { at: [0, 11.4, 1.6], surface: 'plaster' }), ...[-3.5, 0, 3.5].flatMap((x) => [...lancet([x, 13, 2.4], 1.9, x ? 4.4 : 5.6), slab(over(2.8, x ? 5.5 : 6.6), 0.2, WHITE, { at: [x, 12.4, 2.28] })]),
    ring(1.35, 0.28, WHITE, { at: [0, 20.6, 2.4] }, 24), rod(1.3, 1.3, 0.2, '#3f7fa6', { at: [0, 20.6, 2.35], turn: [Math.PI / 2, 0, 0], surface: 'lamp' }, 20), ...range(4, (i) => box(2.6, 0.1, 0.12, WHITE, { at: [0, 20.6, 2.5], turn: [0, 0, (i * Math.PI) / 4] })), ...tip([0, 23.6, 1.6], 1.8),
    ...[-5.8, 5.8].flatMap((x) => [box(1.3, 8.4, 1.6, WHITE, { at: [x, 15.4, 1.6] }), cone(1, 3.4, SLATE, { at: [x, 21.2, 1.6], surface: 'roof' }, 8), ...tip([x, 22.8, 1.6])]),
    // The long hall behind
    box(11, 7, 7, PATCH, { at: [0, 14.6, -2], surface: 'stone' }), frustum(12, 8, 8, 1.4, 7, SLATE, { at: [0, 18, -2], surface: 'roof' }), box(8, 0.3, 0.4, GOLD, { at: [0, 25.1, -2] }),
    box(door + 0.8, 1.15, 0.24, '#5a3a2c', { at: [0, 9.6, front + 0.35] }),
  )
  return move(parts, { at: [0, 0, GATE.z] })
}

const PAINTS: [wall: string, base: string, roof: string][] = [['#f3cf9d', '#e58b2f', '#c65f43'], ['#a9cbe2', '#4d93b8', '#8296a3'], ['#f1e6c6', '#d9b23a', '#8296a3'], ['#f0b58f', '#dc6f33', '#c65f43'], ['#c3dcea', '#5aa3b5', '#c65f43'], ['#f4d27c', '#e0a01f', '#8296a3'], ['#f3c7b2', '#cf6b4c', '#c65f43']]
/** A narrow house of four floors with a shop. Its front wall stands at z = 0. */
export function townhouse(kind: number): BufferGeometry[] {
  const [wall, base, roof] = PAINTS[kind % PAINTS.length]!, { wide: w, deep: d } = HOUSE, tall = 11.2 + ((kind * 3) % 4) * 0.55, floors = 3, step = (tall - 3.9) / floors, awning = ['#c8553a', '#3f7f8c', '#d9a13c'][kind % 3]!
  const parts = [
    box(w - 0.05, tall, d, wall, { at: [0, tall / 2, -d / 2], surface: 'plaster' }), box(w, 3.6, 0.3, base, { at: [0, 1.8, 0.02], surface: 'plaster' }), box(w + 0.1, 0.26, 0.7, WHITE, { at: [0, 3.75, 0.1] }), box(w + 0.15, 0.42, 0.9, WHITE, { at: [0, tall, 0.05] }),
    // Shop: windows left and right of a door, under an awning
    ...[-1, 1].map((side) => box(1.95, 2.3, 0.12, DARK, { at: [side * 2.2, 1.65, 0.2], surface: 'glass' })), ...[-1, 1].map((side) => box(2.2, 0.36, 0.3, WHITE, { at: [side * 2.2, 0.36, 0.24] })), slab(over(1.5, 2.9), 0.16, '#5b3a26', { at: [0, 0, 0.2], surface: 'planks' }), box(0.9, 1.2, 0.05, LIGHT, { at: [0, 1.7, 0.29], surface: 'lamp' }),
    box(w - 1.4, 0.07, 1.7, awning, { at: [0, 3, 0.95], turn: [0.36, 0, 0], surface: 'stripes' }), box(w - 1.4, 0.26, 0.04, awning, { at: [0, 2.6, 1.73], surface: 'stripes' }),
    frustum(w - 0.1, d, w - 0.9, d - 3.4, 2.9, roof, { at: [0, tall + 0.2, -d / 2], surface: 'roof' }), ...[-1.75, 1.75].flatMap((x) => dormer([x, tall + 0.5, -1.05], roof)), box(0.9, 2.4, 0.9, '#b9694c', { at: [w / 2 - 0.9, tall + 3, -d * 0.62], surface: 'brick' }), ...[-0.2, 0.2].map((x) => rod(0.13, 0.13, 0.5, '#8a4a36', { at: [w / 2 - 0.9 + x, tall + 4.4, -d * 0.62] }, 6)),
  ]
  for (let f = 0; f < floors; f++) {
    const y = 4 + f * step
    if (f) parts.push(box(w, 0.14, 0.24, WHITE, { at: [0, y - 0.05, 0.06] }))
    for (const x of [-2.3, 0, 2.3]) {
      const open = x === 0 && kind % 2 === 0
      parts.push(box(1.36, step - 0.55, 0.2, WHITE, { at: [x, y + step / 2, 0.05] }), box(open ? 1.15 : 0.98, step - 0.85, 0.24, DARK, { at: [x, y + step / 2, 0.06], surface: 'glass' }))
      if (open || (f === 1 && kind % 3 === 1)) parts.push(box(1.7, 0.1, 0.75, WHITE, { at: [x, y + 0.12, 0.42] }), box(1.7, 0.06, 0.06, DARK, { at: [x, y + 0.95, 0.76] }), ...range(6, (i) => box(0.035, 0.8, 0.035, DARK, { at: [x - 0.78 + i * 0.312, y + 0.55, 0.76] })))
      else parts.push(box(1.2, 0.2, 0.3, '#7b4a33', { at: [x, y + 0.24, 0.3] }), box(1.15, 0.22, 0.34, ['#d84f6a', '#e9b13a', '#c94a8a'][(kind + f) % 3]!, { at: [x, y + 0.42, 0.3], surface: 'leaves' }))
    }
  }
  return parts
}
export const townhouses = () => ROWS.flatMap(({ x, z, turn, kind }) => move(townhouse(kind), { at: [x, 0, z], turn: [0, turn, 0] }))

const SAND = '#bfa878', BLUE = '#3d6791', ROSE = '#ecc5b0', PALE = '#f2e2c4'
/** Castle of yellow stone with blue pointed roofs, and a palace that rises behind its wall. */
export function castle(): BufferGeometry[] {
  const { wide: w, deep: d } = CASTLE, front = d / 2, look = { wall: SAND, roof: BLUE, base: '#a7b0b0' }
  const palace = (x: number, y: number, z: number, pw: number, ph: number, pd: number, roof: number, wall: string) => [box(pw, ph, pd, wall, { at: [x, y + ph / 2, z], surface: 'plaster' }), box(pw + 0.7, 0.4, pd + 0.7, WHITE, { at: [x, y + ph, z] }), frustum(pw + 0.4, pd + 0.4, pw * 0.42, pd * 0.12, roof, BLUE, { at: [x, y + ph + 0.2, z], surface: 'roof' }), box(pw * 0.42, 0.24, 0.3, GOLD, { at: [x, y + ph + roof + 0.25, z] }), ...[-1, 1].flatMap((s) => tip([x + s * pw * 0.2, y + ph + roof + 0.3, z], 0.8))]
  return move([
    box(w, 9.4, d, SAND, { at: [0, 4.7, 0], surface: 'stone' }), box(w + 0.7, 1.6, d + 0.7, '#a7b0b0', { at: [0, 0.8, 0], surface: 'stone' }), ...merlons(w, [0, 9.4, front]), ...merlons(w, [0, 9.4, -front]), ...[-1, 1].flatMap((side) => merlons(d, [(side * w) / 2, 9.4, 0], Math.PI / 2)),
    ...CASTLE_TOWERS.flatMap(([x, z, r, h]) => roundTower([x, 0, z], r, h, look)), ...[-9.2, 9.2].flatMap((x) => lancet([x, 2.6, front + 0.06], 2.3, 4.4)),
    // The gate with its three nested arches and shut doors
    slab([[-3, 0], [3, 0], [3, 9.6], [1.8, 10.6], [0, 11.2], [-1.8, 10.6], [-3, 9.6]], 1, SAND, { at: [0, 0, front + 0.7], surface: 'stone' }), ...[0, 1, 2].map((i) => slab(over(4.8 - i * 0.7, 7.2 - i * 0.6), 0.3 + i * 0.06, i % 2 ? '#8d7b58' : WHITE, { at: [0, 0, front + 1.16 - i * 0.01] })), slab(over(2.9, 5.6), 0.54, '#6b3f28', { at: [0, 0, front + 1.12], surface: 'planks' }), ...[-0.35, 0.35].map((x) => ball(0.1, GOLD, { at: [x, 2.2, front + 1.45] }, 6)), slab([[-2.9, 0], [2.9, 0], [2.9, 0.5], [0, 1.9], [-2.9, 0.5]], 0.3, '#4c7f9c', { at: [0, 7.9, front + 1.2] }), ...range(3, (i) => box(6 - i * 0.3, 0.16, 1.6 - i * 0.4, '#c9c4b8', { at: [0, 0.08 + i * 0.16, front + 1.9 - i * 0.2] })),
    // Palace
    ...palace(0, 9.4, 0.5, 9.5, 8.4, 9, 8.2, ROSE), ...[-1, 1].flatMap((side) => quoins(8, [side * 4.7, 9.4, 5], WHITE)), ...palace(-7, 9.4, -2.5, 7, 9.6, 7.5, 5.4, PALE), ...palace(7.2, 9.4, -2.2, 7.5, 6.2, 8, 5, ROSE), ...[-1.8, 1.8].flatMap((x) => lancet([x, 11, 5.05], 1.3, 3.4)), ...[-7, 7.2].flatMap((x) => lancet([x, 13, 1.35], 1.2, 2.8)), ...dormer([0, 18.4, 4.1], BLUE, 1.9),
    rod(1.5, 1.5, 0.3, GOLD, { at: [0, 15.9, 5.05], turn: [Math.PI / 2, 0, 0] }, 24), rod(1.25, 1.25, 0.36, '#6c5fc0', { at: [0, 15.9, 5.05], turn: [Math.PI / 2, 0, 0], surface: 'lamp' }, 24), ...range(4, (i) => box(2.3, 0.1, 0.42, '#e9f1ff', { at: [0, 15.9, 5.06], turn: [0, 0, (i * Math.PI) / 4] })),
    // The slim tower that one sees from the sea
    rod(1.9, 2.1, 24, PALE, { at: [-7.5, 18, -3.5], surface: 'plaster' }, 18), rod(2.5, 1.95, 0.9, WHITE, { at: [-7.5, 30.2, -3.5] }, 18), rod(1.75, 1.75, 3.6, PALE, { at: [-7.5, 32.4, -3.5], surface: 'plaster' }, 16), rod(2.3, 2.1, 0.3, GOLD, { at: [-7.5, 34.2, -3.5] }, 18), cone(2.25, 8.4, BLUE, { at: [-7.5, 38.5, -3.5], surface: 'roof' }, 18), ...tip([-7.5, 42.6, -3.5], 1.5), ...[0, 1.57, 3.14].flatMap((a) => move([box(0.7, 1.7, 0.2, LIGHT, { at: [0, 32.4, 1.7], surface: 'lamp' }), box(0.6, 1.5, 0.2, DARK, { at: [0, 26, 1.95], surface: 'glass' })], { at: [-7.5, 0, -3.5], turn: [0, a, 0] })),
    ...[[8.5, -6], [3.6, -6.4]].flatMap(([x, z]) => [rod(1, 1.1, 9.5, PALE, { at: [x!, 18, z!], surface: 'plaster' }, 12), cone(1.45, 4.6, BLUE, { at: [x!, 25, z!], surface: 'roof' }, 12), ...tip([x!, 27.2, z!], 0.8)]),
  ], { at: [CASTLE.x, 0, CASTLE.z] })
}

/** Pink stone gate with two pointed towers, on the way from the square to the castle. Its way through runs along x. */
export function stoneArch(): BufferGeometry[] {
  const PINK = '#c09482', look = { wall: PINK, roof: '#9a6a55', base: '#a98473' }, { wide, door } = ARCH
  return move([
    slab(doorway(wide - 6, 11, door, 8), 3.6, PINK, { surface: 'stone' }), slab(doorway(door + 1.5, 9, door - 0.16, 7.9), 4, '#e0c3b0', {}), ...[-1.7, 1.7].flatMap((z) => merlons(wide - 6, [0, 11, z], 0, '#d6b3a2')), ...[-1, 1].flatMap((side) => roundTower([side * (wide / 2 - 2.2), 0, 0], 2.4, 14.5, look, 1)), ...[-5, 5].flatMap((x) => lancet([x, 6.6, 1.8], 0.8, 2)),
  ], { at: [ARCH.x, 0, ARCH.z], turn: [0, -Math.PI / 2, 0] })
}

const RAINBOW = ['#d9483b', '#ef8b2c', '#f3cf3a', '#54a957', '#3b8fc4', '#6b5bb0']
/** The ground around the merry-go-round, and the booth where tickets are sold. */
export const carouselYard = (): BufferGeometry[] => move([
  rod(CAROUSEL.fence + 0.5, CAROUSEL.fence + 0.6, 0.12, '#d6c5a8', { at: [0, 0.05, 0], surface: 'paving' }, 48), rod(CAROUSEL.radius + 0.35, CAROUSEL.radius + 0.4, 0.08, '#b9553c', { at: [0, 0.1, 0], surface: 'tiles' }, 48),
  ...move([
    box(2, 1.05, 1.8, '#b3282d', { at: [0, 0.55, 0], surface: 'planks' }), box(2.2, 0.08, 2, GOLD, { at: [0, 1.1, 0] }), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => rod(0.06, 0.06, 1.5, WHITE, { at: [x * 0.92, 1.85, z * 0.82] }, 8))), box(1.84, 1.4, 0.05, DARK, { at: [0, 1.85, -0.8], surface: 'glass' }),
    box(2.3, 0.4, 2.1, WHITE, { at: [0, 2.75, 0] }), ...range(9, (i) => ball(0.05, LIGHT, { at: [-1.05 + i * 0.26, 2.75, -1.08], surface: 'lamp' }, 6)), frustum(2.5, 2.3, 0.3, 0.3, 1.2, '#b3282d', { at: [0, 2.95, 0], surface: 'stripes' }), ...tip([0, 4.1, 0], 0.6), box(1.1, 0.5, 0.04, GOLD, { at: [0, 0.6, -0.92] }),
  ], { at: [4.6, 0, 12.2], turn: [0, Math.PI, 0] }),
], { at: [CAROUSEL.x, 0, CAROUSEL.z] })

/** White balustrade, and paths that wind over the lawns. */
export const promenade = (): BufferGeometry[] => [
  box(QUAY.to - QUAY.from, 9, 0.5, '#b9ae99', { at: [(QUAY.from + QUAY.to) / 2, -4.52, QUAY.z + 0.05], surface: 'stone' }), box(QUAY.to - QUAY.from, 0.3, 1.1, '#e3dccb', { at: [(QUAY.from + QUAY.to) / 2, -0.12, QUAY.z - 0.1], surface: 'stone' }),
  ...QUAY.stairs.flatMap((x) => [-1, 1].flatMap((side) => { const long = QUAY.count * QUAY.tread, fall = QUAY.count * QUAY.step; return [box(0.4, 0.45, Math.hypot(long, fall), '#e3dccb', { at: [x + side * (QUAY.wide / 2 + 0.15), -fall / 2 + 0.1, QUAY.z + long / 2], turn: [Math.atan2(fall, long), 0, 0], surface: 'stone' }), box(0.05, 0.05, Math.hypot(long, fall), '#c9ced0', { at: [x + side * (QUAY.wide / 2 + 0.15), -fall / 2 + 1.1, QUAY.z + long / 2], turn: [Math.atan2(fall, long), 0, 0] }), ...range(7, (i) => rod(0.028, 0.028, 0.95, '#c9ced0', { at: [x + side * (QUAY.wide / 2 + 0.15), -(fall * (i + 0.5)) / 7 + 0.65, QUAY.z + (long * (i + 0.5)) / 7] }, 6))] })),
  ...RAILS.flatMap(([from, to]) => { const long = to - from, x = (from + to) / 2; return [box(long, 0.16, 0.42, WHITE, { at: [x, 0.13, RAIL_Z] }), box(long, 0.14, 0.46, WHITE, { at: [x, 1, RAIL_Z] }), ...range(Math.round(long / 0.5), (i) => frustum(0.2, 0.2, 0.13, 0.13, 0.76, WHITE, { at: [from + i * 0.5 + 0.25, 0.2, RAIL_Z] })), ...range(Math.floor(long / 6) + 1, (i) => box(0.55, 1.2, 0.55, WHITE, { at: [from + i * 6, 0.6, RAIL_Z] }))] }),
  ...PATHS.map((line) => {
    // Rounded by cutting every corner twice
    const round = (points: [number, number][]): [number, number][] => [points[0]!, ...points.slice(1).flatMap(([x, z], i): [number, number][] => { const [a, b] = points[i]!; return [[a * 0.75 + x * 0.25, b * 0.75 + z * 0.25], [a * 0.25 + x * 0.75, b * 0.25 + z * 0.75]] }), points.at(-1)!]
    const way = round(round(line))
    return loft(way.map(([x, z], i): Vec3[] => { const [ax, az] = way[Math.max(i - 1, 0)]!, [bx, bz] = way[Math.min(i + 1, way.length - 1)]!, l = Math.hypot(bx - ax, bz - az) || 1, nx = (-(bz - az) / l) * 1.5, nz = ((bx - ax) / l) * 1.5; return [[x - nx, 0.035, z - nz], [x + nx, 0.035, z + nz]] }), '#d8c7a6', { surface: 'concrete' })
  }),
]

/** Tube slide in all colours of the rainbow, from the slope down into the park. */
export function rainbowSlide(ground: (x: number, z: number) => number): BufferGeometry[] {
  const way = range(34, (i): Vec3 => { const t = i / 33, x = 64 - 30 * (1 - t) + 7 * Math.sin(t * 9), z = -104 + 57 * t; return [x, Math.max(ground(x, z), ground(x + 1.5, z), ground(x - 1.5, z)) + 1.5, z] })
  for (let k = 0; k < 3; k++) for (let i = 1; i < way.length - 1; i++) way[i]![1] = Math.max(way[i]![1], (way[i - 1]![1] + way[i + 1]![1]) / 2)
  const rim = (i: number): Vec3[] => { const [x, y, z] = way[i]!, a = way[Math.max(i - 1, 0)]!, b = way[Math.min(i + 1, way.length - 1)]!, l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (b[2] - a[2]) / l, nz = -(b[0] - a[0]) / l; return range(11, (j) => { const t = (j / 10) * Math.PI * 2; return [x + nx * Math.cos(t) * 1.1, y + 0.6 + Math.sin(t) * 1.1, z + nz * Math.cos(t) * 1.1] }) }
  return [...range(33, (i) => loft([rim(i).reverse(), rim(i + 1).reverse()], [...RAINBOW, WHITE][i % 7]!)), ...range(8, (i) => { const [x, y, z] = way[i * 4 + 2]!; return rod(0.12, 0.16, 9, '#dfe3e3', { at: [x, y - 4.6, z] }, 6) })]
}

/** All of the square as it looks from the town: a few blocks and points. */
export const squareFar = (): BufferGeometry[] => [
  ...[-1, 1].flatMap((side) => [box(10, 16, 10, PATCH, { at: [side * 11.6, 8, GATE.z] }), frustum(9, 9, 4.4, 4.4, 7.4, SLATE, { at: [side * 11.6, 16, GATE.z] })]), box(13.6, 14, 8, CORAL, { at: [0, 15, GATE.z] }), frustum(12, 8, 8, 1.4, 6, SLATE, { at: [0, 20, GATE.z] }),
  ...ROWS.flatMap(({ x, z, turn, kind }) => { const [wall, , roof] = PAINTS[kind % PAINTS.length]!; return move([box(HOUSE.wide, 12, HOUSE.deep, wall, { at: [0, 6, -HOUSE.deep / 2] }), frustum(HOUSE.wide, HOUSE.deep, HOUSE.wide - 1, HOUSE.deep - 3.4, 2.9, roof, { at: [0, 12, -HOUSE.deep / 2] })], { at: [x, 0, z], turn: [0, turn, 0] }) }),
]
export const castleFar = (): BufferGeometry[] => [
  ...move([box(CASTLE.wide, 10, CASTLE.deep, SAND, { at: [0, 5, 0] }), ...CASTLE_TOWERS.flatMap(([x, z, r, h]) => [rod(r, r, h + 3, SAND, { at: [x, (h + 3) / 2, z] }, 8), cone(r, r * 2.1, BLUE, { at: [x, h + 3.6 + r, z] }, 8)]), box(9.5, 8.4, 9, ROSE, { at: [0, 13.6, 0.5] }), frustum(9.9, 9.4, 4, 1.1, 8.2, BLUE, { at: [0, 17.8, 0.5] }), box(7, 9.6, 7.5, PALE, { at: [-7, 14.2, -2.5] }), box(7.5, 6.2, 8, ROSE, { at: [7.2, 12.5, -2.2] }), rod(1.9, 2.1, 25, PALE, { at: [-7.5, 22, -3.5] }, 8), cone(2.25, 8.4, BLUE, { at: [-7.5, 38.5, -3.5] }, 8)], { at: [CASTLE.x, 0, CASTLE.z] }),
  ...[-1, 1].flatMap((side) => [rod(2.4, 2.4, 17, '#c09482', { at: [ARCH.x, 8.5, ARCH.z + side * 8.8] }, 8), cone(2.4, 5, '#9a6a55', { at: [ARCH.x, 20, ARCH.z + side * 8.8] }, 8)]), box(3.6, 4, 16, '#c09482', { at: [ARCH.x, 9.5, ARCH.z] }),
]
