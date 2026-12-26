import { SketchStudio } from '@/features/draw-sketches'
import { lightForDrawing } from '@/features/daylight'
import { region } from '../region'

export default function Studio({ on }: { on: boolean }) {
  return <SketchStudio on={on} sketches={region().sketches} light={lightForDrawing} />
}
