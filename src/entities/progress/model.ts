import { create } from 'zustand'
import { db } from '@/shared/lib/db'
import type { SaveData } from '@/shared/config/save'
import { emptySave, readSave } from './save-data'

const SLOT = 'main'

interface Progress {
  loaded: boolean
  /** False when the browser refuses to store anything, for example in some private windows. */
  storable: boolean
  save: SaveData
}

export const useProgress = create<Progress>(() => ({ loaded: false, storable: true, save: emptySave() }))

/** Some browsers neither answer nor refuse. The game must start anyway. */
const PATIENCE_MS = 4000
const giveUp = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error('The browser storage does not answer')), PATIENCE_MS))

export async function loadProgress() {
  try {
    const stored = await Promise.race([db.saves.get(SLOT), giveUp()])
    useProgress.setState({ loaded: true, save: readSave(stored?.data) })
  } catch {
    useProgress.setState({ loaded: true, storable: false })
  }
}

// One write after the other, so that an older state can never land on top of a newer one.
let writing: Promise<unknown> = Promise.resolve()
function store() {
  // A save that could not be read must not be overwritten by a fresh one.
  if (!useProgress.getState().storable) return
  writing = writing
    .then(() => db.saves.put({ id: SLOT, data: useProgress.getState().save }))
    .catch(() => useProgress.setState({ storable: false }))
}

export function updateProgress(change: (save: SaveData) => Partial<SaveData>) {
  useProgress.setState(({ save }) => ({ save: { ...save, ...change(save) } }))
  store()
}

/** Asks the browser not to clean up the journey when it runs out of space. Some ask the player, so this waits until there is something worth keeping. */
export const askToKeep = () => void navigator.storage?.persist?.().catch(() => {})

/** Starts the story over. Photos stay in the album. */
export const resetProgress = () => updateProgress(emptySave)
