const query = new URLSearchParams(location.search)

/** `?debug` shows measurements and extra places to jump to. */
export const DEBUG = query.has('debug')

/** `?debug&dpr=0.4` draws fewer pixels, for machines without a graphics card. */
/** `?debug&quality=low` leaves the player's own choice alone. */
export const QUALITY = DEBUG && (query.get('quality') === 'low' ? 'low' : query.get('quality') === 'high' ? 'high' : null)

export const FULL_DPR = (DEBUG && Number(query.get('dpr'))) || Math.min(devicePixelRatio, 1.5)
