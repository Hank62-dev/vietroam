import type { Line, Npc } from '@/entities/npc'
import type { SaveData } from '@/shared/config/save'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { MARKET_STALL, STALLS } from './layout'
import { SKETCHES } from './sketches'
import { groundHeight, TOWN } from './terrain'

export const GUIDE_ID = 'bac-tu'

const them = (text: string): Line => ({ from: 'them', text }), me = (text: string): Line => ({ from: 'me', text })

const HINTS: Record<string, string> = {
  'vinh-buoi-som': t('Tấm vẽ vịnh thì phải dậy sớm. Ổng ngồi ngay chỗ mấy chiếc ghe này, lúc mặt trời mới lên.'),
  'thap-tren-doi': t('Tấm vẽ tháp thì đi dọc bờ biển về hướng bắc, qua cầu Xóm Bóng là thấy. Đứng dưới chân bậc đá mà ngó lên.'),
  'nhin-tu-dao': t('Tấm vẽ từ ngoài đảo thì giờ khỏe rồi, có cáp treo. Nhớ canh buổi chiều, nắng xiên mới đẹp.'),
}

/** The fisherman who knew grandfather. All of it is fiction. */
function guideLines({ hasJournal, metNpcIds, completedSketchIds, stampIds }: SaveData): Line[] {
  const missing = SKETCHES.filter(({ id }) => !completedSketchIds.includes(id)).map(({ id }) => HINTS[id]!)
  if (!hasJournal) return [them(t('Sáng nay biển êm ghê. Mà hình như có ai bỏ quên cái gì trên thùng gỗ đằng kia kìa.'))]
  if (stampIds.includes('nha-trang')) return [them(t('Biển đổi màu theo giờ đó con. Rảnh thì cứ ngồi lại mà coi.'))]
  if (!metNpcIds.includes(GUIDE_ID)) {
    const story = [
      them(t('Hồi đó có ông họa sĩ hay ngồi vẽ ở bãi này. Cha bác chở ổng ra đảo mấy bận, không lấy tiền, chỉ xin ổng vẽ cho chiếc ghe.')),
      them(t('Ổng vẽ dở ba tấm rồi đi. Ổng nói để chừa màu cho người tới sau.')),
      me(t('Vậy con phải làm sao để tô tiếp ạ?')),
      them(t('Tới đúng chỗ ổng từng ngồi, giơ máy ảnh lên ngắm cho khớp với nét chì. Đúng giờ, đúng nắng nữa thì tranh sẽ lên màu.')),
      ...missing.map(them),
      them(t('Xong ba tấm thì quay lại đây. Ổng có gửi bác giữ giùm một món.')),
    ]
    return [
      them(t('Khoan đã. Cuốn sổ đó, con kiếm đâu ra vậy?')),
      { ...me('...'), choices: [{ text: t('Của ông nội con để lại.'), then: [them(t('Ông nội con? Trời đất, bác nhận ra nét bìa liền.')), ...story] }, { text: t('Con nhặt được trên thùng gỗ kia ạ.'), then: [them(t('Vậy là nó đợi đúng người rồi. Sổ này bác biết mà.')), ...story] }] },
    ]
  }
  if (missing.length > 0) return [them(t('Còn {0} tấm nữa hả con.', missing.length)), ...missing.slice(0, 2).map(them)]
  return [
    them(t('Đủ ba tấm rồi hả? Đưa bác coi chút.')),
    them(t('Đúng là biển này, đúng là cái tháp đó. Mà thành phố giờ khác quá, ổng thấy chắc bất ngờ lắm.')),
    them(t('Đây, con dấu của ổng. Ổng dặn khi nào tranh đủ màu thì đóng vào sổ.')),
    me(t('Con cảm ơn bác Tư.')),
  ]
}

const beside = ([x, , z]: Vec3): Vec3 => [x + 0.4, TOWN, z + 1.3]

export const PEOPLE: Npc[] = [
  { id: GUIDE_ID, name: t('Bác Tư'), position: [-22, groundHeight(-22, 12.6), 12.6], yaw: 0.5, look: { body: 'male-adult-14', shirt: '#3f6377', trousers: '#33373d', tan: 1, hat: true }, lines: guideLines },
  { id: 'co-lanh', name: t('Cô Lành'), position: beside(STALLS[0]), yaw: 0, look: { body: 'female-adult-03', shirt: '#a8455f', tan: 0.6 } },
  { id: 'anh-ba', name: 'Anh Ba', position: beside(STALLS[1]), yaw: 0, look: { body: 'wood-male-01', tan: 0.7 } },
  { id: 'chi-hoa', name: t('Chị Hoa'), position: beside(MARKET_STALL), yaw: 0, look: { body: 'female-adult-09', shirt: '#4f7a4a', tan: 0.7, hat: true } },
]
