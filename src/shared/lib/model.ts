import { BufferAttribute, Mesh, type BufferGeometry, type MeshStandardMaterial } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export interface Model { geometry: BufferGeometry; material: MeshStandardMaterial }

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), wanted = new Map<string, Promise<Map<string, Model>>>()

/** Every mesh of a file by its name, in metres and ready to be repeated. Asking twice loads once. */
export function loadModels(url: string): Promise<Map<string, Model>> {
  let file = wanted.get(url)
  if (!file) {
    file = loader.loadAsync(url).then(({ scene }) => {
      const models = new Map<string, Model>()
      scene.updateMatrixWorld(true)
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return
        // Packed whole numbers cannot hold metres, so the corner points are written out again.
        const geometry = (object.geometry as BufferGeometry).clone(), position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal')
        geometry.setAttribute('position', unpack(position))
        if (normal) geometry.setAttribute('normal', unpack(normal))
        geometry.applyMatrix4(object.matrixWorld)
        models.set(object.name, { geometry, material: object.material as MeshStandardMaterial })
      })
      return models
    })
    wanted.set(url, file)
  }
  return file
}

type Points = ReturnType<BufferGeometry['getAttribute']>
function unpack(points: Points) {
  const out = new Float32Array(points.count * 3)
  for (let i = 0; i < points.count; i++) { out[i * 3] = points.getX(i); out[i * 3 + 1] = points.getY(i); out[i * 3 + 2] = points.getZ(i) }
  return new BufferAttribute(out, 3)
}
