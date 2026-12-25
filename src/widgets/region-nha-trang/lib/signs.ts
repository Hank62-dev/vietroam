import type { Vec3 } from '@/shared/lib/world'
import { ISLAND_PLAZA, TOWN } from './terrain'
import { MARKET_STALL, STALLS } from './layout'

export interface Sign { text: string; at: Vec3; /** Width and height in metres. */ size: [number, number]; ink: string; paper: string; turn?: number }

const { x: DX, y: DY, z: DZ } = ISLAND_PLAZA
const overStall = ([x, y, z]: Vec3, text: string, paper: string): Sign => ({ text, at: [x, y + 2.78, z - 1.12], size: [2.7, 0.5], ink: '#fff6e0', paper })
const shop = (x: number, text: string, paper: string): Sign => ({ text, at: [x, TOWN + 4.55, 82 - 7 - 1.62], size: [7, 0.95], ink: '#fff6e0', paper })

/** All of them face the street (-z). Shop signs are common words, not real businesses. */
export const SIGNS: Sign[] = [
  { text: 'GA CÁP TREO', at: [230, TOWN + 11.1, 60.6], size: [13, 1.7], ink: '#ffffff', paper: '#a82f26' },
  { text: 'GA HÒN TRE', at: [DX, DY + 11.1, DZ + 6.6], size: [12, 1.7], ink: '#ffffff', paper: '#a82f26' },
  { text: 'VIỆN HẢI DƯƠNG HỌC', at: [390, TOWN + 6.86, 63.42], size: [8, 0.56], ink: '#23424a', paper: '#fbf3dd' },
  { text: 'CHỢ ĐÊM', at: [99, TOWN + 4.4, 56.5], size: [6.4, 1.3], ink: '#ffe9a8', paper: '#9c2b22' },
  overStall(STALLS[0], 'BÚN CHẢ CÁ', '#9c2b22'), overStall(STALLS[1], 'NEM NƯỚNG', '#22614f'), overStall(MARKET_STALL, 'BÁNH CĂN', '#9c2b22'),
  shop(-81, 'KHÁCH SẠN', '#22566b'), shop(-39, 'CÀ PHÊ', '#5b3a26'), shop(3, 'HẢI SẢN', '#1f6f7f'), shop(45, 'NHÀ NGHỈ', '#6b4b7a'), shop(87, 'TẠP HÓA', '#a8562a'), shop(-144, 'PHỞ', '#9c2b22'),
]
