import { useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { useSettings } from '@/entities/settings'
import { gameClock } from '@/shared/lib/game-clock'
import type { Vec3 } from '@/shared/lib/world'

const UP = new Vector3(0, 1, 0)

/** Glides back to the title view from wherever the player left the camera, then sways a little. */
export function TitleCamera({ home: [x, y, z], look }: { home: Vec3; look: Vec3 }) {
  const scratch = useMemo(() => ({ position: new Vector3(), matrix: new Matrix4(), turn: new Quaternion(), goal: new Vector3() }), [])
  useFrame(({ camera }, delta) => {
    const { position, matrix, turn, goal } = scratch, { calm } = useSettings.getState(), sway = calm ? 0 : gameClock.elapsed, ease = calm ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 2.5)
    position.set(x + Math.sin(sway * 0.11) * 1.6, y + Math.sin(sway * 0.17) * 0.25, z)
    turn.setFromRotationMatrix(matrix.lookAt(position, goal.set(...look), UP))
    camera.position.lerp(position, ease)
    camera.quaternion.slerp(turn, ease)
  })
  return null
}
