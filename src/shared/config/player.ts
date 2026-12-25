export const PLAYER = {
  height: 1.7,
  radius: 0.3,
  walkSpeed: 2.2,
  runSpeed: 5.5,
  jumpHeight: 1.1,
  gravity: 16,
  stepHeight: 0.35,
  maxSlopeDegrees: 48,
  /** Ground lower than this is wet sand or sea, and no place to come back to. */
  dryHeight: 0.4,
  /** With the feet deeper than this under the surface one swims. */
  swimDepth: 1.12,
  /** Depth of the feet of someone who floats. */
  floatDepth: 1.28,
  /** Nobody dives deeper. */
  deepest: 7.4,
  swimSpeed: 1.15,
  crawlSpeed: 2.1,
  /** Seconds under water with one breath. */
  breathSeconds: 32,
}
