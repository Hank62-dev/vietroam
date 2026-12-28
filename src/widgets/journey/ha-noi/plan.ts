import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { AO_DAI, inDress } from '@/features/locals'
import { t } from '@/shared/i18n'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, frangipani, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { GoldenTurtle } from './GoldenTurtle'
import { CITY, JADE, land, onLawn, TURTLE } from './land'
import * as made from './layout'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'

const here = { destinationId: 'ha-noi', provinceId: 'ha-noi' }, { offShore } = land, UP = CITY + 0.05
const tree = () => shadeTree(3), shrub = () => bush(4), flowers = () => bush(9, true)
const [px, , pz] = made.PAVILION

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'thap-rua', name: t('Tháp Rùa, hồ Hoàn Kiếm'),
    description: t('Tháp nhỏ đứng một mình trên gò đất giữa hồ, cao 8,8 m, xây vào cuối thế kỷ 19. Người ta kể vua Lê Lợi đã trả gươm cho rùa thần ở hồ này, nên hồ có tên Hoàn Kiếm, nghĩa là trả lại gươm.'),
    sources: ['https://en.wikipedia.org/wiki/Turtle_Tower', 'https://tuoitre.vn/thap-rua-goc-nhin-binh-yen-cua-ha-noi-20180730093535287.htm'],
    figure: { kind: 'scale', shape: 'turtle-tower', metres: 8.8, beside: 'person', square: 0.8, caption: t('Tháp Rùa cao 8,8 m, bằng năm người đứng chồng lên nhau.') },
    view: { from: [-34, 6, 62], look: [TURTLE.x, 5, TURTLE.z] }, bounds: { center: [TURTLE.x, 5.4, TURTLE.z], size: [8, 9, 7] },
  },
  {
    ...here, id: 'the-huc', name: t('Cầu Thê Húc và đền Ngọc Sơn'),
    description: t('Cầu gỗ sơn đỏ 15 nhịp dẫn ra đảo Ngọc. Danh sĩ Nguyễn Văn Siêu cho dựng cầu và Tháp Bút năm 1865, lúc ông tu sửa đền Ngọc Sơn. Thê Húc có nghĩa là nơi đậu lại của ánh nắng ban mai.'),
    sources: ['https://en.wikipedia.org/wiki/Th%C3%AA_H%C3%BAc_Bridge', 'https://nhandan.vn/hoi-cac-nha-su-hoc-post514503.html'], years: { from: 1865, label: t('Dựng năm 1865') },
    view: { from: [38, 9, -34], look: [22, 3, -61] }, bounds: { center: [29, 2.6, -59.5], size: [36, 4, 6] },
  },
  {
    ...here, id: 'van-mieu', name: t('Văn Miếu và Khuê Văn Các'),
    description: t('Khuê Văn Các dựng năm 1805, gác gỗ tám mái đứng trên bốn trụ gạch, cửa sổ tròn tỏa tia như sao Khuê. Sau gác là giếng Thiên Quang và 82 bia tiến sĩ, khắc tên những người đỗ các khoa thi từ 1442 đến 1779. Ở ngoài đời, Văn Miếu cách hồ Gươm chừng hai cây số.'),
    sources: ['https://www.vietnamplus.vn/khue-van-cac-hon-cot-van-hien-cua-thu-do-nghin-nam-tuoi-post1145743.vnp', 'https://baolamdong.vn/van-mieu-quoc-tu-giam-cam-nang-kham-pha-di-tich-nghin-nam-411008.html'],
    figure: { kind: 'count', shape: 'stele', count: 82, caption: t('82 bia tiến sĩ, mỗi bia đặt trên lưng một con rùa đá.') },
    view: { from: [px + 14, 9, pz - 26], look: [px, 6, pz] }, bounds: { center: [px, 6, pz], size: [9, 12, 9] },
  },
  {
    ...here, id: 'pho-co', name: t('Phố cổ Hà Nội'),
    description: t('Nhiều phố ở đây mang chữ Hàng, theo nghề hay thứ mà cả phố cùng làm, cùng bán: Hàng Bạc làm đồ bạc, Hàng Buồm từng bán buồm. Có phố còn giữ nghề, có phố giờ chỉ còn giữ tên.'),
    sources: ['https://nhandan.vn/ha-noi-con-bao-nhieu-pho-mang-chu-hang-post559547.html', 'https://vnexpress.net/chuyen-pho-co-ha-noi-5122545.html'],
    view: { from: [6, 13, -112], look: [-14, 5, -140] }, bounds: { center: [0, 7, -140], size: [168, 14, 20] },
  },
]

// Grandfather's words are fiction. He saw the city in the 1980s, with bicycles instead of motorbikes.
const SKETCHES: Sketch[] = [
  {
    id: 'thap-giua-ho', destinationId: 'ha-noi', title: t('Cái tháp giữa hồ'), place: t('Lối đi ven hồ, bên gánh nước chè'),
    note: t('Sương chưa tan hết. Cái tháp như lá thư ai để quên giữa hồ, cả thành phố đi vòng quanh mà chẳng ai nỡ mở ra đọc.'), back: t('Bà bán chè ngồi đây ba mươi năm, bảo chưa sớm nào hồ giống sớm nào. Thế mới là yêu, tôi nghĩ.'),
    hours: [5.4, 9.5], drawnAt: 7, ...from([-50, UP, 46], -1.5, -0.02, 29),
  },
  {
    id: 'cau-do', destinationId: 'ha-noi', title: t('Cây cầu đỏ'), place: t('Mép hồ phía đông, chếch về bên phải đầu cầu'),
    note: t('Cong như một nét mày. Tôi vẽ xong mới nhớ ra mình chưa ăn sáng, chỉ mới uống no một hồ nắng.'), back: t('Có đôi vợ chồng già dắt nhau qua cầu, tới giữa thì đứng lại, chẳng để làm gì. Chỉ để đứng cạnh nhau.'),
    hours: [6, 17], drawnAt: 8.6, ...from([46.5, UP, -42.5], 0.98, 0.02, 58),
  },
  {
    id: 'gac-tam-mai', destinationId: 'ha-noi', title: t('Gác tám mái'), place: t('Văn Miếu, đứng cạnh giếng Thiên Quang nhìn lại'),
    note: t('Bốn trụ gạch thô thế mà nâng được một thứ nhẹ như lồng đèn, nhẹ như một câu thơ. Người xưa biết để trống chỗ cần trống, cho trăng vào.'), back: t('Ông thủ từ cho tôi nán lại sau giờ đóng cửa. Lúc ra, ông hỏi tôi học hành tới đâu. Tôi thưa: cháu đang học nhìn.'),
    hours: [7, 17.5], drawnAt: 15, ...from([px + 9.8, UP, 9.6], Math.PI - 0.67, -0.25, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'ha-noi', name: t('Hà Nội'), view: t('Hồ Hoàn Kiếm, Tháp Rùa giữa mặt nước xanh'), title: { home: [-30, 5.4, 62], look: [6, 4.4, 28] },
  goals: { meet: t('Tìm cô Nhàn, người rót từng chén nước chè bên bờ hồ còn vương sương.'), back: t('Ba trang đã thắm màu Hà Nội. Về bờ hồ, cô Nhàn đang ủ ấm một chén chè đợi cháu.'), done: t('Dấu Hà Nội đã son trên giấy. Đi một vòng hồ lúc phố lên đèn nhé, nghe thành phố thì thầm với nước.') },
  arrival: { seconds: 24, path: [[[150, 74, 150], [0, 6, 0]], [[70, 44, 100], [0, 6, 20]], [[34, 20, 84], [2, 5, 30]], [[6, 9, 74], [6, 4, 20]], [[-22, 6, 62], [10, 3.4, 10]], [[-44, 4, 52], [0, 3.4, 40]]] },
  stage: {
    Modern: GoldenTurtle, land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, tables: made.TABLES, signs: SIGNS, lanterns: made.LANTERNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: inDress(made.STANDERS, { ...AO_DAI, share: 0.2 }), walks: made.WALKS,
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }, { make: () => frangipani(2), spots: [{ at: [JADE.x + 5, CITY, JADE.z + 3], turn: 1, scale: 0.8 }], trunk: TRUNK.frangipani }],
    traffic: { roads: made.ROADS, parked: made.PARKED },
  },
  spots: [
    { id: 'bo-ho', name: t('Bờ hồ Hoàn Kiếm'), position: [-53, UP, 48.6], yaw: -Math.PI / 2 }, { id: 'cau-the-huc', name: t('Cầu Thê Húc'), position: [60, UP, -57], yaw: Math.PI / 2 }, { id: 'den-ngoc-son', name: t('Đền Ngọc Sơn'), position: [JADE.x - 2, CITY, JADE.z + 3.2], yaw: 0 },
    { id: 'pho-co-spot', name: t('Phố cổ'), position: [-6, UP, -146], yaw: 0 }, { id: 'van-mieu-cong', name: t('Cổng Văn Miếu'), position: [px, UP, 70], yaw: 0 }, { id: 'gieng', name: t('Giếng Thiên Quang'), position: [px, UP, 13], yaw: Math.PI },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'pho-bo', name: t('Phở bò'), description: t('Bánh phở mềm, thịt bò thái mỏng, nước dùng ninh từ xương. Chưa ai chắc phở ra đời từ món nào, nhưng những người gánh phở từ Nam Định lên đã góp phần làm nên phở Hà Nội. Năm 2024 phở Hà Nội thành di sản văn hóa phi vật thể quốc gia.'),
      sources: ['https://nhandan.vn/post-823904.html', 'https://nongnghiepmoitruong.vn/tri-thuc-nong-dan/pho-ha-noi-va-pho-nam-dinh-trong-mien-tri-thuc-dan-gian-d396738.html'],
      parts: [{ icon: 'noodles', name: t('Bánh phở') }, { icon: 'meat', name: t('Thịt bò') }, { icon: 'herbs', name: t('Hành lá') }, { icon: 'lime', name: t('Chanh, ớt') }], serving: t('Nếm nước trước đã rồi hẵng vắt chanh nhé. Phở ngon như người Hà Nội, phải làm quen từ từ.'),
    },
    {
      ...here, id: 'bun-cha', name: t('Bún chả'), description: t('Thịt ba chỉ và chả viên nướng trên than hoa, thả vào bát nước chấm chua ngọt có đu đủ xanh, cà rốt. Bún và rau để riêng, ăn tới đâu gắp tới đó.'),
      sources: ['https://vnexpress.net/bun-cha-ha-noi-huong-vi-xua-4594150.html', 'https://www.vtcnews.vn/bun-cha-xung-dang-duoc-goi-la-nghe-thuat-va-nguoi-lam-ra-mon-an-nay-la-1-nghe-si-ar617425.html'],
      parts: [{ icon: 'skewer', name: t('Thịt nướng than') }, { icon: 'noodles', name: t('Bún rối') }, { icon: 'sauce', name: t('Nước chấm đu đủ') }, { icon: 'herbs', name: t('Rau sống') }], serving: t('Quạt than nãy giờ cay cả mắt đây. Ăn lúc còn xèo xèo nhé, khói là phần thơ của bún chả đấy.'),
    },
  ],
  counters: [counter('pho-bo', made.COUNTERS.pho, t('Gọi một bát phở bò')), counter('bun-cha', made.COUNTERS.cha, t('Gọi một suất bún chả')), { id: 'egg-coffee', position: made.EGG, radius: 2.4, prompt: t('Mua cà phê, bánh mì'), action: { type: 'take', itemIds: ['ca-phe', 'banh-mi'] } }],
  guide: {
    npc: { id: 'co-nhan', name: t('Cô Nhàn'), position: [made.TEA[0] - 0.9, CITY, made.TEA[2] + 0.5], yaw: -Math.PI / 2, look: { body: 'female-adult-09', shirt: '#6a5a7a', trousers: '#2b2f36', tan: 0.45 } },
    hints: {
      'thap-giua-ho': t('Tấm cái tháp thì ông vẽ ngay chỗ này này, ra lối đi sát hồ là thấy. Ra sớm nhé, lúc sương còn ngủ trên mặt nước.'),
      'cau-do': t('Cầu đỏ ở bờ bên kia. Đừng đứng ngay đầu cầu, đi chếch sang phải một đoạn, sát mép nước, mới thấy nó cong như môi người đang cười.'),
      'gac-tam-mai': t('Tấm gác nhiều mái là Khuê Văn Các trong Văn Miếu, theo con phố phía tây. Đi qua gác, tới cạnh giếng rồi ngoảnh lại mà nhìn. Cái đẹp hay đứng sau lưng mình.'),
    },
    first: [
      them(t('Ngồi xuống làm chén chè đi cháu. Thấy cháu đi quanh hồ mấy vòng rồi, như đi tìm một câu thơ đánh rơi.')),
      {
        ...me('...'), choices: [
          { text: t('Cháu tìm mấy chỗ ông cháu từng vẽ ạ.'), then: [them(t('Ông họa sĩ đi cái xe đạp kêu cót két chứ gì? Sáng nào cũng ghé hàng mẹ cô, uống một chén chè mà say cả một hồ nước.'))] },
          { text: t('Cô bán ở đây lâu chưa ạ?'), then: [them(t('Mẹ cô rót trước, giờ tới cô rót. Cái ấm giỏ này còn nhiều tuổi hơn cháu, ủ cả một thời con gái đấy.'))] },
        ],
      },
      them(t('Hồi ấy phố toàn xe đạp với tàu điện leng keng, tiếng chuông rơi đầy đường. Giờ xe đông, sang đường cứ đi đều chân, đừng chạy.')),
    ],
    after: [
      them(t('Khoan đi đã. Nhìn ra phía tháp mà xem, thỉnh thoảng có cái mai vàng nổi lên, như mặt trăng quên lặn.')),
      them(t('Cụ Rùa thật thì mất năm 2016, dài hơn hai mét, giờ nằm trong đền Ngọc Sơn. Còn cụ mà cô thấy ban đêm, sáng rực, miệng ngậm gươm, thì chỉ ai còn biết mơ mới gặp.')),
      them(t('Muốn đi nhanh thì lấy cái xe máy dựng bên đường kia. Nhưng phố này đẹp nhất là lúc đi chậm.')), them(t('Đủ ba tấm thì ghé lại, cô có cái này gửi cháu. Nó đợi cháu lâu hơn cả cô.'))],
    finish: [them(t('Đâu, cô xem nào... Trời, cái tháp vẫn y như thế, hồ vẫn xanh như thế, chỉ người ngồi vẽ là đã hóa thành người khác.')), them(t('Ông cháu có lần quên ví, để lại con dấu này làm tin. Mẹ cô cất mãi, bảo: nợ một chén chè thôi, mà nợ cả một đời thương nhớ.')), me(t('Vậy hôm nay cháu xin trả chén chè đó, trả bằng cả ba bức tranh ạ.'))],
    later: [them(t('Tối nay ra đây mà xem, Rùa Vàng ngậm gươm bơi quanh tháp, trăng tan trên lưng. Ngày xưa vua Lê Lợi trả gươm cho cụ ở chính hồ này, người ta kể thế.')), them(t('Rảnh thì ra ngồi với cô. Hồ này ngồi cả đời chưa chán, vì mỗi ngày nó soi một mình khác.'))],
  },
  people: [
    ...HELPERS,
    { id: 'bac-vinh', name: t('Bác Vinh'), position: [made.COUNTERS.pho[0], UP, made.COUNTERS.pho[2] - 1.12], yaw: Math.PI, look: { body: 'male-adult-09', shirt: '#e8e4da', tan: 0.4 } }, { id: 'chi-thoa', name: t('Chị Thoa'), position: [made.COUNTERS.cha[0], UP, made.COUNTERS.cha[2] - 1.12], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#b8606a', tan: 0.4 } }, { id: 'anh-dung', name: t('Anh Dũng'), position: [made.EGG[0], UP, made.EGG[2] - 0.75], yaw: Math.PI, look: { body: 'male-adult-01', shirt: '#4f6a5a', tan: 0.35 } },
    {
      id: 'ong-do-tuong', name: t('Ông đồ Tường'), position: [made.INK[0], CITY, made.INK[2] - 0.58], yaw: Math.PI, look: { body: 'local-ao-dai-man', shirt: '#2a2f3a', trousers: '#e8e4da', tan: 0.35 },
      lines: () => [them(t('Xin chữ gì nào? Người đi thi xin chữ Đỗ, người đang yêu xin chữ Duyên, người đi xa thì nên xin chữ An.')), me(t('Cháu tên An ạ.')), them(t('Thế thì có sẵn rồi, xin làm gì nữa. Đi đi, chữ nằm trong từng bước chân cháu đấy.'))],
    },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 330,
  sounds: {
    sea: (x, y, z) => 0.1 * Math.exp(-Math.max(-offShore(x, z), 0) / 8) * (y < 6 ? 1 : 0), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : onLawn(x, z) && y < CITY + 0.2 ? 'grass' : 'hard'),
  },
  bike: { position: [-67.6, CITY + 0.03, 52], yaw: 0 }, canDrive: made.canDrive,
}
