import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { coracle, ghe, sampan, trawler } from '@/shared/nature/models/boats'
import { boat } from '@/shared/nature/models/beach'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, coconutPalm, pepperVine, shadeTree } from '@/shared/nature/models/foliage'
import { move } from '@/shared/lib/mesh-kit'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { CITY, DECK, JETTY, land, onSand, PIER, SHRINE, VATS } from './land'
import * as made from './layout'
import { SIGNS } from './signs'
import { TASKS } from './tasks'

const here = { destinationId: 'phu-quoc', provinceId: 'an-giang' }, { offShore } = land, UP = CITY + 0.06, { FLOOR, QUAY } = made
const tree = () => shadeTree(9), shrub = () => bush(5), flowers = () => bush(14, true), pepper = () => pepperVine(4)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'dinh-cau', name: t('Dinh Cậu'),
    description: t('Miếu nhỏ trên mỏm đá nơi cửa sông Dương Đông ra biển, lên bằng 29 bậc đá. Dân chài tới đây cầu biển yên trước mỗi chuyến đi. Không có sách nào ghi chắc miếu có từ bao giờ, chỉ biết lần dựng lại lớn là năm 1937. Vào miếu xin giữ yên lặng.'),
    sources: ['https://vietnamnews.vn/sunday/features/1800513/dinh-cau-phu-quoc-s-sunset-landmark.html', 'https://vietnamnews.vn/travel/570433/300-year-old-temple-on-phu-quoc-protects-fishermen.html'], years: { from: 1937, label: t('Dựng lại lớn năm 1937') },
    view: { from: [-44, 7, 58], look: [-70, 7, 86] }, bounds: { center: [SHRINE.x, 6, 87], size: [18, 14, 18] },
  },
  {
    ...here, id: 'nha-thung', name: t('Nhà thùng nước mắm'),
    description: t('Cá cơm ướp muối ngay trên ghe, về ủ trong thùng gỗ từ 12 đến 15 tháng mới thành nước mắm. Năm 1907 đảo có 22 nhà thùng. Nay cả đảo có hơn 7.000 thùng gỗ, và nghề này là di sản văn hóa phi vật thể quốc gia.'),
    sources: ['https://plo.vn/nghe-lam-nuoc-mam-phu-quoc-duoc-cong-nhan-la-di-san-van-hoa-phi-vat-the-post712479.html', 'https://baophapluat.vn/chuyen-ve-nhung-nha-thung-khong-lo-lam-nen-thuong-hieu-nuoc-mam-phu-quoc-tru-danh-post404319.html'],
    view: { from: [34, 8, -18], look: [60, 4, -28] }, bounds: { center: [VATS.x, 5.6, VATS.z], size: [48, 8, 22] },
  },
  {
    ...here, id: 'vuon-tieu', name: t('Vườn tiêu'),
    description: t('Dây tiêu leo một năm mới tới đầu cọc, sang năm thứ hai mới hái được. Cùng một dây mà ra ba thứ: hái lúc còn xanh rồi phơi là tiêu đen, để chín trên cây là tiêu đỏ, bóc vỏ lấy lõi là tiêu sọ. Người trồng bón gốc bằng xác cá mua của nhà thùng.'),
    sources: ['https://baoquocte.vn/check-in-mo-vang-den-o-dao-ngoc-phu-quoc-293255.html', 'https://tapchicongthuong.vn/magazine/ho-tieu-san-vat-tren-dao-ngoc-phu-quoc-127768.htm'],
    view: { from: [8, 7, -26], look: [-24, 2, -38] }, bounds: { center: [-28, 3.6, -37], size: [62, 3.4, 48] },
  },
  {
    ...here, id: 'ham-ninh', name: t('Làng chài Hàm Ninh'),
    description: t('Được xem là làng chài cổ nhất đảo, nằm ở bờ đông. Không ai biết làng có từ bao giờ, chỉ biết những người đầu tiên từ xa tới đánh bắt rồi ở lại, lúc đảo còn hoang vắng. Dân làng sống bằng nghề giăng lưới ghẹ, bắt tôm, lặn ngọc trai và hải sâm.'),
    sources: ['https://daidoanket.vn/lang-chai-co-ham-ninh-10054589.html'],
    view: { from: [28, 8, -98], look: [8, 2, -140] }, bounds: { center: [8, 3, -132], size: [120, 7, 60] },
  },
  {
    ...here, id: 'cau-muc', name: t('Ghe câu mực đêm'),
    description: t('Chập tối ghe câu bật dàn đèn, cả vùng biển sáng như có một thành phố nổi. Mực thấy ánh sáng thì tìm tới, người câu thả mồi giả xuống chờ. Cảng Dương Đông là cảng cá chính của đảo.'),
    sources: ['https://vietnamnews.vn/life-style/1728611/24-hours-as-a-fisherman-in-phu-quoc-beneath-the-stars-and-waves.html'],
    view: { from: [48, 7, 66], look: [66, 3, 88] }, bounds: { center: [JETTY.x, 4, 88], size: [18, 8, 22] },
  },
]

// The last pages of the journal: grandfather wrote a line on each and left them white for whoever comes after him. His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'mat-troi-moc-tu-bien', destinationId: 'phu-quoc', title: t('Trang trắng thứ nhất'), place: t('Bãi Hàm Ninh, bên phải chân cầu'),
    note: t('Để trống. Nghe nói ở đảo này mặt trời mọc lên từ biển mà lặn cũng xuống biển, cả một ngày nằm gọn trong lòng sóng. Ai thấy được lúc nó mọc thì vẽ vào đây.'), back: t('Vẽ xong nhớ ghi giờ. Tôi muốn biết phải dậy sớm tới cỡ nào mới gặp được mặt trời lúc còn thơ.'),
    hours: [5, 8], drawnAt: 5.9, blank: 1.3, ...from(onSand(20, -100.6), Math.atan2(20 - PIER.x, -100.6 + 170), 0.0, 58),
  },
  {
    id: 'hang-thung-go', destinationId: 'phu-quoc', title: t('Trang trắng thứ hai'), place: t('Cửa tây nhà thùng nước mắm'),
    note: t('Để trống. Nhà tôi bữa cơm nào cũng có chén nước mắm Phú Quốc, vậy mà chưa từng thấy nơi biển được ủ thành hương.'), back: t('Vết ố ở góc là nước mắm thiệt, do tôi vừa ăn vừa viết. Bà nó la tôi quá trời, mà la cũng thương.'),
    hours: [7, 17], drawnAt: 9, blank: 1.3, ...from([VATS.x - VATS.w / 2 - 1.6, UP, VATS.z], -Math.PI / 2, -0.03, 66),
  },
  {
    id: 'mat-troi-lan-xuong-bien', destinationId: 'phu-quoc', title: t('Trang trắng cuối cùng'), place: t('Bãi cát bên Dinh Cậu'),
    note: t('Để trống. Trang cuối thì để dành cho hoàng hôn. Tôi không vội, người tới sau cũng đừng vội. Mặt trời còn biết đi chậm mà.'), back: t('Đi hết cuốn sổ rồi thì về nhà, kể tôi nghe. Kể chậm thôi, tôi thích nghe chuyện dài, nhất là chuyện của người mình thương.'),
    hours: [16.6, 18.6], drawnAt: 17.6, blank: 1.3, ...from(onSand(-55, 52), Math.atan2(-55 - SHRINE.x + 5, 52 - 88), -0.1, 56),
  },
]

export const PLAN: PlacePlan = {
  id: 'phu-quoc', name: t('Phú Quốc'), view: t('Đảo Phú Quốc, giữa hai bờ biển'), title: { home: [-34, 6, 60], look: [-70, 6, 92] },
  goals: { meet: t('Tìm cô Bảy Ngân, người chờ một lá thư đã mấy mươi năm trên bờ biển phía tây.'), back: t('Ba trang trắng đã thức dậy trong màu. Về bờ biển, cô Bảy Ngân đang đợi.'), done: t('Dấu Phú Quốc đã in. Trên đảo này, cuốn sổ không còn trang nào phải đợi nữa.') },
  arrival: { seconds: 28, path: [[[60, 60, 260], [0, 10, 40]], [[20, 40, 196], [-20, 8, 40]], [[-30, 18, 130], [-64, 7, 86]], [[-46, 9, 92], [-72, 7, 84]], [[-34, 6, 66], [-60, 5, 60]], [[-24, 5, 52], [-34, 3, 36]]] },
  stage: {
    mist: (hour) => (hour > 4 && hour < 7.5 ? 0.0016 * Math.sin(((hour - 4) / 3.5) * Math.PI) : 0),
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, tables: made.TABLES, signs: SIGNS, lanterns: made.LANTERNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, kites: made.KITES, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED },
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: coconutPalm, spots: made.PALMS, trunk: TRUNK.coconut }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }, { make: pepper, spots: made.PEPPERS }],
    boats: { models: { blue: () => trawler('#2d6f9e', '#e8e2d0'), green: () => trawler('#3f7f6a', '#f0e6c8'), ghe: () => ghe('#2f6d7a'), small: () => move(boat('#3a86a8', { at: [0, 0, 0], turn: [0, 0, 0] }), { scale: 1.35 }), coracle, sampan }, fleet: made.FLEET },
  },
  spots: [
    { id: 'bo-tay', name: t('Bờ biển phía tây'), position: [-34, UP, 35.6], yaw: Math.PI }, { id: 'dinh-cau', name: t('Lối lên Dinh Cậu'), position: [SHRINE.x, UP, 47], yaw: Math.PI }, { id: 'cau-cang', name: t('Cầu cảng Dương Đông'), position: [JETTY.x, QUAY, 64], yaw: Math.PI },
    { id: 'nha-thung', name: t('Nhà thùng nước mắm'), position: [32, UP, -28], yaw: -Math.PI / 2 }, { id: 'vuon-tieu', name: t('Vườn tiêu'), position: [9, UP, -40.6], yaw: Math.PI / 2 }, { id: 'ham-ninh', name: t('Làng chài Hàm Ninh'), position: [PIER.x, UP, -94], yaw: 0 }, { id: 'nha-be', name: t('Nhà bè cuối cầu'), position: [PIER.x, FLOOR, -172], yaw: 0 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'bun-quay', name: t('Bún quậy'), description: t('Bún tươi ép ra tới đâu trụng tới đó, ăn với mực trứng, chả cá, chả tôm trong nước luộc bún. Cái tên từ chén nước chấm mà ra: tự pha đường, muối, tắc, ớt rồi quậy chừng năm phút cho sánh lại.'),
      sources: ['https://vnexpress.net/bun-quay-phu-quoc-4066543.html'],
      parts: [{ icon: 'noodles', name: t('Bún tươi') }, { icon: 'squid', name: t('Mực trứng') }, { icon: 'fishcake', name: t('Chả cá, chả tôm') }, { icon: 'lime', name: t('Tắc, ớt xay') }], serving: t('Chén nước chấm phải tự quậy nghen, không ai quậy giùm đâu! Quậy tới khi nào mỏi tay là vừa, ngọt bùi gì cũng phải tự tay mình.'),
    },
    {
      ...here, id: 'goi-ca-trich', name: t('Gỏi cá trích'), description: t('Cá trích thật tươi lóc lấy hai miếng thịt, ướp lạnh rồi trộn hành tím, rau răm, ớt. Gắp cá đặt lên bánh tráng nhúng nước cốt dừa, thêm dừa nạo với rau sống, cuốn lại rồi chấm.'),
      sources: ['https://vnexpress.net/goi-ca-trich-phu-quoc-2823685.html'],
      parts: [{ icon: 'fish', name: t('Cá trích tươi') }, { icon: 'rice-paper', name: t('Bánh tráng') }, { icon: 'herbs', name: t('Dừa nạo, rau sống') }, { icon: 'sauce', name: t('Nước chấm') }], serving: t('Cá mới lên hồi sáng, còn nhớ biển. Cuốn nhỏ thôi, cho nhiều dừa vô, vậy mới đúng kiểu đảo.'),
    },
  ],
  counters: [
    counter('bun-quay', made.COUNTERS.bun, t('Gọi một tô bún quậy')), counter('goi-ca-trich', made.COUNTERS.goi, t('Gọi một dĩa gỏi cá trích')), { id: 'beach-stall', position: [made.STALL[0], UP, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua dừa, nước ép'), action: { type: 'take', itemIds: ['dua', 'nuoc-ep'] } },
  ],
  guide: {
    npc: { id: 'co-bay-ngan', name: t('Cô Bảy Ngân'), position: [-40, UP, 40.4], yaw: -0.9, look: { body: 'female-adult-03', shirt: '#3f7f8a', trousers: '#2a2c34', tan: 0.5 } },
    hints: {
      'mat-troi-moc-tu-bien': t('Trang bình minh thì phải qua bờ đông, xuống bãi Hàm Ninh trước sáu giờ. Đứng bên phải chân cầu mà nhìn ra, đợi biển mở mắt.'), 'hang-thung-go': t('Nhà thùng ở giữa đảo, bên phải con đường băng qua bờ đông. Đứng ngay cửa phía tây mà nhìn suốt vô, thấy cả năm tháng xếp hàng.'), 'mat-troi-lan-xuong-bien': t('Trang cuối thì khỏi đi đâu xa. Chiều xuống, ra bãi cát cạnh Dinh Cậu mà chờ. Hoàng hôn ở đây chưa lỡ hẹn với ai bao giờ.'),
    },
    first: [
      them(t('Con đi đâu mà ôm cuốn sổ cũ dữ vậy? Khoan... cho cô coi nét chữ này được hông? Cô thương nét chữ này từ nhỏ.')),
      {
        ...me('...'), choices: [
          { text: t('Dạ, sổ của ông nội con. Trang Phú Quốc ông để trắng hết.'), then: [them(t('Để trắng thiệt hả... Vậy là ông giữ lời. Hồi cô học lớp ba, cả lớp viết thư mời một ông họa sĩ trong đất liền ra vẽ đảo. Ổng trả lời thư này nè, cô còn giữ, giấy vàng mà lời còn xanh.'))] },
          { text: t('Cô biết ông nội con sao?'), then: [them(t('Chưa gặp bao giờ. Mà hồi cô học lớp ba, cả lớp viết thư mời ổng ra vẽ đảo. Ổng trả lời bằng đúng nét chữ này, cô giữ tới giờ như giữ một vỏ ốc còn tiếng sóng.'))] },
        ],
      },
      them(t('Trong thư ổng viết: “Tôi chưa ra được. Trang Phú Quốc tôi để trống, đứa nào lớn lên thì vẽ giùm.” Cô lớn lên đi dạy học, dạy vẽ luôn, mà có biết cuốn sổ ở phương trời nào đâu.')),
      me(t('Vậy giờ mình vẽ, cô ha.')),
    ],
    after: [them(t('Ba trang trắng, không có nét chì nào để dò theo. Mà không sao, người trên đảo sẽ chỉ con chỗ đứng, còn biển sẽ cầm tay con vẽ.')), them(t('Đảo có hai bờ. Bờ đông coi mặt trời mọc, bờ tây coi mặt trời lặn. Một ngày là đi trọn một đời nắng.'))],
    finish: [them(t('Đưa cô coi... Đẹp quá con ơi. Ba mươi mấy đứa lớp ba năm đó mà thấy được trang này, chắc biển phải mặn thêm một chút.')), them(t('Con dấu này lớp cô khắc hồi đó, bằng ván thùng nước mắm cũ. Khắc sẵn để chờ ổng ra đóng. Chờ tới tóc bạc rồi, giờ con đóng đi.')), me(t('Ông ơi, trang trắng có màu rồi nha. Màu của biển, của nắng, của mấy chục năm người ta đợi ông.'))],
    later: [them(t('Hôm nào con ghé lớp cô chơi. Tụi nhỏ bây giờ cũng muốn viết thư mời một người lạ ra vẽ đảo. Thư hay thì không bao giờ cũ.'))],
  },
  people: [
    { id: 'chi-lanh', name: t('Chị Lành'), position: [2.6, onSand(2.6, -100.6)[1], -100.6], yaw: 1.2, look: { body: 'local-ba-ba', shirt: '#c06a4a', trousers: '#23252c', tan: 0.65, hat: true }, lines: () => [them(t('Ghẹ Hàm Ninh nhỏ con mà chắc thịt. Luộc lên chấm muối tiêu, tiêu đảo luôn, cắn một cái là nghe biển.')), them(t('Sáng nào mặt trời cũng lên ngay đầu cầu. Nhìn hoài mà sáng nào cũng đứng lại một chút, như lần đầu.'))] },
    { id: 'ong-tam-thung', name: t('Ông Tám Thùng'), position: [VATS.x - 17.6, UP, VATS.z + 1.6], yaw: 1.3, look: { body: 'male-adult-14', shirt: '#7a6a54', trousers: '#2a2c30', tan: 0.6 }, lines: () => [them(t('Mỗi thùng một tánh. Thùng cũ mới quý, gỗ nó thấm mấy chục năm biển rồi.')), them(t('Xác cá bón cho vườn tiêu bên kia đường. Trên đảo này cái gì cũng nợ con cá một chút tình.'))] },
    { id: 'anh-khoi', name: t('Anh Khơi'), position: [JETTY.x - 1, QUAY, 100.6], yaw: -0.4, look: { body: 'male-adult-09', shirt: '#2f5f8a', trousers: '#2a3a4a', tan: 0.7 }, lines: () => [them(t('Tối bạn nhìn ra khơi sẽ thấy một hàng đèn. Đó là tụi tui đang thắp sao trên biển, đừng tưởng thành phố nghen.')), them(t('Trước mỗi chuyến đi biển tui ghé Dinh Cậu. Không cầu nhiều, cầu biển hiền, cầu người về, vậy là đủ.'))] },
    { id: 'chi-tham', name: t('Chị Thắm'), position: [made.COUNTERS.bun[0], UP, made.COUNTERS.bun[2] + 1.1], yaw: 0, look: { body: 'female-adult-09', shirt: '#2f7d6a', tan: 0.5 } }, { id: 'anh-ty', name: t('Anh Tỵ'), position: [made.COUNTERS.goi[0], FLOOR, made.COUNTERS.goi[2] + 1.05], yaw: 0, look: { body: 'male-adult-01', shirt: '#b5653a', tan: 0.6 } }, { id: 'be-na', name: t('Chị Na'), position: [made.STALL[0], UP, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'female-adult-12', shirt: '#d9a63a', tan: 0.5, hat: true } },
  ],
  lost: (x, _, z) => Math.hypot(x, z + 20) > 340,
  sounds: {
    sea: (x, _, z) => Math.exp(-Math.max(-offShore(x, z), 0) / 30) * (z > 0 ? 1 : 0.5),
    ground: (x, y, z) => (y > 1.4 && ((Math.abs(x - PIER.x) < 2 && z < -101) || (Math.abs(x - DECK.x) < 13 && z < -173) || (Math.abs(x - JETTY.x) < 3 && z > 54)) ? 'hard' : y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : z > 43.4 || z < -95.4 ? 'sand' : 'hard'),
  },
  bike: { position: [-28, UP, 29.6], yaw: -Math.PI / 2 }, canDrive: made.canDrive,
}
