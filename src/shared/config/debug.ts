const query = new URLSearchParams(location.search)

/** `?debug` shows measurements and extra places to jump to. */
export const DEBUG = query.has('debug')

/** `?debug&dpr=0.4` draws fewer pixels, for machines without a graphics card. */
export const FULL_DPR = (DEBUG && Number(query.get('dpr'))) || Math.min(devicePixelRatio, 1.5)
