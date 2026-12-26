// All sound is made here from noise, waves and plucked strings. There are no sound files.

export interface Desk {
  context: AudioContext
  /** Where things that sound go in. The player sets how loud each of the two is. */
  sound: GainNode
  music: GainNode
  /** Sends into a large, soft room. */
  room: ConvolverNode
  /** Four seconds of white noise. */
  noise: AudioBuffer
}

const volumes = { sound: 0.8, music: 0.5 }
/** Ears hear steps in loudness, not in amplitude. */
const loudness = (volume: number) => volume * volume
let desk: Desk | null = null
const waiting = new Set<(desk: Desk) => void>()

function noiseBuffer(context: AudioContext, seconds: number, shape: (share: number) => number) {
  const buffer = context.createBuffer(1, Math.round(seconds * context.sampleRate), context.sampleRate), data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / data.length)
  return buffer
}

function build(): Desk {
  const context = new AudioContext(), limiter = context.createDynamicsCompressor(), master = context.createGain(), sound = context.createGain(), music = context.createGain(), room = context.createConvolver(), wet = context.createGain()
  // Loud enough for a laptop, while the limiter keeps the loudest moments from cracking.
  limiter.threshold.value = -6
  limiter.ratio.value = 12
  master.gain.value = 2.6
  master.connect(limiter).connect(context.destination)
  sound.gain.value = loudness(volumes.sound)
  music.gain.value = loudness(volumes.music)
  room.buffer = noiseBuffer(context, 2.4, (share) => (1 - share) ** 3)
  wet.gain.value = 0.35
  sound.connect(master)
  music.connect(master)
  room.connect(wet).connect(music)
  return { context, sound, music, room, noise: noiseBuffer(context, 4, () => 1) }
}

export function setVolumes(sound: number, music: number) {
  Object.assign(volumes, { sound, music })
  if (!desk) return
  desk.sound.gain.setTargetAtTime(loudness(sound), desk.context.currentTime, 0.05)
  desk.music.gain.setTargetAtTime(loudness(music), desk.context.currentTime, 0.05)
}

/** Browsers only let a page make sound after the player has touched something. */
function wake() {
  if (desk) return void (desk.context.state === 'suspended' && !document.hidden && desk.context.resume())
  try {
    desk = build()
  } catch {
    for (const event of GESTURES) removeEventListener(event, wake)  // no sound on this device; the game goes on without
    return
  }
  for (const start of waiting) start(desk)
  waiting.clear()
}
const GESTURES = ['click', 'keydown', 'pointerup'] as const
// Tests of the places run without a page.
if (typeof document !== 'undefined') {
  for (const event of GESTURES) addEventListener(event, wake)
  document.addEventListener('visibilitychange', () => { if (desk) void (document.hidden ? desk.context.suspend() : desk.context.resume()) })
}

/** Runs `start` as soon as sound is possible. Returns a function that stops what it started. */
export function whenAudible(start: (desk: Desk) => () => void): () => void {
  let stop: (() => void) | undefined
  const begin = (ready: Desk) => { stop = start(ready) }
  if (desk) begin(desk)
  else waiting.add(begin)
  return () => { waiting.delete(begin); stop?.() }
}

export const currentDesk = () => (desk && desk.context.state === 'running' ? desk : null)
