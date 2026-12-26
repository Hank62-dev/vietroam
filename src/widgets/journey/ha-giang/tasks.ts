import type { Npc } from '@/entities/npc'
import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'

export const HELPERS: Npc[] = [{ id: 'anh-vu', name: t('Anh Vừ'), position: [-28.6, 1.5, -118], yaw: -1.8, look: { body: 'local-hmong-man', shirt: '#26303f', trousers: '#1b2030', tan: 0.9 }, lines: () => [them(t('Nước dưới này lạnh quanh năm, xanh cũng quanh năm. Cá chậm lớn nhưng thịt chắc lắm.'))] }]

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'ha-giang-cay', sketchId: 'soi-nuoc-xanh', giverId: 'chu-sinh', craft: 'plant', thing: 'sapling', prompt: t('Trồng cây'),
    title: t('Trồng sa mộc với chú Sính'), goal: t('Cuốc hốc đất giữa đá, đặt cây rồi tưới, cho núi thêm hai đốm xanh. Có hai hốc bên đường.'), where: t('Bên lan can Mã Pí Lèng'),
    at: [[-79, 63.98, -25.5], [-79, 63.98, -14]],
    rumour: t('Tấm sợi nước xanh thì ở ngay đây thôi. Giúp chú trồng hai cây sa mộc bên kia đường đã. Trời đang ẩm, để mai là rễ hết mơ.'),
    ask: [them(t('Đá thì nhiều, đất thì ít. Người ở đây gùi từng gùi đất đổ vào hốc đá, gùi cả hy vọng, mới có chỗ mà trồng.')), them(t('Hai cây sa mộc này chú ươm từ hạt, ru qua hai mùa sương. Cháu trồng giúp chú ở bên kia đường nhé.'))],
    remind: t('Tìm chỗ có đất mà cuốc, đừng cuốc vào đá, gãy lưỡi.'),
    thanks: [them(t('Cây này lớn chậm mà đứng thẳng, gió nào cũng chịu, trời nào cũng ngước. Giống người ở đây.')), them(t('Giờ ra sát lan can, nhìn chếch xuống là thấy sợi nước, xanh như một lời hẹn dưới đáy đá. Đừng nhoài ra quá.'))],
  },
  {
    id: 'ha-giang-de', sketchId: 'duong-lung-nui', giverId: 'em-dinh', craft: 'lead', thing: 'goat', prompt: t('Trao dê cho Dính'), first: t('Dắt dê về'),
    title: t('Tìm con dê cho Dính'), goal: t('Con dê trắng lạc về phía nam con đèo, như một mẩu mây đi lạc. Tìm nó rồi đi trước, nó theo sau.'), where: t('Xóm nhỏ bên đèo'),
    at: [[-71.9, 65.79, 61.4], [-88, 64, -18.6]],
    rumour: t('Con đường thì phải nhìn từ trên mỏm. Thằng bé Dính trong xóm biết lối tắt, mà nó đang mếu vì lạc mất con dê, lạc mất cả nụ cười.'),
    ask: [them(t('Bạn có thấy con dê trắng của mình không? Trắng như mây ấy. Nó nghe còi xe rồi chạy dọc đường xuống phía bến, mình không dám đi xa.')), them(t('Nó hiền lắm. Bạn vỗ nhẹ rồi cứ đi trước, nó tự theo. Đừng chạy nhanh quá, nó tưởng bạn hết thương.')), me(t('Để mình đi tìm cho.'))],
    remind: t('Mình nghe bác lái xe bảo nó đứng gặm cỏ, gặm cả sương, ở lối xuống bến phía nam ấy.'),
    thanks: [them(t('Về rồi! Bạn ngửi áo bạn xem, từ giờ nó nhớ mùi bạn, như nhớ một người nhà.')), them(t('Muốn nhìn hết con đường thì ra sau nhà, có bậc đá lên mỏm. Chờ xế chiều nắng xiên, khúc cua nào cũng sáng lên như dải lụa.'))],
  },
  {
    id: 'ha-giang-ca', sketchId: 'vach-da', giverId: 'anh-vu', craft: 'fish', thing: 'fish', yaw: -Math.PI / 2, prompt: t('Quăng câu'),
    title: t('Câu cá sông Nho Quế'), goal: t('Đứng trên bãi đá, câu một con cá cho bữa trưa của anh Vừ, giữa dòng nước xanh hơn cả tiếng sáo.'), where: t('Bãi đá trong hẻm Tu Sản, đi thuyền'),
    at: [[-25, 1.2, -120.6]],
    rumour: t('Hai vách đá là hẻm Tu Sản, xuống bến phía nam rồi lên thuyền. Tìm anh Vừ trên bãi đá, câu giúp anh ấy một con là thành bạn cả đời.'),
    ask: [them(t('Bạn tới đúng lúc. Mình câu từ sáng, vừa quay đi buộc thuyền là cá ăn mất mồi, còn cười mình nữa.')), them(t('Nước xanh thế này cá nhìn thấy cả lòng mình đấy. Đứng yên, chờ phao chìm hẳn hãy giật.'))],
    remind: t('Cá kéo thì nhả dây, cá mệt thì thu. Đừng tranh với nó, cứ như đang múa cùng nhau.'),
    thanks: [them(t('To thế! Trưa nay ăn cùng mình nhé, có cá, có gió, có cả dòng sông ngồi chung mâm.')), them(t('Muốn thấy hai vách đá thì đứng ngay bãi này, ngửa cổ lên. Trời chỉ còn bằng dải khăn, nhưng xanh thì đủ cả.'))],
  },
]
