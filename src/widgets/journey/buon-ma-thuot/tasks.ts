import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'buon-ma-thuot-chieng', sketchId: 'nha-dai-nhu-thuyen', giverId: 'aduon', craft: 'beat', thing: 'gongs', prompt: t('Đánh chiêng'),
    title: t('Đánh chiêng với Aduôn'), goal: t('Đánh năm tiếng chiêng đúng nhịp. Chờ tiếng trước lắng vào đêm rồi hãy đánh tiếng sau.'), where: t('Trong nhà dài'),
    at: [[14.6, 8.32, -27.2]],
    rumour: t('Căn nhà dài thì ngay sau lưng tui đây. Con lên chào Aduôn trước đã, bà đang đợi một bàn tay cho bài chiêng khỏi khuyết.'),
    ask: [them(t('Con lên đây là đủ người rồi. Bộ chiêng này mỗi người giữ một tiếng, thiếu một người là bài hụt một nhịp tim.')), them(t('Đừng nghe tay mình, nghe tay người bên cạnh. Tiếng trước lắng xuống thì con vô.')), me(t('Con sẽ lắng nghe ạ.'))],
    remind: t('Chậm thôi con. Chiêng không thích người vội, đêm cũng vậy.'),
    thanks: [them(t('Nghe không? Tiếng con nằm đúng chỗ của nó rồi, như chim về đúng tổ.')), them(t('Muốn nhìn hết căn nhà thì ra giữa đường đất đỏ, lùi về phía bờ sông. Buổi sáng nắng xiên, nhà như con thuyền vừa thức.'))],
  },
  {
    id: 'buon-ma-thuot-ca-phe', sketchId: 'thac-khoi', giverId: 'ami-h-linh', craft: 'pick', thing: 'coffee', prompt: t('Hái cà phê'),
    title: t('Hái cà phê cho Amí H’Linh'), goal: t('Hái trái chín đỏ trên bốn gốc cà phê quanh nhà, hái cả nắng một mùa.'), where: t('Trước nhà, trong buôn'),
    at: [[26.4, 6.97, -17.7], [21.9, 6.97, -16.2], [18.9, 6.97, -19.4], [32.4, 6.97, -28.2]],
    rumour: t('Thác khói thì để tui chỉ, mà phụ tui bốn gốc cà phê trước đã. Trái chín không ai hái, nó tủi, chim ăn hết trơn.'),
    ask: [them(t('Hái thì chỉ lấy trái đỏ thôi nghe. Trái xanh để đó, tuần sau nó mới tới lượt biết yêu.')), them(t('Hái một nắm trái đỏ rồi mới biết, trong ly cà phê có bao nhiêu là nắng với mồ hôi.')), me(t('Dạ, trái đỏ thôi, con nhớ rồi.'))],
    remind: t('Gốc nào còn đỏ là còn gọi con đó.'),
    thanks: [them(t('Hái sạch mà không gãy cành. Mai mốt lên đây ở luôn đi, đất này thương người khéo tay.')), them(t('Thác khói là Dray Nur. Đi hết đường buôn, rẽ trái men theo sông, cứ theo tiếng nước gọi. Giữa trưa nắng rọi thẳng vô vách nước.'))],
  },
  {
    id: 'buon-ma-thuot-voi', sketchId: 'cau-treo-ben-voi', giverId: 'nai-voi', craft: 'bring', thing: 'parcel', prompt: t('Đặt thùng chuối xuống'), first: t('Ôm thùng chuối lên'),
    title: t('Mang chuối cho voi'), goal: t('Ôm thùng chuối ra hai chỗ voi hay ghé, đặt xuống rồi lùi lại, để thương nhau vừa một tầm tay.'), where: t('Bãi voi, bên kia cầu treo'),
    at: [[121.4, 4.37, 39.4], [130.4, 4.37, 33.4], [118.4, 4.37, 27.4]],
    rumour: t('Cầu treo thì xuống bến nước, đi tiếp ra bờ sông. Qua bên kia gặp Ama Kông Lai, người hiểu tiếng voi hơn tiếng người. Ổng đang cần ai ôm giùm mấy thùng chuối.'),
    ask: [them(t('Voi già rồi, răng yếu, phải cho ăn thêm chuối chín. Mà lưng tui cũng già như nó, hai đứa già chung một con sông.')), them(t('Con ôm thùng ra hai chỗ tui vẽ vòng đó, đặt xuống rồi lùi lại. Để nó tự tới, đừng đưa tận vòi.')), me(t('Dạ, con đứng xa coi thôi.'))],
    remind: t('Đặt xuống rồi đi ra liền nghe con, đừng đứng chờ.'),
    thanks: [them(t('Nó vẫy tai đó, thấy không? Voi không biết nói cảm ơn, nó quạt cho con một ngọn gió.')), them(t('Muốn thấy cầu thì qua lại bên kia, xuống bãi sông mà nhìn lên. Chiều voi hay xuống tắm, sông đỏ như rượu cần.'))],
  },
]
