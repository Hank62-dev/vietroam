import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'
import { CONES, POTATOES, TEA_BUSHES } from './layout'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'pleiku-la-thong', sketchId: 'mat-ho-luc-vua-thuc', giverId: 'anh-trung', craft: 'gather', thing: 'cones', prompt: t('Nhặt trái thông khô'),
    title: t('Dọn trái thông cho rừng'), goal: t('Nhặt năm nhúm trái thông, lá thông khô trên doi đất, để mùa khô rừng ngủ không giật mình vì lửa.'), where: t('Doi đất giữa Biển Hồ'),
    at: CONES,
    rumour: t('Muốn biết chỗ ông con ngồi ngắm hồ thì ra doi đất hỏi thằng Trung giữ rừng. Mùa này lá thông rụng dày, nó lom khom nhặt một mình.'),
    ask: [them(t('Đi khẽ thôi nghen, nghe lá thông kêu dưới chân không? Kêu giòn vậy là nó khô lắm rồi, một tàn thuốc thôi là hồ mất hàng mi.')), them(t('Phụ anh nhặt mấy nhúm trái khô dọc lối đi. Gom lại chỗ an toàn, rừng mới dám ngủ.')), me(t('Dạ, để em nhặt.'))],
    remind: t('Còn mấy nhúm nữa đó em. Thông rụng cả năm, mình nhặt một buổi cũng là thương.'),
    thanks: [them(t('Sạch rồi. Nghe gió qua ngọn thông kìa, rừng nói cảm ơn đó, tiếng nó nhỏ mà lâu.')), them(t('Hồi nhỏ anh nghe kể có ông vẽ ngồi bên bờ nam, từ phố đi ra. Đi sớm vô, lúc sương còn đắp trên mặt nước, hồ vừa mở mắt.'))],
  },
  {
    id: 'pleiku-hai-che', sketchId: 'hang-thong-cho-nguoi', giverId: 'co-nhai', craft: 'pick', thing: 'tea', prompt: t('Hái búp chè'),
    title: t('Hái chè với cô Nhài'), goal: t('Hái búp non trên bốn bụi chè, một tôm hai lá, nhẹ như hái một câu chào.'), where: t('Đồi chè, bên hàng thông già'),
    at: TEA_BUSHES,
    rumour: t('Hàng thông thì hỏi cô Nhài hái chè. Hai chục năm cô đi dưới bóng nó, cây nào hay thở dài cô cũng biết.'),
    ask: [them(t('Con hái chè lần nào chưa? Một búp, hai lá non, ngắt bằng đầu ngón tay thôi, đừng bấm móng, chè nó đau nó chát.')), them(t('Cô còn bốn bụi cuối hàng, nắng lên là búp già mất. Hái giúp cô, cô kể cho nghe chuyện hàng thông.')), me(t('Dạ, một búp hai lá, con làm được.'))],
    remind: t('Búp nào xanh như mới khóc xong là búp đó, con ngắt đi.'),
    thanks: [them(t('Tay nhẹ ghê. Chè này pha lên, chắc nước nó xanh như chiều hôm nay.')), them(t('Hàng thông trồng cả trăm năm rồi. Chiều, đứng ở đầu đường phía tây mà nhìn dọc vô, nắng xiên qua từng thân, như ai kéo màn cho mình đi.'))],
  },
  {
    id: 'pleiku-khoai-lang', sketchId: 'nha-rong-va-nui-vang', giverId: 'co-h-lan', craft: 'gather', thing: 'potatoes', prompt: t('Dỡ khoai lang'),
    title: t('Dỡ khoai với cô H’Lan'), goal: t('Dỡ bốn gốc khoai lang trên đất đỏ, nhẹ tay cho củ khỏi trầy, cho đất khỏi thức.'), where: t('Rẫy khoai dưới chân núi'),
    at: POTATOES,
    rumour: t('Tấm vẽ mái nhà của làng à? Xuống rẫy khoai hỏi H’Lan đi. Ngày xưa má nó mời ông con củ khoai, ổng vừa ăn vừa vẽ, tro dính đầy tay.'),
    ask: [them(t('Đất này ngày xưa là lửa đó con. Núi nguội rồi thì cho mình khoai, củ nào cũng còn ấm.')), them(t('Phụ cô dỡ bốn gốc thôi. Bới từ ngoài vô, thấy vỏ tím thì lấy tay, đừng lấy cuốc.')), me(t('Dạ, con bới nhẹ tay.'))],
    remind: t('Còn khoai dưới đất đó con. Nó không gọi đâu, nó chờ.'),
    thanks: [them(t('Coi nè, củ to như bàn tay ôm bàn tay. Đem lại bếp than đằng kia mà nướng.')), them(t('Muốn thấy cả mái nhà rông với ngọn núi thì lùi ra tận mép làng phía tây, chỗ mấy nhà sàn. Nắng lên, mái tranh với hoa quỳ cùng một màu.'))],
  },
]
