import { pavedShape } from './lib/paved'
import { nhaTrangData } from './lib/region'
import { NhaTrangBay } from './ui/NhaTrangBay'

export const nhaTrang = { ...nhaTrangData, shape: pavedShape, Scene: NhaTrangBay }
