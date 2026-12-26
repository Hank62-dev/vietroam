import type { BufferGeometry } from 'three'
import type { Block } from '@/shared/lib/world'

/** What counts as a column, a post or a pole: metres across and high. Thinner things bend or swing, wider ones may have a doorway in them. */
const POST = { thin: 0.075, thick: 0.9, high: 1.2, leans: 0.12 }

/** Finds the columns among the pieces of a building, so that nobody walks through what looks like wood or stone. */
export function postsOf(pieces: readonly BufferGeometry[]): Block[] {
  const posts: Block[] = []
  for (const piece of pieces) {
    piece.computeBoundingBox()
    const { min, max } = piece.boundingBox!, w = max.x - min.x, h = max.y - min.y, d = max.z - min.z
    if (h < POST.high || Math.min(w, d) < POST.thin || Math.max(w, d) > POST.thick) continue
    // A strut that leans has its foot at one side of the space it takes up, and its head at the other.
    const at = piece.getAttribute('position'), low = [0, 0, 0], high = [0, 0, 0]
    for (let i = 0; i < at.count; i++) {
      const y = at.getY(i), end = y < min.y + h * 0.15 ? low : y > max.y - h * 0.15 ? high : null
      if (end) { end[0]! += at.getX(i); end[1]! += at.getZ(i); end[2]! += 1 }
    }
    if (!low[2] || !high[2] || Math.hypot(low[0]! / low[2]! - high[0]! / high[2]!, low[1]! / low[2]! - high[1]! / high[2]!) > POST.leans + h * 0.03) continue
    const round = Math.abs(w - d) < 0.04
    posts.push({ shape: round ? 'cylinder' : 'box', position: [(min.x + max.x) / 2, min.y, (min.z + max.z) / 2], size: [w, h, d], color: '#000000', hidden: true })
  }
  return posts
}
