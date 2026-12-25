// Objects from Poly Haven, made light enough for a browser. Usage: node scripts/assets/build-things.mjs
import { mkdirSync, statSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, flatten, join, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

const RAW = 'assets-src/raw/polyhaven/things', TO = 'src/widgets/region-nha-trang/assets/things'
const THINGS = [
  { from: 'plastic_monobloc_chair_01', to: 'chair', triangles: 1500, picture: 512 },
  { from: 'wooden_stool_01', to: 'stool', triangles: 1200, picture: 512 },
  { from: 'coast_rocks_01', to: 'rocks', triangles: 14000, picture: 1024 },
]

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
mkdirSync(TO, { recursive: true })
await Promise.all(THINGS.map(async ({ from, to, triangles, picture }) => {
  const document = await io.read(`${RAW}/${from}/${from}.gltf`)
  await document.transform(dedup(), flatten(), join(), weld())
  const count = document.getRoot().listMeshes().flatMap((mesh) => mesh.listPrimitives()).reduce((sum, part) => sum + part.getIndices().getCount() / 3, 0)
  await document.transform(
    simplify({ simplifier: MeshoptSimplifier, ratio: triangles / count, error: 0.02 }), prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [picture, picture], quality: 80 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  )
  await io.write(`${TO}/${to}.glb`, document)
  console.log(to, (statSync(`${TO}/${to}.glb`).size / 1024).toFixed(0), 'KB')
}))
