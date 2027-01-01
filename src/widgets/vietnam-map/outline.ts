/** Size of the chart in its own units. scripts/assets/map.mjs paints the relief with the same numbers. */
export const WIDTH = 540, HEIGHT = 628, WEST = 101.3, NORTH = 23.75, SCALE = 36.5
/** Degrees to units, with longitudes narrowed as they are in the middle of the country. */
export const project = ([east, north]: readonly [number, number]): [number, number] => [(east - WEST) * SCALE * 0.96, (NORTH - north) * SCALE]

/** Where the picture of a place hangs: beside the country, with a line to its dot. */
export const BADGES: Record<string, [x: number, y: number]> = {
  'ha-giang': [200, 34], 'ban-gioc': [272, 34], 'sa-pa': [40, 34], 'ha-noi': [66, 112], 'ha-long': [280, 118], 'trang-an': [214, 158], hue: [158, 250], 'da-nang': [282, 257], 'hoi-an': [338, 319],
  pleiku: [118, 318], 'buon-ma-thuot': [172, 386], 'nha-trang': [346, 392], 'da-lat': [318, 466], 'mui-ne': [322, 540], 'ho-chi-minh': [90, 448], 'cai-rang': [238, 548], 'tra-su': [38, 416], 'phu-quoc': [60, 526],
}

/** A soft line through all points. */
export function through(points: [number, number][]) {
  const n = (value: number) => value.toFixed(1), at = (i: number) => points[Math.min(Math.max(i, 0), points.length - 1)]!
  return `M${n(at(0)[0])} ${n(at(0)[1])}` + points.slice(1).map((to, i) => {
    const [a, b, c] = [at(i - 1), at(i), at(i + 2)]
    return `C${n(b[0] + (to[0] - a[0]) / 6)} ${n(b[1] + (to[1] - a[1]) / 6)} ${n(to[0] - (c[0] - b[0]) / 6)} ${n(to[1] - (c[1] - b[1]) / 6)} ${n(to[0])} ${n(to[1])}`
  }).join('')
}
