import type { Vec3 } from '@/shared/lib/world'
import { ISLAND_PLAZA, TOWN } from './terrain'
import { LETTERS } from './letters'
import { DOOR, GARDENS } from './gardens'
import { ARCH, GATE } from './park'
import { BAR, CAFE } from './venues'
import { LOTUS, MARKET_STALL, STALLS } from './layout'

export interface Sign { text: string; at: Vec3; /** Width and height in metres. */ size: [number, number]; ink: string; paper: string; turn?: number; /** Letters that stand free, without a board. */ free?: boolean }

const { x: DX, y: DY, z: DZ } = ISLAND_PLAZA
const overStall = ([x, y, z]: Vec3, text: string, paper: string): Sign => ({ text, at: [x, y + 2.78, z - 1.12], size: [2.7, 0.5], ink: '#fff6e0', paper })
const shop = (x: number, text: string, paper: string): Sign => ({ text, at: [x, TOWN + 4.55, 82 - 7 - 1.62], size: [7, 0.95], ink: '#fff6e0', paper })

/** All of them face the street (-z). Shop signs are common words, not real businesses. */
export const SIGNS: Sign[] = [
  ...GARDENS.map(({ at: [x, y, z], radius }, i): Sign => ({ text: ['VƯỜN NHIỆT ĐỚI', 'VƯỜN HOA', 'VƯỜN XƯƠNG RỒNG', 'VƯỜN BƯỚM'][i]!, at: [x, y + DOOR.high + 0.33, z + radius + DOOR.out + 0.135], size: [3, 0.44], ink: '#fdf6e2', paper: ['#2f6b4a', '#a8456a', '#a86a2c', '#3f6fa0'][i]!, turn: Math.PI })),
  { text: 'GA CÁP TREO', at: [230, TOWN + 12.6, 59.6], size: [11, 1.5], ink: '#ffffff', paper: '#a82f26' },
  { text: 'GA HÒN TRE', at: [DX, DY + 12.6, DZ + 26.4], size: [11, 1.5], ink: '#ffffff', paper: '#a82f26', turn: Math.PI }, { text: 'GA HÒN TRE', at: [DX, DY + 5.4, DZ + 5.2], size: [6, 0.95], ink: '#ffffff', paper: '#a82f26' },
  { text: 'ĐẢO HÒN TRE', at: [DX, DY + 9.6, DZ + GATE.z + GATE.deep / 2 + 0.48], size: [6.8, 0.98], ink: '#ffe2a0', paper: '#5a3a2c', turn: Math.PI }, { text: 'CỔNG ĐÁ', at: [DX + ARCH.x - 2.06, DY + 9.9, DZ + ARCH.z], size: [5, 0.9], ink: '#fff2d6', paper: '#8a5a4a', turn: Math.PI / 2 },
  ...LETTERS.flatMap(({ letter, at: [x, y, z] }) => [0, 1, 2].map((i): Sign => ({ text: letter, at: [x, y, z + i * 0.45], size: [15, 18], ink: i === 2 ? '#fdfdf8' : '#aeb4b2', paper: '', turn: Math.PI, free: true }))),
  { text: 'THỦY CUNG', at: [390.4, TOWN + 4.65, 90.55], size: [4.4, 0.7], ink: '#e9f6fa', paper: '#125a83' },
  { text: 'VIỆN HẢI DƯƠNG HỌC', at: [390, TOWN + 6.86, 63.42], size: [8, 0.56], ink: '#23424a', paper: '#fbf3dd' },
  { text: 'CÀ PHÊ BIỂN', at: [CAFE.at[0] + 5, CAFE.at[1] + 3.55, CAFE.at[2] + 6.43], size: [3.5, 0.62], ink: '#ffe2a8', paper: '#4a2f20', turn: Math.PI }, { text: 'CÀ PHÊ BIỂN', at: [CAFE.at[0] + 5, CAFE.at[1] + 3.2, CAFE.at[2] - 1.5], size: [3, 0.5], ink: '#ffe2a8', paper: '#4a2f20' },
  ...['HÔM NAY CÓ', 'Cà phê sữa đá', 'Bạc xỉu', 'Nước dừa', 'Sinh tố xoài'].map((text, i): Sign => ({ text, at: [CAFE.at[0] + 0.4, CAFE.at[1] + 1.2 - i * 0.2, CAFE.at[2] + 2.445], size: [i ? 0.62 : 0.68, 0.13], ink: i ? '#f3ead2' : '#ffcf7a', paper: '', turn: Math.PI, free: true })),
  ...[0, 1, 2].map((i): Sign => ({ text: 'BAR TRÊN BIỂN', at: [BAR.at[0], BAR.at[1] + 3.62, BAR.at[2] + 4.5 + i * 0.05], size: [6.4, 0.92], ink: i === 2 ? '#ff9ad2' : '#c2217f', paper: '', turn: Math.PI, free: true })), { text: 'BAR TRÊN BIỂN', at: [BAR.at[0], TOWN + 2.35, BAR.pier.from + 0.1], size: [3.1, 0.52], ink: '#ffd4ec', paper: '#5a1f4a', turn: Math.PI },
  { text: 'CHỢ ĐÊM', at: [99, TOWN + 4.4, 56.5], size: [6.4, 1.3], ink: '#ffe9a8', paper: '#9c2b22' },
  overStall(STALLS[0], 'BÚN CHẢ CÁ', '#9c2b22'), overStall(STALLS[1], 'NEM NƯỚNG', '#22614f'), overStall(MARKET_STALL, 'BÁNH CĂN', '#9c2b22'),
  // A few layers close behind each other look like thick letters.
  ...[0, 1, 2, 3, 4].map((i): Sign => ({ text: 'THÁP TRẦM HƯƠNG', at: [LOTUS[0], TOWN + 1.12, LOTUS[2] + 11.62 + i * 0.03], size: [11.8, 0.92], ink: i === 4 ? '#ffffff' : '#b9bdbd', paper: '', turn: Math.PI, free: true })),
  shop(-81, 'KHÁCH SẠN', '#22566b'), shop(-39, 'CÀ PHÊ', '#5b3a26'), shop(3, 'HẢI SẢN', '#1f6f7f'), shop(45, 'NHÀ NGHỈ', '#6b4b7a'), shop(87, 'TẠP HÓA', '#a8562a'), shop(-144, 'PHỞ', '#9c2b22'),
]
