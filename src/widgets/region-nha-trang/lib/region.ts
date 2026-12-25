import type { Interactable } from '@/entities/interactable'
import { language, t } from '@/shared/i18n'
import { TAKEN_BENCHES } from './crowd'
import { COUNTERS, FOODS } from './foods'
import { BOARDS, JOURNAL, LANDMARKS } from './landmarks'
import { CABLE, PLATFORMS, SPOTS } from './layout'
import { GUIDE_ID, PEOPLE } from './people'
import { BENCH_SEATS, MEAL_SEATS } from './seats'
import { SKETCHES, sketchSpot } from './sketches'
import { soundMap } from './sound-map'

const seats = BENCH_SEATS.map(({ position }, i): Interactable => ({ id: `bench-${i}`, position, radius: 2.2, prompt: t('Ngồi nghỉ'), action: { type: 'rest', seat: i } })).filter((_, i) => !TAKEN_BENCHES.includes(i))
const gates = PLATFORMS.map(({ id, position }, i): Interactable => ({ id, position, radius: 4.5, prompt: t('Đi cáp treo tới {0}', PLATFORMS[i ? 0 : 1].name), action: { type: 'board', station: i ? 1 : 0 } }))
/** “Bác Tư” becomes “bác Tư” inside a sentence. */
const inSentence = (name: string) => (language() === 'vi' ? name[0]!.toLowerCase() + name.slice(1) : name)
const talks = PEOPLE.filter(({ lines }) => lines).map(({ id, name, position }): Interactable => ({ id: `talk-${id}`, position, radius: 3, prompt: t('Nói chuyện với {0}', inSentence(name)), action: { type: 'talk', npcId: id } }))

/** Everything the game needs to know about this destination, apart from how it looks. */
export const nhaTrang = {
  id: 'nha-trang', name: 'Nha Trang',
  spots: SPOTS, landmarks: LANDMARKS, sketches: SKETCHES, foods: FOODS, people: PEOPLE,
  cable: { loop: CABLE, platforms: PLATFORMS },
  quest: { destinationId: 'nha-trang', guideId: GUIDE_ID, sketchIds: SKETCHES.map(({ id }) => id) },
  /** Things that can be used from the start. */
  targets: [...BOARDS, ...COUNTERS, ...seats, ...gates, ...talks],
  benches: BENCH_SEATS,
  /** The chair where a dish is eaten. */
  mealSeat: (foodId: string) => MEAL_SEATS.find(({ mealId }) => mealId === foodId)!,
  journal: JOURNAL, sketchSpot, sounds: soundMap,
}
