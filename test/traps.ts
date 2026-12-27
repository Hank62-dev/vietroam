import type { CharacterWorld } from '@/entities/physics'
import { createWalker } from '@/features/move-player/lib/walker'
import { PLAYER } from '@/shared/config/player'
import type { Vec3 } from '@/shared/lib/world'

const CELL = 0.8, WAYS = Array.from({ length: 8 }, (_, k): [number, number] => [Math.cos((k / 8) * Math.PI * 2), Math.sin((k / 8) * Math.PI * 2)])

/** Whether somebody who came that way, and then really tries in every direction, gets away again. */
function getsAway(world: CharacterWorld, way: readonly Vec3[]) {
  return WAYS.some(([x, z]) => {
    const walker = createWalker(world, way[0]!)
    for (const to of way.slice(1)) for (let i = 0; i < 90; i++) {
      const dx = to[0] - walker.feet[0], dz = to[2] - walker.feet[2], left = Math.hypot(dx, dz)
      if (left < 0.15) break
      walker.step({ x: dx / left, z: dz / left, run: true, jump: to[1] > walker.feet[1] + 0.35 && i % 45 === 5 }, 1 / 60)
    }
    const [fromX, , fromZ] = walker.feet
    for (let i = 0; i < 60 * 9; i++) {
      walker.step({ x, z, run: true, jump: i % 45 === 20 }, 1 / 60)
      if (Math.hypot(walker.feet[0] - fromX, walker.feet[2] - fromZ) > 4) return true
    }
    return false
  })
}

/** Goes wherever one can get to from the starts, and finds the holes and gaps that one gets into but not out of. */
export function trapsIn(world: CharacterWorld, starts: readonly Vec3[], patience: number, SWIM = 14) {
  const index = new Map<string, number>(), spots: { feet: Vec3; wet: number }[] = [], back: number[][] = [], came: (number | null)[] = [], until = Date.now() + patience
  const drop = (feet: Vec3) => { for (let i = 0; i < 160; i++) { if (world.move(feet, [0, -0.25, 0]).grounded) return true; if (feet[1] < -PLAYER.floatDepth) { feet[1] = -PLAYER.floatDepth; return false } } return false }
  const visit = (feet: Vec3, wet: number, from: number | null) => {
    const key = `${Math.round(feet[0] / CELL)} ${Math.round(feet[2] / CELL)} ${Math.round(feet[1] / 0.9)}`
    let at = index.get(key)
    if (at === undefined) { index.set(key, (at = spots.length)); spots.push({ feet, wet }); back.push([]); came.push(from) }
    if (from !== null) back[at]!.push(from)
  }
  for (const [x, y, z] of starts) { const feet: Vec3 = [x, y + 0.3, z]; if (drop(feet)) visit(feet, 0, null) }
  const first = spots.length
  let head = 0
  for (; head < spots.length && Date.now() < until; head++) {
    const { feet, wet } = spots[head]!
    for (const [dx, dz] of WAYS) for (const jump of wet > 0 ? [false] : [false, true]) {
      const next: Vec3 = [...feet]
      if (jump) world.move(next, [0, PLAYER.jumpHeight, 0])
      for (let i = 0; i < 4; i++) world.move(next, [(dx * CELL) / 4, jump || wet > 0 ? 0 : -0.02, (dz * CELL) / 4])
      if (Math.hypot(next[0] - feet[0], next[2] - feet[2]) < CELL * 0.4) continue
      const dry = drop(next)
      if (dry && next[1] > -PLAYER.swimDepth) visit(next, 0, head)
      else if (wet < SWIM) { next[1] = -PLAYER.floatDepth; visit(next, wet + 1, head) }
    }
  }
  // Backwards from the starts, and from whatever nobody had the time to look at: from there one gets home.
  const home = new Uint8Array(spots.length), queue: number[] = []
  const mark = (i: number) => { if (!home[i]) { home[i] = 1; queue.push(i) } }
  for (let i = 0; i < first; i++) mark(i)
  for (let i = head; i < spots.length; i++) mark(i)
  spots.forEach(({ wet }, i) => { if (wet >= SWIM) mark(i) })
  while (queue.length) for (const i of back[queue.pop()!]!) mark(i)
  const wayTo = (i: number) => { const way: Vec3[] = []; for (let at: number | null = i; at !== null && way.length < 9; at = came[at]!) way.unshift(spots[at]!.feet); return way }
  const traps: Vec3[] = []
  spots.forEach(({ feet }, i) => { if (!home[i] && !traps.some((one) => Math.hypot(one[0] - feet[0], one[2] - feet[2]) < 4) && !getsAway(world, wayTo(i))) traps.push(feet) })
  const wetOnes = spots.filter(({ wet }, i) => i < head && wet > 0).length
  return { wetOnes, places: head, left: spots.length - head, suspects: home.reduce((sum, one) => sum + (one ? 0 : 1), 0), traps }
}
