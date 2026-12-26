import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Vector3 } from 'three'
import { clamp, smoothstep } from '@/shared/lib/math'
import { ball, loft, merge, move, rod, slab } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { chance, range } from '@/shared/nature/models/build'
import { TURTLE } from './land'

// The golden turtle of the legend, which rose from this lake to ask for the sword. It looks towards +x and has the size of the
// last great turtle that really lived here, 2.08 m; GoldenTurtle.tsx makes it grander.

const SHELL = { long: 0.86, wide: 0.6, high: 0.46 }
/** Middle of each plate of the shell, from -1 to 1 along and across: a row on the spine, a row on each side, small ones on the rim. */
const PLATES: [number, number][] = [
  ...range(5, (i): [number, number] => [0.76 - i * 0.38, 0]), ...[-1, 1].flatMap((side) => range(4, (i): [number, number] => [0.55 - i * 0.37, side * 0.5])),
  ...range(24, (i): [number, number] => { const a = ((i + 0.5) / 24) * Math.PI * 2; return [Math.cos(a) * 0.97, Math.sin(a) * 0.97] }),
]
const GOLD = new Color('#d9a63a'), PALE = new Color('#f3d67c'), SEAM = new Color('#4c3512'), MOSS = new Color('#5d7436')

/** A dome of plates, each a little raised, with dark seams between them and moss towards the rim. */
function shell(): BufferGeometry {
  const RINGS = 34, SIDES = 84, at: number[] = [], paint: number[] = [], index: number[] = [], mixed = new Color()
  for (let i = 0; i <= RINGS; i++) for (let k = 0; k <= SIDES; k++) {
    const r = i / RINGS, a = (k / SIDES) * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a)
    const away = PLATES.map(([px, pz]) => Math.hypot(x - px, (z - pz) * (Math.abs(pz) > 0.9 ? 1 : 0.86)) + (Math.hypot(px, pz) > 0.9 ? 0.1 : 0)).sort((p, q) => p - q)
    const seam = smoothstep(0.0, 0.05, away[1]! - away[0]!), middle = 1 - smoothstep(0, 0.2, away[0]!)
    const y = SHELL.high * Math.pow(Math.max(1 - r ** 2.3, 0), 0.72) + 0.02 * seam * (1 - r * 0.5) + 0.018 * middle + 0.03 * smoothstep(0.88, 1, r)
    at.push(x * SHELL.long, y, z * SHELL.wide * (1 + 0.05 * x))
    const rings = 0.5 + 0.5 * Math.sin(away[0]! * 120), mossy = smoothstep(0.55, 1, r + 0.35 * (chance(Math.floor(k / 3) * 7 + Math.floor(i / 2) * 31) - 0.5)) * 0.55
    mixed.copy(SEAM).lerp(GOLD, seam * (0.82 + 0.18 * rings)).lerp(PALE, middle * 0.55).lerp(MOSS, mossy)
    paint.push(mixed.r, mixed.g, mixed.b)
    if (i < RINGS && k < SIDES) { const p = i * (SIDES + 1) + k, q = p + SIDES + 1; index.push(p, p + 1, q, p + 1, q + 1, q) }
  }
  const dome = new BufferGeometry().setAttribute('position', new BufferAttribute(new Float32Array(at), 3)).setAttribute('color', new BufferAttribute(new Float32Array(paint), 3)).setIndex(index)
  dome.computeVertexNormals()
  return dome
}

const SKIN = '#a8894a', DARK = '#7a6233', BELLY = '#e0c684'
/** Rings around a line, for the neck and the head. */
const tube = (stations: [x: number, y: number, high: number, wide: number][], color: string) => loft(stations.map(([x, y, high, wide]) => range(15, (k): Vec3 => { const a = (k / 14) * Math.PI * 2; return [x, y + Math.sin(a) * high, -Math.cos(a) * wide] })), color)

/** Neck and head, from where the neck leaves the shell. */
const head = () => merge([
  tube([[-0.16, -0.05, 0.1, 0.12], [0.04, 0, 0.088, 0.1], [0.16, 0.06, 0.08, 0.088], [0.26, 0.11, 0.086, 0.092], [0.36, 0.14, 0.098, 0.112], [0.45, 0.145, 0.092, 0.108], [0.54, 0.13, 0.066, 0.078], [0.61, 0.115, 0.036, 0.044], [0.635, 0.112, 0.004, 0.005]], SKIN),
  // Wrinkles of an old neck.
  ...range(5, (i) => { const x = 0.02 + i * 0.05; return move([tube([[-0.008, 0, 0.09, 0.101], [0, 0, 0.098, 0.108], [0.008, 0, 0.09, 0.101]], DARK)], { at: [x, i * 0.021 - 0.006, 0], scale: 1 - i * 0.03 }) }).flat(),
  ...[-1, 1].flatMap((side) => [
    ball(0.024, '#2a1c08', { at: [0.485, 0.175, side * 0.074] }, 12), ball(0.027, DARK, { at: [0.476, 0.186, side * 0.07], scale: [1.25, 0.8, 0.9] }, 10), ball(0.006, '#fff6d8', { at: [0.5, 0.184, side * 0.092] }, 6),
    ball(0.006, '#2a1c08', { at: [0.618, 0.126, side * 0.017] }, 6), slab([[0.42, 0.103], [0.6, 0.095], [0.6, 0.1], [0.42, 0.109]], 0.004, '#4c3512', { at: [0, 0, side * 0.094], turn: [0, side * 0.34, 0] }),
  ]),
])

/** A webbed foot that reaches out to +z, with the shoulder at the middle. */
const paddle = (long: number) => {
  const outline: [number, number][] = [[0.1, 0], [0.13, long * 0.45], [0.09, long * 0.9], [0.04, long * 0.94], [0.0, long], [-0.05, long * 0.95], [-0.1, long * 0.96], [-0.14, long * 0.85], [-0.1, long * 0.4], [-0.09, 0]]
  return merge([ball(0.12, SKIN, { scale: [1, 0.6, 0.9] }, 10), slab(outline, 0.045, SKIN, { turn: [Math.PI / 2, 0, 0] })])
}

/** The sword of heaven's will, along +x with its middle at the hilt end of the blade. */
const sword = () => merge([
  slab([[0.12, 0.022], [0.92, 0.018], [1.02, 0], [0.92, -0.018], [0.12, -0.022]], 0.008, '#fff1b8'), slab([[0.1, 0.075], [0.13, 0.06], [0.13, -0.06], [0.1, -0.075], [0.08, 0]], 0.03, '#ffce4a'),
  rod(0.016, 0.016, 0.2, '#7a2620', { at: [0, 0, 0], turn: [0, 0, Math.PI / 2] }), ball(0.03, '#ffce4a', { at: [-0.11, 0, 0] }, 10),
])

export const buildTurtle = () => ({ shell: shell(), belly: merge([ball(1, BELLY, { scale: [0.8, 0.09, 0.55] }, 20), rod(0.02, 0.05, 0.3, SKIN, { at: [-0.9, -0.02, 0], turn: [0, 0, 1.5] })]), head: head(), front: paddle(0.42), back: paddle(0.3), sword: sword() })

/** Around the islet of the tower and out towards the western shore, where people sit and look. */
const WAY = new CatmullRomCurve3([[-7, 30], [-20, 31], [-32, 38], [-36.5, 47], [-31, 56], [-18, 56], [-7, 53], [8, 53], [17, 44], [14, 29], [3, 26]].map(([x, z]) => new Vector3(x, 0, z)), true)
export const LAP = 210, SWIMS = 58, SLEEPS = 12

export interface Swim { x: number; z: number; yaw: number; /** 0 at the bottom, 1 with its back out of the water. */ up: number }
const point = new Vector3(), ahead = new Vector3()
/** It comes up, swims for almost a minute, and goes down for a while. */
export function turtleAt(time: number): Swim {
  const share = (time / LAP) % 1, breath = time % (SWIMS + SLEEPS)
  WAY.getPointAt(share, point); WAY.getTangentAt(share, ahead)
  return { x: point.x, z: point.z, yaw: Math.atan2(-ahead.z, ahead.x), up: smoothstep(0, 5, breath) * smoothstep(SWIMS, SWIMS - 5, breath) }
}
/** How far it turns its head for somebody at this place: only for who is near and not behind it. */
export function glance({ x, z, yaw }: Swim, to: { x: number; z: number }) {
  const dx = to.x - x, dz = to.z - z, turn = Math.atan2(-dz, dx) - yaw, around = Math.atan2(Math.sin(turn), Math.cos(turn))
  return Math.hypot(dx, dz) < 26 && Math.abs(around) < 2.2 ? clamp(around, -1, 1) : 0
}
export const nearTower = ({ x, z }: Swim) => Math.hypot(x - TURTLE.x, z - TURTLE.z)
