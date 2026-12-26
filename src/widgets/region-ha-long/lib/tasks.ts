import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import type { Line } from '@/shared/config/line'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { VILLAGE, WALK } from './layout'
import { groundHeight } from './terrain'

const them = (text: string): Line => ({ from: 'them', text }), me = (text: string): Line => ({ from: 'me', text })
const on = (x: number, z: number): Vec3 => [x, groundHeight(x, z) + 0.02, z], afloat = (x: number, z: number): Vec3 => [VILLAGE.x + x, VILLAGE.y, VILLAGE.z + z]

/** People who are there for the work that has to be done. All of it is fiction. */
export const HELPERS: Npc[] = [
  { id: 'chi-hanh', name: t('Chị Hạnh'), position: on(3.4, 24), yaw: 0.3, look: { body: 'female-adult-12', shirt: '#4f8a7a', tan: 0.7, hat: true }, lines: () => [them(t('Bãi này bé bằng bàn tay, mà cả thế giới ghé qua. Giữ được cho cát còn trắng là chị vui.'))] },
  { id: 'anh-luong', name: t('Anh Lương'), position: [-126, WALK.y, -129.4], yaw: 1.2, look: { body: 'male-adult-01', shirt: '#41618a', tan: 0.6 }, lines: () => [them(t('Trong hang đừng sờ vào nhũ đá nhé. Đá đang mơ đấy, cả trăm năm mới dài thêm một đốt tay.'))] },
  { id: 'ong-khoi', name: t('Ông Khơi'), position: afloat(-13.6, -15.2), yaw: 0.4, look: { body: 'male-adult-14', shirt: '#8a7a5a', tan: 1, hat: true }, lines: () => [them(t('Ông đẻ trên thuyền, lớn trên thuyền. Lên bờ ngủ thấy đất nó đứng yên, thiếu tiếng sóng ru, lạ lắm.'))] },
]

export const TASKS: Task[] = [
  {
    id: 'ha-long-bai', sketchId: 'vinh-tu-tren-cao', giverId: 'chi-hanh', craft: 'gather', thing: 'litter', prompt: t('Nhặt rác'),
    title: t('Dọn bãi Ti Tốp'), goal: t('Nhặt rác thủy triều để lại trên bãi, có bốn chỗ, trả cho cát giấc ngủ trắng.'), where: t('Bãi cát dưới chân đảo Ti Tốp'),
    at: [on(-3, 22.5), on(6.4, 23), on(-8, 24), on(11, 24.5)],
    rumour: t('Tấm nhìn từ trên cao thì ngay sau lưng cháu đây. Chị Hạnh đang chải lại bãi cát một mình kìa, giúp chị ấy một vòng đã rồi hẵng leo.'),
    ask: [them(t('Nước vừa rút, rác nằm lại hết đây này. Lát nữa nước lên là nó lại trôi ra vịnh, làm buồn lòng mấy hòn đảo.')), them(t('Em nhặt giúp chị mấy đống dọc bãi nhé, chị đi gỡ cái lưới rách đằng kia cho biển.')), me(t('Vâng, em nhặt ngay.'))],
    remind: t('Nhanh kẻo nước lên em ơi, còn mấy chỗ dọc bãi thôi.'),
    thanks: [them(t('Kịp rồi! Em xem, nước lên tới chân mà trong veo, như biển vừa rửa mặt.')), them(t('Giờ thì leo hết bậc đá lên đỉnh, chỗ ông em ngồi là mép sân trên cùng. Đi buổi sáng, gió trên ấy còn thơm mùi sương.'))],
  },
  {
    id: 'ha-long-den', sketchId: 'cua-hang', giverId: 'anh-luong', craft: 'bring', thing: 'parcel', prompt: t('Đặt hộp đèn xuống'), first: t('Ôm hộp đèn lên'),
    title: t('Chuyển đèn cho anh Lương'), goal: t('Ôm hộp bóng đèn tới hai chỗ dọc lối đi dưới vách đá, thắp đường cho người vào giấc mơ của núi.'), where: t('Bến hang Sửng Sốt, đi thuyền'),
    at: [[-132.4, WALK.y, -128.6], [-118.5, WALK.y, -128.6], [-145, WALK.y, -128.6]],
    rumour: t('Tấm có cái khung đá là ở hang Sửng Sốt. Lên bến thì gặp anh Lương, người giữ đèn cho bóng tối, giúp anh ấy chuyển mấy hộp bóng rồi hỏi lối.'),
    ask: [them(t('Trong hang vừa cháy mấy bóng đèn, bóng tối đòi lại chỗ cũ. Khách sắp vào mà hộp thay thế còn nằm ngoài bến.')), them(t('Em ôm giúp anh ra hai chỗ có vẽ vòng dọc lối đi. Đi sát vách, mép ngoài trơn đấy.')), me(t('Vâng, em đi chậm thôi.'))],
    remind: t('Còn chỗ chưa có đèn em ạ. Đi sát vách nhé.'),
    thanks: [them(t('Đủ đèn rồi. Nhưng chỗ đẹp nhất trong hang lại chẳng cần cái đèn nào, biển thắp sẵn cả rồi.')), them(t('Đi hết ba ngăn, tới cửa ra thì đứng trong nhìn ra. Cả vịnh nằm gọn trong khung đá, như bức thư trời gửi cho đêm.'))],
  },
  {
    id: 'ha-long-ca', sketchId: 'trong-mai-chieu', giverId: 'ong-khoi', craft: 'fish', thing: 'fish', yaw: 0, prompt: t('Quăng câu'),
    title: t('Câu cá với ông Khơi'), goal: t('Đứng ở mép bè, câu hai con cá cho bữa cơm chiều, câu luôn chút ráng đỏ.'), where: t('Bè nhà màu ngọc, làng chài nổi'),
    at: [afloat(-12.2, -21.7), afloat(-17.5, -21.7)],
    rumour: t('Tấm đôi gà thì ra làng chài, bè nhà màu ngọc. Ông Khơi ở đấy câu cả đời, cháu câu cùng ông hai con là ông kể hết chuyện biển, chuyện trăng.'),
    ask: [them(t('Cháu ngồi thuyền cả buổi rồi, đứng xuống bè cho lòng bớt chòng chành. Cầm lấy cái cần này.')), them(t('Vịnh lặng, cá ăn khẽ như thì thầm. Phao nhấp thì kệ, chìm hẳn mới giật.')), me(t('Cháu cảm ơn ông, để cháu thử.'))],
    remind: t('Đừng nhìn cá, nhìn cái phao ấy. Đừng nghe sóng, nghe lòng mình.'),
    thanks: [them(t('Hai con vừa đẹp nồi canh. Tay cháu có duyên với nước, nước nó nhớ người đấy.')), them(t('Ông khách ngày xưa cũng đứng đúng mép bè này. Chờ nắng chiều nhé, lúc hai hòn đá quay sang nhìn nhau. Sáng ra là ngược sáng.'))],
  },
]
