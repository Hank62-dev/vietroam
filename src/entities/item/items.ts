import { t } from '@/shared/i18n'

export type ItemId = 'banh-mi' | 'nuoc-suoi' | 'dua' | 'ca-phe' | 'nuoc-ep' | 'ban-do' | 'may-anh' | 'so-tay' | 'cuoc' | 'riu' | 'bat-lua' | 'day-thung' | 'xe-may' | 'thung-chai' | 'cui' | 'vo-oc'
export type Pocket = 'food' | 'tools' | 'rides' | 'found'

export interface Item {
  id: ItemId
  name: string
  pocket: Pocket
  /** What it is good for, in one or two sentences. */
  note: string
  /** What the button says. Without it, the item is only kept. */
  use?: string
  /** Things that run out, and where there is more. */
  more?: string
}

const CAFE = t('Hết rồi. Quán cà phê trên bãi biển có bán.'), BAR = t('Hết rồi. Ghé quầy bar ngoài cầu gỗ mua thêm.')

export const ITEMS: readonly Item[] = [
  { id: 'banh-mi', name: t('Bánh mì'), pocket: 'food', note: t('Vỏ giòn, chả cá, dưa leo, rau mùi và tương ớt, gói cả buổi sáng vào hai lát bánh. Ăn xong chạy nhanh hơn một phút.'), use: t('Ăn'), more: CAFE },
  { id: 'nuoc-suoi', name: t('Nước suối'), pocket: 'food', note: t('Chai nước mát như gió sớm. Uống xong chạy nhanh hơn một phút.'), use: t('Uống'), more: CAFE },
  { id: 'ca-phe', name: t('Cà phê sữa đá'), pocket: 'food', note: t('Đậm như đêm, ngọt như lời chào, leng keng tiếng đá. Uống xong chạy nhanh hơn một phút.'), use: t('Uống'), more: CAFE },
  { id: 'dua', name: t('Trái dừa'), pocket: 'food', note: t('Dừa xiêm chặt sẵn, cắm ống hút là uống được cả một vườn trưa. Uống xong chạy nhanh hơn một phút.'), use: t('Uống'), more: BAR },
  { id: 'nuoc-ep', name: t('Nước ép thanh long'), pocket: 'food', note: t('Hồng rực như má ai dưới nắng, chua nhẹ nhờ vắt thêm chanh. Uống xong chạy nhanh hơn một phút.'), use: t('Uống'), more: BAR },
  { id: 'ban-do', name: t('Bản đồ'), pocket: 'tools', note: t('Bản đồ Việt Nam, đánh dấu những nơi ông từng tới và từng thương.'), use: t('Mở ra xem') },
  { id: 'may-anh', name: t('Máy ảnh'), pocket: 'tools', note: t('Chụp cho khớp góc vẽ của ông, hoặc giữ lại một khoảnh khắc của riêng bạn.'), use: t('Giơ máy lên') },
  { id: 'so-tay', name: t('Sổ tay của ông'), pocket: 'tools', note: t('Tranh ký họa, chuyện kể và những khoảng trời bạn đã giữ lại.'), use: t('Mở sổ') },
  { id: 'cuoc', name: t('Cuốc'), pocket: 'tools', note: t('Cuốc thử trên bãi cát, biết đâu biển giấu một vỏ ốc đẹp cho bạn.'), use: t('Cuốc cát') },
  { id: 'riu', name: t('Rìu'), pocket: 'tools', note: t('Bổ củi từ mấy khúc gỗ khô sóng gửi vào bãi. Không chặt cây đang sống.'), use: t('Bổ củi') },
  { id: 'bat-lua', name: t('Bật lửa'), pocket: 'tools', note: t('Có hai khúc củi thì thắp được một đốm lửa giữa cát và sao.'), use: t('Nhóm lửa') },
  { id: 'day-thung', name: t('Dây thừng và võng'), pocket: 'tools', note: t('Đứng giữa hai cây dừa gần nhau là mắc được võng, cho gió đưa.'), use: t('Mắc võng') },
  { id: 'xe-may', name: t('Xe máy'), pocket: 'rides', note: t('Xe để ở đâu cũng gọi tới được, miễn là bạn đứng trên đất khô.'), use: t('Lên xe') },
  { id: 'thung-chai', name: t('Thúng chai'), pocket: 'rides', note: t('Thuyền thúng đan bằng tre, trét dầu rái, tròn như vầng trăng. Bơi ra chỗ nước sâu rồi thả thúng xuống.'), use: t('Thả thúng') },
  { id: 'cui', name: t('Củi khô'), pocket: 'found', note: t('Hai khúc là đủ nhóm một đống lửa.') },
  { id: 'vo-oc', name: t('Vỏ ốc'), pocket: 'found', note: t('Đào được dưới cát. Áp vào tai, nghe biển thì thầm tên mình.') },
]

/** How many of one thing fit into the bag. */
export const ROOM = 5
/** Things that are counted. */
export const COUNTED: readonly ItemId[] = ['banh-mi', 'nuoc-suoi', 'ca-phe', 'dua', 'nuoc-ep', 'cui', 'vo-oc']
export const countOf = (bag: Readonly<Record<string, number>>, id: ItemId) => (COUNTED.includes(id) ? bag[id] ?? 0 : 1)
/** The bag with some more or less of one thing. */
export const change = (bag: Readonly<Record<string, number>>, id: ItemId, by: number): Record<string, number> => ({ ...bag, [id]: Math.min(Math.max((bag[id] ?? 0) + by, 0), id === 'cui' || id === 'vo-oc' ? 99 : ROOM) })
