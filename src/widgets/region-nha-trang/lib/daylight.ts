import { Color, Vector3 } from 'three'
import { clamp, lerp } from '@/shared/lib/math'

export interface Daylight {
  /** Colour and strength of the sun, or of the moon at night. */
  sun: Color; power: number
  /** Soft light from above and from the ground. */
  sky: Color; ground: Color; fill: number
  zenith: Color; horizon: Color; haze: Color
  cloud: Color; shade: Color
  /** Brightness of things lit by the whole sky, such as water: 0 to 1. */
  day: number
  /** 1 when stars and lamps are out. */
  night: number
}

type Colours = 'sun' | 'sky' | 'ground' | 'zenith' | 'horizon' | 'haze' | 'cloud' | 'shade'
type Numbers = 'power' | 'fill' | 'day' | 'night'
type Look = Record<Colours, string> & Record<Numbers, number>

const NIGHT: Look = { sun: '#c2cfe8', power: 0.8, sky: '#7887a6', ground: '#4b4f5e', fill: 1.3, zenith: '#040a1c', horizon: '#1a2b4d', haze: '#16233f', cloud: '#33415f', shade: '#121b31', day: 0.13, night: 1 }
const MORNING: Look = { sun: '#ffe6bd', power: 2.6, sky: '#cfe6f5', ground: '#c9b083', fill: 1.5, zenith: '#1f6fc0', horizon: '#cfe3ea', haze: '#c6dbe2', cloud: '#fff9f2', shade: '#cdd6dd', day: 1, night: 0 }

/** The light through the day. In between, everything blends without a jump, also over midnight. */
const KEYS: [hour: number, look: Look][] = [
  [4.3, NIGHT],
  [5.3, { sun: '#ffb48a', power: 0, sky: '#b9a9bd', ground: '#a58b7c', fill: 1.9, zenith: '#1b3468', horizon: '#eda27e', haze: '#96849a', cloud: '#f7a98c', shade: '#5b5c83', day: 0.34, night: 0.45 }],
  [6.2, { sun: '#ffad6b', power: 1.5, sky: '#c4cbe6', ground: '#b5967c', fill: 1.6, zenith: '#3b74b6', horizon: '#ffcf9f', haze: '#dcc3b6', cloud: '#ffdcc0', shade: '#a6a7bd', day: 0.74, night: 0 }],
  [7.6, MORNING],
  [12, { ...MORNING, sun: '#fff3de', power: 2.9, fill: 1.65, zenith: '#1a66bd', horizon: '#c3e0ee', haze: '#bed9e4' }],
  [15.3, MORNING],
  [17, { sun: '#ffb46a', power: 2.1, sky: '#d3cfdf', ground: '#c79e72', fill: 1.55, zenith: '#3d6fae', horizon: '#ffd09a', haze: '#e4c5a8', cloud: '#ffd9b3', shade: '#ad9ca8', day: 0.84, night: 0 }],
  [18, { sun: '#ff7d45', power: 0, sky: '#c2a8b8', ground: '#b09386', fill: 1.95, zenith: '#2b3f78', horizon: '#ff9c66', haze: '#bd8d88', cloud: '#ff9f80', shade: '#665679', day: 0.42, night: 0.35 }],
  [18.9, { ...NIGHT, power: 0.3, zenith: '#0f1a3e', horizon: '#5f4e78', haze: '#3e3d60', cloud: '#5c4d70', shade: '#23264a', day: 0.18, night: 0.9 }],
  [20, NIGHT],
]

const COLOURS: Colours[] = ['sun', 'sky', 'ground', 'zenith', 'horizon', 'haze', 'cloud', 'shade'], NUMBERS: Numbers[] = ['power', 'fill', 'day', 'night']
const parsed = KEYS.map(([hour, look]) => ({ hour, look, colours: Object.fromEntries(COLOURS.map((name) => [name, new Color(look[name])])) as Record<Colours, Color> }))

export const createDaylight = (): Daylight => ({ ...(Object.fromEntries(COLOURS.map((name) => [name, new Color()])) as Record<Colours, Color>), power: 0, fill: 0, day: 0, night: 0 })

export function daylightAt(hour: number, out: Daylight): Daylight {
  let next = parsed.findIndex((key) => key.hour > hour)
  if (next < 0) next = 0
  const to = parsed[next]!, from = parsed[(next + parsed.length - 1) % parsed.length]!
  const span = (to.hour - from.hour + 24) % 24, share = clamp(((hour - from.hour + 24) % 24) / span, 0, 1)
  for (const name of COLOURS) out[name].copy(from.colours[name]).lerp(to.colours[name], share)
  for (const name of NUMBERS) out[name] = lerp(from.look[name], to.look[name], share)
  return out
}

/** Towards the sun from 6 to 18, towards the moon in the other half. It rises over the sea, which lies in the east. */
export function lightDirection(hour: number, out: Vector3): Vector3 {
  const share = ((hour - 6 + 24) % 12) / 12, angle = share * Math.PI
  return out.set(-0.36, Math.sin(angle), -Math.cos(angle)).normalize()
}
