import { useMemo } from 'react'
import { withDetail } from '@/shared/lib/detail'
import { useGradually } from '@/shared/lib/gradually'
import { strips } from '@/shared/lib/mesh-kit'
import type { Part } from './lib/parts'
import { surfaceMaterial } from './shaders/surface'

/** Long rows of things are cut into lengths of this many metres. */
const STRIP = 110

/** Either the old things or the `modern` ones, which the drawings leave out. */
export function Parts({ of, modern = false }: { of: readonly Part[]; modern?: boolean }) {
  const jobs = useMemo(() => of.filter((part) => part.modern === modern).map(({ id, build, buildFar, reach }) => () =>
    // A thing with a stand-in stays whole, so that both always change places together.
    (buildFar ? [withDetail(id, build(), buildFar(), surfaceMaterial, reach)] : strips(build(), STRIP).map((near, i) => withDetail(`${id} ${i}`, near, null, surfaceMaterial, reach)))), [of, modern])
  return useGradually(jobs).flat().map((part) => <primitive key={part.name} object={part} />)
}
