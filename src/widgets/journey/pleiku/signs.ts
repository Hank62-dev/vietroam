import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['PHỞ KHÔ', 'CÀ PHÊ PHỐ NÚI', 'TRÀ XANH', 'BÚN MẮM CUA', 'MẬT ONG', 'THỔ CẨM', 'HẠT TIÊU', 'CƠM GIA ĐÌNH', 'SỬA XE', 'ĐỒ GỖ'], INKS = [['#f3e2b8', '#2f5d4a'], ['#ffffff', '#7a3a22'], ['#3a2216', '#e6cf9a'], ['#f6e6c0', '#3a5a68']] as const
export const SIGNS: Sign[] = ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 3), at: before(placed, 0, placed.look.style === 'wood' ? 2.5 : 3.1, 0.12), size: [Math.min(placed.look.w * 0.62, 3.4), 0.5], ink, paper, turn: placed.yaw + Math.PI } }))
