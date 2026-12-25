import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { useSettings } from '@/entities/settings'
import { gameClock } from '@/shared/lib/game-clock'

const HOME = new Vector3(-9, 4.2, 17), LOOK = new Vector3(8, 6, -60), UP = new Vector3(0, 1, 0)

/** Glides back to the title view from wherever the player left the camera, then sways a little. */
export function TitleCamera() {
  const scratch = useMemo(() => ({ position: new Vector3(), matrix: new Matrix4(), turn: new Quaternion() }), [])
  useFrame(({ camera }, delta) => {
    const { position, matrix, turn } = scratch, { calm } = useSettings.getState(), sway = calm ? 0 : gameClock.elapsed, ease = calm ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 2.5)
    position.set(HOME.x + Math.sin(sway * 0.11) * 1.6, HOME.y + Math.sin(sway * 0.17) * 0.25, HOME.z)
    turn.setFromRotationMatrix(matrix.lookAt(position, LOOK, UP))
    camera.position.lerp(position, ease)
    camera.quaternion.slerp(turn, ease)
  })
  return null
}
