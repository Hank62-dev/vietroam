import { create } from 'zustand'
import type { Action, Interactable } from '@/entities/interactable'
import { loadPerson, outfitOf, strokesOf, type OutfitId } from '@/entities/character'
import { change, clearCamp, countOf, ITEMS, useCamp, type Hammock, type ItemId } from '@/entities/item'
import { addPhoto } from '@/entities/photo'
import { besideBench, bike, coracle, parkBike, playerView, stoolBehind, type Deed, type Seat, type Travel } from '@/entities/player'
import { askToKeep, updateProgress, useProgress, type SaveData } from '@/entities/progress'
import { questStep } from '@/entities/quest'
import { nearestSketch } from '@/entities/sketch'
import { openJournal, openMap, openPhotoMode, openRest, openSubject, resetSession, resumeWalk, useSession } from '@/entities/session'
import { dayClock } from '@/entities/time-of-day'
import { endSkill } from '@/features/do-task'
import { FLOAT_HOURS, launch } from '@/features/float-lantern'
import type { Shot } from '@/features/photo-mode'
import { aboardBoat, boardBoat, endBoat } from '@/features/ride-boat'
import { endFair, startFair, useFair } from '@/features/ride-fair'
import { endRide, useRide, waitForCabin } from '@/features/ride-cable-car'
import { t } from '@/shared/i18n'
import { gameClock } from '@/shared/lib/game-clock'
import { controls } from '@/shared/lib/controls'
import { isWithin } from '@/shared/lib/hours'
import { playEffect } from '@/shared/lib/sound'
import { beyond, type WorldShape } from '@/shared/lib/world'
import { strikeGong } from '@/shared/lib/sound/gong'
import { expected, openSketches, settleTalk, taskLights, work, workTargets } from './favours'
import { region as currentRegion } from './region'

// This file is only fetched once the region is there.
const region = currentRegion()

/** Time to enjoy the match before the journal opens. */
const REVEAL_AFTER_MS = 1500

/** Short news at the bottom of the screen: what the last photo brought, or why something is not possible now. */
export const useNews = create<{ news: { id: number; text: string; good: boolean } | null }>(() => ({ news: null }))
export const tell = (text: string, good = false) => useNews.setState({ news: { id: performance.now(), text, good } })

export const tellRescue = () => tell(t('Có chiếc ghe đi ngang, dịu dàng kéo bạn vào bờ.'))

/** At the end of a flight. */
export const tellFlight = (metres: number, wet: boolean) => tell(wet ? t('Bạn vừa bay {0} mét rồi đáp vào giữa mắt hồ. Ướt hết áo, mà lòng thì ráo hoảnh.', Math.round(metres / 10) * 10) : metres < 60 ? t('Chân lại chạm đất rồi. Leo lên lần nữa đi, gió vẫn còn chờ.') : t('Bạn vừa bay {0} mét, nhẹ như một cánh dã quỳ. Đất đỏ đón chân bạn về.', Math.round(metres / 10) * 10), true)

/** At the foot of a dune. */
export const tellSlide = (metres: number, wet: boolean) => tell(wet ? t('Ván trôi thẳng xuống nước. Cát trong tóc, muối trên môi, đủ cả một mùa hè.') : metres < 18 ? t('Mới trôi một đoạn ngắn. Phủi cát, leo lên lại, đồi vẫn nằm đó chờ bạn.') : t('Bạn vừa trôi {0} mét trên lưng đồi cát. Gió đang xóa vết ván, chỉ còn tiếng cười là giữ lại.', Math.round(metres)), true)

export const tellEdge = () => tell(t('Nét chì của ông dừng ở đây. Phía ngoài còn là khoảng trời chưa kể, mình quay lại nha.'))

const add = (list: string[], ...ids: string[]) => [...new Set([...list, ...ids])]

/** An has found the notebook at home and brings it along. */
export function bringJournal() {
  if (useProgress.getState().save.hasJournal) return
  updateProgress(() => ({ hasJournal: true }))
  askToKeep()
}

const { edge }: WorldShape = region.shape
export const startPlace = ({ place }: SaveData): Travel => (place?.destinationId !== region.id ? region.spots[0]! : region.lost(...place.position) || (edge && beyond(edge, place.position[0], place.position[2])) ? region.refuge(...place.position) : place)

const sketchSpots = (save: SaveData) => openSketches(save).map(region.sketchSpot)
export const guide = region.targets.find(({ action }) => action.type === 'talk' && action.npcId === region.quest.guideId)!

/** Things the player can use right now. */
export const openTargets = (save: SaveData, hammock: Hammock | null = null): Interactable[] => [...region.targets, ...(hammock ? [{ id: 'hammock', position: hammock.middle, radius: 2.4, prompt: t('Nằm võng'), action: { type: 'hammock' } } satisfies Interactable] : []), ...(bike.position[1] > -20 ? [{ id: 'bike', position: bike.position, radius: 2.2, prompt: t('Lên xe máy'), action: { type: 'ride' } } satisfies Interactable] : []), ...sketchSpots(save), ...workTargets(save)]

/** Those worth a pillar of light: the next steps of the story. */
export function guides(save: SaveData): Interactable[] {
  switch (questStep(region.quest, save)) {
    case 'meet-guide': case 'return': return [guide]
    case 'sketches': return [...sketchSpots(save), ...taskLights(save)]
    case 'done': return []
  }
}

/** What to do next, in one sentence. */
export function goal(save: SaveData): string {
  const { sketches } = region
  switch (questStep(region.quest, save)) {
    case 'meet-guide': return region.goals.meet
    case 'sketches': return t('Đã tô màu {0}/{1} trang ký họa. Giúp người ở đây một tay, họ sẽ mở lòng chỉ cho bạn chỗ ông từng ngồi.', sketches.filter(({ id }) => save.completedSketchIds.includes(id)).length, sketches.length)
    case 'return': return region.goals.back
    case 'done': return region.goals.done
  }
}

const isTaken = ({ taken }: Seat) => !!taken && isWithin(dayClock.hour, taken)
const freeSeat = (seat: Seat) => (isTaken(seat) ? besideBench(seat) : seat)

export function act(action: Action) {
  switch (action.type) {
    case 'photo': return openPhotoMode()
    case 'read': return openSubject('reading', action.landmarkId)
    case 'talk': return openSubject('talking', action.npcId)
    case 'work': return work(action.taskId, action.step, tell)
    case 'rest':
      playerView.seat = freeSeat(region.benches[action.seat]!)
      return openRest()
    case 'ride':
      playerView.seat = null
      playerView.riding = true
      return
    case 'hammock': return lieDown()
    case 'glide':
      playerView.seat = null
      playerView.gliding = { yaw: action.yaw, high: 0, far: 0 }
      return
    case 'sled':
      playerView.seat = null
      playerView.sledding = { yaw: action.yaw, speed: 0, far: 0 }
      return
    case 'fair': return startFair(action.ride)
    case 'sail': return boardBoat(action.stop, region.boat!.stops.length)
    case 'float':
      if (!isWithin(dayClock.hour, FLOAT_HOURS)) return tell(t('Chờ trời tối đã. Hoa đăng chỉ đẹp khi có đêm để thắp.'))
      return start('light', 'bat-lua', 2.6, () => { launch(...action.at); tell(t('Hoa đăng trôi xuôi dòng sông, mang theo một chút ánh sáng của bạn. Nhớ ước một điều nhé.'), true) }, { effect: 'flick', at: [0.9, 1.7] })
    case 'strike':
      for (const [i, pitch] of [98, 147, 131, 196].entries()) strikeGong(pitch, i * 0.55)
      return tell(t('Tiếng chiêng ngân dài, lan ra tới tận bìa rừng, chạm vào những vì sao.'), true)
    case 'take': {
      const { bag } = useProgress.getState().save, wanted = action.itemIds as ItemId[]
      if (wanted.every((id) => change(bag, id, 1)[id] === bag[id])) return tell(t('Giỏ đồ đầy rồi, ăn uống bớt đã.'))
      updateProgress((save) => ({ bag: wanted.reduce((all, id) => change(all, id, 1), save.bag) }))
      return tell(t('Đã bỏ vào giỏ: {0}', ITEMS.filter(({ id }) => wanted.includes(id)).map(({ name }) => inSentence(name)).join(', ')))
    }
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

const DIGGING = strokesOf('dig', 3), CHOPPING = strokesOf('chop', 3)
const inSentence = (name: string) => name[0]!.toLowerCase() + name.slice(1)
const spend = (id: ItemId, by: number) => updateProgress(({ bag }) => ({ bag: change(bag, id, by) }))

/** Does something on the spot, with a sound at certain moments. */
function start(act: Deed['act'], holding: string, seconds: number, onDone: () => void, sound?: { effect: Parameters<typeof playEffect>[0]; at: number[] }) {
  playerView.seat = null
  playerView.deed = { act, holding, seconds, spent: 0, onDone }
  const deed = playerView.deed
  for (const at of sound?.at ?? []) setTimeout(() => { if (playerView.deed === deed) playEffect(sound!.effect) }, at * 1000)
}
/** A place on the ground in front of the player. */
const ahead = (far: number): [number, number, number] => { const { x, y, z } = playerView.position; return [x - Math.sin(playerView.facing) * far, y, z - Math.cos(playerView.facing) * far] }

function lieDown() {
  const { hammock } = useCamp.getState()
  if (!hammock) return
  const { middle, yaw } = hammock
  playerView.seat = { position: middle, yaw, lie: true, view: { yaw: yaw + 0.55, pitch: 0.34, reach: 3.6 }, pack: [1.1, 0, 0.5] }
  openRest()
}

/** Changes clothes. The old ones stay on until the new ones are there. */
export async function wear(id: OutfitId) {
  await loadPerson(outfitOf(id).look)
  updateProgress(() => ({ outfit: id }))
  playEffect('page')
}

/** Takes something out of the bag and uses it. */
export function takeOut(id: ItemId) {
  resumeWalk()
  const { bag } = useProgress.getState().save, { x, z } = playerView.position, afloat = playerView.swim !== null || playerView.rowing
  switch (id) {
    case 'ban-do': return openMap()
    case 'may-anh': return openPhotoMode()
    case 'so-tay': return openJournal()
  }
  if (useRide.getState().cabin !== null || useFair.getState().ride || aboardBoat()) return tell(t('Xuống đất rồi hãy lấy ra dùng.'))
  if (id === 'thung-chai') {
    if (playerView.rowing) return
    if (!playerView.swim) return tell(t('Bơi ra chỗ nước sâu đã, rồi thả thúng xuống.'))
    if (playerView.swim.under) return tell(t('Ngoi lên mặt nước đã.'))
    playerView.rowing = true
    return
  }
  if (afloat) return tell(t('Lên bờ rồi hãy lấy ra dùng.'))
  if (playerView.gliding || playerView.sledding) return tell(t('Xuống đất rồi hãy lấy ra dùng.'))
  if (playerView.riding) return id === 'xe-may' ? undefined : tell(t('Xuống xe đã.'))
  if (id === 'xe-may') {
    if (playerView.position.y < 0.4) return tell(t('Lên chỗ đất khô hơn rồi gọi xe.'))
    if (!region.canDrive(x, z)) return tell(t('Chỗ này xe không vào được.'))
    parkBike(playerView.position.toArray(), playerView.facing)
    playerView.seat = null
    playerView.riding = true
    return
  }
  if (!playerView.grounded) return
  switch (id) {
    case 'banh-mi': case 'nuoc-suoi': case 'ca-phe': case 'dua': case 'nuoc-ep': {
      if (countOf(bag, id) < 1) return tell(ITEMS.find((item) => item.id === id)!.more!)
      return start('snack', id, 6.4, () => {
        spend(id, -1)
        playerView.freshUntil = gameClock.elapsed + 60
        tell(id === 'banh-mi' ? t('Ngon như một buổi sáng! Chân có sức chạy nhanh hơn rồi.') : t('Mát tới tận lòng! Chân có sức chạy nhanh hơn rồi.'))
      }, id === 'banh-mi' ? { effect: 'bite', at: [1.2, 3.6, 5.9] } : { effect: 'sip', at: [1.1, 3.5, 5.8] })
    }
    case 'cuoc':
      if (!region.onSand(x, z)) return tell(t('Ra bãi cát hãy cuốc.'))
      useCamp.setState({ hole: null })
      useCamp.setState({ hole: { at: ahead(1.12), since: gameClock.elapsed } })
      return start('dig', 'cuoc', DIGGING.seconds, () => {
        if (Math.random() < 0.6) { spend('vo-oc', 1); tell(t('Biển tặng bạn một vỏ ốc!'), true) } else tell(t('Chỉ có cát và gió thôi. Thử chỗ khác xem.'))
      }, { effect: 'dig', at: DIGGING.at })
    case 'riu':
      if (!region.onSand(x, z)) return tell(t('Ra bãi cát mới có gỗ khô để bổ.'))
      useCamp.setState({ log: { at: ahead(1.24), yaw: playerView.facing, since: gameClock.elapsed } })
      return start('chop', 'riu', CHOPPING.seconds, () => {
        setTimeout(() => useCamp.setState({ log: null }), 6000)
        spend('cui', 2)
        tell(t('Được hai khúc củi. Dùng bật lửa để nhóm.'), true)
      }, { effect: 'chop', at: CHOPPING.at })
    case 'bat-lua':
      if (!region.onSand(x, z)) return tell(t('Chỉ nhóm lửa trên bãi cát thôi, cho an toàn.'))
      if (countOf(bag, 'cui') < 2) return tell(t('Cần hai khúc củi. Dùng rìu bổ gỗ khô trên bãi trước.'))
      return start('light', 'bat-lua', 2.6, () => {
        spend('cui', -2)
        useCamp.setState({ fire: { at: ahead(1.05), since: gameClock.elapsed } })
      }, { effect: 'flick', at: [0.9, 1.7] })
    case 'day-thung': {
      const hammock = region.hammockAt(x, z)
      if (!hammock) return tell(t('Đứng vào giữa hai cây dừa gần nhau, nơi gió hay ngủ trưa, rồi thử lại.'))
      useCamp.setState({ hammock })
      return lieDown()
    }
  }
}

/** Puts up the stool on the spot, and waits for the light in which grandfather drew. */
export function waitHere() {
  const { position: { x, y, z }, swim, rowing } = playerView
  if (swim || rowing) return tell(t('Lên bờ rồi hãy ngồi đợi nhé.'))
  if (playerView.gliding) return tell(t('Đang bay mà, đáp xuống rồi hãy ngồi.'))
  if (playerView.sledding) return tell(t('Ván còn đang trôi, tới chân đồi rồi hãy ngồi.'))
  playerView.seat = stoolBehind([x, y, z], controls.yaw)
  openRest()
}

/** The hour of a drawing that waits for its light close by. */
export function lightToCome(save: SaveData): number | null {
  const { x, y, z } = playerView.position, sketch = nearestSketch(region.sketches, save.completedSketchIds, [x, y, z], 18)
  return sketch && !isWithin(dayClock.hour, sketch.hours) ? sketch.drawnAt : null
}

/** Up from the bench. Otherwise the player stays there until walking off. */
export function standUp() {
  playerView.seat = null
  resumeWalk()
}

/** The hours have passed. Whoever comes to this bench every day wants to sit down now. */
export function rested() {
  if (playerView.seat && isTaken(playerView.seat)) playerView.seat = null
  resumeWalk()
}

/** Someone has said all there was to say. */
export function endTalk(npcId: string) {
  resumeWalk()
  const { save } = useProgress.getState(), parcel = expected(npcId, save), finished = npcId === region.quest.guideId && questStep(region.quest, save) === 'return'
  updateProgress(({ metNpcIds, stampIds }) => ({ metNpcIds: add(metNpcIds, npcId), stampIds: finished ? add(stampIds, region.id) : stampIds }))
  if (finished) return openJournal('map', region.id)
  if (parcel) {
    updateProgress(({ deliveredIds }) => ({ deliveredIds: add(deliveredIds, parcel.from) }))
    playEffect('match')
    return openJournal('letter', parcel.from)
  }
  const news = settleTalk(npcId)
  if (news) tell(news, true)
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
    tell(t('Trùng khớp với nét vẽ của ông! Hai mùa thời gian vừa chạm nhau.'), true)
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
  endFair()
  endBoat()
  playerView.seat = playerView.swim = null
  playerView.riding = playerView.rowing = false
  playerView.deed = playerView.load = playerView.gliding = playerView.sledding = null
  endSkill()
  playerView.freshUntil = 0
  coracle.position.y = -60
  clearCamp()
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
