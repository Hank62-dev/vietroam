import type { Goods, HouseLook } from './street'

/** Which words over a door fit what is sold behind it. */
const FITS: Record<Goods, RegExp> = {
  lanterns: /ĐÈN/, silk: /LỤA|VẢI|MAY|ÁO|THỔ CẨM|KHĂN/, baskets: /MÂY|TRE|ĐỒ GỖ|NGƯ CỤ|GHE XUỒNG/, flowers: /HOA/, fruit: /TRÁI|BƠ SÁP|MẬN|MỨT|ĐẶC SẢN/, hats: /NÓN/, pots: /GỐM/, books: /SÁCH|TRANH/,
  sacks: /TIÊU|CÀ PHÊ RANG|THUỐC BẮC|TRÀ (?!SỮA)|TẠP HÓA|KHÔ MỰC|MẬT ONG/, cafe: /CÀ PHÊ(?! RANG)|TRÀ|PHỞ|BÚN|BÁNH|CƠM|CHÈ|HỦ TIẾU|NEM|MÌ|CAO LẦU|HẢI SẢN|KEM|ĐỒ NƯỚNG|Ô MAI|MÈ XỬNG/,
}
const NAMES: Record<Goods, readonly string[]> = { lanterns: ['ĐÈN LỒNG'], silk: ['TIỆM VẢI', 'MAY ĐO'], baskets: ['MÂY TRE ĐAN'], flowers: ['HOA TƯƠI'], fruit: ['TRÁI CÂY'], hats: ['NÓN LÁ'], pots: ['GỐM SỨ'], books: ['NHÀ SÁCH'], sacks: ['TẠP HÓA', 'NÔNG SẢN'], cafe: ['CÀ PHÊ'] }
/** The name over a shop: one of the town's own `words` that fits its goods. Behind closed shutters it may be anything that is not sold from a shelf. */
export function shopName({ goods }: HouseLook, words: readonly string[], n: number): string {
  const shelves = Object.entries(FITS).filter(([kind]) => kind !== 'cafe').map(([, fits]) => fits), own = words.filter((word) => (goods ? FITS[goods].test(word) && (goods !== 'cafe' || !/ĐẶC SẢN/.test(word)) : !shelves.some((fits) => fits.test(word))))
  const pool = own.length > 0 ? own : goods ? NAMES[goods] : words
  return pool[n % pool.length]!
}
