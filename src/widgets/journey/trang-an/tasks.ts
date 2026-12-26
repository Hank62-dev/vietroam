import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [
  { id: 'ong-tu', name: t('Ông Lân'), position: [-49.5, 2.66, -144], yaw: -1.4, look: { body: 'male-adult-14', shirt: '#6b5a44', tan: 0.8 }, lines: () => [them(t('Sân này quét sạch rồi gió lại thổi lá xuống. Thế mới có việc mà làm, mới có cớ mà gặp lá chứ.'))] },
  { id: 'chi-thom', name: t('Chị Thơm'), position: [74.2, 1.95, 130.4], yaw: 1.4, look: { body: 'female-adult-12', shirt: '#7a4a3a', trousers: '#2a2c30', tan: 0.8, hat: true }, lines: () => [them(t('Lúa mới cấy trông lơ thơ thế thôi, mươi hôm nữa là xanh kín, xanh tới tận chân mây.'))] },
]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'trang-an-ben', sketchId: 'dam-nuoc-som', giverId: 'co-ngan', craft: 'gather', thing: 'litter', prompt: t('Nhặt rác'),
    title: t('Dọn bến thuyền cùng cô Ngần'), goal: t('Nhặt hết rác khách để lại quanh bến, có bốn chỗ, cho mặt nước lại soi được trời.'), where: t('Ở bến thuyền'),
    at: [[-5, 1.98, 117], [4, 1.98, 115.5], [-17, 1.98, 115.5], [-3.5, 1.98, 121]],
    rumour: t('Tấm mặt nước thì gần đây thôi. Mà cháu giúp cô nhặt mấy mẩu rác quanh bến đã nhé, gió thổi xuống đầm là khổ con cá, xấu cả bóng núi.'),
    ask: [them(t('Hôm qua khách đông, bến bẩn quá. Cháu nhặt giúp cô một vòng, cho nước nó dễ thở.')), me(t('Vâng, để cháu.'))],
    remind: t('Còn mấy chỗ nữa quanh bến thôi cháu.'),
    thanks: [them(t('Sạch hẳn rồi. Nước đầm này trong là nhờ ai cũng cúi xuống một cái như thế, cúi xuống là thấy trời.')), them(t('Ông cháu ngồi ở mép bờ đá phía bên trái bến. Đi sớm, lúc núi còn soi gương. Nắng lên cao là nước hết trong.'))],
  },
  {
    id: 'trang-an-cay', sketchId: 'phu-duoi-nui', giverId: 'ong-tu', craft: 'plant', thing: 'sapling', prompt: t('Trồng cây'),
    title: t('Trồng cây với ông Lân'), goal: t('Đào hố, đặt cây rồi tưới, gửi bóng mát cho người mai sau. Có hai hố ngoài sân phủ.'), where: t('Sân Phủ Khống, phải đi thuyền'),
    at: [[-42, 2.12, -135.1], [-45, 2.18, -147]],
    rumour: t('Tấm có mái phủ là Phủ Khống, đi thuyền chui qua hang mới tới. Ông Lân trông phủ đang trồng lại hàng cây, cháu đỡ ông một tay. Chuyện ngày xưa, ông cất cả trong chòm râu đấy.'),
    ask: [them(t('Khẽ thôi cháu nhé, chỗ thờ tự, tới gió cũng đi nhón chân. Cháu cầm cuốn sổ kia... trông quen lắm.')), them(t('Bão năm ngoái quật mất hai cây ngoài sân, để lại hai khoảng trời trống. Ông có cây non đây mà tay run, cuốc không nổi. Cháu trồng giúp ông với.'))],
    remind: t('Cuốc cho đủ sâu, lấp đất rồi hẵng tưới. Cây non cần nước hơn cần nắng, như trẻ con cần ru hơn cần dạy.'),
    thanks: [them(t('Vài chục năm nữa có người ngồi dưới bóng này mà chẳng biết ai trồng. Cho đi mà không để lại tên, thế mới đẹp.')), them(t('Ông khách vẽ tranh thì ngồi trên sân gạch, gần cổng, nhìn vào. Ông nhớ vì hôm ấy lá rụng quanh ông ấy, mà không ai nỡ quét.'))],
  },
  {
    id: 'trang-an-cay-lua', sketchId: 'song-nhin-tu-dinh', giverId: 'chi-thom', craft: 'plant', thing: 'rice', prompt: t('Cấy lúa'),
    title: t('Cấy nốt ruộng cho chị Thơm'), goal: t('Xuống ruộng, cấy đủ bốn ô còn trống, viết nốt mấy dòng xanh lên mặt nước.'), where: t('Ruộng dưới chân Hang Múa'),
    at: [[70.4, 1.92, 129.2], [72, 1.92, 129.2], [70.4, 1.92, 130.8], [72, 1.92, 130.8]],
    rumour: t('Tấm con sông mảnh như sợi chỉ thì phải lên Hang Múa. Dưới chân núi có chị Thơm đang cấy, giúp chị ấy vài hàng rồi hỏi lối lên trời.'),
    ask: [them(t('Em ơi, có vội không? Mạ nhổ từ sáng, không cấy xong hôm nay là héo mất, là lỡ cả một mùa thương.')), them(t('Lùi mà cấy, ba bốn dảnh một khóm, ấn nhẹ cho gốc ngập bùn. Đừng cắm sâu quá, lúa ngạt. Có những việc phải lùi mới thấy mình đang tiến.')), me(t('Em làm thử, chị xem hộ em nhé.'))],
    remind: t('Còn ô trống kìa em. Cứ lùi dần, khắc thẳng hàng.'),
    thanks: [them(t('Thẳng hàng như thơ lục bát! Lần sau về mùa gặt, chị mời cơm gạo mới.')), them(t('Muốn thấy con sông thì leo hết bậc đá lên chỗ con rồng. Chiều xuống hẵng lên, lúc sông buông dải lụa vàng. Sáng ra là chói.'))],
  },
]
