import { burst, pluck, type Desk } from '@/shared/lib/sound'

/** Chord of each bar of eight eighth notes, from the bass up. */
const E = [40, 47, 52, 55, 59], C = [36, 48, 52, 55, 60], G = [43, 50, 55, 59, 62], D = [38, 50, 57, 62, 66], A = [45, 52, 57, 60, 64]
const CHORDS = [
  E, C, G, D, E, C,           // the loft
  A, D,                       // the dusty cover; goes round until it is clean
  G, D, E, C,                 // the book opens, and he writes
  G, D,                       // the pages get their colours
  E, C, D,                    // steps across the map
  G, D, E, C, G, D, C, G,     // over the sea
]
/** First bars of what follows the film, and what goes round there. */
const SEA = 17, BARS = CHORDS.length
/** Which strings of the chord a guitar plays, one for each eighth. */
const FINGERS = [0, 2, 3, 4, 3, 2, 4, 3]

type Note = readonly [bar: number, at: number, note: number, long: number]
/** The tune is only hinted at in the loft, and sung out over the sea. */
const FLUTE: readonly Note[] = [
  [3, 0, 74, 3], [3, 3, 76, 1], [3, 4, 74, 4], [4, 0, 71, 6], [5, 0, 72, 3], [5, 3, 74, 1], [5, 4, 67, 4],
  [10, 0, 71, 3], [10, 3, 74, 1], [10, 4, 76, 4], [11, 0, 79, 2], [11, 2, 76, 2], [11, 4, 72, 4],
  [14, 0, 71, 3], [14, 3, 74, 1], [14, 4, 76, 4], [15, 0, 79, 3], [15, 3, 76, 1], [15, 4, 79, 4], [16, 0, 81, 8],
  [17, 0, 74, 3], [17, 3, 76, 1], [17, 4, 79, 4], [18, 0, 76, 2], [18, 2, 74, 2], [18, 4, 69, 4], [19, 0, 71, 3], [19, 3, 74, 1], [19, 4, 76, 4], [20, 0, 79, 2], [20, 2, 76, 2], [20, 4, 72, 4],
  [21, 0, 74, 3], [21, 3, 76, 1], [21, 4, 79, 2], [21, 6, 83, 2], [22, 0, 81, 4], [22, 4, 78, 2], [22, 6, 81, 2], [23, 0, 79, 3], [23, 3, 76, 1], [23, 4, 72, 2], [23, 6, 74, 2], [24, 0, 79, 7],
]
/** Đàn tranh: single notes that are bent, and runs over all strings. */
const ZITHER: readonly Note[] = [
  [6, 0, 76, 0], [6, 5, 74, 0], [7, 0, 69, 0], [12, 0, 74, 0], [12, 3, 76, 0], [12, 4, 79, 0], [12, 6, 83, 0], [13, 0, 81, 0], [13, 2, 78, 0], [13, 4, 74, 0], [13, 6, 69, 0], [14, 2, 83, 0], [14, 6, 79, 0], [15, 2, 84, 0], [15, 6, 79, 0],
  [18, 6, 74, 0], [19, 6, 79, 0], [20, 6, 84, 0], [22, 2, 78, 0], [23, 5, 79, 0],
]
const RUNS: Record<number, 1 | -1> = { 64: 1, 96: 1, 112: -1, 132: 1, 136: 1, 168: 1 }
const PENTATONIC = [55, 57, 59, 62, 64, 67, 69, 71, 74, 76, 79, 81, 83, 86, 88]

const hertz = (note: number) => 440 * 2 ** ((note - 69) / 12)

/** Sáo: a round tone with breath in it, that begins to swing after a moment. */
function flute({ context, room, noise }: Desk, to: AudioNode, note: number, at: number, long: number, gain: number) {
  const level = context.createGain(), swing = context.createOscillator(), depth = context.createGain(), frequency = hertz(note), end = at + long
  level.gain.setValueAtTime(0, at)
  level.gain.linearRampToValueAtTime(gain, at + 0.08)
  level.gain.setTargetAtTime(gain * 0.72, at + 0.1, 0.35)
  level.gain.setTargetAtTime(0, end - 0.06, 0.07)
  swing.frequency.value = 5.1
  depth.gain.setValueAtTime(0, at)
  depth.gain.linearRampToValueAtTime(frequency * 0.0075, at + Math.min(long, 0.7))
  swing.connect(depth)
  swing.start(at)
  swing.stop(end + 0.4)
  for (const [times, share] of [[1, 1], [2, 0.22], [3, 0.07]] as const) {
    const wave = context.createOscillator(), part = context.createGain()
    wave.frequency.setValueAtTime(frequency * times * 0.972, at)
    wave.frequency.exponentialRampToValueAtTime(frequency * times, at + 0.07)
    depth.connect(wave.detune)
    part.gain.value = share
    wave.connect(part).connect(level)
    wave.start(at)
    wave.stop(end + 0.4)
  }
  const breath = context.createBufferSource(), mouth = context.createBiquadFilter(), air = context.createGain()
  breath.buffer = noise
  mouth.type = 'bandpass'
  mouth.frequency.value = frequency * 2
  mouth.Q.value = 2.5
  air.gain.value = 0.16
  breath.connect(mouth).connect(air).connect(level)
  breath.start(at, Math.random() * 2, long + 0.4)
  level.connect(to)
  level.connect(room)
}

/** A group of strings that holds a chord, each voice played by three. */
function strings({ context, room }: Desk, to: AudioNode, chord: readonly number[], at: number, long: number, gain: number, bright: number) {
  const level = context.createGain(), filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(bright * 0.6, at)
  filter.frequency.linearRampToValueAtTime(bright, at + long)
  level.gain.setValueAtTime(0, at)
  level.gain.linearRampToValueAtTime(gain, at + 0.9)
  level.gain.setValueAtTime(gain, at + long - 0.1)
  level.gain.linearRampToValueAtTime(0, at + long + 1.1)
  filter.connect(level)
  level.connect(to)
  level.connect(room)
  for (const [i, note] of chord.entries()) for (const off of [-7, 0, 6]) {
    const wave = context.createOscillator(), place = context.createStereoPanner()
    wave.type = 'sawtooth'
    wave.frequency.value = hertz(note)
    wave.detune.value = off + i
    place.pan.value = (off / 9) * (i % 2 ? 1 : -1)
    wave.connect(place).connect(filter)
    wave.start(at)
    wave.stop(at + long + 1.2)
  }
}

function drum({ context, room }: Desk, to: AudioNode, at: number, gain: number, high = false) {
  const wave = context.createOscillator(), level = context.createGain()
  wave.frequency.setValueAtTime(high ? 170 : 104, at)
  wave.frequency.exponentialRampToValueAtTime(high ? 118 : 55, at + 0.11)
  level.gain.setValueAtTime(gain, at)
  level.gain.exponentialRampToValueAtTime(0.0001, at + (high ? 0.22 : 0.5))
  wave.connect(level)
  level.connect(to)
  level.connect(room)
  wave.start(at)
  wave.stop(at + 0.55)
}

/** Everything that begins on one eighth note of the score, `after` seconds from now. Returns the next one: at the end the part over the sea goes round. */
export function playBeat(desk: Desk, out: AudioNode, step: number, after: number, beat: number): number {
  const bar = Math.floor(step / 8), on = step % 8, chord = CHORDS[bar]!, at = desk.context.currentTime + after, loose = () => after + Math.random() * 0.012
  const sea = bar >= SEA, told = bar >= 8, bright = bar >= 12
  // Guitar: every other string in the loft, all of them once the book is open.
  if (told || on % 2 === 0 || bar === 5) pluck(desk, out, chord[FINGERS[on]!]! + (told ? 12 : 12) * (on ? 1 : 0), loose(), (on ? 0.2 : 0.42) * (told ? 1.15 : 0.95) + Math.random() * 0.04)
  if (told && on === 4) pluck(desk, out, chord[0]!, loose(), 0.32)
  if (on === 0 && bar >= 1) strings(desk, out, (sea ? [...chord.slice(1), chord[2]! + 12, chord[3]! + 12] : chord.slice(1)), at, beat * 8, sea ? 0.034 : 0.008 + bar * 0.0014, sea ? 2600 : 520 + bar * 80)
  if (on === 0 && told) strings(desk, out, [chord[0]!], at, beat * 8, sea ? 0.07 : 0.035, 300)
  for (const [b, start, note, long] of FLUTE) if (b === bar && start === on) flute(desk, out, note, at, long * beat, sea ? 0.125 : bar < 6 ? 0.045 : 0.075)
  for (const [b, start, note] of ZITHER) if (b === bar && start === on) pluck(desk, out, note, loose(), bright ? 0.34 : 0.24, 2)
  const run = RUNS[step]
  if (run) for (const [i, note] of (run > 0 ? PENTATONIC : [...PENTATONIC].reverse()).entries()) pluck(desk, out, note, after + i * 0.052, 0.1 + (run > 0 ? i : 14 - i) * 0.009)
  if (bar >= 12 && bar < 16 && (on === 0 || on === 3)) drum(desk, out, at, on ? 0.16 : 0.26)
  if (bar === 16) { drum(desk, out, at, 0.12 + on * 0.035); if (on >= 4) drum(desk, out, at + beat / 2, 0.1 + on * 0.03, true) }
  if (sea) {
    if (on === 0 || on === 3 || on === 6) drum(desk, out, at, on ? 0.24 : 0.42)
    if (on === 4) drum(desk, out, at, 0.17, true)
    burst({ ...desk, sound: out as GainNode }, { after, long: 0.06, kind: 'highpass', from: 6200, gain: on % 2 ? 0.035 : 0.018, soft: 0.012 })
  }
  // A cymbal swells into the light, and rings out over the sea.
  if (step === 128) burst({ ...desk, sound: out as GainNode }, { after, long: beat * 8 + 0.1, kind: 'highpass', from: 3400, to: 5200, q: 0.4, gain: 0.16, soft: beat * 7.8 })
  if (step === SEA * 8) { burst({ ...desk, sound: out as GainNode }, { after, long: 3.4, kind: 'highpass', from: 5200, to: 3600, q: 0.4, gain: 0.17 }); drum(desk, out, at, 0.5) }
  return step + 1 === BARS * 8 ? (SEA + 0) * 8 + 8 : step + 1
}

/** The first eighth note over the sea. */
export const SEA_AT = SEA * 8
