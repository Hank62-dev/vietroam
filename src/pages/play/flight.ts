/** Share of the way that is flown after a share of the time. One curve for the whole flight, already moving at the start and coming to rest at the end: the eye never goes back. */
export const flown = (share: number) => share * (0.6 + share * (1.8 - 1.4 * share))
