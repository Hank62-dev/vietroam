import { useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import { Person } from '@/entities/character'
import { playerView } from '@/entities/player'
import { useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'
import { gameClock } from '@/shared/lib/game-clock'
import { easeShare } from '@/shared/lib/math'
import { Crowd } from './Crowd'
import { Traffic } from './Traffic'
import { PEOPLE } from '../lib/people'

/** The locals. Whoever is being talked to turns to the player. */
export function People() {
  const groups = useRef<(Group | null)[]>([])
  useFrame(() => {
    const { mode, subject } = useSession.getState(), { x, z } = playerView.position
    for (const [i, person] of PEOPLE.entries()) {
      const group = groups.current[i]
      if (!group) continue
      const [px, , pz] = person.position, near = Math.hypot(x - px, z - pz) < 4 || (mode === 'talking' && subject === person.id)
      const turn = (near ? Math.atan2(px - x, pz - z) : person.yaw) - group.rotation.y
      group.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(4, gameClock.delta)
    }
  })
  return (
    <group name={LAYER.people}>
      {PEOPLE.map(({ id, position, yaw, look }, i) => (
        <group key={id} ref={(group) => { groups.current[i] = group }} position={position} rotation-y={yaw}><Suspense><Person look={look} offset={i * 1.3} /></Suspense></group>
      ))}
      <Crowd />
      <Traffic />
    </group>
  )
}
