// node unpack-gear.mjs <to.glb>   the hat and the backpack of the game without compression, so that Blender can read them
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dequantize } from '@gltf-transform/functions'
import { MeshoptDecoder } from 'meshoptimizer'

await MeshoptDecoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
const document = await io.read('src/entities/character/assets/gear.glb')
await document.transform(dequantize())
for (const extension of document.getRoot().listExtensionsUsed()) if (/meshopt|quantization/i.test(extension.extensionName)) extension.dispose()
await io.write(process.argv[2], document)
