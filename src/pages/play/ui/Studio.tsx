import { SketchStudio } from '@/features/draw-sketches'
import { nhaTrang } from '@/widgets/region-nha-trang'

export default function Studio() {
  return <SketchStudio sketches={nhaTrang.sketches} />
}
