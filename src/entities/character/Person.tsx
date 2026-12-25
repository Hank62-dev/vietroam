import { useFrame } from '@react-three/fiber'
import { useRef, type Ref, type RefObject } from 'react'
import { CircleGeometry, MeshBasicMaterial, MeshLambertMaterial, type Group, type Object3D } from 'three'
import { gameClock } from '@/shared/lib/game-clock'
import { clamp, easeShare, lerp } from '@/shared/lib/math'
import { bodyOf, JOINT, type Outfit } from './body'
import { travellerBody } from './traveller'

export interface Motion { speed: number; grounded: boolean }

const skin = new MeshLambertMaterial({ vertexColors: true })
const disc = new CircleGeometry(0.42, 20).rotateX(-Math.PI / 2), shade = new MeshBasicMaterial({ color: '#10222a', transparent: true, opacity: 0.3, depthWrite: false })
const IDLE: Motion = { speed: 0, grounded: true }

interface Props {
  ref?: Ref<Group>
  name?: string
  outfit: Outfit | 'traveller'
  /** Read every frame. Someone without it stands still and breathes. */
  motion?: RefObject<Motion>
  /** Keeps a crowd from breathing in step. */
  offset?: number
  /** A soft spot on the ground, for when the sun throws no real shadows. */
  spot?: boolean
}

/** A small jointed figure whose limbs swing with its speed. No files, no skeleton. */
export function Person({ ref, name, outfit, motion, offset = 0, spot = false }: Props) {
  const body = outfit === 'traveller' ? travellerBody() : bodyOf(outfit)
  const trunk = useRef<Group>(null), state = useRef({ phase: 0, effort: 0, air: 0 })
  const arms = useRef<(Object3D | null)[]>([]), elbows = useRef<(Object3D | null)[]>([]), legs = useRef<(Object3D | null)[]>([]), knees = useRef<(Object3D | null)[]>([])

  useFrame(() => {
    const { speed, grounded } = motion?.current ?? IDLE, { delta, elapsed } = gameClock, now = state.current
    if (delta === 0) return
    now.effort += (clamp(speed / 5.5, 0, 1) - now.effort) * easeShare(10, delta)
    now.air += ((grounded ? 0 : 1) - now.air) * easeShare(12, delta)
    now.phase += delta * (4 + speed * 1.7) * (speed > 0.15 ? 1 : 0)
    const walk = Math.min(now.effort / 0.4, 1), swing = lerp(0, lerp(0.5, 0.95, now.effort), walk), breath = Math.sin((elapsed + offset) * 1.7)

    for (const side of [0, 1]) {
      const step = now.phase + side * Math.PI, forward = Math.sin(step)
      legs.current[side]!.rotation.x = lerp(forward * swing * 0.75, side ? 0.7 : -0.2, now.air)
      knees.current[side]!.rotation.x = -lerp(Math.max(0, Math.cos(step)) * swing * 1.5 * walk, side ? 1 : 0.6, now.air)
      arms.current[side]!.rotation.set(lerp(-forward * swing * 0.7, 0.5, now.air), 0, (side ? 1 : -1) * lerp(0.1 + breath * 0.012, 0.9, now.air))
      elbows.current[side]!.rotation.x = lerp(0.12, 1.25, now.effort) * (1 - now.air * 0.5)
    }
    trunk.current!.rotation.x = -now.effort * 0.16
    trunk.current!.position.y = Math.abs(Math.cos(now.phase)) * 0.045 * walk + breath * 0.004 * (1 - walk)
  })

  return (
    <group ref={ref} name={name}>
      {spot && <mesh geometry={disc} material={shade} position-y={0.04} renderOrder={1} />}
      <group ref={trunk}>
        <mesh geometry={body.trunk} material={skin} castShadow />
        {[0, 1].map((side) => (
          <group key={side} ref={(object) => { arms.current[side] = object }} position={[(side ? 1 : -1) * JOINT.shoulderSide, JOINT.shoulder, 0]}>
            <mesh geometry={body.upperArm[side]!} material={skin} castShadow />
            <group ref={(object) => { elbows.current[side] = object }} position-y={-JOINT.elbow}><mesh geometry={body.lowerArm[side]!} material={skin} castShadow /></group>
          </group>
        ))}
      </group>
      {[0, 1].map((side) => (
        <group key={side} ref={(object) => { legs.current[side] = object }} position={[(side ? 1 : -1) * JOINT.hipSide, JOINT.hip, 0]}>
          <mesh geometry={body.thigh[side]!} material={skin} castShadow />
          <group ref={(object) => { knees.current[side] = object }} position-y={-JOINT.knee}><mesh geometry={body.shin[side]!} material={skin} castShadow /></group>
        </group>
      ))}
    </group>
  )
}
