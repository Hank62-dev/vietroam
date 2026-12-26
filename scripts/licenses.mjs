// Writes public/licenses.txt: what others have made and the game brings along. Run it after changing the dependencies.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

const FILE = 'public/licenses.txt', MARK = '\nFonts and libraries\n', { dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
const byHand = readFileSync(FILE, 'utf8').split(MARK)[0].trimEnd()
const parts = Object.keys(dependencies).sort().map((name) => {
  const folder = `node_modules/${name}`, { license, homepage, repository } = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8')), file = readdirSync(folder).find((one) => /^licen[cs]e/i.test(one))
  const source = homepage ?? (typeof repository === 'string' ? repository : repository?.url) ?? ''
  return `${name} (${license}) ${source}\n${file && existsSync(`${folder}/${file}`) ? `\n${readFileSync(`${folder}/${file}`, 'utf8').trim()}\n` : ''}`
})
writeFileSync(FILE, `${byHand}\n${MARK}\n${parts.join(`\n${'-'.repeat(72)}\n\n`)}`)
