import type { CharacterWorld } from '@/entities/physics'
import { createCharacterWorld } from '@/entities/physics'
import { PLAYER } from '@/shared/config/player'
import type { Vec3, WorldShape } from '@/shared/lib/world'
import { groundOf } from '@/shared/nature/lib/paving'
import type { Part } from '@/shared/nature/lib/parts'

/** Metres between two places that are looked at, and how far out somebody swims. */
const CELL = 0.8, SWIM = 14, AROUND = Array.from({ length: 6 }, (_, k): [number, number] => [Math.cos((k / 6) * Math.PI * 2) * 0.32, Math.sin((k / 6) * Math.PI * 2) * 0.32])

export interface Fault { kind: 'sunk' | 'floats'; at: Vec3; by: number; part: string; count: number }

/** Goes everywhere one can get to on foot, by jumping and by swimming, and compares what carries the feet with the floor that one sees. */
export function searchGround(world: CharacterWorld, shape: WorldShape, parts: readonly Part[], starts: readonly Vec3[], patience = 50_000) {
  const built = parts.map(({ id, build }) => ({ id, ground: groundOf(build()) })), seen = createCharacterWorld({ grounds: [...shape.grounds, ...built.map(({ ground }) => ground)], blocks: shape.blocks.filter(({ hidden }) => !hidden) })
  const visited = new Set<string>(), queue: { feet: Vec3; wet: number }[] = [], faults = new Map<string, Fault>(), until = Date.now() + patience
  let single: { id: string; world: CharacterWorld }[] | undefined
  const partAt = (x: number, y: number, z: number, high: number) => (single ??= built.map(({ id, ground }) => ({ id, world: createCharacterWorld({ grounds: [ground], blocks: [] }) }))).filter((one) => { const top = one.world.floor(x, y, z, 4); return top !== null && Math.abs(top - high) < 0.02 }).map(({ id }) => id).join('+') || 'land or blocks'
  const drop = (feet: Vec3) => { for (let i = 0; i < 120; i++) { if (world.move(feet, [0, -0.25, 0]).grounded) return true; if (feet[1] < -PLAYER.floatDepth) { feet[1] = -PLAYER.floatDepth; return false } } return false }
  const reach = (feet: Vec3, wet: number) => {
    const key = `${Math.round(feet[0] / CELL)} ${Math.round(feet[2] / CELL)} ${Math.round(feet[1] / 1.2)}`
    if (visited.has(key)) return
    visited.add(key)
    queue.push({ feet, wet })
  }
  const inspect = (feet: Vec3) => {
    const [x, y, z] = feet, stands = y + world.lift(feet), tops = [[0, 0] as [number, number], ...AROUND].map(([dx, dz]) => seen.floor(x + dx, y + 1.25, z + dz, 3.5))
    const top = tops[0] ?? null
    if (top === null) return
    const level = tops.every((one) => one !== null && Math.abs(one - top) < 0.05), off = stands - top
    if (!level || (off > -0.12 && off < 0.25)) return
    const kind = off < 0 ? 'sunk' : 'floats', part = partAt(x, y + 1.25, z, top), key = `${kind} ${part} ${Math.round(x / 25)} ${Math.round(z / 25)}`, old = faults.get(key)
    if (old) { old.count++; if (Math.abs(off) > Math.abs(old.by)) { old.by = off; old.at = [x, y, z] } } else faults.set(key, { kind, at: [x, y, z], by: off, part, count: 1 })
  }
  for (const start of starts) { const feet: Vec3 = [start[0], start[1] + 0.3, start[2]]; if (drop(feet)) reach(feet, 0) }
  let head = 0
  for (; head < queue.length && Date.now() < until; head++) {
    const { feet, wet } = queue[head]!
    if (wet === 0) inspect(feet)
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) for (const jump of [false, true]) {
      if (jump && wet > 0) continue
      const next: Vec3 = [...feet]
      if (jump) world.move(next, [0, PLAYER.jumpHeight, 0])
      for (let i = 0; i < 4; i++) world.move(next, [(dx * CELL) / 4, jump || wet > 0 ? 0 : -0.02, (dz * CELL) / 4])
      if (Math.hypot(next[0] - feet[0], next[2] - feet[2]) < CELL * 0.7) continue
      const dry = drop(next)
      if (dry && next[1] > -PLAYER.swimDepth) reach(next, 0)
      else if (wet < SWIM) { next[1] = -PLAYER.floatDepth; reach(next, wet + 1) }
      if (!jump) break
    }
  }
  seen.free()
  for (const one of single ?? []) one.world.free()
  return { places: head, left: queue.length - head, faults: [...faults.values()].sort((a, b) => b.count - a.count) }
}

/** Nobody stands deep in what looks like the floor. A few seconds are enough for the places close to where one arrives. */
export const sinkings = (world: CharacterWorld, shape: WorldShape, parts: readonly Part[], starts: readonly Vec3[]) =>
  searchGround(world, shape, parts, starts, 9000).faults.filter(({ kind, by, count }) => kind === 'sunk' && by < -0.45 && count > 2).map(({ part, at, by }) => `${by.toFixed(2)} m into ${part} at ${at.map((value) => value.toFixed(1)).join(', ')}`)

/** Benches whose feet are not where the ground in front of them is. */
export const hangingBenches = (world: CharacterWorld, benches: readonly { position: Vec3; yaw: number }[]) => benches.flatMap(({ position: [x, y, z], yaw }, i) => {
  const floors = [0.6, 0.8, 1].map((far) => world.floor(x - Math.sin(yaw) * far + 0.017, y + 0.9, z - Math.cos(yaw) * far + 0.023, 4)), off = Math.min(...floors.map((floor) => Math.abs((floor ?? -99) - y)))
  return off > 0.14 ? [`bench ${i} at ${[x, y, z].map((v) => v.toFixed(1))} is ${off.toFixed(2)} m off the ground`] : []
})
