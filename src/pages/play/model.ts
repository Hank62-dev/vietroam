import { create } from 'zustand'
import type { Action, Interactable } from '@/entities/interactable'
import { addPhoto } from '@/entities/photo'
import { playerView, type Travel } from '@/entities/player'
import { updateProgress, useProgress, type SaveData } from '@/entities/progress'
import { openJournal, openPhotoMode, readBoard, resetSession, useSession } from '@/entities/session'
import type { Shot } from '@/features/photo-mode'
import { controls } from '@/shared/lib/controls'
import { nhaTrang as region } from '@/widgets/region-nha-trang'

/** Time to enjoy the match before the journal opens. */
const REVEAL_AFTER_MS = 1500

/** What the last photo brought. */
export const usePhotoNews = create<{ news: { id: number; match: boolean; found: string[] } | null }>(() => ({ news: null }))

export const startPlace = ({ place }: SaveData): Travel => (place?.destinationId === region.id ? place : region.spots[0]!)

/** Things the player can use right now. */
export function openTargets({ hasJournal, completedSketchIds }: SaveData): Interactable[] {
  return [...region.boards, ...(hasJournal ? openSketches(completedSketchIds) : [region.journal])]
}
/** Those among them that are worth a pillar of light. */
export function guides({ hasJournal, completedSketchIds }: SaveData): Interactable[] {
  return hasJournal ? openSketches(completedSketchIds) : [region.journal]
}
const openSketches = (done: string[]) => region.sketches.filter(({ id }) => !done.includes(id)).map(region.sketchSpot)

export function act(action: Action) {
  if (action.type === 'read') readBoard(action.landmarkId)
  else if (action.type === 'photo') openPhotoMode()
  else {
    updateProgress(() => ({ hasJournal: true }))
    openJournal('sketches')
  }
}

export function recordShot({ image, thumbnail, landmarkIds, sketchId }: Shot) {
  const takenAt = Date.now(), known = useProgress.getState().save.discoveredLandmarkIds
  // randomUUID() only exists on https, and the game is also tried out over plain http on a phone.
  void addPhoto({ id: `${takenAt}-${Math.random().toString(36).slice(2, 8)}`, takenAt, destinationId: region.id, landmarkIds, sketchId, image, thumbnail })
  updateProgress(({ discoveredLandmarkIds, completedSketchIds }) => ({
    discoveredLandmarkIds: [...new Set([...discoveredLandmarkIds, ...landmarkIds])],
    completedSketchIds: sketchId ? [...new Set([...completedSketchIds, sketchId])] : completedSketchIds,
  }))
  usePhotoNews.setState({ news: { id: takenAt, match: sketchId !== null, found: region.landmarks.filter(({ id }) => landmarkIds.includes(id) && !known.includes(id)).map(({ name }) => name) } })
  if (sketchId) reveal = setTimeout(() => { if (['photo', 'walk'].includes(useSession.getState().mode)) openJournal('sketches', sketchId) }, REVEAL_AFTER_MS)
}

let reveal: ReturnType<typeof setTimeout> | undefined
/** Forgets what was about to happen, when the player leaves the game. */
export function endVisit() {
  clearTimeout(reveal)
  resetSession()
  usePhotoNews.setState({ news: null })
}

/** Remembers where the player is. Returns a function that stops. */
export function keepPlace() {
  let last = ''
  const save = () => {
    const position = playerView.safe.map((value) => Math.round(value * 100) / 100) as [number, number, number], key = position.join()
    if (key === last) return
    last = key
    updateProgress(() => ({ place: { destinationId: region.id, position, yaw: controls.yaw } }))
  }
  const onHide = () => { if (document.hidden) save() }
  const timer = setInterval(save, 4000)
  document.addEventListener('visibilitychange', onHide)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onHide)
    save()
  }
}
