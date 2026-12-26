import { clamp, lerp } from '@/shared/lib/math'

/** One moment of a stroke, seen from the feet of a man of 1.83 m. */
interface Moment {
  /** Share of the stroke. */
  at: number
  /** The hand at the end of the handle, and how steeply the tool points upwards from there; more than a quarter turn is over the shoulder. */
  y: number
  z: number
  up: number
  /** How far along the handle the other hand holds it. */
  slide: number
  /** 0 stretched, 1 deep in the knees and in the back. */
  bend: number
  /** Towards the right shoulder. */
  twist: number
  /** How this moment is reached: `fall` gets faster all the way, everything else starts and ends softly. */
  fall?: boolean
}
interface Stroke { seconds: number; hit: number; moments: Moment[] }

const STROKES: Record<'dig' | 'chop', Stroke> = {
  // Up over the shoulder, let the iron fall, a push into the ground, and the soil comes along when it is pulled back.
  dig: {
    seconds: 1.7, hit: 0.56, moments: [
      { at: 0, y: 0.9, z: -0.27, up: -0.42, slide: 0.42, bend: 0.4, twist: 0 },
      { at: 0.34, y: 1.2, z: -0.26, up: 1.85, slide: 0.5, bend: 0.02, twist: 0.3 },
      { at: 0.42, y: 1.24, z: -0.24, up: 2.05, slide: 0.48, bend: 0, twist: 0.34 },
      { at: 0.56, y: 0.8, z: -0.3, up: -0.52, slide: 0.4, bend: 0.92, twist: -0.06, fall: true },
      { at: 0.66, y: 0.76, z: -0.3, up: -0.56, slide: 0.4, bend: 1, twist: -0.06 },
      { at: 0.84, y: 0.86, z: -0.14, up: -0.62, slide: 0.46, bend: 0.72, twist: 0 },
      { at: 1, y: 0.9, z: -0.27, up: -0.42, slide: 0.42, bend: 0.4, twist: 0 },
    ],
  },
  // The right hand slides down the handle while the axe falls. It sticks for a moment before it comes free.
  chop: {
    seconds: 1.7, hit: 0.58, moments: [
      { at: 0, y: 0.98, z: -0.34, up: 0.35, slide: 0.4, bend: 0.25, twist: 0 },
      { at: 0.34, y: 1.52, z: -0.2, up: 2.1, slide: 0.42, bend: 0, twist: 0.12 },
      { at: 0.44, y: 1.6, z: -0.13, up: 2.35, slide: 0.36, bend: 0, twist: 0.1 },
      { at: 0.58, y: 0.86, z: -0.38, up: -0.06, slide: 0.12, bend: 0.85, twist: 0, fall: true },
      { at: 0.7, y: 0.84, z: -0.38, up: -0.1, slide: 0.12, bend: 0.95, twist: 0 },
      { at: 0.82, y: 0.96, z: -0.32, up: 0.1, slide: 0.26, bend: 0.55, twist: 0 },
      { at: 1, y: 0.98, z: -0.34, up: 0.35, slide: 0.4, bend: 0.25, twist: 0 },
    ],
  },
}

export type Swing = keyof typeof STROKES

/** Seconds that `count` strokes take, and when each of them hits. */
export function strokesOf(act: Swing, count: number) {
  const { seconds, hit } = STROKES[act]
  return { seconds: seconds * count - 0.12, at: Array.from({ length: count }, (_, i) => (i + hit) * seconds) }
}
/** How many times it has hit after `beat` seconds, counting the parts of the next stroke. */
export const strokesDone = (act: Swing, beat: number) => beat / STROKES[act].seconds + 1 - STROKES[act].hit

/** The pose after `beat` seconds. */
export function strokeAt(act: Swing, beat: number) {
  const { seconds, moments } = STROKES[act], round = (beat / seconds) % 1, i = Math.max(moments.findIndex(({ at }) => at > round), 1), a = moments[i - 1]!, b = moments[i]!
  const t = clamp((round - a.at) / (b.at - a.at), 0, 1), share = b.fall ? t * t : t * t * (3 - 2 * t), mix = (key: 'y' | 'z' | 'up' | 'slide' | 'bend' | 'twist') => lerp(a[key], b[key], share)
  return { y: mix('y'), z: mix('z'), up: mix('up'), slide: mix('slide'), bend: mix('bend'), twist: mix('twist') }
}
