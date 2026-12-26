import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['NÓN BÀI THƠ', 'MÈ XỬNG', 'ÁO DÀI', 'BÚN BÒ', 'CÀ PHÊ', 'TRÀ CUNG ĐÌNH', 'BÁNH BÈO', 'NHÀ SÁCH', 'CƠM HẾN'], INKS = [['#fff6e0', '#5b2a5e'], ['#ffe2a0', '#7a2a20'], ['#3a1a12', '#e0c48c'], ['#fdf6e6', '#2f5d6a']] as const
export const SIGNS: Sign[] = ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 4), at: before(placed, 0, 3.12, 0.1), size: [Math.min(placed.look.w * 0.7, 2.8), 0.42], ink, paper, turn: placed.yaw + Math.PI } }))
