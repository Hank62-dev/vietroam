import { haLongData } from './lib/region'
import { haLongLand } from './lib/world-shape'
import { HaLongBay } from './ui/HaLongBay'

export const haLong = { ...haLongData, shape: haLongLand.shape, Scene: HaLongBay }
