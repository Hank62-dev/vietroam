import type { Food } from '@/entities/food'
import type { Interactable } from '@/entities/interactable'
import { t } from '@/shared/i18n'
import { STALL, VILLAGE } from './layout'

const here = { destinationId: 'ha-long' }

export const FOODS: Food[] = [
  {
    ...here, id: 'cha-muc', name: t('Chả mực'),
    description: t('Mực tươi giã tay nên miếng chả dai và giòn, nặn tròn rồi chiên vàng. Người Hạ Long hay ăn cùng bánh cuốn hoặc xôi trắng.'),
    sources: ['https://tapchicongthuong.vn/gion--dai-thom-nuc-cha-muc-ha-long-73014.htm', 'https://tepbac.com/tin-tuc/full/cha-muc-ha-long-dac-san-gion-san-sat-tu-vung-bien-quang-ninh-39049.html'],
    parts: [{ icon: 'squid', name: t('Mực tươi giã tay') }, { icon: 'fishcake', name: t('Chả chiên vàng') }, { icon: 'roll', name: t('Bánh cuốn') }, { icon: 'sauce', name: t('Nước mắm') }],
    serving: t('Chả vừa vớt khỏi chảo đấy. Ăn lúc còn nóng mới thấy giòn.'),
  },
  {
    ...here, id: 'bun-be-be', name: t('Bún bề bề'),
    description: t('Bề bề là tên miền Bắc của tôm tít. Thịt bề bề chắc và ngọt, ăn với bún sợi nhỏ, chan nước dùng ninh từ xương và hải sản.'),
    sources: ['https://visitquangninh.com/vi/bun-be-be-ha-long-mon-ngon-khong-nen-bo-lo-khi-du-lich-19654', 'https://vi.wikibooks.org/wiki/N%E1%BA%A5u_%C4%83n:B%C3%BAn_b%E1%BB%81_b%E1%BB%81'],
    parts: [{ icon: 'noodles', name: t('Bún') }, { icon: 'shrimp', name: t('Bề bề') }, { icon: 'sauce', name: t('Nước dùng') }, { icon: 'herbs', name: t('Rau sống') }],
    serving: t('Bề bề bóc sẵn rồi, cháu cứ ăn thôi. Vỏ nó sắc lắm.'),
  },
]

const counter = (foodId: string, x: number, prompt: string): Interactable => ({ id: `stall-${foodId}`, position: [VILLAGE.x + x, VILLAGE.y, VILLAGE.z - 2.1], radius: 2.3, prompt, action: { type: 'taste', foodId } })

export const COUNTERS: Interactable[] = [
  counter('cha-muc', 3.2, t('Gọi một đĩa chả mực')), counter('bun-be-be', 6.6, t('Gọi một bát bún bề bề')),
  { id: 'drinks', position: [STALL[0], STALL[1], STALL[2] - 1.2], radius: 2.6, prompt: t('Mua dừa, nước suối'), action: { type: 'take', itemIds: ['dua', 'nuoc-suoi'] } },
]
