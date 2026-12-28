import { useProgress, type SaveData } from '@/entities/progress'
import { questStep } from '@/entities/quest'
import { DESTINATIONS } from '@/shared/config/destinations'
import type { Interactable } from '@/entities/interactable'
import { playerView } from '@/entities/player'
import { create } from 'zustand'
import { endWay, leadTo, useWay, type Goal } from '@/features/navigate'
import { t } from '@/shared/i18n'
import type { Pin } from '@/widgets/area-map'
import type { Vec3 } from '@/shared/lib/world'
import { expected, favours, inSentence, openSketches, stepTargets } from './favours'
import { goal, guide as keeper, guides } from './model'
import { region } from './region'

const here = region()

/** One thing to do next, and the places where it can be done. */
export interface Step { id: string; title: string; now: string; done: number; all: number; targets: Interactable[]; drawing: boolean }

export function stepsOf(save: SaveData): Step[] {
  const step = questStep(here.quest, save)
  const parcel = expected(here.quest.guideId, save)
  const brought: Step[] = parcel ? [{ id: 'parcel', title: t('Trao quà cho {0}', inSentence(here.people.find(({ id }) => id === here.quest.guideId)!.name)), now: t('{0}, từ {1} gởi tới. Trao tận tay để nghe thêm một chuyện về ông.', parcel.thing, DESTINATIONS.find(({ id }) => id === parcel.from)!.name), done: 0, all: 0, targets: [keeper], drawing: false }] : []
  if (step === 'done') return brought
  if (step !== 'sketches') return [{ id: step, title: t('Gặp {0}', inSentence(here.people.find(({ id }) => id === here.quest.guideId)!.name)), now: goal(save), done: 0, all: 0, targets: guides(save), drawing: false }]
  return [...brought, ...favours(save).map((favour): Step => {
    const work = stepTargets(favour.id, save), drawing = work.length === 0
    return { ...favour, targets: drawing ? openSketches(save).filter(({ id }) => id === favour.id).map(here.sketchSpot) : work, drawing }
  }).filter(({ targets }) => targets.length > 0)]
}

/** What the player has chosen on the map: a step, or some other place. Without a choice the nearest step is as good as any. */
const useChoice = create<{ step: string | null; pin: Goal | null }>(() => ({ step: null, pin: null }))

const away = ([x, , z]: Vec3) => Math.hypot(x - playerView.position.x, z - playerView.position.z)
const nearest = (targets: readonly Interactable[]) => targets.reduce((best, one) => (away(one.position) < away(best.position) ? one : best))

/** Points the way to what comes next. Called whenever something has been done or chosen. */
export function guide() {
  const steps = stepsOf(useProgress.getState().save), { step, pin } = useChoice.getState()
  if (pin) return leadTo(pin)
  const chosen = steps.find(({ id }) => id === step) ?? (steps.length ? steps.reduce((best, one) => (away(nearest(one.targets).position) < away(nearest(best.targets).position) ? one : best)) : null)
  if (!chosen) return leadTo(null)
  if (chosen.id !== step) useChoice.setState({ step: chosen.id })
  const target = nearest(chosen.targets), { goal } = useWay.getState()
  // Among several of the same kind, the one somebody is on the way to stays the goal.
  if (goal && chosen.targets.some(({ id }) => id === goal.id)) return
  leadTo({ id: target.id, name: chosen.title, position: target.position, radius: target.radius * 0.8 })
}
export const useTracked = () => useChoice((state) => (state.pin ? null : state.step))
export function chooseStep(id: string) { useChoice.setState({ step: id, pin: null }); leadTo(null); guide() }
export function choosePin(pin: Pin) { if (pin.stepId) return chooseStep(pin.stepId); useChoice.setState({ pin: { id: pin.id, name: pin.name, position: pin.position, radius: pin.radius } }); guide() }
/** Back to the story, once one has seen what one wanted to see. */
export function dropPin() { if (useChoice.getState().pin) { useChoice.setState({ pin: null }); leadTo(null); guide() } }
export function endGuidance() { useChoice.setState({ step: null, pin: null }); endWay() }

/** Everything the map of this place can show. */
export function pinsOf(save: SaveData, visited: readonly string[]): Pin[] {
  const steps = stepsOf(save).map(({ id, title, now, targets, drawing }): Pin => {
    const { position, radius } = nearest(targets)
    return { id: `step-${id}`, stepId: id, kind: drawing ? 'sketch' : 'task', name: title, detail: now, position, radius: radius * 0.8 }
  })
  const by = (type: Interactable['action']['type']) => here.targets.filter(({ action }) => action.type === type)
  const boards = by('read').flatMap(({ id, position, radius, action }): Pin[] => {
    const landmark = action.type === 'read' && here.landmarks.find((one) => one.id === action.landmarkId)
    return landmark ? [{ id, kind: 'landmark', name: landmark.name, detail: firstSentence(landmark.description), position, radius: radius * 0.8 }] : []
  })
  const stalls = by('taste').flatMap(({ id, position, radius, action }): Pin[] => {
    const food = action.type === 'taste' && here.foods.find((one) => one.id === action.foodId)
    return food ? [{ id, kind: 'food', name: food.name, detail: firstSentence(food.description) + (food.hours ? ` ${t('Bán từ {0} giờ.', food.hours[0])}` : ''), position, radius: radius * 0.8 }] : []
  })
  const rides = [...by('sail'), ...by('board')].map(({ id, position, radius, action, prompt }): Pin => {
    const name = action.type === 'sail' ? here.boat!.stops[action.stop]!.name : action.type === 'board' ? here.cable!.platforms[action.station]!.name : ''
    return { id, kind: 'ride', name: name[0]!.toUpperCase() + name.slice(1), detail: prompt, position, radius: radius * 0.8 }
  })
  const areas = here.spots.map(({ id, name, position, yaw }): Pin => ({ id, kind: 'area', name, detail: '', position, radius: 3, travel: visited.includes(id) ? { position, yaw } : undefined }))
  return [...steps, ...boards, ...stalls, ...rides, ...areas]
}
const firstSentence = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text
