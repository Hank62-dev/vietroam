import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { playerView } from '@/entities/player'
import type { Task } from '@/entities/task'
import { gameClock } from '@/shared/lib/game-clock'
import { merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { goatShape } from './shapes'

const LEGS: Vec3[] = [[-0.11, 0.5, -0.24], [0.11, 0.5, -0.24], [-0.11, 0.5, 0.26], [0.11, 0.5, 0.26]]
/** Metres it keeps behind the one who leads it. */
const BEHIND = 1.9

/** Grazes where it got lost, and then trots along in the very steps of whoever has found it. */
export function Goat({ task, found, home }: { task: Task; found: boolean; home: boolean }) {
  const parts = useMemo(() => { const { body, leg, head } = goatShape(); return { body: merge(body), leg: merge(leg), head: merge(head) } }, [])
  const root = useRef<Group>(null), head = useRef<Group>(null), legs = useRef<(Group | null)[]>([]), way = useRef<{ trail: Vec3[]; at: Vec3; yaw: number; stride: number; pace: number } | null>(null)
  useFrame(() => {
    if (!root.current || !head.current) return
    const start = found && !home ? (playerView.position.toArray() as Vec3) : task.at[home ? task.at.length - 1 : 0]!
    way.current ??= { trail: [], at: [...start], yaw: 0.6, stride: 0, pace: 0 }
    const state = way.current, { trail, at } = state, { position } = playerView, delta = gameClock.delta
    let pace = 0
    if (found && !home) {
      const last = trail.at(-1)
      if (!last || Math.hypot(last[0] - position.x, last[2] - position.z) > 0.3) trail.push([position.x, position.y, position.z])
      if (trail.length > 400) trail.shift()
      const next = trail[0]
      if (next && Math.hypot(position.x - at[0], position.z - at[2]) > BEHIND) {
        const dx = next[0] - at[0], dz = next[2] - at[2], away = Math.hypot(dx, dz)
        pace = Math.min(1.2 + trail.length * 0.22, 8)
        const step = Math.min(pace * delta, away)
        if (away > 0.001) { at[0] += (dx / away) * step; at[2] += (dz / away) * step; at[1] += (next[1] - at[1]) * Math.min(step / away, 1) }
        if (away - step < 0.05) trail.shift()
        const turn = Math.atan2(-dx, -dz) - state.yaw
        if (away > 0.05) state.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(delta * 8, 1)
      }
    }
    state.pace += (pace - state.pace) * Math.min(delta * 8, 1)
    state.stride += delta * (1.6 + state.pace * 3.1)
    const moving = Math.min(state.pace / 1.2, 1), graze = 1 - moving
    root.current.position.set(at[0], at[1] + Math.abs(Math.sin(state.stride)) * 0.02 * moving, at[2])
    root.current.rotation.y = state.yaw
    head.current.rotation.x = graze * (-0.95 + 0.12 * Math.sin(gameClock.elapsed * 2.2)) + 0.08 * Math.sin(state.stride) * moving
    for (const [i, leg] of legs.current.entries()) if (leg) leg.rotation.x = 0.5 * moving * Math.sin(state.stride + (i === 0 || i === 3 ? 0 : Math.PI))
  })
  return (
    <group ref={root}>
      <mesh geometry={parts.body} material={surfaceMaterial} castShadow />
      <group ref={head} position={[0, 0.92, -0.45]}><mesh geometry={parts.head} material={surfaceMaterial} castShadow /></group>
      {LEGS.map((at, i) => <group key={i} ref={(leg) => { legs.current[i] = leg }} position={at}><mesh geometry={parts.leg} material={surfaceMaterial} castShadow /></group>)}
    </group>
  )
}
