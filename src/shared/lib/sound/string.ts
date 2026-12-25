import type { Desk } from './desk'

/** Notes a string is made for; the ones in between are played a little faster or slower. */
const STRINGS = [48, 55, 62, 69, 76]
const SECONDS = 3
const frequency = (note: number) => 440 * 2 ** ((note - 69) / 12)

const made = new WeakMap<AudioContext, Map<number, { buffer: AudioBuffer; pitch: number }>>()

/** A plucked string after Karplus and Strong: noise that goes round in a loop and loses its edges. */
function string(context: AudioContext, note: number) {
  if (!made.has(context)) made.set(context, new Map())
  const strings = made.get(context)!, known = strings.get(note)
  if (known) return known
  const { sampleRate } = context, period = Math.round(sampleRate / frequency(note) - 0.5), buffer = context.createBuffer(1, SECONDS * sampleRate, sampleRate), data = buffer.getChannelData(0)
  let soft = 0
  for (let i = 0; i < period; i++) data[i] = soft += (Math.random() * 2 - 1 - soft) * 0.55
  for (let i = period; i < data.length; i++) data[i] = ((data[i - period]! + data[Math.max(i - period - 1, 0)]!) / 2) * 0.9985
  const result = { buffer, pitch: sampleRate / (period + 0.5) }
  strings.set(note, result)
  return result
}

/** Plays a note (69 is the A of 440 Hz) `after` some seconds. `bend` slides up to it from that many semitones below, like a finger pressing the string of a đàn tranh. */
export function pluck({ context, room }: Desk, to: AudioNode, note: number, after: number, gain: number, bend = 0) {
  const base = STRINGS.reduce((best, one) => (Math.abs(one - note) < Math.abs(best - note) ? one : best)), { buffer, pitch } = string(context, base)
  const at = context.currentTime + after, source = context.createBufferSource(), level = context.createGain(), rate = frequency(note) / pitch
  source.buffer = buffer
  source.playbackRate.setValueAtTime(rate * 2 ** (-bend / 12), at)
  if (bend) source.playbackRate.exponentialRampToValueAtTime(rate, at + 0.22)
  level.gain.setValueAtTime(gain, at)
  level.gain.setTargetAtTime(0, at + 1.6, 0.5)
  source.connect(level).connect(to)
  level.connect(room)
  source.start(at)
}
