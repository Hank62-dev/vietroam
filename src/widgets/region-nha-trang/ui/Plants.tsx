import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, Vector2, type BufferGeometry, type InstancedMesh, type Material } from 'three'
import { useQuality } from '@/entities/settings'
import { LAYER } from '@/shared/config/scene'
import { noise2 } from '@/shared/lib/noise'
import { PALMS } from '../lib/palms'
import { CREEPERS, FRANGIPANIS, HEDGES, isLawn, SHADE_TREES, type PlantSpot } from '../lib/plants'
import { groundHeight } from '../lib/terrain'
import { coconutPalm, creeper, frangipani, hedge, shadeTree, tuft, type Plant } from '../models/foliage'
import { foliageMaterial, grassMaterial, GRASS_REACH } from '../shaders/foliage'
import { surfaceMaterial } from '../shaders/surface'

const place = new Object3D()

function Copies({ geometry, material, spots, shadow = true }: { geometry: BufferGeometry; material: Material; spots: readonly PlantSpot[]; shadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    for (const [i, { at, turn, scale }] of spots.entries()) {
      place.position.set(...at)
      place.rotation.set(0, turn, 0)
      place.scale.setScalar(scale)
      place.updateMatrix()
      mesh.current!.setMatrixAt(i, place.matrix)
    }
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.computeBoundingSphere()
  }, [spots])
  return <instancedMesh ref={mesh} args={[geometry, material, spots.length]} castShadow={shadow} receiveShadow />
}

function Plants({ make, spots }: { make: () => Plant; spots: readonly PlantSpot[] }) {
  const { wood, leaves } = useMemo(() => make(), [make])
  return (
    <>
      {wood && <Copies geometry={wood} material={surfaceMaterial} spots={spots} />}
      <Copies geometry={leaves} material={foliageMaterial} spots={spots} />
    </>
  )
}

const palms = PALMS.map(({ position, turn, scale }): PlantSpot => ({ at: position, turn, scale }))
const TREES = [0, 1].map((k) => ({ make: () => shadeTree(3 + k * 8), spots: SHADE_TREES.filter((_, i) => i % 2 === k) }))
const oneFrangipani = () => frangipani(9), longHedge = () => hedge(14, 1, 4), shortHedge = () => hedge(7, 2, 6)

const CELL = 0.46, seen = new Vector2(Infinity, Infinity)
/** Blades of grass around the eye. They come up as one gets near, and are put down anew when it has moved on. */
function Grass() {
  const mesh = useRef<InstancedMesh>(null), geometry = useMemo(() => tuft(), []), room = Math.ceil(Math.PI * (GRASS_REACH / CELL) ** 2)
  useLayoutEffect(() => { seen.set(Infinity, Infinity) }, [])
  useFrame(({ camera }) => {
    const { x, z } = camera.position
    if (Math.hypot(seen.x - x, seen.y - z) < 1.6) return
    seen.set(x, z)
    let count = 0
    const steps = Math.ceil(GRASS_REACH / CELL), cx = Math.round(x / CELL), cz = Math.round(z / CELL)
    for (let i = -steps; i <= steps; i++) for (let k = -steps; k <= steps; k++) {
      if (i * i + k * k > steps * steps) continue
      const a = cx + i, b = cz + k, r = noise2(a * 1.71, b * 2.33), s = noise2(a * 3.1 + 40, b * 1.9), px = (a + r - 0.5) * CELL, pz = (b + s - 0.5) * CELL
      if (!isLawn(px, pz)) continue
      place.position.set(px, groundHeight(px, pz) - 0.01, pz)
      place.rotation.set(0, r * 40, 0)
      place.scale.set(0.5 + s * 0.35, (0.10 + 0.16 * r * r) * (0.6 + noise2(px * 0.3, pz * 0.3)), 0.5 + s * 0.35)
      place.updateMatrix()
      mesh.current!.setMatrixAt(count++, place.matrix)
    }
    mesh.current!.count = count
    mesh.current!.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={mesh} args={[geometry, grassMaterial, room]} receiveShadow frustumCulled={false} />
}

/** Everything that grows, apart from the woods on the hills. */
export function Greenery() {
  const low = useQuality() === 'low', vine = useMemo(() => creeper(), [])
  return (
    <>
      <Plants make={coconutPalm} spots={palms} />
      {TREES.map(({ make, spots }, i) => <Plants key={i} make={make} spots={spots} />)}
      <Plants make={oneFrangipani} spots={FRANGIPANIS} />
      <Copies geometry={vine} material={foliageMaterial} spots={CREEPERS} shadow={false} />
      <group name={LAYER.modern}>
        <Plants make={longHedge} spots={HEDGES.long} />
        <Plants make={shortHedge} spots={HEDGES.short} />
      </group>
      {!low && <Grass />}
    </>
  )
}
