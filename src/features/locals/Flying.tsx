import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import { dayClock } from '@/entities/time-of-day'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { isWithin } from '@/shared/lib/hours'
import { Kites, type KiteSpot } from '@/shared/nature/Kites'
import { BREEZE } from './day'
import { createPresence } from './presence'

function Kite({ spot }: { spot: KiteSpot }) {
  const group = useRef<Group>(null), alone = useMemo(() => [spot], [spot]), [present] = useState(createPresence)
  useFrame(({ camera }) => { group.current!.visible = present(isWithin(dayClock.hour, BREEZE), camera, spot.at) && bayUniforms.uRain.value < 0.3 })
  return <group ref={group} visible={false}><Kites spots={alone} /></group>
}

/** Kites in the afternoon breeze, while the children are there who hold them. */
export const Flying = ({ spots }: { spots: readonly KiteSpot[] }) => spots.map((spot, i) => <Kite key={i} spot={spot} />)
