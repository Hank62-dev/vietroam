import { useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import type { Group } from 'three'
import { Person, type Motion } from '@/entities/character'
import { dayClock } from '@/entities/time-of-day'
import { isWithin } from '@/shared/lib/hours'
import { merge } from '@/shared/lib/mesh-kit'
import { meal } from '@/shared/nature/models/meal'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import type { Stander } from './folk'

/** Metres. Beyond this nobody can tell whether someone is there. */
const SEEN = 95

const dishes = new Map<string, ReturnType<typeof merge>>()
function dishOf(id: string) {
  let dish = dishes.get(id)
  if (!dish) dishes.set(id, (dish = merge(meal(id)).rotateY(Math.PI / 2).translate(0, 0.722, -0.46)))
  return dish
}

/** Someone who stays in one place, at the hours they are there. */
export function Standing({ who: { at, yaw, look, act, hours, meal: dish }, offset }: { who: Stander; offset: number }) {
  const group = useRef<Group>(null), motion = useRef<Motion>({ speed: 0, grounded: true, act })
  useFrame(({ camera }) => { group.current!.visible = Math.hypot(camera.position.x - at[0], camera.position.z - at[2]) < SEEN && (!hours || isWithin(dayClock.hour, hours)) })
  return (
    <group ref={group} position={at} rotation-y={yaw} visible={false}>
      <Suspense><Person look={look} motion={motion} offset={offset} /></Suspense>
      {dish && <mesh geometry={dishOf(dish)} material={surfaceMaterial} receiveShadow />}
    </group>
  )
}
