import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { AO_DAI, inDress } from '@/features/locals'
import { t } from '@/shared/i18n'
import { rowingBoat } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, frangipani, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { BRIDGE_X, CITY, DECK, HILL, land } from './land'
import * as made from './layout'
import { DRAGON_HALF, dragonBoat } from './models'
import { BridgeLights } from './BridgeLights'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'

const here = { destinationId: 'hue', provinceId: 'hue' }, { offShore } = land, UP = CITY + 0.06
const tree = () => shadeTree(9), temple = () => frangipani(6), shrub = () => bush(3), flowers = () => bush(12, true)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'ngo-mon', name: t('Ngọ Môn'),
    description: t('Cổng chính phía nam của Hoàng thành, xây năm 1833 dưới thời Minh Mạng. Dưới là năm lối đi, trên là lầu Ngũ Phụng với 100 cây cột gỗ lim và chín bộ mái. Ngày 30/8/1945, vua Bảo Đại trao ấn kiếm và thoái vị tại đây.'),
    sources: ['https://vnexpress.net/lau-ngu-phung-sau-8-nam-trung-tu-4221828.html', 'https://vnexpress.net/noi-vua-bao-dai-trao-an-kiem-thoai-vi-4926107.html', 'https://whc.unesco.org/en/list/678'], years: { from: 1833, label: t('Xây năm 1833') },
    view: { from: [22, 9, -98], look: [0, 7, -138] }, bounds: { center: [0, 8, -136], size: [56, 15, 28] },
  },
  {
    ...here, id: 'thien-mu', name: t('Chùa Thiên Mụ'),
    description: t('Chúa Nguyễn Hoàng cho dựng chùa năm 1601 trên đồi Hà Khê. Tháp Phước Duyên hình bát giác, bảy tầng, cao 21 m, dựng từ năm 1844 dưới thời Thiệu Trị. Ngoài đời chùa cách kinh thành một quãng sông.'),
    sources: ['https://whc.unesco.org/en/activities/322/', 'https://vnexpress.net/chua-hon-400-nam-tuoi-o-hue-luu-giu-hai-bao-vat-quoc-gia-5151342.html'],
    figure: { kind: 'count', shape: 'storey', count: 7, caption: t('Bảy tầng tháp nối nhau lên trời, càng cao càng nhỏ, như một tiếng chuông ngân xa dần.') },
    view: { from: [HILL.x + 30, 16, -28], look: [HILL.x, 17, -74] }, bounds: { center: [HILL.x, 19, -74], size: [13, 23, 13] },
  },
  {
    ...here, id: 'truong-tien', name: t('Cầu Trường Tiền'),
    description: t('Sáu nhịp thép vắt qua sông Hương, làm xong năm 1899. Bão năm Giáp Thìn 1904 từng xô bốn nhịp xuống sông, cầu được dựng lại. Dài khoảng 400 m; ở đây chỉ thu lại chừng một phần tư.'),
    sources: ['https://baolamdong.vn/cau-truong-tien-ve-dep-va-lich-su-bieu-tuong-cua-hue-401885.html', 'https://tuoitre.vn/truong-tien-chuyen-chua-ke-cay-cau-lich-su-ky-3-chiec-cau-truan-chuyen-20210805203202752.htm'], years: { from: 1899, label: t('Hoàn thành năm 1899') },
    view: { from: [62, 14, 58], look: [BRIDGE_X, 6, -4] }, bounds: { center: [BRIDGE_X, 6, 0], size: [11, 12, 84] },
  },
  {
    ...here, id: 'ca-hue', name: t('Ca Huế và nhã nhạc'),
    description: t('Buổi tối, thuyền rồng thả trôi giữa sông cho khách ngồi nghe ca Huế, di sản phi vật thể quốc gia. Còn nhã nhạc là nhạc lễ của cung đình, được UNESCO ghi danh năm 2003.'),
    sources: ['https://daidoanket.vn/du-lich-am-nhac-tren-dat-hue-10296875.html', 'https://baophapluat.vn/nha-nhac-cung-dinh-hue-di-san-van-hoa-nhan-loai-post23170.html'],
    view: { from: [66, 8, 46], look: [84, 2, 31] }, bounds: { center: [84, 2, 31], size: [15, 5, 9] },
  },
]

// Grandfather's words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'cong-sau-mua', destinationId: 'hue', title: t('Cổng thành sau mưa'), place: t('Trước cầu đá bắc qua hồ sen, nhìn vào Ngọ Môn'),
    note: t('Ngày thứ tư trời tạnh. Mái ngói còn nhỏ từng giọt, sen dưới hồ đã ngẩng lên hết. Hóa ra đợi cũng là một cách vẽ, và nhớ cũng là một thứ màu.'), back: t('Có người quét lá trước cổng, quét chậm như sợ làm đau mùa thu. Hỏi thì cười: thành còn đó, vội chi.'),
    hours: [6.5, 11], drawnAt: 8.4, ...from([3.2, UP, -90.5], 0.06, -0.13, 62),
  },
  {
    id: 'sau-vai-muoi-hai-nhip', destinationId: 'hue', title: t('Sáu vài mười hai nhịp'), place: t('Bờ nam sông Hương, nhìn về phía cầu'),
    note: t('Đếm đi đếm lại chỉ thấy sáu nhịp. Người ta bảo: cầu thì sáu, còn thương nhau thì đi mãi thành mười hai.'), back: t('Chiều tan trường, áo trắng đầy cầu, gió sông Hương lật từng tà như lật trang thơ. Vẽ không kịp, đành chấm mấy chấm trắng.'),
    hours: [15.5, 18.4], drawnAt: 17, ...from([56, UP, 43], -0.86, -0.03, 60),
  },
  {
    id: 'thap-ben-song', destinationId: 'hue', title: t('Ngôi tháp bên sông'), place: t('Chân bậc đá lên chùa Thiên Mụ'),
    note: t('Đếm bảy tầng tháp rồi đếm bậc đá, tới đâu cũng quên. Chuông buông một tiếng, mặt sông rùng mình, bờ bên kia cũng lặng theo.'), back: t('Chú tiểu cho mượn cái dù. Đem trả, chú bảo cứ cầm đi: mưa Huế còn dài, mà đường về còn xa.'),
    hours: [13, 18], drawnAt: 15.6, ...from([HILL.x + 9, UP, -45], 0.34, -0.36, 66),
  },
]

export const PLAN: PlacePlan = {
  id: 'hue', name: t('Huế'), view: t('Huế, sông Hương và Kinh thành'), title: { home: [44, 9, 58], look: [0, 9, -60] },
  goals: { meet: t('Tìm mệ Hường ngồi bên bến thuyền bờ nam, nơi sông Hương chảy chậm như một lời ru.'), back: t('Ba trang đã thắm màu mưa nắng Huế. Về bến thuyền, mệ Hường đang đợi.'), done: t('Dấu Huế đã nằm trong sổ, như giọt mưa nằm lại trên lá sen. Tối nay ở lại nghe câu hò trên sông Hương nhé.') },
  arrival: { seconds: 26, path: [[[-210, 60, 30], [-120, 14, -60]], [[-168, 34, 14], [-136, 16, -72]], [[-92, 24, 8], [-10, 10, -80]], [[-30, 30, -20], [0, 8, -130]], [[40, 26, 10], [60, 6, -40]], [[52, 14, 48], [110, 6, 0]], [[16, 8, 60], [0, 6, 0]]] },
  stage: {
    Modern: BridgeLights, showers: [[4.4, 6.1], [11.3, 12.8]], land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, kites: made.KITES, standers: inDress(made.STANDERS, AO_DAI), walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED },
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: temple, spots: made.FRANGIPANIS, trunk: TRUNK.frangipani }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }],
    boats: { models: { dragon: dragonBoat, boat: rowingBoat }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'dragon', half: DRAGON_HALF, seat: [2.2, 0.5, 0.62], pace: 4.2, crew: { at: [-4.6, 0.77, 0], look: { body: 'male-adult-14', shirt: '#3a3f57', trousers: '#1f2229', tan: 0.6 }, act: 'scull' } } },
  },
  spots: [
    { id: 'bo-nam', name: t('Bờ nam sông Hương'), position: [4, UP, 47], yaw: 0 }, { id: 'ngo-mon', name: t('Trước Ngọ Môn'), position: [0, UP, -101], yaw: 0 }, { id: 'lau-ngu-phung', name: t('Trên lầu Ngũ Phụng'), position: [-12.6, made.TOP, made.NOON[2] + 11.6], yaw: 2.6 },
    { id: 'giua-cau', name: t('Giữa cầu Trường Tiền'), position: [BRIDGE_X - 4.4, DECK + 0.05, 6], yaw: 0.35 }, { id: 'thien-mu', name: t('Sân chùa Thiên Mụ'), position: [HILL.x + 1.2, HILL.y + 0.05, -62.6], yaw: 0.3 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'bun-bo', name: t('Bún bò Huế'), description: t('Sợi bún tròn, bắp bò, giò lợn, chan nước dùng đỏ au thơm mùi sả và mắm ruốc. Người Huế ăn cay thật, nên cứ thử nước trước rồi hãy thêm ớt.'),
      sources: ['https://vnexpress.net/bon-mon-bun-noi-danh-xu-hue-4524071.html'],
      parts: [{ icon: 'noodles', name: t('Bún sợi tròn') }, { icon: 'meat', name: t('Bắp bò, giò lợn') }, { icon: 'chilli', name: t('Sả, ớt') }, { icon: 'sauce', name: t('Mắm ruốc') }], serving: t('Ăn cay được không con? O để ớt riêng ra đó, từ từ hỉ.'),
    },
    {
      ...here, id: 'com-hen', name: t('Cơm hến'), description: t('Món nhà nghèo ở cồn Hến giữa sông Hương: cơm nguội trộn hến xào, rau sống, đậu phộng, da heo chiên phồng và mắm ruốc. Bát nước hến nóng để riêng bên cạnh.'),
      sources: ['https://daidoanket.vn/com-hen-xu-hue-10297212.html', 'https://tuoitre.vn/hai-mon-ngon-an-hoai-khong-chan-o-xu-hue-20200213164248144.htm'],
      parts: [{ icon: 'rice', name: t('Cơm nguội') }, { icon: 'fish', name: t('Hến sông') }, { icon: 'herbs', name: t('Rau sống') }, { icon: 'crust', name: t('Da heo chiên phồng') }], serving: t('Trộn cho đều đã, rồi hớp miếng nước hến. Cơm phải nguội mới đúng nghe.'),
    },
  ],
  counters: [counter('bun-bo', made.COUNTERS.bo, t('Gọi một tô bún bò')), counter('com-hen', made.COUNTERS.hen, t('Gọi một bát cơm hến')), { id: 'market-stall', position: [made.STALL[0], UP, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua cà phê, nước suối'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi'] } }],
  guide: {
    npc: { id: 'me-huong', name: t('Mệ Hường'), position: [-4.4, UP, 45.4], yaw: -2.6, look: { body: 'local-ao-dai', shirt: '#6a3f86', trousers: '#ece6d8', tan: 0.4, hat: true } },
    hints: {
      'cong-sau-mua': t('Tấm có hồ sen là Ngọ Môn. Con qua bến bên kia, đi qua cổng thành, đứng trước cầu đá mà nhìn. Đi buổi sáng nghe, khi sương còn chưa kịp rời cánh sen.'), 'sau-vai-muoi-hai-nhip': t('Cây cầu thì khỏi đi xa, con men theo bờ sông về phía cầu là thấy. Chờ xế chiều hãy vẽ, lúc nắng nghiêng qua sáu vài như nghiêng qua một nỗi nhớ.'), 'thap-ben-song': t('Tháp thì phải lên thuyền, ngược sông tới chân chùa. Đứng dưới bậc đá ngước lên, buổi chiều nắng rọi, tháp như đang nhớ ai.'),
    },
    first: [
      them(t('Ngồi xuống đây con. Trời ni chưa mưa mô, mà mệ cứ đem dù theo. Ở Huế, mưa hay ghé bất chợt như người thương cũ.')),
      {
        ...me('...'), choices: [
          { text: t('Mệ ơi, ngày xưa có ông họa sĩ nào đợi mưa ở đây không ạ?'), then: [them(t('Có chớ! Mưa ba ngày, ổng ngồi trong khoang đò của mệ ba ngày. Giấy trắng nguyên, trà cạn hai ấm, mà mắt thì cứ ở ngoài sông.'))] },
          { text: t('Con đi tìm ba chỗ ông con để lại trong cuốn sổ này ạ.'), then: [them(t('Đưa mệ coi. Cái cầu, cái tháp, cái cổng thành. Ổng vẽ chậm như người ta thương nhau, chậm mà không sai nét mô.'))] },
        ],
      },
      them(t('Ở Huế, chuyện chi đẹp cũng bắt mình đợi một chút. Đợi mưa tạnh, đợi trà ngấm, đợi người ta chịu mở lòng.')),
    ],
    after: [them(t('Thuyền rồng đậu dưới bến đó con. Đi một vòng là qua thành, lên chùa, rồi con nước lại đưa về đây.')), them(t('Đủ ba tấm thì về với mệ. Có một thứ mệ cất kỹ lắm, cất từ hồi tóc mệ còn xanh.'))],
    finish: [them(t('Rứa là đủ ba tấm rồi. Đưa mệ coi... trời ơi, đúng cái cổng bữa trời tạnh. Mệ còn nghe được cả mùi mưa.')), them(t('Con dấu ni ổng gửi lại thay tiền đò. Mệ không lấy, ổng cười: để mệ có cớ mà đợi một người quay lại.')), me(t('Vậy là mệ đợi suốt ngần ấy năm sao ạ? Con thay ông con, cảm ơn mệ.'))],
    later: [them(t('Tối con ra đây, nghe câu hò rơi xuống nước. Nghe cho hết rồi hãy đi. Huế không giữ ai, chỉ làm người ta nhớ.'))],
  },
  people: [
    ...HELPERS,
    { id: 'o-lan', name: t('O Lan'), position: [made.COUNTERS.bo[0], UP, made.COUNTERS.bo[2] + 1.1], yaw: 0, look: { body: 'female-adult-03', shirt: '#a8425a', tan: 0.4 } }, { id: 'o-be', name: t('O Bê'), position: [made.COUNTERS.hen[0], UP, made.COUNTERS.hen[2] + 1.1], yaw: 0, look: { body: 'female-adult-09', shirt: '#3f7a6a', tan: 0.5 } },
    { id: 'chu-tam', name: t('Chú Tâm'), position: [made.STALL[0], UP, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'male-adult-09', shirt: '#4a6a9a', tan: 0.5 }, lines: () => [them(t('Sáu vài mười hai nhịp, em đếm đủ chưa? Tối cầu đổi màu, đếm lại càng khó, chắc phải đếm cùng một người nữa.'))] },
  ],
  lost: (x, _, z) => Math.hypot(x, z + 40) > 330,
  sounds: { sea: (x, _, z) => 0.14 * Math.exp(-Math.max(-offShore(x, z), 0) / 10), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : 'hard') },
  bike: { position: [22, UP, 55], yaw: -Math.PI / 2 }, canDrive: made.canDrive,
}
