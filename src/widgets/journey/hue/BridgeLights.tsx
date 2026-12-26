import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Points } from 'three'
import { bayUniforms } from '@/shared/nature/shaders/common'
import { bulbPoints, createSparkle, sizeSparkle, type Bulb } from '@/shared/nature/shaders/sparkle'
import { BRIDGE_X, DECK } from './land'
import { arch, SPAN } from './models'

const colours = createSparkle(0.9), EVERY = 26
/** Along both rows of arches. They are laid out from left to right and turned afterwards, because the colours run that way. */
const bulbs = () => bulbPoints([-3.05, 3.05].flatMap((side) => Array.from({ length: 6 * EVERY }, (_, i): Bulb => { const t = ((i % EVERY) + 0.5) / EVERY; return { at: [(i / EVERY - 3) * SPAN, arch(t) + 0.2, side], color: '#b98aff', turn: i / 40, size: 1.5 } })))

/** Trường Tiền bridge changes its colours at night. */
export function BridgeLights() {
  const lights = useRef<Points>(null), geometry = useMemo(() => bulbs(), [])
  useFrame(() => { if (lights.current) lights.current.visible = bayUniforms.uNight.value > 0.02 })
  return <points ref={lights} geometry={geometry} material={colours} position={[BRIDGE_X, DECK, 0]} rotation-y={Math.PI / 2} onBeforeRender={sizeSparkle} visible={false} />
}
