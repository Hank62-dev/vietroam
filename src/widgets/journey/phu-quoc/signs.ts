import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { SHRINE } from './land'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['BÚN QUẬY', 'HẢI SẢN', 'CÀ PHÊ BIỂN', 'NGƯ CỤ', 'TIÊU SỌ', 'TẠP HÓA', 'NHÀ TRỌ', 'NƯỚC MẮM', 'KHÔ MỰC', 'SỬA XE'], INKS = [['#fdf3d8', '#1f5f74'], ['#23405a', '#f0dfae'], ['#fbeecb', '#a8522a'], ['#7a2a20', '#f5e6c0']] as const
export const SIGNS: Sign[] = [
  { text: 'DINH CẬU', at: [SHRINE.x, SHRINE.y + 2.95, (SHRINE.head + SHRINE.back) / 2 - 0.06], size: [1.9, 0.38], ink: '#f3cf6a', paper: '#7a2418', turn: 0 },
  ...ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 3), at: before(placed, 0, placed.look.style === 'wood' ? 2.5 : 3.1, 0.1), size: [Math.min(placed.look.w * 0.6, 2.8), 0.44], ink, paper, turn: placed.yaw + Math.PI } })),
]
