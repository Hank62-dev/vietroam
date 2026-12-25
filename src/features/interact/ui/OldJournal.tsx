import { useMemo } from 'react'
import { useProgress } from '@/entities/progress'
import { LAYER } from '@/shared/config/scene'
import { box, merge } from '@/shared/lib/mesh-kit'
import type { Vec3 } from '@/shared/lib/world'
import { surfaceMaterial } from '@/shared/nature/shaders/surface'

/** Grandfather's sketchbook on the crate, until somebody takes it along. */
export function OldJournal({ at: [x, y, z] }: { at: Vec3 }) {
  const taken = useProgress((state) => state.save.hasJournal)
  const book = useMemo(() => merge([
    box(0.36, 0.022, 0.27, '#7c4a26', { at: [0, 0.011, 0] }), box(0.34, 0.045, 0.25, '#f3e6c6', { at: [0.006, 0.044, 0] }), box(0.36, 0.022, 0.27, '#8a5530', { at: [0, 0.078, 0] }), box(0.03, 0.09, 0.27, '#6b3d1f', { at: [-0.18, 0.045, 0] }),
    // A ribbon around it, a loose sheet inside, and a pencil on top
    box(0.03, 0.096, 0.276, '#b3261e', { at: [0.1, 0.045, 0] }), box(0.2, 0.004, 0.2, '#fff8e4', { at: [0.1, 0.05, 0.06], turn: [0, 0.2, 0] }), box(0.2, 0.014, 0.014, '#d9a441', { at: [-0.04, 0.096, 0.02], turn: [0, 0.5, 0] }),
  ]), [])
  return <mesh name={LAYER.guides} visible={!taken} geometry={book} material={surfaceMaterial} position={[x, y + 0.47, z]} rotation-y={0.45} scale={1.25} castShadow />
}
