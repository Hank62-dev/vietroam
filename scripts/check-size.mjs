// Fails when a player has to download more than the budgets in docs/ARCHITECTURE.md allow.
import { readdirSync, readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { gzipSync } from 'node:zlib'

const MB = 1024 * 1024
const COMPRESSED = new Set(['.js', '.css', '.html', '.svg'])
/** What the page waits for. Models and pictures of the scene come in afterwards, while one already looks at it or plays. */
const AWAITED = new Set([...COMPRESSED, '.woff2'])
const TITLE = ['index.html', 'src/app/App.tsx', 'src/app/Stage.tsx', 'src/widgets/region-nha-trang/index.ts'], PLAY = [...TITLE, 'src/pages/play/ui/PlayScene.tsx', 'src/pages/play/ui/PlayInterface.tsx', 'src/pages/play/ui/Studio.tsx']
const STAGES = [
  { name: 'Title screen', budget: 2 * MB, entries: TITLE, awaited: true },
  { name: 'Start playing', budget: 4 * MB, entries: PLAY, awaited: true },
  { name: 'All of Nha Trang', budget: 20 * MB, entries: PLAY, awaited: false },
]

/** Clothes of other regions are only fetched where somebody wears them. */
const NHA_TRANG = 'src/widgets/region-nha-trang', worn = readdirSync(NHA_TRANG, { recursive: true }).filter((file) => /\.tsx?$/.test(file)).map((file) => readFileSync(`${NHA_TRANG}/${file}`, 'utf8')).join('\n')
const elsewhere = (file) => { const [name] = file.match(/local-[a-z-]+?(?=-[\w-]{8}\.glb$)/) ?? []; return !!name && !worn.includes(name) }

const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))

/** Every file a chunk pulls in. Fonts exist as .woff too, but browsers only fetch the .woff2. */
function collect(key, files = new Set(['index.html'])) {
  const chunk = manifest[key]
  if (!chunk) throw new Error(`${key} is not in the build manifest`)
  if (files.has(chunk.file)) return files
  for (const file of [chunk.file, ...(chunk.css ?? []), ...(chunk.assets ?? [])]) if (extname(file) !== '.woff') files.add(file)
  for (const next of chunk.imports ?? []) collect(next, files)
  return files
}

const size = (file) => {
  const bytes = readFileSync(`dist/${file}`)
  return COMPRESSED.has(extname(file)) ? gzipSync(bytes).length : bytes.length
}

let failed = false
for (const { name, budget, entries, awaited } of STAGES) {
  const files = new Set(entries.flatMap((entry) => [...collect(entry)]).filter((file) => (awaited ? AWAITED.has(extname(file)) : !elsewhere(file))))
  const total = [...files].reduce((sum, file) => sum + size(file), 0)
  console.log(`${total > budget ? 'OVER' : 'ok  '} ${name}: ${(total / 1024).toFixed(0)} KB of ${budget / 1024} KB`)
  failed ||= total > budget
}
if (failed) process.exit(1)
