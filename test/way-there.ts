import { appendFileSync } from 'node:fs'
import { expect } from 'vitest'
import type { CharacterWorld } from '@/entities/physics'
import { linksOf, terrainOf, type Place } from '@/features/navigate/terrain'
import { findRoute, lengthOf } from '@/shared/lib/route'
import type { Vec3 } from '@/shared/lib/world'

/** Everybody who asks the map for the way gets there, from where they arrive. Returns how it went, for the curious. */
export function expectWays(place: Place, world: CharacterWorld, from: Vec3, goals: { name: string; at: Vec3; radius: number }[]) {
  const terrain = terrainOf(place, world), links = linksOf(place), lost: string[] = [], notes: string[] = []
  for (const { name, at, radius } of goals) {
    const started = performance.now(), search = findRoute(terrain, from, at, radius, links)
    let step = search.next(), slices = 0
    while (!step.done) { step = search.next(); slices++ }
    const spent = Math.round(performance.now() - started), legs = step.value
    if (!legs) lost.push(name)
    else notes.push(`${name}: ${legs.map(({ points, then }) => `${Math.round(lengthOf(points))} m${then ? ` + ${then.name}` : ''}`).join(', ')} (straight ${Math.round(Math.hypot(at[0] - from[0], at[2] - from[2]))}), ${spent} ms, ${slices * 40}`)
  }
  if (process.env.WAYS) appendFileSync(process.env.WAYS, `\n${[...notes, ...lost.map((name) => `LOST ${name}`)].join('\n')}\n`)
  expect(lost).toEqual([])
}

/** All that can be asked for. */
export const goalsOf = ({ targets, tasks, sketches }: { targets: Place['targets']; tasks: readonly { title: string; at: Vec3[] }[]; sketches: readonly { title: string; stand: Vec3 }[] }) => [
  ...targets.filter(({ action }) => action.type !== 'rest').map(({ id, position, radius }) => ({ name: id, at: position, radius: radius * 0.8 })),
  ...tasks.flatMap(({ title, at }) => at.map((spot, i) => ({ name: `${title} ${i + 1}`, at: spot, radius: 1.6 }))),
  ...sketches.map(({ title, stand }) => ({ name: title, at: stand, radius: 2.4 })),
]
