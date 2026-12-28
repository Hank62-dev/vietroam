import { LETTER, PARCELS, REPLIES, type Parcel } from './parcels'

export { LETTER, PARCELS, REPLIES, type Parcel }

interface Given { readonly stampIds: readonly string[]; readonly deliveredIds: readonly string[] }

/** The one somebody hands over when the story of a place ends. */
export const parcelFrom = (place: string) => PARCELS.find(({ from }) => from === place)
/** What is in the bag for others. Follows from the stamps, so that an older journey has its parcels as well. */
export const carried = ({ stampIds, deliveredIds }: Given) => PARCELS.filter(({ from }) => stampIds.includes(from) && !deliveredIds.includes(from))
/** The one that somebody at this place is waiting for, if the player has it. */
export const parcelFor = (place: string, save: Given) => carried(save).find(({ to }) => to === place)
/** How much of the letter there is: a line for every parcel that has arrived. */
export const linesFound = ({ deliveredIds }: Pick<Given, 'deliveredIds'>) => PARCELS.filter(({ from }) => deliveredIds.includes(from)).length
