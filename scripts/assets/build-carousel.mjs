// Packs the output of carousel.py. Usage: node scripts/assets/build-carousel.mjs <folder with carousel.glb>
import { statSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt, prune, weld } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'

await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }), to = 'src/widgets/region-nha-trang/assets/things/carousel.glb'
const document = await io.read(`${process.argv[2]}/carousel.glb`)
await document.transform(prune({ keepAttributes: true }), weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }))
await io.write(to, document)
console.log(to, (statSync(to).size / 1024).toFixed(0), 'KB')
