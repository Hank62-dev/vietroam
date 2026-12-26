import type { BufferGeometry } from 'three'
import { ball, box, capsule, cone, frustum, loft, merge, move, ring, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, chance, range } from '@/shared/nature/models/build'
import { dense } from '../kit/ways'

const CREAM = '#efe6d2', OCHRE = '#dcb765', TILE = '#8e4a34', TIMBER = '#5a3a28', STONE = '#a59c8c', DARK = '#23292b', STEEL = '#aab2b5', GLASS = ['#c8452e', '#e3b23c', '#3a7d6a', '#2f5f92']

/** A roof with two slopes: ridge along x, eaves at y = 0. */
const saddle = (w: number, d: number, h: number, color: string, over = 0.5): BufferGeometry[] => [-1, 1].map((k) => { const long = Math.hypot(d / 2 + over, h * (1 + (over * 2) / d)); return box(w, 0.14, long, color, { at: [0, (h * (1 - over / (d / 2))) / 2, (k * (d / 2 + over)) / 2], turn: [k * Math.atan2(h, d / 2), 0, 0], surface: 'roof' }) })
/** A pane between bars. */
const pane = (x: number, y: number, z: number, w: number, h: number, frame = CREAM): BufferGeometry[] => [box(w, h, 0.07, '#1d262b', { at: [x, y, z], surface: 'glass' }), ...[-0.5, 0, 0.5].map((k) => box(0.06, h, 0.1, frame, { at: [x + k * w, y, z + 0.02] })), ...[-0.5, 0, 0.5].map((k) => box(w + 0.06, 0.06, 0.1, frame, { at: [x, y + k * h, z + 0.02] }))]

// ——— The station ———
export const STATION_SIZE = { w: 44, d: 11, wall: 4.6, hall: 2.6 }
/** Three steep gables above a long, low house, windows of coloured glass below each of them. The front looks to +z, trains stop behind it. */
export function station(): BufferGeometry[] {
  const { w, d, wall, hall } = STATION_SIZE, half = w / 2, gable = (x: number, wide: number, high: number): BufferGeometry[] => {
    const z = 1.1, rise = Math.atan2(high, wide / 2), long = Math.hypot(high, wide / 2) + 0.7
    return [
      slab([[-wide / 2, 0], [wide / 2, 0], [0, high]], d * 0.72, OCHRE, { at: [x, wall - 0.4, z - d * 0.36], surface: 'plaster' }),
      ...[-1, 1].map((k) => box(long, 0.16, d * 0.72 + 1.1, TILE, { at: [x + k * (wide / 4 + 0.12), wall - 0.4 + high / 2 - 0.02, z - d * 0.36 + 0.25], turn: [0, 0, -k * rise], surface: 'roof' })),
      // Ribs of plaster run up to the point, with coloured panes between them
      ...range(7, (i) => { const at = (i - 3) * (wide * 0.092), up = high * (1 - Math.abs(at) / (wide / 2)) - 1.5; return [box(0.16, up, 0.24, CREAM, { at: [x + at, wall + up / 2, z + 0.1] }), ...(i < 6 ? range(Math.max(Math.floor((high * (1 - (Math.abs(at + wide * 0.046) + wide * 0.046) / (wide / 2)) - 1.7) / 0.62), 0), (k) => box(wide * 0.092 - 0.18, 0.5, 0.06, GLASS[(i * 2 + k) % 4]!, { at: [x + at + wide * 0.046, wall + 0.35 + k * 0.62, z + 0.03], surface: 'glass' })) : [])] }).flat(),
      box(wide * 0.86, 0.22, 0.5, CREAM, { at: [x, wall - 0.05, z + 0.12] }),
    ]
  }
  return [
    // Two wings with the hall between them, open to the front and to the platform
    ...[-1, 1].flatMap((k) => [box(half - hall, wall, d, OCHRE, { at: [k * (half + hall) / 2, wall / 2, -d / 2], surface: 'plaster' }), box(half - hall + 0.1, 0.9, d + 0.12, STONE, { at: [k * (half + hall) / 2, 0.45, -d / 2], surface: 'stone' }), ...range(5, (i) => pane(k * (hall + 2.6 + i * 3.7), 2.55, 0.03, 1.7, 1.9)).flat(), ...range(5, (i) => pane(k * (hall + 2.6 + i * 3.7), 2.45, -d - 0.03, 1.7, 1.9)).flat()]),
    box(hall * 2, 1.2, d, OCHRE, { at: [0, wall - 0.6, -d / 2], surface: 'plaster' }), box(hall * 2, 0.06, d, '#8a5a40', { at: [0, 0.05, -d / 2], surface: 'tiles' }),
    ...move(saddle(w + 1.4, d, 5.2, TILE, 0.9), { at: [0, wall, -d / 2] }), ...[-1, 1].map((k) => slab([[-d / 2, 0], [d / 2, 0], [0, 5]], 0.3, OCHRE, { at: [k * half, wall, -d / 2], turn: [0, Math.PI / 2, 0], surface: 'plaster' })), rod(0.13, 0.13, w + 1.5, '#7a3c2a', { at: [0, wall + 5.25, -d / 2], turn: [0, 0, Math.PI / 2] }, 8),
    ...gable(0, 12.4, 10.6), ...gable(-13.2, 10, 8.2), ...gable(13.2, 10, 8.2),
    // The clock, and a flat roof over the way in
    rod(0.75, 0.75, 0.12, CREAM, { at: [0, wall + 2.1, 1.34], turn: [Math.PI / 2, 0, 0] }, 28), ring(0.75, 0.07, TIMBER, { at: [0, wall + 2.1, 1.42] }, 28), box(0.05, 0.46, 0.03, DARK, { at: [0.08, wall + 2.28, 1.44], turn: [0, 0, -0.4] }), box(0.05, 0.6, 0.03, DARK, { at: [-0.24, wall + 2.02, 1.44], turn: [0, 0, 1.9] }),
    box(14, 0.26, 3.6, CREAM, { at: [0, 3.5, 2.5] }), ...[-6.4, -2.9, 2.9, 6.4].map((x) => box(0.4, 3.4, 0.4, CREAM, { at: [x, 1.7, 3.9], surface: 'plaster' })), box(14, 0.1, 3.4, '#b3a48c', { at: [0, 0.06, 2.4], surface: 'tiles' }),
    // Ticket windows in the hall, a roof along the platform
    ...[-1, 1].flatMap((k) => range(2, (i) => [box(0.08, 1.3, 1.5, TIMBER, { at: [k * (hall - 0.02), 1.75, -3.4 - i * 3.6], surface: 'planks' }), box(0.1, 0.8, 1.1, '#f2c879', { at: [k * (hall - 0.015), 1.85, -3.4 - i * 3.6], surface: 'pane' }), box(0.5, 0.08, 1.6, TIMBER, { at: [k * (hall - 0.24), 1.12, -3.4 - i * 3.6], surface: 'planks' })]).flat()),
    box(w, 0.16, 3.4, TILE, { at: [0, 3.9, -d - 1.7], turn: [-0.1, 0, 0], surface: 'roof' }), ...range(12, (i) => rod(0.09, 0.11, 3.8, TIMBER, { at: [-half + 1.5 + (i * (w - 3)) / 11, 1.9, -d - 3], surface: 'trunk' }, 8)),
  ]
}

// ——— Rails ———
/** Rails on sleepers. */
export function track(points: readonly Vec3[]): BufferGeometry[] {
  const line = dense(points, 0.8)
  const rail = (aside: number) => loft(line.filter((_, i) => i % 3 === 0 || i === line.length - 1).map(([x, y, z], i, all): Vec3[] => { const a = all[Math.max(i - 1, 0)]!, b = all[Math.min(i + 1, all.length - 1)]!, long = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = -(b[2] - a[2]) / long, nz = (b[0] - a[0]) / long, at = (out: number, up: number): Vec3 => [x + nx * (aside + out), y + up, z + nz * (aside + out)]; return [at(-0.04, 0.02), at(-0.04, 0.2), at(0.04, 0.2), at(0.04, 0.02)] }), '#8a7f78', { surface: 'steel' })
  return [rail(-0.5), rail(0.5), ...line.slice(0, -1).map(([x, y, z], i) => { const [bx, , bz] = line[i + 1]!; return box(0.24, 0.14, 1.9, i % 5 ? '#5b4a3c' : '#6b5848', { at: [x, y + 0.03, z], turn: [0, Math.atan2(-(bz - z), bx - x), 0], surface: 'trunk' }) })]
}
const wheels = (xs: readonly number[], r: number, color: string) => xs.flatMap((x) => [-0.52, 0.52].flatMap((z) => [ring(r - 0.05, 0.05, '#4a4a48', { at: [x, r, z] }, 20), rod(r - 0.06, r - 0.06, 0.05, color, { at: [x, r, z], turn: [Math.PI / 2, 0, 0] }, 18)]))
export const CHIMNEY: Vec3 = [3.5, 3.5, 0]
/** An old steam engine with its tender, 9.4 m long. It points to +x. */
export const engine = (): BufferGeometry[] => [
  ...wheels([-0.2, 1.15, 2.5], 0.55, '#a63226'), ...wheels([3.8], 0.36, '#a63226'), ...wheels([-3.9, -2.7], 0.4, '#a63226'), ...[-0.62, 0.62].map((z) => box(3.1, 0.1, 0.06, STEEL, { at: [1.15, 0.52, z], surface: 'steel' })), ...[-0.74, 0.74].map((z) => rod(0.24, 0.24, 0.9, DARK, { at: [3.6, 0.62, z], turn: [0, 0, Math.PI / 2] }, 14)),
  box(6, 0.22, 1.7, DARK, { at: [1.3, 1.08, 0] }), rod(0.72, 0.72, 4.3, '#1f2a2a', { at: [2, 1.92, 0], turn: [0, 0, Math.PI / 2], surface: 'steel' }, 26), ...range(5, (i) => ring(0.73, 0.03, '#b8923c', { at: [0.2 + i * 0.95, 1.92, 0], turn: [0, Math.PI / 2, 0] }, 26)), rod(0.66, 0.66, 0.1, '#30393a', { at: [4.18, 1.92, 0], turn: [0, 0, Math.PI / 2] }, 26), ring(0.36, 0.03, '#b8923c', { at: [4.25, 1.92, 0], turn: [0, Math.PI / 2, 0] }, 20),
  turned([[0.2, 0], [0.18, 0.7], [0.3, 0.86], [0.3, 0.95], [0.22, 0.95]], DARK, { at: [CHIMNEY[0], 2.55, 0] }, 18), ball(0.32, '#b8923c', { at: [2.2, 2.62, 0], scale: [1, 1.1, 1], surface: 'steel' }, 16), ball(0.24, DARK, { at: [1, 2.6, 0] }, 14), ball(0.17, '#ffe7b0', { at: [4.3, 2.62, 0], surface: 'lamp' }, 12), box(0.2, 0.4, 0.42, DARK, { at: [4.14, 2.62, 0] }),
  // The driver's cab, coal behind it
  box(1.5, 1.25, 1.9, '#24443c', { at: [-0.9, 1.72, 0] }), ...[-0.9, 0.9].flatMap((z) => [-1.6, -0.2].map((x) => box(0.1, 1, 0.1, '#24443c', { at: [x, 2.8, z] }))), box(1.9, 0.1, 2.2, DARK, { at: [-0.9, 3.34, 0] }), box(0.08, 0.95, 1.7, '#24443c', { at: [-0.18, 2.8, 0] }),
  box(2.4, 1.15, 1.8, '#24443c', { at: [-3.3, 1.5, 0] }), box(2.1, 0.3, 1.5, '#17191a', { at: [-3.3, 2.1, 0], surface: 'concrete' }), ...range(16, (i) => ball(0.17, '#1c1e1f', { at: [-4.2 + (i % 8) * 0.26, 2.26, -0.4 + Math.floor(i / 8) * 0.8 + chance(i) * 0.2] }, 6)), box(0.24, 0.3, 1.9, '#a63226', { at: [4.4, 0.86, 0] }), ...[-0.55, 0.55].map((z) => rod(0.14, 0.14, 0.3, DARK, { at: [4.62, 0.92, z], turn: [0, 0, Math.PI / 2] }, 12)),
]
export const WAGON_HALF = [5.9, 1.25] as const
/** A wooden carriage with benches along both sides and windows without glass. It points to +x. */
export const wagon = (): BufferGeometry[] => [
  ...wheels([-4.5, -3.3, 3.3, 4.5], 0.4, '#5a5a56'), box(11.8, 0.2, 2.3, DARK, { at: [0, 0.92, 0] }), box(11.8, 0.06, 2.4, '#8a6240', { at: [0, 1.05, 0], surface: 'planks' }),
  ...[-1.18, 1.18].flatMap((z) => [box(9.6, 0.86, 0.08, '#8a4a2c', { at: [0, 1.5, z], surface: 'planks' }), box(9.6, 0.07, 0.14, '#d9b45a', { at: [0, 1.95, z] }), box(9.6, 0.36, 0.08, '#8a4a2c', { at: [0, 3.02, z], surface: 'planks' }), ...range(7, (i) => box(0.12, 0.95, 0.1, '#8a4a2c', { at: [-4.75 + i * 1.583, 2.4, z], surface: 'planks' })), box(8.6, 0.06, 0.44, '#a9764a', { at: [0, 1.5, z * 0.76], surface: 'planks' }), box(8.6, 0.42, 0.05, '#a9764a', { at: [0, 1.82, z * 0.95], turn: [z > 0 ? 0.12 : -0.12, 0, 0], surface: 'planks' }), ...range(6, (i) => box(0.05, 0.42, 0.36, TIMBER, { at: [-4 + i * 1.6, 1.28, z * 0.76] }))]),
  // The roof is round, with a small platform at each end
  loft(range(9, (i) => { const a = Math.PI * (0.08 + (0.84 * i) / 8); return [[-5.9, 2.86 + Math.sin(a) * 0.62, Math.cos(a) * 1.4], [5.9, 2.86 + Math.sin(a) * 0.62, Math.cos(a) * 1.4]] as Vec3[] }).reverse(), '#5f6a64'), loft(range(9, (i) => { const a = Math.PI * (0.08 + (0.84 * i) / 8); return [[-5.9, 2.82 + Math.sin(a) * 0.62, Math.cos(a) * 1.4], [5.9, 2.82 + Math.sin(a) * 0.62, Math.cos(a) * 1.4]] as Vec3[] }), '#c9a877', { surface: 'planks' }),
  ...[-1, 1].flatMap((k) => [...[-1.1, 1.1].map((z) => rod(0.035, 0.035, 2, STEEL, { at: [k * 5.75, 2.05, z] }, 6)), beam([k * 5.78, 1.95, -1.1], [k * 5.78, 1.95, 1.1], 0.05, STEEL), ...range(6, (i) => rod(0.015, 0.015, 0.9, STEEL, { at: [k * 5.78, 1.5, -1 + i * 0.4] }, 4)), ...[-0.78, 0.78].map((z) => box(0.08, 2.1, 0.72, '#8a4a2c', { at: [k * 4.8, 2.1, z], surface: 'planks' }))]), ...[-3, 0, 3].map((x) => ball(0.1, '#ffdf9e', { at: [x, 3.2, 0], surface: 'lamp' }, 8)),
]

// ——— The cathedral ———
export const NAVE = { w: 14, d: 42, wall: 9 }, TOWER = 38
/** The way in: two leaves of oak with iron straps below a half wheel of coloured glass, in an arch that steps back twice. */
function portal(pale: string): BufferGeometry[] {
  const HALF = 1.2, FOOT = 0.5, SPRING = 3.9, IRON = '#2a2522', round = (r: number, from = 0, to = 1) => range(17, (i): [number, number] => { const a = Math.PI * (from + ((to - from) * i) / 16); return [Math.cos(a) * r, SPRING + Math.sin(a) * r] })
  const band = (inner: number, outer: number, deep: number, color: string, z: number) => slab([[outer, FOOT], ...round(outer), [-outer, FOOT], [-inner, FOOT], ...round(inner).reverse(), [inner, FOOT]], deep, color, { at: [0, 0, z], surface: 'plaster' })
  return [
    slab([[HALF, FOOT], ...round(HALF), [-HALF, FOOT]], 0.06, '#1f1712', { at: [0, 0, 2.93] }), band(HALF, HALF + 0.24, 0.46, pale, 3.02), band(HALF + 0.24, HALF + 0.5, 0.28, '#b98f72', 2.98), band(HALF + 0.5, HALF + 0.62, 0.4, pale, 3),
    ...range(8, (i) => box(0.285, SPRING - FOOT - 0.12, 0.09, i % 3 ? '#5b3a24' : '#4d3120', { at: [-HALF + 0.15 + i * 0.3, (SPRING + FOOT) / 2 - 0.05, 3], surface: 'bark' })),
    ...[-1, 1].flatMap((k) => [...[1.05, 2.2, 3.35].flatMap((y) => [box(0.86, 0.075, 0.03, IRON, { at: [k * 0.72, y, 3.06] }), ball(0.055, IRON, { at: [k * 0.28, y, 3.06] }, 6)]), ring(0.085, 0.016, IRON, { at: [k * 0.17, 1.62, 3.09] }, 14)]),
    box(HALF * 2 + 0.1, 0.17, 0.24, '#4d3120', { at: [0, SPRING, 3.03], surface: 'bark' }), box(0.05, SPRING - FOOT, 0.12, '#3c2618', { at: [0, (SPRING + FOOT) / 2, 3.01] }),
    ...range(7, (i) => slab([...round(HALF - 0.08, i / 7 + 0.012, (i + 1) / 7 - 0.012), ...round(0.36, i / 7 + 0.03, (i + 1) / 7 - 0.03).reverse()], 0.05, GLASS[i % 4]!, { at: [0, 0.09, 2.98], surface: 'glass' })),
    slab(round(0.27), 0.05, GLASS[2]!, { at: [0, 0.09, 2.98], surface: 'glass' }), slab([...round(0.38), ...round(0.27).reverse()], 0.09, pale, { at: [0, 0.09, 2.99] }), ...range(6, (i) => { const a = (Math.PI * (i + 1)) / 7; return box(0.8, 0.045, 0.09, pale, { at: [Math.cos(a) * 0.76, SPRING + 0.09 + Math.sin(a) * 0.76, 2.99], turn: [0, 0, a] }) }),
  ]
}
/** One tall tower in front, a cock on its cross. The front looks to +z. */
export function cathedral(): BufferGeometry[] {
  const { w, d, wall } = NAVE, SKIN = '#cf9f7f', PALE = '#ead9c0', arched = (x: number, y: number, z: number, wide: number, high: number, seed: number, turn = 0) => move([box(wide + 0.3, high, 0.12, PALE, { at: [0, high / 2, 0] }), rod(wide / 2 + 0.15, wide / 2 + 0.15, 0.12, PALE, { at: [0, high, 0], turn: [Math.PI / 2, 0, 0] }, 20), ...range(Math.round(high / 0.55), (k) => range(3, (i) => box(wide / 3 - 0.05, 0.48, 0.05, GLASS[(k * 2 + i + seed) % 4]!, { at: [(i - 1) * (wide / 3), 0.3 + k * 0.55, 0.08], surface: 'glass' }))).flat(), rod(wide / 2 - 0.04, wide / 2 - 0.04, 0.05, GLASS[seed % 4]!, { at: [0, high, 0.07], turn: [Math.PI / 2, 0, 0], surface: 'glass' }, 20)], { at: [x, y, z], turn: [0, turn, 0] })
  return [
    box(w, wall, d, SKIN, { at: [0, wall / 2, -d / 2 - 3], surface: 'plaster' }), box(w + 0.5, 1.2, d + 0.4, STONE, { at: [0, 0.6, -d / 2 - 3], surface: 'stone' }), ...move(saddle(d + 0.6, w, 8, TILE, 0.7), { at: [0, wall, -d / 2 - 3], turn: [0, Math.PI / 2, 0] }), ...[-3.05, -d - 2.95].map((z) => slab([[-w / 2, 0], [w / 2, 0], [0, 7.8]], 0.3, SKIN, { at: [0, wall, z], surface: 'plaster' })),
    ...[-1, 1].flatMap((k) => range(8, (i) => [frustum(0.9, 1.2, 0.7, 0.4, 7.2, PALE, { at: [k * (w / 2 + 0.4), 0, -5.4 - i * 5.2], surface: 'plaster' }), ...(i < 7 ? arched(k * (w / 2 + 0.02), 2.6, -8 - i * 5.2, 1.5, 3.6, i, (k * Math.PI) / 2) : [])]).flat()),
    // The tower: square, then eight-sided, then a slender spire
    box(6.6, 16, 6.6, SKIN, { at: [0, 8, -0.4], surface: 'plaster' }), box(7, 1.4, 7, STONE, { at: [0, 0.7, -0.4], surface: 'stone' }), ...[6, 11.5, 16].map((y) => box(7, 0.35, 7, PALE, { at: [0, y, -0.4] })), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => frustum(1.3, 1.3, 0.9, 0.9, 17.4, PALE, { at: [x * 3.1, 0, -0.4 + z * 3.1], surface: 'plaster' }))), ...[-1, 1].flatMap((x) => [-1, 1].map((z) => cone(0.75, 2.2, TILE, { at: [x * 3.1, 18.5, -0.4 + z * 3.1] }, 8))),
    box(5.4, 6.4, 5.4, SKIN, { at: [0, 19.2, -0.4], surface: 'plaster' }), ...range(4, (i) => move([-1.15, 1.15].flatMap((x) => [box(1.3, 3.4, 0.1, '#1b1613', { at: [x, 19, 2.72] }), rod(0.65, 0.65, 0.1, '#1b1613', { at: [x, 20.7, 2.72], turn: [Math.PI / 2, 0, 0] }, 16), ...range(5, (n) => box(1.3, 0.07, 0.3, TIMBER, { at: [x, 17.7 + n * 0.6, 2.75], turn: [0.5, 0, 0] }))]), { at: [0, 0, -0.4], turn: [0, (i * Math.PI) / 2, 0] })).flat(), box(6, 0.4, 6, PALE, { at: [0, 22.5, -0.4] }),
    cone(3.7, 12.6, '#7d6a58', { at: [0, 29, -0.4], surface: 'roof' }, 8), box(0.14, 2.3, 0.14, DARK, { at: [0, 36.2, -0.4] }), box(1.2, 0.14, 0.14, DARK, { at: [0, 36.5, -0.4] }),
    // The cock turns with the wind.
    ...move([ball(0.3, '#6a4a30', { scale: [1.25, 0.8, 0.45] }, 10), ball(0.15, '#6a4a30', { at: [0.38, 0.3, 0] }, 8), cone(0.05, 0.16, '#c9973c', { at: [0.56, 0.3, 0], turn: [0, 0, -Math.PI / 2] }, 6), slab([[0, 0], [0.06, 0.16], [0.13, 0.05], [0.2, 0.17], [0.26, 0]], 0.04, '#a63226', { at: [0.26, 0.42, 0] }), ...range(4, (i) => slab([[0, 0], [-0.22, 0.44 - i * 0.05], [-0.42, 0.38 - i * 0.14], [-0.16, -0.08]], 0.04, i % 2 ? '#6a4a30' : '#4a3424', { at: [-0.26, 0.02, 0] }))], { at: [0, 37.7, -0.4], turn: [0, 0.6, 0] }),
    // Door, rose window and steps
    ...portal(PALE), rod(1.25, 1.25, 0.12, PALE, { at: [0, 8.8, 2.94], turn: [Math.PI / 2, 0, 0] }, 28), ...range(8, (i) => rod(0.28, 0.28, 0.06, GLASS[i % 4]!, { at: [Math.cos(i * 0.785) * 0.76, 8.8 + Math.sin(i * 0.785) * 0.76, 3.02], turn: [Math.PI / 2, 0, 0], surface: 'glass' }, 14)), ...range(3, (i) => box(8 - i * 1.2, 0.18, 3 - i * 0.8, STONE, { at: [0, 0.09 + i * 0.18, 3.6 - i * 0.2], surface: 'stone' })),
  ]
}

// ——— The market ———
export const HALL = { w: 40, d: 14, h: 6.9 }
/** The market of 1960: two floors behind slender fins, a terrace on top that a bridge joins to the upper town. The front looks to +z. */
export const market = (): BufferGeometry[] => {
  const { w, d, h } = HALL, half = w / 2
  return [
    box(w, h - 0.1, d - 3, '#e2d8c2', { at: [0, h / 2 - 0.05, -(d + 3) / 2], surface: 'plaster' }), box(w + 1, 0.4, d + 1.4, CREAM, { at: [0, h - 0.2, -d / 2 + 0.2] }), box(w + 0.6, 0.3, 4, CREAM, { at: [0, 3.5, -1.5] }), ...range(11, (i) => box(0.45, h, 0.45, CREAM, { at: [-half + 0.5 + (i * (w - 1)) / 10, h / 2, 0.1], surface: 'plaster' })),
    ...range(41, (i) => box(0.12, 2.7, 0.5, i % 4 ? CREAM : '#c9b48a', { at: [-half + 0.3 + (i * (w - 0.6)) / 40, 5.1, 0.35] })), box(w, 2.6, 0.1, '#3a4a4a', { at: [0, 5.05, -2.9], surface: 'glass' }),
    // Shops below: vegetables, fruit in syrup, wool
    ...range(10, (i) => { const x = -half + 2.4 + i * 3.92; return [box(3, 0.8, 1, '#8a6240', { at: [x, 0.4, -1.6], surface: 'planks' }), box(3.2, 2.8, 0.08, '#4a3a2a', { at: [x, 1.7, -2.95], surface: 'planks' }), ...range(18, (k) => ball(0.13, [['#d8412f', '#c23a3a'], ['#e6893a', '#f0b040'], ['#6d9c4a', '#8fb443'], ['#7a3a78', '#a04a68']][i % 4]![k % 2]!, { at: [x - 1.25 + (k % 9) * 0.31, 0.92 + Math.floor(k / 9) * 0.13, -1.75 + Math.floor(k / 9) * 0.34] }, 8)), ball(0.1, '#ffe3ae', { at: [x, 2.7, -1.4], surface: 'lamp' }, 8)] }).flat(),
    // The rail around the terrace, open where the bridge comes in
    ...[[0, 0.75, w + 0.6], [-(half + 1.9) / 2 - 0.1, -d - 0.35, half - 1.7], [(half + 1.9) / 2 + 0.1, -d - 0.35, half - 1.7]].map(([x, z, long]) => box(long!, 1, 0.2, CREAM, { at: [x!, h + 0.5, z!], surface: 'plaster' })), ...[-1, 1].map((k) => box(0.2, 1, d + 1.1, CREAM, { at: [k * (half + 0.3), h + 0.5, -d / 2 + 0.2], surface: 'plaster' })),
    ...[-14, -8, 8, 14].flatMap((x) => [turned([[0.55, 0], [0.75, 0.5], [0.68, 0.5], [0.5, 0.1]], '#9a5a40', { at: [x, h, -4] }, 16)]),
  ]
}
/** Knitted caps and scarves on a stand. The seller stands on the +z side. */
export const woolStand = (at: Vec3, seed: number): BufferGeometry[] => { const PAINT = ['#b3363a', '#e2b23f', '#3f6f8a', '#efe8da', '#6a8a4a', '#8a4a78', '#d9803f', '#2c3a4a']; return move([
  box(2.6, 0.75, 1, '#8a6240', { at: [0, 0.38, 0], surface: 'planks' }), ...range(18, (i) => { const x = -1.12 + (i % 9) * 0.28, z = -0.26 + Math.floor(i / 9) * 0.42, paint = PAINT[(i * 3 + seed) % 8]!; return [ball(0.12, paint, { at: [x, 0.82, z], scale: [1, 0.95, 1] }, 9), ball(0.045, PAINT[(i + seed) % 8]!, { at: [x, 0.95, z] }, 6)] }).flat(), ...[-1.25, 1.25].map((x) => rod(0.03, 0.03, 2.3, STEEL, { at: [x, 1.15, 0.5] }, 6)), rod(0.02, 0.02, 2.5, STEEL, { at: [0, 2.1, 0.5], turn: [0, 0, Math.PI / 2] }, 6), ...range(11, (i) => box(0.17, 0.95 + chance(i + seed) * 0.35, 0.05, PAINT[(i * 5 + seed) % 8]!, { at: [-1.1 + i * 0.22, 1.55, 0.5], surface: 'stripes' })), box(3, 0.05, 2, '#c8d0cf', { at: [0, 2.4, 0.1], turn: [-0.12, 0, 0] }), ball(0.09, '#ffe9bf', { at: [0, 2.05, 0], surface: 'lamp' }, 8),
], { at }) }
/** Glasses of hot soy milk beside a big pot, cakes on a plate. The seller stands on the +z side. */
export const soyStand = (at: Vec3): BufferGeometry[] => move([box(2.4, 0.8, 0.9, '#c9d3d2', { at: [0, 0.4, 0], surface: 'steel' }), rod(0.32, 0.3, 0.5, '#b9c0c4', { at: [-0.75, 1.05, 0], surface: 'steel' }, 20), rod(0.29, 0.29, 0.02, '#f2ead6', { at: [-0.75, 1.29, 0] }, 20), rod(0.3, 0.36, 0.2, '#3a2a22', { at: [-0.75, 0.72, 0] }, 16), ...range(12, (i) => rod(0.045, 0.035, 0.13, i % 3 ? '#f4ecd9' : '#cfe0c0', { at: [-0.1 + (i % 6) * 0.15, 0.87, -0.2 + Math.floor(i / 6) * 0.2] }, 12)), ...range(8, (i) => soft(0.13, 0.08, 0.13, '#d99b4a', { at: [0.2 + (i % 4) * 0.17, 0.85, 0.22 + Math.floor(i / 4) * 0.13] })), box(2.8, 0.05, 2, '#d8cdb8', { at: [0, 2.35, 0.1], turn: [-0.12, 0, 0], surface: 'stripes' }), ...[-1.2, 1.2].map((x) => rod(0.03, 0.03, 2.3, STEEL, { at: [x, 1.15, 0.45] }, 6)), ball(0.1, '#ffe9bf', { at: [0, 2.0, 0], surface: 'lamp' }, 8)], { at })

// ——— Houses ———
/** A villa of the French: stone below, timber frames above, steep roofs and a chimney. The front looks to +z. */
export const villa = (seed: number): BufferGeometry[] => {
  const skin = ['#e8dcc0', '#d9b98a', '#e6cfc0', '#cfd4c4'][seed % 4]!, w = 10, d = 7.5, side = seed % 2 ? 1 : -1, tile = ['#8e4a34', '#7a3f30', '#5f5a55'][seed % 3]!
  return [
    box(w, 5.6, d, skin, { at: [0, 2.8, -d / 2], surface: 'plaster' }), box(w + 0.15, 1.1, d + 0.15, STONE, { at: [0, 0.55, -d / 2], surface: 'stone' }), ...move(saddle(w + 1, d, 4.8, tile, 0.6), { at: [0, 5.6, -d / 2] }), ...[-1, 1].map((k) => slab([[-d / 2, 0], [d / 2, 0], [0, 4.6]], 0.2, skin, { at: [k * (w / 2 - 0.1), 5.6, -d / 2], turn: [0, Math.PI / 2, 0], surface: 'plaster' })),
    // A wing whose gable looks to the garden
    box(4.4, 5.6, 2.4, skin, { at: [side * 2.4, 2.8, 1], surface: 'plaster' }), slab([[-2.2, 0], [2.2, 0], [0, 4.4]], 5.6, skin, { at: [side * 2.4, 5.6, -0.6], surface: 'plaster' }), ...[-1, 1].map((k) => box(5.4, 0.14, 6.6, tile, { at: [side * 2.4 + k * 1.24, 7.72, -0.7], turn: [0, 0, -k * Math.atan2(4.4, 2.2)], surface: 'roof' })),
    ...[-1.3, 0, 1.3].map((x) => beam([side * 2.4 + x, 5.6, 2.24], [side * 2.4 + x, 5.7 + 4.2 * (1 - Math.abs(x) / 2.2), 2.24], 0.14, TIMBER)), beam([side * 2.4 - 2.1, 5.65, 2.25], [side * 2.4 + 2.1, 5.65, 2.25], 0.18, TIMBER), beam([side * 2.4 - 1.2, 7.8, 2.25], [side * 2.4 + 1.2, 7.8, 2.25], 0.14, TIMBER),
    ...pane(side * 2.4, 4.3, 2.22, 1.6, 1.4), ...pane(side * 2.4, 2, 2.22, 1.8, 1.4), ...pane(-side * 3.4, 4.3, 0.03, 1.3, 1.4), ...pane(-side * 1, 4.3, 0.03, 1.1, 1.4), ...pane(-side * 3.6, 2, 0.03, 1.3, 1.4), box(1.1, 2.2, 0.1, TIMBER, { at: [-side * 1.2, 1.15, 0.05], surface: 'planks' }), box(3, 0.14, 1.8, tile, { at: [-side * 1.6, 2.75, 0.8], turn: [0.2, 0, 0], surface: 'roof' }), ...[-0.2, -3].map((x) => box(0.16, 2.6, 0.16, TIMBER, { at: [side * x, 1.3, 1.5] })),
    box(1, 5.6, 0.9, STONE, { at: [-side * 3.6, 8.4, -d / 2 - 1], surface: 'stone' }), box(1.2, 0.2, 1.1, CREAM, { at: [-side * 3.6, 11.2, -d / 2 - 1] }), ...[-1, 1].flatMap((k) => [2, 4.3].map((y) => move(pane(0, y, 0, 1.2, 1.4), { at: [k * (w / 2 + 0.03), 0, -d / 2], turn: [0, (k * Math.PI) / 2, 0] }))).flat(),
  ]
}
/** A white coffee house on stilts in the lake, round towards the water. Its floor is at y = 0, it is entered from -z. */
export const lakeHouse = (): BufferGeometry[] => [
  rod(6.4, 6.4, 0.24, '#d9d2c2', { at: [0, -0.12, 0], surface: 'tiles' }, 32), ...range(12, (i) => rod(0.16, 0.16, 3.4, '#cfc8b8', { at: [Math.cos(i * 0.5236) * 5.6, -1.8, Math.sin(i * 0.5236) * 5.6] }, 10)), box(3, 0.2, 9, '#d9d2c2', { at: [0, -0.1, -10], surface: 'tiles' }), ...[-1.4, 1.4].flatMap((x) => [box(0.07, 0.07, 8.6, '#f3efe6', { at: [x, 0.95, -10] }), ...range(9, (i) => rod(0.03, 0.03, 0.95, '#f3efe6', { at: [x, 0.47, -14.2 + i * 1.06] }, 6))]),
  ...range(28, (i) => { const a = -Math.PI / 2 + 0.24 + (i / 27) * (Math.PI * 2 - 0.48), b = a + (Math.PI * 2 - 0.48) / 27; return [rod(0.03, 0.03, 0.95, '#f3efe6', { at: [Math.cos(a) * 6.2, 0.47, Math.sin(a) * 6.2] }, 6), ...(i < 27 ? [beam([Math.cos(a) * 6.2, 0.95, Math.sin(a) * 6.2], [Math.cos(b) * 6.2, 0.95, Math.sin(b) * 6.2], 0.07, '#f3efe6')] : [])] }).flat(),
  ...range(8, (i) => rod(0.13, 0.13, 3.1, '#f3efe6', { at: [Math.cos(i * 0.785 + 0.39) * 4.6, 1.55, Math.sin(i * 0.785 + 0.39) * 4.6] }, 12)), rod(5.8, 5.8, 0.3, '#f7f4ec', { at: [0, 3.2, 0] }, 32), rod(3, 3, 2.1, '#f3efe6', { at: [0, 4.4, 0], surface: 'plaster' }, 24), ...range(10, (i) => move(pane(0, 0, 0, 1.1, 1.2), { at: [Math.cos(i * 0.628) * 3.02, 4.45, Math.sin(i * 0.628) * 3.02], turn: [0, Math.PI / 2 - i * 0.628, 0] })).flat(), rod(3.7, 3.7, 0.24, '#f7f4ec', { at: [0, 5.55, 0] }, 28), rod(0.05, 0.09, 2.6, STEEL, { at: [0, 6.9, 0] }, 8), ...[0, 2.1, 4.2].map((a) => ball(0.14, '#ffe3ae', { at: [Math.cos(a) * 2.6, 2.85, Math.sin(a) * 2.6], surface: 'lamp' }, 8)),
]

/** A plastic tunnel full of flowers, open at both ends, along z. */
export const greenhouse = (w: number, long: number, seed: number): BufferGeometry[] => {
  const arch = (z: number, grow = 0): Vec3[] => range(11, (i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * (w / 2 + grow), 1.5 + Math.sin(a) * (w * 0.32 + grow), z] }), PAINT = [['#d84a5a', '#e88a9a'], ['#f0c23c', '#f7dd7a'], ['#e9e4f4', '#c9b8e6'], ['#e8763a', '#f2a65a']][seed % 4]!
  return [
    loft([arch(-long / 2), arch(long / 2)], '#dfe7e4'), loft([arch(-long / 2, -0.03).reverse(), arch(long / 2, -0.03).reverse()], '#eef2ea'), ...range(Math.round(long / 3) + 1, (i) => { const z = -long / 2 + i * 3; return [...[-1, 1].map((k) => rod(0.035, 0.035, 1.5, STEEL, { at: [k * (w / 2), 0.75, z] }, 6)), beam([-w / 2, 1.5, z], [w / 2, 1.5, z], 0.035, STEEL)] }).flat(),
    ...range(Math.floor((w - 0.8) / 1.35), (r) => { const x = -w / 2 + 0.95 + r * 1.35; return [box(0.85, 0.24, long - 1.4, '#6b4430', { at: [x, 0.12, 0], surface: 'concrete' }), box(0.75, 0.4, long - 1.6, '#4f7a38', { at: [x, 0.42, 0], surface: 'leaves' }), ...range(Math.round(long * 2.4), (i) => ball(0.09 + chance(i + r) * 0.05, PAINT[i % 2]!, { at: [x + (chance(i * 3 + r) - 0.5) * 0.7, 0.66 + chance(i + 7) * 0.12, -long / 2 + 0.9 + (i / (long * 2.4)) * (long - 1.8)], scale: [1, 0.75, 1] }, 5))] }).flat(),
  ]
}
/** A pedal boat like a white swan, for two. The bow points to +x. */
export const swan = (): BufferGeometry[] => [
  merge([ball(1, '#f4f3ee', { at: [0, 0.12, 0], scale: [1.75, 0.5, 0.92] }, 22)]), box(1.5, 0.05, 1.2, '#c9c6ba', { at: [-0.2, 0.5, 0] }), ...[-0.32, 0.32].flatMap((z) => [soft(0.45, 0.16, 0.5, '#3d6f8a', { at: [-0.55, 0.6, z] }), soft(0.14, 0.5, 0.5, '#3d6f8a', { at: [-0.8, 0.86, z] })]), ...[-1, 1].map((k) => ball(0.75, '#fbfaf6', { at: [-0.45, 0.62, k * 0.82], scale: [1.35, 0.55, 0.2], turn: [0, 0, 0.18] }, 14)), cone(0.45, 0.9, '#fbfaf6', { at: [-1.75, 0.62, 0], turn: [0, 0, 1.1], scale: [1, 1, 0.8] }, 10),
  ...range(12, (i) => { const t = i / 11, a = -0.5 + t * 3.1; return capsule(0.2 - 0.07 * t, 0.16, '#fbfaf6', { at: [1.35 + Math.sin(a) * 0.34 - t * 0.1, 0.5 + t * 1.65, 0], turn: [0, 0, 0.35 * Math.cos(a * 1.1)] }) }), ball(0.21, '#fbfaf6', { at: [1.42, 2.3, 0], scale: [1.25, 0.95, 0.9] }, 14), cone(0.09, 0.32, '#e2742c', { at: [1.76, 2.24, 0], turn: [0, 0, -Math.PI / 2 - 0.15] }, 10), ball(0.07, '#1d1d1d', { at: [1.62, 2.3, 0], scale: [0.6, 0.8, 1.6] }, 8),
  ...[-0.85, 0.35].flatMap((x) => [-0.7, 0.7].map((z) => rod(0.02, 0.02, 1.35, STEEL, { at: [x, 1.15, z] }, 5))), box(1.6, 0.06, 1.7, '#d9534a', { at: [-0.25, 1.84, 0], surface: 'stripes' }),
]
