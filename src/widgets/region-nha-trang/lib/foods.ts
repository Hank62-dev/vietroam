import type { Food } from '@/entities/food'
import type { Interactable } from '@/entities/interactable'
import { t } from '@/shared/i18n'
import type { Vec3 } from '@/shared/lib/world'
import { MARKET_STALL, STALLS } from './layout'
import { TOWN } from './terrain'

const here = { destinationId: 'nha-trang' }

export const FOODS: Food[] = [
  {
    ...here, id: 'bun-cha-ca', name: t('Bún chả cá'),
    description: t('Món bún quen thuộc của Nha Trang. Nước dùng ninh từ xương cá biển nên trong và ngọt, ăn với chả cá chiên hoặc hấp và rau sống.'),
    sources: ['https://www.vietnamairlines.com/vn/vi/useful-information/travel-guide/dac-san-khanh-hoa', 'https://www.vietnamairlines.com/vn/vi/useful-information/travel-guide/dac-san-nha-trang'],
    parts: [{ icon: 'noodles', name: t('Bún') }, { icon: 'fishcake', name: t('Chả cá') }, { icon: 'fish', name: t('Nước dùng xương cá') }, { icon: 'herbs', name: t('Rau sống') }],
    serving: t('Ăn liền cho nóng nghen. Ớt với chanh để sẵn trên bàn đó.'),
  },
  {
    ...here, id: 'nem-nuong', name: t('Nem nướng Ninh Hòa'),
    description: t('Thịt heo xay nhuyễn, ướp vừa miệng rồi nướng trên than. Cuốn chung với bánh tráng, ram chiên giòn và rau sống, chấm nước tương đậu phộng.'),
    sources: ['https://www.vietnamairlines.com/vn/vi/useful-information/travel-guide/dac-san-nha-trang', 'https://www.vietnam.travel/vi/things-to-do/must-eat-specialty-dishes-nha-trang'],
    parts: [{ icon: 'skewer', name: t('Thịt nướng') }, { icon: 'rice-paper', name: t('Bánh tráng') }, { icon: 'roll', name: t('Ram giòn') }, { icon: 'herbs', name: t('Rau sống') }, { icon: 'sauce', name: t('Tương đậu phộng') }],
    serving: t('Cuốn chặt tay một chút, chấm ngập nước chấm mới đúng điệu.'),
  },
  {
    ...here, id: 'banh-can', name: t('Bánh căn'),
    description: t('Bột gạo đổ vào khuôn đất nung, nướng chín trên bếp than. Tùy khẩu vị mà thêm trứng, tôm hay mực. Ăn ngay khi còn nóng.'),
    sources: ['https://www.vietnamairlines.com/vn/vi/useful-information/travel-guide/dac-san-nha-trang', 'https://www.vietnamairlines.com/vn/vi/useful-information/travel-guide/dac-san-khanh-hoa'],
    parts: [{ icon: 'mould', name: t('Bột gạo, khuôn đất') }, { icon: 'egg', name: t('Trứng') }, { icon: 'shrimp', name: t('Tôm') }, { icon: 'squid', name: t('Mực') }],
    serving: t('Chờ chút, khuôn này vừa chín tới. Trứng hay mực?'), hours: [17, 23],
  },
]

const stall = (foodId: string, [x, , z]: Vec3, prompt: string): Interactable => ({ id: `stall-${foodId}`, position: [x, TOWN, z - 1.2], radius: 2.6, prompt, action: { type: 'taste', foodId } })

export const COUNTERS: Interactable[] = [
  stall('bun-cha-ca', STALLS[0], t('Gọi một tô bún chả cá')),
  stall('nem-nuong', STALLS[1], t('Gọi một phần nem nướng')),
  stall('banh-can', MARKET_STALL, t('Gọi một dĩa bánh căn')),
]
