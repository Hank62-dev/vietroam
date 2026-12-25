import type { Sign } from '@/shared/nature/Signs'
import { MOUTHS } from './cave'
import { GANGWAY, JETTY, PIER, STALL, VILLAGE, WALK } from './layout'

const both = (text: string, [x, y, z]: [number, number, number], size: [number, number], gap: number): Sign[] => [{ text, at: [x, y, z - gap], size, ink: '#ffe2a0', paper: '#5a3a2c' }, { text, at: [x, y, z + gap], size, ink: '#ffe2a0', paper: '#5a3a2c', turn: Math.PI }]

/** Names of places and common words, no real businesses. */
export const SIGNS: Sign[] = [
  ...both('BẾN TI TỐP', [PIER.x, PIER.y + 3, PIER.from + 0.2], [3.3, 0.62], 0.05), ...both('HANG SỬNG SỐT', [JETTY.x, WALK.y + 2.75, JETTY.from + 1.2], [3.9, 0.62], 0.05),
  { text: 'NƯỚC DỪA', at: [STALL[0], STALL[1] + 2.78, STALL[2] - 1.12], size: [2.7, 0.5], ink: '#fff6e0', paper: '#22614f' },
  { text: 'LÀNG CHÀI NỔI', at: [GANGWAY.from + 0.45, VILLAGE.y + 2.85, GANGWAY.z], size: [2.6, 0.56], ink: '#ffe2a0', paper: '#5a3a2c', turn: Math.PI / 2 },
  { text: 'BẾP NHÀ BÈ', at: [VILLAGE.x + 5, VILLAGE.y + 2.5, VILLAGE.z - 5.5], size: [4, 0.42], ink: '#fff6e0', paper: '#9c2b22', turn: Math.PI },
  { text: 'LỐI RA', at: [MOUTHS[1].at[0] + 3.4, MOUTHS[1].at[1] + 1.5, MOUTHS[1].at[2] - 5], size: [1, 0.34], ink: '#ffffff', paper: '#2f7d55' },
]
