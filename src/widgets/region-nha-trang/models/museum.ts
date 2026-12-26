import type { BufferGeometry } from 'three'
import { ball, box, loft, move, ring, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const CREAM = '#eecf83', TRIM = '#fbf3dd', TILE_RED = '#a8503a', SHUTTER = '#3f7068', BONE = '#a9713c', PALE_BONE = '#c79255', DARK_WOOD = '#5a3022', RAIL = '#3a1d16'

const archWindow = (w: number, h: number): [number, number][] => [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.72], [w * 0.36, h * 0.89], [0, h], [-w * 0.36, h * 0.89], [-w / 2, h * 0.72]]

/** The colonial building in Cầu Đá: ochre walls, white frames, green shutters, a hipped roof of red tiles. Its door faces -z, and a second one leads on to the aquarium. */
export function museumHall([x, y, z]: Vec3, w: number, d: number, h: number): BufferGeometry[] {
  const front = -d / 2, parts: BufferGeometry[] = [
    ...[-1, 1].flatMap((end) => [...[-1, 1].map((side) => box(w / 2 - 2, h, 0.5, CREAM, { at: [side * (w / 4 + 1), h / 2, end * front], surface: 'plaster' })), box(4, h - 3.2, 0.5, CREAM, { at: [0, 3.2 + (h - 3.2) / 2, end * front], surface: 'plaster' })]), ...[-1, 1].map((side) => box(0.5, h, d, CREAM, { at: [(side * w) / 2, h / 2, 0], surface: 'plaster' })),
    box(w + 0.7, 0.8, d + 0.7, '#b9ab8e', { at: [0, -0.21, 0], surface: 'plaster' }), box(w - 0.4, 0.8, d - 0.4, '#d8d0bd', { at: [0, -0.2, 0], surface: 'tiles' }), box(w + 0.8, 0.35, d + 0.8, TRIM, { at: [0, h - 0.1, 0] }),
    // Inside: white panelled walls and ceiling with rows of lamps
    box(w - 1, 0.1, d - 1, '#f4f0e6', { at: [0, h - 0.9, 0], surface: 'tiles' }), ...[-1, 1].map((side) => box(0.08, 2.2, d - 0.8, '#f1ead9', { at: [side * (w / 2 - 0.3), 1.1, 0] })), ...[-14, -5, 5, 14].flatMap((px) => [-7, 0, 7].map((pz) => box(1.5, 0.05, 0.6, '#fff6e2', { at: [px, h - 0.97, pz], surface: 'lamp' }))),
    // Frames of both doors
    ...[-1, 1].flatMap((end) => [...[-2.2, 2.2].map((px) => box(0.5, 3.4, 0.8, TRIM, { at: [px, 1.7, end * front] })), box(4.9, 0.4, 0.8, TRIM, { at: [0, 3.35, end * front] })]),
  ]
  // Hipped roof
  const rise = 5, over = 1.2, ridge = w / 2 - d / 2 + 2, W = w / 2 + over, D = d / 2 + over, slope = Math.hypot(D, rise), tilt = Math.atan2(rise, D)
  for (const side of [-1, 1]) {
    const out = W - ridge, end = Math.hypot(out, rise)
    parts.push(
      ...move([slab([[-W, 0], [W, 0], [ridge, slope], [-ridge, slope]], 0.25, TILE_RED, { turn: [Math.PI / 2 - tilt, 0, 0], surface: 'roof' })], { at: [0, h, -side * D], turn: [0, side > 0 ? 0 : Math.PI, 0] }),
      ...move([slab([[-D, 0], [D, 0], [0, end]], 0.25, TILE_RED, { turn: [Math.PI / 2 - Math.atan2(rise, out), 0, 0], surface: 'roof' })], { at: [-side * W, h, 0], turn: [0, (side * Math.PI) / 2, 0] }),
    )
  }
  parts.push(rod(0.2, 0.2, ridge * 2, '#8a3f2d', { at: [0, h + rise, 0], turn: [0, 0, Math.PI / 2] }, 8))

  const window = () => [slab(archWindow(1.9, 3.4), 0.7, TRIM, {}), slab(archWindow(1.4, 3), 0.8, '#6f8f97', { at: [0, 0.14, 0], surface: 'glass' }), ...[-1, 1].map((side) => box(0.75, 2.4, 0.08, SHUTTER, { at: [side * 1.35, 1.35, -0.34], turn: [0, side * -0.35, 0], surface: 'planks' })), box(2.3, 0.18, 0.9, TRIM, { at: [0, -0.05, 0] })]
  for (const px of [-19, -14.4, -9.8, -5.2, 5.2, 9.8, 14.4, 19]) parts.push(...move(window(), { at: [px, 2.4, front] }))
  for (const side of [-1, 1]) for (const pz of [-8, -2.7, 2.7, 8]) parts.push(...move(window(), { at: [(side * w) / 2, 2.4, pz], turn: [0, (side * -Math.PI) / 2, 0] }))
  // Pillars and a gable over the door, corner stones, and a band under the windows
  parts.push(...[-3.4, 3.4].flatMap((px) => [rod(0.32, 0.38, 6.4, TRIM, { at: [px, 3.2, front - 0.9] }, 18), box(1, 0.35, 1, TRIM, { at: [px, 6.4, front - 0.9] }), box(1, 0.4, 1, TRIM, { at: [px, 0.2, front - 0.9] })]), box(8.6, 0.6, 1.9, TRIM, { at: [0, 6.85, front - 0.6] }), slab([[-4.5, 0], [4.5, 0], [0, 1.8]], 1.7, CREAM, { at: [0, 7.1, front - 0.6], surface: 'plaster' }))
  parts.push(...[-1, 1].flatMap((side) => Array.from({ length: 9 }, (_, i) => box(i % 2 ? 0.96 : 1.36, 0.8, 0.62, TRIM, { at: [side * (w / 2 - (i % 2 ? 0.2 : 0.4)), 0.7 + i * 0.95, front] })), ...[-1, 1].map((side) => box(w / 2 - 3.6, 0.28, 0.62, TRIM, { at: [side * (w / 4 + 1.6), 1.7, front] }))))
  return move(parts, { at: [x, y, z] })
}

/** A bone along a row of points, each with its half width and half height. */
function bone(line: [at: Vec3, wide: number, high: number][], color = BONE, round = 9) {
  return loft(line.map(([[x, y, z], wide, high], i): Vec3[] => {
    const [a] = line[Math.max(i - 1, 0)]!, [b] = line[Math.min(i + 1, line.length - 1)]!, long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, t: Vec3 = [(b[0] - a[0]) / long, (b[1] - a[1]) / long, (b[2] - a[2]) / long]
    // Two directions across the bone: one level, one standing on both
    const flat = Math.hypot(t[0], t[2]), s: Vec3 = flat > 0.05 ? [-t[2] / flat, 0, t[0] / flat] : [0, 0, 1], u: Vec3 = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]
    return Array.from({ length: round + 1 }, (_, j): Vec3 => { const angle = (j / round) * Math.PI * 2, c = Math.cos(angle) * wide, d = -Math.sin(angle) * high; return [x + s[0] * c + u[0] * d, y + s[1] * c + u[1] * d, z + s[2] * c + u[2] * d] })
  }), color, { surface: 'concrete' })
}
/** Both sides of the body. */
const pair = (make: (side: 1 | -1) => BufferGeometry[]) => [...make(1), ...make(-1)]

/** Half size of the basin over which the whale stands, and its height. */
export const PLINTH = { long: 10.2, wide: 2.9, high: 0.85 }

/** The humpback skeleton, 18 m long, nose at -x, on steel posts over a blue basin with a wooden rail. `y` is the floor. */
export function whale([x, y, z]: Vec3): BufferGeometry[] {
  const { long, wide, high } = PLINTH, spine = (s: number) => 0.25 * Math.sin(s * Math.PI * 0.8) - 0.5 * s ** 2
  const parts: BufferGeometry[] = [
    // Beak: long upper jaw, brain case, eye bones
    bone([[[-9, 0.42, 0], 0.1, 0.05], [[-8.2, 0.55, 0], 0.26, 0.1], [[-7, 0.68, 0], 0.42, 0.16], [[-5.8, 0.72, 0], 0.62, 0.24], [[-5, 0.62, 0], 0.98, 0.34], [[-4.5, 0.55, 0], 1.12, 0.5], [[-4, 0.5, 0], 0.72, 0.52], [[-3.75, 0.42, 0], 0.3, 0.28]], BONE, 14),
    bone([[[-8.4, 0.62, 0], 0.05, 0.06], [[-6.6, 0.88, 0], 0.13, 0.09], [[-5.2, 1, 0], 0.26, 0.14], [[-4.5, 0.98, 0], 0.4, 0.12]], PALE_BONE),
    ...pair((side) => [
      bone([[[-8.9, -0.5, side * 0.12], 0.07, 0.1], [[-7.8, -0.52, side * 0.62], 0.1, 0.17], [[-6.4, -0.46, side * 1.12], 0.12, 0.21], [[-5.1, -0.3, side * 1.24], 0.14, 0.23], [[-4.3, -0.1, side * 1.02], 0.2, 0.27], [[-4.1, 0.05, side * 0.92], 0.14, 0.17]], PALE_BONE, 10),
      bone([[[-5.3, 0.55, side * 0.8], 0.16, 0.14], [[-4.7, 0.42, side * 1.28], 0.17, 0.18], [[-4.2, 0.2, side * 1.12], 0.2, 0.2]]),
      // Shoulder blade, and a flipper a third as long as the whole animal, laid back along the body
      ...move([slab([[-0.14, -0.55], [0.2, -0.55], [0.75, 0.2], [0.82, 0.48], [0.4, 0.68], [-0.2, 0.7], [-0.62, 0.55], [-0.6, 0.3]], 0.09, PALE_BONE)], { at: [-3.05, 0.25, side * 1.02], turn: [side * 0.32, 0, 0.12] }),
      ball(0.24, BONE, { at: [-3, -0.42, side * 1.2] }, 12), bone([[[-3, -0.42, side * 1.2], 0.2, 0.2], [[-2.7, -0.72, side * 1.38], 0.14, 0.15], [[-2.35, -0.95, side * 1.5], 0.2, 0.19]]),
      ...[-0.13, 0.13].map((k) => bone([[[-2.3, -0.98 + k, side * 1.52], 0.13, 0.12], [[-1.5, -1.24 + k * 0.8, side * 1.66], 0.08, 0.09], [[-0.8, -1.42 + k, side * 1.74], 0.12, 0.11]])),
      ...[0, 1, 2, 3].flatMap((f) => Array.from({ length: 6 - Math.abs(f - 1.4) * 1.2 | 0 }, (_, j) => { const a = -0.62 + j * 0.42, drop = -1.27 - f * 0.12 - j * 0.03 * (f + 1); return bone([[[a, drop, side * (1.77 + j * 0.02)], 0.055, 0.06], [[a + 0.17, drop - 0.01, side * (1.78 + j * 0.02)], 0.032, 0.035], [[a + 0.36, drop - 0.03, side * (1.79 + j * 0.02)], 0.055, 0.058]], j % 2 ? BONE : PALE_BONE, 7) })),
      // Ribs swing out and back
      ...Array.from({ length: 14 }, (_, i) => {
        const px = -3.45 + i * 0.4, top = spine(i / 38), grow = Math.sin(Math.min((i + 2.5) / 9, 1) * Math.PI * 0.5) * (1 - Math.max(i - 8, 0) * 0.075), r = 1.18 * grow
        return bone(Array.from({ length: 8 }, (_, k): [Vec3, number, number] => { const t = k / 7, a = t * (2.35 - i * 0.03); return [[px + 0.5 * t ** 1.4, top + 0.12 - (1 - Math.cos(a)) * r * 0.98, side * (0.12 + Math.sin(a) * r)], 0.058 - 0.022 * t, 0.075 - 0.03 * t] }), i % 2 ? BONE : PALE_BONE, 7)
      }),
      bone([[[3.2, -0.95, side * 0.34], 0.05, 0.05], [[3.7, -0.9, side * 0.36], 0.07, 0.06], [[4.1, -0.84, side * 0.32], 0.04, 0.04]]),
    ]),
  ]
  for (let i = 0; i < 46; i++) {
    const s = i / 45, px = -3.7 + s * 12.6, size = 0.27 * (1 - s ** 1.6 * 0.8), py = spine(s), tall = 0.74 * Math.sin(Math.min(s * 1.6 + 0.35, 1.57)) * (1 - Math.max(s - 0.45, 0) * 1.65)
    parts.push(rod(size, size * 0.94, 0.215, i % 2 ? BONE : PALE_BONE, { at: [px, py, 0], turn: [0, 0, Math.PI / 2] }, 12))
    if (tall > 0.06) parts.push(slab([[-0.08, 0], [0.1, 0], [0.2, tall * 0.8], [0.17, tall], [0.03, tall], [0.02, tall * 0.7]], 0.06, PALE_BONE, { at: [px, py + size * 0.8, 0] }))
    if (s < 0.72) parts.push(box(0.13, 0.055, size * 3.6 + 0.35 * (1 - s), BONE, { at: [px, py + 0.02, 0] }))
    if (s > 0.42 && s < 0.9) parts.push(slab([[-0.08, 0], [0.08, 0], [0.02, -0.3 * (1.2 - s)]], 0.08, BONE, { at: [px, py - size, 0] }))
  }
  const posts = [-7.4, -4.6, -2.2, 0.6, 3.4, 6.4].flatMap((px) => [rod(0.045, 0.045, 2.2, '#b9c3c8', { at: [px, -1.55, 0], surface: 'steel' }, 10), rod(0.16, 0.18, 0.05, '#7f8a90', { at: [px, -2.6, 0], surface: 'steel' }, 14)])
  const outline = (grow: number): [number, number][] => { const l = long + grow, w = wide + grow; return [[-l, -w * 0.42], [-l + 2.2, -w], [l - 2.2, -w], [l, -w * 0.42], [l, w * 0.42], [l - 2.2, w], [-l + 2.2, w], [-l, w * 0.42]] }
  const flat = (grow: number, thick: number, up: number, color: string, surface?: 'planks') => slab(outline(grow), thick, color, { at: [0, up, 0], turn: [-Math.PI / 2, 0, 0], surface })
  const rails = outline(-0.02).flatMap(([ax, az], i, all) => { const [bx, bz] = all[(i + 1) % all.length]!, run = Math.hypot(bx - ax, bz - az), count = Math.max(Math.round(run / 2.1), 1), turn: Vec3 = [0, -Math.atan2(bz - az, bx - ax), 0]
    return [box(run, 0.07, 0.07, RAIL, { at: [(ax + bx) / 2, high + 0.24, (az + bz) / 2], turn }), ...Array.from({ length: count }, (_, k) => slab([[-0.07, 0], [0.07, 0], [0.04, 0.12], [0.09, 0.26], [-0.09, 0.26], [-0.04, 0.12]], 0.06, RAIL, { at: [ax + ((bx - ax) * (k + 0.5)) / count, high, az + ((bz - az) * (k + 0.5)) / count], turn }))] })
  return move([
    ...move([...parts, ...posts], { at: [0, 3.35, 0] }), flat(0, high - 0.12, (high - 0.12) / 2, DARK_WOOD, 'planks'), flat(0.12, 0.12, high - 0.06, '#d9a25a', 'planks'), flat(-0.62, 0.1, high - 0.03, '#1560bd'), ...rails,
    // Boards on the basin
    ...[[-3.4, -2.15], [2.6, -2.15]].map(([px, pz]) => box(1.5, 0.03, 0.9, '#f3f6f2', { at: [px!, high + 0.42, pz!], turn: [0.7, 0, 0] })), ...[[-3.4, -2.15], [2.6, -2.15]].map(([px, pz]) => box(1.36, 0.035, 0.42, '#5aa3c4', { at: [px!, high + 0.52, pz! + 0.09], turn: [0.7, 0, 0] })),
  ], { at: [x, y, z] })
}

/** Specimens in jars, pictures of the sea, and a glass case. In the axes of the hall: `w` wide, `d` deep. */
export function collection([x, y, z]: Vec3, w: number, d: number): BufferGeometry[] {
  const parts: BufferGeometry[] = [], back = d / 2 - 0.3
  const jar = (at: Vec3, i: number) => { const h = 0.26 + ((i * 7) % 5) * 0.035, r = 0.075 + ((i * 3) % 4) * 0.012; return [rod(r, r, h, ['#cfdcc0', '#dfe0c4', '#c3d6d2', '#e2d6b4'][i % 4]!, { at: [at[0], at[1] + h / 2, at[2]], surface: 'broth' }, 12), rod(r * 1.05, r * 1.05, 0.04, '#23292c', { at: [at[0], at[1] + h, at[2]] }, 12), ball(r * 0.55, ['#8f6a4a', '#b8875a', '#6f7f6a'][i % 3]!, { at: [at[0], at[1] + h * 0.45, at[2] - r * 0.62], scale: [0.8, 1.6, 0.7] }, 7)] }
  for (const cx of [-13.4, -8.2, 8.2, 13.4]) {
    parts.push(box(4.4, 0.7, 0.62, DARK_WOOD, { at: [cx, 0.35, back - 0.35], surface: 'planks' }), box(4.4, 2.1, 0.06, '#efe9da', { at: [cx, 1.75, back - 0.05] }), box(4.5, 0.12, 0.66, DARK_WOOD, { at: [cx, 2.84, back - 0.34], surface: 'planks' }), box(4.2, 0.04, 0.1, '#fff4dc', { at: [cx, 2.75, back - 0.5], surface: 'lamp' }), ...[-2.2, 2.2].map((side) => box(0.09, 2.1, 0.62, DARK_WOOD, { at: [cx + side, 1.75, back - 0.35] })))
    for (const [level, up] of [0.72, 1.36, 2.02].entries()) { if (level) parts.push(box(4.3, 0.03, 0.5, '#d9e4e4', { at: [cx, up - 0.015, back - 0.32] })); for (let i = 0; i < 11; i++) parts.push(...jar([cx - 1.95 + i * 0.39, up, back - 0.34 - (i % 2) * 0.1], i + level * 11 + Math.round(cx))) }
  }
  // Framed pictures along the side walls: open sea with a diving whale
  for (const side of [-1, 1]) for (const [k, pz] of [-10.6, -5.4, 0, 5.4].entries()) parts.push(...move([
    box(2, 1.25, 0.06, '#1b1d1f', {}), box(1.86, 1.11, 0.07, '#1d6d9c', { fade: '#9fd6e4' }), slab([[-0.7, -0.1], [-0.35, 0.14], [0.1, 0.16], [0.45, 0.02], [0.62, 0.2], [0.78, 0.22], [0.64, 0.05], [0.72, -0.1], [0.55, -0.06], [0.05, -0.18], [-0.45, -0.22]], 0.085, k % 2 ? '#23333d' : '#36505e'), box(1.6, 0.05, 0.08, '#eef4f2', { at: [0, -0.42, 0] }), box(1.1, 0.03, 0.08, '#eef4f2', { at: [-0.25, -0.49, 0] }),
  ], { at: [side * (w / 2 - 0.36), 1.95, pz], turn: [0, (side * Math.PI) / 2, 0] }))
  // A sea cow in a long glass case on either side
  for (const side of [-1, 1]) parts.push(...move([
    box(3.4, 0.75, 1.15, DARK_WOOD, { at: [0, 0.37, 0], surface: 'planks' }), box(3.2, 0.04, 1, '#cfe0dd', { at: [0, 0.77, 0] }), bone([[[-1.35, 1.02, 0], 0.13, 0.12], [[-1.05, 1.08, 0], 0.22, 0.2], [[-0.4, 1.12, 0], 0.34, 0.3], [[0.4, 1.06, 0], 0.27, 0.23], [[1, 0.95, 0], 0.12, 0.1], [[1.15, 0.94, 0], 0.08, 0.05]], '#8b7f70', 12), slab([[1.05, -0.05], [1.4, -0.38], [1.32, 0], [1.4, 0.38], [1.05, 0.05]], 0.05, '#8b7f70', { at: [0, 0.94, 0], turn: [Math.PI / 2, 0, 0] }),
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.05, 0.95, 0.05, RAIL, { at: [a * 1.62, 1.24, b * 0.5] }))), ...[-1, 1].flatMap((b) => [box(3.3, 0.05, 0.05, RAIL, { at: [0, 1.72, b * 0.5] })]), ...[-1, 1].map((a) => box(0.05, 0.05, 1.05, RAIL, { at: [a * 1.62, 1.72, 0] })),
  ], { at: [side * 17, 0, -4], turn: [0, Math.PI / 2, 0] }))
  // Banner over the way to the aquarium
  parts.push(box(6.4, 1.1, 0.1, '#0f3f63', { at: [0, 4.45, back - 0.05], fade: '#1d86ae' }), ring(0.28, 0.05, '#e9f6fa', { at: [-2.6, 4.45, back - 0.12] }, 20))
  return move(parts, { at: [x, y, z] })
}
