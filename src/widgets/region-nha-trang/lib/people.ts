import type { Line, Npc } from '@/entities/npc'
import { hintsFor } from '@/entities/task'
import type { SaveData } from '@/shared/config/save'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { MARKET_STALL, STALLS } from './layout'
import { HELPERS, TASKS } from './tasks'
import { groundHeight, TOWN } from './terrain'

export const GUIDE_ID = 'bac-tu'

const them = (text: string): Line => ({ from: 'them', text }), me = (text: string): Line => ({ from: 'me', text })

const HINTS: Record<string, string> = {
  'vinh-buoi-som': t('Tấm vẽ vịnh thì phải dậy sớm. Ổng ngồi ngay chỗ mấy chiếc ghe này, lúc mặt trời mới lên, nước còn hồng như má trẻ con.'),
  'thap-tren-doi': t('Tấm vẽ tháp thì đi dọc bờ biển về hướng bắc, qua cầu Xóm Bóng là thấy. Đứng dưới chân bậc đá mà ngó lên, như ngó lên một ngàn năm.'),
  'nhin-tu-dao': t('Tấm vẽ từ ngoài đảo thì giờ khỏe rồi, có cáp treo, bay ngang đầu sóng. Nhớ canh buổi chiều, nắng xiên mới đẹp.'),
}

/** The fisherman who knew grandfather. All of it is fiction. */
function guideLines(save: SaveData): Line[] {
  const { metNpcIds, stampIds } = save, missing = hintsFor(HINTS, TASKS, save)
  if (stampIds.includes('nha-trang')) return [them(t('Biển đổi màu theo giờ đó con, như lòng người. Rảnh thì cứ ngồi lại, nghe nó kể.'))]
  if (!metNpcIds.includes(GUIDE_ID)) {
    const story = [
      them(t('Hồi đó có ông họa sĩ hay ngồi vẽ ở bãi này, tóc lúc nào cũng dính gió. Cha bác chở ổng ra đảo mấy bận, không lấy tiền, chỉ xin ổng vẽ cho chiếc ghe.')),
      them(t('Ổng vẽ dở ba tấm rồi đi. Ổng nói để chừa màu cho người tới sau, như chừa một chỗ ngồi bên cạnh.')),
      me(t('Vậy con phải làm sao để tô tiếp ạ?')),
      them(t('Tới đúng chỗ ổng từng ngồi, giơ máy ảnh lên ngắm cho khớp với nét chì. Đúng giờ, đúng nắng nữa thì trang giấy sẽ nhớ ra màu của nó.')),
      ...missing.map(them),
      them(t('Xong ba tấm thì quay lại đây. Ổng có gửi bác giữ giùm một món, giữ như giữ lửa.')),
    ]
    return [
      them(t('Khoan đã. Cuốn sổ đó, con kiếm đâu ra vậy? Bác tưởng gió biển mang nó đi lâu rồi.')),
      { ...me('...'), choices: [{ text: t('Của ông nội con để lại.'), then: [them(t('Ông nội con? Trời đất, bác nhận ra nét bìa liền, như nhận ra tiếng một người quen.')), ...story] }, { text: t('Con dọn gác thì thấy trong góc nhà ạ.'), then: [them(t('Vậy là nó đợi đúng người rồi. Sổ này bác biết mà, của ông nội con chứ ai, người thương biển hơn cả người đi biển.')), ...story] }] },
    ]
  }
  if (missing.length > 0) return [them(t('Còn {0} tấm nữa hả con.', missing.length)), ...missing.slice(0, 2).map(them)]
  return [
    them(t('Đủ ba tấm rồi hả? Đưa bác coi chút, coi biển hồi đó còn ở trong này không.')),
    them(t('Đúng là biển này, đúng là cái tháp đó. Mà thành phố giờ khác quá, ổng thấy chắc đứng ngẩn ra, rồi lại lôi bút chì.')),
    them(t('Đây, con dấu của ổng. Ổng dặn khi nào tranh đủ màu thì đóng vào sổ, cho cuộc hẹn này trọn vẹn.')),
    me(t('Con cảm ơn bác Tư.')),
  ]
}

const beside = ([x, , z]: Vec3): Vec3 => [x + 0.4, TOWN, z + 1.3]

export const PEOPLE: Npc[] = [
  ...HELPERS,
  { id: GUIDE_ID, name: t('Bác Tư'), position: [-22, groundHeight(-22, 12.6), 12.6], yaw: 0.5, look: { body: 'male-adult-14', shirt: '#3f6377', trousers: '#33373d', tan: 1, hat: true }, lines: guideLines },
  { id: 'co-lanh', name: t('Cô Lành'), position: beside(STALLS[0]), yaw: 0, look: { body: 'female-adult-03', shirt: '#a8455f', tan: 0.6 } },
  { id: 'anh-ba', name: 'Anh Ba', position: beside(STALLS[1]), yaw: 0, look: { body: 'wood-male-01', tan: 0.7 } },
  { id: 'chi-hoa', name: t('Chị Hoa'), position: beside(MARKET_STALL), yaw: 0, look: { body: 'female-adult-09', shirt: '#4f7a4a', tan: 0.7, hat: true } },
]
