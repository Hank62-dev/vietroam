import { create } from 'zustand'

export type JournalTab = 'sketches' | 'places' | 'album'

interface Session {
  /** What the player is busy with. Walking and looking around only work in 'walk'. */
  mode: 'walk' | 'photo' | 'journal' | 'reading'
  tab: JournalTab
  /** Sketch whose colours are about to appear in the journal. */
  revealing: string | null
  /** Landmark whose board is being read. */
  reading: string | null
}

const WALKING: Session = { mode: 'walk', tab: 'sketches', revealing: null, reading: null }

export const useSession = create<Session>(() => WALKING)

export const resumeWalk = () => useSession.setState({ mode: 'walk', revealing: null, reading: null })
export const openPhotoMode = () => useSession.setState({ mode: 'photo' })
export const openJournal = (tab: JournalTab = 'sketches', revealing: string | null = null) => useSession.setState({ mode: 'journal', tab, revealing })
export const readBoard = (landmarkId: string) => useSession.setState({ mode: 'reading', reading: landmarkId })
export const resetSession = () => useSession.setState(WALKING)
