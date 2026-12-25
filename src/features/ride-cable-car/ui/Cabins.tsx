import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three'
import { CABINS, cabinPhase, docking, secondsToNextStop, type CableLoop } from '@/entities/cable-car'
import { playerView } from '@/entities/player'
import { useSession } from '@/entities/session'
import { LAYER } from '@/shared/config/scene'
import { gameClock } from '@/shared/lib/game-clock'
import type { Spot } from '@/shared/lib/world'
import { createGlassGeometry, createGondolaGeometry } from '../lib/gondola'
import { endRide, useRide } from '../model'

const PAINT = ['#c8402f', '#e6b13c', '#2f8a74', '#2b76a6', '#e9ebe8']
/** Too late to jump in with less time than this. */
const HURRY = 1.5
/** Someone who walks off does not want to ride any more. */
const PATIENCE = 9

const floor = new Vector3(), up = new Vector3(0, 1, 0), turn = new Quaternion(), full = new Vector3(1, 1, 1), none = new Vector3(0, 0, 0), matrix = new Matrix4(), seat = new Vector3()

interface Props { loop: CableLoop; platforms: readonly [Spot, Spot] }

/** All cabins in two draw calls. Also picks up whoever waits, and carries them. */
export function Cabins({ loop, platforms }: Props) {
  const body = useRef<InstancedMesh>(null), glass = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => ({ body: createGondolaGeometry(), glass: createGlassGeometry() }), [])
  useLayoutEffect(() => {
    const color = new Color()
    for (let i = 0; i < CABINS; i++) body.current!.setColorAt(i, color.set(PAINT[i % PAINT.length]!))
    return endRide
  }, [])

  // Runs before the player, who may be sitting in one of them.
  useFrame(() => {
    const ride = useRide.getState(), aiming = useSession.getState().mode === 'photo'
    if (ride.cabin !== null && !playerView.carrier) endRide()      // travelled somewhere else
    if (ride.waitingAt !== null) {
      const [x, , z] = platforms[ride.waitingAt].position
      if (Math.hypot(playerView.position.x - x, playerView.position.z - z) > PATIENCE) useRide.setState({ waitingAt: null })
    }
    for (let i = 0; i < CABINS; i++) {
      const phase = cabinPhase(i, gameClock.elapsed), dock = docking(phase)
      loop.floorAt(phase, floor)
      turn.setFromAxisAngle(up, loop.yawAt(phase))

      const { waitingAt, cabin } = useRide.getState()
      if (waitingAt !== null && dock?.station === waitingAt && dock.left > HURRY) {
        playerView.carrier = seat
        useRide.setState({ waitingAt: null, cabin: i })
      }
      const mine = useRide.getState().cabin === i
      if (mine) {
        seat.copy(floor)
        // On its way in or out of a station a passenger may still step out for a moment.
        const docked = dock?.station ?? null, { station: next, seconds } = secondsToNextStop(phase), whole = Math.ceil(seconds), now = useRide.getState()
        if (now.docked !== docked || now.next !== next || now.seconds !== whole) useRide.setState({ docked, next, seconds: whole })
      }
      // The frame of one's own cabin would be in every photo.
      matrix.compose(floor, turn, mine && aiming && cabin === i ? none : full)
      body.current!.setMatrixAt(i, matrix)
      glass.current!.setMatrixAt(i, matrix)
    }
    body.current!.instanceMatrix.needsUpdate = glass.current!.instanceMatrix.needsUpdate = true
  }, -60)

  return (
    <group name={LAYER.modern}>
      <instancedMesh ref={body} args={[geometry.body, undefined, CABINS]} castShadow receiveShadow frustumCulled={false}><meshStandardMaterial vertexColors roughness={0.34} metalness={0.12} /></instancedMesh>
      <instancedMesh ref={glass} args={[geometry.glass, undefined, CABINS]} frustumCulled={false}><meshStandardMaterial color="#8fb7c4" roughness={0.04} transparent opacity={0.2} depthWrite={false} /></instancedMesh>
    </group>
  )
}
