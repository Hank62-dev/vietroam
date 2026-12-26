import { BufferAttribute, BufferGeometry } from 'three'
import { clamp, lerp, smoothstep } from '@/shared/lib/math'
import { loft } from '@/shared/lib/mesh-kit'
import { fbm2, noise2 } from '@/shared/lib/noise'
import type { Ground, Vec3 } from '@/shared/lib/world'
import { chance, range } from '@/shared/nature/models/build'
import { createLand, wayAt } from '../kit/land'

// The stream runs along x. Terraces climb the valley in the north (-z), under the range with Fansipan. The village lies on the south bank, and the little town on a shelf above it.

const inside = (x: number) => clamp(x, -168, 168), HALF = 5.2
export const streamZ = (x: number) => 8 * Math.sin(inside(x) / 48) + 4 * Math.sin(inside(x) / 21 + 2)
type Side = 1 | -1
/** Metres up the valley from the water. */
const upFrom = (x: number, z: number) => { const side: Side = z < streamZ(x) ? -1 : 1; return { side, d: side * (z - streamZ(x)) - HALF } }

// ——— Terraces ———
const RISE = 1.12, WIDE = 4, FOOT = 8, BASE = 3
export interface Field { side: Side; from: number; to: number; count: number }
export const FIELDS: Field[] = [{ side: -1, from: -160, to: 160, count: 26 }, { side: 1, from: -160, to: -52, count: 19 }, { side: 1, from: 66, to: 160, count: 18 }]
/** Which terrace, as a number that grows without a break up the hill. */
const terraceAt = (side: Side, x: number, d: number) => (d - FOOT) / WIDE + 3.4 * (noise2(x * 0.021 + side * 7 + 40, d * 0.009) - 0.5) + 1.1 * (noise2(x * 0.07 + side * 3, d * 0.02 + 9) - 0.5)
const slopeAt = (side: Side, x: number, d: number) => BASE + RISE * (terraceAt(side, x, d) - 0.5)
const fieldAt = (x: number, z: number) => { const { side, d } = upFrom(x, z), v = terraceAt(side, x, d); return { v, field: FIELDS.find((field) => field.side === side && x > field.from && x < field.to && v >= 0 && v < field.count) } }
/** How far up terrace `v` begins. */
function edgeOf(side: Side, x: number, v: number) { let low = -20, high = 150; for (let i = 0; i < 22; i++) { const mid = (low + high) / 2; if (terraceAt(side, x, mid) < v) low = mid; else high = mid } return low }

export type Crop = 'ripe' | 'green' | 'water'
/** Each field of a family is at another stage. */
export const cropAt = (x: number, v: number, side: Side): Crop => { const k = Math.floor(v), part_ = Math.floor((x + 400 + 17 * chance(k * 3 + side)) / 34), lot = chance(part_ * 13 + Math.floor(k / 3) * 7 + side * 5); return k < 5 && lot < 0.6 ? 'water' : lot < 0.62 ? 'ripe' : lot < 0.86 ? 'green' : 'water' }
const LOOK = { ripe: ['#c9a63a', '#d3b145', '#bd9c36'], green: ['#7fa03c', '#8fae45', '#6f9438'], water: ['#6e7f7a', '#75867e', '#66776f'] } as const, BANK = '#6f7f3e', CUT = ['#6a7a3a', '#76793f', '#5f7336']

/** Treads and risers between two values of x: one drawing for each stretch, so that those out of sight cost nothing. */
export function terraces({ side, count }: Field, x0: number, x1: number): BufferGeometry[] {
  const xs = range(Math.round((x1 - x0) / 2) + 1, (i) => Math.min(x0 + i * 2, x1)), lines = range(count + 1, (k) => xs.map((x): Vec3 => { const d = edgeOf(side, x, k); return [x, BASE + k * RISE, streamZ(x) + side * (d + HALF)] })), pieces: BufferGeometry[] = []
  const strip = (a: Vec3[], b: Vec3[], color: string, surface: 'rice' | 'paddy' | 'paving' | 'plain') => { if (a.length > 1) pieces.push(loft(side > 0 ? a.map((at, i) => [at, b[i]!]) : a.map((at, i) => [b[i]!, at]), color, { surface })) }
  const move = (line: Vec3[], up: number, out: number) => line.map(([x, y, z]): Vec3 => [x, y + up, z + side * out])
  for (let k = 0; k < count; k++) {
    const edge = lines[k]!, next = lines[k + 1]!
    // The earth below, the grassy bank that holds the water, and the field behind it, cut where one family's ends
    strip(move(edge, -RISE - 0.1, -0.28), move(edge, 0.14, 0), CUT[k % 3]!, 'rice'); strip(move(edge, 0.14, 0), move(edge, 0.12, 0.45), BANK, 'plain')
    for (let from = 0; from < xs.length - 1;) {
      const crop = cropAt(xs[from]! + 1, k, side); let to = from + 1
      while (to < xs.length - 1 && cropAt(xs[to]! + 1, k, side) === crop) to++
      const tall = crop === 'ripe' ? 0.42 : crop === 'green' ? 0.16 : 0, near = move(edge.slice(from, to + 1), tall, 0.55), far = move(next.slice(from, to + 1), tall - RISE, 0.05), color = LOOK[crop][Math.floor(chance(from + k * 7) * 3)]!
      strip(near, far, color, crop === 'water' ? 'paddy' : 'rice')
      if (tall) strip(move(edge.slice(from, to + 1), 0, 0.42), near, color, 'rice')
      from = to
    }
  }
  return pieces
}
/** The same steps to stand on, without crops. */
export function terraceGround(): Ground[] {
  return FIELDS.map(({ side, from, to, count }) => {
    const xs = range(Math.round((to - from) / 3) + 1, (i) => Math.min(from + i * 3, to)), positions: number[] = [], indices: number[] = []
    for (let k = 0; k <= count; k++) for (const x of xs) { const z = streamZ(x) + side * (edgeOf(side, x, k) + HALF), y = BASE + k * RISE; positions.push(x, y - RISE, z - side * 0.1, x, k < count ? y : y - RISE, z + side * 0.05) }
    const wide = xs.length * 2, quad = (a: number, b: number, c: number, e: number) => (side < 0 ? indices.push(a, b, c, b, e, c) : indices.push(a, c, b, b, c, e))
    for (let k = 0; k <= count; k++) for (let i = 0; i + 1 < xs.length; i++) { const a = k * wide + i * 2; quad(a, a + 2, a + 1, a + 3); if (k < count) quad(a + 1, a + 3, a + wide, a + wide + 2) }
    const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    return { positions: new Float32Array(positions), indices: new Uint32Array(indices) }
  })
}

// ——— Level places and paths ———
interface Level { x: number; z: number; hx: number; hz: number; y: number; soft: number }
const south = (x: number, z: number) => slopeAt(1, x, z - streamZ(x) - HALF), north = (x: number, z: number) => slopeAt(-1, x, streamZ(x) - z - HALF)
const pad = (x: number, z: number, hx: number, hz: number, soft = 3.5): Level => ({ x, z, hx, hz, y: south(x, z), soft })
export const TOWN: Level = { x: 10, z: 140, hx: 62, hz: 34, y: 30, soft: 12 }
/** The overlook at the upper end of the village, and the places of four houses. */
export const VIEW = pad(-2, 88, 9, 5.5), HOMES = [pad(-30, 34, 7, 6), pad(34, 38, 7, 6), pad(-34, 62, 7, 6), pad(40, 66, 7, 6)], SUMMIT: Level = { x: 0, z: -124, hx: 8, hz: 5, y: north(0, -120) + 1, soft: 6 }
const LEVELS = [TOWN, VIEW, ...HOMES, SUMMIT]
const beside = ({ x, z, hx, hz }: Level, px: number, pz: number) => Math.max(Math.abs(px - x) - hx, Math.abs(pz - z) - hz)
export const inLevel = (level: Level, x: number, z: number, margin = 0) => beside(level, x, z) < margin
export const BRIDGE_X = 4, BRIDGE_Y = 3.1, BRIDGE: [number, number] = [streamZ(4) + 11.5, streamZ(4) - 11.5]
export const DOWN: Vec3[] = [[10, 30, 107], [12, lerp(VIEW.y, 30, 0.5), 99], [4, VIEW.y, 92], [6, VIEW.y, 84], [15, south(15, 72), 72], [2, south(2, 58), 58], [10, south(10, 44), 44], [3, south(3, 30), 30], [BRIDGE_X, BRIDGE_Y, BRIDGE[0] + 1.6], [BRIDGE_X, BRIDGE_Y, BRIDGE[0]]]
const lift = (x: number, z: number): Vec3 => [x, north(x, z) + RISE / 2 + 0.12, z]
const CLIMB: [number, number][] = [[BRIDGE_X, BRIDGE[1] - 1.4], [9, -24], [1, -42], [9, -60], [0, -78], [7, -96], [1, -110]]
/** Zigzag up the hill, close enough to every terrace to step onto it. */
export const UP: Vec3[] = [[BRIDGE_X, BRIDGE_Y, BRIDGE[1]], [BRIDGE_X, BRIDGE_Y, BRIDGE[1] - 1.4], ...CLIMB.slice(1).flatMap(([x, z], i) => { const [a, b] = CLIMB[i]!, count = Math.round(Math.hypot(x - a, z - b) / 3); return Array.from({ length: count }, (_, k) => lift(lerp(a, x, (k + 1) / count), lerp(b, z, (k + 1) / count))) }), [0, SUMMIT.y, -119.6]]
export const LANES: Vec3[][] = [[[4, south(4, 60), 60], [-14, south(-14, 62), 62], [-27, HOMES[2]!.y, 62]], [[9, south(9, 45), 45], [-10, south(-10, 38), 38], [-23, HOMES[0]!.y, 34]], [[10, south(10, 44), 44], [27, HOMES[1]!.y, 38]], [[13, south(13, 70), 70], [33, HOMES[3]!.y, 66]]]
const downAt = wayAt(DOWN), upAt = wayAt(UP), lanes = LANES.map(wayAt)
export const onWay = (x: number, z: number) => Math.min(downAt(x, z).away, upAt(x, z).away, ...lanes.map((lane) => lane(x, z).away))

/** The hill without terraces. */
function hill(x: number, z: number) {
  const { side, d } = upFrom(x, z), field = FIELDS.find((one) => one.side === side), limit = side < 0 ? field!.count + 0.5 : 24, v = terraceAt(side, x, d), rolling = fbm2(x * 0.016 + 3, z * 0.016)
  let y = d < FOOT ? lerp(1.1, slopeAt(side, x, FOOT), smoothstep(0, FOOT, d)) : BASE + RISE * (Math.min(v, limit) - 0.5)
  const past = Math.max(v - limit, 0) * WIDE
  if (side < 0) {
    const far = smoothstep(240, 1000, d), peak = Math.exp(-(((x + 170) / 150) ** 2)), ridge = 1 - Math.abs(noise2(x * 0.0042 + 5, z * 0.0036) * 2 - 1)
    y += past * 0.42 * (0.5 + rolling) * Math.exp(-past / 500) + far * (150 + 170 * peak + 130 * ridge + 70 * fbm2(x * 0.0085, z * 0.0085))
  } else y += past * 0.24 * rolling * smoothstep(70, 160, past) + smoothstep(200, 800, past) * 120 * fbm2(x * 0.005 + 1, z * 0.005)
  return y
}
const dry = (x: number, z: number) => {
  let y = hill(x, z)
  if (Math.abs(x) > 185 || Math.abs(z) > 195) return y
  for (const level of LEVELS) y = lerp(level.y - 0.05, y, smoothstep(0, level.soft, beside(level, x, z)))
  for (const at of [downAt, upAt, ...lanes]) { const way = at(x, z); y = lerp(way.y - 0.22, y, smoothstep(1.7, 4.5, way.away)) }
  return y
}
/** Below terraces the ground is out of the way. */
const buried = (x: number, z: number) => { const { v, field } = fieldAt(x, z); return field ? 2.2 * smoothstep(0, 0.5, Math.min(v, field.count - v)) * smoothstep(0, 2, Math.min(x - field.from, field.to - x)) : 0 }

const GRASS = '#6f8f45', FOREST = '#3f6a3c', EARTH = '#8d7a58', GRAVEL = '#8f897a', ROCK = '#6c786c'
const raw = createLand({
  middle: [0, 0], half: 170, cell: 2, far: 1500, bed: 1.3, bank: 2.4, offShore: (x, z) => HALF + (noise2(x * 0.2, 5) - 0.5) * 1.4 - Math.abs(z - streamZ(x)), dry: (x, z) => dry(x, z) - buried(x, z), calm: 0.16, surf: 0, murk: 0.4, swallows: [0.6, 0.35, 0.4],
  shallows: [0.05, 0.075, 0.06], deep: [0.03, 0.055, 0.045], haze: [0.0008, 0.00086, 0.00095], underWater: [0.05, 0.09, 0.07],
  paint(x, y, z, off) {
    if (off > -1.8) return GRAVEL
    if (onWay(x, z) < 1.5 || inLevel(TOWN, x, z, -1) || inLevel(VIEW, x, z)) return EARTH
    return y > 190 ? (noise2(x * 0.03, z * 0.03) > 0.6 ? ROCK : FOREST) : y > 44 || (Math.abs(z) > 176 && y > 32) ? FOREST : GRASS
  },
  wild: (_, z) => (z < -112 || z > 176 ? 0.95 : 0.35),
})
/** On a terrace one stands on its tread. */
const height = (x: number, z: number) => { const { v, field } = fieldAt(x, z); return field && raw.offShore(x, z) < 0 ? BASE + Math.floor(v) * RISE : raw.height(x, z) }
export const land = { ...raw, height }
/** Null where there are no terraces. */
export const riceAt = (x: number, z: number): Crop | null => { const { v, field } = fieldAt(x, z), part_ = v % 1; return field && part_ > 0.13 && part_ < 0.97 ? cropAt(x, v, field.side) : null }
export const onTerrace = (x: number, z: number) => fieldAt(x, z).field !== undefined
