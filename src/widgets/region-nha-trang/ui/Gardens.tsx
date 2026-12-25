import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Object3D, PlaneGeometry, type Group, type InstancedMesh, type Mesh } from 'three'
import { useQuality } from '@/entities/settings'
import { LAYER } from '@/shared/config/scene'
import { smoothstep } from '@/shared/lib/math'
import { merge } from '@/shared/lib/mesh-kit'
import { BUTTERFLIES, DOOR, FLOWERS, GARDENS, GROWING, MOUND, RISE, SILL, type Flower, type Garden } from '../lib/gardens'
import { bush, carpet, coconutPalm, fern, floweringArch, frangipani } from '@/shared/nature/models/foliage'
import { banana, flowerHead, flowerStem, gardenGlass, gardenInside, pondWater, waterfall } from '../models/gardens'
import { foliageMaterial } from '@/shared/nature/shaders/foliage'
import { butterflyMaterial, createHouseGlass, mistMaterial, pondMaterial, waterfallMaterial } from '../shaders/gardens'
import { bulbPoints, createSparkle, sizeSparkle, type Bulb } from '@/shared/nature/shaders/sparkle'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'
import { Copies, type PlantSpot } from '@/shared/nature/Copies'

/** Metres from the wall of a house: up to `open` its glass is clear, from `shut` on nothing inside is drawn. */
const VIEW = { open: 26, shut: 40, gone: 460 }
const STEM = 0.3, HEAD = 0.27, TAU = Math.PI * 2

const place = new Object3D(), low_ = new Matrix4(), color = new Color()
function Flowers({ list }: { list: readonly Flower[] }) {
  const heads = useRef<InstancedMesh>(null), stems = useRef<InstancedMesh>(null), shape = useMemo(() => ({ head: flowerHead(), stem: flowerStem() }), [])
  useLayoutEffect(() => {
    for (const [i, { at, turn, scale, color: paint }] of list.entries()) {
      place.position.set(...at); place.rotation.set(0.12 * Math.sin(turn * 3), turn, 0.12 * Math.cos(turn * 5)); place.scale.setScalar(STEM * scale); place.updateMatrix()
      stems.current!.setMatrixAt(i, place.matrix)
      heads.current!.setMatrixAt(i, low_.makeTranslation(0, 1, 0).premultiply(place.matrix).scale(place.scale.setScalar(HEAD / STEM)))
      heads.current!.setColorAt(i, color.set(paint))
    }
    for (const mesh of [heads.current!, stems.current!]) { mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere() }
    heads.current!.instanceColor!.needsUpdate = true
  }, [list])
  return (
    <>
      <instancedMesh ref={stems} args={[shape.stem, surfaceMaterial, list.length]} />
      <instancedMesh ref={heads} args={[shape.head, surfaceMaterial, list.length]} receiveShadow />
    </>
  )
}

function Butterflies() {
  const geometry = useMemo(() => {
    const wings = new PlaneGeometry(2.1, 1.7, 2, 1).rotateX(-Math.PI / 2), made = new InstancedBufferGeometry()
    made.setAttribute('position', wings.getAttribute('position'))
    made.setIndex(wings.getIndex())
    made.setAttribute('home', new InstancedBufferAttribute(new Float32Array(BUTTERFLIES.flatMap(({ at, reach }) => [...at, reach])), 4))
    made.setAttribute('kind', new InstancedBufferAttribute(new Float32Array(BUTTERFLIES.flatMap(({ size, phase }) => [size, phase, 0, 0])), 4))
    made.setAttribute('tint', new InstancedBufferAttribute(new Float32Array(BUTTERFLIES.flatMap((one) => color.set(one.color).toArray())), 3))
    made.instanceCount = BUTTERFLIES.length
    return made
  }, [])
  return <mesh geometry={geometry} material={butterflyMaterial} frustumCulled={false} />
}

const middle = (scale: number, y: number): PlantSpot[] => [{ at: [0, y, 0], turn: 0.7, scale }]
const oneFrangipani = () => frangipani(21), greenBush = () => bush(4), bloomingBush = () => bush(9, true), oneFern = () => fern(6), oneCarpet = () => carpet(3), arch = () => floweringArch(DOOR.half + 0.15, DOOR.high, 8)

function Plants({ make, spots }: { make: () => ReturnType<typeof bush>; spots: readonly PlantSpot[] }) {
  const { wood, leaves } = useMemo(() => make(), [make])
  if (!spots.length) return null
  return <>{wood && <Copies geometry={wood} material={surfaceMaterial} spots={spots} />}<Copies geometry={leaves} material={foliageMaterial} spots={spots} /></>
}

/** All that one sees from inside. */
function Inside({ garden }: { garden: Garden }) {
  const { kind, radius } = garden, low = useQuality() === 'low', { palms, bananas, ferns, bushes } = GROWING[kind]
  const built = useMemo(() => merge(gardenInside(garden)), [garden]), bananaPlant = useMemo(() => (bananas.length ? banana() : null), [bananas]), flowers = useMemo(() => FLOWERS[kind].filter((_, i) => !low || i % 2 === 0), [kind, low])
  // Leaves under the flowers, so that no bare earth shows
  const cover = useMemo(() => FLOWERS[kind].filter(({ at }, i) => i % (kind === 'jungle' ? 1 : 3) === 0 && at[1] < 0.6).map(({ at, turn, scale }): PlantSpot => ({ at, turn, scale: scale * 0.95 })), [kind])
  const water = useMemo(() => (kind === 'jungle' ? { pond: pondWater(), fall: waterfall() } : null), [kind]), door = useMemo((): PlantSpot[] => (kind === 'desert' ? [] : [{ at: [0, 0, radius - 0.75], turn: 0, scale: 1 }]), [kind, radius])
  return (
    <>
      <mesh geometry={built} material={surfaceMaterial} castShadow receiveShadow />
      <Plants make={coconutPalm} spots={palms} />
      {bananaPlant && <Copies geometry={bananaPlant} material={surfaceMaterial} spots={bananas} />}
      <Plants make={oneFern} spots={ferns} />
      <Plants make={kind === 'butterflies' ? bloomingBush : greenBush} spots={bushes} />
      <Plants make={oneCarpet} spots={cover} />
      <Plants make={arch} spots={door} />
      {kind === 'butterflies' && <><Plants make={oneFrangipani} spots={middle(1.15, 0.4)} /><Butterflies /></>}
      {flowers.length > 0 && <Flowers list={flowers} />}
      {water && <>
        <mesh geometry={water.pond} material={pondMaterial} />
        <mesh geometry={water.fall} material={waterfallMaterial} renderOrder={2} />
        <mesh material={mistMaterial} position={[0, 0.85, MOUND.z + 3.2]} renderOrder={2}><planeGeometry args={[3.2, 1.5]} /></mesh>
      </>}
    </>
  )
}

const gold = createSparkle(0), GOLD = ['#ffc14a', '#ffd98a', '#ffb03a']
/** Small bulbs along two rings and four ribs of the frame. */
const garland = (r: number) => bulbPoints([
  ...[0.24, 0.66].flatMap((a) => { const d = Math.cos(a * 1.57) * r + 0.1, count = Math.round(d * 7); return Array.from({ length: count }, (_, i): Bulb => ({ at: [Math.sin((i / count) * TAU) * d, Math.sin(a * 1.57) * r * RISE + SILL, Math.cos((i / count) * TAU) * d], color: GOLD[i % 3]!, turn: i / 9, size: 0.8 })) }),
  ...[20, 60, 100, 140].flatMap((degrees) => Array.from({ length: 30 }, (_, i): Bulb => { const t = ((i + 0.5) / 30) * Math.PI, a = (degrees * Math.PI) / 180, d = Math.cos(t) * (r + 0.12); return { at: [Math.cos(a) * d, SILL + Math.sin(t) * (r + 0.12) * RISE, -Math.sin(a) * d], color: GOLD[i % 3]!, turn: i / 9, size: 0.7 } })),
])

function House({ garden }: { garden: Garden }) {
  const { at, radius } = garden, inside = useRef<Group>(null), glass = useRef<Mesh>(null), whole = useRef<Group>(null)
  const made = useMemo(() => ({ glass: gardenGlass(radius), material: createHouseGlass(radius), bulbs: garland(radius) }), [radius])
  useFrame(({ camera }) => {
    const away = Math.hypot(camera.position.x - at[0], camera.position.y - at[1], camera.position.z - at[2]) - radius
    whole.current!.visible = away < VIEW.gone
    inside.current!.visible = away < VIEW.shut
    ;(glass.current!.material as typeof made.material).uniforms.uCloudy!.value = smoothstep(VIEW.open, VIEW.shut, away)
  })
  return (
    <group ref={whole} position={at}>
      <group ref={inside}><Inside garden={garden} /></group>
      <mesh ref={glass} geometry={made.glass} material={made.material} renderOrder={3} />
      <points geometry={made.bulbs} material={gold} onBeforeRender={sizeSparkle} renderOrder={4} />
    </group>
  )
}

/** The four glass houses of the island: a jungle with a waterfall, a flower garden, a desert, and one full of butterflies. */
export function Gardens() {
  return <group name={LAYER.modern}>{GARDENS.map((garden) => <House key={garden.kind} garden={garden} />)}</group>
}
