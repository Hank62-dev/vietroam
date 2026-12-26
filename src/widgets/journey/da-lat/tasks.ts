import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [{ id: 'chu-thong', name: t('Chú Tư Thông'), position: [43, 9.5, 71.4], yaw: 1.2, look: { body: 'male-adult-14', shirt: '#4a5a3a', tan: 0.7 }, lines: () => [them(t('Rừng thông nghe thì im, mà gió qua một cái là nó hát cả đồi.'))] }]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'da-lat-thong', sketchId: 'ho-trong-suong', giverId: 'chu-thong', craft: 'plant', thing: 'sapling', prompt: t('Trồng cây'),
    title: t('Trồng cây trên đồi thông'), goal: t('Đào hố, đặt cây rồi tưới. Có hai hố trên đồi.'), where: t('Đồi thông phía nam hồ'),
    at: [[38.5, 9.47, 71], [47.5, 9.3, 69.5]],
    rumour: t('Hồ có sương thì lên đồi thông phía nam. Chú Tư Thông đang trồng lại mấy khoảng trống trên đó, con phụ chú một tay đi.'),
    ask: [them(t('Khoảng này bữa trước bão quật mất mấy cây. Để trống vậy vài mùa mưa là đất trôi hết xuống hồ.')), them(t('Con đào giùm chú hai hố. Đất đồi tơi lắm, nhớ lấp cho chặt gốc.')), me(t('Dạ, con cuốc liền.'))],
    remind: t('Đào, đặt cây, rồi tưới. Thiếu bước nào cây cũng buồn.'),
    thanks: [them(t('Được rồi đó. Mai mốt con lên, nó cao hơn con cho coi.')), them(t('Hồ thì đứng ngay mép đồi này mà nhìn xuống. Năm sáu giờ sáng nghe, trễ chút là sương tan hết.'))],
  },
  {
    id: 'da-lat-hoa', sketchId: 'con-ga-tren-thap', giverId: 'chu-vuon', craft: 'water', thing: 'flowers', prompt: t('Tưới hoa'),
    title: t('Tưới hoa cho chú Đông'), goal: t('Tưới ba luống hoa đang rũ trong vườn.'), where: t('Vườn hoa phía bắc hồ'),
    at: [[52, 6.47, -69], [41.6, 6.47, -69], [55.1, 6.47, -72]],
    rumour: t('Con gà thì ở trên nóc nhà thờ. Muốn biết đứng đâu cho đẹp, con hỏi chú Đông trồng hoa, chú ngày nào cũng chở hoa qua đó.'),
    ask: [them(t('Sáng nay giao hoa cho nhà thờ nên chú về trễ, mấy luống này khát tới gục luôn.')), them(t('Con tưới giùm chú. Đi dọc luống, tưới vô gốc, đừng giẫm lên đất tơi.'))],
    remind: t('Còn luống nào rũ là chưa có nước đó con.'),
    thanks: [them(t('Coi kìa, nó đứng dậy liền. Trồng hoa mê nhất là lúc này.')), them(t('Con gà trên tháp thì ra bờ hồ, ngay dưới chân dốc nhà thờ mà nhìn lên. Buổi sáng nghe.'))],
  },
  {
    id: 'da-lat-ga', sketchId: 'san-ga-vang', giverId: 'bac-ga', craft: 'bring', thing: 'parcel', prompt: t('Đặt kiện hàng xuống'), first: t('Ôm kiện hàng lên'),
    title: t('Chuyển hàng cho bác Chuông'), goal: t('Ôm kiện hàng tới hai chỗ trước sân ga.'), where: t('Trước cửa ga Đà Lạt'),
    at: [[123.6, 8.08, 23.4], [114.6, 8.07, 20.4], [125.1, 8.08, 5.4]],
    rumour: t('Ga xe lửa ở phía đông hồ. Tới đó phụ bác Chuông chuyển mấy kiện hàng, rồi nghe bác kể chuyện hồi tàu còn chạy xa.'),
    ask: [them(t('Tàu tới nơi mà hàng còn nằm đây. Hồi trước có cả chục người khuân, giờ còn mình tui.')), them(t('Con ôm giùm hai kiện ra chỗ có vẽ vòng. Đi vòng qua chậu hoa, đừng băng qua đường ray.')), me(t('Dạ, để con khuân cho.'))],
    remind: t('Còn chỗ chưa có hàng kìa con.'),
    thanks: [them(t('Vậy là tàu chạy đúng giờ. Ba tui mà thấy chắc cho con cái còi luôn.')), them(t('Muốn vẽ ga thì đứng trước cửa, lùi ra xa. Xế chiều nắng chiếu ngay mặt tiền, ba cái chóp vàng ươm.'))],
  },
]
