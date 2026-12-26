import { clamp, smoothstep } from '@/shared/lib/math'
import type { Edge } from '@/shared/lib/world'

/** Cells along each side of a place, and of what is kept of it between visits. */
export const CELLS = 128
const KEPT = 64, STEP = CELLS / KEPT
/** Metres over which the colour thins out. */
const SOFT = 16
/** Metres per second at which it runs. */
const FLOW = 26

/** Colour that is still running outwards. */
interface Bloom { x: number; z: number; radius: number; now: number }

/** Which parts of a place have got their colours back: 0 is a pencil drawing, 255 is the real thing. */
export function createCover({ x: [x0, x1], z: [z0, z1] }: Edge) {
  const cells = new Uint8Array(CELLS * CELLS), wide = (x1 - x0) / CELLS, deep = (z1 - z0) / CELLS
  let blooms: Bloom[] = []

  function fill({ x, z, now }: Bloom, most: number) {
    const reach = now + SOFT, i0 = Math.max(Math.floor((x - reach - x0) / wide), 0), i1 = Math.min(Math.ceil((x + reach - x0) / wide), CELLS - 1), k0 = Math.max(Math.floor((z - reach - z0) / deep), 0), k1 = Math.min(Math.ceil((z + reach - z0) / deep), CELLS - 1)
    let changed = false
    for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
      const away = Math.hypot(x0 + (i + 0.5) * wide - x, z0 + (k + 0.5) * deep - z), wet = Math.round(255 * most * (1 - smoothstep(now - SOFT, now + SOFT * 0.2, away))), at = k * CELLS + i
      if (wet > cells[at]!) { cells[at] = wet; changed = true }
    }
    return changed
  }

  return {
    cells,
    /** Lets colour run from here, `from` metres at once and the rest little by little. */
    paint(x: number, z: number, radius: number, from = 0) { blooms.push({ x, z, radius, now: Math.min(from, radius) }) },
    /** Returns whether anything has changed. */
    step(delta: number) {
      let changed = false
      for (const bloom of blooms) {
        const left = bloom.radius - bloom.now
        bloom.now = Math.min(bloom.now + FLOW * delta * clamp(left / 24, 0.12, Math.max(bloom.radius / 90, 1)), bloom.radius)
        changed = fill(bloom, 1) || changed
      }
      blooms = blooms.filter(({ now, radius }) => now < radius)
      return changed
    },
    /** 0 to 1, of the cells that count. */
    share(counts: (x: number, z: number) => boolean) {
      let all = 0, done = 0
      for (let k = 0; k < CELLS; k += 2) for (let i = 0; i < CELLS; i += 2) if (counts(x0 + (i + 0.5) * wide, z0 + (k + 0.5) * deep)) { all++; if (cells[k * CELLS + i]! > 127) done++ }
      return all ? done / all : 0
    },
    /** One bit for four cells. */
    keep() {
      const bytes = new Uint8Array((KEPT * KEPT) / 8)
      for (let k = 0; k < KEPT; k++) for (let i = 0; i < KEPT; i++) if (cells[k * STEP * CELLS + i * STEP]! > 127) { const bit = k * KEPT + i; bytes[bit >> 3]! |= 1 << (bit & 7) }
      return btoa(String.fromCharCode(...bytes))
    },
    recall(kept: string) {
      let text = ''
      try { text = atob(kept) } catch { return }
      if (text.length !== (KEPT * KEPT) / 8) return
      const on = (i: number, k: number) => { const bit = clamp(k, 0, KEPT - 1) * KEPT + clamp(i, 0, KEPT - 1); return (text.charCodeAt(bit >> 3) >> (bit & 7)) & 1 }
      // Soft edges again, from the neighbours.
      for (let k = 0; k < CELLS; k++) for (let i = 0; i < CELLS; i++) {
        const u = (i + 0.5) / STEP - 0.5, v = (k + 0.5) / STEP - 0.5, iu = Math.floor(u), kv = Math.floor(v), fu = u - iu, fv = v - kv
        const wet = (on(iu, kv) * (1 - fu) + on(iu + 1, kv) * fu) * (1 - fv) + (on(iu, kv + 1) * (1 - fu) + on(iu + 1, kv + 1) * fu) * fv
        cells[k * CELLS + i] = Math.max(cells[k * CELLS + i]!, Math.round(wet * 255))
      }
    },
  }
}
export type Cover = ReturnType<typeof createCover>
