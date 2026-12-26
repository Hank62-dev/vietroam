/** Destinations made with the same kit. Each is only fetched when somebody goes there. */
export const PLACES = {
  'ha-noi': async () => (await import('./ha-noi')).region,
  'trang-an': async () => (await import('./trang-an')).region,
}
