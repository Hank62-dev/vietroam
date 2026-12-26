import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { hold } from './readiness'

/** Milliseconds of work in one frame. Whatever moves on the screen meanwhile keeps moving. */
const SLICE = 24

/** Does many small jobs a few per frame and gives back what they have made so far. The first picture waits for all of them. */
export function useGradually<T>(jobs: readonly (() => T)[]): readonly T[] {
  const [made, setMade] = useState<{ of: readonly (() => T)[]; things: readonly T[] }>({ of: jobs, things: [] }), things = made.of === jobs ? made.things : [], left = things.length < jobs.length
  useEffect(() => (left ? hold() : undefined), [left])
  useFrame(() => {
    if (!left) return
    const until = performance.now() + SLICE, more = [...things]
    while (more.length < jobs.length && performance.now() < until) more.push(jobs[more.length]!())
    setMade({ of: jobs, things: more })
  })
  return things
}
