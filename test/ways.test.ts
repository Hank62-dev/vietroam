import { expect, it } from 'vitest'
import { ribbon } from '@/widgets/journey/kit/ways'

it('shows a path from above, whichever way it runs', () => {
  for (const end of [[10, 0, 0], [-10, 0, 0], [0, 0, 10], [0, 0, -10]] as const) {
    const normal = ribbon([[0, 0, 0], [...end]], 3, '#888888', 'paving').getAttribute('normal')
    expect(normal.getY(0), `towards ${end.join()}`).toBeCloseTo(1)
  }
})
