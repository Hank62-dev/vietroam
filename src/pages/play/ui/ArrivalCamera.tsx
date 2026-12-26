import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CatmullRomCurve3, Matrix4, Quaternion, Vector3 } from 'three'
import { resumeWalk } from '@/entities/session'
import { gameClock } from '@/shared/lib/game-clock'
import { smoothstep } from '@/shared/lib/math'
import type { Region } from '../region'
import { useArrival } from '../arrival'

const UP = new Vector3(0, 1, 0)
/** The name of the game stands in the sky during this part of the flight, in seconds. It comes with the second bar of the music over the sea. */
const NAME = { from: 2.6, to: 9.4 }

/** Flies in from above and ends exactly where the camera of the player is, so that nothing jumps. Runs after the player has placed it. */
export function ArrivalCamera({ flight: { path, seconds } }: { flight: NonNullable<Region['arrival']> }) {
  const time = useRef(0), { along, towards, at, look, turn, matrix } = useMemo(() => ({
    along: new CatmullRomCurve3(path.map(([from]) => new Vector3(...from)), false, 'centripetal'), towards: new CatmullRomCurve3(path.map(([, to]) => new Vector3(...to)), false, 'centripetal'),
    at: new Vector3(), look: new Vector3(), turn: new Quaternion(), matrix: new Matrix4(),
  }), [path])
  useFrame(({ camera }) => {
    time.current += gameClock.delta
    const share = Math.min(time.current / seconds, 1), eased = share < 0.5 ? 2 * share * share * (2 - share) * 0.75 + share * 0.25 : smoothstep(0, 1, share), home = smoothstep(0.62, 1, share)
    along.getPoint(Math.min(eased, 1), at)
    towards.getPoint(Math.min(eased, 1), look)
    turn.setFromRotationMatrix(matrix.lookAt(at, look, UP))
    camera.position.lerpVectors(at, camera.position, home)
    camera.quaternion.slerpQuaternions(turn, camera.quaternion, home)
    const titled = time.current > NAME.from && time.current < NAME.to
    // The place shows itself as it is. Then its colours leave, and wait for somebody to walk there.
    const drained = time.current > NAME.to
    if (useArrival.getState().titled !== titled || useArrival.getState().drained !== drained) useArrival.setState({ titled, drained })
    if (share >= 1) resumeWalk()
  }, -44)
  return null
}
