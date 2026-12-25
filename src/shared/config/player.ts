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
  /** Feet deeper than this under the sea: the player is taken back to dry land. */
  drownDepth: 1,
}
