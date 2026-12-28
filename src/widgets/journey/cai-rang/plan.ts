import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { BA_BA, inDress } from '@/features/locals'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { BOAT_HALF, rowingBoat } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, coconutPalm, hyacinth, nipaPalm, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { CITY, HOUSE, land, RAFT } from './land'
import * as made from './layout'
import { cargoBoat, fruitBoat, kitchenBoat } from './models'
import { SIGNS } from './signs'
import { TASKS } from './tasks'

const here = { destinationId: 'cai-rang', provinceId: 'can-tho' }, { offShore } = land, UP = CITY + 0.06, { FLOOR } = made
const tree = () => shadeTree(6), shrub = () => bush(3), flowers = () => bush(12, true), nipa = () => nipaPalm(7), floating = () => hyacinth(5)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'cho-noi', name: t('Chợ nổi Cái Răng'),
    description: t('Chợ họp ngay trên sông từ đầu thế kỷ 20, cách trung tâm Cần Thơ chừng 5 km. Có thời mỗi sớm 500 đến 600 ghe đậu kín gần hai phần ba mặt sông. Nay đường bộ thuận tiện hơn nên ghe thưa dần. Năm 2016, chợ được ghi nhận là di sản văn hóa phi vật thể.'),
    sources: ['https://vnexpress.net/du-lich/buoi-sang-tren-cho-noi-cai-rang-3988950.html', 'https://vnexpress.net/vang-ghe-thuyen-cho-noi-lon-nhat-mien-tay-nguy-co-xoa-so-4570813.html', 'https://vov.vn/du-lich/bao-ton-cho-noi-cai-rang-theo-huong-hai-hoa-tu-nhien-tu-tao-786674.vov'],
    view: { from: [40, 9, -20], look: [78, 1, 2] }, bounds: { center: [80, 3, 2], size: [52, 7, 22] },
  },
  {
    ...here, id: 'cay-beo', name: t('Cây bẹo'),
    description: t('Cây sào cao 3 đến 5 m dựng trên ghe, bán gì thì treo thứ đó lên để khách nhận ra từ xa. Có thứ bán mà không treo, như hủ tiếu hay cà phê. Có thứ treo một đằng bán một nẻo: treo tàu lá dừa nghĩa là bán chính chiếc ghe.'),
    sources: ['https://vnexpress.net/du-lich/buoi-sang-tren-cho-noi-cai-rang-3988950.html'],
    view: { from: [6, 5.4, -14], look: [-6, 3.4, 0] }, bounds: { center: [-7, 4, 2], size: [18, 6, 14] },
  },
  {
    ...here, id: 'cho-can-tho', name: t('Nhà lồng chợ Cần Thơ'),
    description: t('Khu nhà lồng cổ bên bến Ninh Kiều, xây năm 1915, cùng thời với chợ Bến Thành ở Sài Gòn. Người ta từng gọi là chợ Nam Kỳ lục tỉnh, vì hàng hóa cả miền Tây theo đường sông đổ về đây.'),
    sources: ['https://vnexpress.net/cong-trinh-bieu-tuong-cua-cac-thanh-pho-du-lich-3378501.html'], years: { from: 1915, label: t('Xây năm 1915') },
    view: { from: [-96, 9, -46], look: [-110, 5, -74] }, bounds: { center: [-110, 6, -83], size: [44, 12, 25] },
  },
  {
    ...here, id: 'lo-hu-tieu', name: t('Lò hủ tiếu'),
    description: t('Bột gạo tráng mỏng trên nồi hơi, chín là vớt ngay rồi trải lên ré tre dài gần 2 m, mỗi ré bốn bánh. Phơi một đến hai con nắng cho ráo rồi mới đem cắt sợi. Có lò trong vùng nổi lửa từ 4 giờ sáng.'),
    sources: ['https://vnexpress.net/lo-hu-tieu-ba-doi-o-can-tho-3983123.html'],
    view: { from: [92, 6, 50], look: [104, 2, 66] }, bounds: { center: [98, 3, 66], size: [42, 5, 28] },
  },
  {
    ...here, id: 'nha-co', name: t('Nhà cổ Bình Thủy'),
    description: t('Nhà của họ Dương, dựng lần đầu năm 1870 và sửa lại đầu thế kỷ 20. Bên ngoài là dáng dinh thự Pháp, bên trong vẫn là gian thờ tổ tiên. Dưới nền gạch bông có lót một lớp muối hột dày chừng 10 cm. Nhà từng lên phim “Người tình”.'),
    sources: ['https://vnexpress.net/ngoi-nha-co-dep-nhat-mien-tay-3103185.html', 'https://baovanhoa.vn/du-lich/theo-dau-chan-nguoi-tinh-o-xu-tay-do-74400.html'], years: { from: 1870, label: t('Dựng lần đầu năm 1870') },
    view: { from: [-38, 7, 76], look: [-30, 5, 92] }, bounds: { center: [HOUSE.x, 6, HOUSE.z], size: [25, 10, 18] },
  },
]

// Grandfather's words are fiction. He never came here: a boatman he met in Sài Gòn told him about it.
const SKETCHES: Sketch[] = [
  {
    id: 'cho-tren-ngon-sao', destinationId: 'cai-rang', title: t('Cái chợ treo trên ngọn sào'), place: t('Bè nổi giữa chợ, góc phía đông'),
    note: t('Chưa đi. Ông lái ghe kể: chợ không có bảng hiệu, muốn mua gì cứ ngó lên ngọn sào. Tôi vẽ theo lời ông, sào nào cũng cao quá trang giấy, chạm tới mây.'), back: t('Hỏi: vậy treo lá dừa là bán lá dừa sao? Ông cười ngất: không, là bán luôn chiếc ghe, bán luôn một đời lênh đênh.'),
    hours: [5.4, 9.5], drawnAt: 6.6, ...from([39.6, FLOOR, -9.8], Math.atan2(39.6 - 74, -9.8 - 1.5), -0.08, 46),
  },
  {
    id: 'san-phoi-trang', destinationId: 'cai-rang', title: t('Sân phơi trắng'), place: t('Đầu sân lò hủ tiếu, phía bến'),
    note: t('Ông lái nói sáng nào ngang qua lò hủ tiếu cũng tưởng nhà ai phơi trăng rằm. Vẽ thử một sân đầy trăng.'), back: t('Muốn ngon phải có nắng. Trời mưa ba bữa là cả xóm ngồi ngó trời, ngóng nắng như ngóng người thương.'),
    hours: [7, 15.5], drawnAt: 9, ...from([102.4, UP, 50.6], Math.atan2(102.4 - 107.4, 50.6 - 62), -0.16, 62),
  },
  {
    id: 'nha-hai-mat', destinationId: 'cai-rang', title: t('Ngôi nhà hai mặt'), place: t('Trước cổng nhà cổ Bình Thủy'),
    note: t('Có ngôi nhà ngoài Tây trong Ta. Ông lái ghe chỉ đứng ngoài cổng, nên bên trong tôi để trắng, như để dành một căn phòng cho giấc mơ.'), back: t('Người nào tới được thì vô thắp giùm ông bà người ta một nén nhang, rồi vẽ nốt. Vẽ nhẹ tay, kẻo động người xưa.'),
    hours: [14, 18], drawnAt: 16, ...from([-30, UP, 66.4], Math.PI, -0.06, 56),
  },
]

export const PLAN: PlacePlan = {
  id: 'cai-rang', name: t('Cái Răng'), view: t('Cái Răng, chợ nổi trên sông Cần Thơ'), title: { home: [14, 6, -22], look: [66, 2, 2] },
  goals: { meet: t('Tìm dì Tư Ghe, người lớn lên trên sóng, ở bến Ninh Kiều.'), back: t('Ba trang đã đủ màu phù sa. Về bến Ninh Kiều, dì Tư Ghe đang cắm sào đợi.'), done: t('Dấu Cái Răng đã in, còn chòng chành theo con nước. Mai dậy sớm ra bè, ăn tô hủ tiếu giữa một sông sương nhé.') },
  arrival: { seconds: 26, path: [[[196, 34, 34], [120, 4, 4]], [[140, 22, 26], [70, 3, 0]], [[104, 12, 18], [40, 3, -4]], [[52, 8, -20], [-10, 3, 0]], [[0, 7, -18], [-60, 4, -20]], [[-54, 8, -22], [-110, 5, -60]], [[-88, 7, -34], [-106, 3, -56]]] },
  stage: {
    // Fog on the river before the sun is up
    mist: (hour) => 0.009 * smoothstep(3, 5, hour) * (1 - smoothstep(6.2, 8, hour)),
    showers: [[10, 11.4]], land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, tables: made.TABLES, signs: SIGNS, lanterns: made.LANTERNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: inDress(made.STANDERS, BA_BA), walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED },
    plants: [{ make: nipa, spots: made.NIPAS }, { make: coconutPalm, spots: made.PALMS, trunk: TRUNK.coconut }, { make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }, { make: floating, spots: made.HYACINTHS }],
    boats: {
      old: true,
      models: {
        boat: rowingBoat, kitchen: kitchenBoat, fruit: fruitBoat, khom: () => cargoBoat('khom', '#6a4a34', '#a08a5c', 1), bi: () => cargoBoat('bi', '#4a5a52', '#8f9a9c', 2), 'dua-hau': () => cargoBoat('dua-hau', '#7a5236', '#9a7a4a', 3), 'bap-cai': () => cargoBoat('bap-cai', '#3f6270', '#a5684a', 4),
        khoai: () => cargoBoat('khoai', '#5f4634', '#8f9a9c', 5), hanh: () => cargoBoat('hanh', '#4f6a4a', '#a08a5c', 6), 'la-dua': () => cargoBoat('la-dua', '#6f5a44', '#9a7a4a', 7),
      },
      fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'boat', half: BOAT_HALF, seat: [0.5, 0.42, 0], pace: 4.2, crew: { at: [-2.1, 0.12, 0], look: { body: 'female-adult-12', shirt: '#3a3342', trousers: '#23252c', tan: 0.65, hat: true }, act: 'scull' } },
    },
  },
  spots: [
    { id: 'ninh-kieu', name: t('Bến Ninh Kiều'), position: [-104, UP, -49], yaw: 2.4 }, { id: 'cho-noi', name: t('Bè nổi giữa chợ'), position: [24, FLOOR, -9], yaw: -1.8 }, { id: 'nha-long', name: t('Trước nhà lồng chợ'), position: [-104, UP, -54.6], yaw: 0.3 },
    { id: 'lo-hu-tieu', name: t('Lò hủ tiếu'), position: [97.6, UP, 53.4], yaw: Math.PI }, { id: 'cau-khi', name: t('Đầu cầu khỉ'), position: [51, UP, 64], yaw: Math.PI / 2 }, { id: 'nha-co', name: t('Sân nhà cổ Bình Thủy'), position: [-30, UP, 84], yaw: Math.PI },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'hu-tieu-ghe', name: t('Hủ tiếu trên ghe'), description: t('Ghe nhỏ chở nguyên nồi nước dùng, chèo tới sát mạn rồi móc vào thuyền khách. Sợi hủ tiếu dai, nước ngọt xương, thêm thịt, tôm và rau sống. Vừa ăn vừa chòng chành theo sóng.'),
      sources: ['https://vnexpress.net/bua-sang-tren-song-4050576.html', 'https://vnexpress.net/lo-hu-tieu-ba-doi-o-can-tho-3983123.html'],
      parts: [{ icon: 'noodles', name: t('Sợi hủ tiếu') }, { icon: 'meat', name: t('Thịt bằm') }, { icon: 'shrimp', name: t('Tôm') }, { icon: 'herbs', name: t('Hẹ, xà lách') }], serving: t('Bưng cho vững nghen, ghe lớn chạy ngang là nước sánh ra liền. Ăn lúc còn khói, khói tô với khói sông nó quyện vô nhau mới đã.'),
    },
    {
      ...here, id: 'banh-cong', name: t('Bánh cống'), description: t('Bột gạo, đậu xanh, thịt bằm và một con tôm nguyên trên mặt, chiên ngập dầu trong cái khuôn sâu lòng gọi là cái cống. Món gốc của người Khmer miền Tây, cuốn rau sống chấm nước mắm chua ngọt.'),
      sources: ['https://vnexpress.net/banh-cong-dac-san-cua-nguoi-khmer-o-soc-trang-4523101.html', 'https://vnexpress.net/thuong-thuc-food-tour-can-tho-voi-200-000-dong-4929713.html'],
      parts: [{ icon: 'mould', name: t('Bột gạo, đậu xanh') }, { icon: 'shrimp', name: t('Tôm nguyên con') }, { icon: 'herbs', name: t('Rau sống') }, { icon: 'sauce', name: t('Nước mắm chua ngọt') }], serving: t('Cắn một miếng nghe cái rộp là đúng điệu. Cuốn thêm lá cải với rau thơm, cuốn luôn miếng gió vườn.'),
    },
  ],
  counters: [
    counter('hu-tieu-ghe', made.COUNTERS.hu, t('Gọi một tô hủ tiếu')), counter('banh-cong', made.COUNTERS.cong, t('Gọi một dĩa bánh cống')), { id: 'river-stall', position: [made.STALL[0], UP, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua dừa, nước ép'), action: { type: 'take', itemIds: ['dua', 'nuoc-ep'] } },
    // Coffee is one of the things that are sold without hanging anything up.
    { id: 'coffee-boat', position: [39.8, FLOOR, -5.4], radius: 2, prompt: t('Gọi ghe cà phê'), action: { type: 'take', itemIds: ['ca-phe'] } },
  ],
  guide: {
    npc: { id: 'di-tu-ghe', name: t('Dì Tư Ghe'), position: [-101.4, UP, -46], yaw: 0.5, look: { body: 'local-ba-ba', shirt: '#7a4a6a', trousers: '#2a2430', tan: 0.65, hat: true } },
    hints: {
      'cho-tren-ngon-sao': t('Chợ thì xuống bến lên ghe, ra bè nổi giữa sông. Đứng góc bè phía đông mà ngó, đi trước khi nắng lên cao, lúc sông còn chưa chải tóc.'), 'san-phoi-trang': t('Sân phơi là lò hủ tiếu bên bờ nam. Lên bến rồi đứng ngay đầu sân mà nhìn vô, nắng sáng rải trăng đầy sân là đẹp nhất.'), 'nha-hai-mat': t('Ngôi nhà ngoài Tây trong Ta là nhà cổ Bình Thủy. Từ lò hủ tiếu đi đường vườn, qua cầu khỉ. Chiều nắng rọi mặt tiền, vàng như trang thư cũ.'),
    },
    first: [
      them(t('Xuống ghe không con? Mà sớm bửng vầy, chắc nghe ai dặn phải đi trước mặt trời hả?')),
      {
        ...me('...'), choices: [
          { text: t('Dạ, ông con ghi vậy trong sổ. Mà ông chưa tới đây lần nào, chỉ tới bằng lời kể.'), then: [them(t('Khoan, đưa dì coi... “Ông lái ghe khóm, bến kênh Tàu Hủ”. Trời đất, tía dì chớ ai! Tía kể hoài, có ông thầy mua một trái khóm mà hỏi chuyện hết nửa ngày, hỏi tới cạn con nước.'))] },
          { text: t('Dì sống trên ghe thiệt hả dì?'), then: [them(t('Đẻ trên ghe luôn đó con! Tía má dì chở khóm lên Sài Gòn bán, dì ngủ trên đống khóm, sóng ru mà lớn. Tía hay kể có ông thầy ngồi vẽ chiếc ghe nhà dì, ổng hẹn xuống chơi mà chờ hoài.'))] },
        ],
      },
      them(t('Tía dặn: chừng nào ổng xuống thì chở ổng ra chợ trước khi mặt trời lên. Tía theo con nước đi rồi, giờ dì chở con thế cho ổng.')),
    ],
    after: [them(t('Ghe dưới bến đó, con cứ xuống. Đói bụng thì ngoắc ghe hủ tiếu, nó rẽ sương chèo tới liền.')), them(t('Đủ ba tấm thì về bến này. Dì còn giữ một món tía để lại, thơm mùi gỗ với mùi sông.'))],
    finish: [them(t('Đâu, dì coi... Ừ, sào nào cũng cao vậy đó. Ngôi nhà ổng để trắng bên trong, giờ con thắp đèn cho nó rồi ha.')), them(t('Con dấu này tía dì khắc bằng gỗ mũi ghe cũ. Ghe bán rồi, treo lá dừa có một bữa là có người mua. Tía giữ lại đúng miếng này, chỗ con mắt ghe ngó đường về.')), me(t('Con đóng dấu thay ông con, mà cũng là thay ông Tư nữa. Hai ông gặp lại nhau trên trang này rồi.'))],
    later: [them(t('Mai con dậy sớm không? Dì chờ dưới bến, trời chưa sáng là đi, đi đón mặt trời.'))],
  },
  people: [
    { id: 'ut-ghe', name: t('Út Ghe'), position: [20.6, FLOOR, -8.4], yaw: 0.3, look: { body: 'male-adult-09', shirt: '#c98a2f', trousers: '#2a3a4a', tan: 0.7 }, lines: () => [them(t('Ngó cây bẹo đoán coi ghe bán gì? Cái treo tàu lá dừa kia là bán luôn chiếc ghe, bán mà lòng còn neo lại đó!')), them(t('Quần áo phơi trên ghe thì đừng hỏi giá nghen, đồ của người ta mặc, phơi nhờ chút gió sông.'))] },
    { id: 'chu-chin-lo', name: t('Chú Chín Lò'), position: [105, UP, 70.6], yaw: 0.6, look: { body: 'local-ba-ba-man', shirt: '#4a4550', trousers: '#2a2c30', tan: 0.6 }, lines: () => [them(t('Bánh một hai con nắng là vừa. Nắng gắt quá bánh giòn, cắt nó gãy hết. Nắng cũng phải biết thương tay.')), them(t('Trấu đốt xong còn tro bón vườn. Ở đây không bỏ thứ gì hết, tới nắng cũng xài cho hết buổi.'))] },
    { id: 'ba-ba-vuon', name: t('Bà Ba Vườn'), position: [7.4, UP, 68.6], yaw: Math.PI, look: { body: 'local-ba-ba', shirt: '#6a5a7a', trousers: '#23252c', tan: 0.55, hat: true }, lines: () => [them(t('Vườn này ngày xưa đi bằng xuồng không hà. Cầu khỉ mới bắc sau này đó con, bước lên là nghe tim mình đập.')), them(t('Nhà cổ đằng kia còn con cháu ở, vô thì đi nhẹ nói khẽ, thưa một tiếng, cho người xưa cũng nghe.'))] },
    { id: 'chi-lua', name: t('Chị Lụa'), position: [made.COUNTERS.hu[0], FLOOR, made.COUNTERS.hu[2] + 1.05], yaw: 0, look: { body: 'female-adult-03', shirt: '#2f7d6a', tan: 0.5 } }, { id: 'co-hai-cong', name: t('Cô Hai'), position: [made.COUNTERS.cong[0], UP, made.COUNTERS.cong[2] + 1.1], yaw: 0, look: { body: 'local-ba-ba', shirt: '#b5653a', trousers: '#23252c', tan: 0.5 } }, { id: 'anh-tam', name: t('Anh Tám'), position: [made.STALL[0], UP, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'male-adult-01', shirt: '#4a6a8a', tan: 0.6 } },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 330,
  sounds: {
    sea: (x, _, z) => 0.14 * Math.exp(-Math.max(-offShore(x, z), 0) / 12),
    ground: (x, y, z) => (Math.abs(x - RAFT.x) < 14 && Math.abs(z - RAFT.z) < 7 && y > 0.5 ? 'hard' : y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : 'hard'),
  },
  bike: { position: [-116, UP, -64], yaw: Math.PI / 2 }, canDrive: made.canDrive,
}
