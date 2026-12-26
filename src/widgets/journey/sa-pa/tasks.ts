import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [{ id: 'chi-sung', name: t('Chị Sủng'), position: [7, 3.2, -8.8], yaw: 0.6, look: { body: 'local-hmong', shirt: '#27324f', trousers: '#1f2430', tan: 0.8 }, lines: () => [them(t('Ruộng này ông bà mình đắp từng bậc, như viết từng dòng lên núi. Mình chỉ giữ cho nước đừng chảy đi mất.'))] }]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'sa-pa-vai', sketchId: 'ruong-trong-suong', giverId: 'co-do', craft: 'hang', thing: 'cloth', prompt: t('Phơi vải'),
    title: t('Phơi vải chàm cho cô Dợ'), goal: t('Lấy vải trong rổ, vắt lên ba sào phơi ở đầu bản, cho gió đọc màu xanh.'), where: t('Đầu bản'),
    at: [[-5.1, 22.98, 91.6], [-9.6, 22.98, 88.6], [1.4, 22.95, 91.6]],
    rumour: t('Tấm ruộng thì gần lắm. Mà cô vừa vớt vải khỏi thùng chàm, cháu phơi giúp cô ba sào đã. Để ướt lâu, màu nó khóc loang ra.'),
    ask: [them(t('Vải nhúng chàm phải nhúng rồi phơi, phơi rồi nhúng, mấy chục lần mới ra màu này. Thương cái gì cũng phải thương đi thương lại.')), them(t('Hôm nay có nắng, cháu vắt lên sào giúp cô. Tay có xanh thì đừng lo, là trời dính vào thôi.'))],
    remind: t('Vắt cho phẳng cháu nhé, chỗ nào còn gấp là chỗ ấy màu không tới được.'),
    thanks: [them(t('Đẹp rồi. Cho cô xem tay... Xanh hết cả, thế là bản này nhận cháu rồi.')), them(t('Ra sát hàng rào kia mà nhìn sang. Đi sớm, lúc sương còn cuộn mình dưới suối, ruộng còn ngái ngủ.'))],
  },
  {
    id: 'sa-pa-lua', sketchId: 'cau-qua-suoi', giverId: 'chi-sung', craft: 'plant', thing: 'rice', prompt: t('Cấy lúa'),
    title: t('Cấy ruộng bậc thang'), goal: t('Leo lên mấy bậc ruộng bên kia cầu, cấy bốn góc còn trống, gửi vào nước bốn nắm mùa vàng.'), where: t('Bên kia cầu treo, dưới chân ruộng'),
    at: [[12, 4.3, -13.2], [-12, 4.14, -16.2], [10.5, 5.42, -17.7], [-4.5, 5.26, -17.7]],
    rumour: t('Cái cầu ông vẽ từ bên kia suối. Chị Sủng đang cấy bên ấy, một mình bốn góc ruộng với cả một trời mây, cháu sang đỡ chị ấy đi.'),
    ask: [them(t('Mưa xuống là phải cấy ngay, trời đâu có hẹn hai lần. Mình cấy được giữa ruộng rồi, còn mấy góc trên kia chưa kịp.')), them(t('Đi trên bờ thôi nhé, bờ vỡ là nước theo suối bỏ đi hết.')), me(t('Vâng, em đi nhẹ chân.'))],
    remind: t('Góc nào chưa có lúa thì nước còn soi mây suông thôi.'),
    thanks: [them(t('Bốn góc đủ cả. Tháng Chín bạn quay lại, trong màu vàng kia có phần tay bạn.')), them(t('Muốn thấy cái cầu thì từ đầu cầu bên này rẽ trái một đoạn, rồi ngoảnh lại nhìn về bản, như nhớ ai còn ở bên kia.'))],
  },
  {
    id: 'sa-pa-tho-cam', sketchId: 'nha-tho-tren-doc', giverId: 'chi-may', craft: 'bring', thing: 'parcel', prompt: t('Giao thổ cẩm'), first: t('Ôm hộp thổ cẩm lên'),
    title: t('Giao thổ cẩm cho chị Mẩy'), goal: t('Ôm hộp khăn thêu tới hai chỗ bán quanh quảng trường, mang cả tháng trời của chị Mẩy đi khoe.'), where: t('Quảng trường thị trấn'),
    at: [[-14, 30.05, 116.4], [-27.5, 30.05, 112], [-2, 30.05, 129.9]],
    rumour: t('Nhà thờ thì leo ngược lên thị trấn. Chị Mẩy ngồi thêu ngoài quảng trường, kim đi tới đâu hoa nở tới đó. Chị ấy đang cần người chạy hàng.'),
    ask: [them(t('Mình thêu xong mẻ khăn này mà chân đau, hoa thì nở rồi mà không mang đi được.')), them(t('Bạn ôm giúp mình tới hai chỗ bán quanh quảng trường. Khăn thêu bằng cả một tuần trăng đấy, đừng để dính mưa.')), me(t('Mình ôm thật cẩn thận.'))],
    remind: t('Hai chỗ nhận ở hai góc quảng trường thôi.'),
    thanks: [them(t('Họ nhận đủ rồi. Bạn xem này, mặt trái cũng đẹp như mặt phải. Người làm thật lòng thì không giấu mặt nào.')), them(t('Nhà thờ thì đứng giữa quảng trường mà nhìn. Buổi sáng nắng mới chạm vào mặt tháp, đá xám cũng biết ửng hồng.'))],
  },
]
