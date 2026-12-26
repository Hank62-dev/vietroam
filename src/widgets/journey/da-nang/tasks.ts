import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'da-nang-bai', sketchId: 'thuyen-thung-ve', giverId: 'chu-bay', craft: 'gather', thing: 'litter', prompt: t('Nhặt rác'),
    title: t('Dọn bãi với chú Bảy'), goal: t('Nhặt rác sóng đánh lên bãi, có bốn chỗ.'), where: t('Bãi Mỹ Khê, cạnh mấy chiếc thúng'),
    at: [[-66.5, 2.19, -131.6], [-63.5, 2.09, -136.1], [-48.5, 2.25, -121.1], [-53, 2.24, -112.1]],
    rumour: t('Thuyền thúng thì qua cầu, đi thẳng ra biển Mỹ Khê. Hỏi chú Bảy đan thúng, mà chắc chú sẽ rủ con dọn bãi trước đó.'),
    ask: [them(t('Đêm qua biển động, rác tấp đầy bãi. Thúng kéo lên trúng miếng chai bể là rách đáy.')), them(t('Con lượm giùm chú mấy đống phía trên ni, chú lo phía dưới. Xong rồi chú chỉ cho coi thúng về.')), me(t('Dạ, con làm liền.'))],
    remind: t('Còn mấy chỗ nữa đó con, dọc theo bãi ni thôi.'),
    thanks: [them(t('Bãi sạch, đi chân không cũng được. Biển nuôi mình, mình dọn cho biển.')), them(t('Con đứng ngay trên cát ni, ngó về phía Sơn Trà. Dậy sớm mới gặp thúng về.'))],
  },
  {
    id: 'da-nang-da', sketchId: 'nui-dung-gan-bien', giverId: 'anh-phuc', craft: 'beat', thing: 'stones', prompt: t('Gõ đục'),
    title: t('Đục đá với anh Phúc'), goal: t('Gõ năm nhát đúng nhịp cho lộ dáng con sư tử.'), where: t('Xưởng đá Non Nước, dưới chân núi'),
    at: [[102.6, 2.24, -49.2]],
    rumour: t('Tấm có núi là quê bác, làng Non Nước. Ghé xưởng thằng Phúc học trò bác, cầm đục gõ thử vài nhát cho biết đá nói chi.'),
    ask: [them(t('Bác Thạch kêu em qua hả? Vậy phải thử tay cái đã. Cầm đục lên, anh giữ đá cho.')), them(t('Nghe tiếng mà gõ. Nhát mô trúng thì đá kêu trong, vội là nứt cả khối.')), me(t('Em gõ nhẹ thôi nghe anh.'))],
    remind: t('Chậm mà đều, em. Đá không chạy đi mô hết.'),
    thanks: [them(t('Được đó! Cái u kia thành cái bờm luôn rồi.')), them(t('Muốn thấy cả mấy ngọn thì băng ra tới cát, quay lưng lại biển mà nhìn. Buổi sáng nắng rọi thẳng vô núi.'))],
  },
  {
    id: 'da-nang-ca', sketchId: 'khoang-trong-giua-song', giverId: 'bac-thach', craft: 'fish', thing: 'fish', yaw: 0, prompt: t('Quăng câu'),
    title: t('Câu cá sông Hàn với bác Thạch'), goal: t('Đứng bên lan can bờ sông, câu hai con cá.'), where: t('Bến Bạch Đằng'),
    at: [[-41.6, 2.3, 63.4], [-46.1, 2.3, 63.4]],
    rumour: t('Còn tấm vẽ dở thì ngay bờ sông ni. Mà chiều còn lâu, con câu với bác hai con cá đã, ngồi không thì phí con nước.'),
    ask: [them(t('Con nước đang lên, cá ăn mạnh lắm. Con cầm cần giùm bác, bác đục đá quen tay chớ câu là dở ẹt.')), me(t('Vậy hai bác cháu mình học chung hỉ.'))],
    remind: t('Phao chìm hẳn mới giật nghe con. Nó dỡn đó, đừng tin.'),
    thanks: [them(t('Hai con! Tối ni bác khỏi bị bả la.')), them(t('Đứng ngay bờ sông ni, đợi chiều xuống. Rồi con sẽ biết chỗ trống đó chừa cho cái chi.'))],
  },
]
