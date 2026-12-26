import type { Line, Npc } from '@/entities/npc'
import { hintsFor } from '@/entities/task'
import type { SaveData } from '@/shared/config/save'
import { t } from '@/shared/i18n'
import { PIER, STALL, VILLAGE } from './layout'
import { HELPERS, TASKS } from './tasks'

export const GUIDE_ID = 'chu-hai'

const them = (text: string): Line => ({ from: 'them', text }), me = (text: string): Line => ({ from: 'me', text })

const HINTS: Record<string, string> = {
  'vinh-tu-tren-cao': t('Tấm nhìn từ trên cao thì ngay sau lưng cháu đây. Leo hết bậc đá lên đỉnh Ti Tốp, đi buổi sáng, lúc đảo còn gối đầu lên sương.'),
  'cua-hang': t('Tấm có cái khung đá là ở hang Sửng Sốt. Đi hết ba ngăn, tới cửa ra thì quay mặt về phía vịnh, biển đứng đợi ngay đấy.'),
  'trong-mai-chieu': t('Tấm đôi gà thì ra làng chài, đứng ở bè nhà màu ngọc mà nhìn. Chờ nắng chiều nhé, sáng ra là ngược sáng, chẳng thấy mặt nhau.'),
}

/** The boatman whose father once took grandfather around the bay. All of it is fiction. */
function guideLines(save: SaveData): Line[] {
  const { metNpcIds, stampIds } = save, missing = hintsFor(HINTS, TASKS, save)
  if (stampIds.includes('ha-long')) return [them(t('Vịnh này mỗi ngày một khác, như người đang yêu. Hôm nào sương xuống, cháu quay lại, chú chở đi không lấy tiền.'))]
  if (!metNpcIds.includes(GUIDE_ID)) return [
    them(t('Lên thuyền không cháu? Ơ, cuốn sổ kia trông quen quá, như gặp lại một cánh buồm cũ.')),
    {
      ...me('...'), choices: [
        { text: t('Của ông cháu ạ. Ông từng vẽ ở đây.'), then: [them(t('Thế thì đúng rồi. Bố chú kể mãi về một ông họa sĩ, đi thuyền cả tuần mà chỉ say có đá với nước.'))] },
        { text: t('Chú biết cuốn sổ này ạ?'), then: [them(t('Biết chứ. Hồi bé chú ngồi mũi thuyền, thấy có ông khách cứ cắm cúi vẽ vào cuốn sổ y như thế, sóng tạt ướt vai cũng không hay.'))] },
      ],
    },
    them(t('Ông ấy bảo đảo ở đây nhiều như thương nhớ, vẽ không xuể, nên để lại ba tấm chưa tô màu.')), ...missing.map(them),
    them(t('Thuyền chú chạy vòng quanh vịnh: từ đây sang hang, qua hòn Trống Mái rồi về làng chài. Cháu cứ ra mép cầu tàu là lên được, gió lo phần còn lại.')),
    them(t('Đủ ba tấm thì về đây gặp chú. Bố chú có giữ hộ ông ấy một thứ, giữ từ ngày chú còn thơ.')),
  ]
  if (missing.length > 0) return [them(t('Còn {0} tấm nữa nhỉ.', missing.length)), ...missing.slice(0, 2).map(them)]
  return [
    them(t('Đủ cả ba rồi à? Cho chú xem nào, tay chú tự dưng run như gặp gió.')), them(t('Đúng cái khung đá này. Bố chú mà còn, chắc ông cụ ngồi ngắm tới lúc trăng lên.')),
    them(t('Con dấu đây cháu. Bố chú gói trong vải dầu, cất dưới sạp thuyền bao nhiêu mùa sóng mà không gỉ. Lời hứa thì không gỉ được.')), me(t('Cháu cảm ơn chú Hải.')),
  ]
}

export const PEOPLE: Npc[] = [
  ...HELPERS,
  { id: GUIDE_ID, name: t('Chú Hải'), position: [PIER.x + 2.7, PIER.y, PIER.to - 0.6], yaw: 2.4, look: { body: 'male-adult-09', shirt: '#2f5d62', trousers: '#3a3f45', tan: 0.9, hat: true }, lines: guideLines },
  { id: 'co-tham', name: t('Cô Thắm'), position: [VILLAGE.x + 3.4, VILLAGE.y, VILLAGE.z - 4], yaw: Math.PI, look: { body: 'female-adult-09', shirt: '#b8606a', tan: 0.7 } },
  { id: 'anh-vinh', name: t('Anh Vinh'), position: [VILLAGE.x + 6.4, VILLAGE.y, VILLAGE.z - 4], yaw: Math.PI, look: { body: 'male-adult-01', shirt: '#d8d2c2', tan: 0.8 } },
  { id: 'chi-mai', name: t('Chị Mai'), position: [STALL[0] + 0.3, STALL[1], STALL[2] + 1.2], yaw: 0, look: { body: 'female-adult-05', shirt: '#4f7f9c', tan: 0.5, hat: true } },
]
