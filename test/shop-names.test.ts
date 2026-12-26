import { expect, it } from 'vitest'
import { shopName } from '@/shared/nature/models/shop-names'
import type { HouseLook } from '@/shared/nature/models/street'

const look = (goods: HouseLook['goods']) => ({ goods }) as HouseLook, WORDS = ['ĐÈN LỒNG', 'CAO LẦU', 'MAY ĐO', 'TRÀ SỮA', 'KHÁCH SẠN', 'TRÀ THẢO MỘC']
it('never writes lanterns over a shop of cloth', () => {
  for (let n = 0; n < 12; n++) { expect(shopName(look('silk'), WORDS, n)).toBe('MAY ĐO'); expect(shopName(look('lanterns'), WORDS, n)).toBe('ĐÈN LỒNG'); expect(shopName(look('hats'), WORDS, n)).toBe('NÓN LÁ'); expect(['CAO LẦU', 'TRÀ SỮA', 'TRÀ THẢO MỘC']).toContain(shopName(look('cafe'), WORDS, n)); expect(['CAO LẦU', 'TRÀ SỮA', 'KHÁCH SẠN']).toContain(shopName(look(null), WORDS, n)) }
})
