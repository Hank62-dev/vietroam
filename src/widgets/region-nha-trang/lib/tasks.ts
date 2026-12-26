import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import type { Line } from '@/shared/config/line'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { groundHeight, islandHeight, shoreZ } from './terrain'

const them = (text: string): Line => ({ from: 'them', text }), me = (text: string): Line => ({ from: 'me', text })
const on = (x: number, z: number): Vec3 => [x, groundHeight(x, z) + 0.02, z], out = (x: number, z: number): Vec3 => [x, islandHeight(x, z) + 0.06, z]
/** With the feet at the edge of the water. */
const edge = (x: number) => on(x, shoreZ(x) + 1.4)

/** People who are there for the work that has to be done. All of it is fiction. */
export const HELPERS: Npc[] = [
  { id: 'co-bay', name: t('Cô Bảy'), position: on(-325, 23.2), yaw: 1.2, look: { body: 'female-adult-12', shirt: '#8a5a3f', tan: 0.7, hat: true }, lines: () => [them(t('Hoa dưới chân tháp này bà con thay nhau chăm. Lên lễ thấy hoa tươi, lòng cũng nở theo.'))] },
  { id: 'anh-long', name: t('Anh Long'), position: out(238.5, -819.6), yaw: 2.6, look: { body: 'male-adult-01', shirt: '#2f7a86', tan: 0.9 }, lines: () => [them(t('San hô ngoài kia đang mọc lại từng chút, như một khu rừng tập thở. Mình đừng giẫm lên là giúp nó nhiều lắm rồi.'))] },
]

export const TASKS: Task[] = [
  {
    id: 'nha-trang-ca', sketchId: 'vinh-buoi-som', giverId: 'bac-tu', craft: 'fish', thing: 'fish', yaw: 0, prompt: t('Quăng câu'),
    title: t('Câu cá với bác Tư'), goal: t('Ra mép sóng, câu hai con cá cho nồi canh chua của bác Tư, mượn biển chút vị ngọt.'), where: t('Bên mấy chiếc thuyền gỗ'),
    at: [edge(-28), edge(-14)],
    rumour: t('Tấm vẽ vịnh thì ngay bãi này thôi. Mà con câu giùm bác hai con cá đã. Nồi canh chua sôi rồi, nó hát hoài mà chưa có cá.'),
    ask: [them(t('Cần câu bác dựng sẵn mé nước đó. Con quăng ra, thấy phao chìm hẳn thì giật.')), them(t('Cá kéo mạnh thì nhả tay cho nó mệt, đừng có giằng co. Với biển phải mềm lòng, hồi đó bác chỉ ông nội con y vậy.')), me(t('Ông con câu được không bác?')), them(t('Được có một con, mà ổng thả. Ổng nói mắt nó đẹp quá, như có cả buổi sáng trong đó.'))],
    remind: t('Phao nhấp nhấp là nó giỡn. Chìm hẳn mới giật nghe con.'),
    thanks: [them(t('Trời, hai con! Hơn ông nội con rồi đó. Mà ổng câu được thứ khác, ổng câu được cả biển.')), them(t('Tấm vẽ vịnh thì phải dậy sớm. Ổng ngồi ngay chỗ mấy chiếc ghe này, lúc mặt trời mới lên, nước còn hồng như má trẻ con.'))],
  },
  {
    id: 'nha-trang-hoa', sketchId: 'thap-tren-doi', giverId: 'co-bay', craft: 'water', thing: 'flowers', prompt: t('Tưới hoa'),
    title: t('Tưới hoa dưới chân tháp'), goal: t('Tưới ba luống hoa đang rũ dưới chân đồi, cho tháp cổ có màu mà ngắm.'), where: t('Dưới chân đồi Tháp Bà, qua cầu Xóm Bóng'),
    at: [on(-337.5, 22.4), on(-316.5, 15.6), on(-340, 16.4)],
    rumour: t('Tấm vẽ tháp thì đi dọc bờ biển về hướng bắc, qua cầu Xóm Bóng. Gặp cô Bảy, người ru hoa dưới chân tháp, phụ cổ tưới mấy luống rồi hỏi.'),
    ask: [them(t('Nắng Nha Trang mà quên một buổi là hoa gục liền, dỗi như người yêu. Cô còn phải quét bậc đá nữa.')), them(t('Con tưới giùm cô ba luống dưới này nghe. Tưới gốc thôi, chiều mát hoa tự ngẩng lên tìm trời.'))],
    remind: t('Luống nào còn gục là còn đợi nước đó con.'),
    thanks: [them(t('Mát rồi, coi nó đứng dậy kìa, cả luống như vừa mỉm cười. Cảm ơn con nghe.')), them(t('Hồi xưa có ông họa sĩ ngồi ngay chân bậc đá đó, ngó lên tháp cả buổi, bóng chiều phủ kín vai mà không hay. Con đứng chỗ đó là trúng.'))],
  },
  {
    id: 'nha-trang-bai-dao', sketchId: 'nhin-tu-dao', giverId: 'anh-long', craft: 'gather', thing: 'litter', prompt: t('Nhặt rác'),
    title: t('Dọn bãi đảo với anh Long'), goal: t('Nhặt rác sóng đưa vào bãi, có bốn chỗ, cho rừng san hô dễ thở.'), where: t('Bãi trên đảo Hòn Tre, đi cáp treo'),
    at: [out(244.5, -813.6), out(232.5, -819.6), out(241.5, -825.6), out(228, -822.6)],
    rumour: t('Tấm vẽ từ ngoài đảo thì đi cáp treo ra. Có thằng Long lặn giữ rừng san hô ngoài đó, con phụ nó dọn bãi rồi nó chỉ chỗ.'),
    ask: [them(t('Em lặn được không? Không hả, vậy dọn trên bờ giúp anh, dưới lòng xanh để anh lo.')), them(t('Rác trên bãi mà không nhặt thì đêm nước lên lại cuốn ra san hô, phủ lên giấc ngủ của nó.')), me(t('Dạ, em nhặt hết cho.'))],
    remind: t('Còn mấy chỗ dọc bãi đó em.'),
    thanks: [them(t('Sạch bong. Chiều nay san hô thở được rồi, biển cũng nhẹ người.')), them(t('Muốn thấy cả thành phố thì ra mép nước, quay mặt về đất liền. Canh buổi chiều, nắng xiên, phố mỏng như một nét bút.'))],
  },
]
