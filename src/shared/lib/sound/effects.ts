import { currentDesk, type Desk } from './desk'
import { pluck } from './string'

export interface Burst { after?: number; long: number; kind: BiquadFilterType; from: number; to?: number; q?: number; gain: number; soft?: number }

/** A short rush of filtered noise. */
export function burst({ context, sound, noise }: Desk, { after = 0, long, kind, from, to = from, q = 0.8, gain, soft = 0.004 }: Burst) {
  const at = context.currentTime + after, source = context.createBufferSource(), filter = context.createBiquadFilter(), level = context.createGain()
  source.buffer = noise
  filter.type = kind
  filter.Q.value = q
  filter.frequency.setValueAtTime(from, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + long)
  level.gain.setValueAtTime(0, at)
  level.gain.linearRampToValueAtTime(gain, at + soft)
  level.gain.exponentialRampToValueAtTime(0.0001, at + long)
  source.connect(filter).connect(level).connect(sound)
  source.start(at, Math.random() * 3, long + 0.05)
}

export function thump({ context, sound }: Desk, after: number, from: number, to: number, long: number, gain: number) {
  const at = context.currentTime + after, wave = context.createOscillator(), level = context.createGain()
  wave.frequency.setValueAtTime(from, at)
  wave.frequency.exponentialRampToValueAtTime(to, at + long)
  level.gain.setValueAtTime(gain, at)
  level.gain.exponentialRampToValueAtTime(0.0001, at + long)
  wave.connect(level).connect(sound)
  wave.start(at)
  wave.stop(at + long)
}

const EFFECTS = {
  'step-sand': (desk: Desk) => burst(desk, { long: 0.13, kind: 'lowpass', from: 1100, to: 380, gain: 0.16, soft: 0.02 }),
  'step-grass': (desk: Desk) => { burst(desk, { long: 0.1, kind: 'bandpass', from: 3200, to: 1800, gain: 0.07, soft: 0.015 }); burst(desk, { long: 0.08, kind: 'lowpass', from: 500, gain: 0.08 }) },
  'step-hard': (desk: Desk) => { burst(desk, { long: 0.05, kind: 'bandpass', from: 1500, to: 900, gain: 0.13 }); thump(desk, 0, 130, 70, 0.06, 0.09) },
  'step-water': (desk: Desk) => burst(desk, { long: 0.32, kind: 'bandpass', from: 700, to: 2400, q: 1.4, gain: 0.2, soft: 0.05 }),
  shutter: (desk: Desk) => { burst(desk, { long: 0.03, kind: 'highpass', from: 2600, gain: 0.16 }); burst(desk, { after: 0.08, long: 0.045, kind: 'bandpass', from: 1900, gain: 0.2 }); thump(desk, 0.08, 190, 90, 0.05, 0.12) },
  focus: ({ context, sound }: Desk) => { for (const after of [0, 0.11]) { const at = context.currentTime + after, tone = context.createOscillator(), level = context.createGain(); tone.frequency.value = 2650; level.gain.setValueAtTime(0.035, at); level.gain.setValueAtTime(0.0001, at + 0.055); tone.connect(level).connect(sound); tone.start(at); tone.stop(at + 0.07) } },
  crackle: (desk: Desk) => burst(desk, { long: 0.02 + Math.random() * 0.05, kind: 'bandpass', from: 1400 + Math.random() * 3200, q: 1.6, gain: 0.03 + Math.random() * 0.09, soft: 0.002 }),
  bite: (desk: Desk) => { for (const after of [0, 0.16, 0.33]) burst(desk, { after, long: 0.07, kind: 'bandpass', from: 2300, to: 1100, gain: 0.08 }) },
  sip: (desk: Desk) => { for (const after of [0, 0.35, 0.7]) thump(desk, after, 240, 120, 0.1, 0.05) },
  dig: (desk: Desk) => { burst(desk, { long: 0.22, kind: 'lowpass', from: 1700, to: 420, gain: 0.28, soft: 0.01 }); thump(desk, 0, 110, 55, 0.1, 0.16) },
  chop: (desk: Desk) => { burst(desk, { long: 0.06, kind: 'bandpass', from: 1500, to: 700, gain: 0.3 }); thump(desk, 0, 210, 90, 0.09, 0.3) },
  flick: (desk: Desk) => { burst(desk, { long: 0.03, kind: 'highpass', from: 4200, gain: 0.1 }); burst(desk, { after: 0.06, long: 0.4, kind: 'lowpass', from: 900, to: 300, gain: 0.1, soft: 0.05 }) },
  dust: (desk: Desk) => burst(desk, { long: 0.34, kind: 'bandpass', from: 1500, to: 2700, q: 0.4, gain: 0.055, soft: 0.1 }),
  dial: (desk: Desk) => burst(desk, { long: 0.014, kind: 'highpass', from: 3400, gain: 0.05 }),
  page: (desk: Desk) => { burst(desk, { long: 0.26, kind: 'bandpass', from: 1500, to: 4600, q: 0.6, gain: 0.11, soft: 0.09 }); burst(desk, { after: 0.2, long: 0.09, kind: 'lowpass', from: 900, gain: 0.08 }) },
  /** The seal comes down one second after the map has opened. */
  stamp: (desk: Desk) => { thump(desk, 0.98, 120, 46, 0.28, 0.38); burst(desk, { after: 0.98, long: 0.09, kind: 'lowpass', from: 700, gain: 0.2 }); for (const [i, note] of [62, 67, 71, 74].entries()) pluck(desk, desk.sound, note, 1.3 + i * 0.13, 0.2) },
  splash: (desk: Desk) => { burst(desk, { long: 0.28, kind: 'bandpass', from: 900, to: 2600, q: 0.9, gain: 0.16, soft: 0.01 }); thump(desk, 0.02, 260, 90, 0.12, 0.1) },
  swing: (desk: Desk) => burst(desk, { after: 0.5, long: 0.26, kind: 'bandpass', from: 700, to: 3600, q: 1.8, gain: 0.09, soft: 0.1 }),
  nibble: (desk: Desk) => thump(desk, 0, 520, 340, 0.07, 0.05),
  reel: (desk: Desk) => burst(desk, { long: 0.018, kind: 'bandpass', from: 2900, q: 3, gain: 0.07, soft: 0.001 }),
  snap: (desk: Desk) => { burst(desk, { long: 0.05, kind: 'highpass', from: 2200, gain: 0.2 }); thump(desk, 0, 700, 180, 0.09, 0.1) },
  press: (desk: Desk) => { burst(desk, { long: 0.2, kind: 'lowpass', from: 800, to: 260, gain: 0.2, soft: 0.03 }); thump(desk, 0.03, 150, 70, 0.1, 0.08) },
  rustle: (desk: Desk) => { for (const after of [0, 0.09]) burst(desk, { after, long: 0.12, kind: 'bandpass', from: 2600 + Math.random() * 900, to: 4200, q: 0.7, gain: 0.06, soft: 0.03 }) },
  pour: (desk: Desk) => { for (let i = 0; i < 9; i++) burst(desk, { after: i * 0.21, long: 0.24, kind: 'bandpass', from: 2100 + Math.random() * 1300, q: 0.6, gain: 0.05, soft: 0.06 }) },
  knock: (desk: Desk) => { burst(desk, { long: 0.03, kind: 'bandpass', from: 2300, to: 1500, q: 1.4, gain: 0.24 }); thump(desk, 0, 420, 210, 0.07, 0.16) },
  clang: (desk: Desk) => { burst(desk, { long: 0.02, kind: 'bandpass', from: 4200, to: 3000, q: 1.2, gain: 0.2 }); for (const [i, note] of [88, 95, 101].entries()) pluck(desk, desk.sound, note, 0.004 * i, 0.16 - i * 0.045) },
  sizzle: (desk: Desk) => burst(desk, { long: 0.5, kind: 'highpass', from: 3800, gain: 0.05, soft: 0.06 }),
  bleat: ({ context, sound }: Desk) => { const at = context.currentTime, tone = context.createOscillator(), shake = context.createOscillator(), depth = context.createGain(), filter = context.createBiquadFilter(), level = context.createGain(); tone.type = 'sawtooth'; tone.frequency.setValueAtTime(410, at); tone.frequency.linearRampToValueAtTime(350, at + 0.7); shake.frequency.value = 13; depth.gain.value = 26; filter.type = 'bandpass'; filter.frequency.value = 1100; filter.Q.value = 1.6; level.gain.setValueAtTime(0, at); level.gain.linearRampToValueAtTime(0.12, at + 0.06); level.gain.exponentialRampToValueAtTime(0.0001, at + 0.75); shake.connect(depth).connect(tone.frequency); tone.connect(filter).connect(level).connect(sound); for (const wave of [tone, shake]) { wave.start(at); wave.stop(at + 0.8) } },
  match: (desk: Desk) => { for (const [i, note] of [67, 71, 74].entries()) pluck(desk, desk.sound, note, 0.15 + i * 0.11, 0.18) },
} as const

export type Effect = keyof typeof EFFECTS

/** Does nothing until the page may make sound. */
export function playEffect(effect: Effect) {
  const desk = currentDesk()
  if (desk) EFFECTS[effect](desk)
}
