const query = new URLSearchParams(location.search)

/** `?debug` shows measurements and extra places to jump to. */
export const DEBUG = query.has('debug')

/** With `?debug` the game begins on the beach. `?debug&intro` tells the story first, as always. */
export const TELL = !DEBUG || query.has('intro')

/** `?debug&helped` has everybody helped already, so that the pages of the journal can be found at once. */
export const HELPED = DEBUG && query.has('helped')

/** `?debug&quality=low` leaves the player's own choice alone. */
export const QUALITY = DEBUG && (query.get('quality') === 'low' ? 'low' : query.get('quality') === 'high' ? 'high' : null)

/** `?debug&dpr=0.4` draws fewer pixels, for machines without a graphics card. */
export const FULL_DPR = (DEBUG && Number(query.get('dpr'))) || Math.min(devicePixelRatio, 1.5)

/** `?debug&still` keeps the sharpness as it is, to compare one measurement with another. */
export const STILL = DEBUG && query.has('still')

/** `?debug&rest=600` leaves so many seconds between two pictures, while the game goes on. For the same machines. */
export const REST = (DEBUG && Number(query.get('rest'))) || 0
