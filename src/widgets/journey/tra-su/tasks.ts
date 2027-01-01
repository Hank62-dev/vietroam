import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'
import { BLOSSOMS, PANS, TRAPS } from './layout'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'tra-su-dien-dien', sketchId: 'xuong-vao-tham-beo', giverId: 'di-ut-sen', craft: 'pick', thing: 'sesbania', prompt: t('Hái bông điên điển'),
    title: t('Hái điên điển với dì Út Sen'), goal: t('Hái bông điên điển ở năm bụi ven nước, lúc nắng chưa kịp gọi hết mùi thơm đi.'), where: t('Mép nước bên trái bến xuồng'),
    at: BLOSSOMS,
    rumour: t('Muốn biết ổng ngồi đâu mà vẽ mấy chiếc xuồng thì hỏi dì Út Sen, người hái điên điển dọc mé nước. Dì nhớ dai lắm, nhớ từ con nước tới con người.'),
    ask: [them(t('Mùa này nước lên tới đâu, điên điển vàng tới đó. Mà bông này phải hái sớm, trưa nắng là nó rũ, buồn hiu.')), them(t('Dì hái nãy giờ mới nửa rổ, chiều nay nhà có khách xa. Con phụ dì năm bụi kia nghen, hái bông thôi, chừa nụ lại cho ngày mai.')), me(t('Dạ, con hái nhẹ tay, không làm động giấc của nụ đâu dì.'))],
    remind: t('Còn bụi chưa hái kìa con. Nắng lên tới ngọn tràm rồi đó.'),
    thanks: [them(t('Trời, vàng cả rổ! Nhìn vô mà tưởng con hốt nắng đem về cho dì.')), them(t('Ông nội con hồi đó ngồi ngay đầu bến, chân thòng xuống nước. Xuồng chèo vô rừng, bèo rẽ ra một đường rồi khép lại như chưa từng có ai đi qua. Ổng vẽ đúng cái đường đó.'))],
  },
  {
    id: 'tra-su-tham-lop', sketchId: 'rung-nhin-tu-tren', giverId: 'chu-tam-lop', craft: 'gather', thing: 'traps', prompt: t('Kéo cái lợp lên'),
    title: t('Thăm lợp với chú Tám'), goal: t('Đi dọc cầu tre, kéo lên bốn cái lợp cá đã ngủ dưới bèo từ đêm qua.'), where: t('Đầu cầu tre, bìa rừng tràm'),
    at: TRAPS,
    rumour: t('Tấm vẽ rừng từ trên cao hả? Ra đầu cầu tre hỏi chú Tám Lợp. Chiều nào chú cũng lên tháp đếm cò về, đếm lộn hoài mà vẫn đếm.'),
    ask: [them(t('Lợp đặt từ hôm qua, bốn cái, nằm dọc cây cầu. Con nước này cá linh đi từng bầy, đông như học trò tan trường.')), them(t('Mà cái lưng chú nó biểu tình từ sáng. Con đi dọc cầu, thấy cọc nào có dây thì kéo lên giùm. Cá nhỏ thì thả, để mai mốt nó lớn nó nhớ ơn mình.')), me(t('Dạ. Con đi thăm coi cá đêm qua nằm mơ thấy gì.'))],
    remind: t('Đủ bốn cái chưa con? Cứ đi theo cầu, thấy dây là thấy lợp.'),
    thanks: [them(t('Chà, cá linh non, lấp lánh như ai xé trăng bỏ vô rọ. Trưa nay có nồi canh chua rồi.')), them(t('Con leo lên tháp đi, lên lúc nắng xiên. Cò về rợp trời, đậu trắng cả ngọn tràm. Ông nội con đứng trên đó hỏi chú đúng một câu: xanh tới đâu vậy em? Chú nói: dạ, xanh tới hết con mắt.'))],
  },
  {
    id: 'tra-su-thang-duong', sketchId: 'hang-thot-not', giverId: 'chi-neang-soc', craft: 'beat', thing: 'syrup', prompt: t('Khuấy chảo đường'), first: t('Cầm vá, khuấy chảo đường'),
    title: t('Thắng đường với chị Néang Sóc'), goal: t('Khuấy đều ba chảo nước thốt nốt, cho tới khi nước trong hóa thành mật, mật hóa thành chiều.'), where: t('Lò đường giữa đồng, qua nhánh cầu tre phía đông'),
    at: PANS,
    rumour: t('Hàng thốt nốt thì qua bên đồng, tìm lò đường của chị Néang Sóc. Đi theo mùi ngọt là tới, không cần hỏi đường.'),
    ask: [them(t('Nước thốt nốt lấy xuống là phải nấu liền, để lâu nó chua, nó giận. Ba chảo này canh từ sáng, giờ tới khúc quyết định.')), them(t('Khúc này mà ngừng tay là khét. Anh chị khuấy giùm em, đều đều thôi, như ru em ngủ. Người Khmer mình nói, đường ngon là đường nghe được tiếng hát.')), me(t('Vậy để mình vừa khuấy vừa hát nhỏ.'))],
    remind: t('Còn chảo chưa tới đó. Chừng nào đường sánh như mắt người thương là được.'),
    thanks: [them(t('Coi kìa, vàng óng! Giọt này rớt xuống là đông thành nắng.')), them(t('Ông ngoại em trèo thốt nốt cả đời. Ổng kể có người họa sĩ tới từ lúc gà chưa gáy, đứng trên bờ ruộng chờ mặt trời mọc sau mấy hàng cây. Anh chị ra bờ đê phía bìa rừng mà đứng, sớm nghen, trễ là nắng nó tan mất.'))],
  },
]
