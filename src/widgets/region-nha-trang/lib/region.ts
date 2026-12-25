import { BOARDS, JOURNAL, LANDMARKS } from './landmarks'
import { SPOTS } from './layout'
import { SKETCHES, sketchSpot } from './sketches'

/** Everything the game needs to know about this destination, apart from how it looks. */
export const nhaTrang = { id: 'nha-trang', name: 'Nha Trang', spots: SPOTS, landmarks: LANDMARKS, sketches: SKETCHES, boards: BOARDS, journal: JOURNAL, sketchSpot }
