import type { Sign } from '@/shared/nature/Signs'
import { TOWN } from './land'
import { COUNTERS } from './layout'

/** Common words only, no real businesses. */
export const SIGNS: Sign[] = [
  { text: 'LẨU THẢ', at: [COUNTERS.lau[0], TOWN + 2.25, COUNTERS.lau[2] + 1.32], ink: '#fff3d8', paper: '#b8502c' }, { text: 'GỎI CÁ MAI', at: [COUNTERS.goi[0], TOWN + 2.25, COUNTERS.goi[2] + 1.32], ink: '#ffffff', paper: '#2f6d8a' },
  { text: 'THANH LONG', at: [COUNTERS.qua[0], TOWN + 2.25, COUNTERS.qua[2] + 1.32], ink: '#ffffff', paper: '#b8286a' },
].map((sign) => ({ size: [2.6, 0.46], turn: 0, ...sign }) as Sign)
