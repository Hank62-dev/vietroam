import { useMemo } from 'react'
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry } from 'three'
import { merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { kite } from './models/birds'
import { kiteMaterial } from './shaders/birds'

/** Where somebody stands who flies a kite, and where to the wind blows, as a yaw. */
export interface KiteSpot { at: Vec3; wind: number }

const PAINTS = [['#c8362b', '#f0c23c', '#f4ead2'], ['#1f7f8c', '#f4ead2', '#d9542f'], ['#e39a2d', '#a92f3c', '#f4ead2'], ['#5b7f3a', '#f0d060', '#c8362b']] as const
/** The fist of a raised hand. */
const HAND = 1.95, CORDS = 14

function drawn({ at: [x, y, z], wind }: KiteSpot) {
  const i = Math.abs(Math.round(x * 3 + z * 5))
  const paper = kite(PAINTS[i % PAINTS.length]!), count = paper.getAttribute('position').count, cord = CORDS * 6
  const string = new BufferGeometry(), place: number[] = [], along: number[] = []
  for (let k = 0; k < CORDS; k++) for (const [step, side] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]] as const) { place.push(side, 0, 0); along.push((k + step) / CORDS) }
  string.setAttribute('position', new BufferAttribute(new Float32Array(place), 3))
  string.setAttribute('color', new BufferAttribute(new Float32Array(cord * 3).fill(0.55), 3))
  string.setAttribute('beat', new BufferAttribute(new Float32Array(cord), 1))
  string.setAttribute('cord', new BufferAttribute(new Float32Array(along), 1))
  paper.setAttribute('cord', new BufferAttribute(new Float32Array(count).fill(-1), 1))
  const both = merge([paper, string]), made = new InstancedBufferGeometry(), long = 36 + ((i * 7) % 11)
  for (const name of ['position', 'color', 'beat', 'cord']) made.setAttribute(name, both.getAttribute(name))
  made.setAttribute('hand', new InstancedBufferAttribute(new Float32Array([x - Math.sin(wind) * 0.25, y + HAND, z - Math.cos(wind) * 0.25]), 3))
  made.setAttribute('fly', new InstancedBufferAttribute(new Float32Array([-Math.sin(wind) * long, long * 0.4, -Math.cos(wind) * long, 1.9]), 4))
  made.instanceCount = 1
  return made
}

export function Kites({ spots }: { spots: readonly KiteSpot[] }) {
  const shapes = useMemo(() => spots.map(drawn), [spots])
  return shapes.map((geometry, i) => <mesh key={i} geometry={geometry} material={kiteMaterial} frustumCulled={false} />)
}
