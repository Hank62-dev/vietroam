import type { Desk } from '@/shared/lib/sound'

/** How much there is to hear of each thing, 0 to 1. */
export interface Surroundings { sea: number; wind: number; birds: number; crickets: number; machine: number; rain: number }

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

  // Rain: the hiss of countless drops, and the patter of those that fall close by
  const rain = level('rain'), patter = rush('bandpass', 1050, 0.2, 0.5), shower = rush('highpass', 3000, 0.075), gutter = rush('lowpass', 300, 0.22)
  breathe(patter, 5.7, 0.05)
  for (const part of [patter, shower, gutter]) part.connect(rain)

  const machine = level('machine'), muffled = context.createBiquadFilter()
  muffled.type = 'lowpass'
  muffled.frequency.value = 170
  wave(54, 'sawtooth').connect(muffled)
  wave(81.4, 'sawtooth').connect(muffled)
  muffled.connect(machine)

  // A small four-stroke engine: its beat, one octave above, and the rush of the exhaust
  const engine = context.createGain(), pipe = context.createBiquadFilter(), beat = wave(42, 'sawtooth'), over = wave(84, 'square'), puff = rush('bandpass', 240, 0.5, 1.2), soft = context.createGain()
  engine.gain.value = 0
  soft.gain.value = 0.35
  pipe.type = 'lowpass'
  pipe.frequency.value = 260
  beat.connect(pipe)
  over.connect(soft).connect(pipe)
  puff.connect(pipe)
  pipe.connect(engine).connect(sound)

  // The music of a bar, heard from near or far: a slow beat, a bass and four chords that go round
  const party = context.createGain(), wall = context.createBiquadFilter(), CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], EIGHTH = 60 / 104 / 2
  party.gain.value = 0
  wall.type = 'lowpass'
  wall.frequency.value = 300
  wall.connect(party).connect(sound)
  let music = 0, eighth = 0, next = 0
  const note = (midi: number, at: number, long: number, gain: number, type: OscillatorType) => {
    const voice = context.createOscillator(), out = context.createGain()
    voice.type = type
    voice.frequency.value = 440 * 2 ** ((midi - 69) / 12)
    out.gain.setValueAtTime(0.0001, at)
    out.gain.exponentialRampToValueAtTime(gain, at + 0.012)
    out.gain.exponentialRampToValueAtTime(0.0001, at + long)
    voice.connect(out).connect(wall)
    voice.start(at)
    voice.stop(at + long + 0.02)
    return voice
  }
  const hat = (at: number, gain: number) => {
    const source = context.createBufferSource(), filter = context.createBiquadFilter(), out = context.createGain()
    source.buffer = noise
    filter.type = 'highpass'
    filter.frequency.value = 7000
    out.gain.setValueAtTime(gain, at)
    out.gain.exponentialRampToValueAtTime(0.0001, at + 0.06)
    source.connect(filter).connect(out).connect(wall)
    source.start(at, Math.random() * 0.5, 0.08)
  }
  const band = setInterval(() => {
    if (music < 0.02 || context.state !== 'running') { next = 0; return }
    if (next < context.currentTime) next = context.currentTime + 0.05
    for (; next < context.currentTime + 0.5; next += EIGHTH, eighth++) {
      const step = eighth % 8, chord = CHORDS[Math.floor(eighth / 16) % 4]!
      if (step % 2 === 0) note(45, next, 0.2, 0.5, 'sine').frequency.exponentialRampToValueAtTime(42, next + 0.12)
      else hat(next, 0.12)
      if ([0, 3, 6].includes(step)) note(chord[0]! - 24, next, 0.28, 0.32, 'triangle')
      if ([1, 4, 7].includes(step)) for (const midi of chord) note(midi, next, 0.42, 0.055, 'sawtooth')
      if (eighth % 32 > 15 && [0, 2, 3, 5, 6].includes(step)) note(chord[(eighth * 3) % 4]! + 12, next, 0.5, 0.05, 'sine')
    }
  }, 200)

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

  const LOUD: Partial<Record<keyof Surroundings, number>> = { sea: 0.9, wind: 0.6, crickets: 0.012, machine: 0.05, rain: 0.55 }
  return {
    set(around: Surroundings) {
      birds = around.birds
      for (const [name, most] of Object.entries(LOUD) as [keyof Surroundings, number][]) levels[name].gain.setTargetAtTime(around[name] * most, context.currentTime, 0.6)
    },
    /** Metres per second of the player's motorbike, or null when nobody rides it. */
    drive(speed: number | null) {
      const now_ = context.currentTime, v = Math.abs(speed ?? 0), gear = v < 5 ? v / 5 : v < 10 ? 0.45 + (v - 5) / 9 : 0.55 + (v - 10) / 14
      engine.gain.setTargetAtTime(speed === null ? 0 : 0.05 + 0.05 * gear, now_, 0.12)
      beat.frequency.setTargetAtTime(38 + 62 * gear, now_, 0.09)
      over.frequency.setTargetAtTime(76 + 124 * gear, now_, 0.09)
      pipe.frequency.setTargetAtTime(240 + 620 * gear, now_, 0.1)
    },
    /** How much one hears of the bar, 0 to 1. From far away only the bass is left. */
    dance(near: number) {
      music = near
      party.gain.setTargetAtTime(near < 0.02 ? 0 : 0.3 * near, context.currentTime, 0.4)
      wall.frequency.setTargetAtTime(220 + 6500 * near * near, context.currentTime, 0.4)
    },
    stop() {
      clearInterval(band)
      party.gain.setTargetAtTime(0, context.currentTime, 0.2)
      engine.gain.setTargetAtTime(0, context.currentTime, 0.2)
      clearTimeout(timer)
      for (const name of Object.keys(LOUD) as (keyof Surroundings)[]) levels[name].gain.setTargetAtTime(0, context.currentTime, 0.2)
      for (const node of running) node.stop(context.currentTime + 1.2)
    },
  }
}
