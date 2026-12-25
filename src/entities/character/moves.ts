import { Quaternion } from 'three'
import table from './assets/moves.json'
import movesUrl from './assets/moves.bin?url'

/** One movement, unpacked: for each sample the rotation of every bone relative to its parent, and the place of the pelvis. */
export interface Clip {
  name: string
  frames: number
  duration: number
  /** Metres per second at which the feet do not slide. 0 for movements on the spot. */
  speed: number
  /** Share of the loop at which the left leg is furthest in front, so that walking can turn into running. */
  lead: number
  turns: Float32Array
  pelvis: Float32Array
}

interface Packed { rate: number; frames: number; speed: number; pelvis: number; still: Record<string, number[]>; moving: Record<string, number> }

const packed = table as unknown as Record<string, Packed>
export const PELVIS = 'Bip01_Pelvis'
/** Bone names as three.js spells them, the pelvis first. */
export const BONES = [...new Set(Object.values(packed).flatMap(({ still, moving }) => [...Object.keys(still), ...Object.keys(moving)]))].map((name) => name.replaceAll(' ', '_')).sort((a, b) => Number(b === PELVIS) - Number(a === PELVIS))
/** Height of the hips of the actor who was recorded. */
export const RECORDED_HIP = { m: 0.8952, f: 0.9233 }

const upright = new Quaternion().setFromAxisAngle({ x: 1, y: 0, z: 0 }, -Math.PI / 2), whole = new Quaternion()

function unpack(name: string, { rate, frames, speed, pelvis, still, moving }: Packed, numbers: Int16Array): Clip {
  const turns = new Float32Array(frames * BONES.length * 4), places = new Float32Array(frames * 3)
  for (const [bone, value] of [...Object.entries(still), ...Object.entries(moving)] as [string, number[] | number][]) {
    const b = BONES.indexOf(bone.replaceAll(' ', '_'))
    for (let f = 0; f < frames; f++) for (let i = 0; i < 4; i++) turns[(f * BONES.length + b) * 4 + i] = typeof value === 'number' ? numbers[value + f * 4 + i]! / 32767 : value[i]!
  }
  for (let f = 0; f < frames; f++) {
    // The studio had z up, the game has y up.
    whole.fromArray(turns, f * BONES.length * 4).premultiply(upright).toArray(turns, f * BONES.length * 4)
    const [x, y, z] = [0, 1, 2].map((i) => numbers[pelvis + f * 3 + i]! / 10000) as [number, number, number]
    places.set([x, z, -y], f * 3)
  }
  return { name, frames, duration: (frames - 1) / rate, speed, lead: speed > 0 ? leadOf(turns, frames) : 0, turns, pelvis: places }
}

/** The thigh swings around one axis: the number that changes most tells where the leg is. */
function leadOf(turns: Float32Array, frames: number) {
  const b = BONES.indexOf('Bip01_L_Thigh'), at = (f: number, i: number) => turns[(f * BONES.length + b) * 4 + i]! * Math.sign(turns[(f * BONES.length + b) * 4 + 3]! || 1)
  let best = 0, most = 0
  for (let i = 0; i < 3; i++) {
    const values = Array.from({ length: frames }, (_, f) => at(f, i)), range = Math.max(...values) - Math.min(...values)
    if (range > most) { most = range; best = values.indexOf(Math.max(...values)) / (frames - 1) }
  }
  return best
}

let loading: Promise<Map<string, Clip>> | undefined
export const loadMoves = () => (loading ??= fetch(movesUrl).then(async (response) => {
  if (!response.ok) throw new Error(`Movements: ${response.status}`)
  const numbers = new Int16Array(await response.arrayBuffer())
  return new Map(Object.entries(packed).map(([name, clip]) => [name, unpack(name, clip, numbers)]))
}))
