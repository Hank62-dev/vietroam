import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { playerView } from '@/entities/player'
import { merge } from '@/shared/lib/mesh-kit'
import { MEAL_SEATS } from '../lib/seats'
import { TABLES } from '../lib/tables'
import { meal } from '../models/meal'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'

/** What the player has ordered. It stays on the table for as long as the player does. */
export function Meals() {
  const plates = useRef<Group>(null), meals = useMemo(() => MEAL_SEATS.map(({ mealId }) => ({ id: mealId!, geometry: merge(meal(mealId!)), at: TABLES.find(({ foodId }) => foodId === mealId)!.at })), [])
  useFrame(() => { for (const plate of plates.current!.children) plate.visible = playerView.seat?.mealId === plate.name })
  return (
    <group ref={plates}>
      {meals.map(({ id, geometry, at: [x, y, z] }) => <mesh key={id} name={id} visible={false} geometry={geometry} material={surfaceMaterial} position={[x - 0.12, y + 0.722, z]} castShadow receiveShadow />)}
    </group>
  )
}
