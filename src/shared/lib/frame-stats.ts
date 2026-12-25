export interface FrameStats { fps: number; worstMs: number }

/** Collects frame times and reports once per window, so that the readout does not update every frame. */
export function createFrameMeter(windowSeconds = 0.5) {
  let frames = 0, time = 0, worst = 0
  return (delta: number): FrameStats | null => {
    frames++
    time += delta
    worst = Math.max(worst, delta)
    if (time < windowSeconds) return null
    const stats = { fps: Math.round(frames / time), worstMs: Math.round(worst * 1000) }
    frames = time = worst = 0
    return stats
  }
}
