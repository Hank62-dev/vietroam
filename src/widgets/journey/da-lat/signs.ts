import type { Vec3 } from '@/shared/lib/world'
import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { MARKET, STATION, TRAI_MAT } from './land'
import { ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['CÀ PHÊ', 'HOA TƯƠI', 'MỨT DÂU', 'ÁO LEN', 'ĐẶC SẢN', 'BÁNH MÌ', 'TRÀ ATISÔ', 'NHÀ NGHỈ', 'PHỞ', 'TIỆM ẢNH'], INKS = [['#f3e2b8', '#4a2a1a'], ['#ffffff', '#2f5d4a'], ['#3a2216', '#e6cf9a'], ['#f6e6c0', '#8a3a22']] as const
const name = (text: string, at: Vec3, size: [number, number], turn: number, ink = '#3a2216', paper = '#efe6d2', free = false): Sign => ({ text, at, size, ink, paper, turn, free })
export const SIGNS: Sign[] = [
  name('ĐÀ LẠT', [132 - 4.34, STATION.y + 3.5, STATION.z], [5, 0.7], Math.PI / 2, '#6b2a1c'), name('CHỢ ĐÀ LẠT', [-128, MARKET.y + 7.6, -65.05], [9, 1.1], Math.PI, '#a63226', '#efe6d2', true), name('TRẠI MÁT', [12, TRAI_MAT.y + 2, -124.7], [2.7, 0.6], 0, '#efe6d2', '#24443c'),
  ...ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 4]!; return { text: shopName(placed.look, WORDS, i + r * 3), at: before(placed, 0, placed.look.style === 'wood' ? 2.5 : 3.1, 0.12), size: [Math.min(placed.look.w * 0.62, 3.4), 0.5], ink, paper, turn: placed.yaw + Math.PI } })),
]
