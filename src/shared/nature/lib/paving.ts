import { Euler, Quaternion, Vector3, type BufferGeometry } from 'three'
import type { Block, Ground, Vec3 } from '@/shared/lib/world'
import type { Part } from './parts'

/** For the physics. */
export const groundOf = (geometry: BufferGeometry): Ground => {
  const index = geometry.getIndex(), positions = new Float32Array(geometry.getAttribute('position').array)
  return { positions, indices: index ? new Uint32Array(index.array) : Uint32Array.from({ length: positions.length / 3 }, (_, i) => i) }
}

/** Metres that paving may lie above the bare ground, and the smallest slab that counts, in square metres and across: a tread is no slab. A wide one may bridge a dip in the ground. */
const PAVED = { low: 0.01, high: 0.5, area: 0.7, across: 0.6, wide: 3, bridged: 0.75 }
/** Where the ground falls away like this below a slab or close to it, that is the edge of a quay or a lookout, and carries people by itself. Unless one could pass below, a wall goes down from close below its rim; right at the rim it would stop whoever comes up a stair or a ramp. */
const DECK = { above: 0.5, passable: 3.6, near: 2.4, step: 2, sill: 0.35, foot: 5 }
/** Where a path comes up to a landing or a square a little too low for a step, an unseen slope helps over the rim. */
const APRON = { across: 1.4, level: 0.03, low: 0.25, high: 1.2, out: 0.3, long: 1.4 }
/** A slab goes on from another one when it is as close as this, and no higher than a step. */
const JOINED = { cell: 1, step: 0.3, rounds: 6 }

const ROUGH = 0.6
/** Metres above and below a slab in which something solid counts as carrying it. */
const BORNE = { over: 0.3, under: 1.2 }
/** Metres between the treads of a stair, up and along: the ground or a ramp below carries people there, and the eye sees them on the treads. */
const TREAD = { low: 0.12, high: 0.4, wide: 1.3, along: 1.1 }

type Slab = [Vec3, Vec3, Vec3]
export interface Floors {
  /** Streets, squares and floors that lie a little above the ground, so that feet stand on them and not in them. */
  paving: Ground
  /** Those that reach out over a slope, with walls below their rims. */
  decks: Ground
}

const ground = (points: number[]): Ground => ({ positions: new Float32Array(points), indices: Uint32Array.from({ length: points.length / 3 }, (_, i) => i) })
/** Points along the rim of a slab. */
const rimOf = (slab: Slab, each: (x: number, y: number, z: number, side: number) => void) => {
  for (const [side, [ax, ay, az]] of slab.entries()) {
    const [bx, by, bz] = slab[(side + 1) % 3]!, count = Math.max(Math.ceil(Math.hypot(bx - ax, bz - az) / DECK.step), 1)
    for (let k = 0; k < count; k++) each(ax + ((bx - ax) * k) / count, ay + ((by - ay) * k) / count, az + ((bz - az) * k) / count, side)
  }
}
const cellOf = (x: number, z: number) => Math.round(x / JOINED.cell) * 100_003 + Math.round(z / JOINED.cell)
/** Notes the height of a slab in every cell it covers. */
function cover(cells: Map<number, number[]>, [a, b, c]: Slab) {
  const long = Math.ceil((Math.hypot(b[0] - a[0], b[2] - a[2]) / JOINED.cell) * 1.4) + 1, wide = Math.ceil((Math.hypot(c[0] - a[0], c[2] - a[2]) / JOINED.cell) * 1.4) + 1
  for (let i = 0; i <= long; i++) for (let k = 0, last = Math.ceil(wide * (1 - i / long)); k <= last; k++) {
    const u = i / long, v = last ? (k / last) * (1 - u) : 0, y = a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, key = cellOf(a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v), known = cells.get(key)
    if (!known) cells.set(key, [y])
    else if (!known.some((one) => Math.abs(one - y) < 0.1)) known.push(y)
  }
}

/** Whether a solid block, mostly the ramp under a flight of steps, already carries whoever walks at a point. */
function bearers(blocks: readonly Block[]) {
  const solid = blocks.filter((block) => block.solid !== false).map(({ shape, position: [x, y, z], size: [w, h, d], rotation }) => ({ x, y: y + h / 2, z, half: [w / 2, h / 2, (shape === 'cylinder' ? w : d) / 2] as const, far: Math.hypot(w, h, d) / 2, back: new Quaternion().setFromEuler(new Euler(...(rotation ?? [0, 0, 0]))).invert() }))
  const from = new Vector3(), down = new Vector3()
  return (x: number, y: number, z: number) => solid.some((block) => {
    if (Math.hypot(x - block.x, z - block.z) > block.far) return false
    from.set(x - block.x, y + BORNE.over - block.y, z - block.z).applyQuaternion(block.back)
    down.set(0, -1, 0).applyQuaternion(block.back)
    let enter = 0, leave = BORNE.over + BORNE.under
    for (const [i, axis] of (['x', 'y', 'z'] as const).entries()) {
      const half = block.half[i]!, way = down[axis], at = from[axis]
      if (Math.abs(way) < 1e-6) { if (Math.abs(at) > half) return false; continue }
      enter = Math.max(enter, Math.min((-half - at) / way, (half - at) / way))
      leave = Math.min(leave, Math.max((-half - at) / way, (half - at) / way))
    }
    return enter <= leave
  })
}

export function floorsOf(parts: readonly Part[], height: (x: number, z: number) => number, blocks: readonly Block[] = []): Floors {
  const lies = ([x, y, z]: Vec3, high: number) => { const above = y - height(x, z); return above > PAVED.low && above < high }
  // Heights are slow to work out. Whether the ground falls away near a slab is asked often, and may be roughly right.
  const rough = new Map<number, number>(), deep = (x: number, y: number, z: number) => {
    const i = Math.round(x / ROUGH), k = Math.round(z / ROUGH), key = i * 100_003 + k
    let low = rough.get(key)
    if (low === undefined) rough.set(key, (low = Math.max(height(i * ROUGH, k * ROUGH), -0.6)))
    return y - low
  }
  /** Bare ground right beside a wide slab leads on to it. */
  const beside = (x: number, y: number, z: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => { const above = y - height(x + dx!, z + dz!); return above > -0.15 && above < JOINED.step })
  const laid: Slab[] = []
  let loose: { slab: Slab; wide: boolean }[] = []
  for (const { build } of parts) {
    const geometry = build(), at = geometry.getAttribute('position').array, index = geometry.getIndex()?.array, count = index?.length ?? at.length / 3
    for (let i = 0; i < count; i += 3) {
      const a = (index ? index[i]! : i) * 3, b = (index ? index[i + 1]! : i + 1) * 3, c = (index ? index[i + 2]! : i + 2) * 3
      const ax = at[a]!, ay = at[a + 1]!, az = at[a + 2]!, bx = at[b]! - ax, bz = at[b + 2]! - az, cx = at[c]! - ax, cz = at[c + 2]! - az, up = bz * cx - bx * cz
      if (up < PAVED.area * 2 || Math.max(Math.abs(at[b + 1]! - ay), Math.abs(at[c + 1]! - ay)) > Math.sqrt(up) * 0.4) continue
      if (up < PAVED.across * Math.max(Math.hypot(bx, bz), Math.hypot(cx, cz), Math.hypot(bx - cx, bz - cz))) continue
      const slab: Slab = [[ax, ay, az], [at[b]!, at[b + 1]!, at[b + 2]!], [at[c]!, at[c + 1]!, at[c + 2]!]], corners = slab.map((corner) => lies(corner, PAVED.high))
      // The end of a quay or a road above a cliff reaches out over nothing, so a wide slab only has to begin on the ground.
      const there = up > PAVED.wide * 2 ? corners.some(Boolean) || lies([ax + (bx + cx) / 3, ay, az + (bz + cz) / 3], PAVED.bridged) : corners.every(Boolean)
      if (there) laid.push(slab)
      else if (slab.some(([x, y, z]) => { const above = deep(x, y, z); return above > PAVED.low && above < DECK.passable })) loose.push({ slab, wide: up > PAVED.wide * 2 })
    }
  }
  // The coping of a quay hangs over the water entirely, but it goes on from the pavement.
  const cells = new Map<number, number[]>()
  for (const slab of laid) cover(cells, slab)
  for (let round = 0; round < JOINED.rounds && loose.length > 0; round++) {
    const joined: Slab[] = [], left: typeof loose = []
    for (const one of loose) {
      const { slab, wide } = one
      let touches = false
      rimOf(slab, (x, y, z) => { touches ||= (cells.get(cellOf(x, z))?.some((other) => Math.abs(other - y) < JOINED.step) ?? false) || (wide && round === 0 && beside(x, y, z)) })
      if (touches) joined.push(slab)
      else left.push(one)
    }
    if (joined.length === 0) break
    for (const slab of joined) { cover(cells, slab); laid.push(slab) }
    loose = left
  }

  /** A line that two slabs have in common is no rim. */
  const shared = new Map<string, Slab[]>(), edgeOf = (a: Vec3, b: Vec3) => [a, b].map((at) => at.map((value) => value.toFixed(2)).join()).sort().join(' ')
  for (const slab of laid) for (const [k, from] of slab.entries()) { const edge = edgeOf(from, slab[(k + 1) % 3]!), known = shared.get(edge); if (known) known.push(slab); else shared.set(edge, [slab]) }
  const isRim = (a: Vec3, b: Vec3) => shared.get(edgeOf(a, b))!.length === 1
  const acrossOf = ([a, b, c]: Slab) => {
    const long = Math.max(Math.hypot(b[0] - a[0], b[2] - a[2]), Math.hypot(c[0] - b[0], c[2] - b[2]), Math.hypot(a[0] - c[0], a[2] - c[2])), area = Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]))
    return area / long
  }
  const isTread = (slab: Slab, [x, y, z]: Vec3) => acrossOf(slab) < TREAD.wide && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => cells.get(cellOf(x + dx! * TREAD.along, z + dz! * TREAD.along))?.some((other) => Math.abs(other - y) > TREAD.low && Math.abs(other - y) < TREAD.high))
  const borne = bearers(blocks), middleOf = (slab: Slab) => [0, 1, 2].map((i) => (slab[0][i]! + slab[1][i]! + slab[2][i]!) / 3) as Vec3
  const isLevel = (slab: Slab) => Math.max(...slab.map(([, y]) => Math.abs(y - slab[0][1]))) < APRON.level
  const falls = (slab: Slab) => {
    const sides = [0, 0, 0]
    rimOf(slab, (x, y, z, side) => { for (const [dx, dz] of [[0, 0], [DECK.near, 0], [-DECK.near, 0], [0, DECK.near], [0, -DECK.near]] as const) sides[side] = Math.max(sides[side]!, deep(x + dx, y, z + dz)) })
    return sides
  }
  const isCarried = (slab: Slab) => {
    const middle = middleOf(slab), points = [middle, ...slab].map(([x, y, z]): Vec3 => [x + (middle[0] - x) * 0.15, y, z + (middle[2] - z) * 0.15])
    return borne(...points[0]!) ? points.every((point) => lies(point, BORNE.under) || borne(...point)) : isTread(slab, middle) && points.every((point) => lies(point, PAVED.high) || borne(...point))
  }
  // Whatever lies level with a deck and touches it belongs to it, or somebody would stand half on it.
  const hard = new Map<Slab, number[]>(), next: Slab[] = []
  const harden = (slab: Slab, sides: number[]) => { if (hard.has(slab) || isCarried(slab)) return; hard.set(slab, sides); next.push(slab) }
  for (const slab of laid) { const sides = falls(slab); if (Math.max(...sides) >= DECK.above) harden(slab, sides) }
  for (let slab = next.pop(); slab; slab = next.pop()) {
    if (!isLevel(slab)) continue
    for (const [k, from] of slab.entries()) for (const other of shared.get(edgeOf(from, slab[(k + 1) % 3]!))!) if (isLevel(other)) harden(other, falls(other))
  }

  const decks: number[] = []
  for (const [slab, sides] of hard) {
    const middle = middleOf(slab), landing = acrossOf(slab) > APRON.across && isLevel(slab)
    decks.push(...slab.flat())
    if (landing) for (const [k, from] of slab.entries()) {
      const to = slab[(k + 1) % 3]!, dx = to[0] - from[0], dz = to[2] - from[2], long = Math.hypot(dx, dz)
      if (!isRim(from, to) || long < 0.6) continue
      // Outwards is away from the third corner.
      const count = Math.max(Math.round(long / DECK.step), 1), away = (dz * (middle[0] - from[0]) - dx * (middle[2] - from[2]) > 0 ? -1 : 1) / long, nx = dz * away, nz = -dx * away
      for (let i = 0; i < count; i++) {
        const [a, b] = [i / count, (i + 1) / count].map((share): Vec3 => [from[0] + dx * share, from[1] + (to[1] - from[1]) * share, from[2] + dz * share]) as [Vec3, Vec3]
        const drop = a[1] - height((a[0] + b[0]) / 2 + nx * APRON.out, (a[2] + b[2]) / 2 + nz * APRON.out)
        if (drop < APRON.low || drop > APRON.high) continue
        const far = ([x, y, z]: Vec3): Vec3 => [x + nx * drop * APRON.long, y - drop - 0.05, z + nz * drop * APRON.long]
        decks.push(...a, ...far(a), ...b, ...b, ...far(a), ...far(b))
      }
    }
    if (Math.max(...sides) >= DECK.passable) continue
    const below = ([x, y, z]: Vec3, by: number): Vec3 => [x, y - by, z]
    for (const [k, from] of slab.entries()) {
      const to = slab[(k + 1) % 3]!
      if (sides[k]! < DECK.above || !isRim(from, to)) continue
      const high = [below(from, DECK.sill), below(to, DECK.sill)] as const, low = [below(from, DECK.foot), below(to, DECK.foot)] as const
      decks.push(...high[0], ...low[0], ...high[1], ...high[1], ...low[0], ...low[1])
    }
  }
  return { paving: ground(laid.flat(2)), decks: ground(decks) }
}
