import { expect, it } from 'vitest'
import { land } from '@/widgets/journey/sa-pa/land'
import { ribbon } from '@/widgets/journey/kit/ways'

it('shows a path from above, whichever way it runs', () => {
  for (const end of [[10, 0, 0], [-10, 0, 0], [0, 0, 10], [0, 0, -10]] as const) {
    const normal = ribbon([[0, 0, 0], [...end]], 3, '#888888', 'paving').getAttribute('normal')
    expect(normal.getY(0), `towards ${end.join()}`).toBeCloseTo(1)
  }
})

it('shows the land far around from above', () => {
  const far = land.around(), at = far.getAttribute('position'), normal = far.getAttribute('normal')
  for (let i = 0; i < at.count; i++) expect(normal.getY(i), `at ${at.getX(i).toFixed()}, ${at.getZ(i).toFixed()}`).toBeGreaterThan(0)
})
