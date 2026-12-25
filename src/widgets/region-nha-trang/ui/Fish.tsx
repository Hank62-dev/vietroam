import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, MeshStandardMaterial, Object3D, type InstancedMesh } from 'three'
import { playerView } from '@/entities/player'
import { gameClock } from '@/shared/lib/game-clock'
import { ball, merge, slab } from '@/shared/lib/mesh-kit'
import { MUSEUM, TANKS } from '../lib/layout'
import { TANK } from '../models/museum'

const PER_TANK = 16, COUNT = TANKS.length * PER_TANK, NEAR = 45
const fish = new Object3D()
const PAINT = ['#ff8a3c', '#ffd23c', '#4ab0ff', '#f4f4f4', '#e0508c', '#8ee0c0']

const water = new MeshStandardMaterial({ color: '#7fd4e6', transparent: true, opacity: 0.2, depthWrite: false, emissive: '#1d6f8a', emissiveIntensity: 0.5 })
const scales = new MeshStandardMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.06 })
const createFish = () => merge([
  ball(0.1, '#ffffff', { scale: [1.5, 0.85, 0.42] }, 10), slab([[-0.13, 0], [-0.26, 0.1], [-0.22, 0], [-0.26, -0.1]], 0.012, '#ffffff'), slab([[-0.06, 0.07], [0.04, 0.08], [-0.05, 0.15]], 0.012, '#ffffff'),
  ...[-1, 1].map((side) => ball(0.014, '#111111', { at: [0.1, 0.02, side * 0.03] }, 6)),
])

/** Reef fish going round in the four tanks of the museum. They only swim while somebody is near. */
export function Fish() {
  const mesh = useRef<InstancedMesh>(null), geometry = useMemo(() => createFish(), [])
  const place = (time: number) => {
    for (let i = 0; i < COUNT; i++) {
      const [x, y, z] = TANKS[Math.floor(i / PER_TANK)]!, a = i * 2.399, pace = 0.28 + (i % 5) * 0.07, turn = time * pace + a, way = i % 2 ? 1 : -1
      const wide = TANK.w / 2 - 0.5 - (i % 4) * 0.35, deep = TANK.d / 2 - 0.4 - (i % 3) * 0.16
      fish.position.set(x + Math.cos(turn) * wide, y + 1.75 + Math.sin(a * 3) * 0.55 + Math.sin(time * 0.6 + a) * 0.1, z + Math.sin(turn) * deep * way)
      fish.rotation.y = Math.atan2(-Math.cos(turn) * deep * way, -Math.sin(turn) * wide) + Math.sin(time * 9 * pace + a) * 0.16
      fish.scale.setScalar(0.8 + (i % 4) * 0.28)
      fish.updateMatrix()
      mesh.current!.setMatrixAt(i, fish.matrix)
    }
    mesh.current!.instanceMatrix.needsUpdate = true
  }
  useLayoutEffect(() => {
    const color = new Color()
    for (let i = 0; i < COUNT; i++) mesh.current!.setColorAt(i, color.set(PAINT[(i * 5 + Math.floor(i / PER_TANK)) % PAINT.length]!))
  }, [])
  useFrame(() => {
    const { x, z } = playerView.position, near = Math.hypot(x - MUSEUM.at[0], z - MUSEUM.at[2]) < NEAR
    mesh.current!.visible = near
    if (near) place(gameClock.elapsed)
  })
  return (
    <>
      <instancedMesh ref={mesh} args={[geometry, scales, COUNT]} frustumCulled={false} />
      {TANKS.map(([x, y, z]) => <mesh key={x} material={water} position={[x, y + TANK.h / 2 + 0.25, z]}><boxGeometry args={[TANK.w, TANK.h - 0.9, TANK.d]} /></mesh>)}
    </>
  )
}
