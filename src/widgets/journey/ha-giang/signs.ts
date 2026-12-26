import type { Sign } from '@/shared/nature/Signs'
import { COUNTERS, STONE_AT } from './layout'

export const SIGNS: Sign[] = [
  { text: 'ĐƯỜNG HẠNH PHÚC', at: [STONE_AT[0] + 0.2, STONE_AT[1] + 1.5, STONE_AT[2]], size: [2.3, 0.46], ink: '#ffd9a0', paper: '#6f2f26', turn: -Math.PI / 2 }, { text: '1959 – 1965', at: [STONE_AT[0] + 0.2, STONE_AT[1] + 0.9, STONE_AT[2]], size: [1.5, 0.34], ink: '#ffd9a0', paper: '#6f2f26', turn: -Math.PI / 2 },
  { text: 'CHÁO ẤU TẨU', at: [COUNTERS.chao[0] - 0.28, COUNTERS.chao[1] + 0.55, COUNTERS.chao[2]], size: [1.4, 0.3], ink: '#fff6e0', paper: '#5a3a6a', turn: -Math.PI / 2 }, { text: 'THẮNG CỐ', at: [COUNTERS.co[0] - 0.28, COUNTERS.co[1] + 0.55, COUNTERS.co[2]], size: [1.3, 0.3], ink: '#fff6e0', paper: '#7a2a20', turn: -Math.PI / 2 },
]
