import type { Vec3 } from '@/shared/lib/world'
import type { Sign } from '@/shared/nature/Signs'
import { before } from '@/shared/nature/models/street'
import { shopName } from '@/shared/nature/models/shop-names'
import { CITY } from './land'
import { inMarket, ROWS } from './layout'

/** Common words only, no real businesses. */
const WORDS = ['CÀ PHÊ', 'MAY ĐO', 'TIỆM VẢI', 'NHÀ SÁCH', 'KHÁCH SẠN', 'PHỞ', 'SỬA ĐỒNG HỒ', 'BÁNH MÌ', 'TIỆM ẢNH', 'NHÀ THUỐC', 'TẠP HÓA', 'GIÀY DA', 'TRÀ SỮA', 'ĐIỆN THOẠI', 'CƠM NHÀ', 'HỚT TÓC'], INKS = [['#ffffff', '#c23a2c'], ['#ffe9a8', '#1f4a3a'], ['#ffffff', '#1f5f94'], ['#3a2216', '#f0c64a'], ['#ffffff', '#3a3a3a'], ['#c23a2c', '#f6efdf']] as const
const name = (text: string, at: Vec3, size: [number, number], turn: number, ink: string, paper: string, free = false): Sign => ({ text, at, size, ink, paper, turn, free })
export const SIGNS: Sign[] = [
  name('CHỢ BẾN THÀNH', inMarket(0, 6.7, 1.3), [5.2, 0.8], -Math.PI / 2, '#8a2a1c', '#e4c98f', true), name('BƯU ĐIỆN', [-100, CITY + 10.4, -94.6 + 3.72], [6, 0.9], Math.PI, '#3a2a1a', '#f6efdf', true), name('BẾN BẠCH ĐẰNG', [102.8, 3.95, -9.3], [3, 0.42], 0, '#ffffff', '#1f5f94'), name('BẾN NHÀ RỒNG', [102.8, 3.95, 148.7], [3, 0.42], 0, '#ffffff', '#1f5f94'),
  ...ROWS.flatMap((houses, r) => houses.filter((_, i) => i % 2 === 0).map((placed, i): Sign => { const [ink, paper] = INKS[(i + r) % 6]!; return { text: shopName(placed.look, WORDS, i * 3 + r * 5), at: before(placed, 0, 3.15, 0.14), size: [Math.min(placed.look.w * 0.7, 4), 0.62], ink, paper, turn: placed.yaw + Math.PI } })),
]
