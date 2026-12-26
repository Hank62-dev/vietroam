import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'hoi-an-den', sketchId: 'pho-den-dau', giverId: 'co-lieu', craft: 'hang', thing: 'lantern', prompt: t('Treo đèn lên'),
    title: t('Treo đèn lồng cho cô Liễu'), goal: t('Nhặt lồng đèn dưới chân cột, treo lên cho đủ bốn cây ven sông, cho phố có chỗ mà mơ.'),
    at: [[2.6, 1.8, -25.9], [7.1, 1.8, -25.9], [-9.4, 1.8, -25.9], [-13.9, 1.8, -25.9]],
    where: t('Bên bàn đèn lồng, bờ sông Hoài'),
    rumour: t('Còn trang phố đèn dầu thì phụ cô cái đã. Bốn cây đèn ven sông cô mới làm xong, còn chưa biết sáng. Con treo lên giùm, rồi cô chỉ chỗ ổng đứng.'),
    ask: [them(t('Bốn cây đèn ven sông cô mới làm xong mà cái lưng cô bữa nay không chịu ngước nhìn trời. Con treo giùm cô nghe.')), me(t('Dạ, để con treo.'))],
    remind: t('Đèn cô để sẵn dưới chân cột đó. Móc cái quai lên đầu cần, nhẹ như gài một bông hoa lên tóc.'),
    thanks: [them(t('Ừ, đèn lên là phố tỉnh ngủ liền, sông cũng đỏ mặt. Con treo khéo tay đó.')), them(t('Ổng đứng ngay đầu đường Trần Phú, phía Chùa Cầu, nhìn dọc xuống. Chờ trời tối, đèn thắp hết những nhớ thương lên rồi hãy giơ máy.'))],
  },
  {
    id: 'hoi-an-hoa-dang', sketchId: 'cay-cau-co-mai', giverId: 'ba-sau', craft: 'bring', thing: 'parcel', prompt: t('Đặt hộp xuống'), first: t('Ôm hộp hoa đăng lên'),
    title: t('Mang hoa đăng cho bà Sáu'), goal: t('Ôm hộp hoa đăng từ bến lên, như ôm mấy chục lời ước, đưa tới hai chỗ bán dọc bờ sông.'),
    at: [[-17.9, 0.92, -17.2], [-34.4, 1.8, -29.2], [-43.4, 1.8, -24.7]],
    where: t('Dưới bến, sát mép nước'),
    rumour: t('Bà Sáu dưới bến ngồi ngay mép nước, hồi trẻ hay lén nhìn ổng ngồi vẽ cây cầu. Bà đang kiếm người mang hoa đăng lên phố đó.'),
    ask: [them(t('Con khỏe chân hả? Hoa đăng bà gấp cả buổi sáng, gấp luôn cả tiếng thở dài. Mà leo bậc lên bờ là bà không kham nổi.')), them(t('Con ôm hộp đưa lên hai chỗ bán phía Chùa Cầu giùm bà. Đi từ từ, giấy mỏng như lòng con gái.')), me(t('Dạ, con ôm sát vô người, để không điều ước nào rơi mất.'))],
    remind: t('Hộp để kế chỗ bà ngồi đó con. Hai chỗ nhận có vẽ vòng dưới đất.'),
    thanks: [them(t('Hai đứa bán phía trên khen con mang tới không móp cái nào. Vậy là nguyên vẹn hết mấy chục lời thương.')), them(t('Cây cầu có mái hả? Con men bờ sông đi ngược nước, tới chỗ con lạch chảy ra. Ổng ngồi đúng khúc đó, đợi nắng chiều xiên vô như đợi người.'))],
  },
  {
    id: 'hoi-an-cau-ca', sketchId: 'lach-dua-nuoc', giverId: 'anh-hai', craft: 'fish', thing: 'fish', yaw: 0, prompt: t('Quăng câu'),
    title: t('Câu cá với anh Hải'), goal: t('Đứng ở mép bến, câu hai con cá cho nồi cháo của anh Hải. Lòng có lặng thì phao mới kể chuyện.'),
    at: [[142, 0.9, 13], [146.5, 0.9, 13]],
    where: t('Bến rừng dừa Cẩm Thanh, đi ghe tới'),
    rumour: t('Dừa nước thì lên ghe xuống Cẩm Thanh, kiếm anh Hải chèo thúng. Phụ ảnh câu mấy con cá là ảnh dắt con vô tận trong giấc mơ xanh của ông.'),
    ask: [them(t('Tới đúng lúc quá! Trưa nay nấu cháo mà anh mắc coi bến, nồi thì sôi mà cá còn mải chơi dưới lạch.')), them(t('Cần câu dựng sẵn đó. Quăng ra, chờ cái phao chìm hẳn rồi giật. Nó nhấp nhấp là nó giỡn thôi, như người ta chưa chịu thương mình thiệt.')), me(t('Để em thử, em chưa câu bao giờ.'))],
    remind: t('Cá vùng thì thả tay ra cho nó mệt. Cái gì níu chặt quá cũng đứt dây đó em.'),
    thanks: [them(t('Hai con luôn! Người mới mà mát tay dữ, chắc con lạch này thương em rồi.')), them(t('Chỗ ông em ngồi thì ngay mép bến này, nhìn thẳng vô lạch. Sáng sớm nắng còn dịu, lá dừa xanh như chưa từng biết buồn.'))],
  },
]
