import type { Line } from '@/entities/npc'
import { t } from '@/shared/i18n'

// What one asks a stranger who has become a friend. Opinions and everyday life only: whatever can be looked up stands on the boards, with its sources.

const WHEN = t('Mình nên ra đây lúc nào ạ?'), WORK = t('Làm nghề ở đây có cực lắm không ạ?'), MORNING = t('Người ở đây hay ăn gì buổi sáng ạ?'), CHILD = t('Hồi nhỏ ở đây chơi gì ạ?'), MIND = t('Đi quanh đây cần nhớ gì không ạ?')

const TOPICS: Record<string, [ask: string, answer: string][]> = {
  'nha-trang': [
    [WHEN, t('Sớm tinh mơ. Nước lặng như tờ giấy, người ta ra tắm biển xong rồi mới về đi làm.')],
    [WORK, t('Cực chứ. Đêm đi, sáng về, có bữa lưới nhẹ tênh. Nhưng nằm bờ hai hôm là nhớ mùi nước mặn.')],
    [MIND, t('Nắng ở đây ngọt lắm, không hay đâu, tối về mới rát. Đội nón vô, uống nước nhiều vô.')],
  ],
  'ha-long': [
    [WHEN, t('Lúc sương chưa tan. Mấy hòn đảo hiện ra từ từ, như có người đang vẽ dở.')],
    [CHILD, t('Nhảy từ mạn thuyền xuống bơi. Người làng chài hay nói đùa là biết bơi trước rồi mới biết đi.')],
    [MIND, t('Đừng bẻ thạch nhũ, đừng thả rác xuống vịnh. Nước này nuôi cả làng đấy.')],
  ],
  'trang-an': [
    [WHEN, t('Chiều muộn. Thuyền vãn, nghe rõ cả tiếng cò vỗ cánh trong núi.')],
    [WORK, t('Chèo bằng tay mỏi thì đổi sang chèo bằng chân. Khách cứ tròn mắt, chứ cô quen từ bé.')],
    [MIND, t('Vào hang thì cúi đầu xuống nhé. Đá nó chẳng tránh mình đâu.')],
  ],
  'ha-noi': [
    [WHEN, t('Sáu giờ sáng, lúc các cụ ra tập thể dục. Hồ khi ấy là của người Hà Nội, chưa của ai khác.')],
    [MORNING, t('Phở, bún, xôi, mỗi hôm một thứ. Ăn xong ghé chén nước chè là đủ một buổi sáng.')],
    [WORK, t('Ngồi bán nước mà biết hết chuyện cả phố. Ai vui ai buồn, nhìn cách cầm chén là đoán được.')],
  ],
  'sa-pa': [
    [WHEN, t('Sau cơn mưa. Mây chui lên từ dưới thung lũng, ruộng lúc có lúc không.')],
    [WORK, t('Một bộ váy thêu mấy tháng mới xong. Vội thì mũi chỉ nó xấu, ai nhìn cũng biết.')],
    [MIND, t('Muốn chụp ảnh ai thì hỏi một câu đã. Cười rồi hỏi, ít người từ chối lắm.')],
  ],
  'ha-giang': [
    [WHEN, t('Nắng lên qua đỉnh núi thì dòng sông bên dưới mới chịu sáng. Chờ được thì chờ.')],
    [CHILD, t('Chăn dê trên đá. Con dê đi được chỗ nào thì mình đi được chỗ đó.')],
    [MIND, t('Đường đèo thì đi chậm thôi. Cảnh nó đứng đó, không chạy mất.')],
  ],
  'hue': [
    [WHEN, t('Chiều tà, đứng bên ni nghe chuông bên tê sông. Răng mà buồn rứa, mà ai cũng muốn nghe.')],
    [MORNING, t('Bún bò, cơm hến, bánh canh. Cay xé lưỡi, mà thiếu cay thì không phải Huế mô.')],
    [MIND, t('Vô chỗ thờ tự thì ăn mặc kín đáo, nói nhỏ thôi hí.')],
  ],
  'da-nang': [
    [WHEN, t('Chập tối. Đèn trên cầu bật lên là cả con sông đổi áo.')],
    [CHILD, t('Câu cá chớ chi nữa. Cả ngày được hai con, về vẫn khoe như được hai chục.')],
    [MIND, t('Biển coi hiền chớ có bữa sóng lớn. Thấy cờ đỏ thì ngồi trên bờ ngó thôi.')],
  ],
  'hoi-an': [
    [WHEN, t('Sáng sớm, hàng quán chưa mở. Tường vàng, nắng xiên, cả con phố như của riêng mình.')],
    [WORK, t('Một cái lồng đèn qua tay mấy người mới xong. Vót tre, dán vải, rồi phơi. Trời mưa là nghỉ, khỏi cãi.')],
    [MIND, t('Đi bộ thôi. Phố này nhỏ, đi nhanh là hết mất, uổng lắm.')],
  ],
  'da-lat': [
    [WHEN, t('Sáng sớm, sương còn nằm trên mặt hồ. Mặc áo ấm vô rồi hẵng ra.')],
    [WORK, t('Đan một cái áo len mất cả tuần. Nên người bán len ai cũng thương mấy hôm trở gió.')],
    [MIND, t('Hoa ngoài đường là để ngắm, đừng hái. Ai cũng hái một bông thì còn gì là Đà Lạt.')],
  ],
  'buon-ma-thuot': [
    [WORK, t('Cây cà phê thì cả năm chăm, chỉ có một mùa hái. Tay ai sạm đen vì nhựa là người chịu khó đó.')],
    [CHILD, t('Nghe kể chuyện bên bếp lửa trong nhà dài. Đêm nào ngủ quên thì sáng đi hỏi lại khúc cuối.')],
    [MIND, t('Vào nhà dài thì chào người lớn trước. Thấy chiêng muốn gõ thì hỏi một tiếng đã.')],
  ],
  'ho-chi-minh': [
    [MORNING, t('Cơm tấm, hủ tiếu, bánh mì, ly cà phê sữa đá. Sài Gòn ăn cả ngày, không riêng gì buổi sáng.')],
    [WHEN, t('Chiều mát, lúc tan sở. Ồn thiệt, mà vắng tiếng ồn đó vài bữa là thấy thiếu.')],
    [MIND, t('Qua đường thì ngó hai bên, đưa tay xin đường rồi đi đều đều. Đừng chạy, cũng đừng khựng lại.')],
  ],
  'cai-rang': [
    [WHEN, t('Năm, sáu giờ sáng. Nắng lên cao là ghe về gần hết rồi, tới trễ chỉ còn thấy nước.')],
    [WORK, t('Ngủ trên ghe, nấu trên ghe, bán cũng trên ghe. Được cái nhà đi tới đâu thì xóm giềng theo tới đó.')],
    [MORNING, t('Tô hủ tiếu chuyền từ ghe này qua ghe kia. Cầm cho chắc, sóng nhồi một cái là đi luôn tô.')],
  ],
  'phu-quoc': [
    [WHEN, t('Lúc mặt trời lặn. Ở đây mặt trời xuống tận mặt biển, coi hoài không chán.')],
    [WORK, t('Nước mắm phải nằm chờ cả năm trong thùng. Nghề này không dạy người ta giàu, chỉ dạy biết chờ.')],
    [MIND, t('San hô đừng đạp lên, sao biển đừng nhấc khỏi nước. Nó sống, chớ không phải đồ lưu niệm.')],
  ],
}

const them = (text: string): Line => ({ from: 'them', text })

/** A word about the hour. */
const greeting = (hour: number) => (hour < 5 || hour >= 18.5 ? t('Tối rồi mà còn ra đây à? Đi đứng cẩn thận nhé.') : hour < 10 ? t('Dậy sớm vậy là được ngắm cảnh đẹp nhất rồi đó.') : hour < 15 ? t('Nắng gắt quá, vào bóng râm đứng nói chuyện cho mát.') : t('Chiều rồi, gió mát hẳn ra.'))

/** Leaving comes first, for whoever has no time. Every question can be asked once. */
const menu = (topics: [string, string][]): Line => ({
  from: 'me', text: '...',
  choices: [{ text: t('Xin phép đi tiếp ạ.'), then: [them(t('Ừ, đi chơi vui nhé.'))] }, ...topics.map(([ask, answer]) => ({ text: ask, then: [them(answer), ...(topics.length > 1 ? [menu(topics.filter(([other]) => other !== ask))] : [])] }))],
})

export const chat = (regionId: string, hour: number, lines: Line[]): Line[] => (TOPICS[regionId] ? [them(greeting(hour)), ...lines, menu(TOPICS[regionId])] : lines)
