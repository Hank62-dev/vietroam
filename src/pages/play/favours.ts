import { strokesOf } from '@/entities/character'
import { useProgress, updateProgress, type SaveData } from '@/entities/progress'
import type { Interactable } from '@/entities/interactable'
import type { Line, Npc } from '@/entities/npc'
import { parcelFor, parcelFrom, type Parcel } from '@/entities/parcel'
import { playerView, type Deed } from '@/entities/player'
import { questStep } from '@/entities/quest'
import { isLocked, isStepDone, openSteps, stepsDone, stepsOf, taskState, type Task } from '@/entities/task'
import { dayClock } from '@/entities/time-of-day'
import { beginSkill } from '@/features/do-task'
import { HELPED } from '@/shared/config/debug'
import { language, t } from '@/shared/i18n'
import { playEffect, type Effect } from '@/shared/lib/sound'
import { strikeGong } from '@/shared/lib/sound/gong'
import type { Vec3 } from '@/shared/lib/world'
import { region as currentRegion } from './region'
import { chat } from './small-talk'

const region = currentRegion(), tasks = HELPED ? [] : region.tasks

const add = (list: string[], ...ids: string[]) => [...new Set([...list, ...ids])]
const them = (text: string): Line => ({ from: 'them', text })
const giverOf = ({ giverId }: Task) => region.people.find(({ id }) => id === giverId)!
/** People only ask somebody who has shown the notebook to the guide. */
const isKnown = (save: SaveData) => questStep(region.quest, save) !== 'meet-guide'

/** The pages that can be looked for now. */
export const openSketches = (save: SaveData) => region.sketches.filter(({ id }) => !save.completedSketchIds.includes(id) && !isLocked(id, tasks, save))
/** The pages the camera knows: not those that somebody still has to show the way to. */
export const knownSketches = (save: SaveData) => region.sketches.filter(({ id }) => !isLocked(id, tasks, save))

/** Everything there is to do for somebody. */
export const workTargets = (save: SaveData): Interactable[] => tasks.flatMap((task) => openSteps(task, save).map((step): Interactable => ({
  id: `work-${task.id}-${step}`, position: task.at[step]!, radius: task.craft === 'lead' && step === 0 ? 3 : 2.1, prompt: (step === 0 && task.first) || task.prompt, action: { type: 'work', taskId: task.id, step },
})))

/** Where a pillar of light should stand for these: over somebody who waits, or over the work that is left. */
export function taskLights(save: SaveData): Interactable[] {
  return tasks.flatMap((task) => {
    const state = taskState(task, save), person = (): Interactable => ({ id: `giver-${task.id}`, position: giverOf(task).position, radius: 2, prompt: task.title, action: { type: 'talk', npcId: task.giverId } })
    if (state === 'done') return []
    return state === 'active' ? workTargets(save).filter(({ action }) => action.type === 'work' && action.taskId === task.id) : [person()]
  })
}

/** Where to go for a page of the journal: to who has to be asked or thanked, or to the work itself. Nothing if only the drawing is left. */
export function stepTargets(sketchId: string, save: SaveData): Interactable[] {
  const task = tasks.find((one) => one.sketchId === sketchId)
  return task ? taskLights(save).filter(({ id }) => id === `giver-${task.id}` || id.startsWith(`work-${task.id}-`)) : []
}

export interface Favour { id: string; title: string; now: string; done: number; all: number }
/** The list on the screen: what people here are waiting for. */
export function favours(save: SaveData): Favour[] {
  if (questStep(region.quest, save) !== 'sketches') return []
  return region.sketches.filter(({ id }) => !save.completedSketchIds.includes(id)).flatMap(({ id, title, place }): Favour[] => {
    const task = tasks.find(({ sketchId }) => sketchId === id)
    if (!task || taskState(task, save) === 'done') return [{ id, title: t('Tìm góc vẽ “{0}”', title), now: place, done: 0, all: 0 }]
    const { name } = giverOf(task), all = stepsOf(task).length, state = taskState(task, save)
    if (state === 'new') return [{ id, title: t('Hỏi chuyện {0}', inSentence(name)), now: task.where, done: 0, all }]
    return [{ id, title: task.title, now: state === 'ready' ? t('Việc đã tròn, về gặp {0} nhé.', inSentence(name)) : task.goal, done: stepsDone(task, save), all }]
  })
}
/** Those named with what one calls them; Ama Kông Lai and Dính stay as they are. */
export const inSentence = (name: string) => (language() === 'vi' && /^(Bác|Cô|Chú|Chị|Anh|Ông|Bà|Dì|Mệ|O|Ngoại)\s/.test(name) ? name[0]!.toLowerCase() + name.slice(1) : name)

/** What this person is waiting for, if the player has brought it: only the keeper of the seal gets parcels, and not before one has met, or while the seal itself is due. */
export function expected(npcId: string, save: SaveData): Parcel | undefined {
  const step = questStep(region.quest, save)
  return npcId === region.quest.guideId && (step === 'sketches' || step === 'done') ? parcelFor(region.id, save) : undefined
}

/** What somebody has to say today. */
export function linesOf(person: Npc, save: SaveData): Line[] {
  const task = tasks.find(({ giverId, id }) => giverId === person.id && !save.doneTaskIds.includes(id) && taskState(tasks.find((other) => other.id === id)!, save) !== 'done'), own = person.lines?.(save) ?? [], parcel = expected(person.id, save)
  if (parcel) return parcel.thanks
  if (person.id === region.quest.guideId && questStep(region.quest, save) === 'return') return [...own, ...(parcelFrom(region.id)?.give ?? [])]
  if (!task || !isKnown(save)) return person.id === region.quest.guideId && isKnown(save) && questStep(region.quest, save) !== 'return' ? chat(region.id, dayClock.hour, own) : own
  switch (taskState(task, save)) {
    case 'new': return task.ask
    case 'active': return [them(task.remind)]
    default: return task.thanks
  }
}

/** After talking: a favour begins, or is over and the page is found. Returns the news of it. */
export function settleTalk(npcId: string): string | null {
  const { save } = useProgress.getState(), task = tasks.find((one) => one.giverId === npcId && taskState(one, save) !== 'done')
  if (!task || !isKnown(save)) return null
  const state = taskState(task, save)
  if (state === 'new') {
    updateProgress(({ tasks: known }) => ({ tasks: { ...known, [task.id]: 0 } }))
    return t('Việc mới: {0}', task.title)
  }
  if (state !== 'ready') return null
  updateProgress(({ doneTaskIds }) => ({ doneTaskIds: add(doneTaskIds, task.id) }))
  playEffect('match')
  return t('Đã biết đường tới góc vẽ “{0}”. Đi theo cột sáng, ký ức đang đợi nhé.', region.sketches.find(({ id }) => id === task.sketchId)!.title)
}

interface Move { act: Deed['act']; holding: string | null; seconds: number; reach: number; effect?: Effect; at?: number[] }
/** How each thing is really done: a tree needs a hole, then the tree, then water. */
const MOVES: Partial<Record<Task['craft'], (task: Task) => Move[]>> = {
  plant: ({ thing }) => (thing === 'sapling'
    ? [{ act: 'dig', holding: 'cuoc', reach: 1.12, effect: 'dig', ...strokesOf('dig', 3) }, { act: 'plant', holding: 'seedling', seconds: 2.6, reach: 0.62, effect: 'press', at: [0.55, 1.85] }, { act: 'pour', holding: 'can', seconds: 2.6, reach: 0.78, effect: 'pour', at: [0.4] }]
    : [{ act: 'plant', holding: 'seedling', seconds: 5.2, reach: 0.6, effect: 'press', at: [0.55, 1.85, 3.15, 4.45] }]),
  water: ({ thing }) => [{ act: 'pour', holding: thing === 'vat' ? 'jug' : 'can', seconds: 3.4, reach: 0.85, effect: 'pour', at: [0.4] }],
  pick: () => [{ act: 'pick', holding: null, seconds: 5.2, reach: 0.72, effect: 'rustle', at: [0.3, 1.15, 2, 2.9, 3.75, 4.6] }],
  gather: () => [{ act: 'gather', holding: null, seconds: 2.6, reach: 0.6, effect: 'rustle', at: [0.6, 1.9] }],
  hang: ({ thing }) => [{ act: 'gather', holding: null, seconds: 1.1, reach: 0.6 }, { act: 'hang', holding: thing, seconds: 2.4, reach: 0.42, effect: 'dial', at: [1.3, 2] }],
  bring: () => [{ act: 'gather', holding: null, seconds: 1.3, reach: 0.65, effect: 'rustle', at: [0.6] }],
  lead: () => [{ act: 'gather', holding: null, seconds: 1.3, reach: 0.9, effect: 'bleat', at: [0.3] }],
}

/** One thing after the other, for as long as nothing interrupts it. */
function perform([move, ...rest]: Move[], [x, , z]: Vec3, onDone: () => void) {
  if (!move) return onDone()
  const { act, holding, seconds, reach, effect, at = [] } = move, deed: Deed = { act, holding, seconds, spent: 0, at: { x, z, reach }, onDone: () => perform(rest, [x, 0, z], onDone) }
  playerView.seat = null
  playerView.deed = deed
  if (effect) for (const moment of at) setTimeout(() => { if (playerView.deed === deed) playEffect(effect) }, moment * 1000)
}

/** Rolls up the sleeves. */
export function work(taskId: string, step: number, tell: (text: string, good?: boolean) => void) {
  const task = tasks.find(({ id }) => id === taskId)
  if (!task || playerView.deed) return
  const place = task.at[step]!, finish = () => {
    if (isStepDone(task, step, useProgress.getState().save)) return
    updateProgress(({ tasks: known }) => ({ tasks: { ...known, [task.id]: (known[task.id] ?? 0) | (1 << step) } }))
    const { save } = useProgress.getState(), done = stepsDone(task, save), all = stepsOf(task).length
    tell(done === all ? t('Trọn vẹn rồi! {0} đang đợi bạn về.', inSentence(giverOf(task).name)) : `${task.title}: ${done}/${all}`, done === all)
  }
  if (task.craft === 'fish' || task.craft === 'beat') {
    const yaw = task.yaw ?? 0, fishing = task.craft === 'fish'
    playerView.seat = null
    playerView.deed = {
      act: task.craft, holding: fishing ? 'rod' : task.thing === 'forge' ? 'hammer' : task.thing === 'stones' || task.thing === 'gongs' ? 'mallet' : null, seconds: Infinity, spent: 0, onDone: () => {}, beat: 9,
      at: fishing ? { x: place[0] - Math.sin(yaw) * 5, z: place[2] - Math.cos(yaw) * 5, reach: 5 } : { x: place[0], z: place[2], reach: 0.78 },
    }
    return beginSkill(task, step, finish, task.thing === 'gongs' ? (stroke) => strikeGong([98, 131, 147, 196, 131][stroke % 5]!, 0) : undefined)
  }
  perform(MOVES[task.craft]!(task), place, finish)
}

/** What is in the arms while walking. */
export const loadOf = (save: SaveData) => (tasks.some((task) => task.craft === 'bring' && taskState(task, save) === 'active' && isStepDone(task, 0, save)) ? 'parcel' : null)
