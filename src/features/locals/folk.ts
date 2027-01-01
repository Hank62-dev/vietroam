import type { Act } from '@/entities/character'
import { isWoman, type BodyName, type Look } from '@/shared/config/look'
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

const onSeat = ({ act }: Stander) => act === 'sit' || act === 'look'
/** Half of them stay at home where drawing is slow, but nobody leaves a bench that has to look taken, or lets go of a kite. */
export const isKept = (who: Stander, i: number) => i % 2 === 0 || onSeat(who) || who.act === 'kite'
/** When somebody sits on the bench that stands here. */
export const takenHours = (standers: readonly Stander[], [x, , z]: Vec3): Hours | undefined => {
  const who = standers.find((one) => onSeat(one) && Math.hypot(one.at[0] - x, one.at[2] - z) < 1)
  return who && (who.hours ?? [0, 24])
}

/** Clothes of a region, and in which colours people like them. */
export interface Dress { woman?: BodyName; man?: BodyName; shirts: readonly string[]; trousers: readonly string[]; /** How many of all wear them, from 0 to 1. */ share: number }
export const AO_DAI: Dress = { woman: 'local-ao-dai', shirts: ['#6a3f86', '#e9e4d8', '#b8475f', '#2f6d6a', '#d9a63a', '#3f5f94'], trousers: ['#ece6d8'], share: 0.45 }
export const BA_BA: Dress = { woman: 'local-ba-ba', man: 'local-ba-ba-man', shirts: ['#7a4a6a', '#3f6f7a', '#8a5a3a', '#4a4550', '#a8606a', '#5a6f4a'], trousers: ['#23252c'], share: 0.6 }
export const HMONG: Dress = { woman: 'local-hmong', man: 'local-hmong-man', shirts: ['#1f2a4a', '#1b2238', '#26335a'], trousers: ['#1b2030'], share: 0.4 }
export const EDE: Dress = { woman: 'local-ede', shirts: ['#17181d', '#1b1c26'], trousers: ['#17181d'], share: 1 }
/** Indigo without any pattern: a long tunic for her, a short jacket for him. */
export const TAY: Dress = { woman: 'local-ao-dai', man: 'local-ba-ba-man', shirts: ['#1d2946', '#202c4e', '#18223c'], trousers: ['#171b28'], share: 1 }
/** The same people, some of them in the clothes of the region. Whoever takes pictures of the mountains is a visitor. */
export const inDress = (standers: readonly Stander[], dress: Dress, visitors = true): Stander[] => standers.map((who, i) => {
  const { look } = who, body = isWoman(look.body) ? dress.woman : dress.man
  if (!body || look.body === 'male-child-01' || chance(i * 13 + 3) >= dress.share || (!visitors && who.act === 'picture')) return who
  const wrapped = body.includes('hmong') || body.includes('ede')
  return { ...who, look: { body, shirt: pick(dress.shirts, i * 3 + 7), trousers: pick(dress.trousers, i), tan: look.tan, hat: wrapped ? false : look.hat } }
})
