import type { Sign } from '@/shared/nature/Signs'
import { TOWN } from './land'
import { COUNTERS } from './layout'

/** Common words only, no real businesses. */
export const SIGNS: Sign[] = [
  { text: 'BÚN CÁ', at: [COUNTERS.bun[0], TOWN + 2.3, COUNTERS.bun[2] + 1.5], ink: '#4a2a14', paper: '#f2c95a' }, { text: 'CANH CHUA CÁ LINH', at: [COUNTERS.canh[0], TOWN + 2.3, COUNTERS.canh[2] + 1.5], ink: '#ffffff', paper: '#3f7f5a' },
  { text: 'BÁNH BÒ THỐT NỐT', at: [COUNTERS.banh[0], TOWN + 2.3, COUNTERS.banh[2] + 1.5], ink: '#fff3d8', paper: '#a8582a' },
].map((sign) => ({ size: [2.6, 0.46], turn: 0, ...sign }) as Sign)
