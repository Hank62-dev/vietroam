import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { AO_DAI, inDress } from '@/features/locals'
import { t } from '@/shared/i18n'
import { BOAT_HALF, coracle, ghe, rowingBoat } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, coconutPalm, nipaPalm, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { DriftingLights } from './DriftingLights'
import { CITY, COVERED, inDelta, ISLET, land, MAIN_STREET } from './land'
import * as made from './layout'
import { SIGNS } from './signs'
import { TASKS } from './tasks'

const here = { destinationId: 'hoi-an', provinceId: 'da-nang' }, { offShore } = land, UP = CITY + 0.06, LOW = ISLET.y + 0.06
const tree = () => shadeTree(4), shrub = () => bush(3), flowers = () => bush(12, true), nipa = () => nipaPalm(7), greenGhe = () => ghe('#2f6d6a')

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'chua-cau', name: t('Chùa Cầu'),
    description: t('Cây cầu gỗ lợp ngói chừng 400 tuổi, tương truyền do thương nhân Nhật Bản dựng. Giữa cầu có miếu thờ Bắc Đế Trấn Võ, hai đầu là tượng khỉ và tượng chó. Đợt trùng tu lớn gần đây xong ngày 3/8/2024, giữ lại khoảng 60% gỗ cũ.'),
    sources: ['https://vnexpress.net/khanh-thanh-trung-tu-chua-cau-4777443.html', 'https://nhandan.vn/hoi-an-khanh-thanh-cong-trinh-tu-bo-di-tich-chua-cau-post822540.html', 'https://baophapluat.vn/bi-an-ve-cay-cau-tran-yem-thuy-quai-o-hoi-an-post277427.html'],
    view: { from: [-66, 7, -34], look: [-80, 3.6, -57] }, bounds: { center: [COVERED[0], 4, -58], size: [21, 8, 10] },
  },
  {
    ...here, id: 'phuc-kien', name: t('Hội quán Phúc Kiến'),
    description: t('Nơi người Phúc Kiến xa quê gặp nhau và thờ bà Thiên Hậu, vị thần che chở người đi biển. Theo lý lịch di tích, đây vốn là một ngôi chùa dựng năm 1697, về sau thương nhân Phúc Kiến mua lại. Nhang vòng treo trên xà cháy rất lâu mới tàn.'),
    sources: ['https://hoianheritage.danang.gov.vn/uploads/download/hoi-quan-phuc-kien.pdf', 'https://daibieunhandan.vn/hoi-quan-phuc-kien-va-giao-luu-van-hoa-cua-nguoi-viet-o-hoi-an-10078622.html'], years: { from: 1697, label: t('Gốc là ngôi chùa dựng năm 1697') },
    view: { from: [36, 8, -62], look: [26, 4, -82] }, bounds: { center: [made.ENTRY[0], 5, made.ENTRY[2]], size: [22, 11, 4] },
  },
  {
    ...here, id: 'gieng-ba-le', name: t('Giếng Bá Lễ'),
    description: t('Giếng vuông xây gạch nằm trong hẻm nhỏ, có từ thời Champa, khoảng thế kỷ 8 đến 9. Người Hội An vẫn tin sợi cao lầu phải làm bằng nước giếng này mới ra đúng vị.'),
    sources: ['https://tienphong.vn/gieng-co-o-hoi-an-noi-tieng-the-gioi-dang-bi-quen-lang-post1858832.tpo', 'https://baophapluat.vn/gieng-co-hoi-an-post133442.html'],
    view: { from: [65, 5.4, -76], look: [62, 2, -83] }, bounds: { center: [made.WELL[0], 2.4, made.WELL[2]], size: [2.4, 1.6, 2.4] },
  },
  {
    ...here, id: 'den-long', name: t('Đèn lồng Hội An'),
    description: t('Khung nan tre, bọc lụa hoặc vải, có loại gập nhỏ lại được để khách mang đi xa. Nghề này lớn nhanh từ đầu những năm 1990. Đêm 14 âm lịch hằng tháng, phố tắt bớt đèn điện, chỉ còn đèn lồng và hoa đăng trên sông.'),
    sources: ['https://vnexpress.net/cao-cao-den-long-hoi-an-3262370.html', 'https://nhandan.vn/giu-thuong-hieu-den-long-hoi-an-post1009814.html', 'https://tienphong.vn/gap-cha-de-cua-den-long-gap-noi-pho-co-post1854743.tpo', 'https://vietnamdiscovery.com/vi/hoi-an/activities/hoi-an-lantern-festival/'],
    view: { from: [6, 5, -22], look: [-14, 5, -31] }, bounds: { center: [-14, 5.4, -28], size: [16, 2.4, 12] },
  },
  {
    ...here, id: 'rung-dua', name: t('Rừng dừa Bảy Mẫu'),
    description: t('Dừa nước mọc kín các lạch ở Cẩm Thanh, cách phố cổ vài cây số. Trước đây cả xã chỉ có chừng 30 chiếc thuyền thúng để mưu sinh. Từ khi thành điểm du lịch năm 2009, thúng đông lên tới hàng trăm, hàng nghìn chiếc.'),
    sources: ['https://baoquocte.vn/lac-thuyen-thung-dac-san-moi-cua-du-lich-quang-nam-196450.html', 'https://plo.vn/kham-pha-rung-dua-bay-mau-o-hoi-an-tren-thuyen-thung-post819146.html'],
    view: { from: [150, 9, 14], look: [142, 1, -26] }, bounds: { center: [142, 3, -32], size: [54, 8, 26] },
  },
]

// Grandfather's words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'cay-cau-co-mai', destinationId: 'hoi-an', title: t('Cây cầu có mái'), place: t('Bờ sông, chỗ con lạch chảy ra'),
    note: t('Cầu mà có mái, có cửa, có cả miếu thờ. Đi qua thấy như vừa ghé nhà ai, uống chung với người ta một ngụm năm tháng.'), back: t('Mưa một chút, cả chục người lạ đứng chung dưới mái cầu. Hết mưa mà chẳng ai vội đi, như thể đã quen nhau từ kiếp nào.'),
    hours: [14, 18], drawnAt: 16.2, ...from([-69.5, UP, -29.5], Math.atan2(10.5, 27.5) - 0.02, -0.05, 58),
  },
  {
    id: 'pho-den-dau', destinationId: 'hoi-an', title: t('Phố đèn dầu'), place: t('Giữa đường, nhìn dọc dãy nhà cổ'),
    note: t('Đêm qua mất điện, phố thắp đèn dầu, tôi đứng ngó tới quên vẽ. Sáng nay vẽ lại theo trí nhớ, chỗ nào quên thì hỏi con bé hàng xóm.'), back: t('Con bé nói: nhà bà Tư đèn vàng, nhà ông Sáu đèn đỏ vì bóng ám khói. Mắt trẻ con giữ ánh sáng giỏi hơn giấy của tôi.'),
    hours: [17.8, 22.5], drawnAt: 18.3, ...from([-58, UP, MAIN_STREET + 1.6], -Math.PI / 2 + 0.05, -0.08, 62),
  },
  {
    id: 'lach-dua-nuoc', destinationId: 'hoi-an', title: t('Lạch dừa nước'), place: t('Bến rừng dừa Cẩm Thanh'),
    note: t('Lá dừa cao quá đầu, ghe vô trong là mất hút như vô một giấc mơ xanh. Chỉ còn tiếng mái chèo và tiếng ai cười.'), back: t('Người ta cắt lá về lợp nhà, chừa lại đọt non. Thương thì phải biết chừa, năm sau mới còn mà thương.'),
    hours: [6, 11], drawnAt: 8, ...from([143.4, 0.93, 13.6], 0.08, -0.05, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'hoi-an', name: t('Hội An'), view: t('Hội An, sông Hoài và phố cổ'), title: { home: [34, 7, 14], look: [-34, 5, -22] },
  goals: { meet: t('Tìm cô Liễu, người gom từng vạt nắng chiều vô lồng đèn bên bờ sông Hoài.'), back: t('Ba trang đã sáng đủ màu đèn. Về bờ sông, cô Liễu đang chờ.'), done: t('Dấu Hội An đã sáng lên trong sổ như một ngọn đèn nhỏ. Tối nay ra bến, thả một điều ước xuống sông nhé.') },
  arrival: { seconds: 26, path: [[[214, 46, -30], [120, 6, 10]], [[168, 20, 12], [96, 4, 0]], [[96, 9, 4], [20, 5, -6]], [[24, 8, 6], [-40, 5, -20]], [[-30, 13, 12], [-76, 4, -50]], [[-56, 8, -26], [-80, 4, -57]], [[-30, 7, -8], [6, 4, -28]]] },
  stage: {
    Modern: DriftingLights, showers: [[12, 13.6]], land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, tables: made.TABLES, signs: SIGNS, lanterns: made.LANTERNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, standers: inDress(made.STANDERS, { ...AO_DAI, share: 0.3 }), walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED },
    plants: [{ make: nipa, spots: made.NIPAS }, { make: coconutPalm, spots: made.PALMS, trunk: TRUNK.coconut }, { make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: shrub, spots: made.BUSHES }, { make: flowers, spots: made.FLOWERS }],
    boats: { models: { boat: rowingBoat, ghe: greenGhe, coracle }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'boat', half: BOAT_HALF, seat: [0.5, 0.42, 0], pace: 3.8, crew: { at: [-2.1, 0.12, 0], look: { body: 'female-adult-12', shirt: '#7a4a6a', trousers: '#2a2c34', tan: 0.6, hat: true }, act: 'scull' } } },
  },
  spots: [
    { id: 'bach-dang', name: t('Bờ sông Hoài'), position: [10, UP, -25.4], yaw: 1.7 }, { id: 'chua-cau', name: t('Trước Chùa Cầu'), position: [-63, UP, MAIN_STREET], yaw: Math.PI / 2 }, { id: 'tran-phu', name: t('Đường Trần Phú'), position: [2, UP, MAIN_STREET], yaw: Math.PI / 2 },
    { id: 'an-hoi', name: t('Trên cầu An Hội'), position: [-30, 3.95, 3], yaw: 0.6 }, { id: 'phuc-kien', name: t('Sân hội quán Phúc Kiến'), position: [26, UP, -68], yaw: 0 }, { id: 'rung-dua', name: t('Rừng dừa Cẩm Thanh'), position: [145, LOW, 24], yaw: 0 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'cao-lau', name: t('Cao lầu'), description: t('Sợi mì gạo dày, màu nâu nhạt vì gạo ngâm nước tro. Chan rất ít nước, ăn với xá xíu, tóp mỡ hoặc da heo giòn và rau Trà Quế. Người ta kể mì phải làm bằng nước giếng Bá Lễ mới đúng.'),
      sources: ['https://vnexpress.net/dac-san-cao-lau-hoi-an-2307645.html', 'https://danangfantasticity.com/en/am-thuc-dia-phuong/cao-lau-hoi-an'],
      parts: [{ icon: 'noodles', name: t('Sợi mì ngâm tro') }, { icon: 'meat', name: t('Xá xíu') }, { icon: 'crust', name: t('Da heo giòn') }, { icon: 'herbs', name: t('Rau Trà Quế') }], serving: t('Trộn cho đều từ dưới lên con nghe. Cao lầu là món khô, để nước cho giếng nó nhớ.'),
    },
    {
      ...here, id: 'com-ga', name: t('Cơm gà Hội An'), description: t('Cơm nấu bằng nước luộc gà pha nghệ nên vàng ươm. Gà xé tay, trộn hành tây với rau răm, ăn cùng đu đủ bào chua ngọt và chén nước dùng.'),
      sources: ['https://www.vietnamtourism.com/vi/com-ga-hoi-an-com-ga-nghe-xu-hoi-an-va-noi-thuong-thuc', 'https://vnexpress.net/lam-com-ga-hoi-an-nuc-tieng-4606352.html'],
      parts: [{ icon: 'rice', name: t('Cơm nghệ') }, { icon: 'meat', name: t('Gà xé') }, { icon: 'herbs', name: t('Rau răm, hành tây') }, { icon: 'chilli', name: t('Tương ớt') }], serving: t('Gà phải xé bằng tay mới ngấm. Món ngon nào cũng cần một bàn tay ấm.'),
    },
  ],
  counters: [
    counter('cao-lau', made.COUNTERS.cao, t('Gọi một tô cao lầu')), counter('com-ga', made.COUNTERS.ga, t('Gọi một dĩa cơm gà')), { id: 'river-stall', position: [made.STALL[0], UP, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua cà phê, nước ép'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-ep'] } },
    { id: 'float-lantern', position: made.RELEASE.stand, radius: 2, prompt: t('Thả hoa đăng'), action: { type: 'float', at: made.RELEASE.water } },
  ],
  guide: {
    npc: { id: 'co-lieu', name: t('Cô Liễu'), position: [-3.4, UP, -28.8], yaw: Math.PI, look: { body: 'local-ao-dai', shirt: '#8a2f4a', trousers: '#ece6d8', tan: 0.4 } },
    hints: {
      'cay-cau-co-mai': t('Cây cầu có mái thì con men theo bờ sông, đi ngược nước tới chỗ con lạch. Chiều nắng xiên vô, cầu đỏ lên như má người đang thương.'), 'pho-den-dau': t('Phố đèn dầu là đường Trần Phú, ngay sau dãy nhà này. Chờ trời tối, đứng đầu đường phía Chùa Cầu mà nhìn dọc xuống, như nhìn dọc một đời người.'), 'lach-dua-nuoc': t('Còn dừa nước thì lên ghe dưới bến, xuôi xuống Cẩm Thanh. Đi buổi sáng, lúc lá còn ngậm sương.'),
    },
    first: [
      them(t('Ghé coi đèn đi con. Mà khoan, cuốn sổ con cầm... cho cô coi trang phố đêm đó được không? Tim cô tự nhiên đập như hồi mười tuổi.')),
      {
        ...me('...'), choices: [
          { text: t('Cô biết bức này ạ? Ông nội con vẽ đó.'), then: [them(t('Biết chớ. Con bé hàng xóm ổng ghi trong này là cô nè! Hồi đó cô mới mười tuổi, bưng cây đèn dầu, thấy mình như đang bưng cả một vì sao.'))] },
          { text: t('Sao ông con ghi là đẹp tới mức quên vẽ vậy cô?'), then: [them(t('Thì ổng đứng giữa đường, cây bút cầm ngược mà không hay, y như người bị phố hớp hồn. Sáng ra ổng mới qua hỏi lại từng nhà.'))] },
        ],
      },
      them(t('Đêm đó cả phố chỉ có đèn dầu thôi. Lớn lên cô làm đèn lồng, chắc cũng tại đi tìm lại cái đêm đó.')),
    ],
    after: [them(t('Con đi một vòng đi. Xe máy không vô phố đâu, cứ thả bộ. Phố này chỉ kể chuyện cho người đi chậm.')), them(t('Tối nhớ ra bến kế bên, thả một cái hoa đăng, gởi theo một lời thương. Đủ ba tấm thì về đây với cô.'))],
    finish: [them(t('Để cô coi... Đúng rồi, nhà bà Tư đèn vàng, nhà ông Sáu đèn đỏ. Trời ơi, ổng giữ giùm cô nguyên một tuổi thơ!')), them(t('Con dấu này ổng nhờ cô giữ, nói khi nào phố sáng đèn lại thì đóng vô trang đó. Giờ phố sáng rồi, sáng như lời hẹn. Con đóng đi.')), me(t('Con cảm ơn cô. Phố bây giờ, chắc ông con cũng lại đứng ngó tới quên vẽ.'))],
    later: [them(t('Đêm nào phố cũng lên đèn, đêm nào sông cũng chở mấy trăm lời ước. Con cứ ở chơi, đi đâu mà vội.'))],
  },
  people: [
    { id: 'di-nam', name: t('Dì Năm'), position: [made.COUNTERS.cao[0], UP, made.COUNTERS.cao[2] - 1.1], yaw: Math.PI, look: { body: 'female-adult-09', shirt: '#5a6f3a', tan: 0.5 } }, { id: 'chi-thao', name: t('Chị Thảo'), position: [made.COUNTERS.ga[0], UP, made.COUNTERS.ga[2] + 1.1], yaw: 0, look: { body: 'female-adult-03', shirt: '#c9862f', tan: 0.4 } },
    { id: 'ba-sau', name: t('Bà Sáu'), position: [-19.4, 0.92, -18.6], yaw: -Math.PI / 2, look: { body: 'local-ba-ba', shirt: '#6a5a7a', trousers: '#23252c', tan: 0.5, hat: true }, lines: () => [them(t('Hoa đăng gấp bằng giấy, thắp cây nến nhỏ, đựng vừa một điều ước. Trời tối hãy thả, con đứng ngay mép bến đó.')), them(t('Hồi xưa thả để cầu cho người đi sông đi biển bình an. Giờ người ta thả cho người mình thương, chắc cũng vậy thôi.'))] },
    { id: 'anh-hai', name: t('Anh Hải'), position: [142, LOW, 24.6], yaw: 0.3, look: { body: 'male-adult-09', shirt: '#2f6d6a', tan: 0.8, hat: true }, lines: () => [them(t('Mấy người quay thúng ngoài kia là bạn em đó. Quay cả ngày mà không chóng mặt, chắc tại say sông sẵn rồi.')), them(t('Muốn chèo thử thì có thúng chai trong giỏ đồ, ra chỗ nước sâu mà thả xuống, rồi để con nước dắt đi.'))] },
    { id: 'co-ut', name: t('Cô Út'), position: [made.STALL[0], UP, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'female-adult-09', shirt: '#b54a5a', tan: 0.5 } },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 330,
  sounds: { sea: (x, _, z) => 0.12 * Math.exp(-Math.max(-offShore(x, z), 0) / 10), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) || (inDelta(x, z) && y < 1.3) ? 'grass' : 'hard') },
  bike: { position: [-30, UP, -127], yaw: Math.PI / 2 }, canDrive: made.canDrive,
}
