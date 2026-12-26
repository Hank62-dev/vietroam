import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['PHỐ LỒNG ĐÈN', 'LỤA TƠ TẰM', 'MÂY TRE ĐAN', 'GỐM SỨ', 'NÓN LÁ', 'CÀ PHÊ TRỨNG', 'SÁCH CŨ', 'HOA TƯƠI', 'TRANH KHẮC GỖ', 'Ô MAI', 'BÁNH CỐM', 'MAY ÁO DÀI', 'THUỐC BẮC', 'ĐỒ ĐỒNG', 'CHÈ SEN', 'TRÀ MẠN']
const INKS = [['#fff6e0', '#7a2a20'], ['#ffe2a0', '#22463c'], ['#3a1a12', '#e0b45c'], ['#fff6e0', '#2c4a6e']] as const
export const SIGNS: Sign[] = ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 3 === (r % 3)).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i * 5 + r * 3), at: before(placed, 0, placed.look.style === 'wood' ? 2.55 : 3.12, 0.1), size: [Math.min(placed.look.w * 0.8, 3), 0.42], ink, paper, turn: placed.yaw + Math.PI } }))
