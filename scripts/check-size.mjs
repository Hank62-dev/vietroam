// Fails when what a player downloads before seeing the title screen is over budget (docs/ARCHITECTURE.md).
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

const BUDGET = 2 * 1024 * 1024
const COMPRESSED = new Set(['.js', '.css', '.html', '.svg'])

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => {
    const path = join(entry.parentPath, entry.name)
    const bytes = readFileSync(path)
    return { path, size: COMPRESSED.has(extname(path)) ? gzipSync(bytes).length : bytes.length }
  })
  .sort((a, b) => b.size - a.size)

const total = files.reduce((sum, file) => sum + file.size, 0)
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`

for (const file of files.slice(0, 8)) console.log(kb(file.size).padStart(10), file.path)
console.log(`Total ${kb(total)} of ${kb(BUDGET)}`)
if (total > BUDGET) process.exit(1)
