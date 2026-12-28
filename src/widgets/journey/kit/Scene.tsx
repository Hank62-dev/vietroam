import { useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo } from 'react'
import { useQuality } from '@/entities/settings'
import type { Npc } from '@/entities/npc'
import { Camp } from '@/features/camp'
import { Daylight, PoolLights } from '@/features/daylight'
import { Chairs, Flying, isKept, Meals, Standing, Talkers } from '@/features/locals'
import { LAYER } from '@/shared/config/scene'
import { withDetail } from '@/shared/lib/detail'
import { strips } from '@/shared/lib/mesh-kit'
import { Birds } from '@/shared/nature/Birds'
import { Grass } from '@/shared/nature/Grass'
import { Karst } from '@/shared/nature/Karst'
import { PaperLanterns } from '@/shared/nature/PaperLanterns'
import { Parts } from '@/shared/nature/Parts'
import { Plants } from '@/shared/nature/Plants'
import { AIRY } from '@/shared/nature/lib/roof-map'
import { Rain } from '@/shared/nature/Rain'
import { bayUniforms, GLINTS } from '@/shared/nature/shaders/common'
import { landMaterial } from '@/shared/nature/shaders/surface'
import { Signs } from '@/shared/nature/Signs'
import { SkyAndSea } from '@/shared/nature/SkyAndSea'
import { Woods } from '@/shared/nature/Woods'
import { Boats } from './Boats'
import type { Stage } from './plan'
import { Traffic } from './Driving'
import { Walkers } from './Walkers'

function Ground({ land }: Pick<Stage, 'land'>) {
  const [near, around] = useMemo(() => {
    const width = Math.max(land.plan.half / 3, 40), rough = strips(land.near(3), width)
    return [strips(land.near(), width).map((piece, i) => withDetail(`land ${i}`, piece, rough[i] ?? null, landMaterial, 200)), land.around()]
  }, [land])
  return <>{near.map((piece) => <primitive key={piece.name} object={piece} />)}<mesh geometry={around} material={landMaterial} /></>
}

/** The lamps that are nearest to the eye lie on the water as long streaks. */
function Glints({ glints }: { glints: NonNullable<Stage['glints']> }) {
  const lamps = useMemo(() => glints.map((glint) => ({ ...glint, away: 0 })), [glints])
  useFrame(({ camera: { position: { x, z } } }) => {
    if (bayUniforms.uNight.value <= 0) return
    const near = lamps.map(({ at, paint }) => ({ at, paint, away: Math.hypot(at[0] - x, at[2] - z) })).sort((a, b) => a.away - b.away)
    for (let i = 0; i < Math.min(GLINTS, near.length); i++) { const { at, paint = [26, 17, 8] } = near[i]!; bayUniforms.uGlintAt.value[i]!.set(...at); bayUniforms.uGlint.value[i]!.set(...paint) }
  })
  return null
}

/** Draws a destination from its plan. */
export function Scene({ stage, people }: { stage: Stage; people: readonly Npc[] }) {
  const low = useQuality() === 'low', { land, parts, plants = [], woods, grass, karst, tables, signs, lanterns, lamps, pools = [], standers = [], walks, blocks, boats, traffic, glints, Old, Modern } = stage
  // Before the first picture, because the shaders look into it.
  useMemo(() => land.bake(lamps ?? []), [land, lamps])
  useEffect(() => () => { bayUniforms.uGlintAt.value.forEach((at) => at.set(0, 5, 9999)) }, [])
  const crowd = useMemo(() => (low ? standers.filter(isKept) : standers), [low, standers])
  return (
    <>
      <Daylight mist={stage.mist} showers={stage.showers} />
      {stage.showers && <Rain low={low} />}
      <Ground land={land} />
      {karst && <Karst near={karst.near} far={karst.far} share={low ? 0.35 : 1} middle={land.plan.middle} />}
      <Parts of={parts} />
      <group name={AIRY}>
        {woods && <Woods woods={woods} share={low ? 0.5 : 1} pines={stage.pines} />}
        {plants.map(({ make, spots }, i) => <Plants key={i} make={make} spots={spots} />)}
      </group>
      {!low && grass && <Grass grows={grass} height={land.height} blades={stage.blades} />}
      {tables && <><Suspense><Chairs tables={tables} /></Suspense><Meals tables={tables} /></>}
      {Old && <Old />}
      {boats?.old && <Boats {...boats} />}
      <Camp />
      <group name={LAYER.modern}>
        <Parts of={parts} modern />
        {signs && <Signs signs={signs} />}
        {boats && !boats.old && <Boats {...boats} />}
        {traffic && <Traffic {...traffic} share={low ? 0.45 : 1} />}
        {lanterns && <group name={AIRY}><PaperLanterns lanterns={lanterns} /></group>}
        {Modern && <Modern low={low} />}
      </group>
      <group name={LAYER.people}>
        <Talkers people={people} />
        {crowd.map((who, i) => <Standing key={i} who={who} offset={i * 0.77} />)}
        {stage.birds && <Birds flocks={stage.birds} share={low ? 0.6 : 1} />}
        {stage.kites && <Flying spots={stage.kites} />}
        {walks && <Walkers walks={walks} standers={standers} blocks={blocks} share={low ? 0.4 : 1} />}
      </group>
      <PoolLights pools={pools} />
      {glints && <Glints glints={glints} />}
      <SkyAndSea low={low} />
    </>
  )
}
