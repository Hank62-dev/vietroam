import type { Interactable } from '@/entities/interactable'
import { COUNTERS, FOODS } from './foods'
import { BOARDS, JOURNAL, LANDMARKS } from './landmarks'
import { BENCHES, CABLE, PLATFORMS, SPOTS } from './layout'
import { GUIDE_ID, PEOPLE } from './people'
import { SKETCHES, sketchSpot } from './sketches'
import { soundMap } from './sound-map'

const seats = BENCHES.map((position, i): Interactable => ({ id: `bench-${i}`, position, radius: 2.2, prompt: 'Ngồi nghỉ', action: { type: 'rest' } }))
const gates = PLATFORMS.map(({ id, position }, i): Interactable => ({ id, position, radius: 4.5, prompt: `Đi cáp treo tới ${PLATFORMS[i ? 0 : 1].name}`, action: { type: 'board', station: i ? 1 : 0 } }))
const talks = PEOPLE.filter(({ lines }) => lines).map(({ id, name, position }): Interactable => ({ id: `talk-${id}`, position, radius: 3, prompt: `Nói chuyện với ${name.toLowerCase().replace(/\p{L}+$/u, (last) => last[0]!.toUpperCase() + last.slice(1))}`, action: { type: 'talk', npcId: id } }))

/** Everything the game needs to know about this destination, apart from how it looks. */
export const nhaTrang = {
  id: 'nha-trang', name: 'Nha Trang',
  spots: SPOTS, landmarks: LANDMARKS, sketches: SKETCHES, foods: FOODS, people: PEOPLE,
  cable: { loop: CABLE, platforms: PLATFORMS },
  quest: { destinationId: 'nha-trang', guideId: GUIDE_ID, sketchIds: SKETCHES.map(({ id }) => id) },
  /** Things that can be used from the start. */
  targets: [...BOARDS, ...COUNTERS, ...seats, ...gates, ...talks],
  journal: JOURNAL, sketchSpot, sounds: soundMap,
}
