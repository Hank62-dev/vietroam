import type { BufferGeometry } from 'three'
import { ball, box, loft, move, rod, slab, turned, type Surface } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { beam, range } from './build'

// Old Vietnamese buildings out of a few parts: a stone platform, posts of dark wood, and wide roofs of tiles whose corners turn up.

export const TILE = '#8f4a35', LACQUER = '#7a2a20', TIMBER = '#5a3826', STONE = '#a39a88', LIME = '#e6dcc4', GOLD = '#d3a544'

interface RoofLook { tile?: string; /** How far the corners rise, in metres. */ curl?: number; /** Length of the ridge. */ ridge?: number; /** Dragons or clouds at the ends of the ridge. */ ornament?: string | null; under?: string }

/** A hipped roof that sags like a rope between ridge and eaves. Its eaves are at y = 0, `w` along x and `d` along z. */
export function curvedRoof(w: number, d: number, h: number, { tile = TILE, curl = Math.min(w, d) * 0.07, ridge = Math.max(w - d * 0.8, 0.3), ornament = '#b9ae98', under = TIMBER }: RoofLook = {}): BufferGeometry[] {
  const ROWS = 7, ACROSS = 12, deep = Math.min(0.22, d * 0.03)
  const at = (side: number, t: number, s: number, sunk = 0): Vec3 => {
    const long = side % 2 ? d : w, other = side % 2 ? w : d, top = side % 2 ? 0 : ridge, topAway = side % 2 ? ridge / 2 : 0, corner = Math.abs(s * 2 - 1) ** 3.2
    const along = ((s * 2 - 1) * (long * (1 - t) + top * t)) / 2 * (1 + 0.035 * corner * (1 - t)), away = (other / 2) * (1 - t) + topAway * t + 0.035 * corner * (1 - t) * other / 2, y = h * t ** 1.38 + curl * corner * (1 - t) ** 2.6 - sunk
    return side === 0 ? [along, y, away] : side === 1 ? [away, y, -along] : side === 2 ? [-along, y, -away] : [-away, y, along]
  }
  const rows = (side: number, sunk: number) => range(ROWS + 1, (j) => range(ACROSS + 1, (i) => at(side, j / ROWS, i / ACROSS, sunk)))
  const line = (points: Vec3[], thick: number, color: string) => points.slice(1).map((to, i) => beam(points[i]!, to, thick, color))
  return [
    ...range(4, (side) => [
      loft(rows(side, 0), tile, { surface: 'roof' }), loft(rows(side, deep).map((row) => row.reverse()), under, { surface: 'planks' }),
      // The edge of the eaves, and the ridges that run down to the corners
      loft([rows(side, deep)[0]!, rows(side, 0)[0]!], '#6b4a38'), ...line(range(6, (j) => { const [x, y, z] = at(side, j / 5, 1); return [x, y + 0.06, z] }), Math.min(0.2, d * 0.035), '#8d6a55'),
    ]).flat(),
    ...(ridge > 0.6 ? [box(ridge + 0.3, Math.min(0.36, h * 0.16), Math.min(0.26, d * 0.05), '#8d6a55', { at: [0, h + 0.08, 0], surface: 'plaster' })] : []),
    ...(ornament && ridge > 0.6 ? [-1, 1].flatMap((side) => range(5, (i) => ball(Math.min(0.2, h * 0.09) * (1 - i * 0.13), ornament, { at: [side * (ridge / 2 + 0.1 - i * 0.07), h + 0.22 + i * Math.min(0.17, h * 0.08), 0], scale: [1.1, 1, 0.7] }, 7))) : []),
    ...(ornament && ridge <= 0.6 ? [turned([[0.02, 0], [0.24, 0.05], [0.16, 0.2], [0.26, 0.42], [0.12, 0.62], [0.02, 0.95]], GOLD, { at: [0, h - 0.05, 0], scale: Math.min(1, h * 0.5) }, 12)] : []),
  ]
}

const post = (x: number, z: number, high: number, thick: number, color: string) => [rod(thick * 0.94, thick, high, color, { at: [x, high / 2, z] }, 12), rod(thick * 1.35, thick * 1.55, 0.16, STONE, { at: [x, 0.08, z], surface: 'concrete' }, 12)]

export interface HallLook extends RoofLook { /** Height of the platform. */ base?: number; wall?: string; wood?: string; /** How many bays the front has. */ bays?: number; /** Metres of open veranda in front. */ porch?: number; /** Height of the posts. */ high?: number; roof?: number; /** No walls at all. */ open?: boolean; doors?: string; surface?: Surface }

/** A hall with its front to +z. `w` and `d` are measured at the posts. Stands on y = 0; the floor is at `base`. */
export function hall(w: number, d: number, look: HallLook = {}): BufferGeometry[] {
  const { base = 0.6, wall = LIME, wood = LACQUER, bays = 3, porch = 1.8, high = 3, roof = d * 0.42, open = false, doors = wood, surface = 'plaster' } = look, bay = w / bays, front = d / 2 - porch, thick = Math.min(0.2, 0.09 + w * 0.008)
  const up = (pieces: BufferGeometry[]) => move(pieces, { at: [0, base, 0] })
  return [
    box(w + 1.6, base, d + 1.6, STONE, { at: [0, base / 2, 0], surface: 'stone' }), box(w + 1.9, 0.12, d + 1.9, '#b6ad9a', { at: [0, base - 0.05, 0], surface: 'concrete' }),
    ...range(Math.max(Math.round(base / 0.17), 1), (i, ) => box(bay * 1.15, base - i * 0.17, 0.36, '#b0a691', { at: [0, (base - i * 0.17) / 2, d / 2 + 0.98 + i * 0.34], surface: 'concrete' })),
    ...up([
      ...range(bays + 1, (i) => [-d / 2, front, d / 2].flatMap((z) => (z === front && porch < 0.4 ? [] : post(-w / 2 + i * bay, z, high, thick, wood)))).flat(),
      ...[-d / 2, front, d / 2].map((z) => box(w + 0.5, 0.26, 0.18, wood, { at: [0, high - 0.12, z] })), ...range(bays + 1, (i) => box(0.18, 0.24, d + 0.5, wood, { at: [-w / 2 + i * bay, high - 0.16, 0] })), ...[front, d / 2].map((z) => box(w, 0.07, 0.07, GOLD, { at: [0, high - 0.38, z + 0.04] })),
      ...(open ? [] : [
        box(w, high, 0.22, wall, { at: [0, high / 2, -d / 2], surface }), ...[-1, 1].map((side) => box(0.22, high, d - porch, wall, { at: [(side * w) / 2, high / 2, -porch / 2], surface })),
        // Folding doors with bars above and panels below
        ...range(bays, (i) => range(4, (k) => {
          const x = -w / 2 + bay * (i + (k + 0.5) / 4), wide = bay / 4 - 0.05, tall = high - 0.5
          return [box(wide - 0.012, tall, 0.06, '#2a1a12', { at: [x, tall / 2, front] }), box(wide, tall * 0.36, 0.1, doors, { at: [x, tall * 0.2, front], surface: 'planks' }), ...range(4, (n) => box(0.035, tall * 0.56, 0.09, doors, { at: [x - wide / 2 + (wide * (n + 0.5)) / 4, tall * 0.68, front] })), box(wide, 0.07, 0.11, doors, { at: [x, tall * 0.4, front] }), box(wide, 0.09, 0.11, doors, { at: [x, tall - 0.04, front] })]
        })).flat(2),
      ]),
      ...move(curvedRoof(w + 2.6, d + 2.6, roof, look), { at: [0, high - 0.08, 0] }),
    ]),
  ]
}

/** A square pavilion with two roofs, one above the other, open on all sides. */
export function twoRoofs(w: number, { base = 0.6, high = 2.9, wood = LACQUER, tile = TILE }: { base?: number; high?: number; wood?: string; tile?: string } = {}): BufferGeometry[] {
  const half = w / 2, inner = w * 0.3
  return [
    box(w + 1.4, base, w + 1.4, STONE, { at: [0, base / 2, 0], surface: 'stone' }), box(w + 1.7, 0.12, w + 1.7, '#b6ad9a', { at: [0, base - 0.05, 0], surface: 'concrete' }),
    ...move([
      ...[-half, -half * 0.36, half * 0.36, half].flatMap((x) => [-half, half].flatMap((z) => [...post(x, z, high, 0.13, wood), ...(Math.abs(x) === half ? [] : post(z, x, high, 0.13, wood))])), ...[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => post(a * inner, b * inner, high + 2.2, 0.17, wood))),
      ...[-half, half].flatMap((z) => [box(w + 0.3, 0.22, 0.16, wood, { at: [0, high - 0.1, z] }), box(0.16, 0.22, w + 0.3, wood, { at: [z, high - 0.1, 0] }), box(w, 0.07, 0.06, GOLD, { at: [0, high - 0.34, z] }), box(0.06, 0.07, w, GOLD, { at: [z, high - 0.34, 0] })]),
      ...move(curvedRoof(w + 2, w + 2, w * 0.3, { tile, ridge: inner * 2 + 0.3, ornament: null }), { at: [0, high - 0.05, 0] }).slice(0),
      box(inner * 2 + 0.2, 0.85, inner * 2 + 0.2, wood, { at: [0, high + w * 0.3 + 0.2, 0], surface: 'planks' }), ...move(curvedRoof(inner * 2 + 2.2, inner * 2 + 2.2, w * 0.27, { tile, ridge: 0.3 }), { at: [0, high + w * 0.3 + 0.55, 0] }),
      ball(0.16, '#ffd9a0', { at: [0, high - 0.35, 0], surface: 'lamp' }, 9),
    ], { at: [0, base, 0] }),
  ]
}

/** A gate with three ways through: masonry, an attic with a name, a roof over each part. Its front looks to +z. */
export function threeGates(w: number, h: number, { wall = LIME, tile = TILE, trim = '#b9ae98' }: { wall?: string; tile?: string; trim?: string } = {}): BufferGeometry[] {
  const mid = w * 0.34, low = h * 0.66, side = (w - mid) / 2, deep = 1.7
  const round = (r: number) => range(21, (i): [number, number] => { const a = Math.PI * (1 - i / 20); return [Math.cos(a) * r, Math.sin(a) * r] })
  const arch = (cx: number, wide: number, tall: number, high: number): BufferGeometry[] => {
    const open = tall * 0.6, hole = wide * 0.5, r = hole / 2
    return [...[-1, 1].map((k) => box((wide - hole) / 2, high, deep, wall, { at: [cx + k * (hole / 2 + (wide - hole) / 4), high / 2, 0], surface: 'plaster' })), slab([...round(r).map(([x, y]): [number, number] => [x, y + open]), [r, high], [-r, high]], deep, wall, { at: [cx, 0, 0], surface: 'plaster' }),
      // A raised band follows the opening on both sides, and lines the vault: 2 cm inside it, or the two would flicker
      slab([[-r - 0.16, 0.02], [0.02 - r, 0.02], ...round(r - 0.02).map(([x, y]): [number, number] => [x, y + open]), [r - 0.02, 0.02], [r + 0.16, 0.02], ...round(r + 0.16).map(([x, y]): [number, number] => [x, y + open]).reverse()], deep + 0.14, trim, { at: [cx, 0, 0], surface: 'plaster' })]
  }
  return [
    ...arch(0, mid, h * 0.72, h), ...[-1, 1].flatMap((k) => arch(k * (mid / 2 + side / 2), side, low, low)), ...[-w / 2, -mid / 2, mid / 2, w / 2].map((x) => box(0.42, (Math.abs(x) < w / 2 ? h : low) + 0.15, deep + 0.3, trim, { at: [x, ((Math.abs(x) < w / 2 ? h : low) + 0.15) / 2, 0], surface: 'plaster' })),
    ...move(curvedRoof(mid + 1.4, deep + 1.5, 1.15, { tile, curl: 0.4 }), { at: [0, h, 0] }), ...[-1, 1].flatMap((k) => move(curvedRoof(side + 0.9, deep + 1.2, 0.85, { tile, curl: 0.3 }), { at: [k * (mid / 2 + side / 2), low, 0] })),
  ]
}

/** Bronze urn on three legs. */
export const urn = (at: Vec3): BufferGeometry[] => move([turned([[0, 0.42], [0.5, 0.45], [0.72, 0.8], [0.68, 1.15], [0.52, 1.35], [0.62, 1.48], [0.54, 1.5], [0.46, 1.36], [0, 1.3]], '#6a6a4c', { surface: 'concrete' }, 22), ...range(3, (i) => rod(0.1, 0.13, 0.55, '#6a6a4c', { at: [Math.cos(i * 2.1) * 0.42, 0.27, Math.sin(i * 2.1) * 0.42] }, 9)), ...[-1, 1].map((k) => box(0.08, 0.36, 0.34, '#6a6a4c', { at: [k * 0.56, 1.62, 0] })), box(1.7, 0.16, 1.7, '#b3a58c', { at: [0, 0.06, 0], surface: 'concrete' })], { at })
