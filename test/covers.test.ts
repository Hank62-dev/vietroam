import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { DESTINATIONS } from '@/shared/config/destinations'

test.each(DESTINATIONS.filter(({ open }) => open).map(({ id }) => id))('the loading screen has a page for %s', (id) => {
  for (const style of ['pencil', 'colour']) expect(existsSync(`public/covers/${id}-${style}.webp`), `${style}: node scripts/draw-covers.mjs ${id}`).toBe(true)
})
