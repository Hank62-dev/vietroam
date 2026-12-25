import { t } from '@/shared/i18n'
import caseDepth from './assets/case-depth.webp'
import casePicture from './assets/case.webp'
import coverDepth from './assets/cover-depth.webp'
import coverPicture from './assets/cover.webp'
import loftDepth from './assets/loft-depth.webp'
import loftPicture from './assets/loft.webp'
import pagesDepth from './assets/pages-depth.webp'
import pagesPicture from './assets/pages.webp'

/** Middle of the view, from the top left of the picture, and how close it is. */
type View = readonly [x: number, y: number, zoom: number]
interface Words { /** Seconds after the shot began. */ from: number; to: number; text: string; /** In grandfather's hand. */ his?: true; /** Can be read in the picture itself, where that is wide enough. */ written?: true }

export interface Shot {
  id: 'loft' | 'case' | 'cover' | 'pages'
  picture: string
  depth: string
  seconds: number
  from: View
  to: View
  /** Rests on the whole picture first, and only then goes closer. */
  late?: true
  /** How far the eye goes to the side and up, which moves near things more than far ones. */
  drift: readonly [number, number]
  words: Words[]
}

/** An finds the notebook after tidying up. The pictures are painted by scripts/assets/intro.py. */
export const SHOTS: readonly Shot[] = [
  {
    id: 'loft', picture: loftPicture, depth: loftDepth, seconds: 9, from: [0.52, 0.48, 1.08], to: [0.46, 0.56, 1.3], drift: [0.05, 0.012],
    words: [{ from: 0.9, to: 4.4, text: t('Chiều hôm đó, An dọn xong căn gác của ông nội.') }, { from: 4.9, to: 8.7, text: t('Còn mỗi góc này, bao năm rồi không ai động tới.') }],
  },
  {
    id: 'case', picture: casePicture, depth: caseDepth, seconds: 8, from: [0.52, 0.48, 1.04], to: [0.46, 0.68, 1.42], drift: [-0.045, 0.015],
    words: [{ from: 0.7, to: 4, text: t('Chiếc vali, cái ba lô, chiếc nón lá sờn màu.') }, { from: 4.4, to: 7.7, text: t('Và một cuốn sổ phủ đầy bụi.') }],
  },
  { id: 'cover', picture: coverPicture, depth: coverDepth, seconds: 9, from: [0.49, 0.5, 1.12], to: [0.49, 0.48, 1.24], drift: [0.03, 0.01], words: [] },
  {
    id: 'pages', picture: pagesPicture, depth: pagesDepth, seconds: 13, late: true, from: [0.5, 0.5, 1], to: [0.695, 0.535, 5.2], drift: [0.02, 0],
    words: [
      { from: 0.8, to: 7, his: true, written: true, text: t('“Có những nơi không nằm trên trang sách, phải tự đôi chân mình bước tới mới nghe thấy tiếng gió của nó.”') },
      { from: 7.5, to: 12, his: true, text: t('Điểm hẹn đầu tiên, nơi biển xanh gặp bầu trời.') },
    ],
  },
]
