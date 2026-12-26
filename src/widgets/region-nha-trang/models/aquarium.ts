import { ExtrudeGeometry, IcosahedronGeometry, Path, PlaneGeometry, Shape, type BufferGeometry } from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ball, box, loft, move, piece, ring, rod, slab, turned } from '@/shared/lib/mesh-kit'
import { noise2 } from '@/shared/lib/noise'
import type { Vec3 } from '@/shared/lib/world'
import { alongTunnel, AQUARIUM, fromTunnel } from '../lib/aquarium'

// All of it in the axes of lib/aquarium.ts. shaders/aquarium.ts lights it: things in the water, and the dark rooms around.

const { wide: W, deep: D, high: H, gallery: G, tunnel: T, pane: P, drum: B, ovals: OVALS, niche: N } = AQUARIUM
const WALL = '#2d5f8f', DARK = '#1b3550', RUBBER = '#2b3238', STEEL = '#9fb2ba', TRIM = '#3e7a86'
const some = (i: number) => { const s = Math.sin(i * 78.233 + 1.7) * 43758.5453; return s - Math.floor(s) }

/** A flat wall in x and y with openings, `depth` thick. */
function pierced(w: number, h: number, depth: number, holes: Path[], color: string) {
  const shape = new Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(([x, y]) => ({ x, y }) as never))
  shape.holes.push(...holes)
  return piece(new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -depth / 2), color, { surface: 'plaster' })
}
const oval = (x: number, y: number, a: number, b: number) => new Path().absellipse(x, y, a, b, 0, Math.PI * 2, true, 0)
const mouth = (x: number, half: number, wall: number, high: number) => { const path = new Path([[x + half, 0], [x - half, 0]].map(([a, b]) => ({ x: a, y: b }) as never)); path.lineTo(x - half, wall); path.absellipse(x, wall, half, high - wall, Math.PI, 0, true, 0); path.lineTo(x + half, 0); return path }
const rounded = (w: number, low: number, high: number, r = 0.7) => { const x = w / 2, path = new Path(); path.moveTo(-x + r, low); path.lineTo(x - r, low); path.absarc(x - r, low + r, r, -Math.PI / 2, 0, false); path.lineTo(x, high - r); path.absarc(x - r, high - r, r, 0, Math.PI / 2, false); path.lineTo(-x + r, high); path.absarc(-x + r, high - r, r, Math.PI / 2, Math.PI, false); path.lineTo(-x, low + r); path.absarc(-x + r, low + r, r, Math.PI, Math.PI * 1.5, false); return path }

/** Across the tunnel, from its inner foot over the top to its outer foot. */
const vault = (grow: number, steps = 18) => Array.from({ length: steps + 1 }, (_, i): [out: number, y: number] => { const a = Math.PI - (i / steps) * Math.PI; return [Math.cos(a) * (T.half + 0.12 + grow), T.wall + Math.sin(a) * (T.high - T.wall + grow)] })
const swept = (profile: [out: number, y: number][], from: number, to: number, steps: number, color: string, surface?: 'plaster' | 'steel' | 'lamp' | 'tiles') =>
  loft(Array.from({ length: steps + 1 }, (_, i) => profile.map(([out, y]): Vec3 => { const [x, z] = alongTunnel(from + ((to - from) * i) / steps, out); return [x, y, z] })), color, { surface })

/** Walls, floors and frames of the rooms. */
export function aquariumRooms(): BufferGeometry[] {
  const half = W / 2 - N, wallZ = G.deep, parts: BufferGeometry[] = [
    box(half * 2, 0.06, G.deep, '#6d7f92', { at: [0, 0, G.deep / 2], surface: 'tiles' }), box(half * 2, 0.1, G.deep, '#0d1c2c', { at: [0, G.high, G.deep / 2] }),
    pierced(half * 2, G.high, 0.5, [rounded(P.wide, P.low, P.high), ...[-1, 1].map((side) => mouth(side * T.radius, T.half, T.wall, T.high))], WALL).translate(0, 0, wallZ),
    // Back of the wall to the museum hall, with the door in it
    pierced(half * 2, G.high, 0.2, [mouth(0, 1.95, 2.3, 3.15)], WALL).translate(0, 0, 0.36),
    ...[-1, 1].flatMap((side) => [
      ...move([pierced(G.deep, G.high, 0.4, OVALS.map(({ z, y, a, b }) => oval(side * (G.deep / 2 - z), y, a, b)), WALL)], { at: [side * half, 0, G.deep / 2], turn: [0, (-side * Math.PI) / 2, 0] }),
      ...OVALS.flatMap(({ z, y, a, b }) => [0, 0.13].map((step, i) => ring(1, 0.07 - i * 0.02, i ? '#9fdcff' : DARK, { at: [side * (half - 0.2 - (i ? 0 : 0.05)), y, z], turn: [0, Math.PI / 2, 0], scale: [b * 0 + a + 0.16 - step, b + 0.16 - step, 1], surface: i ? 'lamp' : 'plain' }, 44))),
      // Round labels between the windows, and a lamp over them
      rod(0.34, 0.34, 0.06, '#0d1c2c', { at: [side * (half - 0.24), 1.6, 5.35], turn: [0, 0, Math.PI / 2] }, 24), rod(0.28, 0.28, 0.07, '#7fc4e6', { at: [side * (half - 0.245), 1.6, 5.35], turn: [0, 0, Math.PI / 2], surface: 'lamp' }, 24), rod(0.17, 0.17, 0.09, '#12324c', { at: [side * (half - 0.25), 1.64, 5.35], turn: [0, 0, Math.PI / 2] }, 20),
    ]),
    // Frame of the big window, with a step to sit on
    box(P.wide + 0.6, 0.16, 0.7, DARK, { at: [0, P.low - 0.05, wallZ - 0.45] }), box(P.wide, 0.4, 0.9, RUBBER, { at: [0, 0.2, wallZ - 0.62], surface: 'plaster' }), box(P.wide - 0.6, 0.05, 0.06, '#9fdcff', { at: [0, 0.07, wallZ - 1.09], surface: 'lamp' }), box(P.wide - 1, 0.05, 0.05, '#bfe8ff', { at: [0, P.high + 0.12, wallZ - 0.3], surface: 'lamp' }),
    // Lights where walls and ceiling meet
    ...[-1, 1].map((side) => box(0.05, 0.05, G.deep - 1, '#5fb4ff', { at: [side * (half - 0.26), G.high - 0.12, G.deep / 2], surface: 'lamp' })), box(half * 2 - 1, 0.05, 0.05, '#5fb4ff', { at: [0, G.high - 0.12, 0.5], surface: 'lamp' }),
    // Foot and lid of the round tank
    rod(B.radius + 0.22, B.radius + 0.3, B.low, RUBBER, { at: [0, B.low / 2, B.z], surface: 'plaster' }, 48), ring(B.radius + 0.1, 0.07, STEEL, { at: [0, B.low, B.z], turn: [Math.PI / 2, 0, 0], surface: 'steel' }, 48), turned([[B.radius + 0.06, B.high], [B.radius + 0.3, B.high + 0.1], [B.radius + 0.5, G.high]], DARK, { at: [0, 0, B.z] }, 48), ring(B.radius + 0.16, 0.035, '#bfe8ff', { at: [0, B.high + 0.03, B.z], turn: [Math.PI / 2, 0, 0], surface: 'lamp' }, 48),
    // Reading desks
    ...[[-6.2, 8.2], [6.2, 8.2]].flatMap(([x, z]) => [slab([[-0.2, 0], [0.2, 0], [0.1, 0.95], [-0.1, 0.95]], 0.12, RUBBER, { at: [x!, 0, z!] }), box(0.7, 0.05, 0.44, DARK, { at: [x!, 1, z!], turn: [-0.5, 0, 0] }), box(0.6, 0.02, 0.34, '#e8f6ff', { at: [x!, 1.035, z! - 0.02], turn: [-0.5, 0, 0], surface: 'lamp' })]),
    // The dome of light with the shadow of corals
    turned([[1.5, 5.05], [2.3, 5.35], [2.7, G.high]], DARK, { at: [-11.5, 0, 5.4] }, 40), rod(1.45, 1.45, 0.05, '#cfefff', { at: [-11.5, 5.1, 5.4], surface: 'lamp' }, 40), turned([[1.5, 5.05], [2.3, 5.35], [2.7, G.high]], DARK, { at: [11.5, 0, 5.4] }, 40), rod(1.45, 1.45, 0.05, '#cfefff', { at: [11.5, 5.1, 5.4], surface: 'lamp' }, 40),
  ]
  // The tunnel: floor, walls that one can lean on, a hand rail, hoops around the glass, and lamps at the foot
  const h = T.half
  parts.push(
    swept([[-h, 0.03], [h, 0.03]], 0, 1, 60, '#56707f', 'tiles'),
    swept([[-h - 0.6, 0.1], [-h - 0.6, T.wall], [-h - 0.12, T.wall], [-h - 0.02, T.wall - 0.06], [-h, 0]].reverse() as [number, number][], 1, 0, 60, RUBBER, 'plaster'), swept([[h, 0], [h + 0.02, T.wall - 0.06], [h + 0.12, T.wall], [h + 0.6, T.wall], [h + 0.6, 0.1]].reverse() as [number, number][], 1, 0, 60, RUBBER, 'plaster'),
    ...[-1, 1].map((side) => swept(Array.from({ length: 7 }, (_, i): [number, number] => { const a = (i / 6) * Math.PI * 2; return [side * (h - 0.09) + Math.cos(a) * 0.035, T.wall - 0.02 + Math.sin(a) * 0.035] }), 1, 0, 70, STEEL, 'steel')),
    ...Array.from({ length: 8 }, (_, i) => (i + 0.5) / 8).map((share) => { const wide = 0.09 / (T.radius * Math.PI), bow = vault(0.05), low = vault(-0.05).reverse(); return swept([...bow, ...low, bow[0]!], share + wide / 2, share - wide / 2, 1, TRIM) }),
    ...Array.from({ length: 12 }, (_, i) => (i + 0.5) / 12).flatMap((share) => [-1, 1].map((side) => { const [x, z, angle] = alongTunnel(share, side * (h - 0.02)); return box(0.05, 0.1, 0.24, '#ffd9a0', { at: [x, 0.26, z], turn: [0, -angle, 0], surface: 'lamp' }) })),
  )
  return parts
}

/** Glass: the vault of the tunnel, the big window, the round tank and the ovals. */
export function aquariumGlass(): BufferGeometry[] {
  return [
    swept(vault(0), 1, 0, 60, '#ffffff'), piece(new PlaneGeometry(P.wide + 0.2, P.high - P.low + 0.2).rotateY(Math.PI), '#ffffff', { at: [0, (P.low + P.high) / 2, G.deep - 0.1] }), turned([[B.radius, B.low], [B.radius, B.high]], '#ffffff', { at: [0, 0, B.z] }, 48),
    ...[-1, 1].flatMap((side) => OVALS.map(({ z, y, a, b }) => piece(new PlaneGeometry(a * 2.1, b * 2.1).rotateY((-side * Math.PI) / 2), '#ffffff', { at: [side * (W / 2 - N + 0.05), y, z] }))),
  ]
}

const ROCK = ['#7a6a55', '#6a6256', '#857052'], CORAL = ['#d9a05a', '#c8734f', '#b06aa0', '#7f9f5a', '#e0c38a', '#5fa39a', '#c9566a']
/** A lump of old reef. */
function rock(size: number, seed: number, place: { at: Vec3; scale?: Vec3 }) {
  const lump = mergeVertices(new IcosahedronGeometry(1, 4).deleteAttribute('uv').deleteAttribute('normal')), at = lump.getAttribute('position')
  for (let i = 0; i < at.count; i++) { const [x, y, z] = [at.getX(i), at.getY(i), at.getZ(i)], r = size * (0.62 + 0.55 * noise2(x * 1.7 + seed, z * 1.7 + y * 2.1) + 0.2 * noise2(x * 5 + seed, z * 5 + y * 6)); at.setXYZ(i, x * r, y * r * 0.85, z * r) }
  lump.computeVertexNormals()
  return piece(lump, ROCK[seed % 3]!, { ...place, fade: '#9a9366' })
}
/** One of six kinds of coral, about `size` metres high. */
function coral(kind: number, size: number, color: string, at: Vec3, turn: number): BufferGeometry[] {
  if (kind === 0) return move(Array.from({ length: 11 }, (_, i) => { const lean = 0.25 + some(i + turn) * 0.7, a = i * 2.4; return [rod(0.02, 0.045, 0.6, color, { at: [Math.cos(a) * lean * 0.28, 0.28, Math.sin(a) * lean * 0.28], turn: [Math.sin(a) * lean, 0, -Math.cos(a) * lean], fade: '#fff1cf' }, 5), rod(0.012, 0.025, 0.3, color, { at: [Math.cos(a + 0.4) * lean * 0.62, 0.62, Math.sin(a + 0.4) * lean * 0.62], turn: [Math.sin(a + 1) * 0.6, 0, -Math.cos(a + 1) * 0.6], fade: '#fff6e0' }, 5)] }).flat(), { at, turn: [0, turn, 0], scale: size * 1.2 })
  if (kind === 1) return move([rod(0.12, 0.2, 0.4, '#8a7a5c', { at: [0, 0.2, 0] }, 8), turned([[0.05, 0.36], [0.5, 0.44], [0.78, 0.5], [0.8, 0.54], [0.5, 0.5], [0.05, 0.46]], color, { scale: [1, 1, 0.8] }, 18), turned([[0.05, 0.62], [0.36, 0.68], [0.52, 0.72], [0.52, 0.76], [0.3, 0.73]], color, { at: [0.18, 0, 0.1] }, 16)], { at, turn: [0.08, turn, 0.06], scale: size })
  if (kind === 2) return [rock(size * 0.62, Math.round(turn * 10), { at, scale: [1, 0.8, 1] })].map((lump) => { const paint = lump.getAttribute('color'), tone = piece(new IcosahedronGeometry(0.1, 0), color).getAttribute('color'); for (let i = 0; i < paint.count; i++) paint.setXYZ(i, tone.getX(0), tone.getY(0), tone.getZ(0)); return lump })
  if (kind === 3) return move(Array.from({ length: 6 }, (_, i) => turned([[0.05, 0], [0.07, 0.3 + some(i) * 0.4], [0.1, 0.42 + some(i) * 0.5], [0.075, 0.42 + some(i) * 0.5], [0.05, 0.2]], color, { at: [Math.cos(i * 1.9) * 0.16, 0, Math.sin(i * 1.9) * 0.16], turn: [Math.sin(i) * 0.2, 0, Math.cos(i) * 0.2], fade: '#ffe9c0' }, 9)), { at, scale: size * 1.1 })
  if (kind === 4) return move([slab([[-0.05, 0], [0.05, 0], [0.4, 0.4], [0.52, 0.8], [0.3, 1.05], [0, 1.12], [-0.34, 1], [-0.5, 0.72], [-0.36, 0.36]], 0.025, color, { fade: '#ffd9e6' })], { at, turn: [0, turn, 0], scale: size })
  // Weed that sways
  return move(Array.from({ length: 7 }, (_, i) => { const high = 0.9 + some(i + turn) * 0.8; return slab(Array.from({ length: 9 }, (_, k): [number, number] => k < 5 ? [Math.sin(k * 1.3 + i) * 0.05 - 0.03, (k / 4) * high] : [Math.sin((8 - k) * 1.3 + i) * 0.05 + 0.04, ((8 - k) / 4) * high]), 0.008, i % 2 ? '#4f8a3f' : '#6fa04a', { at: [Math.cos(i * 2.2) * 0.13, 0, Math.sin(i * 2.2) * 0.13], turn: [0, i, 0], surface: 'leaves' }) }), { at, scale: size })
}
/** Rocks with corals on and around them. */
const garden = (x: number, y: number, z: number, size: number, seed: number) => [
  rock(size, seed, { at: [x, y, z] }), rock(size * 0.6, seed + 5, { at: [x + Math.cos(seed * 2.1) * size * 0.9, y - size * 0.1, z + Math.sin(seed * 2.1) * size * 0.9] }),
  ...Array.from({ length: 6 }, (_, i) => { const a = seed + i * 1.05, r = size * (i < 2 ? 0.25 : 0.85); return coral((seed + i) % 6, size * (0.42 + some(seed + i) * 0.3), CORAL[(seed * 3 + i) % CORAL.length]!, [x + Math.cos(a) * r, y + (i < 2 ? size * 0.62 : size * 0.12), z + Math.sin(a) * r], a) }).flat(),
]

/** Everything in the water: sand, reef, and the painted walls of the tanks that look like the open sea. */
export function aquariumWater(): BufferGeometry[] {
  const half = W / 2 - 0.4, from = G.deep + 0.3, to = D - 0.4, long = to - from, sand = new PlaneGeometry(half * 2, long, 84, 44).rotateX(-Math.PI / 2).translate(0, 0, from + long / 2), at = sand.getAttribute('position')
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), z = at.getZ(i), away = fromTunnel(x, z); at.setY(i, away < T.half + 0.8 ? -0.3 : 0.42 + 0.35 * noise2(x * 0.5, z * 0.5) + 0.05 * Math.sin(x * 5 + z * 2)) }
  sand.computeVertexNormals()
  const parts = [
    piece(sand, '#d8c9a0'), box(half * 2, H, 0.1, '#ffffff', { at: [0, H / 2, to], surface: 'glass' }), ...[-1, 1].map((side) => box(0.1, H, long, '#ffffff', { at: [side * half, H / 2, from + long / 2], surface: 'glass' })), piece(new PlaneGeometry(half * 2, long).rotateX(Math.PI / 2), '#ffffff', { at: [0, H - 0.9, from + long / 2], surface: 'lamp' }),
    // The round tank
    piece(turned([[B.radius - 0.05, B.high], [B.radius - 0.05, B.low]], '#ffffff', {}, 40), '#ffffff', { at: [0, 0, B.z], surface: 'glass' }), rod(B.radius - 0.06, B.radius - 0.06, 0.1, '#e2d6b4', { at: [0, B.low, B.z] }, 40), rock(0.75, 4, { at: [-0.2, B.low + 0.25, B.z], scale: [1.3, 0.8, 1] }), rock(0.45, 8, { at: [0.75, B.low + 0.2, B.z - 0.5] }), ...coral(1, 0.6, CORAL[4]!, [-0.4, B.low + 0.75, B.z], 1), ...coral(0, 0.5, CORAL[0]!, [0.8, B.low + 0.45, B.z - 0.5], 2),
  ]
  // Behind each oval a shallow tank of its own
  for (const side of [-1, 1]) for (const [k, { z, y, a, b }] of OVALS.entries()) {
    const x = side * (W / 2 - 0.35), low = y - b - 0.2, seed = k * 3 + (side > 0 ? 7 : 1)
    parts.push(box(0.1, b * 2 + 0.6, a * 2 + 0.6, '#ffffff', { at: [x, y, z], surface: 'glass' }), box(1, 0.1, a * 2 + 0.6, '#d8c9a0', { at: [x - side * 0.5, low + 0.05, z] }), ...garden(x - side * 0.35, low + 0.1, z - a * 0.45, 0.42, seed), ...garden(x - side * 0.4, low + 0.05, z + a * 0.5, 0.36, seed + 2))
  }
  // The reef in the big tank keeps clear of the tunnel
  const spots: [number, number, number][] = [[-3.6, 15.2, 0.95], [1.2, 17.6, 1.15], [4.8, 14.4, 0.8], [-0.6, 13.3, 0.6], [-6.4, 13.4, 0.6], [7, 13.2, 0.55], [-18.6, 14.6, 1], [18.6, 15, 1.1], [-19, 20.6, 1.1], [19.2, 21, 1], [-18, 29.4, 1.7], [18.2, 29.6, 1.6], [-12.6, 30.6, 1.3], [12.4, 30.8, 1.35], [-6, 30.9, 1.1], [5.4, 31, 1.2], [0, 31.2, 0.9], [-3.4, 19.4, 0.6], [4.6, 18.8, 0.7]]
  for (const [i, [x, z, size]] of spots.entries()) parts.push(...garden(x, 0.6, z, size, i * 2 + 1))
  for (let i = 0; i < 70; i++) {
    const x = (some(i * 3) - 0.5) * 40, z = from + 1 + some(i * 5 + 1) * (long - 2)
    if (fromTunnel(x, z) > T.half + 1) parts.push(...coral(i % 6, 0.35 + some(i) * 0.45, CORAL[i % CORAL.length]!, [x, 0.5, z], i))
  }
  return parts
}

/** The building from outside: the same ochre walls as the old hall, with round windows, and a flat roof behind a parapet. */
export function aquariumShell(): BufferGeometry[] {
  const CREAM = '#eecf83', WHITE = '#fbf3dd', port = (): BufferGeometry[] => [ring(1.1, 0.16, WHITE, {}, 32), rod(1.05, 1.05, 0.1, '#3d86a8', { turn: [Math.PI / 2, 0, 0], surface: 'pane' }, 32), box(2.1, 0.07, 0.12, WHITE, {}), box(0.07, 2.1, 0.12, WHITE, {})]
  return [
    box(W, H, 0.5, CREAM, { at: [0, H / 2, D], surface: 'plaster' }), ...[-1, 1].map((side) => box(0.5, H, D, CREAM, { at: [(side * W) / 2, H / 2, D / 2], surface: 'plaster' })), box(W + 0.4, 0.3, D, '#a9a493', { at: [0, H + 0.1, D / 2], surface: 'concrete' }), box(W + 0.9, 0.45, D + 0.3, WHITE, { at: [0, H - 0.1, D / 2 + 0.25] }), box(W + 0.7, 0.9, 0.3, CREAM, { at: [0, H + 0.6, D + 0.1], surface: 'plaster' }),
    ...[-1, 1].flatMap((side) => [box(0.3, 0.9, D, CREAM, { at: [(side * W) / 2, H + 0.6, D / 2], surface: 'plaster' }), ...[4, 11, 18, 25, 31].flatMap((z) => move(port(), { at: [side * (W / 2 + 0.28), 4.6, z], turn: [0, Math.PI / 2, 0] })), ...[7.5, 14.5, 21.5, 28].map((z) => box(0.3, H - 0.2, 0.8, WHITE, { at: [side * (W / 2 + 0.2), H / 2 - 0.1, z], surface: 'plaster' }))]),
    ...[-10, 6, 13].map((x) => box(2.6, 1.3, 1.8, '#c4c9c9', { at: [x, H + 0.9, 22] })), ball(0.01, WHITE, {}, 4),
  ]
}
