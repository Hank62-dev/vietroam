import { create } from 'zustand'
import type { Line } from '@/shared/config/line'
import type { SaveData } from '@/shared/config/save'
import type { Vec3 } from '@/shared/lib/world'

/**
 * What the hands do. `fish` and `beat` ask for a feeling for the right moment, `bring` for a walk with something in the arms,
 * `lead` for patience with an animal; the others are done on the spot.
 */
export type Craft = 'plant' | 'water' | 'pick' | 'gather' | 'hang' | 'beat' | 'fish' | 'bring' | 'lead'

/** What lies, hangs or grows there. */
export type Thing =
  | 'rice' | 'sapling' | 'flowers' | 'coffee' | 'litter' | 'driftwood' | 'lantern' | 'cloth' | 'fish'
  | 'cakes' | 'hats' | 'stones' | 'gongs' | 'coals' | 'parcel' | 'goat' | 'gourds' | 'steamer' | 'fruit' | 'net' | 'vat' | 'squid' | 'cones' | 'tea' | 'potatoes' | 'chestnuts' | 'tubes' | 'forge' | 'rope' | 'bulbs' | 'boards' | 'sesbania' | 'traps' | 'syrup'

/** A favour for somebody. Once it is done they show the way to a page of the journal. */
export interface Task {
  id: string
  /** The page it leads to. */
  sketchId: string
  giverId: string
  /** The whole of it in a few words: "Cấy nốt thửa ruộng". */
  title: string
  /** What there is to do, in one sentence. */
  goal: string
  ask: Line[]
  /** Where to find who asks, in a few words. */
  where: string
  /** What the guide says about it to somebody who does not know whom to ask: "Cô Út đang treo đèn một mình." */
  rumour: string
  /** What they say while it is not done yet. */
  remind: string
  thanks: Line[]
  craft: Craft
  thing: Thing
  /** What the button at each place says, and at the first one if that is something else. */
  prompt: string
  first?: string
  /** Where there is something to do, on the ground. `bring` starts at the first place, and `lead` ends at the last. */
  at: Vec3[]
  /** Where the water is, seen from the bank, for someone who fishes. */
  yaw?: number
}

export type TaskState = 'new' | 'active' | 'ready' | 'done'

const all = (task: Task) => 2 ** stepsOf(task).length - 1
/** The places that have to be seen to: a parcel is picked up at one and left at the others. */
export const stepsOf = ({ at }: Task) => at.map((_, i) => i)

export function taskState(task: Task, save: SaveData): TaskState {
  if (save.doneTaskIds.includes(task.id) || save.completedSketchIds.includes(task.sketchId)) return 'done'
  const seen = save.tasks[task.id]
  return seen === undefined ? 'new' : seen === all(task) ? 'ready' : 'active'
}
export const isStepDone = (task: Task, step: number, save: SaveData) => taskState(task, save) === 'done' || ((save.tasks[task.id] ?? 0) >> step & 1) === 1
export const stepsDone = (task: Task, save: SaveData) => stepsOf(task).filter((step) => isStepDone(task, step, save)).length

/** The places that can be worked at right now. What has an order goes one by one. */
export function openSteps(task: Task, save: SaveData): number[] {
  if (taskState(task, save) !== 'active') return []
  const left = stepsOf(task).filter((step) => !isStepDone(task, step, save))
  if (task.craft === 'lead') return left.slice(0, 1)
  return task.craft === 'bring' && left[0] === 0 ? [0] : left
}

/** Whether somebody still has to be helped before this page can be found. */
export const isLocked = (sketchId: string, tasks: readonly Task[], save: SaveData) => tasks.some((task) => task.sketchId === sketchId && taskState(task, save) !== 'done')

/** What the guide knows about the pages that are left: whom to help first, and where to go after that. */
export const hintsFor = (hints: Record<string, string>, tasks: readonly Task[], save: SaveData) => Object.keys(hints).filter((id) => !save.completedSketchIds.includes(id))
  .map((id) => (isLocked(id, tasks, save) ? tasks.find(({ sketchId }) => sketchId === id)!.rumour : hints[id]!))

/** What is being done with skill at the moment, by the game's clock. */
export interface Skill {
  task: Task
  step: number
  stage: 'cast' | 'wait' | 'bite' | 'reel' | 'caught' | 'beat'
  /** When this stage began. */
  since: number
  /** Good strokes so far, or how much of the line is in, 0 to 1. */
  gained: number
  /** How tight the line is, 0 to 1. */
  strain: number
  /** How the last try went, and how often there has been one. */
  last: 'good' | 'early' | 'late' | null
  tries: number
}
export const useSkill = create<{ skill: Skill | null }>(() => ({ skill: null }))
