import { useLayoutEffect, useMemo, useRef } from 'react'
import { BufferAttribute, Color, Frustum, Matrix4, Object3D, PlaneGeometry, Sphere, Vector3, type BufferGeometry, type Camera, type InstancedMesh, type Material } from 'three'
import { loadModels } from '@/shared/lib/model'
import { steering } from '../lib/steering'
import { createBeamMaterial, createVehicleMaterial } from './material'
import url from './vehicles.glb?url'

export type Kind = 'bike' | 'car' | 'bus'
const KINDS = ['bike', 'car', 'bus'] as const
export const LENGTH: Record<Kind, number> = { bike: 1.9, car: 4.2, bus: 10 }, WIDTH: Record<Kind, number> = { bike: 0.8, car: 1.8, bus: 2.5 }
/** Middles of the wheels: to the right, up, and backwards. */
const WHEELS: Record<Kind, [number, number, number][]> = {
  bike: [[0, 0.285, -0.63], [0, 0.285, 0.63]],
  car: [-0.77, 0.77].flatMap((x): [number, number, number][] => [[x, 0.32, -1.3], [x, 0.32, 1.28]]),
  bus: [-1.05, 1.05].flatMap((x): [number, number, number][] => [[x, 0.48, -2.75], [x, 0.48, 2.55]]),
}
const RADIUS: Record<Kind, number> = { bike: 0.285, car: 0.32, bus: 0.48 }
/** Metres from which a lighter model will do. */
const FAR: Record<Kind, number> = { bike: 18, car: 26, bus: 45 }

const material = createVehicleMaterial(), beamMaterial = createBeamMaterial()
const beam = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5)
const part = new Matrix4(), whole = new Matrix4(), spin = new Matrix4(), front = new Matrix4(), color = new Color(), eye = new Vector3()
const sight = new Frustum(), ball = new Sphere(new Vector3(), 4)

export const loadVehicles = () => loadModels(url)

/** Shows vehicles as copies of a few models. Between begin() and settle(), each vehicle goes where `place` is. */
export function createShow() {
  const meshes = new Map<string, InstancedMesh>(), counts = new Map<string, number>(), place = new Object3D()
  let from: Camera | undefined
  const add = (name: string, matrix: Matrix4, coat?: string) => {
    const mesh = meshes.get(name), i = counts.get(name) ?? 0
    if (!mesh) return
    mesh.setMatrixAt(i, matrix)
    if (coat) mesh.setColorAt(i, color.set(coat))
    counts.set(name, i + 1)
  }
  return {
    place,
    keep: (name: string) => (mesh: InstancedMesh | null) => { if (mesh) meshes.set(name, mesh); else meshes.delete(name) },
    begin(camera: Camera) {
      from = camera
      counts.clear()
      sight.setFromProjectionMatrix(whole.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    },
    vehicle(kind: Kind, coat: string, rolled: number, lit: boolean, steer = 0) {
      place.updateMatrix()
      const away = eye.copy(from!.position).distanceTo(place.position)
      ball.center.copy(place.position)
      if (away > 24 && !sight.intersectsSphere(ball)) return            // near ones still throw a shadow into the picture
      add(away < FAR[kind] ? kind : `${kind}-far`, place.matrix, coat)
      if (away < FAR[kind]) for (const [i, [wx, wy, wz]] of WHEELS[kind].entries()) {
        whole.copy(place.matrix)
        if (kind === 'bike' && i === 0) add('bike-front', whole.multiply(steering(steer, front)), coat)
        add(`${kind}-wheel`, whole.multiply(part.makeTranslation(wx, wy, wz)).multiply(spin.makeRotationX(-rolled / RADIUS[kind])))
      }
      if (lit && away < 120) add('beam', whole.multiplyMatrices(place.matrix, part.makeScale(kind === 'bike' ? 3.4 : 6, 1, kind === 'bike' ? 8 : 13).setPosition(0, 0.03, -LENGTH[kind] / 2 + 0.2)))
    },
    /** Draws only as many copies as were placed. */
    settle() {
      for (const [name, mesh] of meshes) {
        mesh.count = counts.get(name) ?? 0
        mesh.instanceMatrix.needsUpdate = true
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      }
    },
  }
}
export type Show = ReturnType<typeof createShow>

/** Some of the vehicles as copies of one model. */
function Fleet({ show, name, geometry, size, skin = material, shadow = true }: { show: Show; name: string; geometry: BufferGeometry; size: number; skin?: Material; shadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    // The colours have to be there before the first picture, or the shader is made without them.
    for (let i = 0; i < size; i++) mesh.current!.setColorAt(i, color.set('#ffffff'))
    mesh.current!.count = 0
    const keep = show.keep(name)
    keep(mesh.current)
    return () => keep(null)
  }, [show, name, size])
  return <instancedMesh ref={mesh} args={[geometry, skin, size]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />
}

/** Colours come packed with an alpha that is not needed. */
function grey(geometry: BufferGeometry) {
  const colours = geometry.getAttribute('color')
  if (colours.itemSize === 3) return geometry
  const out = new Float32Array(colours.count * 3)
  for (let i = 0; i < colours.count; i++) { out[i * 3] = colours.getX(i); out[i * 3 + 1] = colours.getY(i); out[i * 3 + 2] = colours.getZ(i) }
  return geometry.setAttribute('color', new BufferAttribute(out, 3))
}

/** Room for `most` vehicles of each kind. */
export function VehicleModels({ show, models, most: { bike, car, bus } }: { show: Show; models: Awaited<ReturnType<typeof loadVehicles>>; most: Record<Kind, number> }) {
  const slots = useMemo(() => KINDS.map((kind) => [kind, { bike, car, bus }[kind]] as const).filter(([, size]) => size > 0).flatMap(([kind, size]) => [{ name: kind as string, size, shadow: true }, { name: `${kind}-far`, size, shadow: true }, { name: `${kind}-wheel`, size: size * WHEELS[kind].length, shadow: false }, ...(kind === 'bike' ? [{ name: 'bike-front', size, shadow: true }] : [])].map((slot) => ({ ...slot, geometry: grey(models.get(slot.name)!.geometry) }))), [models, bike, car, bus])
  return (
    <>
      {slots.map(({ name, size, geometry, shadow }) => <Fleet key={name} show={show} name={name} geometry={geometry} size={size} shadow={shadow} />)}
      <Fleet show={show} name="beam" geometry={beam} size={bike + car + bus} skin={beamMaterial} shadow={false} />
    </>
  )
}
