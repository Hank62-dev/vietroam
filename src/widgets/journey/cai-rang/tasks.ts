import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'
import { FLOOR, STEAMER } from './layout'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'cai-rang-beo', sketchId: 'cho-tren-ngon-sao', giverId: 'ut-ghe', craft: 'hang', thing: 'gourds', prompt: t('Treo hàng lên cây bẹo'),
    title: t('Treo cây bẹo cho Út'), goal: t('Trên bè có ba cây sào còn trống. Buộc bí với khóm lên cho khách đi xa ngó thấy.'),
    at: [[17.2, FLOOR, -7.6], [38.4, FLOOR, -7.4], [38.6, FLOOR, -3.4]],
    where: t('Trên bè nổi giữa chợ, đi ghe tới'),
    rumour: t('Cái chợ thì phải ra giữa sông. Lên bè nổi kiếm thằng Út, nó đang quýnh vì hàng về mà chưa treo bẹo.'),
    ask: [them(t('Trời ơi, ghe bí ghe khóm về tới mà ba cây bẹo còn trống trơn! Không treo là khách tưởng ghe không.')), them(t('Phụ em nghen. Bán gì treo nấy, buộc lên đầu sào cho cao, người ta ở xa ngó là biết.')), me(t('Hiểu rồi, để đó cho mình.'))],
    remind: t('Bí với khóm em để sẵn dưới chân sào. Buộc cho chắc, rớt xuống sông là cá nó ăn đó!'),
    thanks: [them(t('Coi kìa, mới treo lên mà ghe bên kia chèo qua hỏi giá rồi!')), them(t('Muốn ngó cả rừng bẹo thì ra góc bè phía đông, ngay chỗ lan can. Đi sớm sớm, nắng lên cao là ghe tản hết.'))],
  },
  {
    id: 'cai-rang-trang-banh', sketchId: 'san-phoi-trang', giverId: 'chu-chin-lo', craft: 'beat', thing: 'steamer', prompt: t('Vớt bánh'),
    title: t('Tráng hủ tiếu với chú Chín'), goal: t('Vớt năm cái bánh đúng lúc bánh vừa chín, chậm tay là dính.'),
    at: [[STEAMER[0], STEAMER[1], STEAMER[2]]],
    where: t('Lò hủ tiếu, bên bờ nam'),
    rumour: t('Sân phơi thì qua lò của chú Chín bên kia sông. Bữa nay lò thiếu người, con chịu khó đứng bếp với chú một lát là chú chỉ hết.'),
    ask: [them(t('Con đứng xa xa kẻo nóng. Lò đỏ lửa từ bốn giờ sáng, mà bữa nay chú có một mình.')), them(t('Muốn thử không? Đậy nắp, đếm nhẩm, thấy mặt bánh trong là vớt liền. Chậm một cái là nó dính vô khuôn.')), me(t('Dạ, chú canh giùm con mấy cái đầu nha.'))],
    remind: t('Canh cho kim vô giữa rồi hãy vớt. Tay phải dứt khoát, bánh mới không rách.'),
    thanks: [them(t('Được đó! Năm cái mà rách có nửa cái, hồi mới học chú rách cả buổi.')), them(t('Con ra đầu sân phía bến mà ngó vô. Ré bánh xếp hàng, nắng rọi trắng cả sân, ai tới cũng đứng chỗ đó.'))],
  },
  {
    id: 'cai-rang-hai-trai', sketchId: 'nha-hai-mat', giverId: 'ba-ba-vuon', craft: 'pick', thing: 'fruit', prompt: t('Hái chôm chôm'),
    title: t('Hái chôm chôm cho bà Ba'), goal: t('Bốn cây chôm chôm dọc đường vườn đã chín đỏ, hái giùm bà.'),
    at: [[12, 1.7, 73], [3, 1.7, 71.6], [18.6, 1.7, 59.4], [-3, 1.7, 59]],
    where: t('Vườn trái cây, qua khỏi cầu khỉ'),
    rumour: t('Ngôi nhà đó ở trong vườn, đi qua cầu khỉ là tới. Gặp bà Ba giữ vườn thì phụ bà hái trái, bà kể chuyện nhà đó hay lắm.'),
    ask: [them(t('Qua được cầu khỉ là giỏi rồi đa! Con cháu nhà ai mà gan dữ vậy?')), them(t('Chôm chôm chín rục mà bà với không tới. Con hái giùm bốn cây dọc đường, rồi lựa trái ngon mà ăn, bà cho.')), me(t('Dạ con hái liền, con với tới mà.'))],
    remind: t('Trái đỏ hết râu là ngọt. Trái còn xanh để đó, bữa khác nó chín.'),
    thanks: [them(t('Được cả rổ! Ngồi xuống ăn vài trái đã, chôm chôm hái xong ăn liền mới ngon.')), them(t('Nhà hai mặt là nhà cổ họ Dương đó con. Đứng ngoài cổng ngó thẳng vô, nắng chiều vàng cả mặt tiền.'))],
  },
]
