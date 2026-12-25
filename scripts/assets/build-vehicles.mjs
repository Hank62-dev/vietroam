// Packs the output of vehicles.py. Usage: node scripts/assets/build-vehicles.mjs <folder with vehicles.glb>
import { mkdirSync, statSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt, prune, weld } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'

await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
/** The helmet belongs to the people. */
for (const [to, keep] of [['src/widgets/region-nha-trang/assets/things/vehicles.glb', (name) => name !== 'helmet'], ['src/entities/character/assets/helmet.glb', (name) => name === 'helmet']]) {
  mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true })
  const document = await io.read(`${process.argv[2]}/vehicles.glb`)
  for (const node of document.getRoot().listNodes()) if (!keep(node.getName())) { node.getMesh()?.dispose(); node.dispose() }
  await document.transform(prune({ keepAttributes: true }), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
  await io.write(to, document)
  console.log(to, (statSync(to).size / 1024).toFixed(0), 'KB')
}
