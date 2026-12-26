import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['HỦ TIẾU', 'TRÁI CÂY', 'BÁNH CỐNG', 'NEM NƯỚNG', 'CHÈ BƯỞI', 'TẠP HÓA', 'CÀ PHÊ VÕNG', 'BÁNH XÈO', 'VẢI SỢI', 'ĐỒ GHE XUỒNG'], INKS = [['#fdf3d8', '#a8322a'], ['#23405a', '#f0dfae'], ['#fbeecb', '#2f6a55'], ['#7a2a20', '#f5e6c0']] as const
export const SIGNS: Sign[] = [
  ...ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 3), at: before(placed, 0, placed.look.style === 'wood' ? 2.5 : 3.1, 0.1), size: [Math.min(placed.look.w * 0.6, 2.8), 0.44], ink, paper, turn: placed.yaw + Math.PI } })),
]
