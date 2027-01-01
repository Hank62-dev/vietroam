import type { Line } from '@/shared/config/line'
import { t } from '@/shared/i18n'

/** Something one keeper of a seal sends to another. Whoever gets it remembers one more thing about grandfather, and hands over a piece of his letter. */
export interface Parcel { from: string; to: string; thing: string; /** Said while it is handed over, after the seal. */ give: Line[]; /** Said by whoever gets it. */ thanks: Line[] }

const them = (text: string): Line => ({ from: 'them', text }), me = (text: string): Line => ({ from: 'me', text })

/** One ring through all places, so that everybody gives once and gets once, wherever one begins. */
export const PARCELS: readonly Parcel[] = [
  {
    from: 'nha-trang', to: 'buon-ma-thuot', thing: t('Hũ muối biển'),
    give: [them(t('Còn hũ muối này nữa, bác phơi đúng hôm nắng gắt nhất. Con lên Buôn Ma Thuột thì đưa giùm Amí H’Linh. Người trên đó từng gùi cà phê xuống đây, bác hứa gởi muối mà chưa có ai đi.'))],
    thanks: [
      them(t('Muối Nha Trang hả? Ama tui nhắc hoài: muối dưới đó mặn mà thơm, y như người dưới đó.')),
      them(t('Có chuyện này ama kể mà tui không hiểu. Ông thầy cầm trái cà phê chín trên tay, rồi hỏi: nó đỏ cỡ nào vậy? Ama tưởng ổng giỡn.')),
      them(t('Ổng còn gởi ama mảnh giấy này, xé ra từ một lá thư. Con cầm về, ráp lại coi.')),
    ],
  },
  {
    from: 'buon-ma-thuot', to: 'pleiku', thing: t('Gói cà phê mới rang'),
    give: [them(t('Con có đi ngang Pleiku không? Cho tui gởi già Siu Bônh gói cà phê mới rang. Đường núi thì xa, mà mùi thơm thì đi mau lắm.'))],
    thanks: [
      them(t('Cà phê Buôn Ma Thuột. Thơm vầy thì tối nay làng khỏi ngủ, ngồi kể chuyện tới sáng.')),
      them(t('Hồi đó ổng đứng coi núi hoa quỳ, rồi cúi xuống hỏi đám con nít: vàng này là vàng mật ong hay vàng rơm? Già nói: vàng như tiếng chiêng. Ổng ngồi im, lâu lắm.')),
      them(t('Sau đó có thư gởi lên, bên trong chỉ một mảnh giấy xé. Già để trong gùi, chờ người biết đọc.')),
    ],
  },
  {
    from: 'pleiku', to: 'hoi-an', thing: t('Gói chè Biển Hồ'),
    give: [them(t('Con cầm gói chè này xuống Hội An giùm già, gởi cô Liễu làm đèn. Ổng từng kể cho làng nghe về con bé bưng đèn dầu, tụi già thương tới giờ.'))],
    thanks: [
      them(t('Chè Biển Hồ, gởi cho cô hả? Có người trên núi biết con bé bưng đèn dầu sao, trời!')),
      them(t('Cô mới nghĩ ra. Đêm đó ổng hỏi đèn nhà nào vàng, đèn nhà nào đỏ, cô tưởng ổng thử con nít. Mà nghe xong ổng cảm ơn kỹ lắm, như cô vừa cho mượn thứ gì quý.')),
      them(t('Mảnh giấy này ổng gởi cô hồi cô mở tiệm đèn. Cô ép trong khung lụa, để dành.')),
    ],
  },
  {
    from: 'hoi-an', to: 'da-nang', thing: t('Chiếc lồng đèn gấp'),
    give: [them(t('Chiếc lồng đèn gấp này cô gởi bác Thạch ngoài Đà Nẵng nghe con. Lụa vàng treo bên đá trắng, chắc đẹp như trăng mọc.'))],
    thanks: [
      them(t('Lồng đèn Hội An, nhẹ hều mà sáng cả xưởng đá.')),
      them(t('Chừ bác mới nhớ. Đêm nớ trên tàu, bác tả đá, ổng hỏi miết: trắng là trắng mây, trắng sữa hay trắng răng? Bác tả tới khô cổ, mà trong tay ổng chỉ có cây bút chì.')),
      them(t('Gần sáng, ổng xé cho bác mảnh giấy ni, dặn giữ giùm. Bác ép dưới cục đá, sợ nó bay.')),
    ],
  },
  {
    from: 'da-nang', to: 'hue', thing: t('Hòn chặn giấy đá trắng'),
    give: [them(t('Ra Huế, con đưa mệ Hường hòn chặn giấy ni giùm bác. Gió sông Hương hay lật trang, có hòn đá ngồi lên thì chữ mới yên.'))],
    thanks: [
      them(t('Đá Non Nước đây hí, mát rượi như nước giếng.')),
      them(t('Ba bữa mưa nớ, có lần ổng hỏi mệ: mưa Huế màu chi? Mệ cười, mưa mà cũng có màu. Ổng nói khẽ: với tôi chừ, cái chi cũng màu mưa.')),
      them(t('Mảnh giấy ni mệ cất trong hộp trầu. Mệ đọc hoài mà không dám hiểu.')),
    ],
  },
  {
    from: 'hue', to: 'ha-noi', thing: t('Gói trà ướp sen'),
    give: [them(t('Gói trà ướp sen ni, mệ gởi cô Nhàn ngoài Hà Nội. Người ta rót cho thiên hạ cả đời, để mệ mời lại một ấm.'))],
    thanks: [
      them(t('Chè ướp sen Huế cơ à? Cả đời cô rót cho người, hôm nay mới có người rót cho cô.')),
      them(t('Mẹ cô kể, sáng nào ông ấy cũng hỏi: hồ hôm nay xanh hay xám hả bà? Mẹ cô tưởng ông say chè, bèn tả cho nghe. Thành lệ, sáng nào cũng hỏi, sáng nào cũng tả.')),
      them(t('Mảnh giấy này kẹp dưới khay chè. Nước chè ngả vàng cả rồi, mà chữ thì còn.')),
    ],
  },
  {
    from: 'ha-noi', to: 'ha-long', thing: t('Gói chè nhài'),
    give: [them(t('Xuống Hạ Long, cháu đưa chú Hải gói chè nhài này nhé. Đi biển đêm, có chén chè nóng thì sóng cũng bớt gập ghềnh.'))],
    thanks: [
      them(t('Chè nhài Hà Nội! Thơm thế này, gió vịnh cũng phải đứng lại.')),
      them(t('Bố chú cứ thắc mắc mãi. Ông ấy mê nước vịnh, mà lần nào cũng phải hỏi: chỗ này xanh như lá hay xanh như trời? Bố chú bảo ông nhìn đi. Ông ấy cười: tôi nhìn nhờ mắt bác.')),
      them(t('Mảnh giấy này nằm cùng con dấu trong bọc vải dầu. Chú để riêng ra, đợi người hỏi đúng câu ấy.')),
    ],
  },
  {
    from: 'ha-long', to: 'trang-an', thing: t('Gói mực khô'),
    give: [them(t('Vào Tràng An thì cho chú gửi cô Ngần gói mực khô. Người chèo sông với người chèo biển, tay cùng một thứ chai cả.'))],
    thanks: [
      them(t('Mực Hạ Long, mặn mòi thế này là biết gói bằng cả tấm lòng.')),
      them(t('Tấm vẽ cái nón ấy, ông vẽ xong thì hỏi: quai nón của bà màu gì? Mẹ cô bảo màu tím. Ông viết một chữ “tím” bé tí bên cạnh, chứ không tô.')),
      them(t('Sau lưng tấm vẽ có dán mảnh giấy này. Cô gỡ ra cho cháu, nhẹ tay thôi nhé.')),
    ],
  },
  {
    from: 'trang-an', to: 'sa-pa', thing: t('Túi gạo nếp'),
    give: [them(t('Cô gửi cô Dợ trên Sa Pa túi gạo nếp này. Lúa đồng chiêm lên thăm lúa ruộng bậc, chắc hai bên nhiều chuyện lắm.'))],
    thanks: [
      them(t('Gạo nếp dưới xuôi à? Để cô đồ xôi, nhuộm lá rừng cho đủ màu.')),
      them(t('Mẹ cô hay kể: ông ấy pha chàm xong, giơ lên hỏi có xanh không. Mẹ bảo xanh lắm. Ông ấy cười mà mắt ướt, nói thế là tôi vẽ đúng rồi.')),
      them(t('Mảnh giấy này khâu trong gấu váy mẹ cô. Cô tháo chỉ rồi, cháu cầm lấy.')),
    ],
  },
  {
    from: 'sa-pa', to: 'ha-giang', thing: t('Chiếc khăn chàm'),
    give: [them(t('Lên Hà Giang, cháu đưa chú Sính chiếc khăn chàm này. Đèo bên ấy gió to, quấn vào cho ấm cổ mà hát.'))],
    thanks: [
      them(t('Khăn chàm Sa Pa, dày dặn thật. Quàng vào là gió chịu thua.')),
      them(t('Bức ông ấy tặng, bố chú có hỏi sao không tô. Ông ấy bảo: bác kể tôi nghe sông xanh thế nào đi. Bố chú kể hết một ấm rượu ngô, ông ấy ngồi nghe như nghe hát.')),
      them(t('Mảnh giấy này giắt sau bức tranh, trên vách. Khói hun vàng, nhưng còn đọc được.')),
    ],
  },
  {
    from: 'ha-giang', to: 'ban-gioc', thing: t('Bi đông rượu ngô'),
    give: [them(t('Sang Bản Giốc, cháu đưa ké Thàng bi đông rượu ngô này hộ chú. Người chống bè đứng trong sương cả ngày, phải có chút lửa trong ngực.'))],
    thanks: [
      them(t('Rượu ngô cao nguyên đá! Mở nắp ra đã nghe gió đèo. Ké nhấp một ngụm, còn lại để dành hôm lạnh.')),
      them(t('Bây giờ ké mới dám kể. Giữa thác, ông ấy hỏi: nước chỗ này trắng hay xanh? Ké bảo trên thì trắng, dưới thì xanh như lá chuối non. Ông ấy nhắm mắt lại, cười: vậy là tôi nghe đúng.')),
      them(t('Mảnh giấy này ông ấy nhét trong ống tre ở đầu bè. Ké thay bè ba lần rồi, ống tre thì vẫn giữ.')),
    ],
  },
  {
    from: 'ban-gioc', to: 'ho-chi-minh', thing: t('Con dao Phúc Sen'),
    give: [them(t('Ké gửi cô Sáu Vải trong Sài Gòn con dao Phúc Sen. Dao núi cắt vải phố, ngọt như cắt một dải mây. Đường xa, cháu gói cho kỹ.'))],
    thanks: [
      them(t('Dao rèn tay thiệt nè, nặng mà êm! Cả đời cắt vải, giờ mới có con dao đi từ trên núi xuống tìm mình.')),
      them(t('Hồi đó ổng ngoắc tui lại, hỏi cây vải con ôm màu gì. Tui nói hồng cánh sen. Ổng hỏi tới: cánh sen hồi sáng hay cánh sen hồi chiều? Tui bán vải tới giờ chưa ai hỏi kỹ vậy.')),
      them(t('Rồi ổng cho tui mảnh giấy này. Tui gói trong miếng vải hồng, đúng cây vải hôm đó.')),
    ],
  },
  {
    from: 'ho-chi-minh', to: 'cai-rang', thing: t('Xấp vải bà ba'),
    give: [them(t('Xấp vải này may vừa một áo bà ba, con xuống Cái Răng đưa dì Tư Ghe giùm tui. Màu phù sa đó, mặc ra sông là sông nhận bà con.'))],
    thanks: [
      them(t('Vải đẹp dữ thần! Để dì may, Tết mặc chèo ghe cho con sông nó ngó.')),
      them(t('Tía kể có bữa ổng cầm trái khóm trên tay mà hỏi: nó vàng chưa ông? Khóm chín rục rồi chớ. Hồi đó cả nhà cười. Giờ nghĩ lại, hổng ai cười nữa.')),
      them(t('Tía để lại mảnh giấy này trong hộp trầu trên ghe. Sóng lắc bao nhiêu năm mà hổng ướt.')),
    ],
  },
  {
    from: 'cai-rang', to: 'tra-su', thing: t('Chục trái khóm'),
    give: [them(t('Con lên Trà Sư phải hông? Đem giùm dì chục khóm cho bác Ba Tràm. Ở trong rừng hoài, chắc ổng thèm miếng ngọt của chợ.'))],
    thanks: [
      them(t('Khóm Cái Răng! Thơm vầy chắc cò ngoài kia cũng bay lệch hàng.')),
      them(t('Bữa cuối ổng ở đây, trời gần tối mà ổng cứ ngồi đầu xuồng. Bác hỏi sao chưa vô. Ổng nói: tôi đang học thuộc. Học thuộc cái gì giữa cái rừng tối thui vậy, bác nghĩ hoài không ra.')),
      them(t('Ổng nhét mảnh giấy này vô hốc cây tràm. Cây lớn, ôm nó vô lòng, bác phải đợi tới khi vỏ bong ra mới lấy lại được.')),
    ],
  },
  {
    from: 'tra-su', to: 'phu-quoc', thing: t('Hũ đường thốt nốt'),
    give: [them(t('Mai con ra Phú Quốc thì đem giùm bác hũ đường thốt nốt này cho cô giáo Ngân. Tụi nhỏ ngoài đảo biết mặn rồi, cho tụi nó biết ngọt của đồng.'))],
    thanks: [
      them(t('Đường thốt nốt Bảy Núi! Mai vô lớp, cô bẻ cho mỗi đứa một miếng, học bài tả mùi vị luôn.')),
      them(t('Trong thư năm đó ổng dặn một câu lạ lắm: “Mấy em tả giùm thầy màu biển, càng kỹ càng tốt.” Ba mươi mấy đứa viết ba mươi mấy tờ gởi vô. Ổng viết lại: thầy thấy biển rồi.')),
      them(t('Lá thư sau cùng chỉ có mảnh giấy này. Hồi đó cô tưởng thư bị rách dọc đường.')),
    ],
  },
  {
    from: 'phu-quoc', to: 'mui-ne', thing: t('Túi tiêu đảo'),
    give: [them(t('Ghé Mũi Né, con gởi ông Năm Gió túi tiêu đảo này nghe. Hồi trước ổng đi ghe ngang đây, khen tiêu đảo cay mà hiền.'))],
    thanks: [
      them(t('Tiêu Phú Quốc! Nồi cá kho chiều nay coi như đi du lịch ngoài đảo một chuyến.')),
      them(t('Ông nhớ rồi. Bữa hốt cát đó, ổng chỉ từng nhúm mà hỏi: nhúm này đỏ hả ông, còn nhúm này? Ông nói hồng như má con gái mới lớn. Ổng cười, mà cúi xuống nhìn lâu lắm, như kiếm cái gì mới rớt.')),
      them(t('Sáng sau ổng đi rồi. Mảnh giấy này ổng cài dưới vành thúng. Ông trét thúng bao nhiêu lần, lần nào cũng chừa chỗ đó ra.')),
    ],
  },
  {
    from: 'mui-ne', to: 'da-lat', thing: t('Chai cát nhiều màu'),
    give: [them(t('Con lên Đà Lạt thì đưa cô Mận chai cát này giùm ông. Xứ sương mù, chưng một chai nắng trên bàn cho đỡ nhớ biển.'))],
    thanks: [
      them(t('Trời ơi, cả một bãi biển nằm gọn trong lòng bàn tay. Vàng, đỏ, hồng, lớp nào ra lớp đó.')),
      them(t('Má kể lúc đưa khăn, ổng hỏi: khăn màu gì vậy chị? Má nói đỏ. Ổng quàng vô, gật gật: đỏ thì chắc ấm lắm. Má thương, mà không dám hỏi thêm.')),
      them(t('Mảnh giấy này má quấn làm lõi cuộn len. Đan hết len mới thấy chữ, chắc ổng tính trước rồi.')),
    ],
  },
  {
    from: 'da-lat', to: 'nha-trang', thing: t('Chiếc khăn len đỏ'),
    give: [them(t('Tui đan xong chiếc khăn đỏ, đúng mũi đan của má. Con đem về Nha Trang cho bác Tư, người bạn biển của ổng. Biển cũng có bữa trở gió chớ.'))],
    thanks: [
      them(t('Khăn len đỏ. Ừ, đỏ như mặt trời sắp lặn. Bác tả vậy, con thấy trúng không?')),
      them(t('Cha bác có kể một chuyện, dặn đừng nói ai. Bữa ổng than hết màu xanh, cha dòm vô hộp màu: ống màu xanh còn đầy nguyên. Ổng đậy nắp lại, nhìn ra biển, không nói gì.')),
      me(t('Vậy là ông không hết màu, bác ha...')),
      them(t('Mảnh giấy này ổng gởi về sau đó. Bác giữ, mà bác nghĩ nó là của con.')),
    ],
  },
]

/** Grandfather's letter, one piece for every parcel. Read in this order, whoever the pieces came from. */
export const LETTER: readonly string[] = [
  t('Gởi đứa nào đang cầm cuốn sổ này.'),
  t('Lá thư này ông xé ra nhiều mảnh, mỗi người ông nhớ thì giữ một mảnh. Con đi cho hết rồi hãy biết.'),
  t('Đi chậm thôi. Ai mời nước thì ngồi xuống, ai kể chuyện thì nghe cho tới khúc cuối.'),
  t('Hồi đó ai cũng hỏi sao ông không tô màu. Ông cười, nói để dành.'),
  t('Nói cho vui vậy thôi. Thiệt ra ông giấu một chuyện, giấu cả bà nội con.'),
  t('Con nhớ trang biển ở Nha Trang không? Ông ghi là hết màu xanh giữa chừng.'),
  t('Hộp màu còn nguyên, con à. Là mắt ông hết màu xanh.'),
  t('Màu nó phai từ từ, như chiếc áo phơi nắng. Xanh đi trước, rồi tím, rồi tới lá cây.'),
  t('Biết là không níu được, ông rửa cọ, cất đi, rồi chuốt một cây bút chì.'),
  t('Rồi ông đi. Đi cho kịp, để coi hết những gì còn coi được.'),
  t('Tới đâu ông cũng kiếm một người mà hỏi: chỗ này màu gì? Người ta tả, ông nhắm mắt lại, thấy hết.'),
  t('Có bữa ông ngồi bè giữa thác, nghe nước mà đoán: chỗ nào ồn là trắng, chỗ nào im là xanh. Đoán trúng, ông mừng như con nít.'),
  t('Có ông già nọ đếm màu cát cho ông nghe, đếm tới khản tiếng. Nắm cát trôi hết qua kẽ tay, mà màu thì ở lại.'),
  t('Giữa rừng, có người nói với ông: xanh tới hết con mắt. Ông gật đầu, mà nước mắt tới trước màu xanh.'),
  t('Cho nên con đừng tội nghiệp ông. Con mắt thì thiếu, chớ trong lòng chưa bữa nào thiếu màu.'),
  t('Chỉ tiếc mấy trang giấy. Ông không dám tô, sợ tô sai màu áo người ta.'),
  t('Nên ông chừa lại cho con. Không phải việc ông bỏ dở đâu, là phần của con đó.'),
  t('Giờ tới lượt con tả. Biển bữa nay xanh làm sao, con?'),
]

/** What one may write back under the last line. */
export const REPLIES: readonly string[] = [
  t('Xanh như một lời hứa cuối cùng cũng giữ được, ông ơi.'),
  t('Xanh tới mức con phải níu người đứng bên mà hỏi, y như ông.'),
  t('Con tả không hết. Con sẽ mang sổ ra biển, đọc từng trang cho gió chở về ông.'),
  t('Mỗi bữa một khác. Nên mai con lại ra, rồi lại kể ông nghe.'),
]
