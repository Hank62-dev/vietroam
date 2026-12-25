import { create } from 'zustand'

export interface DebugReading { fps: number; worstMs: number; calls: number; triangles: number; dpr: number; place: string }

export const useDebugStore = create<{ reading: DebugReading | null }>(() => ({ reading: null }))
