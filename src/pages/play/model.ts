import { create } from 'zustand'
import type { Action, Interactable } from '@/entities/interactable'
import { addPhoto } from '@/entities/photo'
import { playerView, type Travel } from '@/entities/player'
import { askToKeep, updateProgress, useProgress, type SaveData } from '@/entities/progress'
import { questStep } from '@/entities/quest'
import { openJournal, openPhotoMode, openRest, openSubject, resetSession, resumeWalk, useSession } from '@/entities/session'
import { dayClock } from '@/entities/time-of-day'
import type { Shot } from '@/features/photo-mode'
import { endRide, waitForCabin } from '@/features/ride-cable-car'
import { t } from '@/shared/i18n'
import { controls } from '@/shared/lib/controls'
import { isWithin } from '@/shared/lib/hours'
import { playEffect } from '@/shared/lib/sound'
import { nhaTrang as region } from '@/widgets/region-nha-trang'

/** Time to enjoy the match before the journal opens. */
const REVEAL_AFTER_MS = 1500

/** Short news at the bottom of the screen: what the last photo brought, or why something is not possible now. */
export const useNews = create<{ news: { id: number; text: string; good: boolean } | null }>(() => ({ news: null }))
const tell = (text: string, good = false) => useNews.setState({ news: { id: performance.now(), text, good } })

const add = (list: string[], ...ids: string[]) => [...new Set([...list, ...ids])]

export const startPlace = ({ place }: SaveData): Travel => (place?.destinationId === region.id ? place : region.spots[0]!)

const openSketches = ({ completedSketchIds }: SaveData) => region.sketches.filter(({ id }) => !completedSketchIds.includes(id)).map(region.sketchSpot)
const guide = region.targets.find(({ action }) => action.type === 'talk' && action.npcId === region.quest.guideId)!

/** Things the player can use right now. */
export const openTargets = (save: SaveData): Interactable[] => [...region.targets, ...(save.hasJournal ? openSketches(save) : [region.journal])]

/** Those worth a pillar of light: the next steps of the story. */
export function guides(save: SaveData): Interactable[] {
  switch (questStep(region.quest, save)) {
    case 'find-journal': return [region.journal]
    case 'meet-guide': case 'return': return [guide]
    case 'sketches': return openSketches(save)
    case 'done': return []
  }
}

/** What to do next, in one sentence. */
export function goal(save: SaveData): string {
  const { sketches } = region
  switch (questStep(region.quest, save)) {
    case 'find-journal': return t('Có một cuốn sổ cũ trên thùng gỗ gần mép nước.')
    case 'meet-guide': return t('Hỏi bác ngư dân bên mấy chiếc thuyền xem cuốn sổ này của ai.')
    case 'sketches': return t('Đã tô màu {0}/{1} trang ký họa. Đi theo những cột sáng để tìm góc vẽ của ông.', save.completedSketchIds.length, sketches.length)
    case 'return': return t('Ba tranh đã đủ màu. Quay lại bãi biển gặp bác Tư.')
    case 'done': return t('Đã nhận con dấu Nha Trang. Cứ thong thả dạo chơi.')
  }
}

export function act(action: Action) {
  switch (action.type) {
    case 'take-journal':
      updateProgress(() => ({ hasJournal: true }))
      askToKeep()
      return openJournal('sketches')
    case 'photo': return openPhotoMode()
    case 'read': return openSubject('reading', action.landmarkId)
    case 'talk': return openSubject('talking', action.npcId)
    case 'rest':
      playerView.seat = region.benches[action.seat]!
      return openRest()
    case 'board': return waitForCabin(action.station)
    case 'taste': {
      const { hours } = region.foods.find(({ id }) => id === action.foodId)!
      if (hours && !isWithin(dayClock.hour, hours)) return tell(t('Quầy này mở từ {0} giờ. Chợ đêm lên đèn rồi hãy quay lại.', hours[0]))
      updateProgress(({ tastedFoodIds }) => ({ tastedFoodIds: add(tastedFoodIds, action.foodId) }))
      playerView.seat = region.mealSeat(action.foodId)
      return openSubject('tasting', action.foodId)
    }
  }
}

/** Up from the bench. Otherwise the player stays there until walking off. */
export function standUp() {
  playerView.seat = null
  resumeWalk()
}

/** Someone has said all there was to say. */
export function endTalk(npcId: string) {
  resumeWalk()
  const { save } = useProgress.getState()
  if (npcId !== region.quest.guideId || !save.hasJournal) return
  const finished = questStep(region.quest, save) === 'return'
  updateProgress(({ metNpcIds, stampIds }) => ({ metNpcIds: add(metNpcIds, npcId), stampIds: finished ? add(stampIds, region.id) : stampIds }))
  if (finished) openJournal('map', region.id)
}

export function recordShot({ image, thumbnail, landmarkIds, sketchId }: Shot) {
  const takenAt = Date.now(), known = useProgress.getState().save.discoveredLandmarkIds
  // randomUUID() only exists on https, and the game is also tried out over plain http on a phone.
  void addPhoto({ id: `${takenAt}-${Math.random().toString(36).slice(2, 8)}`, takenAt, destinationId: region.id, landmarkIds, sketchId, image, thumbnail })
  updateProgress(({ discoveredLandmarkIds, completedSketchIds }) => ({
    discoveredLandmarkIds: add(discoveredLandmarkIds, ...landmarkIds),
    completedSketchIds: sketchId ? add(completedSketchIds, sketchId) : completedSketchIds,
  }))
  const found = region.landmarks.filter(({ id }) => landmarkIds.includes(id) && !known.includes(id)).map(({ name }) => name)
  if (sketchId) {
    tell(t('Trùng khớp với góc vẽ của ông!'), true)
    playEffect('match')
  } else tell(found.length > 0 ? t('Ghi vào sổ: {0}', found.join(', ')) : t('Đã cất vào album'))
  if (sketchId) reveal = setTimeout(() => { if (['photo', 'walk'].includes(useSession.getState().mode)) openJournal('sketches', sketchId) }, REVEAL_AFTER_MS)
}

export function visit(spotId: string) {
  if (!useProgress.getState().save.visitedSpotIds.includes(spotId)) updateProgress(({ visitedSpotIds }) => ({ visitedSpotIds: add(visitedSpotIds, spotId) }))
}

let reveal: ReturnType<typeof setTimeout> | undefined
/** Forgets what was about to happen, when the player leaves the game. */
export function endVisit() {
  clearTimeout(reveal)
  endRide()
  playerView.seat = null
  resetSession()
  useNews.setState({ news: null })
}

/** Remembers where the player is and what time it is. Returns a function that stops. */
export function keepPlace() {
  let last = ''
  playerView.safe = null                                            // the scene may take longer to load than this
  const save = () => {
    if (!playerView.safe) return
    const position = playerView.safe.map((value) => Math.round(value * 100) / 100) as [number, number, number], hour = Math.round(dayClock.hour * 100) / 100, key = `${position.join()} ${hour}`
    if (key === last) return
    last = key
    updateProgress(() => ({ place: { destinationId: region.id, position, yaw: controls.yaw }, hour }))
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
