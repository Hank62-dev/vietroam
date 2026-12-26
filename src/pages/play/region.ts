import type { ComponentType } from 'react'
import type { Food } from '@/entities/food'
import type { Interactable } from '@/entities/interactable'
import type { Hammock } from '@/entities/item'
import type { Landmark } from '@/entities/landmark'
import type { Npc } from '@/entities/npc'
import type { Seat, Travel } from '@/entities/player'
import type { Quest } from '@/entities/quest'
import type { Sketch } from '@/entities/sketch'
import type { Task } from '@/entities/task'
import type { RidePanel } from '@/features/ride-cable-car'
import { PLACES } from '@/widgets/journey'
import { DESTINATIONS } from '@/shared/config/destinations'
import type { SoundMap, Spot, Vec3, WorldShape } from '@/shared/lib/world'

/** Everything the game needs to know about a destination. Each comes from its own widget and is only fetched when somebody goes there. */
export interface Region {
  id: string
  name: string
  /** What the picture shows, for those who cannot see it. */
  view: string
  /** The camera of the title screen, and what it looks at. */
  title: { home: Vec3; look: Vec3 }
  /** What there is to see: sky, sea, land and everything on it. */
  Scene: ComponentType
  shape: WorldShape
  spots: Spot[]
  landmarks: Landmark[]
  sketches: Sketch[]
  /** Whom to help before each of them can be found. */
  tasks: Task[]
  foods: Food[]
  people: Npc[]
  quest: Quest
  /** What to do at each step of the story, in one sentence. */
  goals: { meet: string; back: string; done: string }
  /** The flight in at the start of the story: where the camera is, and what it looks at. It ends behind the player. */
  arrival?: { seconds: number; path: [Vec3, Vec3][] }
  /** Things that can be used from the start. */
  targets: Interactable[]
  sketchSpot: (sketch: Sketch) => Interactable
  benches: Seat[]
  /** The chair where a dish is eaten. */
  mealSeat: (foodId: string) => Seat
  /** Where the sailing boat calls. */
  boat?: { stops: { name: string }[]; rail?: boolean }
  cable?: { platforms: Parameters<typeof RidePanel>[0]['platforms'] }
  /** Where the player's motorbike waits at the start, if there are roads. */
  bike?: { position: Vec3; yaw: number }
  canDrive: (x: number, z: number) => boolean
  onSand: (x: number, z: number) => boolean
  /** Land, as opposed to water. Only land counts when the page is coloured in. */
  isLand: (x: number, z: number) => boolean
  hammockAt: (x: number, z: number) => Hammock | null
  /** Out at sea, where someone has to come and help, and where they bring the player. */
  lost: (x: number, y: number, z: number) => boolean
  refuge: (x: number, y: number, z: number) => Travel
  swell: (x: number, z: number, time: number) => number
  sounds: SoundMap
}

const REGIONS: Record<string, () => Promise<Region>> = {
  ...PLACES,
  'ha-long': async () => (await import('@/widgets/region-ha-long')).haLong,
  'nha-trang': async () => (await import('@/widgets/region-nha-trang')).nhaTrang,
}
/** Where the story begins. */
export const HOME = 'nha-trang'
const CHOICE = 'vietroam.region', ARRIVING = 'vietroam.arriving'

let current: Region | undefined

/** The browser may refuse to remember anything. */
const remember = (store: () => Storage, key: string, value: string) => { try { store().setItem(key, value) } catch { /* then the journey starts at home */ } }
const recall = (store: () => Storage, key: string) => { try { return store().getItem(key) } catch { return null } }

/** Where the page opens: the destination chosen last. */
export function chosenRegion(): { id: string; name: string; province: string } {
  const chosen = recall(() => localStorage, CHOICE)
  return DESTINATIONS.find(({ id }) => id === (chosen && chosen in REGIONS ? chosen : HOME))!
}

export async function loadRegion(): Promise<Region> {
  current = await REGIONS[chosenRegion().id]!()
  return current
}

/** The destination of this visit. There is only one until the page is loaded again. */
export function region(): Region {
  if (!current) throw new Error('No region has been loaded')
  return current
}

/** Goes to another destination. The page starts anew, so that nothing of the last place stays in the memory of a phone. */
export function travelTo(id: string) {
  remember(() => localStorage, CHOICE, id)
  remember(() => sessionStorage, ARRIVING, id)
  location.reload()
}

const arriving = recall(() => sessionStorage, ARRIVING) === chosenRegion().id
try { sessionStorage.removeItem(ARRIVING) } catch { /* nothing was stored either */ }
/** Whether the player has just set out for this place, and need not see the title again. */
export const justArrived = () => arriving
