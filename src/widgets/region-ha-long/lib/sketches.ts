import type { Interactable } from '@/entities/interactable'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { VILLAGE } from './layout'
import { PEAK } from './terrain'

const EYE = 1.5
const at = (stand: Vec3, yaw: number, pitch: number, fov: number): Pick<Sketch, 'stand' | 'shot'> => ({ stand, shot: { position: [stand[0], stand[1] + EYE, stand[2]], yaw, pitch, fov } })

// Grandfather's words are fiction. He travelled in the 1980s, so he never mentions anything newer.
export const SKETCHES: Sketch[] = [
  {
    id: 'vinh-tu-tren-cao', destinationId: 'ha-long', title: t('Vịnh nhìn từ trên cao'),
    place: t('Trên đỉnh đảo Ti Tốp, leo hết bậc đá'),
    note: t('Leo tới nơi thì hết hơi, mà nhìn xuống thì quên mệt. Đảo xếp lớp này sau lớp kia như những lời chưa nói, lớp cuối lẫn vào trời.'),
    back: t('Vẽ được mười hai hòn thì mỏi tay. Mấy hòn còn lại, ai lên tới đây tự đếm lấy, đếm bằng tim cũng được.'),
    hours: [6, 10.5], drawnAt: 8,
    ...at([-7.4, PEAK.y + 0.04, 71.6], 0.02, -0.15, 52),
  },
  {
    id: 'cua-hang', destinationId: 'ha-long', title: t('Khung cửa bằng đá'),
    place: t('Cửa ra của hang Sửng Sốt, đứng trong hang nhìn ra vịnh'),
    note: t('Trong hang mát và tối, chỉ nghe nước nhỏ từng giọt thời gian. Quay lại thì cả vịnh nằm gọn trong một cái khung.'),
    back: t('Bút chì chỉ có màu đen, vừa khéo để vẽ bóng tối. Phần sáng thì để trống, đợi một người mang màu tới.'),
    hours: [8, 16.5], drawnAt: 14,
    ...at([-258.4, 11, -147.5], Math.PI + 0.1, -0.03, 58),
  },
  {
    id: 'trong-mai-chieu', destinationId: 'ha-long', title: t('Trống Mái lúc chiều'),
    place: t('Bè nhà màu ngọc ở góc làng chài, nhìn về hai hòn đá'),
    note: t('Hai con gà đá đứng nhìn nhau giữa biển. Nắng xiên một cái là thấy có mào, có mỏ, có cả một mối tình nghìn năm.'),
    back: t('Người lái thuyền bảo hai con cãi nhau cả nghìn năm nay rồi. Tôi thì thấy chúng đang nói lời thương, chỉ là nói chậm thôi.'),
    hours: [15.5, 18.2], drawnAt: 17,
    ...at([VILLAGE.x - 19.4, VILLAGE.y, VILLAGE.z - 21], 0.1, 0.05, 24),
  },
]

export const sketchSpot = (sketch: Sketch): Interactable => ({ id: `sketch-${sketch.id}`, position: sketch.stand, radius: 3.2, prompt: t('Giơ máy ảnh lên'), action: { type: 'photo' } })
