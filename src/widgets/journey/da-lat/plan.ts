import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, cherryTree, fern, pineTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { CHURCH, GARDEN, LAKESIDE, land, LOOKOUT, MARKET, RAIL, railHeight, STATION, UPTOWN } from './land'
import * as made from './layout'
import { engine, swan, wagon } from './models'
import { Petals } from './Petals'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'
import { Steam } from './Steam'

const here = { destinationId: 'da-lat', provinceId: 'lam-dong' }, { offShore } = land, M = MARKET.y + 0.06, S = Math.PI
const pine = () => pineTree(3), pineToo = () => pineTree(8), cherry = () => cherryTree(5), hydrangea = () => bush(9, true, 'hydrangea'), shrub = () => bush(3), ferns = () => fern(2)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'ho-xuan-huong', name: t('Hồ Xuân Hương'),
    description: t('Hồ do người đắp nên: năm 1919 dòng suối Cam Ly được ngăn lại, bão năm 1932 làm vỡ đập rồi người ta đắp lại. Hồ mang tên Xuân Hương từ năm 1953, một vòng quanh hồ chừng 5 km.'),
    sources: ['https://en.wikipedia.org/wiki/Xu%C3%A2n_H%C6%B0%C6%A1ng_Lake', 'https://english.vov.vn/en/photos/charming-xuan-huong-lake-in-dalat-310603.vov', 'https://vietnamnet.vn/net-duyen-cac-ho-o-da-lat-34049.html'], years: { from: 1919, label: t('Bắt đầu đắp đập năm 1919') },
    view: { from: [40, 26, 62], look: [-20, 0, -4] }, bounds: { center: [-10, 0.4, -4], size: [190, 1.4, 66] },
  },
  {
    ...here, id: 'ga-da-lat', name: t('Ga Đà Lạt'),
    description: t('Xây từ năm 1932 đến 1938. Ba chóp mái nhọn thường được ví với ba đỉnh Lang Biang. Ngày trước tàu leo từ Tháp Chàm lên đây bằng đường ray răng cưa. Nay còn chừng 7 km đường, tàu chở khách đi chơi tới Trại Mát.'),
    sources: ['https://nhandan.vn/doc-dao-kien-truc-ga-da-lat-post968689.html', 'https://tuoitre.vn/tren-7km-duong-ray-539282.htm', 'https://en.wikipedia.org/wiki/Da_Lat_station'], years: { from: 1932, to: 1938, label: t('Xây từ 1932 đến 1938') },
    view: { from: [104, STATION.y + 9, 46], look: [136, STATION.y + 4, 20] }, bounds: { center: [138, STATION.y + 7, STATION.z], size: [13, 15, 46] },
  },
  {
    ...here, id: 'nha-tho-con-ga', name: t('Nhà thờ Con Gà'),
    description: t('Nhà thờ Chính tòa Đà Lạt, xây từ năm 1931 đến 1942, tháp chuông cao 47 m. Trên đỉnh thánh giá có con gà bằng kim loại xoay theo gió, nên người ở đây quen gọi là nhà thờ Con Gà.'),
    sources: ['https://vietnamnet.vn/en/da-lat-s-chicken-church-showcases-french-architecture-from-the-1930s-2393617.html', 'https://www.stnicholascenter.org/gazetteer/572', 'https://english.vov.vn/en/travel/beautiful-churches-in-the-central-highland-city-of-da-lat-35342.vov'], years: { from: 1931, to: 1942, label: t('Xây từ 1931 đến 1942') },
    view: { from: [-36, 24, 52], look: [-62, 30, 96] }, bounds: { center: [CHURCH.x, CHURCH.y + 19, 106], size: [16, 39, 46] },
  },
  {
    ...here, id: 'cho-da-lat', name: t('Chợ Đà Lạt'),
    description: t('Chợ đầu tiên dựng bằng gỗ, có nguồn ghi từ năm 1929. Chợ lầu bây giờ xong năm 1960, có cây cầu nối thẳng từ khu Hòa Bình qua. Chiều xuống, bãi trước chợ bày áo len, dâu tây, sữa đậu nành nóng tới khuya.'),
    sources: ['https://kienthuc.net.vn/kho-tri-thuc/cong-trinh-hinh-chiec-dan-piano-cua-cha-de-dinh-doc-lap-o-da-lat-1909829.html', 'https://vov.vn/du-lich/nhung-cong-trinh-kien-truc-dac-biet-o-da-lat-ban-khong-the-bo-qua-786211.vov', 'https://znews.vn/dau-lac-sup-cua-va-nhung-mon-ngon-gay-thuong-nho-o-cho-dem-da-lat-post927723.html'], years: { from: 1960, label: t('Chợ lầu xong năm 1960') },
    view: { from: [-104, 14, -34], look: [-130, 7, -72] }, bounds: { center: [-128, MARKET.y + 4, -73], size: [42, 9, 16] },
  },
  {
    ...here, id: 'lang-biang', name: t('Núi Lang Biang'),
    description: t('Hai đỉnh núi phía bắc thành phố, đỉnh cao chừng 2.169 m. Người ta hay kể chuyện tình của Lang và Biang, nhưng truyền thuyết gốc của người K’Ho khác nhiều so với bản kể cho khách.'),
    sources: ['https://tienphong.vn/sang-tac-truyen-thuyet-sai-lech-ve-lang-biang-post1457559.tpo', 'https://vietnam.vnanet.vn/english/legendary-lang-biang/193989.html'],
    view: { from: [20, 40, 90], look: [-80, 90, -900] }, bounds: { center: [-60, 180, -1110], size: [560, 340, 200] },
  },
  {
    ...here, id: 'xu-hoa', name: t('Xứ hoa Đà Lạt'),
    description: t('Vạn Thành, Hà Đông, Thái Phiên là ba làng hoa lâu năm. Hoa trồng trong nhà vòm để tránh mưa gió. Cuối tháng 12 tới tháng 2, mai anh đào năm cánh nở hồng quanh hồ và các con dốc, lá rụng gần hết để nhường chỗ cho hoa.'),
    sources: ['https://vnexpress.net/ba-lang-hoa-noi-tieng-da-lat-2919943.html', 'https://baolamdong.vn/van-thanh-7-thap-ky-tu-rung-hoang-den-lang-hoa-tru-danh-478598.html', 'https://nhandan.vn/ocop/mai-anh-dao-bung-sang-pho-nui-da-lat-post350036.html', 'https://vnexpress.net/mai-anh-dao-da-lat-no-som-4193210.html'],
    view: { from: [40, 17, -52], look: [44, 6, -88] }, bounds: { center: [44, GARDEN.y + 1.6, -84], size: [52, 4, 28] },
  },
]

// His words are fiction. The train had stopped running when he came.
const SKETCHES: Sketch[] = [
  {
    id: 'ho-trong-suong', destinationId: 'da-lat', title: t('Hồ trong sương'), place: t('Đồi thông phía nam hồ Xuân Hương'),
    note: t('Thông reo suốt đêm như ai đọc thư tình. Sáng ra giấy vẽ ẩm, màu tự loang thành sương. Tôi để yên, không sửa.'), back: t('Lạnh cứng tay. Cô đan len ngoài chợ cho mượn cái khăn, dặn mai trả. Mai tôi đi mất rồi, mà hơi ấm còn theo mãi.'),
    hours: [5, 7.6], drawnAt: 6.2, ...from([LOOKOUT.x - 1, LOOKOUT.y + 0.05, LOOKOUT.z - 2.4], 0.42, 0.03, 66),
  },
  {
    id: 'con-ga-tren-thap', destinationId: 'da-lat', title: t('Con gà trên tháp'), place: t('Bờ hồ, dưới chân dốc nhà thờ'),
    note: t('Con gà quay theo gió. Bà cụ bán bắp nói: hôm nào nó quay lưng lại với mình thì mang áo mưa, y như người ta giận nhau.'), back: t('Vẽ xong tháp thì hết giấy. Con gà phải vẽ nhỏ lại, đậu sát mép, như sắp bay sang trang sau.'),
    hours: [8, 11.5], drawnAt: 9.4, ...from([-37, LAKESIDE + 0.03, 48], Math.atan2(25, -40), -0.3, 66),
  },
  {
    id: 'san-ga-vang', destinationId: 'da-lat', title: t('Sân ga vắng'), place: t('Trước cửa ga Đà Lạt'),
    note: t('Ga vẫn mở cửa mà tàu nghỉ chạy lâu rồi. Bác gác ga sáng nào cũng quét lá thông trên sân, quét như chải tóc cho một người đang ngủ.'), back: t('Tôi hỏi bác quét cho ai. Bác nói: lỡ bữa nào có tàu về. Thì ra người ta sống được bằng một chữ lỡ.'),
    hours: [13.5, 17.2], drawnAt: 15.4, ...from([114.6, STATION.y + 0.03, 42], Math.atan2(-20, 20), -0.1, 70),
  },
]

export const PLAN: PlacePlan = {
  id: 'da-lat', name: t('Đà Lạt'), view: t('Đà Lạt, thành phố trong rừng thông'), title: { home: [46, 17, 74], look: [-24, 4, -30] },
  goals: { meet: t('Tìm cô Mận, người bán những chiếc áo len dệt bằng hơi ấm ở chợ Đà Lạt.'), back: t('Ba trang đã ướp đủ màu sương. Về chợ, cô Mận đang đan nốt một chiều.'), done: t('Dấu Đà Lạt đã nằm trong sổ, thơm mùi nhựa thông. Quàng khăn vào rồi lên chuyến tàu đi Trại Mát, nghe rừng hát nhé.') },
  arrival: { seconds: 26, path: [[[60, 60, 150], [-20, 40, -300]], [[46, 34, 90], [-20, 8, -40]], [[20, 14, 34], [-30, 3, -10]], [[-20, 7, 12], [-90, 6, -30]], [[-74, 12, -2], [-128, 8, -70]], [[-104, 13, -36], [-130, 6, -66]], [[-114, 7, -50], [-122, 5, -62]]] },
  stage: {
    mist: (hour) => 0.016 * smoothstep(3, 5, hour) * (1 - smoothstep(6.4, 9, hour)) + 0.0035 * smoothstep(16.5, 19, hour),
    showers: [[11.7, 13.2]], land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, woods: made.WOODS, pines: true, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED }, Old: Petals,
    plants: [{ make: pine, spots: made.PINES, trunk: TRUNK.pine }, { make: pineToo, spots: made.PINES_TOO, trunk: TRUNK.pine }, { make: cherry, spots: made.CHERRIES, trunk: TRUNK.cherry }, { make: hydrangea, spots: made.HYDRANGEAS }, { make: shrub, spots: made.BUSHES }, { make: ferns, spots: made.FERNS }],
    boats: { models: { swan, engine, wagon }, fleet: made.FLEET, ferry: { way: RAIL.map(([x, , z]) => [x, z] as const), stops: made.STOPS, kind: 'wagon', half: made.WAGON_HALF, seat: [0.6, 1.05, -0.86], pace: 6, guests: made.GUESTS, rail: { height: railHeight, cars: made.CARS, Steam } } },
  },
  spots: [
    { id: 'cho', name: t('Trước chợ Đà Lạt'), position: [-112, M, -52.8], yaw: 0.9 }, { id: 'hoa-binh', name: t('Khu Hòa Bình'), position: [-108, UPTOWN.y + 0.06, -101], yaw: 0.6 }, { id: 'doi-thong', name: t('Đồi thông nhìn xuống hồ'), position: [LOOKOUT.x, LOOKOUT.y + 0.05, LOOKOUT.z], yaw: 0.4 },
    { id: 'ga', name: t('Ga Đà Lạt'), position: [115, STATION.y + 0.06, 22], yaw: -S / 2 }, { id: 'nha-tho', name: t('Nhà thờ Con Gà'), position: [-62, CHURCH.y + 0.06, 77.4], yaw: S }, { id: 'vuon-hoa', name: t('Vườn hoa'), position: [40, GARDEN.y + 0.06, -68.6], yaw: 0.2 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'sua-dau-nanh', name: t('Sữa đậu nành nóng'), description: t('Đậu nành xay, nấu sôi, uống nóng với chút đường hay sữa đặc. Trời đêm se lạnh, cầm ly sữa ấm tay, ăn kèm bánh su kem.'),
      sources: ['https://mia.vn/cam-nang-du-lich/thuong-thuc-sua-dau-nanh-nong-thom-giua-tiet-troi-da-lat-se-lanh-1299', 'https://znews.vn/10-mon-ngon-da-lat-o-cho-dem-nhat-dinh-phai-thu-post529505.html'],
      parts: [{ icon: 'milk', name: t('Sữa đậu nành') }, { icon: 'bread', name: t('Bánh su kem') }], serving: t('Cầm hai tay cho ấm đã rồi hãy uống. Đà Lạt lạnh là để người ta có cớ mà ấm.'),
    },
    {
      ...here, id: 'banh-can-xiu-mai', name: t('Bánh căn xíu mại'), description: t('Bột gạo đổ khuôn đất, đập thêm trứng, nướng trên than. Ở Đà Lạt người ta chấm với nước xíu mại nóng có mỡ hành, ăn buổi sáng lạnh là hết ý.'),
      sources: ['https://vietnamnet.vn/en/da-lats-banh-can-creamy-goodness-612311.html', 'https://mia.vn/cam-nang-du-lich/banh-can-da-lat-top-nhung-quan-ngon-nhat-tai-thanh-pho-suong-mu-1343'],
      parts: [{ icon: 'mould', name: t('Bánh nướng khuôn đất') }, { icon: 'egg', name: t('Trứng') }, { icon: 'meat', name: t('Xíu mại') }, { icon: 'herbs', name: t('Mỡ hành') }], serving: t('Bỏ nguyên cái bánh vô chén nước xíu mại, để nó thấm, rồi ăn một miếng cho hết cả buổi sáng.'),
    },
    {
      ...here, id: 'banh-trang-nuong', name: t('Bánh tráng nướng'), description: t('Bánh tráng mỏng đặt trên than hồng, tán trứng với hành lá, thêm bò khô, tương ớt. Nướng phải xoay liền tay, chậm một chút là cháy.'),
      sources: ['https://vietnamnet.vn/banh-trang-nuong-mong-tang-mon-an-choi-pho-nui-da-lat-299210.html', 'https://www.vietnamtourism.com/vi/banh-trang-nuong-pizza-viet-nam-an-o-dau-va-gia-bao-nhieu'],
      parts: [{ icon: 'rice-paper', name: t('Bánh tráng') }, { icon: 'egg', name: t('Trứng') }, { icon: 'herbs', name: t('Hành lá') }, { icon: 'chilli', name: t('Tương ớt') }], serving: t('Ăn liền cho giòn nghe. Món này cũng như tuổi trẻ, để nguội là dai nhách à.'),
    },
  ],
  counters: [
    counter('sua-dau-nanh', made.COUNTERS.sua, t('Gọi một ly sữa đậu nành nóng')), counter('banh-can-xiu-mai', made.COUNTERS.can, t('Gọi một dĩa bánh căn xíu mại')), counter('banh-trang-nuong', made.COUNTERS.trang, t('Gọi một cái bánh tráng nướng')),
    { id: 'market-stall', position: [made.STALL[0], M, made.STALL[2]], radius: 2.4, prompt: t('Mua cà phê, nước, bánh mì'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi', 'banh-mi'] } },
  ],
  guide: {
    npc: { id: 'co-man', name: t('Cô Mận'), position: [made.WOOL[0] - 2.2, M, made.WOOL[2] + 0.9], yaw: S, look: { body: 'female-adult-09', shirt: '#8a3a4a', trousers: '#2c3440', tan: 0.3 } },
    hints: {
      'ho-trong-suong': t('Hồ có sương là phải dậy sớm, năm sáu giờ sáng. Con lên đồi thông phía nam hồ mà nhìn xuống. Trễ chút là nắng lên, sương tan như chưa từng hò hẹn.'), 'con-ga-tren-thap': t('Con gà thì ở trên nóc nhà thờ, đứng hứng gió cho cả thành phố. Buổi sáng, đứng ở bờ hồ ngay dưới chân dốc nhìn lên là thấy.'), 'san-ga-vang': t('Ga xe lửa ở phía đông hồ. Xế chiều nắng rót ngay mặt tiền, ba cái chóp vàng ươm như ba ly mật.'),
    },
    first: [
      them(t('Mua cái khăn len đi con, khuya lạnh lắm đó, sương ở đây hay hôn trộm người ta. Ủa, mà con tìm ai?')),
      {
        ...me('...'), choices: [
          { text: t('Trong sổ của ông con có kẹp một sợi len đỏ, ghi là mượn ở chợ này.'), then: [them(t('Khăn đỏ! Má tui đan đó. Má kể hoài, có ông thầy ngồi vẽ sương mà run cầm cập, má cho mượn cái khăn, sáng ra ổng tan theo sương luôn.'))] },
          { text: t('Cô bán ở đây lâu chưa ạ?'), then: [them(t('Từ hồi còn ngồi trong gánh len của má. Má đan, tui cuộn, hai má con cuộn luôn cả mùa đông vô trong đó.'))] },
        ],
      },
      them(t('Má dặn hễ có người tới trả khăn thì đừng lấy tiền, vì hơi ấm đâu có bán. Mà con đâu có mang khăn, phải không?')), me(t('Dạ không, con chỉ mang cuốn sổ.')),
    ],
    after: [them(t('Vậy thì trả bằng tranh. Con tô cho xong ba tấm này rồi đem lại đây, cho tui coi ổng đã nhìn thấy gì mà quên cả lạnh.')), them(t('Đi bộ một vòng hồ cũng được, mà mỏi chân thì có xe máy. Lên ga nhớ đi thử chuyến tàu, nó chạy chậm cho người ta kịp thương.'))],
    finish: [them(t('Trời ơi, đúng là hồ lúc má dọn hàng đây mà. Sương bay ngang như vầy nè, như má vừa đi ngang.')), them(t('Con dấu này má khắc từ gốc thông già đổ sau nhà, có trái thông nhỏ xíu. Tặng con. Còn cái khăn, coi như má quàng cho ông tới tận bây giờ.')), me(t('Con cảm ơn cô. Ông mà biết, chắc ông hết lạnh từ lâu rồi.'))],
    later: [them(t('Quàng khăn vô chưa? Tàu đi Trại Mát còn chuyến đó, ngồi bên trái, ngó vườn hoa trôi ngang như một dải lụa.'))],
  },
  people: [
    ...HELPERS,
    { id: 'di-tam', name: t('Dì Tám'), position: [made.COUNTERS.sua[0], M, made.COUNTERS.sua[2] + 1.1], yaw: 0, look: { body: 'female-adult-12', shirt: '#4a6a7a', tan: 0.35 } }, { id: 'chi-suong', name: t('Chị Sương'), position: [made.COUNTERS.can[0], M, made.COUNTERS.can[2] + 1.2], yaw: 0, look: { body: 'female-adult-03', shirt: '#7a4a6a', tan: 0.3 } }, { id: 'anh-lam', name: t('Anh Lâm'), position: [made.COUNTERS.trang[0], M, made.COUNTERS.trang[2] + 1.2], yaw: 0, look: { body: 'male-adult-09', shirt: '#3a5a4a', tan: 0.4 } }, { id: 'anh-tho', name: t('Anh Thọ'), position: [made.STALL[0], M, made.STALL[2] - 1.2], yaw: S, look: { body: 'male-adult-01', shirt: '#5a4a3a', tan: 0.4 } },
    { id: 'bac-ga', name: t('Bác Chuông'), position: [123.6, STATION.y + 0.06, 19], yaw: S / 2, look: { body: 'male-adult-14', shirt: '#2c3e55', trousers: '#2c3e55', tan: 0.4 }, lines: () => [them(t('Ba tui gác ga này. Hồi hết tàu, sáng nào ông cũng quét sân, nói lỡ bữa nào có tàu về. Ông thương cái ga như thương một người đi xa.')), them(t('Giờ có tàu rồi đó. Đi xuyên qua sảnh, ra sân ga là lên được, chạy tới Trại Mát rồi quay về, như một lời hứa.'))] },
    { id: 'chu-vuon', name: t('Chú Đông'), position: [47.6, GARDEN.y + 0.03, -70.4], yaw: S, look: { body: 'male-adult-14', shirt: '#6a7a4a', trousers: '#3a3a32', tan: 0.55, hat: true }, lines: () => [them(t('Mấy luống tím xanh kia là cẩm tú cầu. Đất chua thì ra bông xanh, bớt chua thì ngả hồng. Đất nghĩ gì, hoa nói hết ra.')), them(t('Nhà vòm che mưa thôi, chứ hoa đẹp là nhờ trời lạnh, nhờ mấy đêm sương thức cùng.'))] },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 300,
  sounds: { sea: (x, y, z) => 0.1 * Math.exp(-Math.max(-offShore(x, z), 0) / 12) * Math.exp(-Math.max(y - 3, 0) / 10), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) || (offShore(x, z) < -20 && y < land.height(x, z) + 0.07) ? 'grass' : 'hard') },
  bike: { position: [-101, UPTOWN.y + 0.06, -101], yaw: S / 2 }, canDrive: made.canDrive,
}
