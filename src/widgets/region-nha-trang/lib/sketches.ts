import type { Interactable } from '@/entities/interactable'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { groundHeight, islandHeight } from './terrain'

const EYE = 1.5
const at = (stand: Vec3, yaw: number, pitch: number, fov: number): Pick<Sketch, 'stand' | 'shot'> => ({ stand, shot: { position: [stand[0], stand[1] + EYE, stand[2]], yaw, pitch, fov } })

// Grandfather's words are fiction. He travelled in the 1980s, so he never mentions anything newer.
export const SKETCHES: Sketch[] = [
  {
    id: 'vinh-buoi-som', destinationId: 'nha-trang', title: t('Vịnh buổi sớm'),
    place: t('Trên bãi cát, chỗ mấy chiếc thuyền gỗ'),
    note: t('Ngồi trên cát từ lúc trời chưa sáng. Đảo hiện ra trước, rồi mới tới nước, rồi mới tới lòng mình.'),
    back: t('Hết màu xanh giữa chừng nên đành bỏ dở. Nước ở đây có tới mấy màu xanh, một hộp màu làm sao đủ, một đời chắc cũng chưa.'),
    hours: [5, 9], drawnAt: 6.5,
    ...at([-36, groundHeight(-36, 17.5), 17.5], -0.2, 0.01, 46),
  },
  {
    id: 'thap-tren-doi', destinationId: 'nha-trang', title: t('Tháp trên đồi'),
    place: t('Dưới chân bậc đá lên Tháp Bà'),
    note: t('Muốn vẽ tháp thì phải đứng thấp hơn tháp, cúi lòng xuống trước nghìn năm. Gạch cũ mà nắng chiếu vào vẫn đỏ như mới nung.'),
    back: t('Có người dừng lại xem, hỏi sao không vẽ người. Tôi nói để dành chỗ cho người tới sau. Biết đâu là con cháu mình.'),
    hours: [6, 17.5], drawnAt: 8.5,
    ...at([-330, groundHeight(-330, 21), 21], Math.PI, -0.24, 50),
  },
  {
    id: 'nhin-tu-dao', destinationId: 'nha-trang', title: t('Thành phố nhìn từ đảo'),
    place: t('Mép nước đảo Hòn Tre, quay mặt về đất liền. Ra đảo bằng cáp treo'),
    note: t('Đi nhờ thuyền đánh cá ra đảo. Chiều xuống, thành phố chỉ còn là một vệt mỏng dưới chân núi, như lời chào ai chưa kịp nói hết.'),
    back: t('Ai đọc được dòng này là đã đứng đúng chỗ tôi từng đứng. Vậy là mình gặp nhau rồi.'),
    hours: [15.5, 18.2], drawnAt: 17.2,
    ...at([243, islandHeight(243, -815), -815], 3.1, 0.06, 46),
  },
]

export const sketchSpot = (sketch: Sketch): Interactable => ({ id: `sketch-${sketch.id}`, position: sketch.stand, radius: 3.5, prompt: t('Giơ máy ảnh lên'), action: { type: 'photo' } })
