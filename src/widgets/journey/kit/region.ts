import type { Interactable } from '@/entities/interactable'
import type { Line, Npc } from '@/entities/npc'
import type { Seat } from '@/entities/player'
import type { Sketch } from '@/entities/sketch'
import { hintsFor, type Task } from '@/entities/task'
import { mealSeats, takenHours } from '@/features/locals'
import type { SaveData } from '@/shared/config/save'
import { language, t } from '@/shared/i18n'
import type { Block, Edge, Ground, SoundMap, Vec3, WorldShape } from '@/shared/lib/world'
import { swellAt } from '@/shared/nature/lib/swell'
import { karst } from '@/shared/nature/models/karst'
import { trunks } from '@/shared/nature/lib/trunks'
import { floorsOf, groundOf, type Floors } from '@/shared/nature/lib/paving'
import type { Guide, PlacePlan, Stage } from './plan'

/** “Chú Hải” becomes “chú Hải” inside a sentence. */
const inSentence = (name: string) => (language() === 'vi' ? name[0]!.toLowerCase() + name.slice(1) : name)
export const them = (text: string): Line => ({ from: 'them', text })
export const me = (text: string): Line => ({ from: 'me', text })

function guideLines(destinationId: string, guideId: string, { hints, first, after, finish, later }: Guide, tasks: readonly Task[]) {
  return (save: SaveData): Line[] => {
    const { metNpcIds, stampIds } = save, missing = hintsFor(hints, tasks, save).map(them)
    if (stampIds.includes(destinationId)) return later
    if (!metNpcIds.includes(guideId)) return [...first, ...missing, ...after]
    return missing.length > 0 ? [them(t('Còn {0} tấm nữa nhỉ.', missing.length)), ...missing.slice(0, 2)] : finish
  }
}

/** Where to stand for a drawing, and what the camera sees from there. */
export const from = (stand: Vec3, yaw: number, pitch: number, fov: number, eye = 1.5): Pick<Sketch, 'stand' | 'shot'> => ({ stand, shot: { position: [stand[0], stand[1] + eye, stand[2]], yaw, pitch, fov } })

const edgeOf = ({ middle: [x, z], half }: Stage['land']['plan']): Edge => ({ x: [x - half + 5, x + half - 5], z: [z - half + 5, z + half - 5] })
/** What one can stand on and bump into. */
export function shapeOf({ land, blocks: built, grounds, karst: rocks, parts, plants = [] }: Stage): WorldShape {
  let everything: Block[] | undefined
  const blocks = [...built, ...plants.flatMap(({ spots, trunk }) => (trunk ? trunks(spots, trunk) : []))]
  let made: Ground[] | undefined, floors: Floors | undefined
  const make = () => [land.near(), land.around(), ...(rocks?.near ?? []).filter(({ solid }) => solid).map(({ towers, hollow }) => karst(towers, 'solid', hollow?.(3)))].map(groundOf).concat(grounds?.() ?? [])
  // Only when somebody goes there: it takes everything that is built.
  const floor = () => (floors ??= floorsOf(parts, land.height, blocks))
  return { get grounds() { return (made ??= make()) }, get paving() { return floor().paving }, get decks() { return floor().decks }, get blocks() { return (everything ??= [...blocks, ...parts.flatMap(({ posts }) => posts())]) }, edge: edgeOf(land.plan) }
}

/** Fills in everything that is the same at every destination. */
export function createRegion(plan: PlacePlan) {
  const { id, stage, spots, sketches, landmarks, guide, foods } = plan, { land } = stage, stops = stage.boats?.ferry?.stops, rail = !!stage.boats?.ferry?.rail, onSand = plan.onSand ?? (() => false)
  const people: Npc[] = [{ ...guide.npc, lines: guideLines(id, guide.npc.id, guide, plan.tasks ?? []) }, ...plan.people]
  const benches = plan.benches.map(({ at, yaw }): Seat => ({ position: at, yaw, taken: takenHours(stage.standers ?? [], at), view: { yaw: yaw + 0.55, pitch: 0.14, reach: 3.4 }, pack: [0.6, 0.47, 0.17] })).concat(plan.seats ?? []), tables = mealSeats(stage.tables ?? [])
  const targets: Interactable[] = [
    ...Object.entries(plan.boards).map(([landmarkId, { at }]): Interactable => ({ id: `board-${landmarkId}`, position: at, radius: 2.6, prompt: t('Đọc bảng giới thiệu'), action: { type: 'read', landmarkId } })),
    ...plan.counters,
    ...benches.map(({ position }, i): Interactable => ({ id: `bench-${i}`, position, radius: 2.2, prompt: t('Ngồi nghỉ'), action: { type: 'rest', seat: i } })),
    ...(stops ?? []).map(({ ashore }, i): Interactable => ({ id: `boat-${i}`, position: ashore.position, radius: 3.6, prompt: rail ? t('Lên tàu đi {0}', inSentence(stops![(i + 1) % stops!.length]!.name)) : t('Lên thuyền đi {0}', inSentence(stops![(i + 1) % stops!.length]!.name)), action: { type: 'sail', stop: i } })),
    ...people.filter(({ lines }) => lines).map(({ id: npcId, name, position }): Interactable => ({ id: `talk-${npcId}`, position, radius: 2.4, prompt: t('Nói chuyện với {0}', inSentence(name)), action: { type: 'talk', npcId } })),
  ]
  const sounds: SoundMap = {
    ground(x, y, z) {
      if (y < 0.05 && land.offShore(x, z) > 0) return 'water'
      if (y > land.height(x, z) + 0.07) return 'hard'
      return onSand(x, z) ? 'sand' : 'grass'
    },
    sea: (x, y, z) => 0.35 * Math.exp(-Math.max(-land.offShore(x, z), 0) / 14) * Math.exp(-Math.max(y - 3, 0) / 12),
    inside: () => false, ...plan.sounds,
  }
  return {
    id, name: plan.name, view: plan.view, title: plan.title, goals: plan.goals, arrival: plan.arrival, spots, landmarks, sketches, tasks: plan.tasks ?? [], foods, people, targets, benches, onSand, sounds, isLand: (x: number, z: number) => land.offShore(x, z) <= 0,
    lost: plan.lost, bike: plan.bike, canDrive: plan.canDrive ?? (() => false), hammockAt: plan.hammockAt ?? (() => null), swell: swellAt,
    boat: stops && { stops: [...stops], rail },
    quest: { destinationId: id, guideId: guide.npc.id, sketchIds: sketches.map((sketch) => sketch.id) },
    mealSeat: (foodId: string) => tables.find(({ mealId }) => mealId === foodId)!,
    refuge: (x: number, _: number, z: number) => spots.reduce((best, spot) => (Math.hypot(spot.position[0] - x, spot.position[2] - z) < Math.hypot(best.position[0] - x, best.position[2] - z) ? spot : best)),
    sketchSpot: (sketch: Sketch): Interactable => ({ id: `sketch-${sketch.id}`, position: sketch.stand, radius: 3.2, prompt: t('Giơ máy ảnh lên'), action: { type: 'photo' } }),
  }
}

/** Where one buys a dish. */
export const counter = (foodId: string, position: Vec3, prompt: string): Interactable => ({ id: `stall-${foodId}`, position, radius: 2.4, prompt, action: { type: 'taste', foodId } })
