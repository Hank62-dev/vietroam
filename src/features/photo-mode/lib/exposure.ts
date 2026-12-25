/** The numbers that a real camera would show for the same picture. */
export const STOPS = [16, 11, 8, 5.6, 4, 2.8, 2, 1.4] as const
const SPEEDS = [4000, 2000, 1000, 500, 250, 125, 60, 30, 15, 8, 4], ISO = [100, 200, 400, 800, 1600, 3200, 6400]

/** Light at an hour, in stops for ISO 100: 15 in the midday sun, 4 under street lamps. */
function lightAt(hour: number) {
  const day = Math.sin(((hour - 5.2) / 13.4) * Math.PI)
  return hour > 5.2 && hour < 18.6 ? 5 + 10 * Math.min(day * 1.6, 1) : 4
}

/** Length of a full-frame lens with this upright angle of view, in millimetres. */
export const focalLength = (fov: number) => Math.round(12 / Math.tan((fov * Math.PI) / 360))
/** `blur` goes from 0 to 1 in the steps of the aperture ring. */
export const apertureOf = (blur: number) => STOPS[Math.round(blur * (STOPS.length - 1))]!

/** Shutter speed and ISO for the hour: as low an ISO as a hand can hold still. */
export function exposureOf(hour: number, blur: number, ev: number): { aperture: number; speed: number; iso: number } {
  const aperture = apertureOf(blur), wanted = lightAt(hour) - ev
  for (const iso of ISO) {
    const time = 2 ** (wanted + Math.log2(iso / 100)) / aperture ** 2       // one part of a second
    if (time >= 90 || iso === ISO.at(-1)) return { aperture, iso, speed: SPEEDS.reduce((best, speed) => (Math.abs(Math.log2(speed / time)) < Math.abs(Math.log2(best / time)) ? speed : best)) }
  }
  return { aperture, iso: 6400, speed: 30 }
}
