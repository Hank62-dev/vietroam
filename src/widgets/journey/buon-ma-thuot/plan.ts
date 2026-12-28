import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { sampan } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, coffeeBush, fern, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { BRIDGE, BRIDGE_Y, BRIDGE_Z, FLOOR, GROVE, land, POOL, SHORE, SPRING, VIEW, WEST } from './land'
import * as made from './layout'
import { SIGNS } from './signs'
import { TASKS } from './tasks'
import { Wild } from './Wild'

const here = { destinationId: 'buon-ma-thuot', provinceId: 'dak-lak' }, { offShore } = land, UP = FLOOR + 0.06
const tree = () => shadeTree(4), shrub = () => bush(3), flowers = () => bush(12, true), coffee = () => coffeeBush(5, true), ferns = () => fern(2)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'nha-dai', name: t('Nhà dài Ê Đê'),
    description: t('Nhà sàn gỗ dài hun hút, nhiều gia đình nhỏ của cùng một nhà mẹ ở chung. Lối lên có hai cầu thang. Cầu thang cái đẽo từ tấm gỗ dày, đầu cong như mũi thuyền, chạm vầng trăng khuyết và đôi bầu sữa để nhắc rằng người phụ nữ làm chủ nhà.'),
    sources: ['https://nhandan.vn/kien-truc-doc-dao-nha-dai-truyen-thong-cua-nguoi-e-de-post746302.html', 'https://znews.vn/xom-nha-truyen-thong-nguoi-e-de-giua-long-pho-thi-post1105688.html', 'https://nhandan.vn/nha-dai-cua-nguoi-e-de-post432718.html'],
    view: { from: [25, FLOOR + 4, 5], look: [13, FLOOR + 3, -14] }, bounds: { center: [made.MAIN.x, FLOOR + 3.4, made.MAIN.z - 8], size: [7, 7, 18] },
  },
  {
    ...here, id: 'cong-chieng', name: t('Cồng chiêng Tây Nguyên'),
    description: t('Tiếng chiêng có mặt từ lúc đứa trẻ chào đời tới lúc tiễn người đã khuất, trong lễ mừng lúa mới, cúng bến nước. Không gian văn hóa cồng chiêng Tây Nguyên được UNESCO ghi danh năm 2005, rồi vào danh sách di sản đại diện của nhân loại năm 2008.'),
    sources: ['https://nhandan.vn/20-nam-ben-bi-bao-ton-van-hoa-cong-chieng-post929672.html', 'https://en.wikipedia.org/wiki/Space_of_gong_culture'], years: { from: 2005, label: t('UNESCO ghi danh năm 2005') },
    view: { from: [-15, FLOOR + 4, 6], look: [-25, FLOOR + 1, 15] }, bounds: { center: [made.FIRE[0], FLOOR + 1.2, made.FIRE[2]], size: [9, 2.6, 9] },
  },
  {
    ...here, id: 'ben-nuoc', name: t('Bến nước của buôn'),
    description: t('Mạch nước ngầm chảy ra từ chân dốc, dẫn qua mấy ống tre. Người Ê Đê tin bến nước có thần trông coi, nên cả buôn cùng giữ sạch dòng nước và cây rừng chung quanh. Lễ cúng bến nước là dịp cảm ơn nguồn nước ấy.'),
    sources: ['https://vietnamnet.vn/ben-nuoc-khong-bao-gio-can-duoi-tan-rung-thieng-cua-nguoi-e-de-2542054.html', 'https://vnbusiness.vn/net-dep-van-hoa-trong-le-cung-ben-nuoc-cua-nguoi-e-de.html', 'https://tienphong.vn/le-cung-ben-nuoc-cua-nguoi-mnong-gar-post1723707.tpo'],
    view: { from: [66, SPRING.y + 3, 11], look: [57, SPRING.y + 0.8, 7.6] }, bounds: { center: [SPRING.x - 2.8, SPRING.y + 1.2, SPRING.z], size: [2, 2.6, 6.6] },
  },
  {
    ...here, id: 'dray-nur', name: t('Thác Dray Nur'),
    description: t('Dòng Sêrêpôk rơi thẳng xuống từ vách đá bazan, trải rộng chừng 250 m. Cùng cụm còn có thác Dray Sáp và Gia Long. Đứng dưới chân thác, hơi nước bay mù như khói.'),
    sources: ['https://www.lonelyplanet.com/pois/1588253', 'https://mia.vn/cam-nang-du-lich/kham-pha-tron-ven-cum-3-thac-dray-sap-dray-nur-gia-long-5412'],
    view: { from: [58, 13, -64], look: [84, 10, -118] }, bounds: { center: [POOL.x, 12, POOL.z - 20], size: [78, 24, 20] },
  },
  {
    ...here, id: 'ca-phe', name: t('Rẫy cà phê'),
    description: t('Đất đỏ bazan nuôi hơn 213.000 ha cà phê của Đắk Lắk. Vụ hái rộ vào tháng 11, 12. Sang đầu năm, sau vài lần tưới, hoa nở trắng cả rẫy, mỗi đợt chỉ được chừng một tuần, thơm gần như hoa nhài.'),
    sources: ['https://tuoitre.vn/dak-lak-vao-mua-thu-hai-ca-phe-vua-lam-van-cong-vua-canh-chung-trom-cap-20231213165808648.htm', 'https://nhandan.vn/ron-rang-mua-thu-hoach-ca-phe-post933060.html', 'https://www.sggp.org.vn/me-man-mua-hoa-ca-phe-tay-nguyen-post839996.html'],
    view: { from: [-24, 14, -38], look: [-46, 9, -74] }, bounds: { center: [-52, 10.5, -70], size: [44, 5, 40] },
  },
  {
    ...here, id: 'buon-don', name: t('Cầu treo và voi Buôn Đôn'),
    description: t('Cầu treo bằng tre, mây vắt qua sông Sêrêpôk, giữa những bộ rễ si già. Buôn Đôn xưa nổi tiếng nghề săn và thuần dưỡng voi. Bây giờ khách không cưỡi voi nữa, chỉ đứng nhìn voi ăn, tắm sông và nghe nài voi kể chuyện.'),
    sources: ['https://nhandan.vn/ocop/buon-don-diem-den-than-thien-cua-nguoi-va-voi-post890082.html', 'https://tuoitre.vn/du-khach-tuoi-ngo-duoc-li-xi-ve-tham-quan-cau-treo-buon-don-20260219171053652.htm'],
    view: { from: [70, 11, 62], look: [100, 3, 38] }, bounds: { center: [(BRIDGE[0] + BRIDGE[1]) / 2, BRIDGE_Y + 0.8, BRIDGE_Z], size: [40, 3.4, 3] },
  },
]

// Grandfather never came up here. He drew these from what a coffee grower told him. His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'nha-dai-nhu-thuyen', destinationId: 'buon-ma-thuot', title: t('Căn nhà dài như chiếc thuyền'), place: t('Đầu buôn, trên con đường đất đỏ'),
    note: t('Chưa tới. Vẽ theo lời ông bạn bán cà phê: nhà dài bằng một tiếng chiêng ngân, nóc vểnh hai đầu như thuyền mắc cạn trên núi, còn mơ về biển.'), back: t('Hỏi: dài vậy để làm gì? Ông cười: có con gái lấy chồng thì nối thêm một khúc. Thì ra ở đó người ta đo hạnh phúc bằng gian nhà.'),
    hours: [6, 11], drawnAt: 8.4, ...from([33, UP, 3.4], Math.atan2(33 - 0, 3.4 + 12), -0.07, 60),
  },
  {
    id: 'thac-khoi', destinationId: 'buon-ma-thuot', title: t('Thác khói'), place: t('Mỏm đá dưới chân thác Dray Nur'),
    note: t('Ông bạn tả thác bằng hai tay, làm đổ cả ly cà phê. Vẽ theo vết cà phê trên bàn, nghe thơm cả một dòng sông.'), back: t('Ông dặn vẽ thêm khói. Tôi hỏi khói gì. Ông nói khói của nước, lúc nước nhớ trời.'),
    hours: [9, 15], drawnAt: 11, ...from([VIEW.x + 2.6, VIEW.y, VIEW.z - 2], Math.atan2(VIEW.x + 2.6 - 88, VIEW.z - 2 + 120), -0.12, 66),
  },
  {
    id: 'cau-treo-ben-voi', destinationId: 'buon-ma-thuot', title: t('Cầu treo bến voi'), place: t('Bãi sông, phía dưới cầu treo'),
    note: t('Con voi tắm sông xong thì tự về nhà, không cần ai dắt. Nghe kể vậy, tôi tin. Thương nhau thì cần gì dây.'), back: t('Vẽ voi khó nhất là cái tai. Ông bạn chê: tai này là tai voi ở vườn thú, chưa nghe gió rừng bao giờ.'),
    hours: [14.5, 18], drawnAt: 16.4, ...from([SHORE.x + 1, SHORE.y, SHORE.z], Math.atan2(SHORE.x + 1 - 93, SHORE.z - 41), 0.02, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'buon-ma-thuot', name: t('Buôn Ma Thuột'), view: t('Buôn Ma Thuột, buôn làng giữa rẫy cà phê'), title: { home: [38, 13, 14], look: [-10, 8, -10] },
  goals: { meet: t('Tìm Amí H’Linh, người đang ủ hương cà phê trước nhà dài.'), back: t('Ba trang đã thấm màu đất đỏ. Về buôn, Amí H’Linh đang pha phin mới.'), done: t('Dấu Buôn Ma Thuột đã in, đỏ như đất, thơm như cà phê. Tối nay ở lại nghe chiêng kể chuyện bên bếp lửa nhé.') },
  arrival: { seconds: 26, path: [[[70, 44, -10], [84, 16, -110]], [[74, 26, -48], [84, 12, -118]], [[60, 20, -40], [30, 8, -10]], [[40, 22, -6], [-30, 8, -40]], [[-10, 24, 20], [-60, 8, -20]], [[20, 15, 14], [-10, 8, -14]], [[38, 10, 4], [22, 8, -8]]] },
  stage: {
    mist: (hour) => 0.012 * smoothstep(3, 5.5, hour) * (1 - smoothstep(6.6, 8.6, hour)),
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, woods: made.WOODS, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED }, Old: Wild,
    plants: [{ make: coffee, spots: made.COFFEE }, { make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }, { make: ferns, spots: made.FERNS }], boats: { models: { dugout: sampan }, fleet: made.FLEET },
  },
  spots: [
    { id: 'buon', name: t('Trước nhà dài'), position: [27, UP, 0], yaw: 1.2 }, { id: 'thac', name: t('Dưới chân thác Dray Nur'), position: [VIEW.x, VIEW.y, VIEW.z + 0.5], yaw: -0.62 }, { id: 'cau-treo', name: t('Đầu cầu treo'), position: [WEST.x + 1, WEST.y, WEST.z], yaw: -Math.PI / 2 },
    { id: 'bai-voi', name: t('Bãi voi bên kia sông'), position: [GROVE.x - 13, GROVE.y, GROVE.z], yaw: -Math.PI / 2 }, { id: 'ray', name: t('Giữa rẫy cà phê'), position: [-30, land.height(-30, -70) + 0.06, -70], yaw: 0.4 }, { id: 'pho', name: t('Phố cà phê'), position: [-60, UP, 98.6], yaw: Math.PI / 2 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'ca-phe-phin', name: t('Cà phê phin'), description: t('Bột robusta rang đậm, chế nước sôi rồi để nhỏ giọt xuống ly. Muốn uống phải chờ, mà ở đây chẳng ai coi chuyện chờ là mất thời gian.'),
      sources: ['https://vnexpress.net/noi-luu-giu-dau-an-thu-phu-ca-phe-4243288.html', 'https://vnexpress.net/cam-nang-du-lich-dak-lak-4453797.html'],
      parts: [{ icon: 'coffee', name: t('Cà phê rang xay') }, { icon: 'milk', name: t('Sữa đặc') }], serving: t('Đừng lắc phin. Cứ để nó nhỏ, từng giọt như từng lời. Hết giọt cuối thì câu chuyện cũng vừa tới đoạn hay.'),
    },
    {
      ...here, id: 'ga-nuong', name: t('Gà nướng, cơm lam'), description: t('Gà mổ phanh, ướp muối ớt với nước sả và chút mật ong rồi nướng than. Ăn cùng cơm nếp nướng trong ống tre, chấm muối lá é cay nồng.'),
      sources: ['https://daidoanket.vn/ga-nuong-ban-don-10171446.html', 'https://daidoanket.vn/com-lam-ga-nuong-buon-don-10172600.html', 'https://baovanhoa.vn/am-thuc/ga-nuong-com-lam-dac-san-dan-da-cua-nui-rung-tay-nguyen-30570.html'],
      parts: [{ icon: 'meat', name: t('Gà nướng than') }, { icon: 'rice', name: t('Cơm lam') }, { icon: 'herbs', name: t('Muối lá é') }], serving: t('Xé bằng tay cho ngon, chấm muối lá é này. Cay thì uống nước, cay mới nhớ lâu.'),
    },
    {
      ...here, id: 'bun-do', name: t('Bún đỏ'), description: t('Bún sợi to trụng trong nước màu hạt điều nên đỏ au. Trong tô có chả viên, trứng cút, riêu cua. Người ở đây hay ăn từ chiều tới khuya.'),
      sources: ['https://daidoanket.vn/bun-do-cao-nguyen-10097432.html', 'https://mia.vn/cam-nang-du-lich/dac-san-bun-do-dak-lak-14200'],
      parts: [{ icon: 'noodles', name: t('Bún sợi to') }, { icon: 'egg', name: t('Trứng cút') }, { icon: 'crab', name: t('Riêu cua') }, { icon: 'meat', name: t('Chả viên') }], serving: t('Màu đỏ là màu hạt điều thôi, không cay đâu, đỏ như nắng chiều rớt vô tô. Muốn cay thì có ớt đây.'),
    },
  ],
  counters: [
    counter('ca-phe-phin', [made.COUNTERS.phin[0] + 1.5, made.COUNTERS.phin[1], made.COUNTERS.phin[2]], t('Gọi một ly cà phê phin')), counter('ga-nuong', made.COUNTERS.ga, t('Gọi gà nướng, cơm lam')), counter('bun-do', made.COUNTERS.bun, t('Gọi một tô bún đỏ')), { id: 'town-stall', position: [made.STALL[0], UP, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua cà phê, nước, bánh mì'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi', 'banh-mi'] } },
    { id: 'gongs', position: made.GONGS, radius: 1.9, prompt: t('Gõ chiêng'), action: { type: 'strike' } },
  ],
  guide: {
    npc: { id: 'ami-h-linh', name: t('Amí H’Linh'), position: [29.4, UP, -13.1], yaw: Math.PI, look: { body: 'local-ede', shirt: '#17181d', trousers: '#17181d', tan: 0.65 } },
    hints: {
      'nha-dai-nhu-thuyen': t('Căn nhà dài thì ở ngay đây. Ra giữa đường, lùi về phía bờ sông một chút mà nhìn vô buôn. Buổi sáng nắng xiên, mái nhà như đang chèo đi.'), 'thac-khoi': t('Thác khói là Dray Nur. Đi hết đường buôn, rẽ trái men theo sông, cứ theo tiếng nước gọi. Giữa trưa nắng rọi thẳng vô vách nước.'), 'cau-treo-ben-voi': t('Cầu treo thì xuống bến nước, đi tiếp ra bờ sông. Đứng dưới bãi mà nhìn lên cầu. Chiều voi hay xuống tắm, tắm luôn cả ráng đỏ.'),
    },
    first: [
      them(t('Con tìm ai? Ngồi xuống đã. Phin mới chế, chờ một chút là uống được. Chờ cũng là một vị của cà phê đó.')),
      {
        ...me('...'), choices: [
          { text: t('Dạ con mang theo gói cà phê này. Có người tặng ông nội con hồi xưa.'), then: [them(t('Trời đất, giấy gói này là của ama tui, là cha tui đó! Ông gùi cà phê xuống biển bán, gặp một ông thầy ngồi vẽ sóng, thương quá mới cho.'))] },
          { text: t('Sao gọi là Amí hả cô?'), then: [them(t('Amí là mẹ. Tui có con gái đầu tên H’Linh nên cả buôn gọi là mẹ của H’Linh. Cũng như Buôn Ma Thuột là buôn của Ama Thuột, cha của Thuột vậy.'))] },
        ],
      },
      them(t('Ama kể hoài: ông thầy hỏi đủ thứ, nhà ra sao, thác ra sao, voi ra sao, mắt sáng như bếp than. Hẹn lên uống cà phê mà rồi không thấy lên.')),
    ],
    after: [them(t('Thì ra ổng vẽ hết theo lời kể, lên đây bằng cây bút trước rồi. Con đi coi thử ama tui kể có đúng không.')), them(t('Nhà dài kia cứ lên chơi, đi cầu thang cái, khách quý mới được đi đó. Đủ ba tấm thì về đây, tui pha phin mới, đậm như tình buôn làng.'))],
    finish: [them(t('Để coi... Nhà đúng, thác đúng. Tai voi thì ama tui đã chê rồi, giờ con tô lại, nó nghe được gió rừng rồi đó.')), them(t('Con dấu này ama đẽo bằng gốc cà phê già, để dành cho ông thầy ngày ổng lên. Lời hẹn cũng có rễ. Con lên là coi như ổng lên rồi.')), me(t('Vậy con xin uống ly này thay ông, uống cho trọn một lời hẹn.'))],
    later: [them(t('Tối nay buôn đốt lửa đánh chiêng. Ở lại đi, cà phê còn nhiều, sao cũng còn nhiều.'))],
  },
  people: [
    { id: 'anh-y-khoa', name: t('Anh Y Khoa'), position: [made.COUNTERS.ga[0], UP, made.COUNTERS.ga[2] + 1.2], yaw: 0, look: { body: 'male-adult-09', shirt: '#7a2620', trousers: '#1d2233', tan: 0.7 } }, { id: 'chi-tam', name: t('Chị Tâm'), position: [made.COUNTERS.bun[0], UP, made.COUNTERS.bun[2] - 1.1], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#a9452a', tan: 0.4 } }, { id: 'chu-binh', name: t('Chú Bình'), position: [made.STALL[0], UP, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'male-adult-01', shirt: '#3a5a68', tan: 0.5 } },
    { id: 'aduon', name: t('Aduôn H’Bia'), position: [made.MAIN.x - 0.9, FLOOR + 1.32, made.MAIN.z - 14.6], yaw: Math.PI, look: { body: 'local-ede', shirt: '#17181d', trousers: '#17181d', tan: 0.7 }, lines: () => [them(t('Vô đi con, bếp đang ấm. Bộ chiêng treo bên vách đó, gõ thử một tiếng cho nhà vui.')), them(t('Tấm ghế dài kia đẽo từ một thân cây, nghệ nhân ngồi đánh chiêng trên đó. Cây nằm xuống rồi mà vẫn còn nghe nhạc.'))] },
    { id: 'nai-voi', name: t('Ama Kông Lai'), position: [GROVE.x - 9.6, GROVE.y + 0.02, GROVE.z - 7], yaw: -1.2, look: { body: 'male-adult-14', shirt: '#4a5a3a', trousers: '#2a2a26', tan: 0.8, hat: true }, lines: () => [them(t('Voi nghỉ chở khách rồi. Giờ sáng vô rừng ăn, chiều xuống sông tắm, tối về ngủ. Đời voi vậy là thơ rồi.')), them(t('Đứng đây coi thôi nghe, đừng lại gần voi con. Thương thì đứng xa mà thương, mẹ nó để ý lắm đó.'))] },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 300,
  sounds: { sea: (x, y, z) => { const falls = Math.hypot(x - POOL.x, z - (POOL.z - 14)); return Math.min(0.75 * Math.exp(-Math.max(falls - 26, 0) / 42) + 0.14 * Math.exp(-Math.max(-offShore(x, z), 0) / 14) * Math.exp(-Math.max(y - 5, 0) / 10), 0.8) }, ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) || (z < -36 && x < 30) ? 'grass' : 'hard') },
  bike: { position: [36, UP, 2.4], yaw: Math.PI / 2 }, canDrive: made.canDrive,
}
