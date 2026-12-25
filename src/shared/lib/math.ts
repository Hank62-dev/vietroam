export const clamp = (value: number, low: number, high: number) => Math.min(Math.max(value, low), high)

export const lerp = (from: number, to: number, share: number) => from + (to - from) * share

export function smoothstep(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Share of the way to go this frame so that an ease feels the same at any frame rate. */
export const easeShare = (rate: number, delta: number) => 1 - Math.exp(-rate * delta)
