import { nhaTrangData } from './lib/region'
import { nhaTrangShape } from './lib/world-shape'
import { NhaTrangBay } from './ui/NhaTrangBay'

export const nhaTrang = { ...nhaTrangData, shape: nhaTrangShape, Scene: NhaTrangBay }
