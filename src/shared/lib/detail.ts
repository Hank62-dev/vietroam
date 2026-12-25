import { LOD, Mesh, Object3D, Vector3, type BufferGeometry, type Material } from 'three'

/**
 * A thing that is drawn in full only within `reach` metres of the camera, and as `far` (or not at all) beyond.
 * Every camera decides for itself, so a picture taken from somewhere else is never missing anything.
 */
export function withDetail(name: string, near: BufferGeometry, far: BufferGeometry | null, material: Material, reach: number): LOD {
  const { center } = near.boundingSphere ?? (near.computeBoundingSphere(), near.boundingSphere!), lod = new LOD(), away = new Vector3().copy(center).negate()
  const level = (geometry: BufferGeometry | null, shadows: boolean) => {
    if (!geometry) return new Object3D()
    const mesh = new Mesh(geometry, material)
    mesh.position.copy(away)                                        // the distance is measured from the middle of the thing
    mesh.castShadow = mesh.receiveShadow = shadows
    return mesh
  }
  lod.name = name
  lod.position.copy(center)
  lod.addLevel(level(near, true), 0)
  lod.addLevel(level(far, false), reach + near.boundingSphere!.radius, 0.03)
  return lod
}
