import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'
import { BULBS, LOST_BOARDS, ROPES } from './layout'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'mui-ne-gom-van', sketchId: 'cat-khong-nho-dau-chan', giverId: 'be-suong', craft: 'gather', thing: 'boards', prompt: t('Nhặt tấm ván trượt'),
    title: t('Gom ván với bé Sương'), goal: t('Nhặt lại năm tấm ván nằm lăn lóc dưới chân đồi, trước khi cát kể xong chuyện rồi đắp chăn cho chúng.'), where: t('Chòi cho thuê ván, dưới chân đồi cát'),
    at: LOST_BOARDS,
    rumour: t('Tấm đồi cát hả? Lên chòi cho thuê ván hỏi bé Sương. Con nhỏ đó thuộc đồi cát như thuộc lưng mẹ, sáng nào cũng lên đó đón mặt trời.'),
    ask: [them(t('Anh chị ơi, trượt ván hông? Mà khoan... ván đâu hết trơn rồi. Người ta trượt xong, mê quá, bỏ quên luôn dưới chân đồi.')), them(t('Gió mà thổi một hồi là cát lấp, mai má em phải đi đào như đào khoai. Gom giùm em năm tấm nghen, rồi em cho trượt khỏi tính tiền.')), me(t('Để đó, mình đi giành lại với cát.'))],
    remind: t('Còn ván dưới chân đồi đó. Cát nó ăn vặt dữ lắm, mau mau nghen.'),
    thanks: [them(t('Đủ năm tấm! Giỏi dữ. Từ giờ ván này là ván ruột, muốn trượt mấy vòng thì trượt.')), them(t('Ngoại em kể có ông họa sĩ leo lên đỉnh đồi từ lúc trời còn tối, ngồi ngó dọc theo sống cát. Ổng nói phải coi trước khi có dấu chân. Anh chị đi sớm vô, lúc mặt trời mới dụi mắt.'))],
  },
  {
    id: 'mui-ne-treo-den', sketchId: 'con-suoi-di-chan-khong', giverId: 'co-hanh', craft: 'hang', thing: 'bulbs', prompt: t('Treo bóng đèn'),
    title: t('Chong đèn với cô Hạnh'), goal: t('Treo năm bóng đèn giữa hàng thanh long, để đêm ngắn lại và hoa tưởng mùa hè vừa ghé.'), where: t('Vườn thanh long, sau dãy phố'),
    at: BULBS,
    rumour: t('Muốn biết chỗ ổng vẽ con suối thì ra vườn thanh long hỏi cô Hạnh. Cô thắp đèn cho cây cả đêm, chuyện gì trong xóm cô cũng thức mà nghe.'),
    ask: [them(t('Con coi, mùa này đêm dài, cây nó ngủ hoài không chịu trổ bông. Phải chong đèn cho nó tưởng trời chưa tối.')), them(t('Còn năm bóng chưa treo mà lưng cô mỏi quá. Con treo giùm, nhẹ tay thôi, gai nó hay níu người lạ.')), me(t('Dạ, để con thắp mùa hè cho cây.'))],
    remind: t('Còn bóng chưa treo nghen con. Chỗ nào tối là cây chỗ đó ngủ quên.'),
    thanks: [them(t('Sáng rồi! Ban đêm đứng trên tháp Chàm ngó xuống, vườn cô y như một khúc sông sao.')), them(t('Hồi đó ổng đi dọc con suối, xách dép trên tay, tới khúc vách đỏ vách trắng đứng đối mặt nhau thì dừng lại vẽ. Con cứ lội ngược dòng, nước chỉ tới mắt cá thôi, không chìm nỗi buồn nào đâu.'))],
  },
  {
    id: 'mui-ne-keo-luoi', sketchId: 'vinh-thuyen-ngu-trua', giverId: 'chu-sau-luoi', craft: 'beat', thing: 'rope', prompt: t('Nắm dây, kéo lưới'), first: t('Nắm đầu dây, kéo lưới'),
    title: t('Kéo lưới rùng với chú Sáu'), goal: t('Kéo ba đầu dây cho đúng nhịp, vừa lùi vừa hò, để biển từ từ trao những gì nó giữ.'), where: t('Bãi cát trước làng chài, chỗ kéo lưới rùng'),
    at: ROPES,
    rumour: t('Tấm vịnh thuyền thì xuống bãi kiếm chú Sáu Lưới. Nghe ai hò dô ta mà vừa đi lùi vừa cười là chú đó.'),
    ask: [them(t('Lưới thả từ hồi trời còn sao, giờ nằm vòng cung ngoài kia đó. Mà sáng nay thiếu người quá.')), them(t('Nghề này là nghề đi giật lùi: mắt ngó biển, lưng hướng về nhà. Con nắm dây, chú hô thì kéo, chú im thì nghỉ. Sai nhịp là cá nó cười.')), me(t('Dạ, chú hò đi, con lùi theo.'))],
    remind: t('Dây còn căng kìa con. Biển chưa chịu buông thì mình cũng đừng buông.'),
    thanks: [them(t('Dô ta! Vô tới bờ rồi. Cá liệt, cá bạc má, coi lấp lánh như ai đánh rơi một mớ trăng.')), them(t('Ông nội con hồi đó cũng kéo phụ tía chú một buổi, xong ngồi bệt trên bờ kè mà vẽ. Xế chiều, ghe về đủ, đậu san sát nhau. Con lên đó, chỗ mấy giàn phơi cá, ngó xuống vịnh.'))],
  },
]
