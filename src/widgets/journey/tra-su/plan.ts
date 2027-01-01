import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { BOAT_HALF, rowingBoat } from '@/shared/nature/models/boats'
import { bush, coconutPalm, melaleuca, nipaPalm, shadeTree, sugarPalm } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { Duckweed } from './Duckweed'
import { bridge, DECK, inMere, land, MERE, MOSQUE, onDike, onLand, ROAD, TOWER, TOWN, YARD } from './land'
import * as made from './layout'
import { CLIMB } from './models'
import { SIGNS } from './signs'
import { TASKS } from './tasks'

const here = { destinationId: 'tra-su', provinceId: 'an-giang' }, { offShore } = land, W = Math.PI / 2, S = Math.PI, UP = TOWN + 0.05, TOP = DECK + CLIMB.at(-1)![1] + 0.02
type At = [number, number, number]
const towards = ([x, , z]: At, tx: number, tz: number) => Math.atan2(x - tx, z - tz)
const ON_THE_DOCK: At = [6.2, DECK + 0.02, 87.2], ON_THE_TOWER: At = [TOWER.x - 1.4, TOP, TOWER.z + 3.6], ON_THE_DIKE = onLand(110.2, 52) as At
const gums = [melaleuca, melaleuca, melaleuca].map((make, i) => () => make(i * 7 + 3)), palm = () => sugarPalm(4), farPalm = () => sugarPalm(4, true)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'rung-tram', name: t('Rừng tràm Trà Sư'),
    description: t('Chừng 850 hecta tràm đứng trong nước, bèo phủ kín như ai trải lụa. Cuối mùa nước nổi, xuồng len giữa hai hàng cây, nghe rõ tiếng mái chèo gọi tên từng chiếc lá.'),
    sources: ['https://vietnamdiscovery.com/vi/attractions/tra-su-cajuput-forest/', 'https://vnexpress.net/kham-pha-an-giang-cuoi-mua-nuoc-noi-3505402.html'],
    view: { from: [6, 9, 92], look: [-20, 1, 44] }, bounds: { center: [-32, 5, -40], size: [270, 11, 260] },
  },
  {
    ...here, id: 'cau-tre', name: t('Cầu tre trong rừng'),
    description: t('Cây cầu tre đi xuyên qua rừng, mỗi bước chân kêu lên một tiếng nhỏ, như rừng đang trả lời. Người trong vùng đi cầu này nghe chim nhiều hơn nghe người.'),
    sources: ['https://vinwonders.com/?p=245393', 'https://baophapluat.vn/mot-ngay-lam-lu-khach-o-rung-tram-tra-su.html'],
    view: { from: [64, 6, 84], look: [70, 1, 44] }, bounds: { center: [70, 1.4, -10], size: [26, 2.6, 196] },
  },
  {
    ...here, id: 'thap-vong-rung', name: t('Tháp vọng rừng'),
    description: t('Lên tới đỉnh thì rừng thành một tấm thảm, chim cò thành những nét phấn. Một khảo sát của Đại học An Giang đếm được khoảng 70 loài chim. Chiều xuống là giờ chúng rủ nhau về.'),
    sources: ['https://vietnamnet.vn/rung-tram-tra-su-mua-doc-nhat-trong-nam-gio-may-la-co-anh-dep-me-2204063.html', 'https://voh.com.vn/du-lich/rung-tram-tra-su-thien-nhien-uu-dai-dang-de-dat-chan-kham-pha-471691.html'],
    view: { from: [-22, 12, -88], look: [4, 9, -118] }, bounds: { center: [TOWER.x, 9, TOWER.z], size: [11, 19, 11] },
  },
  {
    ...here, id: 'canh-dong-thot-not', name: t('Đồng thốt nốt Bảy Núi'),
    description: t('Thốt nốt đứng lẻ giữa đồng như những dấu chấm than của đất. Người Khmer ở Tri Tôn, Tịnh Biên trèo cây lấy nước hoa, nấu hơn sáu tiếng mới ra đường. Năm 2024 nghề này thành di sản văn hóa phi vật thể quốc gia.'),
    sources: ['https://baovanhoa.vn/gin-giu-vi-ngot-hon-que-141338.html', 'https://nhandan.vn/cheo-leo-nghe-treo-thot-not-post759991.html', 'https://news.laodong.vn/kinh-doanh/muu-sinh-tren-ngon-thot-not-cao-chot-vot-de-lay-mat-o-mien-tay-1698678.ldo'],
    view: { from: [106, 9, 62], look: [150, 5, -20] }, bounds: { center: [154, 6, -20], size: [90, 12, 200] },
  },
  {
    ...here, id: 'lang-cham-chau-phong', name: t('Làng Chăm Châu Phong'),
    description: t('Nhà sàn chân cao chờ nước, dưới sàn khung cửi gõ nhịp suốt ngày. Nghề dệt thổ cẩm của người Chăm ở đây thành di sản quốc gia năm 2023. Trong game làng nằm sát bìa rừng; ngoài đời, làng ở bên kia sông Hậu, gần Châu Đốc.'),
    sources: ['https://www.vietnamplus.vn/lang-cham-chau-phong-diem-den-hap-dan-tren-hanh-lang-du-lich-song-mekong-post1142511.vnp', 'https://baomoi.com/nhip-kinh-cau-noi-lang-cham-ben-dong-song-hau-c55411727.epi', 'https://www.sggp.org.vn/sac-mau-chau-phong-300793.html'],
    view: { from: [-88, 9, 118], look: [-112, 7, 150] }, bounds: { center: [MOSQUE.x, TOWN + 7, MOSQUE.z], size: [24, 16, 26] },
  },
]

// Grandfather's words are fiction. The forest was still young when he came.
const SKETCHES: Sketch[] = [
  {
    id: 'xuong-vao-tham-beo', destinationId: 'tra-su', title: t('Xuồng đi vào thảm bèo'), place: t('Đầu bến xuồng, nhìn vào lối rừng'),
    note: t('Xuồng rẽ bèo mà đi, sau lưng bèo khép lại. Tôi nghĩ tới những người đã đi qua đời mình, cũng nhẹ và cũng kín như vậy.'), back: t('Cô chèo xuồng nói: xanh tới nỗi muốn nằm lên ngủ. Tôi nằm thử. Xuồng nghiêng, hai người cười, ướt hết áo.'),
    hours: [6.5, 11], drawnAt: 8.2, ...from(ON_THE_DOCK, towards(ON_THE_DOCK, -8, 56), 0.07, 60),
  },
  {
    id: 'rung-nhin-tu-tren', destinationId: 'tra-su', title: t('Rừng nhìn từ trên'), place: t('Đỉnh tháp vọng rừng, lúc nắng xiên'),
    note: t('Lên cao mới biết rừng cũng có sóng. Cò về từng tốp, đậu xuống là cả ngọn cây nở hoa trắng.'), back: t('Anh giữ rừng bảo xanh tới hết con mắt. Tôi chép nguyên câu đó vào đây, để hôm nào quên thì mở ra coi.'),
    hours: [15.5, 18], drawnAt: 16.8, ...from(ON_THE_TOWER, towards(ON_THE_TOWER, MOSQUE.x, MOSQUE.z), 0.16, 62),
  },
  {
    id: 'hang-thot-not', destinationId: 'tra-su', title: t('Hàng thốt nốt chờ nắng'), place: t('Bờ đê bìa rừng, lúc mặt trời lên'),
    note: t('Cây nào cũng đứng một mình, mà cả cánh đồng không thấy ai cô đơn. Mặt trời lên chậm, như người trèo cây, từng nấc một.'), back: t('Ông cụ trèo thốt nốt đưa tôi ống nước còn ấm hơi sương. Ngọt từ cổ họng ngọt xuống tới tận chỗ buồn.'),
    hours: [5.4, 8.5], drawnAt: 6.5, ...from(ON_THE_DIKE, towards(ON_THE_DIKE, 168, 4), 0.02, 58),
  },
]

export const PLAN: PlacePlan = {
  id: 'tra-su', name: t('Trà Sư'), view: t('Trà Sư, rừng tràm ngập nước phủ bèo xanh và hàng thốt nốt giữa đồng'), title: { home: [7, 6.4, 90], look: [-14, 3, 40] },
  goals: { meet: t('Ra bến xuồng tìm bác Ba Tràm, người giữ rừng từ hồi tràm còn cao bằng đầu gối.'), back: t('Ba trang đã xanh, đã trắng cánh cò, đã vàng mật. Về bến, bác Ba Tràm đang đợi.'), done: t('Dấu Trà Sư đã in, còn vương một cánh bèo. Xuống xuồng thêm vòng nữa, nghe rừng khép lại sau lưng.') },
  arrival: { seconds: 26, path: [[[210, 64, -150], [60, 10, -60]], [[150, 34, -40], [130, 6, 10]], [[96, 24, 30], [10, 6, -60]], [[36, 20, -40], [2, 9, -118]], [[-44, 12, -62], [MERE.x, 2, MERE.z]], [[-40, 7, 30], [-10, 2, 64]], [[-8, 5, 62], [4, 2, 92]]] },
  stage: {
    mist: (hour) => 0.0012 + 0.016 * smoothstep(3.4, 5.2, hour) * (1 - smoothstep(6.4, 8.4, hour)),
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, blades: made.blades, woods: made.WOODS, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED }, Old: Duckweed,
    plants: [...made.MELALEUCAS.map((spots, i) => ({ make: gums[i]!, spots, trunk: TRUNK.melaleuca })), { make: palm, spots: made.PALMS, trunk: TRUNK.sugar }, { make: farPalm, spots: made.FAR_PALMS, trunk: TRUNK.sugar }, { make: () => shadeTree(7), spots: made.TREES, trunk: TRUNK.shade }, { make: coconutPalm, spots: made.COCONUTS, trunk: TRUNK.coconut }, { make: () => bush(4), spots: made.BUSHES }, { make: () => nipaPalm(3), spots: made.NIPAS }],
    boats: { old: true, models: { boat: rowingBoat }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'boat', half: BOAT_HALF, seat: [0.5, 0.42, 0], pace: 2.7, crew: { at: [-2.1, 0.12, 0], look: { body: 'local-ba-ba', shirt: '#4a6a8a', trousers: '#23252c', tan: 0.65, hat: true }, act: 'scull' } } },
  },
  spots: [
    { id: 'ben-xuong', name: t('Bến xuồng rừng tràm'), position: [3, UP, 99.4], yaw: 0 }, { id: 'cau-tre', name: t('Cầu tre xuyên rừng'), position: [60.4, DECK + 0.03, 86], yaw: -0.2 }, { id: 'chan-thap', name: t('Chân tháp vọng rừng'), position: [-4, DECK + 0.02, -113], yaw: -0.9 },
    { id: 'dinh-thap', name: t('Đỉnh tháp vọng rừng'), position: [TOWER.x - 2, TOP, TOWER.z + 2], yaw: S }, { id: 'lo-duong', name: t('Lò đường thốt nốt'), position: onLand(114.6, 8), yaw: -2 }, { id: 'dong-thot-not', name: t('Đồng thốt nốt'), position: onLand(110, 78), yaw: -0.7 }, { id: 'lang-cham', name: t('Làng Chăm Châu Phong'), position: [-108, UP, 131], yaw: S },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'bun-ca', name: t('Bún cá Châu Đốc'), description: t('Nước lèo vàng nghệ, thơm mùi ngải bún, cá lóc đồng gỡ miếng, rắc nắm bông điên điển. Múc muỗng đầu là nghe con sông Hậu chảy qua lưỡi.'),
      sources: ['https://vnexpress.net/dam-da-bun-ca-chau-doc-2749807.html', 'https://vnexpress.net/mon-ngon-dac-trung-cua-dat-an-giang-3143359.html'],
      parts: [{ icon: 'noodles', name: t('Bún tươi') }, { icon: 'fish', name: t('Cá lóc đồng') }, { icon: 'sauce', name: t('Nước lèo nghệ, ngải bún') }, { icon: 'herbs', name: t('Bông điên điển') }], serving: t('Ăn lúc còn bốc khói nghen con. Nguội rồi thì ngải nó ngủ, kêu không dậy.'),
    },
    {
      ...here, id: 'canh-dien-dien', name: t('Canh chua cá linh bông điên điển'), description: t('Cá linh non theo nước về, xương mềm như lời xin lỗi. Nấu chua, thả bông điên điển vào sau cùng, vàng cả mặt tô.'),
      sources: ['https://www.vietnamplus.vn/khai-thac-loc-troi-bien-gia-tri-cua-mua-nuoc-noi-thanh-san-pham-du-lich-post1133088.vnp', 'https://vnexpress.net/san-vat-mua-lu-mien-tay-2321871.html'],
      parts: [{ icon: 'fish', name: t('Cá linh non') }, { icon: 'herbs', name: t('Bông điên điển') }, { icon: 'sauce', name: t('Nước canh chua') }, { icon: 'chilli', name: t('Nước mắm ớt') }], serving: t('Mỗi năm con nước về có một lần. Ăn món này là ăn đúng hẹn đó con.'),
    },
    {
      ...here, id: 'banh-bo', name: t('Bánh bò thốt nốt'), description: t('Bột gạo ủ với đường thốt nốt, hấp lên thì xốp, lỗ li ti như tổ ong. Chấm nước cốt dừa, cắn một miếng, vàng tan trên lưỡi.'),
      sources: ['https://vinwonders.com/vi/wonderpedia/news/banh-bo-thot-not-an-giang/', 'https://vietnamnews.vn/life-style/1605586/palm-sugar-honeycomb-cake-a-specialty-of-an-giang.html'],
      parts: [{ icon: 'rice', name: t('Bột gạo') }, { icon: 'sugar', name: t('Đường thốt nốt') }, { icon: 'coconut', name: t('Nước cốt dừa') }], serving: t('Bánh mới ra xửng, còn thở đó. Cắn nhẹ thôi cho nó khỏi giật mình.'),
    },
  ],
  counters: [
    counter('bun-ca', made.COUNTERS.bun, t('Gọi một tô bún cá')), counter('canh-dien-dien', made.COUNTERS.canh, t('Gọi một tô canh chua cá linh')), counter('banh-bo', made.COUNTERS.banh, t('Gọi một dĩa bánh bò thốt nốt')),
    { id: 'stall', position: [made.STALL[0], made.STALL[1] + 0.05, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua dừa, nước suối'), action: { type: 'take', itemIds: ['dua', 'nuoc-suoi', 'banh-mi'] } },
  ],
  guide: {
    npc: { id: 'bac-ba-tram', name: t('Bác Ba Tràm'), position: [-1.4, UP, 98.8], yaw: S + 0.5, look: { body: 'local-ba-ba-man', shirt: '#4f6a4a', trousers: '#23252c', tan: 0.8, hat: true } },
    hints: {
      'xuong-vao-tham-beo': t('Trang xuồng bèo thì đứng đầu bến này, buổi sáng, nhìn xéo qua trái chỗ lối rừng mở ra. Đợi bèo lành lại rồi hãy vẽ.'), 'rung-nhin-tu-tren': t('Đi hết cầu tre là tới chân tháp, không thì xuống xuồng cho cổ chèo qua. Chiều xiên nắng, lên tới đỉnh, ngó theo cái nóc vòm xanh nhỏ xíu cuối chân trời.'), 'hang-thot-not': t('Giữa cầu tre có nhánh rẽ qua đồng. Ra bờ đê bìa rừng trước tám giờ rưỡi sáng, ngó về phía mấy trái núi.'),
    },
    first: [
      them(t('Nói nhỏ thôi con, rừng đang ngủ trưa. Mà giờ nào với nó cũng là trưa hết, mát quá mà.')),
      {
        ...me('...'), choices: [
          { text: t('Dạ, con đi theo mấy trang vẽ này của ông nội.'), then: [them(t('Đưa bác coi... Ủa, phải ông họa sĩ té xuồng không? Bác vớt ổng lên, ướt như chuột, mà hai tay vẫn giơ cuốn sổ lên trời. Ổng nói người ướt thì phơi, giấy ướt thì mất.'))] },
          { text: t('Cả rừng này bác trồng hả bác?'), then: [them(t('Bác với mấy trăm người nữa. Hồi trồng nó đứng tới đầu gối, giờ bác đứng tới đầu gối nó. Làm rừng là phải chịu thua cho vui.'))] },
        ],
      },
      them(t('Ổng ở với bác ba bữa. Tối nào cũng biểu bác kể coi hôm nay rừng xanh kiểu gì. Bác nói xanh là xanh chớ kiểu gì. Ổng lắc đầu: không, mỗi chỗ một kiểu, anh ngó kỹ giùm tôi. Từ đó bác mới biết ngó.')),
    ],
    after: [them(t('Ba tấm này bác nhớ từng chỗ ngồi. Mà muốn tô cho đúng thì phải hỏi người sống trong đó, họ đang dở tay, con phụ một chút.')), them(t('À, xuồng đậu dưới bến. Ngồi lên, quay đầu ngó lại phía sau nghen. Cái đường xuồng đi, bèo nó khép lại, coi hoài không chán.'))],
    finish: [them(t('Để bác coi... Đó, chỗ này xanh non, chỗ này xanh già, chỗ này xanh như sắp khóc. Con ngó kỹ y như ổng.')), them(t('Con dấu này bác đẽo từ gốc tràm đầu tiên bác trồng. Nó đổ hồi bão, bác để dành tới giờ, chắc là để dành cho con.')), me(t('Con cảm ơn bác. Con sẽ nhớ từng kiểu xanh một.'))],
    later: [them(t('Hôm nào buồn thì ghé rừng. Không cần nói gì đâu, bèo nó khép lại được thì lòng mình cũng khép lại được.'))],
  },
  people: [
    { id: 'di-ut-sen', name: t('Dì Út Sen'), position: [-26.4, UP, 97.6], yaw: 0.5, look: { body: 'local-ba-ba', shirt: '#b8863a', trousers: '#23252c', tan: 0.6, hat: true }, lines: () => [them(t('Người ta chê nước lũ, dì thì trông. Nước về mang theo cá, theo bông, theo mấy đứa đi làm xa ghé nhà.'))] },
    { id: 'chu-tam-lop', name: t('Chú Tám Lợp'), position: [62.4, UP, 98.4], yaw: 0.9, look: { body: 'male-adult-14', shirt: '#6a7a5a', trousers: '#33363c', tan: 0.8 }, lines: () => [them(t('Hôm qua đếm được hai ngàn ba trăm con cò. Hôm nay con nào con nấy lại đổi chỗ, phải đếm lại từ đầu.')), them(t('Đan cái lợp phải chừa lỗ cho cá nhỏ chui ra. Ba chú dạy: bắt hết thì mai mốt lấy gì mà nhớ.'))] },
    { id: 'chi-neang-soc', name: t('Chị Néang Sóc'), position: [YARD.x + 1.8, UP, YARD.z + 1.3], yaw: 0.4, look: { body: 'female-adult-12', shirt: '#a8482f', trousers: '#2a2c34', tan: 0.75 }, lines: () => [them(t('Thốt nốt trồng đời ông, đời cháu mới được uống nước. Nên ai trồng cây này là người biết thương xa.'))] },
    { id: 'co-maryam', name: t('Cô Maryam'), position: [made.BENCHES[5]!.at[0] + 6, UP, 117.4], yaw: S - 0.4, look: { body: 'female-adult-09', shirt: '#2f6a5a', trousers: '#2a2c34', tan: 0.55 }, lines: () => [them(t('Mỗi tấm thổ cẩm cô dệt giấu một con đường về nhà. Ai đi lạc, trải nó ra là nhớ.')), them(t('Nhà sàn này chân cao vậy là để chờ nước. Nước lên thì mình ở trên, nước rút thì khung cửi xuống ở dưới. Không ai giận ai.'))] },
    { id: 'chi-bun', name: t('Chị Nhàn'), position: [made.COUNTERS.bun[0], UP, made.COUNTERS.bun[2] - 1], yaw: S, look: { body: 'female-adult-03', shirt: '#c98a2f', tan: 0.55 } }, { id: 'di-canh', name: t('Dì Năm'), position: [made.COUNTERS.canh[0], UP, made.COUNTERS.canh[2] - 1], yaw: S, look: { body: 'female-adult-05', shirt: '#4a7a5a', tan: 0.6 } },
    { id: 'chi-banh', name: t('Chị Sa Rây'), position: [made.COUNTERS.banh[0], UP, made.COUNTERS.banh[2] - 1], yaw: S, look: { body: 'female-adult-12', shirt: '#8a4a6a', tan: 0.7 } }, { id: 'anh-dua', name: t('Anh Lượm'), position: [made.STALL[0], UP, made.STALL[2] - 1.1], yaw: S, look: { body: 'male-adult-09', shirt: '#3f6a7a', tan: 0.7, hat: true } },
  ],
  lost: (x, _, z) => x < -205 || x > 205 || z < -205 || z > 205,
  sounds: {
    sea: (x, _, z) => (offShore(x, z) > -6 ? 0.1 : 0),
    ground: (x, y, z) => (y > 0.6 && (bridge(x, z) < 1.3 || offShore(x, z) > -0.5) ? 'hard' : y < 0.05 && offShore(x, z) > 0 ? 'water' : z < ROAD - 5 && made.grass(x, z) ? 'grass' : onDike(x, z) || inMere(x, z) > 0 ? 'sand' : 'hard'),
  },
  bike: { position: [48, UP, 118], yaw: W }, canDrive: made.canDrive,
}
