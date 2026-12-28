import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { climbAt, FAR, ISLET, land, NEAR, PEAK, TEMPLE, TUNNELS, WAY } from './land'
import * as made from './layout'
import { BOAT_HALF, rowingBoat } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, fern, frangipani, shadeTree } from '@/shared/nature/models/foliage'
import { insideTunnel } from '@/shared/nature/models/tunnel'
import { Caves } from './Caves'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'

const tree = () => shadeTree(3), temple = () => frangipani(2), shrub = () => bush(4), ferns = () => fern(7)
const here = { destinationId: 'trang-an', provinceId: 'ninh-binh' }, { height, offShore } = land, FLAT = 1.96
const caves = TUNNELS.map(insideTunnel), inCave = (x: number, y: number, z: number) => y < 7 && caves.some((test) => test(x, z).deep > 0.3)

// Texts say only what the sources agree on.
const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'trang-an', name: t('Quần thể danh thắng Tràng An'),
    description: t('Núi đá vôi đứng giữa đầm nước, bên dưới có hang cho thuyền chui qua. Trong hang còn dấu vết con người từ hơn 30.000 năm trước. Năm 2014 UNESCO ghi nơi này vào danh sách Di sản Thế giới vì cả thiên nhiên lẫn văn hóa.'),
    sources: ['https://whc.unesco.org/en/list/1438'], years: { from: 2014, label: t('Di sản thế giới từ năm 2014') },
    view: { from: [-20, 26, 134], look: [-10, 8, 20] }, bounds: { center: [-14, 20, 0], size: [150, 40, 90] },
  },
  {
    ...here, id: 'phu-khong', name: t('Phủ Khống'),
    description: t('Ngôi phủ nhỏ nép dưới chân núi, chỉ tới được bằng thuyền. Người dân kể nơi này thờ bảy vị quan trung thần triều Đinh, gắn với chuyện giữ kín mộ vua Đinh Tiên Hoàng.'),
    sources: ['https://mia.vn/cam-nang-du-lich/cac-tuyen-trang-an-20352', 'https://mia.vn/cam-nang-du-lich/trang-an-tuyen-1-kham-pha-cac-diem-du-lich-tam-linh-tai-ninh-binh-3233'],
    view: { from: [TEMPLE[0] + 20, 9, TEMPLE[2] + 34], look: [TEMPLE[0], 4, TEMPLE[2]] }, bounds: { center: [TEMPLE[0], TEMPLE[1] + 3.4, TEMPLE[2] - 4], size: [13, 7, 9] },
  },
  {
    ...here, id: 'hang-thuy', name: t('Hang xuyên thủy'),
    description: t('Nước đã khoét xuyên qua chân núi thành những đường hầm nối đầm này với đầm kia. Tuyến thuyền số 1 đi qua các hang Địa Linh, hang Tối, hang Sáng, hang Nấu Rượu. Người chèo phần lớn là phụ nữ trong vùng, có đoạn hẹp họ chèo bằng cả chân.'),
    sources: ['https://mia.vn/cam-nang-du-lich/trang-an-tuyen-1-kham-pha-cac-diem-du-lich-tam-linh-tai-ninh-binh-3233', 'https://vnexpress.net/trang-an-chon-than-tien-dat-bac-3082325.html'],
    view: { from: [80, 5, -66], look: [50, 4, -91] }, bounds: { center: [30, 10, -97], size: [44, 20, 26] },
  },
  {
    ...here, id: 'hang-mua', name: t('Hang Múa'),
    description: t('Phần lớn sách báo đếm được 486 bậc đá từ chân lên đỉnh núi Ngọa Long, nghĩa là núi rồng nằm. Trên đỉnh có con rồng đá uốn theo sống núi. Ở ngoài đời, từ đây nhìn xuống Tam Cốc và dòng Ngô Đồng, cách bến Tràng An một quãng đường.'),
    sources: ['https://vietnamtourism.vn/en/index.php/news/items/17968', 'https://www.vietnamtourism.com/vi/diem-ngam-canh-hang-mua-ninh-binh-lich-su-hanh-trinh-leo-nui'],
    figure: { kind: 'count', shape: 'step', count: 49, caption: t('486 bậc đá. Mỗi bậc vẽ ở đây là khoảng mười bậc.') },
    view: { from: [70, 46, 150], look: [PEAK[0], 38, PEAK[2]] }, bounds: { center: [PEAK[0], 34, PEAK[2]], size: [50, 60, 46] },
  },
]

// Grandfather's words are fiction. He came in the 1980s, long before the landing and the steps were built.
const SKETCHES: Sketch[] = [
  {
    id: 'dam-nuoc-som', destinationId: 'trang-an', title: t('Đầm nước lúc sớm'), place: t('Bờ đá bên bến thuyền, nhìn sang dãy núi'),
    note: t('Nước lặng tới mức núi có hai cái, một cái đứng, một cái nằm mơ. Con thuyền rẽ qua, giấc mơ vỡ ra rồi lại liền.'), back: t('Người đàn bà chèo thuyền hỏi vẽ làm gì, núi còn đó chứ có đi đâu. Tôi không biết trả lời sao, rằng núi thì ở lại, chỉ tôi là đi.'),
    hours: [5.6, 9.5], drawnAt: 7, ...from([-24, 1.22, 109.4], 0.32, 0.07, 56),
  },
  {
    id: 'phu-duoi-nui', destinationId: 'trang-an', title: t('Ngôi phủ dưới chân núi'), place: t('Sân gạch Phủ Khống, đứng gần cổng nhìn vào'),
    note: t('Mái phủ thấp, núi cao, vậy mà mắt cứ dừng ở mái. Ông từ quét lá, quét xong lại rụng, lại quét, như người chép mãi một câu kinh.'), back: t('Chờ mãi mới có vạt nắng xuống tới sân. Vẽ vội, sợ nắng đi mất, như sợ một người khách quý chưa kịp uống nước.'),
    hours: [8, 16.5], drawnAt: 11, ...from([TEMPLE[0] + 5.4, TEMPLE[1] + 0.06, TEMPLE[2] + 11], 0.30, -0.08, 62),
  },
  {
    id: 'song-nhin-tu-dinh', destinationId: 'trang-an', title: t('Dòng sông nhìn từ đỉnh núi'), place: t('Trên đỉnh Hang Múa, cạnh con rồng đá'),
    note: t('Bám theo lối dê đi mà lên. Từ trên này con sông mảnh như nét bút, ai vẽ sẵn giữa những khối đá, chỉ chờ tôi chép lại.'), back: t('Xuống núi thì tối. Có người đốt đuốc ra đón, chẳng hỏi tôi là ai. Ngọn lửa ấy tôi giữ tới giờ.'),
    hours: [14.5, 18], drawnAt: 16.6, ...from([PEAK[0] - 3.8, PEAK[1], PEAK[2] - 0.6], 0.95, 0.3, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'trang-an', name: t('Tràng An'), view: t('Tràng An, thuyền chèo tay giữa núi đá vôi'), title: { home: [-16, 6.4, 122], look: [-30, 9, 40] },
  goals: { meet: t('Ra bến thuyền tìm cô Ngần, người chèo thuyền qua những giấc mơ của núi.'), back: t('Ba trang đã đủ màu nước, màu mái, màu mây. Về bến, cô Ngần đang gác chèo đợi.'), done: t('Dấu Tràng An đã in, lặng như mặt nước không gió. Lên thuyền thêm một vòng, nghe hang đá thầm thì nhé.') },
  arrival: { seconds: 24, path: [[[150, 92, -190], [20, 10, -60]], [[128, 56, -96], [40, 8, -40]], [[96, 22, -40], [20, 12, 10]], [[86, 15, 26], [10, 12, 40]], [[40, 13, 74], [-40, 9, 60]], [[4, 6, 116], [-30, 8, 40]]] },
  stage: {
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, karst: { near: NEAR, far: FAR }, woods: [made.WOOD_ON_HILL, made.FLATWOOD], tables: made.TABLES, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS, signs: SIGNS, Old: Caves,
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: temple, spots: made.FRANGIPANIS, trunk: TRUNK.frangipani }, { make: shrub, spots: made.BUSHES }, { make: ferns, spots: made.FERNS }],
    boats: { models: { boat: rowingBoat }, fleet: made.FLEET, ferry: { way: WAY, stops: made.STOPS, kind: 'boat', half: BOAT_HALF, seat: [1.75, 0.06, 0], pace: 3.4, crew: { at: [-2.1, 0.12, 0], look: { body: 'female-adult-09', shirt: '#7a4f86', trousers: '#2b2f36', tan: 0.7, hat: true }, act: 'scull' } } },
  },
  spots: [
    { id: 'ben-thuyen', name: t('Bến thuyền Tràng An'), position: [-8, FLAT, 116], yaw: 0 }, { id: 'phu-khong', name: t('Sân Phủ Khống'), position: [TEMPLE[0], TEMPLE[1] + 0.06, TEMPLE[2] + 11], yaw: 0 }, { id: 'dinh-giua-ho', name: t('Đình giữa hồ'), position: [ISLET[0] + 0.6, ISLET[1] + 0.02, ISLET[2] + 6.4], yaw: 0.25 },
    { id: 'chan-hang-mua', name: t('Chân núi Hang Múa'), position: [84, height(84, 133.6), 133.6], yaw: -Math.PI / 2 }, { id: 'dinh-hang-mua', name: t('Đỉnh Hang Múa'), position: [PEAK[0] - 1, PEAK[1], PEAK[2] + 1.8], yaw: 1 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'com-chay', name: t('Cơm cháy'), description: t('Cơm nấu bằng gạo tẻ thơm, lấy lớp cháy vàng, phơi thật khô rồi chiên cho phồng. Người Ninh Bình chan sốt thịt dê và rau củ lên trên, ăn ngay khi miếng cháy còn kêu lách tách.'),
      sources: ['https://mia.vn/cam-nang-du-lich/thit-de-com-chay-mon-an-gay-nho-thuong-cua-co-do-ninh-binh-3152', 'https://vietnamnet.vn/dac-san-ninh-binh-khong-chi-co-com-chay-va-de-khach-say-me-thuong-thuc-2094242.html'],
      parts: [{ icon: 'rice', name: t('Gạo tẻ thơm') }, { icon: 'crust', name: t('Cháy chiên phồng') }, { icon: 'meat', name: t('Sốt thịt dê') }, { icon: 'herbs', name: t('Rau củ') }], serving: t('Chan sốt rồi thì ăn luôn cháu nhé, nghe nó reo lách tách kìa. Để lâu là nó hết hát.'),
    },
    {
      ...here, id: 'de-nui', name: t('Dê núi tái chanh'), description: t('Dê ở đây thả rông trên núi đá vôi nên thịt săn. Thịt thui sơ, thái mỏng rồi bóp với nước cốt chanh, gừng, sả, ớt. Cuốn cùng lá thơm rồi chấm tương.'),
      sources: ['https://vnexpress.net/dac-san-de-tai-chanh-ninh-binh-2307750.html', 'https://mia.vn/cam-nang-du-lich/dac-san-de-ninh-binh-20969'],
      parts: [{ icon: 'meat', name: t('Thịt dê núi') }, { icon: 'lime', name: t('Nước cốt chanh') }, { icon: 'chilli', name: t('Gừng, sả, ớt') }, { icon: 'herbs', name: t('Lá thơm') }], serving: t('Dê sáng nay còn đứng ngắm mây trên mỏm đá kia kìa. Chấm đẫm tương vào cho ngon.'),
    },
  ],
  counters: [counter('com-chay', [made.HOUSE[0] - 3.4, made.HOUSE[1] + 0.4, made.HOUSE[2] + 3], t('Gọi một đĩa cơm cháy')), counter('de-nui', [made.HOUSE[0] + 3.6, made.HOUSE[1] + 0.4, made.HOUSE[2] + 3], t('Gọi một đĩa dê tái chanh')), { id: 'drinks', position: [made.STALL[0], made.STALL[1], made.STALL[2] - 1.2], radius: 2.6, prompt: t('Mua dừa, nước suối'), action: { type: 'take', itemIds: ['dua', 'nuoc-suoi'] } }],
  guide: {
    npc: { id: 'co-ngan', name: t('Cô Ngần'), position: [-5, 1.96, 112.6], yaw: 2.9, look: { body: 'female-adult-12', shirt: '#7a4f86', trousers: '#2b2f36', tan: 0.7, hat: true } },
    hints: {
      'dam-nuoc-som': t('Tấm mặt nước thì gần đây thôi, ra mép bờ đá phía bên trái bến. Đi sớm, lúc nước còn giữ nguyên núi trong lòng. Nắng lên cao là nước hết trong.'),
      'phu-duoi-nui': t('Tấm có mái phủ là Phủ Khống. Phải ngồi thuyền, chui qua một cái hang tối như mực mới tới. Vào sân, đứng gần cổng mà nhìn.'),
      'song-nhin-tu-dinh': t('Tấm con sông mảnh như sợi chỉ thì phải leo Hang Múa, đi hết con đường lát đá bên kia. Chiều xuống hẵng lên, sáng ra là chói. Leo mệt, nhưng gió trên ấy biết đền ơn.'),
    },
    first: [
      them(t('Đi thuyền không cháu? Thuyền cô chở bốn người, cháu đi một mình cô cũng chèo. Một mình thì chở thêm mây.')),
      {
        ...me('...'), choices: [
          { text: t('Cô có nhớ một ông họa sĩ từng tới đây không ạ?'), then: [them(t('Hồi ấy cô mới mười tuổi, mà nhớ chứ. Mẹ cô chở ông ấy, về nhà cứ cười: ông khách đi thuyền mà cứ nhoài ra, như muốn ôm hết núi vào lòng.'))] },
          { text: t('Cháu đang tìm chỗ ông cháu vẽ mấy tấm này.'), then: [them(t('Đưa cô xem. Ôi, nét này mẹ cô còn giữ một tấm trong buồng. Vẽ cái nón của bà ấy, nghiêng nghiêng như vầng trăng non.'))] },
        ],
      },
      them(t('Ngày xưa làm gì có bến. Khách tới thì gọi vọng sang, tiếng gọi chạm núi rồi vọng lại, ai rảnh thì chống thuyền ra đón.')),
    ],
    after: [them(t('Thuyền buộc ở cầu gỗ, cháu cứ ra đó. Vào hang nhớ cúi đầu, như chào một cụ già.')), them(t('Đủ ba tấm thì về đây với cô. Mẹ cô có gửi lại một thứ, gửi từ thời tóc còn đen.'))],
    finish: [them(t('Đủ rồi đấy à? Để cô xem... Đúng cái sân gạch ấy, đúng cả con sông. Cứ như nước chưa từng trôi.')), them(t('Con dấu này ông cháu để quên trên thuyền. Mẹ cô giữ như giữ một câu hò dở, dặn bao giờ có người cầm cuốn sổ quay lại thì đưa.')), me(t('Cháu cảm ơn cô, và cảm ơn cả bà, người đã giữ hộ cháu một mùa xưa ạ.'))],
    later: [them(t('Mùa nào nước cũng khác. Tháng lúa chín cháu về, cô chở đi giữa hai bờ vàng rực.'))],
  },
  people: [
    ...HELPERS,
    { id: 'bac-khoat', name: t('Bác Khoát'), position: [made.HOUSE[0] + 3, made.HOUSE[1] + 0.4, made.HOUSE[2] + 4.95], yaw: 0, look: { body: 'male-adult-14', shirt: '#8a4a3a', tan: 0.7 } }, { id: 'chi-lua', name: t('Chị Lụa'), position: [made.HOUSE[0] - 3, made.HOUSE[1] + 0.4, made.HOUSE[2] + 4.95], yaw: 0, look: { body: 'female-adult-03', shirt: '#4f7f9c', tan: 0.4 } },
    { id: 'chi-sen', name: t('Chị Sen'), position: [made.STALL[0] + 0.3, made.STALL[1], made.STALL[2] + 1.2], yaw: 0, look: { body: 'female-adult-05', shirt: '#b8606a', tan: 0.5, hat: true } },
  ],
  hammockAt: made.hammockAt,
  lost: (x, y, z) => Math.hypot(x, z) > 330 || (offShore(x, z) < -2 && y < height(x, z) - 3),
  sounds: {
    inside: (x, y, z) => inCave(x, y, z), sea: (x, y, z) => (inCave(x, y, z) ? 0.1 : 0.16 * Math.exp(-Math.max(-offShore(x, z), 0) / 10)),
    ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : y > height(x, z) + 0.05 || climbAt(x, z).away < 1.3 ? 'hard' : 'grass'),
  },
}
