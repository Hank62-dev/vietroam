import { currentDesk } from './desk'

/** Overtones of a bossed gong: pitch, loudness, and seconds until it is gone. */
const TONES = [[1, 0.3, 5.5], [1.52, 0.16, 3.8], [2.03, 0.13, 3], [2.74, 0.07, 1.9], [3.61, 0.04, 1.2]] as const

/** A deep stroke, or a brighter one with a higher `pitch` in hertz. */
export function strikeGong(pitch = 98, after = 0) {
  const desk = currentDesk()
  if (!desk) return
  const { context, sound, room } = desk, at = context.currentTime + after
  for (const [ratio, gain, long] of TONES) {
    const wave = context.createOscillator(), level = context.createGain()
    // The pitch sinks a little right after the stroke, as bronze does.
    wave.frequency.setValueAtTime(pitch * ratio * 1.025, at)
    wave.frequency.exponentialRampToValueAtTime(pitch * ratio, at + 0.22)
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(gain, at + 0.012 + ratio * 0.004)
    level.gain.exponentialRampToValueAtTime(0.0001, at + long)
    wave.connect(level)
    level.connect(sound)
    level.connect(room)
    wave.start(at)
    wave.stop(at + long)
  }
}
