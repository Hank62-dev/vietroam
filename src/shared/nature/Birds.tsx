import { useMemo } from 'react'
import { InstancedBufferAttribute, InstancedBufferGeometry } from 'three'
import type { Vec3 } from '@/shared/lib/world'
import { bird, type BirdKind } from './models/birds'
import { birdMaterial } from './shaders/birds'

/** Birds that go round in one part of the sky. */
export interface Flock { kind: BirdKind; /** The middle of their rounds. */ at: Vec3; radius: number; count: number }

/** Metres from the middle to the tip of a wing, metres per second, and how much of the time the wings beat. Drawn larger than life, or nobody would see them. */
const HABITS: Record<BirdKind, { half: number; speed: number; busy: number; /** How far from the others, up and down. */ loose: number }> = {
  egret: { half: 0.95, speed: 8, busy: 1, loose: 3 }, raptor: { half: 1.15, speed: 9, busy: 0, loose: 12 }, swift: { half: 0.36, speed: 13, busy: 0.55, loose: 9 },
}
const AFTER_SKY = 2
const chance = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s) }

function flockOf({ kind, at, radius, count }: Flock) {
  const { half, speed, busy, loose } = HABITS[kind], shape = bird(kind), made = new InstancedBufferGeometry(), orbit: number[] = [], way: number[] = []
  for (const name of ['position', 'color', 'beat']) made.setAttribute(name, shape.getAttribute(name))
  for (let i = 0; i < count; i++) {
    // Egrets follow each other in a line. The others keep their own rounds, some of them the other way about.
    const line = kind === 'egret', r = radius * (line ? 1 : 0.45 + 0.65 * chance(i)), back = !line && chance(i + 50) < 0.35 ? -1 : 1
    orbit.push(at[0] + (line ? 0 : (chance(i + 9) - 0.5) * radius * 0.5), at[1] + (chance(i + 20) - 0.5) * (line ? 1.4 : loose), at[2] + (line ? 0 : (chance(i + 31) - 0.5) * radius * 0.5), r)
    way.push(line ? -i * (3.6 / radius) : chance(i + 70) * 6.28, (back * speed) / (r * 6.28), half * (0.86 + 0.28 * chance(i + 90)), busy)
  }
  made.setAttribute('orbit', new InstancedBufferAttribute(new Float32Array(orbit), 4))
  made.setAttribute('way', new InstancedBufferAttribute(new Float32Array(way), 4))
  made.instanceCount = count
  return made
}

export function Birds({ flocks, share = 1 }: { flocks: readonly Flock[]; share?: number }) {
  const shapes = useMemo(() => flocks.map((flock) => flockOf({ ...flock, count: Math.ceil(flock.count * share) })), [flocks, share])
  return shapes.map((geometry, i) => <mesh key={i} geometry={geometry} material={birdMaterial} renderOrder={AFTER_SKY} frustumCulled={false} />)
}
