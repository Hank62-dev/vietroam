import type { Sign } from '@/shared/nature/Signs'
import { HOUSE, STALL, TICKETS } from './layout'

/** Names of places and common words, no real businesses. */
export const SIGNS: Sign[] = [
  { text: 'BẾN THUYỀN TRÀNG AN', at: [TICKETS[0], TICKETS[1] + 3.05, TICKETS[2] - 3.05], size: [4.6, 0.5], ink: '#ffe2a0', paper: '#7a2a20' }, { text: 'CƠM CHÁY · DÊ NÚI', at: [HOUSE[0], HOUSE[1] + 3.1, HOUSE[2] - 4.2], size: [4.4, 0.5], ink: '#fff6e0', paper: '#5a3a2c' },
  { text: 'NƯỚC DỪA', at: [STALL[0], STALL[1] + 2.78, STALL[2] - 1.12], size: [2.7, 0.5], ink: '#fff6e0', paper: '#22614f' },
]
