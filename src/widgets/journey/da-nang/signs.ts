import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['MÌ QUẢNG', 'BÁNH TRÁNG CUỐN', 'HẢI SẢN', 'CÀ PHÊ', 'ĐÁ MỸ NGHỆ', 'BÚN CHẢ CÁ', 'KHÁCH SẠN', 'THUÊ XE MÁY', 'KEM BƠ', 'NHÀ SÁCH'], INKS = [['#ffffff', '#1f6f94'], ['#ffe2a0', '#a3281f'], ['#173a4a', '#f0d27a'], ['#fdf6e6', '#2f7d55']] as const
export const SIGNS: Sign[] = ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 3), at: before(placed, 0, 3.12, 0.1), size: [Math.min(placed.look.w * 0.7, 3.2), 0.46], ink, paper, turn: placed.yaw + Math.PI } }))
