/** Metres between two people who pass each other. */
const ROOM = 0.78
/**
 * How far from the middle of the way somebody walks who would otherwise bump into the player: past them on the side that needs
 * the smaller step, but never beyond `reach`, where the way ends. Null if there is no room to pass, and one has to wait.
 */
export function sidestep(own: number, player: number, ahead: number, reach: number): number | null {
  if (ahead < -0.7 || ahead > 3 || Math.abs(player - own) >= ROOM) return own
  const sides = [player - ROOM, player + ROOM].filter((side) => Math.abs(side) <= reach).sort((a, b) => Math.abs(a - own) - Math.abs(b - own))
  return sides[0] ?? null
}
