import { useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import { HAIL_SECONDS, Person, type Motion } from '@/entities/character'
import { playerView, reportBody } from '@/entities/player'
import { speech, useSession } from '@/entities/session'
import { gameClock } from '@/shared/lib/game-clock'
import { easeShare } from '@/shared/lib/math'
import type { Npc } from '@/entities/npc'

/** Whoever comes this close is greeted with a raised hand, and again only after this many seconds out of sight. */
const GREETING = { near: 7, again: 60 }

function Talker({ person, i }: { person: Npc; i: number }) {
  const group = useRef<Group>(null), motion = useRef<Motion>({ speed: 0, grounded: true, act: null, beat: 0 }), met = useRef({ hailed: -Infinity, seen: -Infinity }), { id, position, yaw, look } = person
  useFrame(() => {
    if (!group.current) return
    reportBody(...position)
    const { mode, subject } = useSession.getState(), { x, z } = playerView.position, [px, , pz] = position, away = Math.hypot(x - px, z - pz), talking = mode === 'talking' && subject === id, now = gameClock.elapsed, moves = motion.current
    const turn = (away < GREETING.near || talking ? Math.atan2(px - x, pz - z) : yaw) - group.current.rotation.y
    group.current.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * easeShare(4, gameClock.delta)
    if (away < GREETING.near) {
      if (!talking && now - met.current.seen > GREETING.again) met.current.hailed = now
      met.current.seen = now
    }
    const hailing = now - met.current.hailed
    if (talking) {
      moves.beat = now - speech.since
      moves.act = speech.who !== 'them' ? 'listen' : speech.first && moves.beat < HAIL_SECONDS ? 'hail' : 'tell'
    } else {
      moves.act = hailing < HAIL_SECONDS ? 'hail' : null
      moves.beat = hailing
    }
  })
  return <group ref={group} position={position} rotation-y={yaw}><Suspense><Person look={look} motion={motion} offset={i * 1.3} /></Suspense></group>
}

/** Those who have something to say or to sell. Whoever is being talked to turns to the player and speaks with the hands. */
export function Talkers({ people }: { people: readonly Npc[] }) {
  return people.map((person, i) => <Talker key={person.id} person={person} i={i} />)
}
