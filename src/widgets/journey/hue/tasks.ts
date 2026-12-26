import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [
  { id: 'chu-phuoc', name: t('Chú Phước'), position: [8.4, 2.06, -90.8], yaw: 1.2, look: { body: 'male-adult-09', shirt: '#5a6f86', tan: 0.6, hat: true }, lines: () => [them(t('Mưa Huế dai lắm, mà tạnh một cái là cây cỏ như mới.'))] },
  { id: 'di-thao', name: t('Dì Thảo'), position: [-123.5, 2.06, -45.4], yaw: 1.2, look: { body: 'local-ba-ba', shirt: '#7a6a8a', trousers: '#23252c', tan: 0.5, hat: true }, lines: () => [them(t('Chiều nghe chuông chùa vọng qua sông, đi mô cũng nhớ.'))] },
]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'hue-non', sketchId: 'sau-vai-muoi-hai-nhip', giverId: 'me-huong', craft: 'beat', thing: 'hats', prompt: t('Khâu một mũi'),
    title: t('Khâu nón với mệ Hường'), goal: t('Khâu năm mũi đều nhau cho xong vành nón.'), where: t('Bờ nam sông Hương'),
    at: [[-7.4, 2.05, 49]],
    rumour: t('Cây cầu thì khỏi đi xa. Mà mắt mệ chừ kém rồi, còn cái nón dở mấy mũi, con khâu giùm mệ rồi mệ chỉ chỗ cho.'),
    ask: [them(t('Lá ni ủi phẳng rồi, xếp lên khuôn rồi, còn vành cuối mệ xỏ kim hoài không trúng.')), them(t('Con khâu cho đều tay. Mũi mô cũng bằng mũi nấy, nón mới tròn.')), me(t('Dạ, mệ ngồi nghỉ đi ạ.'))],
    remind: t('Từ từ thôi con. Nón đội cả đời, chi mà vội.'),
    thanks: [them(t('Đưa lên trời coi... thấy bóng lá trong vành không? Khéo đó.')), them(t('Chừ con men theo bờ sông về phía cầu là thấy đủ sáu vài. Chờ xế chiều hãy vẽ.'))],
  },
  {
    id: 'hue-hoa', sketchId: 'cong-sau-mua', giverId: 'chu-phuoc', craft: 'water', thing: 'flowers', prompt: t('Tưới hoa'),
    title: t('Tưới hoa trước Ngọ Môn'), goal: t('Tưới ba luống hoa đang héo trước cầu đá.'), where: t('Trước cầu đá, Ngọ Môn'),
    at: [[-4.3, 2.04, -92.1], [13, 2.05, -96.6], [-10.3, 2.05, -95.4]],
    rumour: t('Tấm có hồ sen là Ngọ Môn, đi thuyền qua thành. Chú Phước chăm vườn bên nớ, con phụ chú tưới hoa rồi hỏi chỗ.'),
    ask: [them(t('Mấy bữa ni không mưa, hoa gục hết trơn. Mà chú còn cả dãy bên tê chưa tưới.')), them(t('Con tưới giùm ba luống ni hỉ. Nghiêng bình thôi, đừng dội.'))],
    remind: t('Còn luống mô gục đầu là chưa tưới đó con.'),
    thanks: [them(t('Đó, tỉnh lại liền. Cảm ơn con nghe.')), them(t('Muốn thấy cả cổng thì đứng ngay trước cầu đá bắc qua hồ sen. Buổi sáng nắng dịu, nước soi được bóng.'))],
  },
  {
    id: 'hue-canh-kho', sketchId: 'thap-ben-song', giverId: 'di-thao', craft: 'gather', thing: 'driftwood', prompt: t('Nhặt cành khô'),
    title: t('Dọn lối lên chùa'), goal: t('Nhặt cành khô rụng dưới chân bậc đá, có bốn chỗ.'), where: t('Dưới chân chùa Thiên Mụ, đi thuyền'),
    at: [[-128, 2.03, -43.2], [-135.5, 2.03, -43.2], [-119.5, 2.03, -44.6], [-139, 2.1, -44.4]],
    rumour: t('Tháp thì phải lên thuyền, ngược sông tới chân chùa. Dì Thảo sáng mô cũng dọn lối lên bậc đá, con giúp dì một chặp hỉ.'),
    ask: [them(t('Đêm qua gió lớn, cành rụng đầy lối. Người già lên chùa vấp một cái là khổ.')), them(t('Con nhặt giùm dì quanh chân bậc đá ni nghe. Nhè nhẹ thôi, trong chùa đang tụng kinh.'))],
    remind: t('Còn mấy cành dọc bờ sông đó con.'),
    thanks: [them(t('Sạch lối rồi. Làm được chi cho người đi sau, lòng mình cũng nhẹ.')), them(t('Con đứng dưới bậc đá ni mà ngước lên. Buổi chiều nắng rọi, tháp ấm hẳn ra.'))],
  },
]
