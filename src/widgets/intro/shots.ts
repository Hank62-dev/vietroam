import { t } from '@/shared/i18n'
import bookDepth from './assets/book-depth.webp'
import bookPicture from './assets/book.webp'
import caseDepth from './assets/case-depth.webp'
import casePicture from './assets/case.webp'
import deskDepth from './assets/desk-depth.webp'
import deskPicture from './assets/desk.webp'
import mapBlank from './assets/map-blank.webp'
import mapDepth from './assets/map-depth.webp'
import mapOrder from './assets/map-order.webp'
import mapPicture from './assets/map.webp'
import openFilm from './assets/open.mp4'
import openPicture from './assets/open.webp'
import pagesBlank from './assets/pages-blank.webp'
import pagesDepth from './assets/pages-depth.webp'
import pagesOrder from './assets/pages-order.webp'
import pagesPicture from './assets/pages.webp'
import walkFilm from './assets/walk.mp4'
import walkPicture from './assets/walk.webp'
import type { Cue } from './foley'

/** Middle of the view, from the top left of the picture, and how close it is. */
type View = readonly [x: number, y: number, zoom: number]
interface Words { /** Seconds after the shot began. */ from: number; to: number; text: string; /** In grandfather's hand. */ his?: true; /** Can be read in the picture itself, where that is wide enough. */ written?: true }

/** One eighth note, in seconds. Every shot lasts a whole number of them, so that the cuts fall on the music. */
export const BEAT = 0.4

export interface Shot {
  id: string
  picture: string
  /** How far away everything in it is. Without it the picture is flat. */
  depth?: string
  /** A moving picture that ends as `picture`, which takes its place where it cannot be played. */
  film?: string
  /** What is written or coloured while one watches: the picture without it, when each stroke comes (from left to right if not given), and the seconds in which it happens. */
  ink?: { blank: string; order?: string; from: number; to: number }
  /** Eighth notes. */
  beats: number
  /** Seconds in which it comes over the shot before. */
  fade: number
  from: View
  to: View
  /** The same two on a phone that is held upright, which sees only a strip of the picture. */
  tall?: readonly [from: View, to: View]
  /** Rests on the whole picture first, and only then goes closer. */
  late?: true
  /** How far the eye goes to the side and up, which moves near things more than far ones. */
  drift?: readonly [number, number]
  /** Where the eye stands straight in front of the picture: where it joins the shot next to it without a jump. */
  level?: 'start' | 'end'
  words: Words[]
  /** What is heard, in seconds after the shot began. */
  cues: readonly (readonly [at: number, what: Cue])[]
}

const steps = (from: number, every: number, count: number, what: Cue) => Array.from({ length: count }, (_, i) => [from + i * every, what] as const)
/** Pages of the notebook that get their colours. All of them places where grandfather has been. */
const sketch = (id: string, from: View, to: View): Shot => ({
  id, picture: `/covers/${id}-colour.webp`, ink: { blank: `/covers/${id}-pencil.webp`, from: 0.1, to: 1.05 }, beats: 4, fade: 0.28, from, to,
  words: [{ from: 0, to: 1.6, text: t('Mỗi trang là một nơi ông đã thương.') }], cues: [[0, 'page'], [0.15, 'brush']],
})

/** An finds the notebook after tidying up. Painted and filmed by scripts/assets/intro.py. */
export const SHOTS: readonly Shot[] = [
  {
    id: 'walk', picture: walkPicture, film: walkFilm, beats: 24, fade: 0, from: [0.68, 0.5, 1.02], to: [0.47, 0.56, 1.16], tall: [[0.73, 0.5, 1], [0.64, 0.5, 1.04]],
    words: [{ from: 1.2, to: 4.6, text: t('Chiều hôm đó, nắng xiên qua ô cửa, An dọn xong căn gác của ông nội.') }, { from: 5.2, to: 9.3, text: t('Còn mỗi góc này, bao năm rồi chỉ có thời gian ghé qua.') }],
    cues: [[0.05, 'door'], ...steps(0.5, 0.8, 5, 'step')],
  },
  {
    id: 'desk', picture: deskPicture, depth: deskDepth, beats: 12, fade: 1, from: [0.5, 0.5, 1.06], to: [0.56, 0.54, 1.2], drift: [0.05, 0.01],
    words: [{ from: 0.6, to: 4.4, text: t('Bàn vẽ của ông vẫn để y như cũ, như thể ông vừa đứng dậy pha ấm trà.') }], cues: [[1.4, 'paper']],
  },
  {
    id: 'case', picture: casePicture, depth: caseDepth, beats: 12, fade: 1, from: [0.52, 0.48, 1.04], to: [0.46, 0.66, 1.36], drift: [-0.045, 0.015],
    words: [{ from: 0.4, to: 2.5, text: t('Chiếc vali, cái ba lô, chiếc nón lá sờn màu mưa nắng.') }, { from: 2.8, to: 4.7, text: t('Và một cuốn sổ ngủ quên dưới lớp bụi.') }], cues: [[2.4, 'step']],
  },
  { id: 'book', picture: bookPicture, depth: bookDepth, beats: 16, fade: 0.9, from: [0.69, 0.5, 1.62], to: [0.69, 0.5, 1.42], tall: [[0.725, 0.5, 1.3], [0.725, 0.5, 1.15]], drift: [0.03, 0.01], level: 'end', words: [], cues: [] },
  {
    id: 'open', picture: openPicture, film: openFilm, beats: 12, fade: 0.16, from: [0.69, 0.5, 1.42], to: [0.5, 0.5, 1.03], tall: [[0.725, 0.5, 1.15], [0.3, 0.5, 1]], words: [],
    cues: [[0.25, 'leather'], [1.75, 'cover'], ...steps(1.95, 0.24, 7, 'page')],
  },
  {
    id: 'pages', picture: pagesPicture, depth: pagesDepth, ink: { blank: pagesBlank, order: pagesOrder, from: 0.4, to: 6.6 }, beats: 20, fade: 0.2, from: [0.5, 0.5, 1.03], to: [0.33, 0.6, 1.5], tall: [[0.3, 0.5, 1], [0.288, 0.5, 1.02]], drift: [0.02, 0], level: 'start',
    words: [
      { from: 0.4, to: 5.6, his: true, written: true, text: t('“Có những nơi không nằm trên trang sách, phải tự đôi chân mình bước tới mới nghe thấy tiếng gió của nó.”') },
      { from: 5.7, to: 7.9, his: true, written: true, text: t('“Tôi chưa đi hết. Mấy trang sau để trống.”') },
    ],
    cues: steps(0.4, 0.31, 20, 'pencil'),
  },
  sketch('ha-long', [0.42, 0.5, 1.12], [0.5, 0.5, 1.04]),
  sketch('ha-giang', [0.56, 0.5, 1.04], [0.48, 0.48, 1.14]),
  sketch('ha-noi', [0.5, 0.42, 1.18], [0.5, 0.46, 1.06]),
  sketch('sa-pa', [0.44, 0.5, 1.04], [0.54, 0.5, 1.14]),
  {
    id: 'map', picture: mapPicture, depth: mapDepth, ink: { blank: mapBlank, order: mapOrder, from: 0.5, to: 6.4 }, beats: 24, fade: 0.8, late: true, from: [0.5, 0.5, 1.02], to: [0.5, 0.5, 4.4], drift: [0.02, 0],
    words: [{ from: 0.5, to: 4, his: true, written: true, text: t('“Điểm hẹn đầu tiên, nơi biển xanh gặp bầu trời.”') }],
    cues: [[0, 'page'], ...steps(0.5, 0.31, 7, 'pencil'), ...steps(2.75, 0.165, 13, 'print'), [5.05, 'circle'], [6.4, 'rise']],
  },
]
