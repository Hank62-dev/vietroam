import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { InstancedBufferAttribute, InstancedBufferGeometry, PlaneGeometry, type Group } from 'three'
import { drawsNow } from '@/shared/lib/pace'
import { chance } from './models/build'
import { createRoofMap, AIRY } from './lib/roof-map'
import { bayUniforms } from './shaders/common'
import { createDropMaterial, createSplashMaterial } from './shaders/rain'

/** The same small card many times over. The shader finds a place for each. */
function cards(count: number) {
  const card = new PlaneGeometry(1, 1), geometry = new InstancedBufferGeometry(), seeds = new Float32Array(count * 4)
  for (let i = 0; i < seeds.length; i++) seeds[i] = chance(i * 1.37 + 3)
  geometry.setIndex(card.index)
  geometry.setAttribute('position', card.getAttribute('position'))
  geometry.setAttribute('seed', new InstancedBufferAttribute(seeds, 4))
  geometry.instanceCount = count
  return geometry
}

/** Falling drops and the small crowns they throw up, all around the eye. Nothing falls below a roof. */
export function Rain({ low }: { low: boolean }) {
  const group = useRef<Group>(null), gl = useThree((state) => state.gl), scene = useThree((state) => state.scene)
  const [drops, splashes, falling, bursting] = useMemo(() => [cards(low ? 2200 : 6000), cards(low ? 500 : 1500), createDropMaterial(), createSplashMaterial()] as const, [low])
  const roofs = useMemo(() => createRoofMap(low ? 256 : 512), [low])
  useEffect(() => () => roofs.dispose(), [roofs])
  useEffect(() => () => { for (const thing of [drops, splashes, falling, bursting]) thing.dispose() }, [drops, splashes, falling, bursting])
  useFrame(({ camera }) => {
    if (!drawsNow()) return
    if (group.current) group.current.visible = bayUniforms.uRain.value > 0
    if (bayUniforms.uWet.value > 0) roofs.update(gl, scene, camera.position)
  }, -10)
  return (
    <group ref={group} name={AIRY} visible={false}>
      <mesh geometry={drops} material={falling} frustumCulled={false} renderOrder={6} />
      <mesh geometry={splashes} material={bursting} frustumCulled={false} renderOrder={5} />
    </group>
  )
}
