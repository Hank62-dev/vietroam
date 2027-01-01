import type { Task } from '@/entities/task'
import { t } from '@/shared/i18n'
import { me, them } from '../kit/region'
import { ANVILS, BURRS, RIMS } from './layout'

/** What people here need a hand with. All of it is fiction. */
export const TASKS: Task[] = [
  {
    id: 'ban-gioc-go-sat', sketchId: 'nuoc-xuong-ba-bac', giverId: 'chu-hoi', craft: 'beat', thing: 'forge', prompt: t('Nện búa khi sắt còn đỏ'),
    title: t('Quai búa với chú Hợi'), goal: t('Nện đúng nhịp trên ba chiếc đe, lúc sắt còn đỏ như hoàng hôn chưa tắt.'), where: t('Lò rèn Phúc Sen, bên đường làng'),
    at: ANVILS,
    rumour: t('Muốn biết ông cháu đứng đâu mà vẽ thác thì ra lò rèn hỏi chú Hợi. Nghe tiếng búa là tới, chú ấy gõ thay lời chào.'),
    ask: [them(t('Nghe gì không? Lò thở đấy. Than hồng thì sắt mềm, sắt mềm thì nó chịu nghe lời mình.')), them(t('Hôm nay thằng phụ búa nhà chú đi ăn cưới. Cháu cầm búa giúp, ba con dao thôi. Nện đều tay, đừng vội, đừng giận.')), me(t('Dạ, chú thổi lửa, cháu giữ nhịp.'))],
    remind: t('Sắt sắp nguội rồi cháu ơi. Màu đỏ nó không đợi ai đâu.'),
    thanks: [them(t('Nhúng nước nhé, nghe nó xèo một tiếng. Đấy, con dao vừa khóc chào đời.')), them(t('Ông cụ nhà chú kể có người họa sĩ mua con dao gọt bút chì. Cầm dao xong là ra thẳng cánh đồng, đứng trên lối đi giữa lúa mà nhìn thác. Sáng nắng vừa lên, cháu cứ ra đấy.'))],
  },
  {
    id: 'ban-gioc-nhat-hat-de', sketchId: 'lang-da-giu-lua', giverId: 'me-nhinh', craft: 'gather', thing: 'chestnuts', prompt: t('Nhặt hạt dẻ'),
    title: t('Nhặt hạt dẻ với mế Nhình'), goal: t('Nhặt hạt dẻ rụng dưới năm gốc cây, khẽ tay kẻo gai, như mở một bức thư có giận dỗi.'), where: t('Rừng dẻ cạnh làng đá'),
    at: BURRS,
    rumour: t('Tấm làng đá thì sang rừng dẻ hỏi mế Nhình. Mế ở làng ấy từ lúc chưa biết đi, hòn đá nào ấm, hòn nào lạnh, mế thuộc cả.'),
    ask: [them(t('Khẽ chân thôi cháu, dẻ nó rụng đêm qua đấy. Cả đêm nghe lộp bộp, mế tưởng có ai gõ cửa.')), them(t('Vỏ nó toàn gai, mà trong lòng thì ngọt. Người ta cũng nhiều người như thế. Cháu nhặt giúp mế năm gốc này nhé.')), me(t('Dạ, cháu lựa chỗ không gai mà cầm.'))],
    remind: t('Còn dẻ dưới gốc đấy cháu. Chậm chân là bọn sóc nó mời nhau ăn hết.'),
    thanks: [them(t('Đầy nón rồi! Hạt nào cũng nâu bóng như mắt trẻ con.')), them(t('Làng mế thì phải nhìn từ bên kia suối, chỗ bờ ruộng cạnh đường. Chiều xuống, nhà đá thôi lạnh, khói bếp lên, cả làng như đang thở.'))],
  },
  {
    id: 'ban-gioc-ong-tre', sketchId: 'vong-quay-cua-suoi', giverId: 'anh-tong', craft: 'hang', thing: 'tubes', prompt: t('Buộc ống tre vào cọn'),
    title: t('Buộc ống tre cho cọn nước'), goal: t('Buộc ống tre lên ba khúc vành cọn, để suối biết đường trèo lên ruộng.'), where: t('Bãi cọn bên suối, dưới đường làng'),
    at: RIMS,
    rumour: t('Tấm có vòng tròn to là cọn nước. Xuống bờ suối hỏi anh Tòng, người duy nhất ở đây dỗ được nước đi ngược lên cao.'),
    ask: [them(t('Em xem, suối thì thấp, ruộng thì cao. Hai bên thương nhau mà không với tới, nên các cụ mới làm ra cái cọn.')), them(t('Anh đang thay vành mới, còn ba khúc chưa có ống. Buộc nghiêng thôi, để lúc xuống nó múc, lúc lên nó giữ, tới đỉnh thì nó buông.')), me(t('Nghiêng như nghiêng nón múc nước, đúng không anh?'))],
    remind: t('Còn khúc vành chưa có ống em nhé. Thiếu một ống, cọn vẫn quay, chỉ là hát lạc một nhịp.'),
    thanks: [them(t('Chắc rồi. Mai lắp lên, thửa ruộng trên kia có thêm một ngụm nước của em.')), them(t('Ông nội em ngồi vẽ ngay bãi cỏ này, phía trên cọn một quãng. Sáng thật sớm, sương còn vắt trên suối, vòng tre quay mà như đứng yên.'))],
  },
]
