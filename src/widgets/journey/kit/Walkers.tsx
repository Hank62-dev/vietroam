import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { playerView, reportBody } from '@/entities/player'
import { dayClock } from '@/entities/time-of-day'
import { createPresence, isRainedOn, NOON, someone, umbrellaOf, type Stander } from '@/features/locals'
import type { Look } from '@/shared/config/look'
import { gameClock } from '@/shared/lib/game-clock'
import { isWithin, type Hours } from '@/shared/lib/hours'
import { easeShare } from '@/shared/lib/math'
import { chance } from '@/shared/nature/models/build'
import type { Block, Vec3 } from '@/shared/lib/world'
import type { Walk } from './plan'
import { fixturesOf, ROOM, sidestep, type Fixture, type Hurdle } from './sidestep'

const SEEN = 95

/** Where someone is who goes up and down a line, keeping to one side of it. */
function along(points: readonly Vec3[], lengths: readonly number[], total: number, gone: number, aside: number): { at: Vec3; yaw: number } {
  const round = gone % (total * 2), back = round > total
  let left = back ? total * 2 - round : round, i = 0
  while (i < lengths.length - 1 && left > lengths[i]!) left -= lengths[i++]!
  const a = points[i]!, b = points[i + 1]!, t = lengths[i] ? left / lengths[i]! : 0, dx = (b[0] - a[0]) / lengths[i]!, dz = (b[2] - a[2]) / lengths[i]!, way = back ? -1 : 1
  return { at: [a[0] + (b[0] - a[0]) * t - dz * way * aside, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + dx * way * aside], yaw: Math.atan2(-dx * way, -dz * way) }
}

function Walker({ walk, look, start, aside, reach, pace, hours, offset }: { walk: { points: readonly Vec3[]; lengths: number[]; total: number; fixtures: readonly Fixture[] }; look: Look; start: number; aside: number; reach: number; pace: number; hours?: Hours; offset: number }) {
  const group = useRef<Group>(null), motion = useRef<Motion>({ speed: pace, grounded: true }), gone = useRef(start), speed = useRef(pace), step = useRef(0), own = umbrellaOf(offset), [present] = useState(createPresence), homely = Math.floor(offset * 1.7) % 2 === 0
  useFrame(({ camera }) => {
    const on = group.current!, delta = Math.min(gameClock.delta, 0.1), { x, z } = playerView.position, { at, yaw } = along(walk.points, walk.lengths, walk.total, gone.current, aside)
    // Nobody walks through the player, nor through whoever and whatever stands on the way: one goes around them, or waits where it is too narrow for two.
    const dx = x - at[0], dz = z - at[2], ahead = -Math.sin(yaw) * dx - Math.cos(yaw) * dz, side = Math.cos(yaw) * dx - Math.sin(yaw) * dz, level = Math.abs(playerView.position.y - at[1]) < 1.6, hurdles: Hurdle[] = level && ahead > -0.7 && ahead < 3 ? [{ side: aside + side, room: ROOM }] : [], met = hurdles.length > 0
    const round = gone.current % (walk.total * 2), back = round > walk.total, here = back ? walk.total * 2 - round : round
    for (const { from, to, side: beside, room } of walk.fixtures) if (back ? here > from - 0.5 && here < to + 2 : here > from - 2 && here < to + 0.5) hurdles.push({ side: back ? -beside : beside, room })
    const way = sidestep(aside, hurdles, reach) ?? (met ? null : sidestep(aside, hurdles, reach + 0.5) ?? aside)
    step.current += ((way === null ? step.current : way - aside) - step.current) * easeShare(3.4, delta)
    const blocked = level && ahead > -0.1 && ahead < 1.1 && Math.abs(side - step.current) < 0.5
    const wet = isRainedOn(offset, on.position.x, at[1], on.position.z)
    motion.current.holding = wet ? own : null
    speed.current += ((blocked ? 0 : wet && !own ? pace * 1.9 : pace) - speed.current) * easeShare(5, delta)
    gone.current += speed.current * delta
    // At noon half of them look for shade.
    const due = (!hours || isWithin(dayClock.hour, hours)) && !(homely && isWithin(dayClock.hour, NOON))
    on.visible = present(due, camera, at) && Math.hypot(camera.position.x - at[0], camera.position.z - at[2]) < SEEN
    on.position.set(at[0] + Math.cos(yaw) * step.current, at[1], at[2] - Math.sin(yaw) * step.current)
    if (on.visible) reportBody(on.position.x, on.position.y, on.position.z)
    const turn = yaw - on.rotation.y
    on.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(6, delta)
    motion.current.speed = speed.current
  })
  return <group ref={group} visible={false}><Suspense><Person look={look} motion={motion} offset={offset} /></Suspense></group>
}

export function Walkers({ walks, standers, blocks, share }: { walks: readonly Walk[]; standers: readonly Stander[]; blocks: readonly Block[]; share: number }) {
  const all = useMemo(() => walks.flatMap(({ points, count, seed, hours, wide = 0.9, look }) => {
    const lengths = points.slice(1).map((to, i) => Math.hypot(to[0] - points[i]![0], to[2] - points[i]![2])), total = lengths.reduce((sum, long) => sum + long, 0), fixtures = fixturesOf(points, 0.35 + wide, standers.map(({ at }) => at), blocks)
    return Array.from({ length: Math.ceil(count * share) }, (_, i) => ({ walk: { points, lengths, total, fixtures }, look: { ...someone(seed + i * 3, chance(seed + i) < 0.12 ? 'child' : 'any'), ...look }, start: ((i + chance(seed + i * 7)) / count) * total * 2, aside: 0.25 + chance(seed + i * 5) * wide, reach: 0.35 + wide, pace: 0.95 + chance(seed + i * 11) * 0.45, hours, offset: i * 1.7 + seed }))
  }), [walks, standers, blocks, share])
  return all.map((who, i) => <Walker key={i} {...who} />)
}
