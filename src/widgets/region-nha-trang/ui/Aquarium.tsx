import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { InstancedBufferAttribute, InstancedBufferGeometry, type BufferGeometry, type Group } from 'three'
import { playerView } from '@/entities/player'
import { merge } from '@/shared/lib/mesh-kit'
import { AQUARIUM, SCHOOLS, type Species, type Swimmer } from '../lib/aquarium'
import { aquariumGlass, aquariumRooms, aquariumWater } from '../models/aquarium'
import { SPECIES } from '../models/fish'
import { createFishMaterial, glassMaterial, reefMaterial, roomMaterial } from '../shaders/aquarium'

/** From further away nobody can look in. */
const NEAR = 50
const LONG: Partial<Record<Species, number>> = { sardine: 0.2, butterfly: 0.34, banner: 0.3, tang: 0.24, damsel: 0.12, clown: 0.15, grouper: 1.05, shark: 2.3, turtle: 1.3 }

function school(body: BufferGeometry, swimmers: Swimmer[]) {
  const geometry = new InstancedBufferGeometry()
  for (const [name, attribute] of Object.entries(body.attributes)) geometry.setAttribute(name, attribute)
  geometry.setAttribute('path', new InstancedBufferAttribute(new Float32Array(swimmers.flatMap(({ x, z, a, b }) => [x, z, a, b])), 4))
  geometry.setAttribute('swim', new InstancedBufferAttribute(new Float32Array(swimmers.flatMap(({ y, pace, phase, size }) => [y, pace, phase, size])), 4))
  geometry.instanceCount = swimmers.length
  return geometry
}

/** The rooms behind the museum hall with their tanks and all that lives in them. The fish are moved by the graphics card. */
export function Aquarium() {
  const group = useRef<Group>(null)
  const { rooms, water, glass, schools } = useMemo(() => ({
    rooms: merge(aquariumRooms()), water: merge(aquariumWater()), glass: merge(aquariumGlass()),
    schools: SCHOOLS.map(([species, swimmers]) => ({ species, geometry: school(SPECIES[species](), swimmers), material: createFishMaterial(species === 'ray' || species === 'turtle', LONG[species] ?? 1, species === 'sardine' ? 0.5 : species === 'shark' ? 0.05 : 0.1) })),
  }), [])
  useFrame(() => { group.current!.visible = Math.hypot(playerView.position.x - AQUARIUM.at[0], playerView.position.z - AQUARIUM.at[2] - 8) < NEAR })
  return (
    <group ref={group} visible={false}>
      <group position={AQUARIUM.at}>
        <mesh geometry={rooms} material={roomMaterial} />
        <mesh geometry={water} material={reefMaterial} />
        <mesh geometry={glass} material={glassMaterial} renderOrder={3} />
      </group>
      {schools.map(({ species, geometry, material }) => <mesh key={species} geometry={geometry} material={material} frustumCulled={false} />)}
    </group>
  )
}
