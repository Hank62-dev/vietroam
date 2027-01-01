/** Destinations made with the same kit. Each is only fetched when somebody goes there. */
export const PLACES = {
  'phu-quoc': async () => (await import('./phu-quoc')).region,
  'cai-rang': async () => (await import('./cai-rang')).region,
  'da-nang': async () => (await import('./da-nang')).region,
  'ha-giang': async () => (await import('./ha-giang')).region,
  'ha-noi': async () => (await import('./ha-noi')).region,
  'ho-chi-minh': async () => (await import('./ho-chi-minh')).region,
  'da-lat': async () => (await import('./da-lat')).region,
  'tra-su': async () => (await import('./tra-su')).region,
  'mui-ne': async () => (await import('./mui-ne')).region,
  'ban-gioc': async () => (await import('./ban-gioc')).region,
  pleiku: async () => (await import('./pleiku')).region,
  'buon-ma-thuot': async () => (await import('./buon-ma-thuot')).region,
  'hoi-an': async () => (await import('./hoi-an')).region,
  hue: async () => (await import('./hue')).region,
  'sa-pa': async () => (await import('./sa-pa')).region,
  'trang-an': async () => (await import('./trang-an')).region,
}
