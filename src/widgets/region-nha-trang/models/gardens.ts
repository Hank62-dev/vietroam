import { BufferAttribute, BufferGeometry, CircleGeometry, PlaneGeometry } from 'three'
import { ball, blob, box, loft, merge, move, ring, rod, slab } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { BASKETS_OF_FLOWERS, DOOR, doorAngle, MOUND, POND, RISE, SILL, TIERS, type Bed, type Garden } from '../lib/gardens'

// Glass houses and what is built inside them. All measured from the middle of a house, with the door at +z.

const WHITE = '#f4f3ee', SOIL = '#4e3a2b', KERB = '#cfc6b4', DARK = '#2c3a35', TAU = Math.PI * 2
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))
const chance = (i: number) => { const s = Math.sin(i * 47.3 + 1.7) * 43758.5453; return s - Math.floor(s) }

/** Part of a round wall between two angles that start at the door. */
function arc(inner: number, outer: number, low: number, high: number, from: number, to: number, color: string, surface: 'concrete' | 'stone' | 'plain' = 'concrete'): BufferGeometry[] {
  const steps = Math.max(Math.ceil((to - from) / 0.13), 2), at = (a: number, d: number, y: number): Vec3 => [Math.sin(a) * d, y, Math.cos(a) * d], row = (d: number, y: number) => range(steps + 1, (i) => at(from + ((to - from) * i) / steps, d, y))
  const ends = to - from > TAU - 0.01 ? [] : [[from, -1], [to, 1]].map(([a, way]) => { const inside = way! < 0 ? inner : outer, outside = way! < 0 ? outer : inner; return loft([[at(a!, outside, low), at(a!, inside, low)], [at(a!, outside, high), at(a!, inside, high)]], color, { surface }) })
  return [loft([row(outer, low), row(outer, high)], color, { surface }), loft([row(outer, high), row(inner, high)], color, { surface }), ...(inner > 0.05 ? [loft([row(inner, high), row(inner, low)], color, { surface })] : []), ...ends]
}

/** Height of the glass at a distance from the middle. */
const over = (r: number, d: number) => SILL + r * RISE * Math.sqrt(Math.max(1 - (d / r) ** 2, 0))

/** Low wall, white ribs, and a porch with a gable. */
export function gardenFrame(r: number): BufferGeometry[] {
  const door = doorAngle(r), { half, high, out } = DOOR, front = r + out, back = r * Math.sqrt(1 - ((high - SILL) / (r * RISE)) ** 2) - 0.03
  return [
    ...arc(r - 0.12, r + 0.28, 0, SILL, door, TAU - door, WHITE), ...range(9, (i) => ring(r + 0.02, 0.07, WHITE, { at: [0, SILL, 0], turn: [0, (i * Math.PI) / 9, 0], scale: [1, RISE, 1] }, 22, Math.PI)),
    ...[0.24, 0.44, 0.66, 0.86].map((a) => ring(Math.cos(a * 1.57) * r + 0.02, 0.05, WHITE, { at: [0, Math.sin(a * 1.57) * r * RISE + SILL, 0], turn: [Math.PI / 2, 0, 0] }, 44)), rod(0.7, 0.9, 0.35, WHITE, { at: [0, r * RISE + SILL + 0.12, 0] }, 16), rod(0.05, 0.08, 1.1, WHITE, { at: [0, r * RISE + SILL + 0.8, 0] }, 8), ball(0.16, '#d9a93f', { at: [0, r * RISE + SILL + 1.4, 0] }),
    // Porch
    ...[-1, 1].flatMap((side) => [box(0.16, high, 0.16, WHITE, { at: [side * (half + 0.08), high / 2, front] }), box(0.12, high, 0.12, WHITE, { at: [side * (half + 0.08), high / 2, r - 0.05] }), box(0.12, SILL, front - back, WHITE, { at: [side * (half + 0.08), SILL / 2, (front + back) / 2], surface: 'concrete' }), box(0.14, 0.14, front - back + 0.2, WHITE, { at: [side * (half + 0.08), high, (front + back) / 2 + 0.1] }), box(0.05, 0.05, front - back, WHITE, { at: [side * (half + 0.08), 1.85, (front + back) / 2] })]),
    slab([[-half - 0.45, high], [half + 0.45, high], [half + 0.45, high + 0.62], [0, high + 1.5], [-half - 0.45, high + 0.62]], 0.14, WHITE, { at: [0, 0, front + 0.05] }), ...[-1, 1].map((side) => slab([[0, high + 1.55], [side * (half + 0.6), high + 0.6], [side * (half + 0.6), high + 0.5], [0, high + 1.42]], front - back + 0.4, '#5f8f86', { at: [0, 0, (front + back) / 2 + 0.25] })),
    box(half * 2 + 0.7, 0.1, 0.7, KERB, { at: [0, 0.05, front + 0.3], surface: 'concrete' }), rod(0.24, 0.24, 0.05, WHITE, { at: [0, high + 1.02, front + 0.13], turn: [Math.PI / 2, 0, 0] }, 20),
    // Lamps beside the way in
    ...[-1, 1].flatMap((side) => [box(0.1, 0.34, 0.1, DARK, { at: [side * (half + 0.08), high - 0.45, front + 0.14] }), ball(0.11, '#ffe2b0', { at: [side * (half + 0.08), high - 0.68, front + 0.16], surface: 'lamp' }, 10)]),
  ]
}

/** Half a ball of glass. The shader cuts out the door. */
export function gardenGlass(r: number): BufferGeometry {
  const sides = 48, rows = 12, places: number[] = [], index: number[] = []
  for (let k = 0; k <= rows; k++) for (let i = 0; i <= sides; i++) { const a = (k / rows) * (Math.PI / 2), t = (i / sides) * TAU; places.push(Math.sin(t) * Math.cos(a) * r, Math.sin(a) * r * RISE + SILL, Math.cos(t) * Math.cos(a) * r) }
  for (let k = 0; k < rows; k++) for (let i = 0; i < sides; i++) { const a = k * (sides + 1) + i, b = a + sides + 1; index.push(a, a + 1, b, a + 1, b + 1, b) }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(places), 3)).setIndex(index)
}

/** A rock with broken faces: a ball whose points are pushed in and out. */
function boulder(at: Vec3, size: number, seed: number, color = '#7d776b') {
  const rock = blob(size, color, { surface: 'concrete', fade: '#9a9484' }, 2), points = rock.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i) / size, y = points.getY(i) / size, z = points.getZ(i) / size, push = 0.72 + 0.34 * noise2(x * 1.7 + seed * 3, y * 1.7 + z * 1.1 + 20) + 0.2 * noise2(z * 3.1 + seed, x * 2.9 - y * 2.3 + 40)
    points.setXYZ(i, points.getX(i) * push, points.getY(i) * push, points.getZ(i) * push)
  }
  rock.computeVertexNormals()
  return move([rock], { at, turn: [seed, seed * 2.1, seed * 0.7], scale: [1.12, 0.78 + chance(seed) * 0.25, 0.95 + chance(seed + 4) * 0.3] })[0]!
}
const bedOf = ({ inner, outer, from, to, high }: Bed) => [
  ...arc(Math.max(inner + 0.1, 0.01), outer - 0.1, 0, high, from, to, SOIL, 'plain'), ...arc(outer - 0.2, outer, 0, high + 0.12, from, to, KERB, 'stone'), ...(inner ? arc(inner, inner + 0.2, 0, high + 0.12, from, to, KERB, 'stone') : []),
  ...(to - from < TAU - 0.01 ? [from, to].map((a) => box(0.2, high + 0.12, outer - inner, KERB, { at: [Math.sin(a) * ((inner + outer) / 2), (high + 0.12) / 2, Math.cos(a) * ((inner + outer) / 2)], turn: [0, a, 0], surface: 'stone' })) : []),
]

/** Rocks behind the pond, with the edge that the water falls over. */
const falls = () => [
  ...range(64, (i) => {
    const t = (i + 0.5) / 64, a = i * 2.39996, d = Math.sqrt(t) * (MOUND.radius - 0.5), high = 3.3 * (1 - (d / MOUND.radius) ** 1.7), gap = Math.abs(Math.sin(a) * d) < 0.8 && Math.cos(a) * d > 0.4
    return boulder([Math.sin(a) * d * 1.05, Math.max(high - (gap ? 0.75 : 0.2), 0.1), MOUND.z + Math.cos(a) * d * 0.95], 0.72 + chance(i) * 0.4, i)
  }),
  ...[-1, 1].flatMap((side) => [boulder([side * 1.25, 2.9, MOUND.z + 0.9], 0.62, side + 9), boulder([side * 1.3, 1.9, MOUND.z + 2], 0.7, side + 19), boulder([side * 1.45, 0.8, MOUND.z + 2.8], 0.75, side + 29)]),
  ...range(26, (i) => { const a = (i / 26) * TAU; return boulder([Math.sin(a) * (POND.radius + 0.12), 0.2, POND.z + Math.cos(a) * (POND.radius + 0.12)], 0.34 + chance(i + 60) * 0.14, i + 60, '#8d867a') }),
]
/** A sheet of water from the rocks into the pond: across in x of `uv`, down in y. */
export function waterfall(): BufferGeometry {
  const sheet = new PlaneGeometry(1.9, 1, 8, 14), at = sheet.getAttribute('position')
  for (let i = 0; i < at.count; i++) { const t = 0.5 - at.getY(i), x = at.getX(i), fall = Math.max(t - 0.12, 0) / 0.88; at.setXYZ(i, x * (1 + 0.15 * fall), 3.05 - 0.08 * t - 2.62 * fall ** 1.6, MOUND.z + 0.9 + Math.min(t / 0.12, 1) * 0.55 + 1.5 * Math.sqrt(fall) + 0.1 * Math.cos(x * 2.4)) }
  return sheet
}
export const pondWater = () => new CircleGeometry(POND.radius, 48).rotateX(-Math.PI / 2).translate(0, 0.36, POND.z)

const RIBS = 9
/** A cactus grows in ribs: a column that ends in a dome. */
function column(at: Vec3, radius: number, high: number, color: string, ribs = RIBS): BufferGeometry[] {
  const around = ribs * 4, rows: [number, number][] = [[radius * 0.86, 0], [radius, high * 0.12], [radius, high - radius * 1.1], [radius * 0.9, high - radius * 0.55], [radius * 0.62, high - radius * 0.16], [radius * 0.18, high]]
  const line = ([d, y]: [number, number], grow = 1): Vec3[] => range(around + 1, (i) => { const a = (i / around) * TAU, out = d * (0.88 + 0.13 * Math.cos(a * ribs)) * grow; return [Math.sin(a) * out, y, Math.cos(a) * out] })
  return move([loft(rows.map((row) => line(row)), color, { fade: '#8fae62' }), ...range(ribs, (k) => { const a = (k / ribs) * TAU; return loft(rows.map(([d, y]): Vec3[] => [-0.022, 0, 0.022].map((w): Vec3 => { const out = d * 1.012 + (w ? 0 : 0.012); return [Math.sin(a) * out + Math.cos(a) * w, y, Math.cos(a) * out - Math.sin(a) * w] })), '#d8d6a8') })], { at })
}
const bloom = ([x, y, z]: Vec3, size: number, color: string) => [...range(7, (i) => { const a = (i / 7) * TAU; return ball(size * 0.42, color, { at: [x + Math.sin(a) * size * 0.55, y + size * 0.2, z + Math.cos(a) * size * 0.55], scale: [0.6, 0.8, 0.6] }, 6) }), ball(size * 0.3, '#ffd54a', { at: [x, y + size * 0.2, z] }, 6)]
const saguaro = (x: number, y: number, z: number, high: number, turn: number, arms: number) => move([
  ...column([0, 0, 0], 0.26, high, '#4f7a42'),
  ...range(arms, (i) => { const a = i * 2.6, low = high * (0.36 + 0.14 * i), out = 0.62; return [rod(0.15, 0.15, out - 0.1, '#567f47', { at: [Math.sin(a) * (out / 2 + 0.1), low, Math.cos(a) * (out / 2 + 0.1)], turn: [Math.PI / 2, 0, -a] }, 10), ball(0.17, '#567f47', { at: [Math.sin(a) * out, low, Math.cos(a) * out] }, 10), ...column([Math.sin(a) * out, low, Math.cos(a) * out], 0.17, high * (0.36 - 0.06 * i), '#567f47', 8)] }).flat(),
  ...(arms > 1 ? bloom([0, high, 0], 0.16, '#fff3f0') : []),
], { at: [x, y, z], turn: [0, turn, 0] })
/** A barrel: round, ribbed, with a crown of flowers. */
function barrel([x, y, z]: Vec3, radius: number, flower: string) {
  const ribs = 14, around = ribs * 3, rows = range(8, (k) => (k / 7) * Math.PI * 0.94 + 0.06)
  return [loft(rows.map((a) => range(around + 1, (i): Vec3 => { const t = (i / around) * TAU, out = Math.sin(Math.PI - a) * radius * (0.92 + 0.1 * Math.cos(t * ribs)); return [x + Math.sin(t) * out, y + radius * 0.82 * (1 + Math.cos(Math.PI - a) * 1), z + Math.cos(t) * out] })), '#4c7f4e', { fade: '#a4b765' }), ...range(6, (i) => { const a = (i / 6) * TAU; return ball(radius * 0.16, flower, { at: [x + Math.sin(a) * radius * 0.26, y + radius * 1.62, z + Math.cos(a) * radius * 0.26], scale: [1, 0.8, 1] }, 6) })]
}
/** Prickly pear: flat pads that grow out of each other. */
function pads([x, y, z]: Vec3, size: number, seed: number) {
  const list: BufferGeometry[] = [], add = (at: Vec3, lean: number, turn: number, s: number, left: number) => {
    list.push(...move([ball(s, '#5d8c4b', { at: [0, s * 0.95, 0], scale: [0.78, 1, 0.2], fade: '#86a85a' }, 14), ...(left ? [] : range(3, (i) => ball(s * 0.14, i % 2 ? '#e0455f' : '#f0a03c', { at: [(i - 1) * s * 0.42, s * (1.9 - Math.abs(i - 1) * 0.16), 0], scale: [0.8, 1.2, 0.8] }, 6)))], { at, turn: [0, turn, lean] }))
    if (!left) return
    for (const side of [-1, 1]) { const next = lean + side * (0.45 + 0.25 * chance(seed + left + side)), top = s * 1.75; add([at[0] - Math.sin(lean) * top * Math.cos(turn), at[1] + Math.cos(lean) * top, at[2] + Math.sin(lean) * top * Math.sin(turn)], next, turn + side * 0.35, s * 0.8, left - 1) }
  }
  add([x, y, z], 0.08, seed, size, 2)
  return list
}
/** Agave: a rosette of thick pointed leaves. */
const agave = (at: Vec3, size: number, color = '#7fa093') => move(range(22, (i) => {
  const a = i * 2.39996, rise = 0.35 + (i / 22) * 0.95, long = size * (1 - i * 0.012)
  return loft(range(6, (k): Vec3[] => { const t = k / 5, wide = 0.1 * size * Math.sin(Math.PI * (0.22 + 0.78 * t)) + 0.004, out = Math.cos(rise + t * 0.25) * long * t, up = Math.sin(rise + t * 0.25) * long * t; const p = (side: number, lift: number): Vec3 => [Math.sin(a) * out + Math.cos(a) * side, up + lift, Math.cos(a) * out - Math.sin(a) * side]; return [p(-wide, 0.03), p(0, 0), p(wide, 0.03), p(0, -0.045 * size), p(-wide, 0.03)] }), color, { fade: '#b9cbb0' })
}), { at })

/** A banana plant, 2.6 m high: smooth leaves as long as a person. */
export const banana = (): BufferGeometry => merge([
  ...range(3, (i) => rod(0.05, 0.1, 1.5 - i * 0.25, '#8d9a58', { at: [Math.sin(i * 2.1) * 0.05, 0.7 - i * 0.1, Math.cos(i * 2.1) * 0.05], turn: [0.05 * i, 0, 0.04 * i] }, 9)),
  ...range(8, (i) => {
    const a = i * 2.39996, rise = 1.45 - i * 0.11, long = 1.75 + 0.25 * Math.sin(i * 3), STEPS = 10
    let out = 0.05, up = 1.35 - i * 0.03
    return loft(range(STEPS + 1, (k): Vec3[] => {
      const t = k / STEPS, pitch = rise - 1.9 * t * t, blade = t < 0.14 ? 0.03 : 0.27 * Math.sin(Math.PI * Math.min((t - 0.1) / 0.92, 1)) ** 0.6 + 0.004
      if (k) { out += (Math.cos(pitch) * long) / STEPS; up += (Math.sin(pitch) * long) / STEPS }
      const p = (side: number, lift: number): Vec3 => [Math.sin(a) * out + Math.cos(a) * side, up + lift, Math.cos(a) * out - Math.sin(a) * side], hang = blade * 0.32
      return [p(blade, -hang), p(blade * 0.5, -hang * 0.35), p(0, 0), p(-blade * 0.5, -hang * 0.35), p(-blade, -hang), p(0, -0.025), p(blade, -hang)]
    }), i % 3 ? '#5d9438' : '#74a845', { surface: 'leaves' })
  }),
])

/** A flower without its stem, one unit across, in white: each copy has its own colour. */
export const flowerHead = (): BufferGeometry => merge([
  ...range(6, (i) => { const a = (i / 6) * TAU, p = (d: number, side: number, y: number): Vec3 => [Math.sin(a) * d + Math.cos(a) * side, y, Math.cos(a) * d - Math.sin(a) * side]; return loft([[p(0.08, 0.05, 0), p(0.08, -0.05, 0)], [p(0.32, 0.17, 0.09), p(0.32, -0.17, 0.09)], [p(0.52, 0.04, 0.05), p(0.52, -0.04, 0.05)]].map(([l, r]) => [l!, r!, [l![0], l![1] - 0.012, l![2]]] as Vec3[]), '#ffffff', { fade: '#fff3e6' }) }),
  blob(0.13, '#f0a820', { at: [0, 0.05, 0], scale: [1, 0.6, 1] }, 0),
])
/** Stem and two leaves, one unit high. */
export const flowerStem = (): BufferGeometry => merge([
  rod(0.018, 0.03, 1, '#5c8a3a', { at: [0, 0.5, 0] }, 3),
  ...[0, 1].map((i) => { const a = i * 2.7 + 0.4, p = (d: number, side: number, y: number): Vec3 => [Math.sin(a) * d + Math.cos(a) * side, y, Math.cos(a) * d - Math.sin(a) * side]; return loft([[p(0, 0.01, 0.1), p(0, -0.01, 0.1), p(0, 0.01, 0.1)], [p(0.16, 0.07, 0.42), p(0.16, -0.07, 0.42), p(0.16, 0.07, 0.41)], [p(0.34, 0.005, 0.56), p(0.34, -0.005, 0.56), p(0.34, 0.005, 0.56)]], '#6b9c41') }),
])

/** Wire basket on a chain, for flowers. */
const hanging = (r: number, count: number, away: number) => range(count, (i) => { const a = ((i + 0.5) / count) * TAU, x = Math.sin(a) * away, z = Math.cos(a) * away, top = over(r, away); return [rod(0.012, 0.012, top - 3.35, DARK, { at: [x, (top + 3.35) / 2, z] }, 5), ball(0.34, '#6b4a30', { at: [x, 3.1, z], scale: [1, 0.72, 1], surface: 'bark' }, 12), ring(0.35, 0.03, DARK, { at: [x, 3.2, z], turn: [Math.PI / 2, 0, 0] }, 16)] }).flat()

/** Floor, beds, and everything in a house that is made of stone, wood or thick leaves. */
export function gardenInside({ kind, radius: r, beds }: Garden): BufferGeometry[] {
  const floor = (color: string, surface: 'paving' | 'concrete' | 'planks' | 'tiles') => [rod(r - 0.1, r - 0.1, 0.06, color, { at: [0, 0.02, 0], surface }, 48), box(DOOR.half * 2, 0.06, DOOR.out + 1, color, { at: [0, 0.02, r + DOOR.out / 2 - 0.3], surface })]
  const base = beds.flatMap(bedOf), lanterns = (count: number, away: number) => range(count, (i) => { const a = ((i + 0.5) / count) * TAU, x = Math.sin(a) * away, z = Math.cos(a) * away; return [rod(0.03, 0.04, 0.75, DARK, { at: [x, 0.62, z] }, 6), ball(0.1, '#ffdca0', { at: [x, 1.05, z], surface: 'lamp' }, 8)] }).flat()
  if (kind === 'jungle') return [...floor('#c9b99a', 'paving'), ...base, ...falls(), rod(POND.radius, POND.radius, 0.05, '#2d3b30', { at: [0, 0.05, POND.z] }, 32), ...lanterns(9, 7.95)]
  if (kind === 'flowers') return [
    ...floor('#dcd2bd', 'tiles'), ...base, ...hanging(r, BASKETS_OF_FLOWERS.count, BASKETS_OF_FLOWERS.away), ...lanterns(8, 8.35),
    // In the middle a tiered stand
    ...TIERS.flatMap(([d, y]) => [rod(d, d * 0.8, 0.24, WHITE, { at: [0, y, 0] }, 28), rod(d - 0.07, d - 0.07, 0.03, SOIL, { at: [0, y + 0.125, 0] }, 24)]), rod(0.13, 0.2, 1.9, WHITE, { at: [0, 1.2, 0] }, 14),
  ]
  if (kind === 'desert') return [
    ...floor('#e6c08a', 'concrete'), ...beds.flatMap((bed) => [...arc(Math.max(bed.inner + 0.05, 0.01), bed.outer - 0.05, 0.02, bed.high, bed.from, bed.to, '#efc381'), ...arc(bed.outer - 0.2, bed.outer, 0, bed.high + 0.12, bed.from, bed.to, '#b98f63', 'stone'), ...(bed.inner ? arc(bed.inner, bed.inner + 0.2, 0, bed.high + 0.12, bed.from, bed.to, '#b98f63', 'stone') : [])]),
    ...saguaro(0, 0.38, -0.2, 4.2, 0.6, 3), ...saguaro(-1.05, 0.38, 0.8, 2.3, 2, 1), ...barrel([0.95, 0.36, 0.95], 0.42, '#ff5a7a'), ...barrel([1.35, 0.36, 0.1], 0.3, '#ffcf3f'), ...barrel([0.3, 0.36, 1.55], 0.27, '#ff8a3c'), boulder([-0.5, 0.45, 1.6], 0.4, 3, '#a98a68'), boulder([1.2, 0.45, -1.1], 0.5, 5, '#a98a68'), ...agave([-1.3, 0.38, -0.8], 0.75),
    ...range(17, (i) => {
      const a = 0.42 + (i / 17) * (TAU - 0.75), d = 6.2 + ((i * 7) % 3 - 1) * 0.55, x = Math.sin(a) * d, z = Math.cos(a) * d, y = 0.32
      return i % 5 === 0 ? saguaro(x, y, z, Math.min(2.6 + chance(i) * 0.9, over(r, d) - 0.9), i, 2) : i % 5 === 1 ? barrel([x, y, z], 0.42 + chance(i) * 0.2, ['#ff5a7a', '#ffcf3f', '#ff8a3c'][i % 3]!) : i % 5 === 2 ? pads([x, y, z], 0.36, i) : i % 5 === 3 ? agave([x, y, z], 0.8 + chance(i) * 0.3, i % 2 ? '#7fa093' : '#8fa36a') : [boulder([x, y + 0.1, z], 0.55, i, '#b0906c'), ...barrel([x + 0.7, y, z + 0.4], 0.26, '#ff4f6d'), ...column([x - 0.6, y, z - 0.35], 0.12, 1.1, '#6f9256', 7), ...column([x - 0.8, y, z - 0.1], 0.1, 0.7, '#6f9256', 7)]
    }).flat(),
    ...range(30, (i) => { const a = 0.4 + chance(i + 7) * (TAU - 0.8), d = 5.2 + chance(i + 31) * 2.2; return boulder([Math.sin(a) * d, 0.36, Math.cos(a) * d], 0.08 + chance(i) * 0.14, i, '#c2a07a') }), ...lanterns(7, 5.05),
  ]
  return [...floor('#c79f73', 'planks'), ...base, ...lanterns(8, 5.8)]
}
