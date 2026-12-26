import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [
  { id: 'chu-phuoc', name: t('Chú Phước'), position: [8.4, 2.06, -90.8], yaw: 1.2, look: { body: 'male-adult-09', shirt: '#5a6f86', tan: 0.6, hat: true }, lines: () => [them(t('Mưa Huế dai như một lời chưa nói. Mà tạnh một cái là cây cỏ như mới biết yêu.'))] },
  { id: 'di-thao', name: t('Dì Thảo'), position: [-123.5, 2.06, -45.4], yaw: 1.2, look: { body: 'local-ba-ba', shirt: '#7a6a8a', trousers: '#23252c', tan: 0.5, hat: true }, lines: () => [them(t('Chiều nghe chuông chùa vọng qua sông, đi mô rồi cũng thấy mình còn ở lại.'))] },
]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'hue-non', sketchId: 'sau-vai-muoi-hai-nhip', giverId: 'me-huong', craft: 'beat', thing: 'hats', prompt: t('Khâu một mũi'),
    title: t('Khâu nón với mệ Hường'), goal: t('Khâu năm mũi đều như năm nhịp thở, cho tròn vành nón bài thơ.'), where: t('Bờ nam sông Hương'),
    at: [[-7.4, 2.05, 49]],
    rumour: t('Cây cầu thì khỏi đi xa. Mà mắt mệ chừ nhòe như sông buổi sớm, còn cái nón dở mấy mũi, con khâu giùm mệ rồi mệ chỉ chỗ cho.'),
    ask: [them(t('Lá ni ủi phẳng rồi, xếp lên khuôn rồi, giữa hai lớp lá có câu thơ. Còn vành cuối, mệ xỏ kim hoài không trúng.')), them(t('Con khâu cho đều tay. Mũi mô cũng thương như mũi nấy, nón mới tròn.')), me(t('Dạ, mệ ngồi nghỉ đi ạ, để con khâu nốt câu thơ này.'))],
    remind: t('Từ từ thôi con. Nón che cả một đời con gái, chi mà vội.'),
    thanks: [them(t('Đưa lên trời coi... thấy câu thơ hiện trong lá không? Khéo đó, nắng cũng đọc được rồi.')), them(t('Chừ con men theo bờ sông về phía cầu là thấy đủ sáu vài. Chờ xế chiều hãy vẽ, khi áo trắng với nắng lẫn vô nhau.'))],
  },
  {
    id: 'hue-hoa', sketchId: 'cong-sau-mua', giverId: 'chu-phuoc', craft: 'water', thing: 'flowers', prompt: t('Tưới hoa'),
    title: t('Tưới hoa trước Ngọ Môn'), goal: t('Tưới ba luống hoa đang gục đầu trước cầu đá, cho hoa kịp thức cùng cổng thành.'), where: t('Trước cầu đá, Ngọ Môn'),
    at: [[-4.3, 2.04, -92.1], [13, 2.05, -96.6], [-10.3, 2.05, -95.4]],
    rumour: t('Tấm có hồ sen là Ngọ Môn, đi thuyền qua thành. Chú Phước chăm vườn bên nớ, thương hoa như thương người. Con phụ chú tưới một chặp rồi hỏi chỗ.'),
    ask: [them(t('Mưa ghé một chút rồi đi, chưa kịp thấm tới gốc, hoa gục hết như người thất tình. Mà chú còn cả dãy bên tê chưa tưới.')), them(t('Con tưới giùm ba luống ni hỉ. Nghiêng bình thôi, đừng dội. Hoa cũng cần được dỗ dành.'))],
    remind: t('Còn luống mô gục đầu là còn đợi con đó.'),
    thanks: [them(t('Đó, tỉnh lại liền, như vừa nghe ai gọi tên. Cảm ơn con nghe.')), them(t('Muốn thấy cả cổng thì đứng ngay trước cầu đá bắc qua hồ sen. Buổi sáng nắng dịu, thành in xuống nước, một Huế thành hai.'))],
  },
  {
    id: 'hue-canh-kho', sketchId: 'thap-ben-song', giverId: 'di-thao', craft: 'gather', thing: 'driftwood', prompt: t('Nhặt cành khô'),
    title: t('Dọn lối lên chùa'), goal: t('Nhặt cành khô gió bỏ quên dưới chân bậc đá, có bốn chỗ.'), where: t('Dưới chân chùa Thiên Mụ, đi thuyền'),
    at: [[-128, 2.03, -43.2], [-135.5, 2.03, -43.2], [-119.5, 2.03, -44.6], [-139, 2.1, -44.4]],
    rumour: t('Tháp thì phải lên thuyền, ngược sông tới chân chùa. Dì Thảo sáng mô cũng dọn lối lên bậc đá, con giúp dì một chặp, lòng cũng tĩnh theo.'),
    ask: [them(t('Đêm qua gió lớn, cành rụng đầy lối như chữ rơi khỏi trang kinh. Người già lên chùa vấp một cái là khổ.')), them(t('Con nhặt giùm dì quanh chân bậc đá ni nghe. Nhè nhẹ thôi, trong chùa đang tụng kinh, ngoài ni gió cũng nói khẽ.'))],
    remind: t('Còn mấy cành dọc bờ sông, đang nằm nghe nước chảy đó con.'),
    thanks: [them(t('Sạch lối rồi. Dọn đường cho người đi sau, hóa ra là quét nhẹ cả lòng mình.')), them(t('Con đứng dưới bậc đá ni mà ngước lên. Buổi chiều nắng rọi, tháp ấm như có người vừa thắp một ngọn đèn trong đá.'))],
  },
]
