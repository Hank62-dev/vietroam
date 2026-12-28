import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { coracle, ghe, trawler } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, coconutPalm, frangipani, shadeTree } from '@/shared/nature/models/foliage'
import { groundOf } from '@/shared/nature/lib/paving'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { Cave, caveRock } from './Cave'
import { DragonShow } from './DragonShow'
import { CITY, DECK, FAR, land, NEAR, sandy, shoreZ, TERRACE } from './land'
import * as made from './layout'
import { TOUR_HALF, tourBoat } from './models'
import { SIGNS } from './signs'
import { TASKS } from './tasks'

const here = { destinationId: 'da-nang', provinceId: 'da-nang' }, UP = CITY + 0.06, { onBeach } = made
const tree = () => shadeTree(4), temple = () => frangipani(6), shrub = () => bush(3), flowers = () => bush(12, true)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'cau-rong', name: t('Cầu Rồng'),
    description: t('Con rồng thép vắt qua sông Hàn, dài 666 m, khởi công ngày 19/7/2009 và khánh thành ngày 29/3/2013. Tối cuối tuần, lúc 21 giờ, rồng phun lửa rồi phun nước. Ở đây cầu chỉ còn chừng một phần năm, và tối nào rồng cũng diễn.'),
    sources: ['https://vnexpress.net/nhung-cay-cau-doc-dao-o-da-nang-2655809.html', 'https://danangfantasticity.com/en/cac-cay-cau/cau-rong'], years: { from: 2009, to: 2013, label: t('Xây từ 2009 đến 2013') },
    view: { from: [-62, 17, 62], look: [0, 11, 12] }, bounds: { center: [0, 13, 20], size: [18, 13, 132] },
  },
  {
    ...here, id: 'ngu-hanh-son', name: t('Ngũ Hành Sơn'),
    description: t('Mấy ngọn núi đá vôi mọc lên giữa đất bằng, mang tên Kim, Mộc, Thủy, Hỏa, Thổ. Trong động Huyền Không ở ngọn Thủy Sơn, vòm hang có những lỗ thủng cho nắng rọi xuống. Khu danh thắng là di tích quốc gia đặc biệt từ năm 2018.'),
    sources: ['https://www.vietnamplus.vn/danh-thang-ngu-hanh-son-tuyet-tac-cua-thien-nhien-post915498.vnp', 'https://vnexpress.net/chon-than-tien-o-ngu-hanh-son-2864701.html', 'https://baophapluat.vn/bang-khuang-dong-huyen-khong-post63999.html'],
    view: { from: [104, 22, -12], look: [128, 16, -80] }, bounds: { center: [118, 22, -80], size: [104, 44, 48] },
  },
  {
    ...here, id: 'non-nuoc', name: t('Làng đá Non Nước'),
    description: t('Dưới chân núi, tiếng đục đá vang từ sáng tới chiều. Nghề điêu khắc đá ở đây được ghi vào danh mục di sản phi vật thể quốc gia năm 2014. Có tài liệu nói nghề đã 200 năm, có nơi nói hơn 300 năm.'),
    sources: ['https://tuoitre.vn/ngu-hanh-son-danh-thang-nui-da-ky-la-vang-danh-nghe-da-20171014144843338.htm', 'https://daidoanket.vn/bao-ton-nghe-thuat-dieu-khac-da-non-nuoc-o-lang-nghe-hon-300-nam.html'],
    view: { from: [84, 6, -34], look: [94, 2.6, -48] }, bounds: { center: [94, 4, -48], size: [34, 4, 12] },
  },
  {
    ...here, id: 'my-khe', name: t('Biển Mỹ Khê'),
    description: t('Dải cát trắng ngay sát thành phố. Năm 2005, theo báo chí trong nước, tạp chí Forbes xếp Mỹ Khê vào sáu bãi biển quyến rũ nhất hành tinh. Người ta vẫn đi biển bằng thuyền thúng ngay cạnh chỗ khách tắm nắng.'),
    sources: ['https://danangfantasticity.com/en/bien-vi/bien-my-khe', 'https://danangfantasticity.com/tin-tuc/da-nang-lot-top-bai-bien-hang-dau-the-gioi.html'],
    view: { from: [44, 14, -112], look: [-46, 0, -152] }, bounds: { center: [0, 1, -138], size: [190, 3, 24] },
  },
  {
    ...here, id: 'son-tra', name: t('Bán đảo Sơn Trà'),
    description: t('Ngọn núi xanh nhoài ra biển, nhà của voọc chà vá chân nâu. Một cuộc khảo sát đếm được hơn 1.300 con, chia thành 237 đàn. Trên sườn núi có chùa Linh Ứng với tượng Quan Âm cao 67 m, khánh thành năm 2010.'),
    sources: ['https://www.sggp.org.vn/ket-qua-nghien-cuu-moi-nhat-hien-trang-vooc-cha-va-chan-nau-tai-ban-dao-son-tra-post435220.html', 'https://www.vietnamplus.vn/chiem-nguong-ngoi-chua-linh-ung-tuyet-dep-nam-tren-ban-dao-son-tra/865251.vnp'],
    view: { from: [-150, 40, -190], look: [-300, 84, -285] }, bounds: { center: [-300, 92, -285], size: [30, 70, 30] },
  },
]

// Grandfather never came here: he drew what a stonemason had told him. His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'nui-dung-gan-bien', destinationId: 'da-nang', title: t('Mấy ngọn núi đứng gần biển'), place: t('Trên cát, nhìn vào Ngũ Hành Sơn'),
    note: t('Vẽ theo lời bác thợ đá. Bác bảo: năm ngọn, đứng rời nhau, như năm người thương lạc nhau giữa đồng. Tôi vẽ, bác lắc đầu, tôi vẽ lại.'), back: t('Bác nói trong núi có hang, trưa nắng rọi xuống như ai thả chiếc thang từ trời. Chưa thấy mà lòng đã leo lên rồi.'),
    hours: [6, 11], drawnAt: 8, ...from(onBeach(72, -142), -2.36, -0.16, 62),
  },
  {
    id: 'thuyen-thung-ve', destinationId: 'da-nang', title: t('Thuyền thúng về'), place: t('Bãi Mỹ Khê, nhìn ra Sơn Trà'),
    note: t('Thuyền ở đó tròn như cái rổ, như một vầng trăng đan bằng tre. Hỏi chèo sao cho khỏi quay vòng, bác cười: thì cứ quay, miễn là quay về.'), back: t('Sáng sớm cả nhà ra bãi đứng đợi. Chưa thấy người đã nghe tiếng gọi nhau, sóng cũng phải nhường lời.'),
    hours: [5, 9.5], drawnAt: 6.2, ...from(onBeach(-50, -129.5), 1.12, -0.04, 64),
  },
  {
    id: 'khoang-trong-giua-song', destinationId: 'da-nang', title: t('Khoảng trống giữa sông'), place: t('Bờ tây sông Hàn, bến Bạch Đằng'),
    note: t('Bác kể ngày nào cũng đứng chờ đò, và ngày nào cũng mơ một cây cầu. Tôi không biết giấc mơ ấy hình gì, nên chừa trống.'), back: t('Ai tới sau thì vẽ tiếp giùm tôi chỗ này. Giấc mơ nào cũng cần thêm một bàn tay.'),
    hours: [16, 22], drawnAt: 17.6, ...from([-52, UP, 64.2], -0.86, -0.1, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'da-nang', name: t('Đà Nẵng'), view: t('Đà Nẵng, sông Hàn và biển Mỹ Khê'), title: { home: [-58, 8, 58], look: [4, 12, 8] },
  goals: { meet: t('Tìm bác Thạch, người thợ đá ngồi nghe sông Hàn kể chuyện.'), back: t('Ba trang đã đủ màu núi, màu biển, màu mơ. Về bờ sông, bác Thạch đang ngóng.'), done: t('Dấu Đà Nẵng đã in, chắc như đá, xanh như biển. Ở lại tới tối, xem rồng thở lửa lên trời nhé.') },
  arrival: { seconds: 26, path: [[[150, 60, -260], [120, 10, -80]], [[60, 30, -210], [40, 6, -110]], [[-30, 20, -176], [-60, 4, -120]], [[-70, 34, -120], [0, 10, -20]], [[-60, 26, -40], [0, 12, 10]], [[-70, 15, 30], [0, 12, 20]], [[-46, 7, 72], [0, 11, 22]]] },
  stage: {
    Old: Cave, Modern: DragonShow, land, blocks: made.BLOCKS, parts: made.SCENERY, karst: { near: NEAR, far: FAR }, grounds: () => [groundOf(caveRock())], woods: [made.WOOD], grass: made.grass, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, kites: made.KITES, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED },
    plants: [{ make: coconutPalm, spots: made.PALMS, trunk: TRUNK.coconut }, { make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: temple, spots: made.FRANGIPANIS, trunk: TRUNK.frangipani }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }],
    boats: { models: { tour: tourBoat, coracle, ghe: () => ghe('#2f7f9d'), trawler: () => trawler('#1f6f94', '#e8e2d0'), blue: () => trawler('#2f7d55', '#d9e4e6') }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'tour', half: TOUR_HALF, seat: [2.2, 0.5, 0.62], pace: 4.4, crew: { at: [-4.6, 0.77, 0], look: { body: 'male-adult-14', shirt: '#e8ecee', trousers: '#22303d', tan: 0.6 }, act: 'scull' } } },
  },
  spots: [
    { id: 'bach-dang', name: t('Bờ sông Bạch Đằng'), position: [-34, UP, 71], yaw: -0.6 }, { id: 'my-khe', name: t('Bãi biển Mỹ Khê'), position: onBeach(-38, -129), yaw: 0.6 }, { id: 'ngu-hanh-son', name: t('Chân núi Ngũ Hành Sơn'), position: [112, UP, -40], yaw: 0 },
    { id: 'thuy-son', name: t('Sân chùa trên núi'), position: [TERRACE.x - 1, TERRACE.y + 0.06, -72], yaw: Math.PI * 0.9 }, { id: 'giua-cau', name: t('Trên Cầu Rồng'), position: [-8.1, DECK + 0.1, 22], yaw: Math.PI / 2 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'mi-quang', name: t('Mì Quảng'), description: t('Sợi mì gạo bản rộng chừng một phân, chan rất ít nước, ăn với gà, tôm, thịt hay cá, thêm đậu phộng, rau sống và bánh tráng nướng. Tri thức nấu mì Quảng là di sản phi vật thể quốc gia từ tháng 8 năm 2024.'),
      sources: ['https://www.vietnamplus.vn/my-quang-duoc-cong-nhan-la-di-san-van-hoa-phi-vat-the-quoc-gia-post970227.vnp', 'https://www.sggp.org.vn/my-quang-tro-thanh-di-san-van-hoa-phi-vat-the-quoc-gia-post753709.html'],
      parts: [{ icon: 'noodles', name: t('Sợi mì gạo bản rộng') }, { icon: 'shrimp', name: t('Tôm, thịt, gà') }, { icon: 'herbs', name: t('Rau sống') }, { icon: 'crust', name: t('Bánh tráng nướng') }], serving: t('Nước ít rứa mới đúng nghe con. Bẻ bánh tráng vô, nghe cái rốp vui tai rồi hãy ăn.'),
    },
    {
      ...here, id: 'banh-trang-cuon', name: t('Bánh tráng cuốn thịt heo'), description: t('Thịt heo luộc thái mỏng, lát nào cũng có da ở hai đầu, cuốn với rau sống trong bánh tráng mềm rồi chấm mắm nêm. Mắm nêm làm từ cá cơm ủ, pha thêm tỏi, ớt và dứa.'),
      sources: ['https://vnexpress.net/dam-da-banh-trang-cuon-thit-heo-2321825.html', 'https://danangfantasticity.com/eat-drink/banh-trang-cuon-thit-heo-or-pork-rice-paper-roll'],
      parts: [{ icon: 'meat', name: t('Thịt heo hai đầu da') }, { icon: 'rice-paper', name: t('Bánh tráng mềm') }, { icon: 'herbs', name: t('Rau sống') }, { icon: 'sauce', name: t('Mắm nêm') }], serving: t('Rau nhiều vô, cuốn chặt tay như giữ người thương, chấm ngập mắm. Rớt cũng không ai cười mô.'),
    },
  ],
  counters: [
    counter('mi-quang', made.COUNTERS.quang, t('Gọi một tô mì Quảng')), counter('banh-trang-cuon', made.COUNTERS.cuon, t('Gọi một mẹt bánh tráng cuốn')), { id: 'river-stall', position: [made.STALL[0], UP, made.STALL[2] - 1], radius: 2.4, prompt: t('Mua cà phê, nước suối'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi'] } },
    { id: 'beach-stall', position: [made.BEACH_STALL[0], UP, made.BEACH_STALL[2] - 1], radius: 2.4, prompt: t('Mua dừa tươi, nước suối'), action: { type: 'take', itemIds: ['dua', 'nuoc-suoi'] } },
  ],
  guide: {
    npc: { id: 'bac-thach', name: t('Bác Thạch'), position: [-38.6, UP, 66.4], yaw: -0.9, look: { body: 'male-adult-14', shirt: '#7d8a8f', trousers: '#3a3f45', tan: 0.7 } },
    hints: {
      'nui-dung-gan-bien': t('Tấm có núi là quê bác, làng Non Nước. Con đi đò xuống dưới, băng ra tới cát rồi quay lưng lại biển mà nhìn. Buổi sáng nắng hôn thẳng vô núi.'), 'thuyen-thung-ve': t('Thuyền thúng thì qua cầu, đi thẳng ra biển Mỹ Khê, dậy sớm mới gặp. Đứng trên cát ngó về phía Sơn Trà, chờ mấy vầng trăng tre trôi vô bờ.'), 'khoang-trong-giua-song': t('Còn tấm vẽ dở... con đứng ngay bờ sông ni, đợi chiều xuống. Rồi con sẽ biết ông chừa chỗ đó cho giấc mơ mô.'),
    },
    first: [
      them(t('Con coi cái sổ chi mà bác thấy quen quen rứa? Đưa bác mượn chút, tay bác tự nhiên run.')),
      {
        ...me('...'), choices: [
          { text: t('Ông nội con viết là chưa ghé Đà Nẵng, mà sao có tới ba tấm ạ?'), then: [them(t('Bác kể cho ổng vẽ đó! Hồi nớ hai người ngồi chung toa tàu, đêm dài như một câu hò. Bác kể chuyện làng đá, ổng cầm bút vẽ theo lời.'))] },
          { text: t('Bác từng gặp ông nội con hả bác?'), then: [them(t('Một đêm trên tàu thôi, mà nhớ hoài. Bác nói núi, ổng vẽ núi. Bác nói biển, trong toa nghe có tiếng sóng. Sáng ra tàu tới ga, bác xuống, ổng đi tiếp.'))] },
        ],
      },
      them(t('Ổng dặn: khi mô rảnh tôi ghé, coi thử vẽ rứa có đúng không. Bác đợi mòn cả đá, tới chừ mới có con tới.')),
    ],
    after: [them(t('Con đi coi giùm ổng một vòng hỉ, coi bằng cả hai đôi mắt. Cầu thì đi bộ lên được, cầu thang ở sát bờ sông đó.')), them(t('Đủ ba tấm thì về đây. Bác có đục sẵn một thứ cho ổng, đục từ hồi tóc còn xanh.'))],
    finish: [them(t('Đưa bác coi... Núi đúng rồi, thuyền cũng đúng rồi. Còn chỗ trống ni, chừ có nguyên một con rồng nằm mơ vắt ngang sông!')), them(t('Đây, con dấu bằng đá Non Nước, bác đục từ năm nớ, để dành ngày ổng ghé. Đá thì nặng, mà lời hẹn còn nặng hơn. Con cầm về cho ổng.')), me(t('Ông vẽ không sai một nét nào hết, bác ơi. Ông vẽ bằng lòng tin.'))],
    later: [them(t('Tối con ra bờ sông đứng coi rồng thở lửa. Nhớ đứng xa xa, lát nữa nó khóc vì vui, phun nước ướt hết đó.'))],
  },
  people: [
    { id: 'co-sau', name: t('Cô Sáu'), position: [made.COUNTERS.quang[0], UP, made.COUNTERS.quang[2] + 1.1], yaw: 0, look: { body: 'female-adult-03', shirt: '#c9862f', tan: 0.4 } }, { id: 'chi-ngan', name: t('Chị Ngân'), position: [made.COUNTERS.cuon[0], UP, made.COUNTERS.cuon[2] - 1.1], yaw: Math.PI, look: { body: 'female-adult-09', shirt: '#2f7d8a', tan: 0.4 } },
    { id: 'anh-phuc', name: t('Anh Phúc'), position: [98.6, UP, -47.6], yaw: Math.PI, look: { body: 'male-adult-09', shirt: '#8a8f94', tan: 0.6 }, lines: () => [them(t('Đục con sư tử ni mất cả tháng đó em. Ngày mô cũng gõ, gõ riết rồi nghe đá thở.')), them(t('Hang ở ngay sau lưng anh, đi xuyên qua được. Trưa nắng rọi xuống giữa hang, đẹp như trời hé cửa nhìn mình.'))] },
    { id: 'chu-bay', name: t('Chú Bảy'), position: onBeach(-56, -133), yaw: Math.PI * 0.8, look: { body: 'male-adult-14', shirt: '#4a6a8a', tan: 0.8, hat: true }, lines: () => [them(t('Thúng ni đan bằng tre, trét dầu rái, mấy chục năm rồi vẫn thương biển. Chèo thì phải lắc, chớ bơi thẳng là nó quay vòng vòng.'))] },
    { id: 'co-hoa', name: t('Cô Hoa'), position: [made.BEACH_STALL[0], UP, made.BEACH_STALL[2] + 1.1], yaw: 0, look: { body: 'female-adult-12', shirt: '#c24a5a', tan: 0.5, hat: true } }, { id: 'anh-tu', name: t('Anh Tú'), position: [made.STALL[0], UP, made.STALL[2] + 1.1], yaw: 0, look: { body: 'male-adult-01', shirt: '#2f5d6a', tan: 0.4 } },
  ],
  onSand: (x, z) => sandy(x, z) && z > shoreZ(x) + 2, lost: (x, _, z) => Math.hypot(x, z + 40) > 330,
  sounds: {
    sea: (x, y, z) => 0.75 * Math.exp(-Math.max(z - shoreZ(x), 0) / 22) * Math.exp(-Math.max(y - 4, 0) / 14) + 0.1 * Math.exp(-Math.max(Math.abs(z - 20) - 42, 0) / 10),
    ground: (x, y, z) => (y < 0.05 && land.offShore(x, z) > 0 ? 'water' : y > land.height(x, z) + 0.08 ? 'hard' : sandy(x, z) ? 'sand' : made.grass(x, z) ? 'grass' : 'hard'), inside: (x, y, z) => y < 12 && (land.plan.dark?.(x, z) ?? 0) > 0.5,
  },
  bike: { position: [-24, UP, 77.4], yaw: -Math.PI / 2 }, canDrive: made.canDrive,
}
