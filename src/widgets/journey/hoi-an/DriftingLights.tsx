import { RiverLanterns, type Reach } from '@/features/float-lantern'

/** From the Japanese bridge down to the coconuts, clear of the piers of An Hội bridge. */
const HOAI: Reach = { from: -96, to: 100, half: 11, avoid: [-8, 8] }

export const DriftingLights = ({ low }: { low: boolean }) => <RiverLanterns reach={HOAI} count={low ? 36 : 84} />
