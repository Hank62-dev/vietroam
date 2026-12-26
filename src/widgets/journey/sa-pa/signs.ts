import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['CÀ PHÊ SƯƠNG', 'THỔ CẨM', 'ĐỒ NƯỚNG', 'NHÀ TRỌ', 'KHĂN LANH', 'TRÀ GỪNG', 'MẬN SẤY', 'THUÊ ỦNG'], INKS = [['#fff6e0', '#3a4a6a'], ['#ffe2a0', '#4a3226'], ['#3a1a12', '#e0c48c']] as const
export const SIGNS: Sign[] = ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 3]!; return { text: shopName(placed.look, WORDS, i + r * 4), at: before(placed, 0, placed.look.style === 'wood' ? 2.55 : 3.12, 0.1), size: [Math.min(placed.look.w * 0.7, 2.8), 0.42], ink, paper, turn: placed.yaw + Math.PI } }))
