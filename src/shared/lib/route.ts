import type { Vec3 } from './world'

/** What a way has to know about the world. */
export interface Terrain {
  /** Height of the first floor under a point, at most `reach` metres below it. */
  floor(x: number, y: number, z: number, reach: number): number | null
  /** No wall between two places on the ground. */
  passable(from: Vec3, to: Vec3): boolean
  /** How hard a metre is here: 1 on a street, more on grass and in the water, Infinity where nobody belongs. */
  effort(x: number, y: number, z: number): number
}
/** Something that carries people from one place to another: a boat, a cable car. */
export interface Link { id: string; name: string; from: Vec3; to: Vec3 }
/** A stretch on foot, and what one gets into at its end. */
export interface Leg { points: Vec3[]; then?: Link }

/** Metres between two places that are looked at. The plank up to a long house falls through the wide net, so a finer one follows. */
const CELLS = [1.8, 0.9]
/** Highest step up, steepest slope, and how far one may jump down. */
const STEP = 0.36, SLOPE = 1, DROP = 1.1
/** What waiting for a ride and sitting in it is worth, in metres on foot. */
const RIDE = 40
/** A little greed: the way is hardly ever longer, and it is found far sooner. */
const GREED = 1.12
const MOST = 160_000, POCKET = 400

const away = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2])

interface Node { at: Vec3; cost: number; guess: number; before: Node | null; by?: Link }

/** The smallest guess is always on top. */
function createHeap() {
  const all: Node[] = []
  return {
    push(node: Node) {
      let i = all.push(node) - 1
      while (i > 0) { const up = (i - 1) >> 1; if (all[up]!.guess <= node.guess) break; all[i] = all[up]!; i = up }
      all[i] = node
    },
    pop(): Node | undefined {
      const top = all[0], last = all.pop()
      if (!top || !last || all.length === 0) return top
      let i = 0
      for (;;) {
        let next = i * 2 + 1
        if (next >= all.length) break
        if (next + 1 < all.length && all[next + 1]!.guess < all[next]!.guess) next++
        if (all[next]!.guess >= last.guess) break
        all[i] = all[next]!; i = next
      }
      all[i] = last
      return top
    },
  }
}

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const

/**
 * Looks for a way on foot, with boats and cable cars where they help. A search over a grid that is laid only where it is needed, floor by floor,
 * so that bridges, caves and stairs come out right. It pauses often, so that whoever asks can spread the work over many frames.
 */
export function* findRoute(terrain: Terrain, from: Vec3, to: Vec3, radius: number, links: readonly Link[] = []): Generator<void, Leg[] | null> {
  // Backwards from the goal first, a few steps: a house on stilts is a small world of its own, and only the fine net finds its stair.
  const sealed = (yield* search(CELLS[0]!, terrain, to, from, radius, [], POCKET, -1)) === null
  for (const cell of sealed ? [...CELLS].reverse() : CELLS) { const legs = yield* walk(cell, terrain, from, to, radius, links); if (legs) return legs }
  return null
}

function* walk(cell: number, terrain: Terrain, from: Vec3, to: Vec3, radius: number, links: readonly Link[]) {
  const end = yield* search(cell, terrain, from, to, radius, links, MOST, 1)
  return end ? yield* straighten(terrain, end, to) : null
}

/** Returns the last step of the way, null if there is none, and undefined if that took too long to find out. `way` is -1 for a search from the end to the beginning. */
function* search(cell: number, terrain: Terrain, from: Vec3, to: Vec3, radius: number, links: readonly Link[], most: number, way: 1 | -1): Generator<void, Node | null | undefined> {
  // What is left from the entrance of each link, if everything else were a straight line.
  const left = links.map(({ to: exit }) => RIDE + away(exit, to))
  for (let round = 0; round < links.length; round++) links.forEach(({ to: exit }, i) => links.forEach(({ from: next }, k) => { left[i] = Math.min(left[i]!, RIDE + away(exit, next) + left[k]!) }))
  const guess = (at: Vec3) => { let best = away(at, to); links.forEach((link, i) => { best = Math.min(best, away(at, link.from) + left[i]!) }); return best * GREED }

  const cells = new Map<string, number | null>(), closed = new Set<string>(), heap = createHeap()
  /** Floors are found once for each cell and storey. */
  const floorAt = (i: number, k: number, y: number) => {
    const key = `${i},${k},${Math.round(y)}`, known = cells.get(key)
    if (known !== undefined) return known
    const found = terrain.floor(i * cell, y + 1.25, k * cell, 4)
    cells.set(key, found)
    return found
  }
  const nameOf = ([x, y, z]: Vec3) => `${Math.round(x / cell)},${Math.round(z / cell)},${Math.round(y / 1.5)}`

  heap.push({ at: from, cost: 0, guess: guess(from), before: null })
  let steps = 0
  for (let node = heap.pop(); node; node = heap.pop()) {
    if (++steps % 40 === 0) yield
    if (steps > most) return undefined
    const { at, before, cost } = node, name = nameOf(at)
    if (closed.has(name)) continue
    // Walls are only looked for when it matters.
    // What one goes to may be a thing that is in its own way.
    if (before && !node.by && !(way < 0 && !before.before) && !terrain.passable(before.at, at)) continue
    closed.add(name)
    if (away(at, to) <= radius && Math.abs(at[1] - to[1]) < 2.4) return node
    for (const link of links) if (away(at, link.from) < 3 && Math.abs(at[1] - link.from[1]) < 2.4) heap.push({ at: link.to, cost: cost + RIDE, guess: cost + RIDE + guess(link.to), before: node, by: link })
    const i = Math.round(at[0] / cell), k = Math.round(at[2] / cell)
    for (const [di, dk] of SIDES) {
      const ground = floorAt(i + di, k + dk, at[1])
      if (ground === null) continue
      const next: Vec3 = [(i + di) * cell, ground, (k + dk) * cell], long = away(at, next), rise = (ground - at[1]) * way
      if (rise > Math.max(STEP, long * SLOPE) || rise < -Math.max(DROP, long * SLOPE) || closed.has(nameOf(next))) continue
      const effort = terrain.effort(...next)
      if (effort === Infinity) continue
      const total = cost + long * effort + Math.abs(rise) * 0.6
      heap.push({ at: next, cost: total, guess: total + guess(next), before: node })
    }
  }
  return null
}

/** Cuts the corners of the grid wherever one can simply go straight on, on ground that is as good. */
function* straighten(terrain: Terrain, end: Node, to: Vec3): Generator<void, Leg[]> {
  const legs: Leg[] = [], nodes: Node[] = []
  for (let node: Node | null = end; node; node = node.before) nodes.unshift(node)
  const pull = function* (points: Vec3[]): Generator<void, Vec3[]> {
    const kept = [points[0]!]
    for (let i = 0; i < points.length - 1;) {
      let best = i + 1
      for (let k = i + 2; k < Math.min(i + 40, points.length); k += k - i > 8 ? 3 : 1) { if (good(points, i, k)) best = k; else if (k > best + 6) break }
      yield
      kept.push(points[best]!)
      i = best
    }
    return kept
  }
  const good = (points: Vec3[], i: number, k: number) => {
    const a = points[i]!, b = points[k]!, long = away(a, b), parts = Math.ceil(long / 1.4)
    let before = a, worst = 0
    for (let n = i; n <= k; n++) worst = Math.max(worst, terrain.effort(...points[n]!))
    for (let n = 1; n <= parts; n++) {
      const share = n / parts, x = a[0] + (b[0] - a[0]) * share, z = a[2] + (b[2] - a[2]) * share, y = terrain.floor(x, before[1] + 1.25, z, 4)
      if (y === null || y - before[1] > Math.max(STEP, long / parts) || before[1] - y > DROP || terrain.effort(x, y, z) > worst) return false
      const next: Vec3 = [x, y, z]
      if (!terrain.passable(before, next)) return false
      before = next
    }
    return true
  }
  let stretch: Vec3[] = []
  for (const { at, by } of nodes) {
    if (by) { legs.push({ points: yield* pull(stretch), then: by }); stretch = [] }
    stretch.push(at)
  }
  // The last steps, to the very place.
  const last = stretch.at(-1)!
  legs.push({ points: [...(yield* pull(stretch)), ...(away(last, to) > 0.5 ? [to] : [])] })
  return legs
}

export const lengthOf = (points: readonly Vec3[]) => points.slice(1).reduce((sum, at, i) => sum + away(points[i]!, at), 0)

/** Where somebody is along a way: the nearest point of it, how far they strayed from it, and how many metres are left. */
export function progressOn(points: readonly Vec3[], x: number, z: number): { segment: number; share: number; strayed: number; left: number } {
  let best = { segment: 0, share: 0, strayed: Infinity }
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, , az] = points[i]!, [bx, , bz] = points[i + 1]!, dx = bx - ax, dz = bz - az, square = dx * dx + dz * dz
    const share = square > 0 ? Math.min(Math.max(((x - ax) * dx + (z - az) * dz) / square, 0), 1) : 0, strayed = Math.hypot(ax + dx * share - x, az + dz * share - z)
    if (strayed < best.strayed - 0.01) best = { segment: i, share, strayed }
  }
  if (points.length < 2) return { ...best, strayed: points[0] ? Math.hypot(points[0][0] - x, points[0][2] - z) : Infinity, left: 0 }
  return { ...best, left: away(points[best.segment]!, points[best.segment + 1]!) * (1 - best.share) + lengthOf(points.slice(best.segment + 1)) }
}

/** The point `metres` further along, and the direction of the way there. */
export function pointAhead(points: readonly Vec3[], { segment, share }: { segment: number; share: number }, metres: number): { at: Vec3; yaw: number } | null {
  let left = metres + away(points[segment]!, points[segment + 1] ?? points[segment]!) * share
  for (let i = segment; i < points.length - 1; i++) {
    const a = points[i]!, b = points[i + 1]!, long = away(a, b)
    if (left <= long && long > 0) { const s = left / long; return { at: [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s], yaw: Math.atan2(a[0] - b[0], a[2] - b[2]) } }
    left -= long
  }
  return null
}

export type Turn = 'straight' | 'left' | 'right' | 'back'
const turned = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from))
/** The next real bend, and how far away it is. Small ones are not worth a word. */
export function nextTurn(points: readonly Vec3[], where: { segment: number; share: number }, facing: number): { turn: Turn; metres: number } {
  const now = pointAhead(points, where, 2.5)
  if (!now) return { turn: 'straight', metres: 0 }
  const off = turned(facing, now.yaw)
  if (Math.abs(off) > 2.2) return { turn: 'back', metres: 0 }
  if (Math.abs(off) > 0.8) return { turn: off > 0 ? 'left' : 'right', metres: 0 }
  for (let metres = 5; metres < 120; metres += 2.5) {
    const there = pointAhead(points, where, metres)
    if (!there) return { turn: 'straight', metres }
    const bend = turned(now.yaw, there.yaw)
    if (Math.abs(bend) > 0.65) return { turn: bend > 0 ? 'left' : 'right', metres: Math.max(metres - 2.5, 0) }
  }
  return { turn: 'straight', metres: 120 }
}
