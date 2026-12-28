import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { sampan } from '@/shared/nature/models/boats'
import { bush, fern, pineTree, shadeTree, sunflowerBush, teaRow } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { Gliders } from './Gliders'
import { AVENUE_Z, BELVEDERE, FIELD, land, LAUNCH, LOOKOUT, PEAK, PLAIN, SPRING, VILLAGE } from './land'
import * as made from './layout'
import { RONG } from './models'
import { SIGNS } from './signs'
import { TASKS } from './tasks'
import { Village } from './Village'

const here = { destinationId: 'pleiku', provinceId: 'gia-lai' }, { offShore } = land, UP = PLAIN + 0.06, W = Math.PI / 2, [RX, , RZ] = made.RONG_AT
const towards = ([x, , z]: readonly [number, number, number], tx: number, tz: number) => Math.atan2(x - tx, z - tz)
const NORTH_EAST = [LOOKOUT.x + 1, LOOKOUT.y, LOOKOUT.z - 2.2] as [number, number, number], DOWN_THE_ROAD = [44, UP, 91] as [number, number, number], FROM_THE_WEST = [-49, UP, -92] as [number, number, number]

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'bien-ho', name: t('Biển Hồ, hồ T’Nưng'),
    description: t('Hồ nước nằm trong miệng một núi lửa đã ngủ từ lâu, rừng thông viền quanh như hàng mi. Người ta gọi đây là đôi mắt Pleiku. Thắng cảnh cấp quốc gia từ năm 1988.'),
    sources: ['https://vnexpress.net/bien-ho-pleiku-4071746.html', 'https://tapchicongthuong.vn/bien-ho-to-nung-1648.htm', 'https://baophapluat.vn/bien-ho-vien-ngoc-bich-tren-cao-nguyen-post421839.html', 'https://vneconomy.vn/mua-da-quy-di-ngam-doi-mat-pleiku.htm'], years: { from: 1988, label: t('Xếp hạng năm 1988') },
    view: { from: [-110, 26, 108], look: [-60, 0, 0] }, bounds: { center: [-78, 2, 26], size: [104, 6, 120] },
  },
  {
    ...here, id: 'chu-dang-ya', name: t('Núi lửa Chư Đăng Ya'),
    description: t('Ngọn núi lửa đã tắt, cách Pleiku chừng 30 km về phía đông bắc. Trong tiếng Jrai, Chư là núi, Đăng Ya là củ gừng dại. Đất tro nuôi khoai lang, bí đỏ, dong riềng. Tháng 11, dã quỳ nở vàng từ chân lên tới miệng núi.'),
    sources: ['https://vnexpress.net/len-nui-lua-o-gia-lai-ngam-hoa-da-quy-3497038.html', 'https://vnexpress.net/gia-lai-mua-hoa-da-quy-4537326.html', 'https://www.vietnamplus.vn/me-dam-ve-dep-hoang-so-cua-nui-lua-chu-dang-ya-giua-dai-ngan-post907903.vnp', 'https://nhandan.vn/me-hoac-mua-hoa-da-quy-nui-lua-chu-dang-ya-post380134.html', 'https://plo.vn/ngam-hoa-da-quy-va-bay-du-luon-tren-mot-trong-10-mieng-nui-lua-dep-nhat-the-gioi-post707532.html'],
    view: { from: [8, 30, -20], look: [92, 26, -84] }, bounds: { center: [PEAK.x, PLAIN + 24, PEAK.z], size: [120, 50, 120] },
  },
  {
    ...here, id: 'nha-rong', name: t('Nhà rông Jrai'),
    description: t('Mái nhà chung của cả làng, dựng bằng gỗ, tre và cỏ tranh. Người Jrai lợp mái cao vút, mảnh như lưỡi rìu dựng đứng giữa trời. Họp làng, đón khách, vào hội đều ở đây.'),
    sources: ['https://nhandan.vn/nha-rong-va-nha-rong-van-hoa-post383934.html', 'https://mia.vn/cam-nang-du-lich/nha-rong-tay-nguyen-bieu-tuong-van-hoa-cua-buon-lang-19855', 'https://www.vietnamplus.vn/han-hoan-le-mung-nha-rong-moi-duoi-chan-nui-lua-chu-dang-ya-post1145376.amp'],
    view: { from: [-42, PLAIN + 7, -84], look: [RX, PLAIN + 8, RZ] }, bounds: { center: [RX, PLAIN + 9, RZ], size: [9, 18, 14] },
  },
  {
    ...here, id: 'giot-nuoc', name: t('Giọt nước của làng'),
    description: t('Người Jrai dẫn nước mạch về bằng ống tre, gọi là giọt nước. Mỗi năm cả làng dọn sạch bến rồi làm lễ cúng, cảm ơn nguồn nước, cầu cho mọi nhà khỏe mạnh, no đủ.'),
    sources: ['https://vnbusiness.vn/le-cung-giot-nuoc-gan-ket-cong-dong-nguoi-jrai.html', 'https://daidoanket.vn/nguoi-jrai-voi-le-cung-giot-nuoc-10189352.html'],
    view: { from: [SPRING.x + 4, SPRING.y + 3, SPRING.z + 4], look: [SPRING.x - 3, SPRING.y + 0.8, SPRING.z] }, bounds: { center: [SPRING.x - 2.8, SPRING.y + 1.2, SPRING.z], size: [2, 2.6, 6.6] },
  },
  {
    ...here, id: 'hang-thong', name: t('Hàng thông trăm tuổi'),
    description: t('Con đường gần một cây số giữa hai hàng thông, trồng từ năm 1917. Cây nay cao, thân to, tán giao nhau trên đầu. Nắng chiều lọt qua thành từng vệt dài.'),
    sources: ['https://nguoiquansat.vn/ngam-nhin-con-duong-voi-hang-thong-tram-tuoi-tuyet-dep-nhu-trong-phim-han-tai-vung-dat-dai-ngan-cua-viet-nam-101474.html', 'https://vtcnews.vn/anh-chiem-nguong-chua-buu-minh-va-net-dep-co-kinh-ton-tai-cung-thang-nam-ar743858.html'], years: { from: 1917, label: t('Trồng năm 1917') },
    view: { from: [36, PLAIN + 5, 88], look: [100, PLAIN + 7, 88] }, bounds: { center: [106, PLAIN + 8, AVENUE_Z], size: [124, 18, 16] },
  },
  {
    ...here, id: 'doi-che', name: t('Đồi chè Biển Hồ'),
    description: t('Vườn chè đầu tiên của Gia Lai, người Pháp mở từ những năm 1920. Hơn 62 ha được giữ lại làm cảnh quan, luống nối luống, uốn theo triền đất đỏ.'),
    sources: ['https://tuoitre.vn/giu-62-7ha-che-tai-bien-ho-de-tao-canh-quan-du-lich-khong-cho-pha-de-trong-ca-phe-20260422161138413.htm', 'https://baovanhoa.vn/du-lich/gia-lai-giu-nguyen-hon-62ha-che-o-bien-ho-de-tao-canh-quan-dac-trung-gan-voi-du-lich-221812.html'],
    view: { from: [80, 24, 92], look: [112, 12, 130] }, bounds: { center: [104, PLAIN + 3, 122], size: [90, 10, 44] },
  },
]

// Grandfather came up here once, on a truck that fetched tea. His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'mat-ho-luc-vua-thuc', destinationId: 'pleiku', title: t('Mắt hồ lúc vừa thức'), place: t('Bờ nam Biển Hồ, sáng sớm'),
    note: t('Ngủ nhờ trên xe chở chè. Sáng mở mắt, thấy một cái hồ đang nhìn mình. Hai bên lạ nhau, nhìn hoài thành quen.'), back: t('Bác tài hỏi vẽ gì mà lâu. Tôi nói đang chờ nó chớp mắt.'),
    hours: [5.3, 9], drawnAt: 7.7, ...from(NORTH_EAST, towards(NORTH_EAST, 40, -84), 0.0, 50),
  },
  {
    id: 'hang-thong-cho-nguoi', destinationId: 'pleiku', title: t('Hàng thông chờ người'), place: t('Đường vào đồi chè, lúc chiều xiên'),
    note: t('Hai hàng thông đứng đối nhau từ trước khi mình ra đời. Gió qua, bên này nói, bên kia gật. Tôi đi ở giữa, thấy như đang nghe lén một chuyện tình.'), back: t('Nhặt một trái thông bỏ túi, định đem về trồng. Về tới biển mới nhớ thông không ưa muối, tôi thì lỡ thương biển.'),
    hours: [14.5, 17.6], drawnAt: 16.4, ...from(DOWN_THE_ROAD, -W + 0.03, -0.05, 60),
  },
  {
    id: 'nha-rong-va-nui-vang', destinationId: 'pleiku', title: t('Mái rông và ngọn núi vàng'), place: t('Mép làng phía tây, dưới chân Chư Đăng Ya'),
    note: t('Mái nhà cao như lưỡi rìu bổ vào trời, mà trời không đau, chỉ vàng thêm. Ngọn núi ngày xưa phun lửa, giờ phun hoa.'), back: t('Người ta mời củ khoai nướng, nóng quá phải chuyền tay. Tôi vẽ bằng bàn tay còn lại, nên nét có hơi run vì hạnh phúc.'),
    hours: [8, 15.5], drawnAt: 10, ...from(FROM_THE_WEST, towards(FROM_THE_WEST, 30, -95), -0.13, 60),
  },
]

export const PLAN: PlacePlan = {
  id: 'pleiku', name: t('Pleiku'), view: t('Pleiku, mắt hồ và núi lửa nở hoa'), title: { home: [-58, 22, -78], look: [20, 18, -98] },
  goals: { meet: t('Tìm già Siu Bônh, người ngồi canh nắng trước nhà rông.'), back: t('Ba trang đã vàng màu dã quỳ. Về làng, già Siu Bônh đang chờ bên cây nêu.'), done: t('Dấu Pleiku đã in, thơm mùi nhựa thông. Còn gió trên miệng núi, khi nào nhớ thì lên mà bay.') },
  arrival: { seconds: 26, path: [[[-120, 46, 120], [-40, 0, 10]], [[-90, 26, 60], [20, 20, -60]], [[-20, 30, 10], [80, 34, -80]], [[40, 52, -30], [88, 44, -86]], [[30, 44, -80], [-20, 16, -100]], [[-20, 26, -62], [-14, 16, -100]], [[-56, 14, -88], [-14, 15, -100]]] },
  stage: {
    mist: (hour) => 0.013 * smoothstep(3, 5.2, hour) * (1 - smoothstep(7, 9, hour)),
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, woods: made.WOODS, pines: true, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED }, Old: Village, Modern: Gliders,
    plants: [
      { make: () => pineTree(4), spots: made.PINES, trunk: TRUNK.pine }, { make: () => pineTree(9), spots: made.PINES_TOO, trunk: TRUNK.pine }, { make: () => shadeTree(6), spots: made.TREES, trunk: TRUNK.shade }, { make: () => sunflowerBush(3), spots: made.SUNFLOWERS }, { make: () => teaRow(5), spots: made.TEA },
      { make: () => bush(3), spots: made.BUSHES }, { make: () => fern(2), spots: made.FERNS }, { make: () => bush(8), spots: made.SWEET.map((spot) => ({ ...spot, scale: spot.scale * 0.42 })) }, { make: () => bush(12, true), spots: made.FLOWERS },
    ], boats: { models: { dugout: sampan }, fleet: made.FLEET },
  },
  spots: [
    { id: 'lang', name: t('Sân nhà rông'), position: [-46, UP, -95], yaw: -W }, { id: 'mieng-nui', name: t('Miệng núi lửa'), position: [LAUNCH.x + 0.6, LAUNCH.y + 0.05, LAUNCH.z + 0.4], yaw: made.START_YAW }, { id: 'doi-dat', name: t('Doi đất giữa hồ'), position: [BELVEDERE.x + 1, BELVEDERE.y + 0.05, BELVEDERE.z], yaw: W },
    { id: 'bo-nam', name: t('Bờ nam Biển Hồ'), position: [LOOKOUT.x, LOOKOUT.y + 0.05, LOOKOUT.z + 1.6], yaw: -0.5 }, { id: 'thong', name: t('Đầu hàng thông'), position: [40, UP, 84], yaw: -W }, { id: 'pho', name: t('Phố núi'), position: [-54, PLAIN + 0.12, 133.6], yaw: W },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'pho-kho', name: t('Phở khô hai tô'), description: t('Một tô bánh phở sợi nhỏ, dai, trộn thịt bằm với hành phi, một tô nước lèo để riêng. Vì vậy mà còn gọi là phở hai tô.'),
      sources: ['https://vnexpress.net/doc-dao-pho-kho-gia-lai-2401409.html'],
      parts: [{ icon: 'noodles', name: t('Bánh phở sợi nhỏ') }, { icon: 'meat', name: t('Thịt bằm') }, { icon: 'herbs', name: t('Tương đen, rau sống') }], serving: t('Tô khô trộn cho đều, tô nước húp từng muỗng. Hai tô ngồi cạnh nhau, như hai người thương mà chưa nói.'),
    },
    {
      ...here, id: 'bun-mam-cua', name: t('Bún mắm cua'), description: t('Cua đồng xay, ủ cho dậy mùi rồi nấu với măng. Nước đen, mùi nồng, ăn kèm da heo chiên giòn. Lần đầu ai cũng ngại, lần sau lại tự tìm tới.'),
      sources: ['https://mia.vn/cam-nang-du-lich/bun-cua-thoi-huong-vi-doc-la-giua-long-pho-nui-pleiku-8009'],
      parts: [{ icon: 'noodles', name: t('Bún tươi') }, { icon: 'crab', name: t('Cua đồng ủ') }, { icon: 'herbs', name: t('Măng, rau sống') }], serving: t('Mùi nó thẳng tính vậy đó, đừng giận. Húp một muỗng đi rồi hãy quyết định thương hay không.'),
    },
    {
      ...here, id: 'khoai-nuong', name: t('Khoai lang nướng'), description: t('Khoai trồng trên đất tro quanh núi lửa. Người ở đây nói đất bazan làm khoai ngọt hơn. Vùi than cho cháy vỏ, bẻ đôi ra là khói thơm bay lên.'),
      sources: ['https://vnexpress.net/gia-lai-mua-hoa-da-quy-4537326.html', 'https://www.vietnamplus.vn/me-dam-ve-dep-hoang-so-cua-nui-lua-chu-dang-ya-giua-dai-ngan-post907903.vnp'],
      parts: [{ icon: 'potato', name: t('Khoai lang') }], serving: t('Nóng đó, chuyền qua chuyền lại cho nguội. Ăn khoai nướng mà tay không lấm tro thì chưa tính là ăn.'),
    },
  ],
  counters: [
    counter('pho-kho', made.COUNTERS.pho, t('Gọi phở khô hai tô')), counter('bun-mam-cua', made.COUNTERS.bun, t('Gọi một tô bún mắm cua')), counter('khoai-nuong', made.COUNTERS.khoai, t('Mua khoai lang nướng')), { id: 'town-stall', position: [made.STALL[0], UP, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua cà phê, nước, bánh mì'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi', 'banh-mi'] } },
    { id: 'gongs', position: made.GONGS, radius: 1.9, prompt: t('Gõ chiêng'), action: { type: 'strike' } }, { id: 'paraglider', position: made.START, radius: 2.2, prompt: t('Đeo dù, chạy đà rồi bay'), action: { type: 'glide', yaw: made.START_YAW } },
  ],
  guide: {
    npc: { id: 'gia-siu-bonh', name: t('Già Siu Bônh'), position: [-26.4, UP, -101.8], yaw: W, look: { body: 'male-adult-14', shirt: '#1d2233', trousers: '#17181d', tan: 0.8 } },
    hints: {
      'mat-ho-luc-vua-thuc': t('Mắt hồ thì ra bờ nam, từ phố đi ra. Sáng sớm, sương còn đắp trên nước, đứng yên một chút là nó mở mắt nhìn con.'), 'hang-thong-cho-nguoi': t('Hàng thông nằm trên đường vào đồi chè. Chiều xiên nắng, đứng đầu đường phía tây mà nhìn dọc vô, thông hai bên đứng chờ.'), 'nha-rong-va-nui-vang': t('Mái nhà này với ngọn núi kia, lùi ra mép làng phía tây là thấy đủ cả đôi. Trưa nắng hoa vàng nhất.'),
    },
    first: [
      them(t('Ngồi xuống đây, nắng còn dài. Con tìm người hay tìm chuyện?')),
      {
        ...me('...'), choices: [
          { text: t('Dạ con tìm mấy chỗ ông nội con từng ngồi vẽ.'), then: [them(t('Cuốn sổ này... Hồi đó có người theo xe chè lên đây, ở mấy bữa. Trẻ con chạy theo coi vẽ, già cũng trong đám đó.'))] },
          { text: t('Mái nhà này sao cao quá vậy già?'), then: [them(t('Để đi rẫy xa mấy, ngước lên cũng thấy đường về. Mái cao là để nhớ, không phải để che.'))] },
        ],
      },
      them(t('Ổng nói lên đây để đổi nhau: đưa làng coi biển trong sổ, rồi xin làng cho vẽ núi. Tụi già coi biển lần đầu là trong cuốn sổ đó.')),
    ],
    after: [them(t('Ba tấm này còn chờ màu. Làng ai cũng có việc, con phụ một tay thì người ta chỉ cho.')), them(t('Mà lên tới miệng núi thì tìm thằng Khôi. Nó có cánh, vàng như hoa quỳ. Chạy ba bước là đất buông mình ra.'))],
    finish: [them(t('Đưa già coi. Hồ mở mắt rồi, thông đứng thẳng rồi, núi vàng đúng mùa rồi. Tay con giống tay ổng.')), them(t('Con dấu này già đẽo bằng lõi thông rụng, cất từ hồi tóc còn đen. Thông thơm lâu lắm, lời người đi cũng vậy.')), me(t('Con cảm ơn già. Lần này con đem núi về cho biển coi.'))],
    later: [them(t('Tối làng đốt lửa, con ngồi vô vòng cho ấm. Còn muốn thấy hết thì lên núi mà bay, gió có đòi tiền ai đâu.'))],
  },
  people: [
    { id: 'anh-trung', name: t('Anh Trung'), position: [BELVEDERE.x + 1.6, BELVEDERE.y + 0.05, BELVEDERE.z - 2.4], yaw: -W - 0.5, look: { body: 'male-adult-09', shirt: '#4a5a3a', trousers: '#2a2a26', tan: 0.6, hat: true }, lines: () => [them(t('Nước hồ sâu lắm nghen, sâu như mắt người đang nhớ. Thương thì đứng trên bờ mà thương.')), them(t('Đứng lặng một phút đi. Nghe thông hát với nước, bài đó anh nghe hoài không thuộc.'))] },
    { id: 'co-nhai', name: t('Cô Nhài'), position: [66, land.height(66, 80.4) + 0.05, 80.4], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#7a4a6a', trousers: '#2a2a30', tan: 0.5, hat: true }, lines: () => [them(t('Hái chè quen tay rồi, nhắm mắt cũng biết búp nào non. Giống như nghe bước chân mà biết ai về.'))] },
    { id: 'co-h-lan', name: t('Cô H’Lan'), position: [15.6, UP, -24.8], yaw: W, look: { body: 'local-ede', shirt: '#1d2233', trousers: '#17181d', tan: 0.7 }, lines: () => [them(t('Mùa hoa quỳ là hết mưa. Thấy vàng trên núi là cả làng biết trời sắp trở lạnh, sắp vô mùa hội.'))] },
    { id: 'anh-khoi', name: t('Anh Khôi'), position: [LAUNCH.x + 0.9, LAUNCH.y + 0.05, LAUNCH.z + 2.4], yaw: 0.9, look: { body: 'male-adult-01', shirt: '#e2622a', trousers: '#2f3a40', tan: 0.5 }, lines: () => [them(t('Cánh dù trải sẵn đó. Đeo vô, nhìn ra hồ, chạy ba bước, tới bước thứ tư thì không còn đất nữa.')), them(t('Nghiêng người bên nào là lượn bên đó. Muốn đáp thì cứ thả chậm lại, gió đặt mình xuống như đặt một chiếc lá.'))] },
    { id: 'chi-loan', name: t('Chị Loan'), position: [made.COUNTERS.pho[0], PLAIN + 0.1, made.COUNTERS.pho[2] - 1], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#a9452a', tan: 0.4 } }, { id: 'co-sau-bun', name: t('Cô Sáu'), position: [made.COUNTERS.bun[0], PLAIN + 0.1, made.COUNTERS.bun[2] - 1], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#3a6a5a', tan: 0.5 } }, { id: 'ba-khoai', name: t('Amí Phương'), position: [made.COUNTERS.khoai[0], UP, made.COUNTERS.khoai[2] - 1.2], yaw: Math.PI, look: { body: 'local-ede', shirt: '#7a2620', trousers: '#17181d', tan: 0.7 } }, { id: 'chu-quy', name: t('Chú Quý'), position: [made.STALL[0], PLAIN + 0.1, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'male-adult-01', shirt: '#3a5a68', tan: 0.5 } },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 300,
  sounds: {
    sea: (x, y, z) => { const drip = Math.hypot(x - SPRING.x + 2.6, z - SPRING.z); return Math.min(0.16 * Math.exp(-Math.max(-offShore(x, z), 0) / 12) * Math.exp(-Math.max(y - 5, 0) / 10) + 0.2 * Math.exp(-drip / 7), 0.4) },
    ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) || Math.hypot(x - FIELD.x, z - FIELD.z) < 17 ? 'grass' : 'hard'),
    inside: (x, y, z) => { const ax = z - RZ, az = RX - x; return y > PLAIN + RONG.deck - 0.4 && Math.abs(ax) < RONG.long && Math.abs(az) < RONG.deep },
  },
  bike: { position: [VILLAGE.x - 20, UP, -87.4], yaw: -W }, canDrive: made.canDrive,
}
