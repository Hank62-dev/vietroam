import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [{ id: 'bac-thuan', name: t('Bác Thuận'), position: [59.5, 1.34, -41], yaw: 1.3, look: { body: 'male-adult-09', shirt: '#4d6b4a', tan: 0.6, hat: true }, lines: () => [them(t('Hoa ven hồ mỗi mùa một màu áo. Người Hà Nội chẳng cần lịch, nhìn hoa là biết tháng đang yêu ai.'))] }]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'ha-noi-bep', sketchId: 'thap-giua-ho', giverId: 'co-nhan', craft: 'beat', thing: 'coals', prompt: t('Quạt bếp'),
    title: t('Quạt bếp than cho cô Nhàn'), goal: t('Quạt đều tay năm nhịp cho than hồng lên, cho ấm nước cất tiếng hát.'), where: t('Gánh nước chè ven hồ'),
    at: [[-61.3, 1.35, 49.4]],
    rumour: t('Tấm cái tháp thì ông vẽ ngay gần đây thôi. Mà cháu quạt giúp cô bếp than đã, nước chưa reo thì lấy gì mà mời hồ một chén.'),
    ask: [them(t('Sáng nay ẩm, than cứ ngủ mãi không chịu dậy. Cháu quạt giúp cô một lúc, đều tay thôi, mạnh quá là tro bay vào ấm.')), me(t('Vâng, cháu quạt cho.'))],
    remind: t('Đều tay cháu ạ. Quạt như ru, đừng quạt như đuổi ruồi. Than cũng cần được dỗ.'),
    thanks: [them(t('Nước reo rồi đấy, nghe không? Ngồi xuống, cô rót cho chén đầu, chén có nhiều sương nhất.')), them(t('Ông cháu ngồi ngay lối đi sát hồ, cạnh gánh chè này. Ra sớm nhé, lúc sương còn vương mặt nước như tấm khăn ai bỏ quên.'))],
  },
  {
    id: 'ha-noi-hoa', sketchId: 'cau-do', giverId: 'bac-thuan', craft: 'water', thing: 'flowers', prompt: t('Tưới hoa'),
    title: t('Tưới hoa ven hồ'), goal: t('Tưới ba luống hoa đang rũ bên bờ hồ phía đông, cho mùa kịp nở lại.'), where: t('Bờ hồ phía đông, gần cầu Thê Húc'),
    at: [[55.5, 1.33, -38], [57, 1.33, -32.1], [58.5, 1.33, -46.5]],
    rumour: t('Tấm cầu đỏ ở bờ bên kia. Bác Thuận tưới hoa bên ấy, ngày nào cũng đi ngang chỗ ông vẽ. Cháu đỡ bác một tay rồi hỏi.'),
    ask: [them(t('Nắng thế này mà bơm hỏng, bác xách nước từ lúc trời còn mơ. Còn ba luống nữa, cháu tưới giúp được không?')), them(t('Tưới vào gốc thôi nhé, nước đọng trên cánh là hoa cháy. Thương hoa thì phải thương từ gốc.'))],
    remind: t('Luống nào còn rũ là luống ấy còn khát.'),
    thanks: [them(t('Đấy, vừa uống xong đã ngẩng đầu lên rồi. Hoa cũng như người, có ai nhớ tới là tươi.')), them(t('Vẽ cái cầu thì đừng đứng ngay đầu cầu. Đi chếch sang phải một đoạn, sát mép nước, sẽ thấy nó cong như vầng trăng đỏ nằm nghiêng.'))],
  },
  {
    id: 'ha-noi-chu', sketchId: 'gac-tam-mai', giverId: 'ong-do-tuong', craft: 'bring', thing: 'parcel', prompt: t('Giao giấy đỏ'), first: t('Ôm hộp giấy đỏ lên'),
    title: t('Giao giấy đỏ cho ông đồ'), goal: t('Ôm hộp giấy đỏ tới hai người viết chữ trong Văn Miếu, kẻo chữ hay phải đợi.'), where: t('Trước cổng Văn Miếu'),
    at: [[-124, 1.35, 70.8], [-137.5, 1.33, 66], [-121, 1.33, 52.8]],
    rumour: t('Tấm gác nhiều mái là Khuê Văn Các trong Văn Miếu, theo con phố phía tây. Hỏi ông đồ Tường, người ngồi trước cổng, thả từng nét mực như thả lá.'),
    ask: [them(t('Cuốn sổ kia cho lão xem nét bút nào... Nét này là của người biết chờ mực khô, biết chờ cả lòng mình lắng.')), them(t('Lão đang dở câu đối, mà hai ông bạn đồ hết giấy đỏ. Cháu mang hộ. Chữ đợi giấy thì được, người đợi chữ thì xốn xang.')), me(t('Cháu đi ngay ạ.'))],
    remind: t('Hộp giấy ở cạnh chiếu đấy. Giữ cho phẳng, giấy nhăn là chữ buồn.'),
    thanks: [them(t('Nhanh thế. Người ta bảo chữ Tín viết khó nhất, cháu vừa viết xong bằng đôi chân đấy.')), them(t('Khuê Văn Các thì đi qua gác, tới cạnh giếng rồi ngoảnh lại. Người ta cứ đi thẳng, mấy ai biết sao Khuê đang soi sau lưng mình.'))],
  },
]
