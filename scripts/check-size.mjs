// Fails when a player has to download more than the budgets in docs/ARCHITECTURE.md allow.
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { gzipSync } from 'node:zlib'

const MB = 1024 * 1024
const COMPRESSED = new Set(['.js', '.css', '.html', '.svg'])
const STAGES = [
  { name: 'Title screen', budget: 2 * MB, entries: ['index.html', 'src/app/App.tsx', 'src/app/Stage.tsx'] },
  { name: 'Start playing', budget: 10 * MB, entries: ['index.html', 'src/app/App.tsx', 'src/app/Stage.tsx', 'src/pages/play/ui/PlayScene.tsx', 'src/pages/play/ui/PlayInterface.tsx', 'src/pages/play/ui/Studio.tsx'] },
]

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
for (const { name, budget, entries } of STAGES) {
  const files = new Set(entries.flatMap((entry) => [...collect(entry)]))
  const total = [...files].reduce((sum, file) => sum + size(file), 0)
  console.log(`${total > budget ? 'OVER' : 'ok  '} ${name}: ${(total / 1024).toFixed(0)} KB of ${budget / 1024} KB`)
  failed ||= total > budget
}
if (failed) process.exit(1)
