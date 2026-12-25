import type { SaveData } from '@/shared/config/save'
import { readSave } from './save-data'

const APP = 'vietroam'

/** The journey as a text that can be kept in a file. Photos are not part of it. */
export const writeBackup = (save: SaveData) => JSON.stringify({ app: APP, save }, null, 2)

/** Returns null when the file is something else. */
export function readBackup(text: string): SaveData | null {
  try {
    const file = JSON.parse(text) as { app?: unknown; save?: unknown } | null
    return file?.app === APP && typeof file.save === 'object' && file.save !== null ? readSave(file.save) : null
  } catch {
    return null
  }
}
