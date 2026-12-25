import type { Vec3 } from '@/shared/lib/world'

export interface SaveData {
  version: 1
  hasJournal: boolean
  discoveredLandmarkIds: string[]
  completedSketchIds: string[]
  /** Last dry place the player stood on. */
  place: { destinationId: string; position: Vec3; yaw: number } | null
}

export const emptySave = (): SaveData => ({ version: 1, hasJournal: false, discoveredLandmarkIds: [], completedSketchIds: [], place: null })

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const strings = (value: unknown) => (Array.isArray(value) ? [...new Set(value.filter((item) => typeof item === 'string'))] : [])

function readPlace(value: unknown): SaveData['place'] {
  if (!isRecord(value) || typeof value.destinationId !== 'string' || !Array.isArray(value.position)) return null
  const [x, y, z] = value.position as unknown[]
  if (!isNumber(x) || !isNumber(y) || !isNumber(z)) return null
  return { destinationId: value.destinationId, position: [x, y, z], yaw: isNumber(value.yaw) ? value.yaw : 0 }
}

/** Makes a usable save out of whatever was stored: an older version, or a damaged one, keeps everything that can be read. */
export function readSave(stored: unknown): SaveData {
  if (!isRecord(stored)) return emptySave()
  return {
    version: 1,
    hasJournal: stored.hasJournal === true,
    discoveredLandmarkIds: strings(stored.discoveredLandmarkIds),
    completedSketchIds: strings(stored.completedSketchIds),
    place: readPlace(stored.place),
  }
}
