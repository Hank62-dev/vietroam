import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [
  { id: 'anh-tin', name: t('Anh Tín'), position: [-77.2, 2.27, -79.4], yaw: 1.3, look: { body: 'male-adult-01', shirt: '#3f6f8a', tan: 0.6 }, lines: () => [them(t('Bán ở đây mười năm, em nào học trường nào, em nào đang thương ai, nhìn cách cầm bánh là biết.'))] },
  { id: 'ngoai-hai', name: t('Ngoại Hai'), position: [94.6, 2.27, 141.4], yaw: -1.8, look: { body: 'local-ba-ba-man', shirt: '#cfc6b0', trousers: '#23252c', tan: 0.8, hat: true }, lines: () => [them(t('Sông này nước lớn nước ròng, ngồi hoài mà chưa thấy nó giống hôm qua bữa nào. Chắc nó cũng thay lòng như người ta.'))] },
]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'ho-chi-minh-vai', sketchId: 'nua-cai-cho', giverId: 'co-sau-vai', craft: 'bring', thing: 'parcel', prompt: t('Giao xấp vải'), first: t('Ôm xấp vải lên'),
    title: t('Giao vải cho cô Sáu'), goal: t('Ôm thùng vải tới hai chỗ đặt hàng quanh cửa Nam, chở giùm vài tà áo sắp bay.'), where: t('Cửa Nam chợ Bến Thành'),
    at: [[-60, 2.26, 81.4], [-42.2, 2.26, 78.4], [-64.8, 2.26, 66.6]],
    rumour: t('Cái đồng hồ thì ngay đây. Mà con chạy giùm cô thùng vải cho hai mối quen trước đã. Trưa rồi, người ta hối như hối đò.'),
    ask: [them(t('Chợ đông vầy mà cô bỏ sạp đi giao là mất khách. Con lanh chân, giao giùm cô nghe.')), them(t('Hai mối quen, ngay quanh cửa Nam thôi. Né xe ra, đừng để vải rớt xuống đất, lụa nó biết đau đó.')), me(t('Dạ, con đi cái vèo.'))],
    remind: t('Hai chỗ nhận có vẽ vòng dưới đất đó, dễ kiếm lắm.'),
    thanks: [them(t('Lẹ dữ! Người ta mới gọi khen, hỏi cô kiếm đâu ra cơn gió dễ thương vậy.')), them(t('Vẽ đồng hồ thì ra bãi trước cửa Nam, đứng xéo xéo cho thấy cái tháp. Tám chín giờ sáng, nắng còn hiền, kim còn thong thả.'))],
  },
  {
    id: 'ho-chi-minh-banh', sketchId: 'thu-gui-ve-nha', giverId: 'anh-tin', craft: 'beat', thing: 'cakes', prompt: t('Lật bánh'),
    title: t('Nướng bánh tráng với anh Tín'), goal: t('Lật bánh năm lần đúng lúc, vàng giòn như nắng xế mà không cháy.'), where: t('Trước Nhà thờ Đức Bà'),
    at: [[-79.6, 2.26, -80.4]],
    rumour: t('Bưu điện ở kế bên nhà thờ. Trước đó có thằng Tín nướng bánh tráng, thơm dắt mũi cả con đường. Phụ nó một mẻ là nó dắt tới tận cửa.'),
    ask: [them(t('Bạn ơi cứu anh với! Tan học cái là bu lại hai chục đứa, tiếng cười thì nhiều mà anh có hai tay hà.')), them(t('Canh cho mép bánh hơi cong lên là lật. Sớm thì dai, trễ thì cháy, y như tỏ tình vậy đó.')), me(t('Để em canh lửa cho.'))],
    remind: t('Nhìn mép bánh, đừng nhìn đồng hồ nha.'),
    thanks: [them(t('Giòn rụm, nghe như tiếng cười! Cái này để dành cho bạn, khỏi trả tiền.')), them(t('Bưu điện thì vô hẳn trong sảnh, đứng giữa mà nhìn thẳng vô cuối phòng. Đầu giờ chiều nắng rọi xuống, đẹp như thư ai gởi từ trời.'))],
  },
  {
    id: 'ho-chi-minh-ca', sketchId: 'mai-nha-rong', giverId: 'ngoai-hai', craft: 'fish', thing: 'fish', yaw: -Math.PI / 2, prompt: t('Quăng câu'),
    title: t('Câu cá sông Sài Gòn'), goal: t('Đứng bên bờ kè, câu hai con cá với ngoại Hai, câu luôn một khúc sông chiều.'), where: t('Bờ sông trước Bến Nhà Rồng'),
    at: [[98.1, 2.28, 138.4], [98.1, 2.28, 145.9]],
    rumour: t('Nhà Rồng thì qua Cầu Mống mà đi, không thì ra Bạch Đằng ngồi buýt sông. Chiều nào ngoại Hai cũng ngồi đó câu, tóc trắng hơn mây. Câu chung với ổng cho vui.'),
    ask: [them(t('Ngồi đi con. Tui câu ở đây từ hồi tàu lớn còn đậu san sát, còi tàu ngân tới tận giấc ngủ.')), them(t('Còn dư hai cây cần đó. Cá ở sông này khôn, nó rỉa trước, nuốt sau, như thử lòng mình. Phao chìm hẳn mới giật.')), me(t('Dạ, để con thử với ngoại.'))],
    remind: t('Có vội gì đâu con. Câu cá là câu cái buổi chiều, cá chỉ là cái cớ.'),
    thanks: [them(t('Hai con cá, một buổi chiều, một trời gió. Lời quá trời.')), them(t('Muốn thấy mái có rồng thì đứng ngay bờ sông này nhìn vô. Bốn năm giờ chiều, nắng rọi đúng nóc, hai con rồng như sắp cất mình.'))],
  },
]
