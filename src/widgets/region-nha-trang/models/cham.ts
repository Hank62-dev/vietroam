import type { BufferGeometry } from 'three'
import { ball, blob, box, move, rod, slab, squared, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const BRICK = '#b97a57', DEEP = '#94593c', PALE = '#cb9470', DOOR = '#1d120d', STONE = '#9c9585', BRONZE = '#4c5a4e'
const brick = { surface: 'brick' } as const
const onSides = (make: (k: number) => BufferGeometry[]) => [0, 1, 2, 3].flatMap((k) => move(make(k), { turn: [0, (k * Math.PI) / 2, 0] }))

/** The leaf-shaped gable of the Chăm: straight sides that swell a little and meet in a point. */
const leaf = (w: number, h: number, foot = 0.4): [number, number][] => {
  const right = Array.from({ length: 10 }, (_, i): [number, number] => { const t = i / 9; return [(w / 2) * (1 + 0.1 * Math.sin(t * Math.PI * 0.9)) * (1 - t ** 2.1) ** 0.8, h * (foot + (1 - foot) * t)] })
  return [[-w / 2, 0], [w / 2, 0], ...right, ...right.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y])]
}
/** Leaves within leaves, each standing out further. Their edges make the ribs. */
const gable = (w: number, h: number, deep: number, count: number, at: Vec3) => Array.from({ length: count }, (_, i) => slab(leaf(w * (1 - i * 0.17), h * (1 - i * 0.115)), deep + i * 0.16, i % 2 ? DEEP : BRICK, { at, ...brick }))

/** Layers that step out and in again. */
const moulding = (width: number, y: number, size: number, steps = [0.25, 0.6, 1, 0.75, 0.35]) => steps.map((out, i) => box(width + size * out * 2, size * 0.42, width + size * out * 2, i % 2 ? DEEP : BRICK, { at: [0, y + size * 0.42 * (i + 0.5), 0], ...brick }))

/** A square storey with ribbed pilasters on all four sides. */
function storey(width: number, y: number, height: number, ribs: number[]): BufferGeometry[] {
  return [
    box(width, height, width, BRICK, { at: [0, y + height / 2, 0], ...brick }),
    ...onSides(() => ribs.flatMap((share) => [
      box(width * 0.085, height - 0.04, 0.36, PALE, { at: [share * width, y + height / 2, width / 2 + 0.05], ...brick }), box(width * 0.045, height * 0.96, 0.34, BRICK, { at: [share * width, y + height / 2, width / 2 + 0.15], ...brick }), box(width * 0.012, height * 0.92, 0.34, DEEP, { at: [share * width, y + height / 2, width / 2 + 0.18], ...brick }),
    ])),
  ]
}

/** A tower as small as a person that stands on the corners of the roof. */
const pinnacle = (size: number, at: Vec3) => move([
  squared([[0.42, 0], [0.42, 0.5], [0.5, 0.52], [0.5, 0.62], [0.36, 0.64], [0.36, 0.95], [0.44, 0.97], [0.44, 1.05], [0.28, 1.07], [0.26, 1.3], [0.32, 1.32], [0.16, 1.6], [0.04, 1.85]].map(([half, y]): [number, number] => [half! * size, y! * size]), BRICK, brick), ball(size * 0.1, STONE, { at: [0, size * 1.9, 0], scale: [1, 1.4, 1] }, 8),
], { at })

/** A chamber in front of a door: vaulted roof, stone frame, steps with walls. It reaches from the wall at `out` towards +z. */
function porch(w: number, h: number, long: number, out: number): BufferGeometry[] {
  const front = out + long, wall = h * 0.52
  return [
    box(w, wall, long, BRICK, { at: [0, wall / 2, out + long / 2], ...brick }), ...[-1, 1].flatMap((side) => [0.12, 0.5, 0.88].map((share) => box(0.18, wall, long * 0.13, PALE, { at: [side * (w / 2 + 0.05), wall / 2, out + long * share], ...brick }))),
    ...[0.2, 0.42, 0.26].map((grow, i) => box(w + grow * 1.6, 0.16, long + grow, i % 2 ? DEEP : BRICK, { at: [0, wall + i * 0.16, out + long / 2], ...brick })),
    // The vault, with ribs across it like the hoops of a boat
    slab(leaf(w * 1.06, h - wall, 0.06), long, BRICK, { at: [0, wall + 0.42, out + long / 2], ...brick }), ...[0.05, 0.28, 0.51, 0.74, 0.97].map((share) => slab(leaf(w * 1.15, (h - wall) * 1.05, 0.06), 0.24, DEEP, { at: [0, wall + 0.42, out + long * share], ...brick })),
    ...gable(w * 0.8, (h - wall) * 0.8, 0.34, 3, [0, wall + 0.42, front]),
    // Door with posts and a lintel of stone
    box(w * 0.44, wall * 0.86, 0.1, DOOR, { at: [0, wall * 0.43, front + 0.01] }), ...[-1, 1].flatMap((side) => [rod(w * 0.07, w * 0.08, wall * 0.62, STONE, { at: [side * w * 0.3, wall * 0.43, front + 0.12], surface: 'concrete' }, 8), box(w * 0.2, wall * 0.13, 0.42, STONE, { at: [side * w * 0.3, wall * 0.07, front + 0.12], surface: 'concrete' }), box(w * 0.2, wall * 0.13, 0.42, STONE, { at: [side * w * 0.3, wall * 0.8, front + 0.12], surface: 'concrete' })]), box(w * 0.86, wall * 0.14, 0.46, STONE, { at: [0, wall * 0.93, front + 0.1], surface: 'concrete' }),
    ...[0, 1, 2, 3].map((i) => box(w * 0.66, 0.2 * (4 - i), 0.34, DEEP, { at: [0, 0.1 * (4 - i), front + 0.35 + i * 0.32], ...brick })), ...[-1, 1].flatMap((side) => [box(w * 0.16, 0.72, 1.3, BRICK, { at: [side * w * 0.42, 0.36, front + 0.65], ...brick }), rod(0.1, w * 0.09, 0.5, PALE, { at: [side * w * 0.42, 0.95, front + 1.1], ...brick }, 8)]),
  ]
}

type Roof = 'storeys' | 'pyramid' | 'saddle' | 'waist'
export interface Tower { at: Vec3; width: number; height: number; roof: Roof }

/** A Chăm brick tower whose door looks to the sea in the east (-z): ribbed walls, false doors under leaf-shaped gables, and one of four kinds of roof. */
export function chamTower({ at, width, height, roof }: Tower): BufferGeometry[] {
  const parts: BufferGeometry[] = [], w = width * 0.88
  if (roof === 'waist') {
    // The smallest one: a foot, a waist, and a pointed hat
    parts.push(squared([[0.52, 0], [0.52, 0.07], [0.46, 0.08], [0.44, 0.14], [0.36, 0.26], [0.31, 0.42], [0.31, 0.54], [0.36, 0.64], [0.4, 0.69], [0.4, 0.73], [0.33, 0.78], [0.22, 0.9], [0.05, 1]].map(([half, y]): [number, number] => [half! * width, y! * height]), BRICK, brick), ...move(gable(width * 0.42, height * 0.5, 0.5, 3, [0, 0.4, width * 0.36]), { turn: [0, Math.PI, 0] }), box(width * 0.2, height * 0.24, 0.1, DOOR, { at: [0, height * 0.12 + 0.4, -width * 0.36 - 0.42] }))
    return move(parts, { at })
  }
  const body = height * (roof === 'storeys' ? 0.5 : roof === 'pyramid' ? 0.42 : 0.52), base = height * 0.05
  parts.push(...[1.16, 1.1, 1.04, 0.98].map((share, i) => box(width * share, base * 0.3, width * share, i % 2 ? DEEP : BRICK, { at: [0, base * 0.3 * (i + 0.5), 0], ...brick })), ...storey(w, base, body - base, [-0.45, -0.3, 0.3, 0.45]), ...moulding(w, body, width * 0.05))
  const out = w / 2, high = body * 0.98
  parts.push(...onSides((k) => (k === 2 ? porch(width * 0.42, high * 0.86, width * (roof === 'storeys' ? 0.46 : 0.36), out) : [
    ...gable(width * 0.36, high * 1.02, 0.9, 4, [0, 0, out]), slab(leaf(width * 0.13, high * 0.5), 1.7, DOOR, { at: [0, base, out - 0.02] }), box(width * 0.44, high * 0.1, 0.95, DEEP, { at: [0, high * 0.05, out + 0.1], ...brick }), box(width * 0.4, high * 0.035, 1.1, PALE, { at: [0, high * 0.44, out], ...brick }),
  ])))
  let top = body + width * 0.105
  if (roof === 'storeys') {
    let wide = w * 0.84
    for (const share of [0.145, 0.115, 0.085]) {
      const h = height * share, inner = wide * 0.9
      parts.push(...storey(inner, top, h, [-0.4, -0.22, 0.22, 0.4]), ...moulding(inner, top + h - inner * 0.02, inner * 0.055))
      parts.push(...onSides(() => [
        ...gable(inner * 0.34, h * 1.35, 0.5, 3, [0, top, inner / 2 + 0.1]), slab(leaf(inner * 0.12, h * 0.6), 1, DOOR, { at: [0, top, inner / 2 + 0.12] }), ...pinnacle(wide * 0.17, [wide * 0.5, top, wide * 0.5]),
        // Stone geese and lions on the ledges
        ...[-0.3, 0.3].map((x) => blob(width * 0.022, '#cfc9ba', { at: [x * wide, top + width * 0.03, wide * 0.55], scale: [0.8, 1.6, 1.2] })),
      ]))
      top += h + inner * 0.115
      wide = inner * 0.78
    }
    const left = Math.max(height - top, wide * 0.6)
    parts.push(squared([[0.4, 0], [0.4, 0.14], [0.47, 0.16], [0.47, 0.24], [0.33, 0.27], [0.32, 0.46], [0.38, 0.48], [0.24, 0.66], [0.08, 0.82]].map(([half, y]): [number, number] => [half! * wide, y! * left]), BRICK, { at: [0, top, 0], ...brick }), ball(wide * 0.09, STONE, { at: [0, top + left * 0.9, 0], scale: [1, 1.5, 1] }, 10))
  } else if (roof === 'pyramid') {
    // Smooth courses of brick up to a round cap
    const left = height - top
    parts.push(squared(Array.from({ length: 24 }, (_, i): [number, number] => { const v = i / 23; return [(0.45 - 0.37 * v ** 2.1 - 0.02 * Math.sin(v * 3.14)) * width, v * 0.885 * left] }), PALE, { at: [0, top, 0], ...brick }), turned([[0.0, 0.99], [0.03, 0.985], [0.045, 0.96], [0.035, 0.935], [0.075, 0.93], [0.085, 0.905], [0.085, 0.88]].map(([r, y]): [number, number] => [r! * width, y! * left]).reverse(), DEEP, { at: [0, top, 0], ...brick }, 16))
    parts.push(...onSides(() => pinnacle(width * 0.085, [width * 0.47, body + width * 0.1, width * 0.47])))
  } else {
    // A ridge that rises to both ends like a boat
    const left = height - top, lengths = 9
    parts.push(...Array.from({ length: lengths }, (_, i) => { const s = (i / (lengths - 1)) * 2 - 1; return slab(leaf(width * 0.92, left * (0.78 + 0.22 * s * s), 0.05), (width * 0.94) / lengths + 0.01, i % 2 ? DEEP : BRICK, { at: [(s * width * 0.94 * (lengths - 1)) / lengths / 2, top, 0], turn: [0, Math.PI / 2, 0], ...brick }) }))
    parts.push(...[-1, 1].flatMap((side) => move(gable(width * 0.6, left * 0.72, 0.3, 3, [0, top, width * 0.46]), { turn: [0, (side * Math.PI) / 2, 0] })))
  }
  return move(parts, { at })
}

/** Bronze urn with three feet and two ears. */
const urn = (at: Vec3) => move([
  rod(0.62, 0.68, 0.24, STONE, { at: [0, 0.12, 0], surface: 'concrete' }, 20), ...[0, 1, 2].map((i) => rod(0.09, 0.07, 0.5, BRONZE, { at: [Math.cos(i * 2.09 + 0.5) * 0.3, 0.48, Math.sin(i * 2.09 + 0.5) * 0.3] }, 8)),
  turned([[0.05, 0.66], [0.34, 0.7], [0.47, 0.9], [0.47, 1.12], [0.4, 1.26], [0.46, 1.34], [0.46, 1.4], [0.38, 1.4], [0.36, 1.2]], BRONZE, {}, 24), rod(0.38, 0.38, 0.05, '#b9ab8e', { at: [0, 1.28, 0] }, 20),
  ...[-1, 1].map((side) => slab([[-0.09, 0], [0.09, 0], [0.12, 0.3], [0.06, 0.34], [-0.06, 0.34], [-0.12, 0.3]], 0.07, BRONZE, { at: [side * 0.45, 1.34, 0], turn: [0, Math.PI / 2, side * -0.15] })), ...[-0.08, 0.02, 0.1].map((px, i) => rod(0.008, 0.008, 0.34, '#a8402c', { at: [px, 1.44, i * 0.05 - 0.05] }, 4)),
], { at })

/** A trained tree in a glazed pot. */
const bonsai = (at: Vec3, i: number) => move([
  turned([[0.3, 0], [0.36, 0.05], [0.46, 0.36], [0.52, 0.42], [0.46, 0.44]], i % 3 ? '#8c3a26' : '#2f5f73', {}, 16), rod(0.44, 0.44, 0.04, '#3a2c1c', { at: [0, 0.4, 0] }, 14),
  rod(0.05, 0.1, 0.62, '#6b543c', { at: [0.04, 0.7, 0], turn: [0, 0, -0.22], surface: 'bark' }, 7), rod(0.035, 0.05, 0.5, '#6b543c', { at: [0.02, 1.16, 0], turn: [0, 0, 0.35], surface: 'bark' }, 6),
  ...([[0.32, 0.95, 0.06, 0.26], [-0.3, 1.18, -0.05, 0.25], [0.12, 1.32, 0.18, 0.22], [-0.05, 1.55, 0, 0.26]] as const).map(([x, y, z, r], k) => blob(r, k % 2 ? '#48733a' : '#3b6432', { at: [x, y, z], scale: [1.25, 0.6, 1.15], surface: 'leaves' }, 2)),
], { at, turn: [0, i * 1.9, 0] })

/** Things in the yard. Places are from the middle of the hill; `YARD` is also what layout.ts makes solid. */
export const YARD = { urn: [-1, -13.4] as const, pots: [[-5.4, -11.2], [3.2, -11.2], [-7.4, -4.6], [7.4, -5], [15.9, -1], [6.4, 7.6], [-7, 6], [-14.6, 5.6], [-7.6, 14.2], [13.6, 9.2], [-12.4, -8.4]] as const }
export const yard = (put: (x: number, z: number) => Vec3) => [...urn(put(...YARD.urn)), ...YARD.pots.flatMap(([x, z], i) => bonsai(put(x, z), i))]

/** The mandapa at the foot of the hill: tall and short octagonal columns whose roof is long gone. */
export const MANDAPA = { x: -357, z: 21, tall: 3.2, short: 1.9 }
export const mandapaColumns = (ground: (x: number, z: number) => number) => {
  const columns: { at: Vec3; height: number; diameter: number }[] = []
  for (let i = 0; i < 5; i++) for (const row of [-1, 1]) columns.push({ at: [MANDAPA.x + (i - 2) * 3.1, ground(MANDAPA.x + (i - 2) * 3.1, MANDAPA.z + row * 2.2), MANDAPA.z + row * 2.2], height: MANDAPA.tall, diameter: 1.05 })
  for (let i = 0; i < 6; i++) for (const row of [-1, 1]) columns.push({ at: [MANDAPA.x + (i - 2.5) * 3.1, ground(MANDAPA.x + (i - 2.5) * 3.1, MANDAPA.z + row * 4.4), MANDAPA.z + row * 4.4], height: MANDAPA.short, diameter: 0.75 })
  return columns
}
export const mandapa = (columns: ReturnType<typeof mandapaColumns>) => columns.flatMap(({ at: [x, y, z], height, diameter }) => [
  rod(diameter / 2, diameter / 2, height, BRICK, { at: [x, y + height / 2, z], ...brick }, 8), rod(diameter * 0.62, diameter * 0.55, 0.3, DEEP, { at: [x, y + height, z], ...brick }, 8), rod(diameter * 0.6, diameter * 0.7, 0.35, DEEP, { at: [x, y + 0.15, z], ...brick }, 8),
  ...[0.3, 0.5].map((up) => rod(diameter * 0.53, diameter * 0.53, 0.07, PALE, { at: [x, y + height - up, z], ...brick }, 8)),
])
