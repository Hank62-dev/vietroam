import type { Line } from '@/entities/npc'
import { t } from '@/shared/i18n'

// What one asks a stranger who has become a friend. Opinions and everyday life only: whatever can be looked up stands on the boards, with its sources.

const WHEN = t('Mình nên ra đây lúc nào ạ?'), WORK = t('Làm nghề ở đây có cực lắm không ạ?'), MORNING = t('Người ở đây hay ăn gì buổi sáng ạ?'), CHILD = t('Hồi nhỏ ở đây chơi gì ạ?'), MIND = t('Đi quanh đây cần nhớ gì không ạ?')

const TOPICS: Record<string, [ask: string, answer: string][]> = {
  'nha-trang': [
    [WHEN, t('Sớm tinh mơ. Nước lặng như tờ giấy chưa ai viết, người ta ra tắm biển xong rồi mới về đi làm.')],
    [WORK, t('Cực chứ. Đêm đi, sáng về, có bữa lưới nhẹ tênh, chỉ có trăng nằm trong đó. Nhưng nằm bờ hai hôm là nhớ mùi nước mặn.')],
    [MIND, t('Nắng ở đây ngọt lắm, nó hôn mình mà mình không hay, tối về mới rát. Đội nón vô, uống nước nhiều vô.')],
  ],
  'ha-long': [
    [WHEN, t('Lúc sương chưa tan. Mấy hòn đảo hiện ra từ từ, như có người đang vẽ dở một giấc mơ.')],
    [CHILD, t('Nhảy từ mạn thuyền xuống bơi, vỡ cả mảnh trời dưới nước. Người làng chài hay nói đùa là biết bơi trước rồi mới biết đi.')],
    [MIND, t('Đừng bẻ thạch nhũ, đừng thả rác xuống vịnh. Nước này nuôi cả làng đấy, như một người mẹ.')],
  ],
  'trang-an': [
    [WHEN, t('Chiều muộn. Thuyền vãn, nghe rõ cả tiếng cò vỗ cánh, gấp lại một ngày trong núi.')],
    [WORK, t('Chèo bằng tay mỏi thì đổi sang chèo bằng chân. Khách cứ tròn mắt, chứ cô quen từ bé, dòng sông nó thuộc nhịp chân cô rồi.')],
    [MIND, t('Vào hang thì cúi đầu xuống nhé. Đá nó chẳng tránh mình đâu, nó già hơn mình cả triệu tuổi.')],
  ],
  'ha-noi': [
    [WHEN, t('Sáu giờ sáng, lúc các cụ ra tập thể dục, hồ còn đang chải tóc bằng gió. Khi ấy hồ là của người Hà Nội, chưa của ai khác.')],
    [MORNING, t('Phở, bún, xôi, mỗi hôm một thứ. Ăn xong ghé chén nước chè, nghe thành phố thở, là đủ một buổi sáng.')],
    [WORK, t('Ngồi bán nước mà biết hết chuyện cả phố. Ai vui ai buồn, ai đang thương ai, nhìn cách cầm chén là đoán được.')],
  ],
  'sa-pa': [
    [WHEN, t('Sau cơn mưa. Mây chui lên từ dưới thung lũng, ruộng lúc có lúc không, như nhớ như quên.')],
    [WORK, t('Một bộ váy thêu mấy tháng mới xong, thêu cả mùa mưa vào trong đó. Vội thì mũi chỉ nó xấu, ai nhìn cũng biết.')],
    [MIND, t('Muốn chụp ảnh ai thì hỏi một câu đã. Nụ cười đi trước, máy ảnh theo sau, ít người từ chối lắm.')],
  ],
  'ha-giang': [
    [WHEN, t('Nắng trèo qua đỉnh núi rồi thì dòng sông bên dưới mới chịu sáng. Chờ được thì chờ, cái đẹp ở đây dậy muộn.')],
    [CHILD, t('Chăn dê trên đá, đuổi theo mây. Con dê đi được chỗ nào thì mình đi được chỗ đó.')],
    [MIND, t('Đường đèo thì đi chậm thôi. Núi đứng đó đợi mình cả nghìn năm rồi, không chạy mất đâu.')],
  ],
  'hue': [
    [WHEN, t('Chiều tà, đứng bên ni nghe chuông bên tê sông. Răng mà buồn rứa, mà ai cũng muốn nghe, nghe xong lại thương.')],
    [MORNING, t('Bún bò, cơm hến, bánh canh. Cay xé lưỡi, mà thiếu cay thì không phải Huế mô, như thiếu mưa vậy đó.')],
    [MIND, t('Vô chỗ thờ tự thì ăn mặc kín đáo, nói nhỏ thôi hí. Người xưa đang nghỉ, đừng làm động giấc.')],
  ],
  'da-nang': [
    [WHEN, t('Chập tối. Đèn trên cầu bật lên là cả con sông thay áo, đẹp như người sắp đi hẹn hò.')],
    [CHILD, t('Câu cá chớ chi nữa. Cả ngày được hai con, về vẫn khoe như câu được cả con sông.')],
    [MIND, t('Biển coi hiền chớ có bữa giận dữ lắm. Thấy cờ đỏ thì ngồi trên bờ mà thương thôi.')],
  ],
  'hoi-an': [
    [WHEN, t('Sáng sớm, hàng quán chưa mở. Tường vàng, nắng xiên, cả con phố như lá thư viết riêng cho mình.')],
    [WORK, t('Một cái lồng đèn qua tay mấy người mới xong. Vót tre, dán lụa, rồi phơi nắng. Trời mưa là nghỉ, ngồi nghe mái ngói kể chuyện.')],
    [MIND, t('Đi bộ thôi. Phố này nhỏ, đi nhanh là hết mất, như đọc vội một bài thơ hay.')],
  ],
  'da-lat': [
    [WHEN, t('Sáng sớm, sương còn nằm ngủ trên mặt hồ. Mặc áo ấm vô, đi khẽ thôi kẻo nó thức.')],
    [WORK, t('Đan một cái áo len mất cả tuần, đan luôn mấy buổi chiều vô trong đó. Nên người bán len ai cũng thương mấy hôm trở gió.')],
    [MIND, t('Hoa ngoài đường là để ngắm, đừng hái. Thương thì để nó đứng đó mà nở.')],
  ],
  'tra-su': [
    [WHEN, t('Đầu chiều, lúc mưa vừa tạnh. Rừng tràm xả mùi lá ra, hít một hơi là sạch luôn mấy chuyện cũ.')],
    [WORK, t('Giữ rừng là giữ cái im. Mà im giỏi lắm mới nghe được tiếng bèo nó lớn.')],
    [CHILD, t('Mùa nước lên, bọn tui chèo xuồng đi học. Trễ giờ thì nói tại bèo níu, thầy cũng tin.')],
  ],
  'mui-ne': [
    [WHEN, t('Mặt trời mới ló, cát còn mát, gió chưa kịp xóa nếp đêm qua. Đứng trên đồi giờ đó, tự nhiên muốn tha thứ cho hết thảy.')],
    [WORK, t('Đi lưới rùng là phải đi lùi. Chân lùi mà lòng tiến, cứ từng bước, từng bước, kéo được cả buổi sáng vô bờ.')],
    [CHILD, t('Trượt cát tới tối mịt, má kêu không thèm nghe. Về nhà giũ áo ra cả một cái đồi con con.')],
  ],
  'ban-gioc': [
    [WHEN, t('Tháng chín, tháng mười. Nước xanh lại sau mùa lũ, lúa chín vàng tới tận chân thác. Còn trong ngày thì lúc sương chưa kịp mặc áo.')],
    [CHILD, t('Thả ống tre xuống suối, chạy theo xem ống nhà ai tới trước. Cái nào trôi mất thì bảo là nó đi chơi biển.')],
    [MIND, t('Đá dưới thác trơn lắm, cháu đừng ham. Nước nó hát hay, nhưng nó không biết bế người.')],
  ],
  pleiku: [
    [WHEN, t('Tháng mười một, lúc hoa quỳ tràn lên núi. Mà sáng nào có sương thì sáng đó cũng là mùa đẹp nhất.')],
    [WORK, t('Lưng thì mỏi, nhưng ngẩng lên thấy hàng thông, cúi xuống thấy búp non. Mỏi vậy cũng đáng một đời.')],
    [MIND, t('Đừng bẻ hoa quỳ đem về, nó héo trước khi con tới nhà. Để nó vàng ở đây, năm sau mình còn có cớ quay lại.')],
  ],
  'buon-ma-thuot': [
    [WORK, t('Cây cà phê thì cả năm thương, chỉ có một mùa hái. Tay ai sạm đen vì nhựa là người chịu khó đó.')],
    [CHILD, t('Nghe kể chuyện bên bếp lửa trong nhà dài. Đêm nào ngủ quên thì sáng đi hỏi lại khúc cuối, mà mỗi người kể một khác.')],
    [MIND, t('Vào nhà dài thì chào người lớn trước. Thấy chiêng muốn gõ thì hỏi một tiếng đã, chiêng cũng có linh hồn.')],
  ],
  'ho-chi-minh': [
    [MORNING, t('Cơm tấm, hủ tiếu, bánh mì, ly cà phê sữa đá. Sài Gòn thương cái bụng mình cả ngày, không riêng gì buổi sáng.')],
    [WHEN, t('Chiều mát, lúc tan sở, cả thành phố đổ ra tìm nhau. Ồn thiệt, mà vắng tiếng ồn đó vài bữa là thấy thiếu như thiếu người thương.')],
    [MIND, t('Qua đường thì ngó hai bên, đưa tay xin đường rồi đi đều đều như dòng nước. Đừng chạy, cũng đừng khựng lại.')],
  ],
  'cai-rang': [
    [WHEN, t('Năm, sáu giờ sáng, lúc sông còn ngái ngủ. Nắng lên cao là ghe về gần hết rồi, tới trễ chỉ còn gặp nước với mây.')],
    [WORK, t('Ngủ trên ghe, nấu trên ghe, bán cũng trên ghe, thương nhau cũng trên ghe. Được cái nhà đi tới đâu thì xóm giềng theo tới đó.')],
    [MORNING, t('Tô hủ tiếu chuyền từ ghe này qua ghe kia, khói bay ngang sông. Cầm cho chắc, sóng nhồi một cái là đi luôn tô.')],
  ],
  'phu-quoc': [
    [WHEN, t('Lúc mặt trời lặn. Ở đây mặt trời xuống tận mặt biển, coi cả đời chưa thấy hai buổi chiều giống nhau.')],
    [WORK, t('Nước mắm phải nằm chờ cả năm trong thùng. Nghề này không dạy người ta giàu, chỉ dạy biết chờ, mà biết chờ là biết thương.')],
    [MIND, t('San hô đừng đạp lên, sao biển đừng nhấc khỏi nước. Nó đang sống, đang mơ, chớ không phải đồ lưu niệm.')],
  ],
}

const them = (text: string): Line => ({ from: 'them', text })

/** A word about the hour. */
const greeting = (hour: number) => (hour < 5 || hour >= 18.5 ? t('Tối rồi mà còn ra đây à? Trăng cũng buồn ngủ rồi đấy, đi đứng cẩn thận nhé.') : hour < 10 ? t('Dậy sớm vậy là được ngắm trời thay áo rồi đó.') : hour < 15 ? t('Nắng gắt quá, vào bóng râm đứng nói chuyện cho mát.') : t('Chiều rồi, gió dịu hẳn, trời như vừa thở ra.'))

/** Leaving comes first, for whoever has no time. Every question can be asked once. */
const menu = (topics: [string, string][]): Line => ({
  from: 'me', text: '...',
  choices: [{ text: t('Xin phép đi tiếp ạ.'), then: [them(t('Ừ, đi chơi vui nhé, nhớ thương lấy đường đi.'))] }, ...topics.map(([ask, answer]) => ({ text: ask, then: [them(answer), ...(topics.length > 1 ? [menu(topics.filter(([other]) => other !== ask))] : [])] }))],
})

export const chat = (regionId: string, hour: number, lines: Line[]): Line[] => (TOPICS[regionId] ? [them(greeting(hour)), ...lines, menu(TOPICS[regionId])] : lines)
