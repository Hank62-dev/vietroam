import type { ComponentType } from 'react'
import type { BufferGeometry } from 'three'
import type { Food } from '@/entities/food'
import type { Interactable } from '@/entities/interactable'
import type { Hammock } from '@/entities/item'
import type { Landmark } from '@/entities/landmark'
import type { Line, Npc } from '@/entities/npc'
import type { Seat } from '@/entities/player'
import type { Sketch } from '@/entities/sketch'
import type { Task } from '@/entities/task'
import type { Pool } from '@/features/daylight'
import type { Stander, Table } from '@/features/locals'
import type { Shower } from '@/shared/nature/lib/rain'
import type { Stop } from '@/features/ride-boat'
import type { Look } from '@/shared/config/look'
import type { Hours } from '@/shared/lib/hours'
import type { Flock } from '@/shared/nature/Birds'
import type { KiteSpot } from '@/shared/nature/Kites'
import type { Block, Ground, SoundMap, Spot, Vec3 } from '@/shared/lib/world'
import type { PlantSpot } from '@/shared/nature/Copies'
import type { Blades } from '@/shared/nature/Grass'
import type { Stone } from '@/shared/nature/Karst'
import type { Part } from '@/shared/nature/lib/parts'
import type { Lamp } from '@/shared/nature/lib/place-map'
import type { Tree } from '@/shared/nature/lib/scatter'
import type { Plant } from '@/shared/nature/models/foliage'
import type { Lantern } from '@/shared/nature/PaperLanterns'
import type { Sign } from '@/shared/nature/Signs'
import type { Vessel } from './fleet'
import type { Land } from './land'
import type { Road } from './roads'

/** A motorbike that nobody rides. */
export interface Parked { at: Vec3; yaw: number; paint: string }

/** People who walk up and down a way. */
export interface Walk { points: Vec3[]; /** How many. */ count: number; seed: number; hours?: Hours; /** Metres to the side of the line. */ wide?: number; look?: Partial<Look> }

/** Everything one can see. */
/** Somebody on a bench of a vehicle; `turn` 0 looks ahead. */
export interface Guest { at: Vec3; turn: number }

export interface Stage {
  land: Land
  blocks: Block[]
  parts: Part[]
  /** Mist in the valley by the hour: light lost per metre at the bottom. */
  mist?: (hour: number) => number
  /** When it rains. */
  showers?: readonly Shower[]
  /** Meshes to stand on besides the ground. */
  grounds?: () => Ground[]
  /** `trunk`: how thick the trees are, in metres from the middle; whatever has none can be walked through. */
  plants?: { make: () => Plant; spots: readonly PlantSpot[]; trunk?: number }[]
  woods?: readonly Tree[][]
  /** The woods are pines. */
  pines?: boolean
  /** Where blades of grass grow. */
  grass?: (x: number, z: number) => boolean
  /** Rice and other things that grow there instead. */
  blades?: Blades
  karst?: { near: readonly Stone[]; far: readonly Stone[] }
  tables?: readonly Table[]
  signs?: readonly Sign[]
  lanterns?: readonly Lantern[]
  lamps?: readonly Lamp[]
  pools?: readonly Pool[]
  standers?: readonly Stander[]
  walks?: readonly Walk[]
  traffic?: { roads: readonly Road[]; parked?: readonly Parked[] }
  boats?: {
    models: Record<string, () => BufferGeometry[]>
    fleet: readonly Vessel[]
    /** Boats like these were already there in grandfather's day: he draws them too, without the people of today. */
    old?: boolean
    /** The boat the player can ride. */
    ferry?: { way: readonly (readonly [x: number, z: number])[]; stops: readonly Stop[]; kind: string; half: readonly [number, number]; seat: Vec3; pace: number; /** Others who sit there and come along. */ guests?: readonly Guest[]; /** Whoever steers or rows. */ crew?: { at: Vec3; look: Look; act: 'scull' | 'breathe'; turn?: number }; /** A train instead of a boat: the rails, and the cars in front of the one with the player, by the name of their model. */ rail?: { height: (x: number, z: number) => number; cars: readonly { ahead: number; kind: string; guests?: readonly Guest[] }[]; /** Comes out of the first of them. */ Steam?: ComponentType } }
  }
  /** Lamps the water mirrors. */
  glints?: readonly { at: Vec3; paint?: Vec3 }[]
  /** Whatever only this place has. */
  birds?: Flock[]
  /** Where kites are flown in the afternoon. The children belong to the standers. */
  kites?: KiteSpot[]
  Old?: ComponentType
  Modern?: ComponentType<{ low: boolean }>
}

export interface Guide {
  npc: Omit<Npc, 'lines'>
  /** One for each sketch, by id. */
  hints: Record<string, string>
  /** At the first meeting, before and after the hints. */
  first: Line[]
  after: Line[]
  /** When all sketches are done, before the stamp is handed over. */
  finish: Line[]
  /** From then on. */
  later: Line[]
}

export interface PlacePlan {
  id: string
  name: string
  view: string
  title: { home: Vec3; look: Vec3 }
  goals: { meet: string; back: string; done: string }
  arrival: { seconds: number; path: [Vec3, Vec3][] }
  stage: Stage
  spots: Spot[]
  landmarks: Landmark[]
  /** Where the board of each landmark stands. */
  boards: Record<string, { at: Vec3; turn: number }>
  sketches: Sketch[]
  /** Whom to help before each of them can be found. */
  tasks?: Task[]
  foods: Food[]
  /** Stalls, shops and whatever else can be used. */
  counters: Interactable[]
  guide: Guide
  /** Sellers and others who are busy, or have a word to say. */
  people: Npc[]
  benches: { at: Vec3; yaw: number; /** Somebody already sits there. */ taken?: boolean }[]
  onSand?: (x: number, z: number) => boolean
  hammockAt?: (x: number, z: number) => Hammock | null
  lost: (x: number, y: number, z: number) => boolean
  sounds: Partial<SoundMap>
  bike?: { position: Vec3; yaw: number }
  canDrive?: (x: number, z: number) => boolean
  seats?: Seat[]
}
