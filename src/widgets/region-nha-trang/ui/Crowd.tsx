import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { playerView } from '@/entities/player'
import { useQuality } from '@/entities/settings'
import { dayClock } from '@/entities/time-of-day'
import { gameClock } from '@/shared/lib/game-clock'
import { isWithin } from '@/shared/lib/hours'
import { merge } from '@/shared/lib/mesh-kit'
import { createStrollers, OUT, STANDERS, stepStrollers, type Stander, type Stroller } from '../lib/crowd'
import { meal } from '../models/meal'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'

/** Beyond this nobody can tell whether someone is there. */
const SEEN = 95

const dishes = new Map<string, ReturnType<typeof merge>>()
function dishOf(id: string) {
  let dish = dishes.get(id)
  if (!dish) dishes.set(id, (dish = merge(meal(id)).rotateY(Math.PI / 2).translate(0, 0.722, -0.46)))
  return dish
}

function Standing({ who: { at, yaw, look, act, hours, meal: dish }, offset }: { who: Stander; offset: number }) {
  const group = useRef<Group>(null), motion = useRef<Motion>({ speed: 0, grounded: true, act })
  useFrame(({ camera }) => { group.current!.visible = Math.hypot(camera.position.x - at[0], camera.position.z - at[2]) < SEEN && (!hours || isWithin(dayClock.hour, hours)) })
  return (
    <group ref={group} position={at} rotation-y={yaw} visible={false}>
      <Suspense><Person look={look} motion={motion} offset={offset} /></Suspense>
      {dish && <mesh geometry={dishOf(dish)} material={surfaceMaterial} receiveShadow />}
    </group>
  )
}

function Walking({ who, offset }: { who: Stroller; offset: number }) {
  const group = useRef<Group>(null), motion = useRef<Motion>({ speed: who.speed, grounded: true })
  useFrame(({ camera }) => {
    const on = group.current!
    on.visible = Math.hypot(camera.position.x - who.x, camera.position.z - who.z) < SEEN && isWithin(dayClock.hour, OUT[who.path])
    on.position.set(who.x, who.y, who.z)
    on.rotation.y = who.yaw
    motion.current.speed = who.speed
  })
  return <group ref={group} visible={false}><Suspense><Person look={who.look} motion={motion} offset={offset} /></Suspense></group>
}

/** People of the town and visitors: walking, running, eating, talking, looking at the sea. They arrive a few at a time, so that the game never stops for them. */
export function Crowd() {
  const low = useQuality() === 'low', strollers = useMemo(() => createStrollers(low ? 0.4 : 1), [low]), standers = useMemo(() => (low ? STANDERS.filter((_, i) => i % 2 === 0) : STANDERS), [low])
  const [here, setHere] = useState(0), total = Math.max(strollers.length, standers.length)
  useEffect(() => {
    if (here >= total) return
    const timer = setTimeout(() => setHere(here + 2), 120)
    return () => clearTimeout(timer)
  }, [here, total])
  useFrame(() => { if (playerView.position.z > -200) stepStrollers(strollers, playerView.position, Math.min(gameClock.delta, 0.1)) })
  return (
    <>
      {strollers.slice(0, here).map((who, i) => <Walking key={i} who={who} offset={i * 1.7} />)}
      {standers.slice(0, here).map((who, i) => <Standing key={i} who={who} offset={i * 2.3} />)}
    </>
  )
}
