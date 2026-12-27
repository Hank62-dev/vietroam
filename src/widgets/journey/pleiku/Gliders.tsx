import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { dayClock } from '@/entities/time-of-day'
import { gameClock } from '@/shared/lib/game-clock'
import { ball, merge, soft } from '@/shared/lib/mesh-kit'
import { wing } from '@/shared/nature/models/glider'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { PEAK, PLAIN } from './land'

/** Others in the air over the volcano: where they circle, how wide, how high above the plain, and the colours of their wings. */
const FLYERS = [{ x: -8, z: 10, r: 34, high: 62, colors: ['#c8322a', '#f3f0e8', '#c8322a', '#2f3a40'] }, { x: -40, z: 34, r: 48, high: 50, colors: ['#2d63a8', '#8fc4e0', '#f3f0e8', '#2d63a8'] }, { x: -70, z: -8, r: 40, high: 41, colors: ['#2f7d55', '#d8e08a', '#f3f0e8', '#2f7d55'] }], PACE = 8, LEAN = 0.24
/** Seen from far below, so a few soft shapes will do. */
const pilot = (shirt: string) => [ball(0.13, '#f3f0e8', { at: [0, 1.32, 0.1] }, 10), soft(0.4, 0.55, 0.26, shirt, { at: [0, 0.92, 0.14] }), ...[-1, 1].flatMap((k) => [soft(0.15, 0.15, 0.55, '#2f3a40', { at: [k * 0.11, 0.6, -0.16] }), soft(0.12, 0.45, 0.14, '#2f3a40', { at: [k * 0.11, 0.36, -0.42] }), soft(0.1, 0.62, 0.1, shirt, { at: [k * 0.28, 1.4, 0], turn: [0, 0, -k * 0.12] })])]

/** They circle in the warm air over the flowers, and are gone when the light goes. */
export function Gliders() {
  const all = useRef<Group>(null), shapes = useMemo(() => FLYERS.map(({ colors }) => merge([...wing(colors), ...pilot(colors[0]!)])), [])
  useFrame(() => {
    if (!all.current) return
    all.current.visible = dayClock.hour > 7 && dayClock.hour < 17.2
    if (!all.current.visible) return
    all.current.children.forEach((one, i) => {
      const { x, z, r, high } = FLYERS[i]!, turn = (gameClock.elapsed * PACE) / r + i * 2.4
      one.position.set(PEAK.x + x + r * Math.cos(turn), PLAIN + high + 3 * Math.sin(turn * 0.7 + i), PEAK.z + z - r * Math.sin(turn))
      one.rotation.set(0, turn, LEAN, 'YXZ')
    })
  })
  return <group ref={all}>{shapes.map((geometry, i) => <mesh key={i} geometry={geometry} material={surfaceMaterial} castShadow />)}</group>
}
