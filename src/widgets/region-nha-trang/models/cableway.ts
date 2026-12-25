import type { BufferGeometry } from 'three'
import { ball, box, loft, move, ring, rod, slab, soft, turned } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'

const WHITE = '#f1eee6', STEEL = '#d3dade', DARK = '#3b464d', RED = '#c0392b', GLASS = '#7fb2c2', CONCRETE = '#b8b3a8', YELLOW = '#e6b52e', LANES = [-4, 4]
const range = <T>(count: number, make: (i: number) => T) => Array.from({ length: count }, (_, i) => make(i))

/** Wheels in pairs on rocking arms, over which the rope runs. Along z, the rope at y = 0. */
const wheels = (pairs: number): BufferGeometry[] => {
  const step = 0.62, long = pairs * step
  return [
    ...range(pairs, (i) => { const z = (i - (pairs - 1) / 2) * step, dip = -0.012 * (z / 0.6) ** 2; return [rod(0.2, 0.2, 0.09, '#2a3034', { at: [0, -0.24 + dip, z], turn: [0, 0, Math.PI / 2] }, 16), rod(0.1, 0.1, 0.13, STEEL, { at: [0, -0.24 + dip, z], turn: [0, 0, Math.PI / 2], surface: 'steel' }, 12)] }).flat(),
    ...range(Math.ceil(pairs / 2), (i) => { const z = (i * 2 - (pairs - 2) / 2) * step; return slab([[-0.42, 0], [0.42, 0], [0.1, -0.22], [-0.1, -0.22]], 0.05, RED, { at: [0.11, -0.22, z], turn: [0, Math.PI / 2, 0] }) }), box(0.09, 0.14, long * 0.72, RED, { at: [0.12, -0.5, 0] }), box(0.2, 0.3, 0.3, DARK, { at: [0.12, -0.56, 0] }),
  ]
}

/** A steel lattice tower like a small Eiffel tower: arches between its feet on a concrete island, two landings, a ladder, and wheels under both ropes. `rough` is for looking at it from afar. */
export function pylon([x, top, z]: Vec3, rough = false): BufferGeometry[] {
  const foot = 1.4, high = top - foot, half = (share: number) => 0.8 + 3.7 * (1 - share) ** 2.3, parts: BufferGeometry[] = []
  const LEVELS = rough ? 4 : Math.max(Math.round(high / 5), 6), levels = range(LEVELS + 1, (i) => 1 - (1 - i / LEVELS) ** 1.25)
  const beam = (a: Vec3, b: Vec3, thick: number, sides = 4) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], long = Math.hypot(dx, dy, dz)
    parts.push(rod(thick * 0.6, thick * 0.6, long, STEEL, { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], turn: [Math.atan2(dz, Math.hypot(dx, dy) * Math.sign(dy || 1)), 0, -Math.atan2(dx, dy)] }, sides))
  }
  for (let i = 0; i < LEVELS; i++) {
    const [low, up] = [levels[i]!, levels[i + 1]!], a = half(low), b = half(up), y0 = foot + low * high, y1 = foot + up * high, thin = rough ? 0.24 : 0.15 - 0.05 * low
    for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) beam([u * a, y0, v * a], [u * b, y1, v * b], 0.44 - 0.2 * low, 6)
    for (const s of [-1, 1]) {
      if (i || rough) { beam([-a, y0, s * a], [b, y1, s * b], thin); beam([a, y0, s * a], [-b, y1, s * b], thin); beam([s * a, y0, -a], [s * b, y1, b], thin); beam([s * a, y0, a], [s * b, y1, -b], thin) }
      if (!rough) parts.push(box(b * 2, 0.16, 0.16, STEEL, { at: [0, y1, s * b] }), box(0.16, 0.16, b * 2, STEEL, { at: [s * b, y1, 0] }), ...(i % 2 ? [ball(0.16, '#ffe2a8', { at: [s * b, y1, -b], surface: 'lamp' }, 6), ball(0.16, '#ffe2a8', { at: [s * b, y1, b], surface: 'lamp' }, 6)] : []))
    }
  }
  const pier = [rod(6.6, 7.2, 3, CONCRETE, { at: [0, -0.4, 0], surface: 'concrete' }, rough ? 12 : 28), rod(6.75, 6.75, 0.3, '#cfcabd', { at: [0, 1.1, 0], surface: 'concrete' }, rough ? 12 : 28)]
  if (rough) return move([...parts, ...pier, box(10, 0.6, 1, STEEL, { at: [0, top - 0.75, 0] })], { at: [x, 0, z] })

  // Arches between the feet
  const a0 = half(0), a1 = half(levels[1]!), rise = levels[1]! * high
  for (let k = 0; k < 4; k++) parts.push(...move([0, 0.45].flatMap((drop) => range(10, (i) => { const at = (t: number): [number, number] => { const s = t * 2 - 1; return [s * (a0 - 0.2 - drop * 0.4), foot + (rise - 0.2 - drop) * Math.sqrt(Math.max(1 - s * s, 0))] }, [px, py] = at(i / 10), [qx, qy] = at((i + 1) / 10); return box(Math.hypot(qx - px, qy - py) + 0.05, 0.13, 0.13, STEEL, { at: [(px + qx) / 2, (py + qy) / 2, (a0 + a1) / 2 - 0.1], turn: [0, 0, Math.atan2(qy - py, qx - px)] }) })), { turn: [0, (k * Math.PI) / 2, 0] }))
  const landing = (y: number, wide: number) => [box(wide * 2, 0.1, wide * 2, '#8a949a', { at: [0, y, 0], surface: 'steel' }), ...[0, 1, 2, 3].flatMap((k) => move([box(wide * 2, 0.05, 0.05, YELLOW, { at: [0, y + 1.05, wide] }), box(wide * 2, 0.04, 0.04, YELLOW, { at: [0, y + 0.55, wide] }), ...range(5, (i) => box(0.045, 1.05, 0.045, YELLOW, { at: [(i / 4 - 0.5) * 2 * wide, y + 0.52, wide] }))], { turn: [0, (k * Math.PI) / 2, 0] }))]
  parts.push(
    ...pier, ...range(10, (i) => { const a = (i / 10) * Math.PI * 2; return rod(0.4, 0.4, 0.3, '#20262a', { at: [Math.cos(a) * 7, 0.55, Math.sin(a) * 7], turn: [Math.PI / 2, 0, a + Math.PI / 2] }, 10) }), ...range(16, (i) => { const a = (i / 16) * Math.PI * 2; return rod(0.04, 0.04, 1, YELLOW, { at: [Math.cos(a) * 6.4, 1.7, Math.sin(a) * 6.4] }, 5) }), ring(6.4, 0.035, YELLOW, { at: [0, 2.2, 0], turn: [Math.PI / 2, 0, 0] }, 40),
    ...landing(foot + high * levels[Math.round(LEVELS * 0.45)]!, half(levels[Math.round(LEVELS * 0.45)]!) + 0.55), ...landing(top - 2, 1.75),
    // Ladder up one side
    ...[-0.2, 0.2].map((side) => box(0.05, high - 3, 0.05, '#8a949a', { at: [side, foot + high / 2, 0.35] })), ...range(Math.floor((high - 3) / 0.9), (i) => box(0.4, 0.04, 0.04, '#8a949a', { at: [0, foot + 1.8 + i * 0.9, 0.35] })),
    // The arm: two girders with a lattice between them, and the wheels below
    ...[-0.5, 0.5].flatMap((side) => [box(7.5, 0.2, 0.2, STEEL, { at: [0, top - 0.55, side] }), box(6.6, 0.18, 0.18, STEEL, { at: [0, top - 1.35, side] }), ...range(6, (i) => box(1.36, 0.08, 0.08, STEEL, { at: [-2.75 + i * 1.1, top - 0.95, side], turn: [0, 0, i % 2 ? 0.63 : -0.63] }))]),
    // The frames hold the wheels from the inner side; the arms of the cabins pass on the outer one.
    ...LANES.flatMap((lane) => [...move(wheels(8), { at: [lane, top, 0], turn: [0, lane > 0 ? Math.PI : 0, 0] }), box(0.7, 0.06, 4.4, '#8a949a', { at: [lane * 0.83, top - 0.72, 0], surface: 'steel' }), box(0.04, 0.04, 4.4, YELLOW, { at: [lane * 0.75, top + 0.3, 0] }), ...[-2.15, 0, 2.15].map((pz) => box(0.04, 1, 0.04, YELLOW, { at: [lane * 0.75, top - 0.2, pz] }))]),
    rod(0.03, 0.05, 3, STEEL, { at: [0, top + 1.2, 0] }, 6), ball(0.26, '#ff5340', { at: [0, top + 2.8, 0], surface: 'lamp' }, 10), ...[-3.6, 3.6].map((px) => ball(0.15, '#ff5340', { at: [px, top - 0.3, 0], surface: 'lamp' }, 8)),
  )
  return move(parts, { at: [x, 0, z] })
}

/** Straight members between two places. */
const strut = ([ax, ay, az]: Vec3, [bx, by, bz]: Vec3, r: number, color = WHITE) => { const dx = bx - ax, dy = by - ay, dz = bz - az; return rod(r, r * 1.15, Math.hypot(dx, dy, dz), color, { at: [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2], turn: [Math.atan2(dz, Math.hypot(dx, dy) * Math.sign(dy || 1)), 0, -Math.atan2(dx, dy)] }, 12) }

/** Where things stand on the platform, for layout.ts. In metres from the middle of the hall; `y` is the ground, the floor lies 1.2 m higher. */
export const STATION = { wide: 30, deep: 18, floor: 1.2, back: 8.6, columns: [-13, 13].flatMap((x) => [-6.5, 6.5].map((z): [number, number] => [x, z])), counters: [-10.5, 10.5], gates: [-9.3, -8.1, -6.9, 6.9, 8.1, 9.3], benches: [[-11.6, 0.5], [11.6, 0.5]] as [number, number][] }

/** A hall open to where the cabins come from (-z) under a white shell like a wave: the wheel that turns the rope, rails for the cabins, gates, counters and a control room. `through` opens a door in the glass at the back, and `turn` turns all of it around. */
export function station([x, y, z]: Vec3, rope: number, { through = false, turn = 0 } = {}): BufferGeometry[] {
  const F = STATION.floor, line = rope - y, shell = (px: number, pz: number) => { const u = px / 18, v = pz / 11.5; return 11.2 + 2.6 * (1 - u * u) + 1.5 * Math.max(-v, 0) ** 2 * (0.4 + 0.9 * u * u) - 1.1 * Math.max(v, 0) ** 2 + 0.5 * Math.sin(px * 0.35 + 1) }
  const surface = (lift: number, flip: boolean, color: string, kind: 'plain' | 'planks') => loft(range(17, (k) => { const pz = -13 + k * 1.44, sway = 17.4 - 0.9 * Math.cos(pz * 0.24); return range(25, (i): Vec3 => { const px = (i / 12 - 1) * sway * (flip ? -1 : 1); return [px, shell(px, pz) + lift, pz] }) }), color, { surface: kind })
  const edge = (pz: number) => range(24, (i) => { const px = -17.2 + i * 1.496, a = shell(px - 0.75, pz), b = shell(px + 0.75, pz); return box(1.58, 0.42, 0.14, WHITE, { at: [px, (a + b) / 2 + 0.17, pz], turn: [0, 0, Math.atan2(b - a, 1.5)] }) })
  const parts: BufferGeometry[] = [
    surface(0.34, true, WHITE, 'plain'), surface(0, false, '#b98d5f', 'planks'), ...edge(-13), ...edge(10),
    // Columns that branch towards the shell
    ...STATION.columns.flatMap(([px, pz]) => [rod(0.3, 0.42, 5.6, WHITE, { at: [px, F + 2.8, pz] }, 16), rod(0.5, 0.6, 0.35, DARK, { at: [px, F + 0.17, pz] }, 16), ...([[-3.2, -3], [3.2, -3], [-3.2, 3], [3.2, 3]] as const).map(([dx, dz]) => strut([px, F + 5.4, pz], [px + dx, shell(px + dx, pz + dz) - 0.05, pz + dz], 0.13))]),
    // Glass at the back and the sides, on slender posts
    ...range(14, (i) => { const px = -13 + i * 2, low = through && Math.abs(px) < 2 ? 3 : 0, h = shell(px, 8.6) - F - 0.1 - low; return box(1.96, h, 0.06, GLASS, { at: [px, F + low + h / 2, 8.6], surface: 'glass' }) }), ...range(15, (i) => { const px = -14 + i * 2, low = through && px === 0 ? 3 : 0, h = shell(px, 8.6) - F - low; return box(0.1, h, 0.22, WHITE, { at: [px, F + low + h / 2, 8.55] }) }),
    ...[-1, 1].flatMap((side) => range(5, (i) => { const pz = 0 + i * 2, h = shell(14.4, pz) - F - 0.1; return box(0.06, h, 1.96, GLASS, { at: [side * 14.4, F + h / 2, pz], surface: 'glass' }) })), ...[-1, 1].map((side) => box(0.16, 0.12, 10, WHITE, { at: [side * 14.4, F + 3, 4] })), box(28.4, 0.14, 0.2, WHITE, { at: [0, F + 3, 8.55] }),
    // Bullwheel with its lining, spokes and drive
    ring(3.95, 0.17, RED, { at: [0, line + 0.02, -2], turn: [Math.PI / 2, 0, 0] }, 56), ring(3.78, 0.12, DARK, { at: [0, line + 0.02, -2], turn: [Math.PI / 2, 0, 0] }, 56), ...range(6, (i) => box(3.7, 0.14, 0.2, RED, { at: [Math.cos((i * Math.PI) / 3) * 1.9, line + 0.02, -2 - Math.sin((i * Math.PI) / 3) * 1.9], turn: [0, (i * Math.PI) / 3, 0] })), rod(0.62, 0.62, 0.5, DARK, { at: [0, line + 0.02, -2] }, 20),
    rod(0.34, 0.34, 1.6, STEEL, { at: [0, line + 1, -2], surface: 'steel' }, 16), soft(4.6, 1.5, 2.6, '#e8ebea', { at: [0, line + 2.4, -2] }, 0.3), box(4.7, 0.16, 2.7, RED, { at: [0, line + 1.95, -2] }), rod(0.5, 0.5, 1.7, '#5b7f94', { at: [0, line + 2.4, 0.2], turn: [Math.PI / 2, 0, 0] }, 18), ...range(7, (i) => ring(0.52, 0.025, '#48697b', { at: [0, line + 2.4, -0.45 + i * 0.22] }, 18)),
    // Girders that carry it all, and the row of tyres that slows the cabins down
    ...LANES.flatMap((lane) => [box(0.24, 0.42, 15, WHITE, { at: [lane * 1.13, line + 0.75, -5.4] }), box(0.08, 0.12, 14, STEEL, { at: [lane, line - 0.42, -6], surface: 'steel' }), ...range(17, (i) => rod(0.23, 0.23, 0.1, '#23292d', { at: [lane * 1.05, line + 0.3, -12.4 + i * 0.62], turn: [0, 0, Math.PI / 2] }, 14)), ...[-10.5, -5, 0].map((pz) => strut([lane * 1.13, line + 0.9, pz], [lane * 1.13, shell(lane * 1.13, pz), pz], 0.07))]),
    ...[-9, -4.6, 0].map((pz) => box(9.4, 0.22, 0.2, WHITE, { at: [0, line + 0.95, pz] })),
    // Counters with lit fronts
    ...STATION.counters.flatMap((px) => [soft(3.6, 1.08, 1.3, '#f1ece0', { at: [px, F + 0.54, 5.4] }, 0.14), box(3.75, 0.07, 1.45, '#8a5a3c', { at: [px, F + 1.1, 5.4], surface: 'planks' }), box(3.3, 0.06, 0.03, '#ffdf9f', { at: [px, F + 0.2, 4.73], surface: 'lamp' }), ...[-0.8, 0.8].flatMap((dx) => [box(0.5, 0.34, 0.04, '#1d2427', { at: [px + dx, F + 1.36, 5.5], turn: [0.15, 0, 0] }), box(0.08, 0.2, 0.08, '#1d2427', { at: [px + dx, F + 1.2, 5.55] })]), box(3.4, 0.62, 0.1, '#17465a', { at: [px, F + 3.35, 5.2] }), box(3.1, 0.07, 0.12, '#bfe9f4', { at: [px, F + 3.45, 5.2], surface: 'lamp' }), box(2.2, 0.05, 0.12, '#bfe9f4', { at: [px - 0.4, F + 3.25, 5.2], surface: 'lamp' }), ...[-1.5, 1.5].map((dx) => rod(0.03, 0.03, 3.4, STEEL, { at: [px + dx, F + 1.9, 5.3] }, 6))]),
    // Gates with little barriers
    ...STATION.gates.flatMap((px) => [soft(0.24, 1, 1.2, '#dfe3e3', { at: [px, F + 0.5, -3.4] }, 0.08), box(0.18, 0.02, 0.5, '#1d2427', { at: [px, F + 1.01, -3.7] }), box(0.12, 0.012, 0.2, '#7df0a8', { at: [px, F + 1.025, -3.75], surface: 'lamp' }), box(0.44, 0.5, 0.03, '#d9534a', { at: [px + (px > 0 ? -0.34 : 0.34), F + 0.68, -3.4] })]),
    // Waiting benches, bins, plants, clock
    ...STATION.benches.flatMap(([px, pz]) => [...[-0.9, -0.3, 0.3, 0.9].flatMap((dz) => [soft(0.5, 0.09, 0.5, '#2f7f8c', { at: [px, F + 0.46, pz + dz * 1.05] }, 0.04), soft(0.08, 0.5, 0.5, '#2f7f8c', { at: [px + Math.sign(px) * 0.26, F + 0.76, pz + dz * 1.05], turn: [0, 0, -Math.sign(px) * 0.16] }, 0.035)]), box(0.12, 0.12, 2.5, DARK, { at: [px, F + 0.36, pz] }), ...[-1, 1].map((dz) => box(0.4, 0.34, 0.08, DARK, { at: [px, F + 0.17, pz + dz] }))]),
    ...[-6, 6].flatMap((px) => [rod(0.36, 0.28, 0.7, '#e9e4d8', { at: [px, F + 0.35, 7.6] }, 18), rod(0.32, 0.32, 0.03, '#33281a', { at: [px, F + 0.69, 7.6] }, 16), ...range(9, (i) => slab([[-0.02, 0], [0.02, 0], [0.13, 0.7], [0.1, 1.15], [0, 1.35], [-0.12, 1], [-0.1, 0.6]], 0.01, i % 2 ? '#4a8a45' : '#3c7540', { at: [px, F + 0.66, 7.6], turn: [0.25 + (i % 3) * 0.16, i * 0.7, 0], surface: 'leaves' }))]),
    // Control room with a slanting window, on the left at the back
    box(5, 2.5, 2.4, WHITE, { at: [0, F + 4.6, 7.2] }), box(4.6, 1.3, 0.08, '#2f5d6b', { at: [0, F + 4.8, 5.92], turn: [0.16, 0, 0], surface: 'pane' }), ...[-2.2, 2.2].map((px) => rod(0.12, 0.12, 3.4, WHITE, { at: [px, F + 1.7, 6.3] }, 10)), ...range(12, (i) => box(1, 0.06, 0.3, '#8a949a', { at: [3.2, F + 0.28 + i * 0.28, 4.1 + i * 0.27], surface: 'steel' })),
    ring(0.5, 0.06, DARK, { at: [0, F + 6.6, 5.9] }, 28), rod(0.48, 0.48, 0.05, '#fbf8ef', { at: [0, F + 6.6, 5.93], turn: [Math.PI / 2, 0, 0], surface: 'lamp' }, 28), box(0.04, 0.32, 0.03, DARK, { at: [0, F + 6.74, 5.87] }), box(0.24, 0.04, 0.03, DARK, { at: [0.1, F + 6.6, 5.87] }),
    // Edge of the platform: yellow line, rails, lights under the shell
    ...[-1, 1].flatMap((side) => [box(8.4, 0.02, 0.28, YELLOW, { at: [side * 10.6, F + 0.012, -8.3] }), box(8.6, 0.06, 0.06, STEEL, { at: [side * 10.4, F + 1.05, -8.8], surface: 'steel' }), box(8.5, 0.78, 0.03, '#a9ced6', { at: [side * 10.4, F + 0.55, -8.8], surface: 'pane' }), ...range(6, (i) => box(0.05, 1.05, 0.05, STEEL, { at: [side * (6.3 + i * 1.64), F + 0.52, -8.8] }))]),
    ...[-9, -4.5, 0, 4.5, 9].flatMap((px) => [-8, -2.5, 3].map((pz) => rod(0.3, 0.34, 0.1, '#fff3d6', { at: [px, shell(px, pz) - 0.08, pz], surface: 'lamp' }, 16))),
    // Flags beside the steps
    ...[-6.4, 6.4].flatMap((px) => [turned([[0.26, 0], [0.26, 0.16], [0.08, 0.2], [0.05, 0.4], [0.035, 7.6]], '#e8e8e4', { at: [px, 0, -11.6] }, 10), ball(0.07, '#d9b45a', { at: [px, 7.65, -11.6] }, 8), loft(range(9, (i): Vec3[] => { const u = i / 8, wave = Math.sin(u * 6) * 0.16 * u; return [[px + 0.05 + u * 1.7, 6.35 - u * 0.12, -11.6 + wave], [px + 0.05 + u * 1.7, 7.5 - u * 0.12, -11.6 + wave]] }), RED), loft(range(9, (i): Vec3[] => { const u = i / 8, wave = Math.sin(u * 6) * 0.16 * u; return [[px + 0.05 + u * 1.7, 7.5 - u * 0.12, -11.6 + wave], [px + 0.05 + u * 1.7, 6.35 - u * 0.12, -11.6 + wave]] }), RED)]),
  ]
  return move(parts, { at: [x, y, z], turn: [0, turn, 0] })
}

/** What is left of a station when one looks across the bay. */
export const stationFar = ([x, y, z]: Vec3): BufferGeometry[] => [box(30, 1.2, 18, '#e6e1d6', { at: [x, y + 0.6, z] }), box(28, 9, 14, '#4c6f7c', { at: [x, y + 5.7, z] }), box(34, 1.2, 22, WHITE, { at: [x, y + 12.6, z] })]
