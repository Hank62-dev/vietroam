import type { Desk } from '@/shared/lib/sound'

/** How much there is to hear of each thing, 0 to 1. */
export interface Surroundings { sea: number; wind: number; birds: number; crickets: number; machine: number }

/** Sounds that never stop, only come nearer and go away. */
export function createAmbience({ context, sound, noise }: Desk) {
  const now = context.currentTime, running: AudioScheduledSourceNode[] = [], levels = {} as Record<keyof Surroundings, GainNode>
  const level = (name: keyof Surroundings) => { const node = levels[name] = context.createGain(); node.gain.value = 0; node.connect(sound); return node }
  const start = <T extends AudioScheduledSourceNode>(node: T) => { node.start(now); running.push(node); return node }
  const wave = (frequency: number, type: OscillatorType = 'sine') => { const node = context.createOscillator(); node.type = type; node.frequency.value = frequency; return start(node) }
  const rush = (kind: BiquadFilterType, frequency: number, gain: number, q = 0.6) => {
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), out = context.createGain()
    source.buffer = noise
    source.loop = true
    source.playbackRate.value = 0.7 + Math.random() * 0.3            // so that two of them never run in step
    filter.type = kind
    filter.frequency.value = frequency
    filter.Q.value = q
    out.gain.value = gain
    start(source).connect(filter).connect(out)
    return out
  }
  /** Lets a gain swell and fade by itself. */
  const breathe = (node: GainNode, seconds: number, depth: number) => { const swing = context.createGain(); swing.gain.value = depth; wave(1 / seconds).connect(swing).connect(node.gain) }

  const sea = level('sea'), deep = rush('lowpass', 420, 0.34), wash = rush('bandpass', 1300, 0.12), hiss = rush('highpass', 3600, 0.022)
  breathe(deep, 9.5, 0.2)
  breathe(wash, 7.3, 0.1)
  breathe(hiss, 7.3, 0.02)
  for (const part of [deep, wash, hiss]) part.connect(sea)

  const wind = level('wind'), gust = rush('bandpass', 380, 0.3, 0.9)
  breathe(gust, 13, 0.16)
  gust.connect(wind)

  const crickets = level('crickets')
  for (const [pitch, trill, slow] of [[4350, 19, 2.3], [4720, 23, 3.1]] as const) {
    const voice = context.createGain(), song = context.createGain()
    voice.gain.value = 0.5
    song.gain.value = 0.5
    breathe(voice, 1 / trill, 0.5)
    breathe(song, slow, 0.5)
    wave(pitch).connect(voice).connect(song).connect(crickets)
  }

  const machine = level('machine'), muffled = context.createBiquadFilter()
  muffled.type = 'lowpass'
  muffled.frequency.value = 170
  wave(54, 'sawtooth').connect(muffled)
  wave(81.4, 'sawtooth').connect(muffled)
  muffled.connect(machine)

  // Now and then a bird: a few quick whistles from somewhere to the left or right.
  let birds = 0, timer: ReturnType<typeof setTimeout>
  const chirp = () => {
    if (birds > 0.05 && context.state === 'running') {
      const pan = context.createStereoPanner(), high = 2300 + Math.random() * 1500
      pan.pan.value = Math.random() * 1.6 - 0.8
      pan.connect(sound)
      for (let i = 0, count = 2 + Math.floor(Math.random() * 3); i < count; i++) {
        const at = context.currentTime + i * 0.17, voice = context.createOscillator(), out = context.createGain()
        voice.frequency.setValueAtTime(high, at)
        voice.frequency.exponentialRampToValueAtTime(high * (i % 2 ? 0.78 : 1.3), at + 0.1)
        out.gain.setValueAtTime(0, at)
        out.gain.linearRampToValueAtTime(0.028 * birds, at + 0.02)
        out.gain.exponentialRampToValueAtTime(0.0001, at + 0.13)
        voice.connect(out).connect(pan)
        voice.start(at)
        voice.stop(at + 0.15)
      }
    }
    timer = setTimeout(chirp, 2500 + Math.random() * 7000)
  }
  timer = setTimeout(chirp, 2000)

  const LOUD: Partial<Record<keyof Surroundings, number>> = { sea: 0.9, wind: 0.6, crickets: 0.012, machine: 0.05 }
  return {
    set(around: Surroundings) {
      birds = around.birds
      for (const [name, most] of Object.entries(LOUD) as [keyof Surroundings, number][]) levels[name].gain.setTargetAtTime(around[name] * most, context.currentTime, 0.6)
    },
    stop() {
      clearTimeout(timer)
      for (const name of Object.keys(LOUD) as (keyof Surroundings)[]) levels[name].gain.setTargetAtTime(0, context.currentTime, 0.2)
      for (const node of running) node.stop(context.currentTime + 1.2)
    },
  }
}
