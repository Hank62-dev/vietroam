import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { ghe, sampan } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, carpet, frangipani, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { CITY, land } from './land'
import * as made from './layout'
import { barge, WATERBUS_HALF, waterbus } from './models'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'

const here = { destinationId: 'ho-chi-minh', provinceId: 'ho-chi-minh' }, { offShore } = land, Y = CITY, UP = Y + 0.06, S = Math.PI
const tree = () => shadeTree(5), plumeria = () => frangipani(4), blooms = () => bush(6, true), leaves = () => carpet(8)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'cho-ben-thanh', name: t('Chợ Bến Thành'),
    description: t('Chợ xây từ năm 1912 tới cuối tháng 3 năm 1914, có nguồn ghi là trên nền ao Boresse đã lấp. Lễ mở cửa kéo dài ba ngày, hơn trăm ngàn người kéo tới. Năm 1985 chợ được sửa lớn mà vẫn giữ dáng cũ. Tháp đồng hồ ở cửa Nam thành hình ảnh quen thuộc của Sài Gòn.'),
    sources: ['https://nhandan.vn/cho-ben-thanh-post558645.html', 'https://tuoitre.vn/cho-ben-thanh-100-tuoi-604743.htm', 'https://plo.vn/cho-ben-thanh-mien-ky-uc-dac-biet-cua-do-thi-sai-gon-tphcm-post758369.html'], years: { from: 1912, to: 1914, label: t('Xây từ 1912 đến 1914') },
    view: { from: [-38, 11, 100], look: [-68, 7, 82] }, bounds: { center: [-93, Y + 7, 84], size: [60, 15, 46] },
  },
  {
    ...here, id: 'buu-dien', name: t('Bưu điện Trung tâm'),
    description: t('Xây từ năm 1886 đến 1891. Có trang ghi công của Gustave Eiffel, nhưng không có giấy tờ nào chứng minh. Bước vào trong là mái vòm trên hàng cột sắt, hai bên treo hai tấm bản đồ cũ khổ lớn. Mặt tiền có những ô ghi tên các nhà khoa học về điện và điện tín.'),
    sources: ['https://en.wikipedia.org/wiki/Saigon_Central_Post_Office', 'https://www.vietnamtourism.com/en/central-post-office-in-saigon-the-complete-guide-to-ho-chi-minh-city-s-colonial-landmark', 'https://mia.vn/cam-nang-du-lich/buu-dien-thanh-pho-12436'], years: { from: 1886, to: 1891, label: t('Xây từ 1886 đến 1891') },
    view: { from: [-86, 9, -62], look: [-101, 7, -95] }, bounds: { center: [-100, Y + 6, -110], size: [48, 14, 38] },
  },
  {
    ...here, id: 'nha-tho-duc-ba', name: t('Nhà thờ Đức Bà'),
    description: t('Khởi công tháng 10 năm 1877, khánh thành tháng 4 năm 1880. Gạch chở từ Marseille qua, xây để trần, không tô trát mà vẫn giữ màu hồng đỏ. Hai tháp chuông cao chừng 58 m. Tượng Đức Mẹ Hòa Bình phía trước dựng năm 1959.'),
    sources: ['https://tuoitre.vn/ten-goi-nha-tho-duc-ba-tu-buc-tuong-duc-me-hoa-binh-988690.htm', 'https://znews.vn/nha-tho-duc-ba-sai-gon-ban-dau-co-ten-la-gi-post953233.html', 'https://atlasobscura.com/places/notredame-cathedral-basilica-of-saigon'], years: { from: 1877, to: 1880, label: t('Xây từ 1877 đến 1880') },
    view: { from: [-62, 8, -48], look: [-102, 17, -64] }, bounds: { center: [-128, Y + 20, -63], size: [62, 42, 26] },
  },
  {
    ...here, id: 'toa-nha-uy-ban', name: t('Trụ sở Ủy ban Nhân dân Thành phố'),
    description: t('Xây từ năm 1898 đến 1909, hồi đó gọi là Dinh Xã Tây. Tòa nhà nhìn thẳng ra đường Nguyễn Huệ, nay là phố đi bộ xuống tới bến Bạch Đằng. Được xếp hạng di tích kiến trúc nghệ thuật quốc gia năm 2020.'),
    sources: ['https://en.wikipedia.org/wiki/Ho_Chi_Minh_City_Hall', 'https://tuoitre.vn/tru-so-ubnd-tphcm-duoc-cong-nhan-di-tich-quoc-gia-nen-dua-di-san-den-cong-chung-20201105220401497.htm', 'https://plo.vn/dau-an-nhung-cong-trinh-tram-tuoi-o-phuong-sai-gon-post860145.html'], years: { from: 1898, to: 1909, label: t('Xây từ 1898 đến 1909') },
    view: { from: [-14, 9, 7], look: [-54, 11, 0] }, bounds: { center: [-61, Y + 12, 0], size: [24, 28, 56] },
  },
  {
    ...here, id: 'ben-nha-rong', name: t('Bến Nhà Rồng'),
    description: t('Trụ sở một hãng tàu biển, dựng khoảng năm 1862 đến 1863, trên nóc có đôi rồng chầu vào giữa. Ngày 5 tháng 6 năm 1911, người thanh niên Nguyễn Tất Thành lên tàu ở bến cảng này ra đi tìm đường cứu nước. Nay nhà là chi nhánh của Bảo tàng Hồ Chí Minh.'),
    sources: ['https://nhandan.vn/ocop/tu-ben-nha-rong-ten-nguoi-sang-mai-post884609.html', 'https://www.sggp.org.vn/khoi-dong-di-san-tu-ben-nha-rong-post850033.html', 'https://en.wikipedia.org/wiki/Dragon_House_(Ho_Chi_Minh_City)'], years: { from: 1863, label: t('Dựng khoảng 1862 đến 1863') },
    view: { from: [106, 12, 130], look: [68, 7, 154] }, bounds: { center: [66, Y + 7, 152], size: [20, 17, 38] },
  },
  {
    ...here, id: 'cau-mong', name: t('Cầu Mống'),
    description: t('Cầu vòm thép bắc qua kênh Bến Nghé, làm năm 1893 đến 1894, tiền do hãng tàu Messageries Maritimes bỏ ra. Dáng cong như cầu vồng nên người ta gọi là cầu Mống. Bây giờ cầu chỉ để đi bộ.'),
    sources: ['https://plo.vn/cay-cau-kien-truc-co-nhat-tphcm-xuong-cap-nghiem-trong-post452578.html', 'https://gracesguide.co.uk/Mong_Bridge_(Vietnam)'], years: { from: 1893, to: 1894, label: t('Làm từ 1893 đến 1894') },
    view: { from: [58, 9, 92], look: [28, 5, 109] }, bounds: { center: [30, 6, 108], size: [7, 9, 26] },
  },
]

// His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'nua-cai-cho', destinationId: 'ho-chi-minh', title: t('Nửa cái chợ'), place: t('Trước cửa Nam chợ Bến Thành'),
    note: t('Vẽ được nửa cái chợ thì người đông quá, đành chừa trắng nửa kia. Sài Gòn mà, làm sao ôm hết trong một lần thương. Lần sau vô vẽ tiếp.'), back: t('Một con nhỏ ôm cây vải đứng ngay trước mặt, coi tôi vẽ, che hết cửa bên trái. Tôi không nỡ kêu nó tránh. Đôi mắt ấy đẹp hơn cái cửa.'),
    hours: [8, 11.5], drawnAt: 9.6, blank: 0.42, ...from([-39, UP, 97], Math.atan2(24, 16), -0.13, 64),
  },
  {
    id: 'thu-gui-ve-nha', destinationId: 'ho-chi-minh', title: t('Thư gửi về nhà'), place: t('Trong Bưu điện Trung tâm'),
    note: t('Mái vòm cao, nói nhỏ cũng vang. Ngồi đây viết thư, ai cũng cúi đầu giống nhau, vì ai cũng đang nhớ một người.'), back: t('Gửi về nhà một lá thư với một tấm vẽ hỏng. Tem dán lệch, cô nhân viên cười rồi đóng dấu cho luôn. Nụ cười ấy cũng đi theo thư.'),
    hours: [12, 15.5], drawnAt: 13.5, ...from([-98.3, UP, -98.4], 0.07, -0.13, 70),
  },
  {
    id: 'mai-nha-rong', destinationId: 'ho-chi-minh', title: t('Mái nhà có rồng'), place: t('Bến Nhà Rồng, bên sông Sài Gòn'),
    note: t('Hai con rồng nằm trên nóc nhà nhìn ra sông. Bao nhiêu người đã đi từ bến này, đứng đây tự nhiên muốn nói nhỏ lại, sợ chạm vào một lời từ biệt.'), back: t('Gió sông thổi bay mất cục tẩy. Vậy là tấm này không được vẽ sai, như có những lời chỉ được nói một lần.'),
    hours: [15.5, 18], drawnAt: 16.8, ...from([96.6, UP, 137], Math.atan2(25, -15), -0.12, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'ho-chi-minh', name: t('TP. Hồ Chí Minh'), view: t('Phố đi bộ Nguyễn Huệ và sông Sài Gòn'), title: { home: [92, 34, 34], look: [-20, 12, -8] },
  goals: { meet: t('Tìm cô Sáu Vải, người đo Sài Gòn bằng từng thước lụa ở cửa Nam chợ Bến Thành.'), back: t('Ba trang đã đầy tiếng phố. Về chợ, cô Sáu Vải đang ngóng.'), done: t('Dấu Sài Gòn đã in, còn ấm như nắng trưa. Đêm nay vô hẻm, để tiếng hủ tiếu gõ ru mình nhé.') },
  arrival: { seconds: 28, path: [[[250, 60, 60], [30, 30, 0]], [[170, 34, 26], [30, 16, 0]], [[112, 16, 4], [20, 8, 0]], [[60, 9, 2], [-52, 9, 0]], [[4, 12, 8], [-60, 9, 30]], [[-28, 11, 58], [-64, 7, 84]], [[-44, 6, 90], [-60, 4, 81]]] },
  stage: {
    mist: (hour) => 0.0022 * smoothstep(3, 5, hour) * (1 - smoothstep(6.5, 8.5, hour)), showers: [[18.3, 19.9]], land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, woods: [], tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED },
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: plumeria, spots: made.FRANGIPANIS, trunk: TRUNK.frangipani }, { make: blooms, spots: made.BLOOMS }, { make: leaves, spots: made.CARPETS }],
    boats: { models: { waterbus, barge, ghe: () => ghe('#2f6f8d'), sampan }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'waterbus', half: WATERBUS_HALF, seat: [0.2, 0.7, 0.85], pace: 6, guests: [{ at: [-2.9, 0.7, 0.85], turn: 0 }, { at: [-2.9, 0.7, -0.85], turn: 0 }, { at: [-1.4, 0.7, -0.85], turn: 0 }] } },
  },
  spots: [
    { id: 'cho-ben-thanh', name: t('Chợ Bến Thành'), position: [-48, UP, 88], yaw: S / 2 }, { id: 'nguyen-hue', name: t('Phố đi bộ Nguyễn Huệ'), position: [-6, UP, 4], yaw: S / 2 }, { id: 'nha-tho', name: t('Nhà thờ Đức Bà và Bưu điện'), position: [-85.4, UP, -70.4], yaw: 0.75 },
    { id: 'hem', name: t('Trong hẻm'), position: [12, UP, -38], yaw: -S / 2 }, { id: 'bach-dang', name: t('Bến Bạch Đằng'), position: [94, UP, 4], yaw: -S / 2 }, { id: 'nha-rong', name: t('Bến Nhà Rồng'), position: [93, UP, 146], yaw: 2 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'com-tam', name: t('Cơm tấm sườn bì chả'), description: t('Tấm là hạt gạo bể, hồi xưa là phần của nhà nghèo. Giờ thành món Sài Gòn ai cũng ăn, sáng trưa chiều tối đều có: sườn nướng than, bì trộn thính, chả trứng hấp, mỡ hành, chan nước mắm chua ngọt.'),
      sources: ['https://tuoitre.vn/com-tam-sai-gon-tu-binh-dan-den-sang-trong-20180521123447473.htm', 'https://plo.vn/sai-gon-de-nhut-com-tam-sa-bi-chuong-post494611.html', 'https://en.wikipedia.org/wiki/C%C6%A1m_t%E1%BA%A5m'],
      parts: [{ icon: 'rice', name: t('Cơm tấm') }, { icon: 'meat', name: t('Sườn nướng') }, { icon: 'egg', name: t('Chả trứng') }, { icon: 'sauce', name: t('Nước mắm') }], serving: t('Chan nước mắm lên cơm nha, đừng chấm. Sài Gòn thương ai là thương đẫm vậy đó.'),
    },
    {
      ...here, id: 'hu-tieu', name: t('Hủ tiếu gõ'), description: t('Xe hủ tiếu đậu đầu hẻm, người phụ đi vòng vòng gõ hai thanh tre lóc cóc. Nghe tiếng gõ là biết có đồ ăn khuya, gọi một tiếng là tô nóng bưng tới tận nhà.'),
      sources: ['https://vnexpress.net/hu-tieu-go-loc-coc-dem-khuya-2961749.html', 'https://voh.com.vn/doi-song/dem-sai-gon-nho-tieng-hu-tieu-go-373706.html'],
      parts: [{ icon: 'noodles', name: t('Hủ tiếu') }, { icon: 'meat', name: t('Thịt heo') }, { icon: 'shrimp', name: t('Tôm') }, { icon: 'herbs', name: t('Hẹ, xà lách') }], serving: t('Nóng nghen. Ăn hết nước lèo đi, cái ngon nằm ở dưới đó, như lòng người Sài Gòn vậy.'),
    },
    {
      ...here, id: 'ca-phe-vot', name: t('Cà phê vợt'), description: t('Cà phê bỏ trong cái vợt vải, nhúng vô siêu nước sôi trên lò than. Trước khi có phin nhôm thì Sài Gòn uống kiểu này. Giờ chỉ còn vài quán nấu bằng vợt.'),
      sources: ['https://tuoitre.vn/ca-phe-vot-co-noi-o-sai-gon-gi-cung-tu-tu-20220604070841798.htm', 'https://vnexpress.net/ca-phe-vot-o-sai-gon-2877860.html', 'https://daidoanket.vn/thom-mai-ca-phe-vot-10299564.html'],
      parts: [{ icon: 'coffee', name: t('Cà phê') }, { icon: 'milk', name: t('Sữa đặc, nếu thích') }], serving: t('Ly này đậm à. Uống xong là thức với Sài Gòn tới khuya luôn.'),
    },
  ],
  counters: [
    counter('ca-phe-vot', made.COUNTERS.vot, t('Gọi một ly cà phê vợt')), counter('com-tam', made.COUNTERS.tam, t('Gọi một dĩa cơm tấm')), counter('hu-tieu', made.COUNTERS.hutieu, t('Gọi một tô hủ tiếu')),
    { id: 'market-stall', position: [made.STALL[0], UP, made.STALL[2]], radius: 2.4, prompt: t('Mua cà phê, nước, bánh mì'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi', 'banh-mi'] } },
  ],
  guide: {
    npc: { id: 'co-sau-vai', name: t('Cô Sáu Vải'), position: [made.CLOTH[0] - 1.1, UP, made.CLOTH[2]], yaw: -S / 2, look: { body: 'local-ba-ba', shirt: '#2f6d6a', trousers: '#22282b', tan: 0.35 } },
    hints: {
      'nua-cai-cho': t('Muốn vẽ cái đồng hồ thì ra bãi trước cửa Nam. Buổi sáng, tám chín giờ, đứng xéo xéo cho thấy cái tháp, nắng lúc đó còn hiền.'), 'thu-gui-ve-nha': t('Bưu điện ở kế bên nhà thờ. Vô hẳn trong sảnh, đứng giữa mà nhìn thẳng vô cuối phòng. Đầu giờ chiều nắng rọi xuống, sáng như một lá thư vừa mở.'), 'mai-nha-rong': t('Nhà Rồng thì qua Cầu Mống mà đi bộ, không thì ra Bạch Đằng ngồi buýt sông cho gió nó vuốt tóc. Tới đó chừng bốn năm giờ chiều.'),
    },
    first: [
      them(t('Vải may áo dài, áo bà ba, có hết nè con. Lựa đi, cô đo cho đủ thước, dư một chút cho tà áo nó bay.')),
      {
        ...me('...'), choices: [
          { text: t('Cô coi giùm con trang này. Ông con vẽ có nửa cái chợ thôi.'), then: [them(t('Trời đất! Con nhỏ ôm cây vải đứng che hết cửa bên trái là tui đó. Tui đứng coi ổng vẽ cả tiếng, thấy cái chợ nở ra trên giấy như bông.'))] },
          { text: t('Cô bán vải ở đây lâu chưa cô?'), then: [them(t('Từ hồi má tui còn bán. Tui mười tuổi đã ôm vải chạy từ cửa Nam qua cửa Bắc. Có bữa mải coi một ông vẽ cái chợ, quên cả đường về với má.'))] },
        ],
      },
      them(t('Vậy là tại tui mà cái chợ thiếu mất một nửa. Ổng có quay lại vẽ tiếp không?')), me(t('Dạ không cô. Con đi vẽ tiếp nửa còn lại cho ông.')),
    ],
    after: [them(t('Vậy đi đi. Lần này tui né qua một bên, nhường cho nắng nó đứng. Xong ba tấm nhớ ghé, tui có cái này để dành.')), them(t('Xe ở đây đông như nước. Qua đường cứ đi từ từ, đừng chạy, dòng sông đó tự rẽ cho mình qua.'))],
    finish: [them(t('Đủ hai cánh cửa rồi. Đẹp quá. Bốn chục năm tui mới thấy lại cái mặt chợ hồi đó, thấy luôn con nhỏ hồi đó.')), them(t('Con dấu này tui nhờ thợ khắc từ cây thước gỗ của má. Thước đo vải mà, một tấc là đủ một tấc. Thương cũng vậy, không thiếu phân nào. Cho con đó.')), me(t('Con cảm ơn cô. Con sẽ kể với ông là cô đã né qua một bên, cho cả Sài Gòn bước vô tranh.'))],
    later: [them(t('Đói chưa? Vô hẻm sau đường Nguyễn Huệ ấy, đêm nghe lóc cóc là có hủ tiếu. Tiếng gõ đó ru cả thành phố ngủ.'))],
  },
  people: [
    ...HELPERS,
    { id: 'ong-ba-vot', name: t('Ông Ba Vợt'), position: [made.COUNTERS.vot[0], UP, made.COUNTERS.vot[2] + 1.1], yaw: 0, look: { body: 'male-adult-14', shirt: '#d9d4c6', tan: 0.45 } }, { id: 'chi-tam-com', name: t('Chị Tư Cơm'), position: [made.COUNTERS.tam[0], UP, made.COUNTERS.tam[2] + 1.1], yaw: 0, look: { body: 'female-adult-09', shirt: '#c9607a', tan: 0.35 } }, { id: 'anh-go', name: t('Anh Út Gõ'), position: [made.COUNTERS.hutieu[0], UP, made.COUNTERS.hutieu[2] + 1.1], yaw: 0, look: { body: 'male-adult-01', shirt: '#3f5a6a', tan: 0.5 } }, { id: 'co-nam', name: t('Cô Năm'), position: [made.STALL[0], UP, made.STALL[2] + 1.1], yaw: 0, look: { body: 'female-adult-03', shirt: '#e0a032', tan: 0.35 } },
    { id: 'bac-tai', name: t('Bác Tài'), position: [-46.4, UP, 102.6], yaw: -S / 2, look: { body: 'male-adult-09', shirt: '#6a7a8a', trousers: '#3a3a32', tan: 0.6, hat: true }, lines: () => [them(t('Hồi trước xích lô chạy đầy đường. Giờ còn chở khách đi coi phố thôi, mà chậm vậy mới kịp thương từng góc phố.')), them(t('Muốn đi nhanh thì lấy xe máy. Nhớ nhường người ta, ở đây ai cũng tưởng mình đang trễ hẹn với ai đó.'))] },
    { id: 'chu-buyt', name: t('Chú Bảy'), position: [98, UP, -9.6], yaw: S / 2, look: { body: 'male-adult-14', shirt: '#1f5f94', trousers: '#22282b', tan: 0.45 }, lines: () => [them(t('Buýt sông đó con. Bước lên là đi, vòng ngoài sông coi mấy tòa nhà soi bóng rồi ghé Nhà Rồng.')), them(t('Chiều tối đi là đẹp nhất, hai bên lên đèn, sông như mặc áo kim sa.'))] },
  ],
  lost: (x, _, z) => x < -190 || x > 262 || z < -200 || z > 232,
  sounds: { sea: (x, y, z) => 0.12 * Math.exp(-Math.max(-offShore(x, z), 0) / 12) * Math.exp(-Math.max(y - 3, 0) / 10), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : 'hard') },
  bike: { position: [-36.4, UP, 77], yaw: -S / 2 }, canDrive: made.canDrive,
}
