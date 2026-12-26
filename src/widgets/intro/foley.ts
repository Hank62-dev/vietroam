import { burst, playEffect, thump, whenAudible, type Desk } from '@/shared/lib/sound'

const near = (value: number, by = 0.15) => value * (1 + (Math.random() * 2 - 1) * by)

/** The sounds of the opening, made by hand like those of a film. */
const CUES = {
  /** An old hinge: many small jerks that get faster. */
  door: (desk: Desk) => { for (let at = 0, i = 0; i < 16; i++) { burst(desk, { after: at, long: 0.05, kind: 'bandpass', from: near(420 + i * 26), q: 9, gain: 0.1 + 0.05 * Math.sin((i / 16) * Math.PI) }); at += near(0.075 - i * 0.002, 0.3) } thump(desk, 1.1, 90, 50, 0.16, 0.12) },
  /** Shoes on boards that give a little. */
  step: (desk: Desk) => { thump(desk, 0, near(96), 52, 0.13, 0.34); burst(desk, { long: 0.06, kind: 'lowpass', from: near(900), to: 260, gain: 0.2 }); burst(desk, { after: near(0.09), long: 0.09, kind: 'bandpass', from: near(640, 0.3), q: 8, gain: 0.06, soft: 0.03 }) },
  paper: (desk: Desk) => { for (const after of [0, 0.13, 0.31]) burst(desk, { after, long: near(0.16, 0.4), kind: 'bandpass', from: near(3200), to: near(5200), q: 0.7, gain: 0.05, soft: 0.05 }) },
  leather: (desk: Desk) => { for (let i = 0; i < 9; i++) burst(desk, { after: i * near(0.12, 0.3), long: 0.07, kind: 'bandpass', from: near(300 + i * 30), q: 7, gain: 0.09, soft: 0.02 }) },
  cover: (desk: Desk) => { thump(desk, 0, 105, 44, 0.24, 0.42); burst(desk, { long: 0.12, kind: 'lowpass', from: 760, to: 240, gain: 0.26 }); burst(desk, { after: 0.03, long: 0.4, kind: 'bandpass', from: 2400, to: 900, q: 0.4, gain: 0.05, soft: 0.05 }) },
  page: () => playEffect('page'),
  /** A few strokes on rough paper. */
  pencil: (desk: Desk) => { for (let at = 0; at < 0.27; at += near(0.085, 0.4)) burst(desk, { after: at, long: near(0.07, 0.4), kind: 'bandpass', from: near(2900, 0.25), to: near(4200, 0.25), q: 1.7, gain: near(0.055, 0.4), soft: 0.02 }) },
  /** A wet brush across the whole page. */
  brush: (desk: Desk) => burst(desk, { long: 0.95, kind: 'bandpass', from: 700, to: 2600, q: 0.7, gain: 0.13, soft: 0.32 }),
  /** Steps on paper, that already sound of sand. */
  print: (desk: Desk) => { burst(desk, { long: 0.12, kind: 'lowpass', from: near(1300), to: 420, gain: 0.17, soft: 0.02 }); thump(desk, 0, near(120), 70, 0.06, 0.1) },
  circle: (desk: Desk) => { burst(desk, { long: 1.15, kind: 'bandpass', from: 2300, to: 3900, q: 1.6, gain: 0.12, soft: 0.2 }); burst(desk, { after: 0.4, long: 0.7, kind: 'bandpass', from: 3600, to: 2500, q: 1.6, gain: 0.08, soft: 0.2 }) },
  /** The sea comes through the page. */
  rise: (desk: Desk) => { burst(desk, { long: 3.6, kind: 'lowpass', from: 220, to: 2600, q: 0.4, gain: 0.5, soft: 3 }); burst(desk, { after: 1.2, long: 2.6, kind: 'highpass', from: 5200, to: 2600, q: 0.4, gain: 0.07, soft: 2 }) },
  wipe: () => playEffect('dust'),
  gust: (desk: Desk) => { burst(desk, { long: 1, kind: 'bandpass', from: 500, to: 2400, q: 0.5, gain: 0.24, soft: 0.25 }); burst(desk, { after: 0.2, long: 1.3, kind: 'highpass', from: 4200, to: 6800, q: 0.4, gain: 0.05, soft: 0.4 }) },
} satisfies Record<string, (desk: Desk) => void>

export type Cue = keyof typeof CUES

let room: Desk | null = null
export const sound = (cue: Cue) => { if (room) CUES[cue](room) }

/** A quiet attic in the afternoon: air, cicadas in the trees outside, and a street far away. Returns what ends it. */
export const openRoom = () => whenAudible((desk) => {
  const { context, noise } = desk, all = context.createGain(), parts: AudioScheduledSourceNode[] = []
  all.gain.setValueAtTime(0, context.currentTime)
  all.gain.linearRampToValueAtTime(1, context.currentTime + 2.5)
  all.connect(desk.sound)
  const layer = (kind: BiquadFilterType, frequency: number, q: number, gain: number, sway?: { rate: number; depth: number }) => {
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), level = context.createGain()
    source.buffer = noise
    source.loop = true
    filter.type = kind
    filter.frequency.value = frequency
    filter.Q.value = q
    level.gain.value = gain
    source.connect(filter).connect(level).connect(all)
    source.start(0, Math.random() * 3)
    parts.push(source)
    if (!sway) return
    const wave = context.createOscillator(), depth = context.createGain()
    wave.frequency.value = sway.rate
    depth.gain.value = sway.depth
    wave.connect(depth).connect(level.gain)
    wave.start()
    parts.push(wave)
  }
  layer('lowpass', 210, 0.5, 0.2)
  layer('bandpass', 620, 0.6, 0.022, { rate: 0.13, depth: 0.014 })
  // Cicadas rattle some forty times a second, and swell and fall together.
  layer('bandpass', 5100, 14, 0.055, { rate: 43, depth: 0.05 })
  layer('bandpass', 4300, 11, 0.03, { rate: 0.21, depth: 0.028 })
  room = desk
  return () => {
    room = null
    all.gain.cancelScheduledValues(context.currentTime)
    all.gain.setTargetAtTime(0, context.currentTime, 0.5)
    setTimeout(() => { for (const part of parts) part.stop(); all.disconnect() }, 4000)
  }
})
