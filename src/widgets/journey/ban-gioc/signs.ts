import type { Sign } from '@/shared/nature/Signs'
import { FORGE, PLAIN } from './land'

/** Common words only, no real businesses. */
export const SIGNS: Sign[] = [
  { text: 'VỊT QUAY BẢY VỊ', at: [14, PLAIN + 2.5, 11.25], ink: '#f6e6c0', paper: '#7a2a1c' }, { text: 'BÁNH CUỐN NÓNG', at: [30, PLAIN + 2.5, 11.25], ink: '#3a2216', paper: '#e6cf9a' }, { text: 'HẠT DẺ RANG', at: [46, PLAIN + 2.5, 11.25], ink: '#ffffff', paper: '#5a3a22' },
  { text: 'DAO RÈN TAY', at: [FORGE.x, PLAIN + 2.7, FORGE.z - 2.95], ink: '#f3e2b8', paper: '#33302c', turn: Math.PI },
].map((sign) => ({ size: [3.2, 0.52], turn: 0, ...sign }) as Sign)
