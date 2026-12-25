import { SketchStudio } from '@/features/draw-sketches'
import { lightForDrawing, nhaTrang } from '@/widgets/region-nha-trang'

export default function Studio() {
  return <SketchStudio sketches={nhaTrang.sketches} light={lightForDrawing} />
}
