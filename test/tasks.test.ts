import { beforeAll, describe, expect, it } from 'vitest'
import { createCharacterWorld, loadPhysics, type CharacterWorld } from '@/entities/physics'
import { emptySave } from '@/entities/progress/save-data'
import { hintsFor, isLocked, openSteps, stepsDone, taskState, type Task } from '@/entities/task'
import { createWalker } from '@/features/move-player/lib/walker'
import type { SaveData } from '@/shared/config/save'
import { DESTINATIONS } from '@/shared/config/destinations'
import type { Vec3, WorldShape } from '@/shared/lib/world'
import { TASKS as HA_LONG, HELPERS as HA_LONG_PEOPLE } from '@/widgets/region-ha-long/lib/tasks'
import { haLongLand } from '@/widgets/region-ha-long/lib/world-shape'
import { SKETCHES as HA_LONG_SKETCHES } from '@/widgets/region-ha-long/lib/sketches'
import { TASKS as NHA_TRANG, HELPERS as NHA_TRANG_PEOPLE } from '@/widgets/region-nha-trang/lib/tasks'
import { SKETCHES as NHA_TRANG_SKETCHES } from '@/widgets/region-nha-trang/lib/sketches'
import { nhaTrangShape } from '@/widgets/region-nha-trang/lib/world-shape'

const task = (more: Partial<Task> = {}): Task => ({ id: 'a', sketchId: 's', giverId: 'g', title: '', goal: '', ask: [], where: '', rumour: 'help first', remind: '', thanks: [], craft: 'plant', thing: 'rice', prompt: '', at: [[0, 0, 0], [1, 0, 0], [2, 0, 0]], ...more })
const save = (more: Partial<SaveData> = {}): SaveData => ({ ...emptySave(), ...more })

describe('a favour', () => {
  it('goes from new to done', () => {
    expect(taskState(task(), save())).toBe('new')
    expect(taskState(task(), save({ tasks: { a: 0b101 } }))).toBe('active')
    expect(stepsDone(task(), save({ tasks: { a: 0b101 } }))).toBe(2)
    expect(taskState(task(), save({ tasks: { a: 0b111 } }))).toBe('ready')
    expect(taskState(task(), save({ doneTaskIds: ['a'] }))).toBe('done')
  })
  it('is behind everybody who has already coloured its page', () => { expect(taskState(task(), save({ completedSketchIds: ['s'] }))).toBe('done'); expect(isLocked('s', [task()], save({ completedSketchIds: ['s'] }))).toBe(false) })
  it('has the parcel picked up before it is brought anywhere, and the goat found before it is brought home', () => {
    expect(openSteps(task({ craft: 'bring' }), save({ tasks: { a: 0 } }))).toEqual([0])
    expect(openSteps(task({ craft: 'bring' }), save({ tasks: { a: 1 } }))).toEqual([1, 2])
    expect(openSteps(task({ craft: 'lead', at: [[0, 0, 0], [1, 0, 0]] }), save({ tasks: { a: 1 } }))).toEqual([1])
    expect(openSteps(task(), save({ tasks: { a: 0b010 } }))).toEqual([0, 2])
  })
  it('is what the guide speaks of first', () => {
    expect(hintsFor({ s: 'over there' }, [task()], save())).toEqual(['help first'])
    expect(hintsFor({ s: 'over there' }, [task()], save({ doneTaskIds: ['a'] }))).toEqual(['over there'])
  })
})

const PLACES: [string, WorldShape, Task[], { id: string; position: Vec3 }[], { id: string }[]][] = [['Nha Trang', nhaTrangShape, NHA_TRANG, NHA_TRANG_PEOPLE, NHA_TRANG_SKETCHES], ['Hạ Long', haLongLand.shape, HA_LONG, HA_LONG_PEOPLE, HA_LONG_SKETCHES]]
describe.each(PLACES)('the favours of %s', (_, shape, tasks, people, sketches) => {
  let world: CharacterWorld
  beforeAll(async () => { await loadPhysics(); world = createCharacterWorld(shape) }, 60_000)
  const settle = ([x, y, z]: Vec3) => { const walker = createWalker(world, [x, y + 0.3, z]); for (let i = 0; i < 40; i++) walker.step({ x: 0, z: 0, run: false, jump: false }, 1 / 60); return walker }
  it('are one for each page', () => expect(tasks.map(({ sketchId }) => sketchId).sort()).toEqual(sketches.map(({ id }) => id).sort()))
  it('have firm ground under them', () => {
    for (const at of [...people.map(({ position }) => position), ...tasks.flatMap((one) => one.at)]) {
      const walker = settle(at), name = at.map((v) => v.toFixed(1)).join()
      expect(walker.grounded && !walker.swimming, name).toBe(true)
      expect(Math.abs(walker.feet[1] + world.lift(walker.feet) - at[1]), `${name}: ${walker.feet[1].toFixed(2)}`).toBeLessThan(0.14)
      expect(Math.hypot(walker.feet[0] - at[0], walker.feet[2] - at[2]), `${name}: pushed aside`).toBeLessThan(0.3)
    }
  })
  it('let the line fall into the water', () => { for (const { craft, yaw = 0, at } of tasks) if (craft === 'fish') for (const [x, y, z] of at) { for (const far of [6, 8.5]) expect(world.sightDistance([x - Math.sin(yaw) * far, 3, z - Math.cos(yaw) * far], [0, -1, 0], 9), `${x.toFixed()} ${far}`).toBeGreaterThan(3.2); expect(world.sightDistance([x, y + 1.4, z], [-Math.sin(yaw), -0.12, -Math.cos(yaw)], 8.5)).toBeGreaterThan(8.4) } })
})

it('has a favour for every page of every open place of the journey', async () => {
  for (const { id, open } of DESTINATIONS) {
    if (!open || ['nha-trang', 'ha-long'].includes(id)) continue
    const { PLAN } = await import(`../src/widgets/journey/${id}/plan.ts`)
    expect(PLAN.tasks.map((one: Task) => one.sketchId).sort(), id).toEqual(PLAN.sketches.map((one: { id: string }) => one.id).sort())
  }
}, 60_000)
