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
  { id: GUIDE_ID, name: t('Bác Tư'), position: [-22, groundHeight(-22, 12.6), 12.6], yaw: 0.5, outfit: { shirt: '#4d7a94', trousers: '#3c4148', skin: '#a8704d', hair: '#c9c6be', hat: 'non-la' }, lines: guideLines },
  { id: 'co-lanh', name: t('Cô Lành'), position: beside(STALLS[0]), yaw: 0, outfit: { shirt: '#c65b7c', trousers: '#2d2a35', skin: '#c98f68', hair: '#1f1a18', hat: 'none' } },
  { id: 'anh-ba', name: 'Anh Ba', position: beside(STALLS[1]), yaw: 0, outfit: { shirt: '#e0b13f', trousers: '#3b4a5a', skin: '#b97d57', hair: '#1f1a18', hat: 'cap' } },
  { id: 'chi-hoa', name: t('Chị Hoa'), position: beside(MARKET_STALL), yaw: 0, outfit: { shirt: '#6a9a62', trousers: '#2d2a35', skin: '#c98f68', hair: '#2a1d16', hat: 'non-la' } },
]
