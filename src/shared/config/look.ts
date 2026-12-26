/** People that exist as models: see scripts/assets/people.py. */
export type BodyName =
  | 'male-adult-01' | 'male-adult-09' | 'male-adult-10' | 'male-adult-14' | 'male-child-01' | 'sports-male-04' | 'wood-male-01'
  // The player in other clothes: see scripts/assets/outfits.py
  | 'traveller-beach' | 'traveller-highland' | 'traveller-hue' | 'traveller-mekong'
  // People in the dress of their region: see scripts/assets/locals.py. `shirt` and `trousers` colour the cloth.
  | 'local-ba-ba' | 'local-ba-ba-man' | 'local-ao-dai' | 'local-ao-dai-man' | 'local-hmong' | 'local-hmong-man' | 'local-ede'
  | 'female-adult-02' | 'female-adult-03' | 'female-adult-05' | 'female-adult-09' | 'female-adult-12' | 'sports-female-02'

export const isWoman = (body: BodyName) => body.includes('female') || ['local-ba-ba', 'local-ao-dai', 'local-hmong', 'local-ede'].includes(body)

/** What someone looks like. Colours are optional: without them the clothes stay as photographed. */
export interface Look {
  body: BodyName
  shirt?: string
  trousers?: string
  /** 0 as photographed, 1 after a life in the sun. */
  tan?: number
  /** A leaf hat: on the head, or hanging on the back. */
  hat?: boolean | 'back'
  /** Colour of a helmet, for whoever rides a motorbike. */
  helmet?: string
  backpack?: boolean
  /** A walking stick, tied to the backpack. */
  staff?: boolean
}
