import { create } from 'zustand'

export type JournalTab = 'sketches' | 'places' | 'food' | 'album' | 'letter' | 'map'

interface Session {
  /** What the player is busy with. Walking and looking around only work in 'walk'. */
  mode: 'arriving' | 'walk' | 'photo' | 'journal' | 'reading' | 'talking' | 'tasting' | 'resting' | 'bag' | 'map' | 'paused'
  /** Id of the landmark being read about, the person being talked to, or the dish being eaten. */
  subject: string | null
  tab: JournalTab
  /** What is about to appear in the journal: the colours of a sketch, or the stamp of a destination. */
  revealing: string | null
}

const WALKING: Session = { mode: 'walk', subject: null, tab: 'sketches', revealing: null }

export const useSession = create<Session>(() => WALKING)

export const resumeWalk = () => useSession.setState({ mode: 'walk', subject: null, revealing: null })
export const openPhotoMode = () => useSession.setState({ mode: 'photo' })
export const openJournal = (tab: JournalTab = 'sketches', revealing: string | null = null) => useSession.setState({ mode: 'journal', tab, revealing })
export const openSubject = (mode: 'reading' | 'talking' | 'tasting', subject: string) => useSession.setState({ mode, subject })
export const openRest = () => useSession.setState({ mode: 'resting' })
export const openBag = () => useSession.setState({ mode: 'bag' })
export const openMap = () => useSession.setState({ mode: 'map' })
/** The opening flight. */
export const arrive = () => useSession.setState({ ...WALKING, mode: 'arriving' })
export const pause = () => useSession.setState({ mode: 'paused' })
/** Who is speaking just now, and since when. Read every frame by the bodies, which is why nothing is told about a change. */
export const speech = { who: null as 'me' | 'them' | null, first: false, since: 0 }
export const resetSession = () => useSession.setState(WALKING)
