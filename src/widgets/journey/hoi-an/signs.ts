import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['ĐÈN LỒNG', 'CAO LẦU', 'MAY ĐO', 'LỤA TƠ TẰM', 'CƠM GÀ', 'GỐM THANH HÀ', 'TRÀ THẢO MỘC', 'ĐỒ GỖ KIM BỒNG', 'BÁNH ĐẬU XANH', 'GIÀY DA'], INKS = [['#f3d48a', '#4a2a1a'], ['#f0c860', '#6a2018'], ['#3a2216', '#e6cf9a'], ['#f6e6c0', '#2f4a42']] as const
export const SIGNS: Sign[] = ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 3), at: before(placed, 0, placed.look.style === 'wood' ? 2.5 : 3.1, 0.1), size: [Math.min(placed.look.w * 0.6, 2.6), 0.4], ink, paper, turn: placed.yaw + Math.PI } }))
