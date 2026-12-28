import { PLAYER } from '@/shared/config/player'
import { START_BAG, type SaveData } from '@/shared/config/save'

/** Places that version 2 coloured in at once. */
const MISCOUNTED = ['nha-trang', 'ha-long']
/** Just before sunrise, when a new journey starts. */
const FIRST_HOUR = 5.6

export const emptySave = (): SaveData => ({
  version: 3, hasJournal: false, discoveredLandmarkIds: [], completedSketchIds: [], metNpcIds: [], tastedFoodIds: [], stampIds: [], deliveredIds: [], replyId: null, tasks: {}, doneTaskIds: [], painted: {}, colours: {}, wonderIds: [], visitedSpotIds: [], bag: { ...START_BAG }, outfit: 'traveller', hour: FIRST_HOUR, place: null,
})

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const strings = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((item) => typeof item === 'string'))] : [])

function readPlace(value: unknown): SaveData['place'] {
  if (!isRecord(value) || typeof value.destinationId !== 'string' || !Array.isArray(value.position)) return null
  const [x, y, z] = value.position as unknown[]
  // An early version could store a place below the sand, where nobody can move.
  if (!isNumber(x) || !isNumber(y) || !isNumber(z) || y <= PLAYER.dryHeight) return null
  return { destinationId: value.destinationId, position: [x, y, z], yaw: isNumber(value.yaw) ? value.yaw : 0 }
}

/**
 * Makes a usable save out of whatever was stored: an older version, or a damaged one, keeps everything that can be read.
 * Version 1 had no people, food, stamps, zones or hour; they start out empty.
 * Version 2 took the first two places for fully coloured as soon as somebody set foot there. Without a stamp they are drawings again.
 */
export function readSave(stored: unknown): SaveData {
  const fresh = emptySave()
  if (!isRecord(stored)) return fresh
  const stampIds = strings(stored.stampIds), honest = (id: string) => (isNumber(stored.version) && stored.version >= 3) || stampIds.includes(id) || !MISCOUNTED.includes(id)
  return {
    version: 3,
    hasJournal: stored.hasJournal === true,
    discoveredLandmarkIds: strings(stored.discoveredLandmarkIds),
    completedSketchIds: strings(stored.completedSketchIds),
    metNpcIds: strings(stored.metNpcIds),
    tastedFoodIds: strings(stored.tastedFoodIds),
    stampIds,
    deliveredIds: strings(stored.deliveredIds),
    replyId: Number.isInteger(stored.replyId) && (stored.replyId as number) >= 0 ? (stored.replyId as number) : null,
    tasks: isRecord(stored.tasks) ? Object.fromEntries(Object.entries(stored.tasks).filter((entry): entry is [string, number] => Number.isInteger(entry[1]) && (entry[1] as number) >= 0)) : {},
    doneTaskIds: strings(stored.doneTaskIds),
    painted: isRecord(stored.painted) ? Object.fromEntries(Object.entries(stored.painted).filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].length < 1000 && honest(entry[0]))) : {},
    colours: isRecord(stored.colours) ? Object.fromEntries(Object.entries(stored.colours).filter((entry): entry is [string, number] => isNumber(entry[1]) && entry[1] >= 0 && entry[1] <= 100 && honest(entry[0]))) : {},
    wonderIds: strings(stored.wonderIds).filter(honest),
    visitedSpotIds: strings(stored.visitedSpotIds),
    bag: isRecord(stored.bag) ? Object.fromEntries(Object.entries(stored.bag).filter((entry): entry is [string, number] => isNumber(entry[1]) && entry[1] >= 0).map(([id, count]) => [id, Math.min(Math.floor(count), 99)])) : fresh.bag,
    outfit: typeof stored.outfit === 'string' ? stored.outfit : fresh.outfit,
    hour: isNumber(stored.hour) && stored.hour >= 0 && stored.hour < 24 ? stored.hour : fresh.hour,
    place: readPlace(stored.place),
  }
}
