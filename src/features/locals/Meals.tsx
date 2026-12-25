import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import { playerView } from '@/entities/player'
import { merge } from '@/shared/lib/mesh-kit'
import { meal } from '@/shared/nature/models/meal'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import type { Table } from './tables'

/** What the player has ordered. It stays on the table for as long as the player does. */
export function Meals({ tables }: { tables: readonly Table[] }) {
  const plates = useRef<Group>(null), meals = useMemo(() => tables.flatMap(({ at, foodId }) => (foodId ? [{ id: foodId, geometry: merge(meal(foodId)), at }] : [])), [tables])
  useFrame(() => { for (const plate of plates.current!.children) plate.visible = playerView.seat?.mealId === plate.name })
  return (
    <group ref={plates}>
      {meals.map(({ id, geometry, at: [x, y, z] }) => <mesh key={id} name={id} visible={false} geometry={geometry} material={surfaceMaterial} position={[x - 0.12, y + 0.722, z]} castShadow receiveShadow />)}
    </group>
  )
}
