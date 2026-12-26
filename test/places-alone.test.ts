import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { expect, it } from 'vitest'

const ROOT = resolve('src/widgets/journey'), PLACES = readdirSync(ROOT, { withFileTypes: true }).filter((entry) => entry.isDirectory() && entry.name !== 'kit').map(({ name }) => name)

/** Every file of the journeys that comes along with this one. */
function reached(file: string, seen = new Set<string>()): Set<string> {
  const path = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map((end) => file + end).find((name) => { try { readFileSync(name); return true } catch { return false } })
  if (!path || seen.has(path)) return seen
  seen.add(path)
  for (const [, from] of readFileSync(path, 'utf8').matchAll(/from '(\.[^']+)'/g)) reached(join(dirname(path), from!), seen)
  return seen
}

// createLand() tells the shaders about the water as soon as it is imported: with two of them on one page the river lies in the wrong bed.
it.each(PLACES)('brings no other land along with %s', (place) => {
  const lands = [...reached(join(ROOT, place, 'index'))].filter((file) => /land\.ts$/.test(file) && !file.includes('kit'))
  expect(lands).toEqual([join(ROOT, place, 'land.ts')])
})
