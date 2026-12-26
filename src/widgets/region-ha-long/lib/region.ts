import './place'
import type { Interactable } from '@/entities/interactable'
import { language, t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { swellAt } from '@/shared/nature/lib/swell'
import { insideCave } from './cave'
import { takenHours } from '@/features/locals'
import { STANDERS } from './crowd'
import { COUNTERS, FOODS } from './foods'
import { BOARDS, LANDMARKS } from './landmarks'
import { SPOTS } from './layout'
import { GUIDE_ID, PEOPLE } from './people'
import { hammockAt } from './plants'
import { STOPS } from './route'
import { BENCH_SEATS, MEAL_SEATS } from './seats'
import { SKETCHES, sketchSpot } from './sketches'
import { TASKS } from './tasks'
import { soundMap } from './sound-map'
import { groundHeight, offShore, onSand } from './terrain'

const benches = BENCH_SEATS.map((seat) => ({ ...seat, taken: takenHours(STANDERS, seat.position) }))
const seats = benches.map(({ position }, i): Interactable => ({ id: `bench-${i}`, position, radius: 2.2, prompt: t('Ngồi nghỉ'), action: { type: 'rest', seat: i } }))
/** “Chú Hải” becomes “chú Hải” inside a sentence. */
const inSentence = (name: string) => (language() === 'vi' ? name[0]!.toLowerCase() + name.slice(1) : name)
const talks = PEOPLE.filter(({ lines }) => lines).map(({ id, name, position }): Interactable => ({ id: `talk-${id}`, position, radius: 2.4, prompt: t('Nói chuyện với {0}', inSentence(name)), action: { type: 'talk', npcId: id } }))
const boats = STOPS.map(({ ashore }, i): Interactable => ({ id: `boat-${i}`, position: ashore.position, radius: 3.6, prompt: t('Lên thuyền đi {0}', inSentence(STOPS[(i + 1) % STOPS.length]!.name)), action: { type: 'sail', stop: i } }))

/** Everything the game needs to know about this destination, apart from how it looks. */
export const haLongData = {
  id: 'ha-long', name: t('Hạ Long'), view: t('Vịnh Hạ Long, thuyền buồm nâu giữa những đảo đá'), title: { home: [12, 4.6, 24] as Vec3, look: [-6, 9, -80] as Vec3 },
  goals: {
    meet: t('Ra cầu tàu Ti Tốp tìm chú Hải, người chở nắng bằng chiếc thuyền buồm nâu.'), back: t('Ba trang đã đủ màu biển, màu đá, màu chiều. Về cầu tàu Ti Tốp, chú Hải đang đợi.'), done: t('Dấu Hạ Long đã in, còn vị mặn của biển. Lên thuyền thêm một vòng, để những hòn đảo gọi tên mình nhé.'),
  },
  /** Between the towers, past Hòn Trống Mái and the boats, and down to the beach. */
  arrival: { seconds: 24, path: [[[176, 40, -330], [120, 8, -240]], [[92, 26, -246], [30, 14, -130]], [[34, 24, -176], [-10, 14, -60]], [[-40, 28, -92], [4, 26, 50]], [[-20, 12, -20], [10, 10, -100]], [[3, 4.6, 30.5], [0, 6, -120]]] as [Vec3, Vec3][] },
  spots: SPOTS, landmarks: LANDMARKS, sketches: SKETCHES, tasks: TASKS, foods: FOODS, people: PEOPLE, boat: { stops: STOPS },
  quest: { destinationId: 'ha-long', guideId: GUIDE_ID, sketchIds: SKETCHES.map(({ id }) => id) },
  targets: [...BOARDS, ...COUNTERS, ...seats, ...boats, ...talks],
  benches, mealSeat: (foodId: string) => MEAL_SEATS.find(({ mealId }) => mealId === foodId)!,
  /** There are no roads on the islands. */
  canDrive: () => false,
  /** Far out, or below the ground of the island. */
  lost: (x: number, y: number, z: number) => Math.hypot(x, z + 130) > 345 || (offShore(x, z) < -2 && y < groundHeight(x, z) - 3) || (y < 5 && insideCave(x, 9, z) > 1.5),
  refuge: (x: number, _: number, z: number) => SPOTS.reduce((best, spot) => (Math.hypot(spot.position[0] - x, spot.position[2] - z) < Math.hypot(best.position[0] - x, best.position[2] - z) ? spot : best)),
  swell: swellAt, onSand, isLand: (x: number, z: number) => offShore(x, z) <= 0, hammockAt, sketchSpot, sounds: soundMap,
}
