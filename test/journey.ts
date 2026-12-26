import { beforeAll, describe, expect, it } from 'vitest'
import { besideBench } from '@/entities/player'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { createWalker, type Walker } from '@/features/move-player/lib/walker'
import { createVoyage } from '@/features/ride-boat/voyage'
import type { Spot, Vec3 } from '@/shared/lib/world'
import { karst } from '@/shared/nature/models/karst'
import { groundOf } from '@/shared/nature/lib/paving'
import { courseOf } from '@/widgets/journey/kit/fleet'
import type { PlacePlan } from '@/widgets/journey/kit/plan'
import { createRegion, shapeOf } from '@/widgets/journey/kit/region'
import { expectDrawing } from './drawing'
import { hangingBenches, sinkings } from './firm-ground'
import { expectWays, goalsOf } from './way-there'

type Route = [name: string, from: Vec3, points: [x: number, z: number][], /** Height at the end. */ end?: number]
const STILL = { x: 0, z: 0, run: false, jump: false }

/** What has to be true at every destination: nobody floats or sinks, nothing is out of reach, and the texts belong together. */
export function checkPlace(plan: PlacePlan, routes: Route[]) {
  const { stage, spots, sketches, landmarks, foods, boards, guide, counters, benches } = plan, region = createRegion(plan), stops = stage.boats?.ferry?.stops ?? []
  let world: CharacterWorld
  beforeAll(async () => { await loadPhysics(); world = createCharacterWorld(shapeOf(stage)) }, 60_000)
  const settle = ([x, y, z]: Vec3, frames = 60) => { const walker = createWalker(world, [x, y + 0.3, z]); for (let i = 0; i < frames; i++) walker.step(STILL, 1 / 60); return walker }
  const stands = (name: string, at: Vec3, reach = 0.45) => { const walker = settle(at); expect(walker.grounded, name).toBe(true); expect(Math.abs(walker.feet[1] - at[1]), `${name}: stands at ${walker.feet[1].toFixed(2)} instead of ${at[1].toFixed(2)}`).toBeLessThan(reach); expect(Math.hypot(walker.feet[0] - at[0], walker.feet[2] - at[2]), `${name} is pushed aside`).toBeLessThan(0.8) }
  const follow = (walker: Walker, points: [number, number][]) => {
    for (const [x, z] of points) {
      const limit = (Math.hypot(x - walker.feet[0], z - walker.feet[2]) / 5.5) * 1.8 + 3
      let time = 0
      for (; time < limit; time += 1 / 60) {
        const dx = x - walker.feet[0], dz = z - walker.feet[2], left = Math.hypot(dx, dz)
        if (left < 0.7) break
        walker.step({ x: dx / left, z: dz / left, run: true, jump: false }, 1 / 60)
        if (walker.swimming) throw new Error(`Fell into the water on the way to ${x}, ${z}, at ${walker.feet.map((v) => v.toFixed(1))}`)
      }
      if (time >= limit) throw new Error(`Stuck on the way to ${x}, ${z}, at ${walker.feet.map((v) => v.toFixed(1))}`)
    }
  }

  describe(`${plan.name} on foot`, () => {
    it('carries the feet on every floor that one sees', () => expect(sinkings(world, shapeOf(stage), stage.parts, spots.map(({ position }) => position))).toEqual([]), 60_000)
    it.each([...spots.map(({ name, position }) => [name, position] as const), ...stops.map(({ name, ashore }) => [`landing ${name}`, ashore.position] as const), ...sketches.map(({ title, stand }) => [title, stand] as const)])('has firm ground at %s', (name, at) => stands(name, at))
    it('keeps everyone on solid ground', () => { for (const { at } of (stage.standers ?? []).filter(({ act }) => !['eat', 'table', 'sit'].includes(act))) stands(`somebody at ${at.map((v) => v.toFixed(1))}`, at); for (const { name, position } of region.people) stands(name, position) }, 60_000)
    it('stands its benches on the ground', () => expect(hangingBenches(world, region.benches)).toEqual([]))
    it('has room for the stool next to a bench that is taken', () => { for (const seat of region.benches) if (seat.taken) stands('the stool', besideBench(seat).position) })
    it('plants no tree where somebody stands, walks or drives, and none that one can walk through', () => {
      const wrong: string[] = [], say = (what: string, [x, , z]: Vec3) => wrong.push(`${what} at ${x.toFixed(1)}, ${z.toFixed(1)}`)
      for (const { make, spots: trees, trunk } of stage.plants ?? []) {
        const { wood } = make()
        wood?.computeBoundingBox()
        const [x, , z] = trees[0]?.at ?? [0, 0, 0], solid = trunk || stage.blocks.some(({ position, size }) => Math.hypot(position[0] - x, position[2] - z) < size[0] / 2 + 0.1)
        if (wood && wood.boundingBox!.max.y > 2 && !solid) say('a hollow tree', trees[0]!.at)
        if (trunk) for (const { at, scale } of trees) {
          const near = ([x, y, z]: Vec3, room: number) => Math.abs(y - at[1]) < 2 && Math.hypot(x - at[0], z - at[2]) < trunk * scale + room
          for (const { at: spot } of stage.standers ?? []) if (near(spot, 0.3)) say('somebody in a tree', at)
          for (const { position } of [...region.people, ...spots]) if (near(position, 0.4)) say('a person or a start in a tree', at)
          for (const { stand } of sketches) if (near(stand, 0.5)) say('a drawing spot in a tree', at)
          for (const { at: bench } of benches) if (near(bench, 0.3)) say('a bench in a tree', at)
          for (const { points, wide = 0 } of stage.walks ?? []) for (let i = 1; i < points.length; i++) {
            const a = points[i - 1]!, b = points[i]!, dx = b[0] - a[0], dz = b[2] - a[2], t = Math.min(Math.max(((at[0] - a[0]) * dx + (at[2] - a[2]) * dz) / (dx * dx + dz * dz || 1), 0), 1)
            if (near([a[0] + dx * t, a[1] + (b[1] - a[1]) * t, a[2] + dz * t], 0.2 + wide)) say('a tree in the way of those who walk', at)
          }
        }
      }
      expect(wrong).toEqual([])
    })
    it('knows who sits on which bench', () => plan.benches.forEach(({ taken }, i) => expect(!!region.benches[i]!.taken, `bench ${i}`).toBe(!!taken)))
    it('is a drawing on arrival', () => expectDrawing(shapeOf(stage), spots as [Spot, ...Spot[]], region.isLand))
    it('keeps those who walk on their way', () => {
      for (const { points } of stage.walks ?? []) for (let i = 1; i < points.length; i++) { const a = points[i - 1]!, b = points[i]!, parts = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 9); for (let k = 0; k <= parts; k++) { const at = a.map((v, n) => v + ((b[n]! - v) * k) / parts) as Vec3; stands(`the way at ${at.map((v) => v.toFixed(1))}`, at, 0.6) } }
    }, 60_000)
    it('lets nobody sink into what is drawn', () => {
      const drawn = createCharacterWorld({ grounds: stage.parts.map(({ build }) => groundOf(build())), blocks: [] }), depth = (of: CharacterWorld, [x, y, z]: Vec3) => of.sightDistance([x, y + 0.55, z], [0, -1, 0], 3)
      const sunk: string[] = []
      for (const { position } of spots) for (let k = 0; k < 6; k++) {
        const walker = createWalker(world, position), turn = (k / 6) * Math.PI * 2, here: string[] = []
        for (let i = 0; i < 14 * 30 && !walker.swimming; i++) {
          walker.step({ x: Math.sin(turn), z: Math.cos(turn), run: true, jump: false }, 1 / 30)
          // At half a metre it is a crate or a bush that stands in the way of the ray.
          if (i % 6) continue
          const deep = !walker.grounded ? 0 : depth(world, walker.feet) - depth(drawn, walker.feet) - world.lift(walker.feet)
          if (deep > 0.2 && deep < 0.45) here.push(walker.feet.map((v) => v.toFixed(1)).join(' '))
          else here.length = 0
          // Once is the foot of a lamp or the rim of a terrace.
          if (here.length > 2) sunk.push(...here)
        }
      }
      expect(sunk.slice(0, 5)).toEqual([])
    }, 60_000)
    it('shows the way to everything', () => expectWays(region, world, spots[0]!.position, goalsOf(region)), 60_000)
    it('ends where the page ends', () => {
      const { edge } = shapeOf(stage), feet: Vec3 = [edge!.x[1] - 1, 60, (edge!.z[0] + edge!.z[1]) / 2]
      for (let i = 0; i < 90; i++) world.move(feet, [0.2, 0, 0])
      expect(feet[0]).toBeLessThanOrEqual(edge!.x[1])
      expect(world.atEdge(feet[0], feet[2])).toBe(true)
    })
    it.each(region.tasks)('has room for the work at “$title”', ({ at, craft, yaw = 0, giverId }) => {
      expect(region.people.find(({ id }) => id === giverId)?.lines, giverId).toBeDefined()
      for (const [i, spot] of at.entries()) {
        const name = `place ${i + 1} at ${spot.map((v) => v.toFixed(1))}`, walker = settle(spot), drawn = walker.feet[1] + world.lift(walker.feet)
        expect(walker.grounded, name).toBe(true)
        expect(Math.hypot(walker.feet[0] - spot[0], walker.feet[2] - spot[2]), `${name}: pushed aside`).toBeLessThan(0.15)
        expect(Math.abs(drawn - spot[1]), `${name}: stands at ${drawn.toFixed(2)}`).toBeLessThan(0.12)
        if (craft === 'fish') { for (const far of [3, 6, 8.5]) expect(stage.land.offShore(spot[0] - Math.sin(yaw) * far, spot[2] - Math.cos(yaw) * far), `${name}: water ${far} m ahead`).toBeGreaterThan(0.3); expect(world.sightDistance([spot[0], spot[1] + 1.4, spot[2]], [-Math.sin(yaw), -0.12, -Math.cos(yaw)], 8.5), `${name}: a clear cast`).toBeGreaterThan(8.4) }
        else expect(Array.from({ length: 8 }, (_, k) => { const near = settle([spot[0] + Math.sin(k * 0.785) * 0.9, spot[1], spot[2] + Math.cos(k * 0.785) * 0.9], 20); return near.grounded && !near.swimming && Math.abs(near.feet[1] - walker.feet[1]) < 0.35 && Math.hypot(near.feet[0] - spot[0], near.feet[2] - spot[2]) < 1.2 }).filter(Boolean).length, `${name}: room around it`).toBeGreaterThan(3)
      }
    }, 60_000)
    it.each(routes)('leads %s', (_, from, points, end) => { const walker = createWalker(world, from); follow(walker, points); if (end !== undefined) expect(walker.feet[1]).toBeCloseTo(end, 0) }, 60_000)
    it('has everything one can use within reach', () => {
      for (const { id, position, radius } of [...counters, ...region.targets.filter(({ id }) => /^(talk|board)-/.test(id))]) {
        const free = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2).some((turn) => { const near = radius * 0.7, walker = settle([position[0] + Math.sin(turn) * near, position[1], position[2] + Math.cos(turn) * near], 30); return walker.grounded && Math.hypot(walker.feet[0] - position[0], walker.feet[2] - position[2]) < radius && Math.abs(walker.feet[1] - position[1]) < 1 })
        expect(free, id).toBe(true)
      }
    })
  })

  const ferry = stage.boats?.ferry
  if (ferry?.rail) it('runs its train on level ground, clear of everything', () => {
    const voyage = createVoyage(ferry.way, stops.map(({ berth }) => berth), true), pose = { x: 0, z: 0, yaw: 0 }, { height, cars } = ferry.rail!
    for (const [i, along] of voyage.stops.entries()) { voyage.pose(along, pose); expect(Math.hypot(pose.x - stops[i]!.berth[0], pose.z - stops[i]!.berth[1]), stops[i]!.name).toBeLessThan(1.6) }
    for (let along = 0; along <= voyage.length / 2; along += 3) for (const ahead of [0, ...cars.map((car) => car.ahead)]) {
      voyage.pose(along, pose, ahead)
      const { x, z } = pose, y = height(x, z), off = y - stage.land.height(x, z)
      if (off < 0 || off > 0.6) throw new Error(`The rails are ${off.toFixed(2)} m above the ground at ${x.toFixed(0)}, ${z.toFixed(0)}`)
      for (const { position: [bx, by, bz], size: [w, h, d] } of stage.blocks) if (Math.abs(bx - x) < w / 2 + 1.2 && Math.abs(bz - z) < d / 2 + 1.2 && by < y + 3 && by + h > y + 0.4) throw new Error(`The train runs into something at ${bx.toFixed(1)}, ${bz.toFixed(1)}`)
    }
  })
  else if (ferry) describe(`the boat of ${plan.name}`, () => {
    const voyage = createVoyage(ferry.way, stops.map(({ berth }) => berth)), pose = { x: 0, z: 0, yaw: 0 }
    it('calls at the stops in their order, right at the berths', () => {
      expect([...voyage.stops].sort((a, b) => a - b)).toEqual(voyage.stops)
      for (const [i, along] of voyage.stops.entries()) { voyage.pose(along, pose); expect(Math.hypot(pose.x - stops[i]!.berth[0], pose.z - stops[i]!.berth[1]), stops[i]!.name).toBeLessThan(1.6) }
    })
    it('touches neither the shore, nor stone, nor other boats', () => {
      const stones = (stage.karst?.near ?? []).map(({ towers, hollow }) => karst(towers, 'near', hollow?.(0.4))).flatMap((stone) => { const points = stone.getAttribute('position'); return [...new Set(stone.getIndex()!.array)].map((i) => [points.getX(i), points.getY(i), points.getZ(i)] as const).filter(([, y]) => y > -0.4 && y < 3) })
      const [long, wide] = ferry.half
      // Piers, islands and houses that reach down to the height of the boat
      const solids = stage.blocks.filter(({ position: [, y], size: [, h] }) => y < 1.6 && y + h > -0.2).map(({ shape, position: [bx, by, bz], size: [w, , d], rotation }) => { const turn = rotation?.[1] ?? 0, c = Math.cos(turn), s = Math.sin(turn); return { block: `${shape} at ${bx.toFixed()}, ${by.toFixed()}, ${bz.toFixed()}`, away: (x: number, z: number) => { const dx = x - bx, dz = z - bz; return shape === 'cylinder' ? Math.hypot(dx, dz) - w / 2 : Math.hypot(Math.max(Math.abs(dx * c - dz * s) - w / 2, 0), Math.max(Math.abs(dx * s + dz * c) - d / 2, 0)) } } })
      for (let along = 0; along < voyage.length; along += 3) {
        voyage.pose(along, pose)
        const { x, z } = pose, where = `at ${x.toFixed()}, ${z.toFixed()}`
        expect(stage.land.offShore(x, z), `shore ${where}`).toBeGreaterThan(wide + 1)
        expect(Math.min(...stones.map(([sx, , sz]) => Math.hypot(sx - x, sz - z)), 99), `stone ${where}`).toBeGreaterThan(wide + 1)
        for (const { block, away } of solids) expect(away(x, z), `${block} ${where}`).toBeGreaterThan(wide + 0.35)
        for (const vessel of stage.boats!.fleet) for (let time = 0; time < (vessel.round ? 300 : 1); time += 7) { const boat = courseOf(vessel, time), gap = Math.hypot(boat.x - x, boat.z - z); if (gap < vessel.half[0] + long) expect(gap, `${vessel.kind} ${where}`).toBeGreaterThan(vessel.half[1] + wide + 0.6 + (Math.abs(Math.cos(boat.yaw - pose.yaw)) < 0.8 ? vessel.half[0] * 0.7 : 0)) }
      }
    }, 60_000)
  })

  describe(`the data of ${plan.name}`, () => {
    it('belongs together', () => {
      expect(Object.keys(boards).sort()).toEqual(landmarks.map(({ id }) => id).sort())
      expect(Object.keys(guide.hints).sort()).toEqual(sketches.map(({ id }) => id).sort())
      expect(sketches).toHaveLength(3)
      for (const { id, sources } of [...landmarks, ...foods]) { expect(sources.length, id).toBeGreaterThan(0); for (const source of sources) expect(source).toMatch(/^https:\/\//) }
      for (const { id } of foods) { expect(region.mealSeat(id), `table for ${id}`).toBeDefined(); expect(counters.some(({ action }) => action.type === 'taste' && action.foodId === id), `counter for ${id}`).toBe(true) }
      for (const list of [region.targets, landmarks, sketches, foods, region.people]) expect(new Set(list.map(({ id }) => id)).size).toBe(list.length)
      expect(benches.length).toBeGreaterThan(0)
    })
    it('gives help far out, and leaves those alone who are where one can go', () => {
      expect(plan.lost(0, -1, 5000)).toBe(true)
      for (const { position: [x, y, z] } of spots) expect(plan.lost(x, y, z)).toBe(false)
      for (const [x, z] of ferry?.way ?? []) expect(plan.lost(x, -0.6, z)).toBe(false)
    })
  })
}
