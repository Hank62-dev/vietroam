import { SketchStudio } from '@/features/draw-sketches'
import { lightForDrawing } from '@/features/daylight'
import { region } from '../region'

export default function Studio() {
  return <SketchStudio sketches={region().sketches} light={lightForDrawing} />
}
