import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { BOAT_HALF, rowingBoat } from '@/shared/nature/models/boats'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, fern, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { BEACH, FAR, KNOLL, land, LANDING, LOOKOUT, NEAR, riverX, roadX, YARD } from './land'
import * as made from './layout'
import { SIGNS } from './signs'
import { HELPERS, TASKS } from './tasks'

const here = { destinationId: 'ha-giang', provinceId: 'tuyen-quang' }, { offShore } = land, TOP = 64, EDGE: [number, number, number] = [LOOKOUT.x + 5.8, TOP + 0.02, -20]
const tree = () => shadeTree(5), shrub = () => bush(6), ferns = () => fern(3)

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'ma-pi-leng', name: t('Đèo Mã Pí Lèng'),
    description: t('Con đèo dài chừng 20 km nối Đồng Văn với Mèo Vạc, một bên là vách núi, một bên là vực sâu với sông Nho Quế dưới đáy. Trong game vực được thu nhỏ lại để bạn đi bộ xuống tới sông.'),
    sources: ['https://www.vietnamtourism.com/vi/deo-ma-pi-leng-va-duong-mon-tren-khong-cam-nang-day-du-ve', 'https://vnexpress.net/cam-nang-du-lich-meo-vac-4654320.html'],
    view: { from: [-40, 92, 30], look: [roadX(-30), 62, -30] }, bounds: { center: [roadX(-20) + 4, 64, -20], size: [24, 8, 60] },
  },
  {
    ...here, id: 'hanh-phuc', name: t('Con đường Hạnh Phúc'),
    description: t('Đường dài 184 km, mở từ năm 1959 đến 1965 bằng sức của thanh niên xung phong và dân công. Riêng đoạn vượt Mã Pí Lèng, họ treo mình trên vách đá suốt 11 tháng để đục từng mét đường.'),
    sources: ['https://baophapluat.vn/chuan-bi-11-co-ao-quan-truoc-khi-mo-duong-deo-ma-pi-leng-post193909.html', 'https://baomoi.com/Duong-hanh-phuc-ban-hung-ca-tuoi-tre-noi-cuc-bac-c55493219.epi'], years: { from: 1959, to: 1965, label: t('Mở đường 1959 – 1965') },
    view: { from: [-74, 67.5, 6], look: [-84.5, 65.4, 0] }, bounds: { center: [-84.5, 65.2, 0], size: [2, 3, 4] },
  },
  {
    ...here, id: 'tu-san', name: t('Hẻm Tu Sản và sông Nho Quế'),
    description: t('Hai vách đá dựng đứng kẹp lấy dòng Nho Quế, từ mép vực xuống nước sâu chừng 800 m, đoạn hẻm dài hơn 1,7 km. Thuyền chạy giữa hai vách, ngửa cổ mới thấy trời.'),
    sources: ['https://www.vietnamtourism.com/vi/deo-ma-pi-leng-va-duong-mon-tren-khong-cam-nang-day-du-ve', 'https://vnexpress.net/cam-nang-du-lich-meo-vac-4654320.html'],
    view: { from: [riverX(40) - 6, 12, 60], look: [riverX(-40) + 6, 40, -60] }, bounds: { center: [riverX(-20), 40, -20], size: [60, 90, 240] },
  },
  {
    ...here, id: 'nha-trinh-tuong', name: t('Nhà trình tường của người Mông'),
    description: t('Tường nhà bằng đất nện dày chừng 40 đến 45 cm, đông ấm hè mát. Nhà có ba gian. Hàng rào xếp bằng đá nhặt quanh nhà, viên này chèn viên kia, không cần vữa.'),
    sources: ['https://www.vietnamplus.vn/doc-dao-kien-truc-nha-trinh-tuong-cua-nguoi-mong-post169923.vnp', 'https://baovanhoa.vn/nhung-hang-rao-da-luu-giu-nep-song-dong-bao-mong-noi-mien-bien-vien.html'],
    view: { from: [-82, 69, -20], look: [-98, 65.6, -33] }, bounds: { center: [-98, 66.4, -34], size: [10, 6, 13] },
  },
]

// Grandfather's words are fiction. He came by bus and on foot, long before there were boats for guests.
const SKETCHES: Sketch[] = [
  {
    id: 'soi-nuoc-xanh', destinationId: 'ha-giang', title: t('Sợi nước xanh'), place: t('Mép ngoài con đèo, chỗ đất phẳng nhìn xuống vực'),
    note: t('Tôi phải nằm sấp mới dám nhìn. Con sông dưới kia mảnh như sợi chỉ trời đánh rơi trong lúc khâu núi.'), back: t('Có em bé gùi cỏ đi ngang, dừng lại nhìn tranh rồi chỉ: nhà em ở dưới đó, chỗ mây vừa đậu.'),
    hours: [7, 17], drawnAt: 10, ...from(EDGE, -Math.PI / 2 + 0.75, 0.5, 60),
  },
  {
    id: 'vach-da', destinationId: 'ha-giang', title: t('Hai vách đá'), place: t('Bãi đá dưới đáy hẻm, ngửa mặt nhìn lên'),
    note: t('Trời chỉ còn một dải hẹp bằng bàn tay. Nói khẽ thôi mà đá cũng nói lại, như đã đợi có người hỏi từ lâu.'), back: t('Lội xuống đây mất nửa ngày. Ngồi vẽ được một canh giờ thì nắng đã bỏ đi, để lại cho tôi cả một dòng xanh.'),
    hours: [8, 16.5], drawnAt: 11.5, ...from([BEACH.x + 3.4, BEACH.y + 0.02, -122], -0.5, -0.42, 72),
  },
  {
    id: 'duong-lung-nui', destinationId: 'ha-giang', title: t('Đường vắt lưng núi'), place: t('Mỏm đá phía trên con đèo'),
    note: t('Nhìn từ trên này, con đường như chiếc khăn ai vắt qua vai núi. Người ta đã treo tuổi trẻ của mình trên dây để mở nó.'), back: t('Bác gác cung đường mời tôi bát mèn mén nóng. Bác bảo hồi mở đường bác hai mươi tuổi, và núi cũng trẻ như bác.'),
    hours: [14, 18], drawnAt: 16, ...from([KNOLL[0] + 2.4, KNOLL[1] + 0.02, KNOLL[2] - 1], -0.16, 0.26, 62),
  },
]

export const PLAN: PlacePlan = {
  id: 'ha-giang', name: t('Mã Pí Lèng'), view: t('Đèo Mã Pí Lèng, sông Nho Quế dưới đáy vực'), title: { home: [-52, 70, 34], look: [-14, 42, -70] },
  goals: { meet: t('Tìm chú Sính, người ngồi canh gió ở chỗ dừng chân trên đèo.'), back: t('Ba trang đã đủ xanh của sông, xám của đá. Về chỗ dừng chân, chú Sính đang chờ.'), done: t('Dấu Mã Pí Lèng đã in, thẳng như cây sa mộc trước gió. Lên xe chạy một vòng đèo, cho lòng mình cũng uốn theo mây nhé.') },
  arrival: { seconds: 24, path: [[[2, 150, 170], [-20, 60, 40]], [[-6, 118, 120], [-20, 50, 0]], [[-10, 96, 70], [-30, 52, -30]], [[-22, 84, 34], [-50, 58, -34]], [[-38, 74, 8], [-66, 63, -30]], [[-52, 68, -4], [-78, 64, -24]]] },
  stage: {
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, karst: { near: NEAR, far: FAR }, woods: [made.WOOD], tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, birds: made.BIRDS, standers: made.STANDERS, walks: made.WALKS,
    plants: [{ make: tree, spots: made.TREES, trunk: TRUNK.shade }, { make: shrub, spots: made.BUSHES }, { make: ferns, spots: made.FERNS }, { make: shrub, spots: made.LEAVES }], traffic: { roads: made.ROADS, parked: made.PARKED },
    boats: { models: { boat: rowingBoat }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'boat', half: BOAT_HALF, seat: [1.75, 0.06, 0], pace: 5, crew: { at: [-2.1, 0.12, 0], look: { body: 'male-adult-09', shirt: '#2c3a5a', trousers: '#22262b', tan: 0.7 }, act: 'scull' } } },
  },
  spots: [
    { id: 'dung-chan', name: t('Chỗ dừng chân trên đèo'), position: [LOOKOUT.x - 2, TOP + 0.02, -20], yaw: -Math.PI / 2 }, { id: 'xom', name: t('Xóm trên đèo'), position: [YARD.x + 2.5, TOP, -22], yaw: Math.PI / 2 }, { id: 'loi-xuong', name: t('Lối xuống sông'), position: [roadX(58) + 1, TOP + 1.6, 57], yaw: -Math.PI / 2 },
    { id: 'ben-nho-que', name: t('Bến thuyền Nho Quế'), position: [LANDING.x - 1, LANDING.y, 100], yaw: -Math.PI / 2 }, { id: 'mom-da', name: t('Mỏm đá trên đèo'), position: [KNOLL[0], KNOLL[1], KNOLL[2] - 1], yaw: 0 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'chao-au-tau', name: t('Cháo ấu tẩu'), description: t('Cháo nấu từ gạo nương với chân giò và củ ấu tẩu. Củ này có độc, phải ngâm nước vo gạo rồi ninh bốn, năm tiếng mới ăn được, nên chỉ ăn ở chỗ người ta biết nấu. Vị hơi đắng, người ở đây hay ăn buổi tối.'),
      sources: ['https://www.vietnamplus.vn/4-mon-ngon-tieu-bieu-du-khach-khong-nen-bo-lo-khi-den-ha-giang-post906596.vnp', 'https://vietnam.travel/vi/things-to-do/local-unpacked-one-kind-cuisine-ha-giang-karst-plateau/'],
      parts: [{ icon: 'rice', name: t('Gạo nương') }, { icon: 'meat', name: t('Chân giò') }, { icon: 'egg', name: t('Trứng gà') }, { icon: 'herbs', name: t('Hành, tía tô') }], serving: t('Đắng một chút thôi, ăn xong là ấm từ trong ra, như một lời thật. Nhà chị ninh từ sáng rồi, cứ yên tâm.'),
    },
    {
      ...here, id: 'thang-co', name: t('Thắng cố'), description: t('Món của người Mông, hay có mặt ở chợ phiên. Thịt và lòng ngựa hoặc bò nấu chung trong một chảo lớn, mọi người ngồi quanh mà ăn.'),
      sources: ['https://tienphong.vn/van-nghe/555140/Thang-co-mon-an-doc-dao-cua-nguoi-Mong-tpp.html', 'https://daidoanket.vn/thang-co-10154395.html'],
      parts: [{ icon: 'meat', name: t('Thịt, lòng') }, { icon: 'herbs', name: t('Rau thơm') }, { icon: 'chilli', name: t('Ớt') }, { icon: 'corn', name: t('Mèn mén ăn kèm') }], serving: t('Ngồi gần chảo cho ấm. Ở chợ, bát này là để kể chuyện, để nhìn nhau, không phải để ăn vội.'),
    },
  ],
  counters: [counter('chao-au-tau', made.COUNTERS.chao, t('Gọi một bát cháo ấu tẩu')), counter('thang-co', made.COUNTERS.co, t('Gọi một bát thắng cố')), { id: 'pass-stall', position: [made.STALL[0] + 1.2, TOP, made.STALL[2]], radius: 2.4, prompt: t('Mua nước, bánh mì'), action: { type: 'take', itemIds: ['nuoc-suoi', 'banh-mi'] } }],
  guide: {
    npc: { id: 'chu-sinh', name: t('Chú Sính'), position: [LOOKOUT.x + 2.6, TOP + 0.02, -27.4], yaw: 0.9, look: { body: 'local-hmong-man', shirt: '#23283a', trousers: '#1f2229', tan: 0.7 } },
    hints: {
      'soi-nuoc-xanh': t('Tấm sợi nước xanh thì đứng ngay lan can này mà nhìn chếch xuống. Đừng nhoài ra quá, vực đẹp nhưng vực không biết đỡ.'), 'vach-da': t('Hai vách đá là hẻm Tu Sản. Theo lối ngoằn ngoèo phía nam xuống bến, lên thuyền tới bãi đá, rồi ngửa cổ lên, sẽ thấy trời mỏng như một câu thơ.'), 'duong-lung-nui': t('Con đường thì phải nhìn từ trên. Sau nhà có bậc đá lên mỏm, chờ xế chiều nắng xiên mới thấy hết những khúc cua như nét bút.'),
    },
    first: [
      them(t('Đứng vào trong một chút, gió ở đây ôm ai là ôm chặt lắm, đẩy được cả người đấy.')),
      {
        ...me('...'), choices: [
          { text: t('Dưới kia là sông Nho Quế hả chú?'), then: [them(t('Ừ. Nhìn gần như với tay là tới, mà đi bộ mỏi chân mới gặp. Hồi bé chú xuống đó gùi nước, gùi luôn cả màu xanh về nhà.'))] },
          { text: t('Ông cháu từng ngồi đây vẽ đèo này ạ.'), then: [them(t('Có phải người đeo cái cặp gỗ, vẽ xong tặng bố chú một tấm? Bố chú dán lên vách, khói bếp hun đen mà không chịu gỡ. Ông bảo: đen thì đen, đèo vẫn ở trong đó.'))] },
        ],
      },
      them(t('Con đường này bố chú góp tay mở. Ông buộc dây vào người, thả xuống vách, gõ từng nhịp vào đá như gõ cửa trời.')),
    ],
    after: [them(t('Xe máy dựng bên đường đó. Chạy chậm thôi, cua nào cũng bóp còi chào núi một tiếng.')), them(t('Xong ba tấm thì quay lại, chú có cái này. Nó nằm trong gỗ mà vẫn nhớ tên người.'))],
    finish: [them(t('Đúng rồi, cua này, vách này, gió này. Ông vẽ thiếu mỗi con ngựa nhà chú.')), them(t('Con dấu này ông cháu khắc bằng gỗ nghiến, đổi lấy một đêm ngủ nhờ và một trời sao. Bố chú bảo khi nào có người đi tìm thì đưa.')), me(t('Cháu cảm ơn chú, cảm ơn cả ông nhà mình nữa ạ.'))],
    later: [them(t('Mùa hoa tam giác mạch, từ tháng Mười, cháu lên lại nhé. Đá cứng thế mà cũng biết nở hồng.'))],
  },
  people: [
    ...HELPERS,
    { id: 'chi-my', name: t('Chị Mỷ'), position: [made.COUNTERS.chao[0] - 1.6, TOP + 0.3, made.COUNTERS.chao[2]], yaw: -Math.PI / 2, look: { body: 'female-adult-03', shirt: '#8a2f5a', trousers: '#23283a', tan: 0.55 } }, { id: 'bac-pao', name: t('Bác Páo'), position: [made.COUNTERS.co[0] - 1.6, TOP, made.COUNTERS.co[2]], yaw: -Math.PI / 2, look: { body: 'local-hmong-man', shirt: '#1f2433', trousers: '#1f2229', tan: 0.7 } },
    { id: 'em-dinh', name: t('Dính'), position: [made.STALL[0] - 0.95, TOP, made.STALL[2]], yaw: -Math.PI / 2, look: { body: 'female-adult-09', shirt: '#3f6a8a', trousers: '#23283a', tan: 0.55 }, lines: () => [them(t('Bạn đi từ xa tới à? Chạy xe trên đèo nhớ đi sát vào vách, nhường bên vực cho gió và mây.'))] },
  ],
  lost: (x, y, z) => Math.hypot(x, z) > 330 || y < -8,
  sounds: { sea: (x, y, z) => 0.3 * Math.exp(-Math.max(-offShore(x, z), 0) / 20) * Math.exp(-Math.max(y, 0) / 25), ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : 'hard') },
  bike: { position: [-81.6, TOP + 0.03, -26], yaw: 0 }, canDrive: made.canDrive,
}
