import './place'
import type { Vec3 } from '@/shared/lib/world'
import type { Interactable } from '@/entities/interactable'
import { language, t } from '@/shared/i18n'
import { takenHours } from '@/features/locals'
import { STANDERS } from './crowd'
import { hammockAt, onSand } from './camping'
import { COUNTERS, FOODS } from './foods'
import { BOARDS, LANDMARKS } from './landmarks'
import { PLATFORMS, SPOTS } from './layout'
import { CAROUSEL, inPark, WHEEL_AT } from './park'
import { GUIDE_ID, PEOPLE } from './people'
import { BENCH_SEATS, MEAL_SEATS } from './seats'
import { SKETCHES, sketchSpot } from './sketches'
import { TASKS } from './tasks'
import { groundHeight, ISLAND, islandHeight, TOWN } from './terrain'
import { swellAt } from '@/shared/nature/lib/swell'
import { BAR_COUNTER, CAFE_COUNTER } from './venues'
import { soundMap } from './sound-map'

const benches = BENCH_SEATS.map((seat) => ({ ...seat, taken: takenHours(STANDERS, seat.position) }))
const seats = benches.map(({ position }, i): Interactable => ({ id: `bench-${i}`, position, radius: 2.2, prompt: t('Ngồi nghỉ'), action: { type: 'rest', seat: i } }))
const gates = PLATFORMS.map(({ id, position }, i): Interactable => ({ id, position, radius: 4.5, prompt: t('Đi cáp treo tới {0}', PLATFORMS[i ? 0 : 1].name), action: { type: 'board', station: i ? 1 : 0 } }))
/** “Bác Tư” becomes “bác Tư” inside a sentence. */
const inSentence = (name: string) => (language() === 'vi' ? name[0]!.toLowerCase() + name.slice(1) : name)
const talks = PEOPLE.filter(({ lines }) => lines).map(({ id, name, position }): Interactable => ({ id: `talk-${id}`, position, radius: 3, prompt: t('Nói chuyện với {0}', inSentence(name)), action: { type: 'talk', npcId: id } }))

/** Food and drinks for the bag. */
const shops: Interactable[] = [
  { id: 'cafe', position: CAFE_COUNTER, radius: 2.6, prompt: t('Mua bánh mì, cà phê, nước suối'), action: { type: 'take', itemIds: ['banh-mi', 'ca-phe', 'nuoc-suoi'] } },
  { id: 'bar', position: BAR_COUNTER, radius: 2.6, prompt: t('Mua dừa và nước ép'), action: { type: 'take', itemIds: ['dua', 'nuoc-ep'] } },
]

/** Rides of the park on the island. */
const rides: Interactable[] = [
  { id: 'horse', position: inPark(CAROUSEL.x, CAROUSEL.z + CAROUSEL.fence + 0.4), radius: 3.4, prompt: t('Cưỡi ngựa gỗ'), action: { type: 'fair', ride: 'horse' } },
  { id: 'wheel', position: inPark(WHEEL_AT.x, WHEEL_AT.z + 3, 1.2), radius: 4.5, prompt: t('Đi đu quay'), action: { type: 'fair', ride: 'wheel' } },
]

/** Everything the game needs to know about this destination, apart from how it looks. */
export const nhaTrangData = {
  id: 'nha-trang', name: 'Nha Trang', view: t('Vịnh Nha Trang buổi sớm'), title: { home: [-9, 4.2, 17] as Vec3, look: [8, 6, -60] as Vec3 },
  goals: {
    meet: t('Mở Sổ Tay Di Sản xem ông để lại những lời gì, rồi tìm bác Tư, người bạn cũ của biển, bên mấy chiếc thuyền gỗ.'),
    back: t('Ba trang đã đầy màu biển. Quay lại bãi, bác Tư đang ngồi đợi cùng sóng.'), done: t('Dấu Nha Trang đã in, mặn như một nụ hôn của biển. Ghé Viện Hải dương học, hay đi cáp treo bay sang đảo nhé.'),
  },
  /** In over the bay, past the wooden boats and the palms, and down behind An. */
  arrival: { seconds: 24, path: [[[-230, 66, -190], [30, 2, 10]], [[-120, 46, -140], [70, 6, 0]], [[-22, 30, -84], [96, 8, -10]], [[40, 19, -34], [120, 10, -160]], [[46, 11, 22], [44, 8, -260]], [[12, 5, 33], [8, 6, -160]]] as [Vec3, Vec3][] },
  spots: SPOTS, landmarks: LANDMARKS, sketches: SKETCHES, tasks: TASKS, foods: FOODS, people: PEOPLE,
  cable: { platforms: PLATFORMS },
  quest: { destinationId: 'nha-trang', guideId: GUIDE_ID, sketchIds: SKETCHES.map(({ id }) => id) },
  /** Things that can be used from the start. */
  targets: [...BOARDS, ...COUNTERS, ...shops, ...rides, ...seats, ...gates, ...talks],
  benches,
  /** The chair where a dish is eaten. */
  mealSeat: (foodId: string) => MEAL_SEATS.find(({ mealId }) => mealId === foodId)!,
  /** Where the player's motorbike waits at the start. */
  bike: { position: [6, TOWN, 40.6] as Vec3, yaw: -1.9 },
  /** Not on the sand, except where it is part of the town, nor into the sea. */
  canDrive: (x: number, z: number) => z >= 6 || z <= -300 || onSand(x, z),
  /** In the middle of the bay, too far from both shores to swim on. And nobody belongs under the island, however they got there. */
  lost: (x: number, y: number, z: number) => (z < -330 && z > -690) || (Math.abs(x - ISLAND.x) < ISLAND.width / 2 - 1 && Math.abs(z - ISLAND.z) < ISLAND.depth / 2 - 1 && y < islandHeight(x, z) - 3),
  /** The nearest place to bring somebody to who has no dry land to go back to. */
  refuge: (x: number, _: number, z: number) => SPOTS.reduce((best, spot) => (Math.hypot(spot.position[0] - x, spot.position[2] - z) < Math.hypot(best.position[0] - x, best.position[2] - z) ? spot : best)),
  swell: swellAt, onSand, hammockAt,
  // The wild back of Hòn Tre is only there to be looked at.
  isLand: (x: number, z: number) => { const height = z < -400 ? islandHeight(x, z) : groundHeight(x, z); return height > 0.12 && (z > -400 || height < 14) },
  sketchSpot, sounds: soundMap,
}
