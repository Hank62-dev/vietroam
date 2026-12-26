import { useFrame } from '@react-three/fiber'
import { useEffect } from 'react'
import { pickTarget, useTarget, type Interactable } from '@/entities/interactable'
import { playerView } from '@/entities/player'
import { controls } from '@/shared/lib/controls'
import type { Vec3 } from '@/shared/lib/world'

/** Keeps track of what the player could use. The interface only hears about it when that changes. */
export function TargetFinder({ targets }: { targets: readonly Interactable[] }) {
  useFrame(() => {
    const target = playerView.deed ? null : pickTarget(targets, playerView.position.toArray() as Vec3, controls.yaw)
    if (target?.id !== useTarget.getState().target?.id) useTarget.setState({ target })
  })
  useEffect(() => () => useTarget.setState({ target: null }), [])
  return null
}
