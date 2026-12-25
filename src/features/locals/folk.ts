import type { Act } from '@/entities/character'
import type { BodyName, Look } from '@/shared/config/look'
import type { Hours } from '@/shared/lib/hours'
import type { Vec3 } from '@/shared/lib/world'

const chance = (i: number) => { const s = Math.sin(i * 53.9 + 8.3) * 43758.5453; return s - Math.floor(s) }
const pick = <T>(list: readonly T[], i: number) => list[Math.floor(chance(i) * list.length)]!

const MEN: BodyName[] = ['male-adult-01', 'male-adult-09', 'male-adult-14', 'wood-male-01'], WOMEN: BodyName[] = ['female-adult-02', 'female-adult-03', 'female-adult-05', 'female-adult-09', 'female-adult-12'], RUNNERS: BodyName[] = ['sports-male-04', 'sports-female-02']
const SHIRTS = [undefined, '#e8e4da', '#8fb0c4', '#c9604a', '#3e5c78', '#d9b65a', '#6f8f5f', '#b98a9a', '#4a4f55', '#dcd0b8'], TROUSERS = [undefined, undefined, '#2b2f36', '#5a5246', '#39485c', '#8b8068']
/** Someone different for every number. */
export function someone(i: number, kind: 'any' | 'man' | 'woman' | 'runner' | 'child' = 'any'): Look {
  const body = kind === 'child' ? 'male-child-01' : pick(kind === 'runner' ? RUNNERS : kind === 'man' ? MEN : kind === 'woman' ? WOMEN : chance(i + 0.5) < 0.5 ? MEN : WOMEN, i)
  return { body, shirt: pick(SHIRTS, i * 3 + 1), trousers: pick(TROUSERS, i * 5 + 2), tan: 0.25 + chance(i * 7) * 0.5, hat: kind !== 'runner' && kind !== 'child' && body !== 'wood-male-01' && chance(i * 11) < 0.12 }
}

/** Someone who stays in one place. */
export interface Stander { at: Vec3; yaw: number; look: Look; act: Act; hours?: Hours; meal?: string }
