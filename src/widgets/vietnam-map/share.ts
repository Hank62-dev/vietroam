import { DESTINATIONS } from '@/shared/config/destinations'

/** What the map shows of the journey so far. */
export interface Coloured {
  /** Destinations whose story is finished. */
  stampIds: readonly string[]
  /** Percent of each destination that has its colours back. */
  colours: Readonly<Record<string, number>>
}

/** 0 to 1. The last spots of a place need not be looked for, and a stamp colours all of it. */
export const shareOf = ({ stampIds, colours }: Coloured, id: string) => { const percent = colours[id] ?? 0; return stampIds.includes(id) || percent >= 96 ? 1 : percent / 100 }
/** Of the whole country. */
export const wholeShare = (save: Coloured) => DESTINATIONS.reduce((sum, { id }) => sum + shareOf(save, id), 0) / DESTINATIONS.length
/** A first step counts, and 100 only when nothing is left. */
export const percentOf = (share: number) => (share > 0 && share < 0.01 ? 1 : Math.floor(share * 100))
