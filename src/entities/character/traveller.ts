import type { Look } from '@/shared/config/look'
import { t } from '@/shared/i18n'

export type OutfitId = 'traveller' | 'beach' | 'highland' | 'hue' | 'mekong'

export interface Outfit {
  id: OutfitId
  name: string
  /** The part of the country it is made for. */
  region: string
  pieces: string[]
  look: Look
}

const HELMET = '#e8e4d8'
/** What the player can wear, after the costume sheets. The first one is what the journey begins with. */
export const OUTFITS: readonly Outfit[] = [
  { id: 'traveller', name: t('Đồ đi đường'), region: t('Đi đâu cũng hợp'), pieces: [t('Áo khoác kaki'), t('Quần dài'), t('Nón lá'), t('Ba lô vải')], look: { body: 'male-adult-10', shirt: '#8f8256', trousers: '#4b4733', tan: 0.3, hat: true, helmet: HELMET, backpack: true } },
  { id: 'beach', name: t('Biển đảo'), region: t('Nha Trang'), pieces: [t('Áo sơ mi đũi và kính râm'), t('Túi vải và máy ảnh'), t('Nón lá và giày vải')], look: { body: 'traveller-beach', tan: 0, hat: true, helmet: HELMET } },
  { id: 'highland', name: t('Vùng cao'), region: t('Tây Bắc'), pieces: [t('Áo khoác thổ cẩm'), t('Khăn choàng và mũ len'), t('Gậy leo núi và giày trekking')], look: { body: 'traveller-highland', tan: 0, hat: 'back', helmet: HELMET, backpack: true, staff: true } },
  { id: 'hue', name: t('Di sản cố đô'), region: t('Huế'), pieces: [t('Áo khoác cổ đứng màu chàm'), t('Khăn và túi da'), t('Nón lá và giày da đi bộ')], look: { body: 'traveller-hue', tan: 0, hat: true, helmet: HELMET } },
  { id: 'mekong', name: t('Sông nước miền Tây'), region: t('Cần Thơ'), pieces: [t('Áo bà ba và khăn rằn'), t('Túi đay'), t('Nón lá và giày chống nước')], look: { body: 'traveller-mekong', tan: 0, hat: true, helmet: HELMET } },
]
export const outfitOf = (id: string) => OUTFITS.find((outfit) => outfit.id === id) ?? OUTFITS[0]!
