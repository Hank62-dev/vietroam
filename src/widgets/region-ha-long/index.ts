import { pavedShape } from './lib/paved'
import { haLongData } from './lib/region'
import { HaLongBay } from './ui/HaLongBay'

export const haLong = { ...haLongData, shape: pavedShape, Scene: HaLongBay }
