import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { HMONG, inDress } from '@/features/locals'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, fern, frangipani, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { BRIDGE, BRIDGE_Y, land, SUMMIT, terraceGround, VIEW } from './land'
import * as made from './layout'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'
import { Wheel } from './Wheel'

const here = { destinationId: 'sa-pa', provinceId: 'lao-cai' }, { offShore } = land, UP = VIEW.y + 0.02
const tree = () => shadeTree(7), shrub = () => bush(8), ferns = () => fern(5), peach = () => frangipani(4)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'muong-hoa', name: t('Ruộng bậc thang Mường Hoa'),
    description: t('Người Mông, Dao, Tày, Giáy đã đời nối đời xẻ sườn núi thành từng bậc giữ nước để cấy lúa. Năm 2013, 749 ha ruộng ở Lao Chải, Tả Van và Hầu Thào được xếp hạng danh thắng quốc gia.'),
    sources: ['https://nhandan.vn/ky-vi-ruong-bac-thang-sa-pa-post375053.html', 'https://baolaocai.vn/anh-binh-yen-ban-lang-muong-hoa-post401325.html'],
    view: { from: [40, 30, 40], look: [-10, 14, -60] }, bounds: { center: [0, 18, -66], size: [240, 34, 100] },
  },
  {
    ...here, id: 'fansipan', name: t('Đỉnh Fansipan'),
    description: t('Nóc nhà của ba nước Đông Dương, trên dãy Hoàng Liên Sơn. Lần đo lại năm 2019 cho con số 3.147,3 m, cao hơn số cũ 3.143 m vẫn ghi trong sách.'),
    sources: ['https://vietnamnews.vn/environment/521999/highest-mountain-in-indochina-just-got-higher.html', 'https://en.vietnamplus.vn/fansipan-peak-found-to-be-4m-higher-than-old-measurement/155087.vnp'],
    view: { from: [10, 44, 80], look: [-170, 250, -1000] }, bounds: { center: [-160, 260, -900], size: [500, 300, 300] },
  },
  {
    ...here, id: 'cat-cat', name: t('Bản Cát Cát và nghề nhuộm chàm'),
    description: t('Bản của người Mông, cách trung tâm Sa Pa chừng 2 km. Phụ nữ trong bản trồng lanh, tước sợi, luộc với sáp ong rồi dệt vải, sau đó nhúng nhiều lần vào nước chàm cho tới khi vải xanh thẫm. Nghề được mẹ dạy lại cho con gái.'),
    sources: ['https://baolaocai.vn/doc-dao-lang-nghe-ban-cat-cat-sa-pa-post371271.html', 'https://www.vietnam.vn/nghe-se-lanh-det-vai-o-ban-cat-cat'],
    view: { from: [6, VIEW.y + 3.4, 80], look: [-7, VIEW.y + 1.2, 87] }, bounds: { center: [-7, VIEW.y + 1.2, 86], size: [6, 2.6, 3] },
  },
  {
    ...here, id: 'nha-tho-da', name: t('Nhà thờ đá Sa Pa'),
    description: t('Nhà thờ người Pháp cho dựng bằng đá đẽo theo lối Gothic La Mã, nằm ngay giữa thị trấn. Năm xây mỗi nguồn ghi một khác, nên ở đây chưa chép vào.'),
    sources: ['https://vietnamtourism.gov.vn/en/post/12851', 'https://vietnamnet.vn/en/the-old-church-in-sapa-E87040.html'],
    view: { from: [-12, 38, 116], look: [10, 38, 146] }, bounds: { center: [10, 39, 152], size: [18, 20, 32] },
  },
]

// Grandfather's words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'ruong-trong-suong', destinationId: 'sa-pa', title: t('Ruộng trong sương'), place: t('Khoảng đất phẳng đầu bản, nhìn sang bên kia suối'),
    note: t('Sương tan tới đâu, ruộng hiện ra tới đó. Từng nấc một, như có người đang vẽ trước tôi một bước, bằng ánh sáng.'), back: t('Chờ sương hết một ấm trà. Chủ nhà nói: hôm nào vội thì nó càng lâu. Sương cũng biết ai thật lòng đợi.'),
    hours: [5.6, 10], drawnAt: 8.6, ...from([1, UP, 83.6], 0.1, 0.1, 58),
  },
  {
    id: 'cau-qua-suoi', destinationId: 'sa-pa', title: t('Cầu qua suối'), place: t('Bên kia cầu, dưới chân ruộng, ngoảnh nhìn về bản'),
    note: t('Cầu đung đưa theo bước chân, như núi đang ru. Lũ trẻ chạy qua như không, còn tôi thì ôm chặt cái cặp.'), back: t('Guồng nước quay cả đêm. Nằm nghe, tưởng nhà ai đang xay trăng thành bột.'),
    hours: [7, 17], drawnAt: 9.6, ...from([-4.5, BRIDGE_Y - 0.3, BRIDGE[1] - 1], Math.PI + 0.62, -0.04, 64),
  },
  {
    id: 'nha-tho-tren-doc', destinationId: 'sa-pa', title: t('Nhà thờ trên dốc'), place: t('Giữa quảng trường thị trấn'),
    note: t('Đá xám, trời xám, tiếng chuông cũng xám. Rồi nắng lên một chút, và cái tháp ấm lại như má ai vừa ửng.'), back: t('Phiên chợ tan, còn một bà ngồi thêu dưới chân tháp. Tôi vẽ xong bà vẫn chưa ngẩng lên. Hai người cùng khâu một buổi chiều.'),
    hours: [6, 12], drawnAt: 9, ...from([-9, 30.05, 122], Math.PI + 0.62, -0.24, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'sa-pa', name: t('Sa Pa'), view: t('Sa Pa, ruộng bậc thang dưới chân Hoàng Liên Sơn'), title: { home: [16, 36, 78], look: [-22, 16, -40] },
  goals: { meet: t('Tìm cô Dợ, người đang phơi những dải trời xanh ở đầu bản.'), back: t('Ba trang đã nhuộm đủ sương và nắng. Về đầu bản, cô Dợ đang đợi.'), done: t('Dấu Sa Pa đã in, còn thơm mùi chàm. Leo hết những bậc ruộng, lên đứng ngang với mây nhé.') },
  arrival: { seconds: 24, path: [[[-150, 110, 60], [0, 30, -60]], [[-100, 80, 80], [0, 26, -50]], [[-56, 58, 92], [0, 22, -40]], [[-20, 46, 100], [-4, 24, -20]], [[2, 38, 102], [-2, 28, 20]], [[8, 34, 98], [0, 28, 60]]] },
  stage: {
    // Thick at dawn, gone by the time the tea is
    mist: (hour) => 0.004 + 0.075 * smoothstep(4, 5.5, hour) * (1 - smoothstep(6.6, 9.6, hour)) + 0.03 * smoothstep(17.5, 20, hour), showers: [[13.5, 15.2]], land, grounds: terraceGround, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, blades: made.blades, woods: made.WOODS, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, birds: made.BIRDS, standers: inDress(made.STANDERS, HMONG, false), walks: made.WALKS, traffic: { roads: [], parked: made.PARKED }, Old: Wheel,
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: peach, spots: made.PEACH, trunk: TRUNK.frangipani }, { make: shrub, spots: made.BUSHES }, { make: ferns, spots: made.FERNS }],
  },
  spots: [
    { id: 'dau-ban', name: t('Đầu bản'), position: [2, UP, 86], yaw: 0 }, { id: 'cau-treo', name: t('Cầu treo qua suối'), position: [4, BRIDGE_Y + 0.02, BRIDGE[0] + 0.8], yaw: 0 }, { id: 'dinh-ruong', name: t('Trên đỉnh ruộng'), position: [SUMMIT.x, SUMMIT.y, SUMMIT.z + 1.5], yaw: Math.PI },
    { id: 'quang-truong', name: t('Quảng trường nhà thờ'), position: [10, 30.05, 122], yaw: Math.PI },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'com-lam', name: t('Cơm lam, thịt nướng'), description: t('Gạo nếp cho vào ống tre rồi nướng trên than. Ngày trước người ta làm sẵn để mang theo những chuyến đi dài. Bóc lớp tre, chấm muối vừng, ăn kèm thịt lợn nướng.'),
      sources: ['https://baolaocai.vn/8-mon-dac-san-sa-pa-nhac-den-la-them-post367434.html', 'https://znews.vn/nhung-mon-dac-san-du-khach-khong-nen-bo-lo-khi-den-sa-pa-post1029034.html'],
      parts: [{ icon: 'rice', name: t('Gạo nếp') }, { icon: 'skewer', name: t('Thịt lợn nướng') }, { icon: 'sauce', name: t('Muối vừng') }], serving: t('Bóc từ đầu này xuống, như bóc mía ấy. Giữ lại lớp màng mỏng, hương của tre nằm cả ở đó.'),
    },
    {
      ...here, id: 'ca-hoi', name: t('Lẩu cá hồi'), description: t('Cá hồi nuôi trong nước lạnh của Sa Pa, thịt chắc và ít mỡ. Nhúng vào nồi lẩu đang sôi cùng rau, ngồi giữa sương mà ăn thì không gì bằng.'),
      sources: ['https://znews.vn/nhung-mon-dac-san-du-khach-khong-nen-bo-lo-khi-den-sa-pa-post1029034.html', 'https://mia.vn/cam-nang-du-lich/dac-san-sapa-net-dac-trung-trong-nen-am-thuc-xu-so-suong-mu-657'],
      parts: [{ icon: 'fish', name: t('Cá hồi') }, { icon: 'herbs', name: t('Rau') }, { icon: 'noodles', name: t('Bún') }, { icon: 'chilli', name: t('Ớt') }], serving: t('Cá nhúng một chút thôi, vừa ửng màu là gắp ra liền nhé. Ngon là ở cái lúc vừa kịp.'),
    },
  ],
  counters: [counter('com-lam', made.COUNTERS.lam, t('Gọi cơm lam, thịt nướng')), counter('ca-hoi', made.COUNTERS.hoi, t('Gọi một nồi lẩu cá hồi')), { id: 'market-stall', position: [made.STALLS[0]![0], 30.02, made.STALLS[0]![2] + 1], radius: 2.4, prompt: t('Mua nước, bánh mì'), action: { type: 'take', itemIds: ['nuoc-suoi', 'banh-mi'] } }],
  guide: {
    npc: { id: 'co-do', name: t('Cô Dợ'), position: [made.LOOM[0] + 3.4, VIEW.y, made.LOOM[2] - 0.9], yaw: -1.2, look: { body: 'local-hmong', shirt: '#1f2a4a', trousers: '#1b2238', tan: 0.55 } },
    hints: {
      'ruong-trong-suong': t('Tấm ruộng thì ra sát hàng rào kia mà nhìn sang. Đi sớm, lúc sương còn cuộn mình ngủ dưới suối.'), 'cau-qua-suoi': t('Cái cầu ông vẽ từ bên kia. Theo lối đá xuống suối, qua cầu, rẽ trái một đoạn rồi ngoảnh lại, như người đi xa ngoảnh nhìn bản mình.'), 'nha-tho-tren-doc': t('Nhà thờ thì leo ngược lên thị trấn. Đứng giữa quảng trường, buổi sáng nắng mới chạm vào mặt tháp, khẽ như chạm vào người quen.'),
    },
    first: [
      them(t('Tay cô đang xanh lè, đừng bắt tay nhé. Chàm này rửa cả tuần chưa hết, bám lâu như một mối tình đầu.')),
      {
        ...me('...'), choices: [
          { text: t('Vải này cô tự dệt ạ?'), then: [them(t('Từ cây lanh ngoài nương mà ra đấy. Mẹ cô dạy cô, cô dạy con gái. Một mùa dệt được một tấm váy, một đời dệt được một câu chuyện.'))] },
          { text: t('Ngày xưa có ông họa sĩ nào ghé bản mình không cô?'), then: [them(t('Có! Mẹ cô kể ông ấy xin một mẩu vải chàm, pha nước làm mực mà vẽ. Vẽ xong tay còn xanh hơn tay mẹ, mà mắt thì đầy mây.'))] },
        ],
      },
      them(t('Ở đây đừng vội. Sương có thương thì ruộng mới chịu ló mặt ra.')),
    ],
    after: [them(t('Lối đá đi thẳng xuống suối, qua cầu là lên ruộng. Đi trên bờ thôi, đừng giẫm vào giấc mơ của lúa.')), them(t('Đủ ba tấm thì quay về đây, cô có cái này, cất kỹ hơn cả váy cưới.'))],
    finish: [them(t('Đúng cái màu này rồi. Xanh của sương, không phải xanh của trời. Chỉ người từng đợi mới vẽ được.')), them(t('Con dấu ông cháu gửi mẹ cô, gói trong đúng mẩu vải ông xin hôm đó. Mẹ dặn đừng giặt, giặt là phai mất chuyện.')), me(t('Cháu sẽ giữ cả con dấu lẫn mẩu trời xanh này ạ.'))],
    later: [them(t('Tháng Chín lúa chín hết, vàng từ suối lên tới rừng, như ai đổ nắng tràn núi. Nhớ lên nhé.'))],
  },
  people: [
    ...HELPERS,
    { id: 'anh-pho', name: t('Anh Phó'), position: [made.COUNTERS.lam[0] - 1, 30.02, made.COUNTERS.lam[2]], yaw: -Math.PI / 2, look: { body: 'local-hmong-man', shirt: '#2a3350', trousers: '#1f2229', tan: 0.6 } }, { id: 'chi-lien', name: t('Chị Liên'), position: [made.COUNTERS.hoi[0] + 1, 30.02, made.COUNTERS.hoi[2]], yaw: Math.PI / 2, look: { body: 'female-adult-03', shirt: '#7a4a5a', tan: 0.4 } },
    { id: 'chi-may', name: t('Chị Mẩy'), position: [made.STALLS[0]![0], 30.02, made.STALLS[0]![2] - 1], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#a8322a', trousers: '#1b2238', tan: 0.5 }, lines: () => [them(t('Người Dao mình thêu mặt trái mà hoa hiện mặt phải. Yêu thầm cũng vậy đó. Em nhìn kỹ xem có tin không?'))] },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 300,
  sounds: { sea: (x, y, z) => 0.34 * Math.exp(-Math.max(-offShore(x, z), 0) / 22) * Math.exp(-Math.max(y - 2, 0) / 30), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : 'hard') },
  bike: { position: [28, 30.05, 109], yaw: 0 }, canDrive: made.canDrive,
}
