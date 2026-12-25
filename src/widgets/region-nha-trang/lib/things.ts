import { loadModels, type Model } from '@/shared/lib/model'
import { inAir } from '@/shared/nature/shaders/air'

const files = import.meta.glob<string>('../assets/things/*.glb', { eager: true, query: '?url', import: 'default' })
const wanted = new Map<string, Promise<Model[]>>()

/** An object from Poly Haven, see assets-src/README.md. */
export function loadThing(name: string): Promise<Model[]> {
  let thing = wanted.get(name)
  if (!thing) wanted.set(name, (thing = loadModels(files[`../assets/things/${name}.glb`]!).then((models) => [...models.values()].map(({ geometry, material }) => ({ geometry, material: inAir(material) })))))
  return thing
}
