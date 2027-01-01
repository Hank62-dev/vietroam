import type { Hours } from '@/shared/lib/hours'

export type Ingredient = 'noodles' | 'fishcake' | 'fish' | 'herbs' | 'skewer' | 'rice-paper' | 'roll' | 'sauce' | 'mould' | 'egg' | 'shrimp' | 'squid' | 'rice' | 'crust' | 'meat' | 'lime' | 'parcel' | 'bread' | 'coffee' | 'corn' | 'potato' | 'chilli' | 'crab' | 'milk' | 'fruit' | 'sugar' | 'coconut'

/** Eaten or drunk without chopsticks. */
export const BY_HAND: ReadonlySet<string> = new Set(['ca-phe-phin', 'ca-phe-vot', 'sua-dau-nanh', 'banh-trang-nuong', 'banh-trang-cuon', 'nem-nuong', 'com-lam', 'ga-nuong', 'com-chay', 'hat-de', 'thanh-long', 'banh-bo'])

export interface Food {
  id: string
  destinationId: string
  name: string
  description: string
  sources: string[]
  /** What is in it, as the text says. */
  parts: { icon: Ingredient; name: string }[]
  /** What the seller says when handing it over. */
  serving: string
  /** When the stall is open. Always, if left out. */
  hours?: Hours
}
