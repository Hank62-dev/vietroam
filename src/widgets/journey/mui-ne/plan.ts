import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { coracle, ghe, trawler } from '@/shared/nature/models/boats'
import { bush, coconutPalm, shadeTree } from '@/shared/nature/models/foliage'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { crestAt, FALLS, GARDEN, HILL, inCanyon, inDunes, inGarden, land, middleAt, onSand, sandy, stream, TOWN } from './land'
import { Garden } from './Garden'
import * as made from './layout'
import { SIGNS } from './signs'
import { TASKS } from './tasks'

const here = { destinationId: 'mui-ne', provinceId: 'lam-dong' }, { offShore } = land, W = Math.PI / 2, S = Math.PI, UP = TOWN + 0.05
type At = [number, number, number]
const towards = ([x, , z]: At, tx: number, tz: number) => Math.atan2(x - tx, z - tz)
const ON_THE_RIDGE = onSand(131, crestAt(131) - 1.2) as At, IN_THE_STREAM = onSand(middleAt(-34) + 2.6, -34) as At, ON_THE_QUAY: At = [-5, UP, 41.2]

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'doi-cat-bay', name: t('Đồi Cát Bay'),
    description: t('Cát ở đây không chịu đứng yên. Gió dời đồi mỗi ngày, sáng một dáng, chiều một dáng. Vàng, đỏ, hồng, trắng xám: màu cát đổi theo bước chân mặt trời.'),
    sources: ['https://vnexpress.net/cam-nang-du-lich-mui-ne-3838646.html', 'https://vinwonders.com/vi/bai-viet-du-lich/doi-cat-mui-ne/'],
    view: { from: [52, 9, -42], look: [86, 15, -96] }, bounds: { center: [110, 13, -94], size: [150, 26, 70] },
  },
  {
    ...here, id: 'suoi-tien', name: t('Suối Tiên'),
    description: t('Con suối cạn, nước chỉ tới mắt cá, chảy giữa hai vách đất đỏ và trắng do mưa gió gọt thành nhũ. Muốn đi thì xách dép lên, để lòng bàn chân nghe cát kể.'),
    sources: ['https://vnexpress.net/cam-nang-du-lich-mui-ne-3838646.html', 'https://vinwonders.com/vi/bai-viet-du-lich/du-lich-mui-ne/'],
    view: { from: [-117, 4, -14], look: [-112, 5, -62] }, bounds: { center: [-115, 6, -96], size: [34, 15, 156] },
  },
  {
    ...here, id: 'lang-chai-mui-ne', name: t('Làng chài Mũi Né'),
    description: t('Thuyền về đậu kín một vịnh, thúng chai tròn như những dấu chấm cuối câu thơ. Sớm tinh mơ, người làng chia hai tốp kéo lưới rùng, vừa kéo vừa đi giật lùi trên cát.'),
    sources: ['https://www.vietnamplus.vn/theo-buoc-chan-giat-lui-kham-pha-nghe-keo-luoi-rung-cua-ngu-dan-bien-mui-ne-post1144644.vnp', 'https://baolamdong.vn/nhip-song-binh-yen-o-lang-chai-mui-ne-443184.html', 'https://vnexpress.net/mua-danh-ca-gan-bo-mui-ne-4308163.html'],
    view: { from: [-14, 10, 36], look: [-46, 1, 82] }, bounds: { center: [-46, 3, 78], size: [120, 9, 74] },
  },
  {
    ...here, id: 'po-sah-inu', name: t('Tháp Pô Sah Inư'),
    description: t('Nhóm tháp Chăm mang phong cách Hòa Lai cổ, đứng trên đồi ngó ra biển. Tháp lớn thờ thần Shiva, còn tên gọi là tên công chúa Pô Sah Inư. Mỗi mùa Katê, trống Ghi-năng lại đánh thức gạch.'),
    sources: ['https://baophapluat.vn/bi-an-toa-thap-co-tho-cong-chua-cham-pa-post226951.html', 'https://baovanhoa.vn/van-hoa/ky-2-giu-hon-di-san-danh-thuc-gia-tri-du-lich-260291.html', 'https://vnexpress.net/le-hoi-kate-cua-nguoi-cham-4527801.html'],
    view: { from: [-152, 18, -14], look: [-176, 18, -40] }, bounds: { center: [-174, HILL.top + 7.5, -40], size: [18, 15, 18] },
  },
  {
    ...here, id: 'vuon-thanh-long', name: t('Vườn thanh long'),
    description: t('Từ tháng chín tới tháng ba, đêm dài nên cây không trổ bông. Người trồng chong đèn mười lăm, hai mươi đêm cho đêm ngắn lại. Nhìn từ xa, cả vùng như rắc sao xuống đất.'),
    sources: ['https://voh.com.vn/lam-nong/xu-ly-thanh-long-ra-hoa-trai-vu-bang-den-255545.html', 'https://vov.vn/kinh-te/giai-bai-toan-dien-cho-thanh-long-442517.vov'],
    view: { from: [-36, 8, -4], look: [-36, 2, -42] }, bounds: { center: [(GARDEN.x0 + GARDEN.x1) / 2, TOWN + 1.4, (GARDEN.z0 + GARDEN.z1) / 2], size: [GARDEN.x1 - GARDEN.x0, 3.4, GARDEN.z1 - GARDEN.z0] },
  },
]

// Grandfather walked here along the sea, with his shoes around his neck. His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'cat-khong-nho-dau-chan', destinationId: 'mui-ne', title: t('Cát không nhớ dấu chân'), place: t('Sống đồi cát, lúc mặt trời vừa lên'),
    note: t('Leo lên tới đỉnh, ngoảnh lại đã mất dấu mình. Cát không nhớ ai hết, nên ai tới cũng được làm người đầu tiên.'), back: t('Hỏi thằng nhỏ: cát này mấy màu? Nó đếm tới mười tám rồi thôi, nói hết ngón tay ngón chân để mượn.'),
    hours: [5.4, 9], drawnAt: 6.6, ...from(ON_THE_RIDGE, towards(ON_THE_RIDGE, 60, crestAt(60) + 6), 0.05, 58),
  },
  {
    id: 'con-suoi-di-chan-khong', destinationId: 'mui-ne', title: t('Con suối đi chân không'), place: t('Giữa Suối Tiên, chỗ hai vách nhìn nhau'),
    note: t('Suối nhỏ mà gọt được núi. Nó không mạnh hơn ai, chỉ là không bữa nào nghỉ. Tôi xách dép đi trong đó, tự nhiên thấy mình cũng kiên nhẫn hơn.'), back: t('Vách bên này người ta nói đỏ, bên kia người ta nói trắng. Tôi vẽ hai bên đậm nhạt khác nhau, rồi tin lời họ.'),
    hours: [8, 15.5], drawnAt: 10.5, ...from(IN_THE_STREAM, towards(IN_THE_STREAM, middleAt(-70), -70), -0.08, 62),
  },
  {
    id: 'vinh-thuyen-ngu-trua', destinationId: 'mui-ne', title: t('Vịnh đầy thuyền về'), place: t('Bờ kè làng chài, nắng xế'),
    note: t('Thuyền nào về cũng quay mũi ra khơi, như người mới tới nhà đã nhớ đường đi. Thúng thì úp trên cát, ngủ say, tròn như một giấc trẻ con.'), back: t('Kéo lưới nguyên buổi sáng, được chia ba con cá. Ngon nhất đời, chắc tại tay còn run.'),
    hours: [14.5, 17.8], drawnAt: 16.2, ...from(ON_THE_QUAY, towards(ON_THE_QUAY, -40, 84), 0.03, 52),
  },
]

export const PLAN: PlacePlan = {
  id: 'mui-ne', name: t('Mũi Né'), view: t('Mũi Né, đồi cát đỏ chạy sát biển và vịnh nhỏ đậu kín thuyền'), title: { home: [52, 10, -34], look: [96, 15, -98] },
  goals: { meet: t('Tìm ông Năm Gió, người trét thúng trên bờ kè làng chài.'), back: t('Ba trang đã có gió, có cát, có tiếng hò. Về bờ kè tìm ông Năm Gió.'), done: t('Dấu Mũi Né đã in, sờ vào còn lạo xạo cát. Lên đồi trượt một vòng, cho gió xóa giùm vết chân.') },
  arrival: { seconds: 26, path: [[[150, 60, -210], [70, 14, -90]], [[120, 38, -150], [30, 8, -60]], [[76, 30, -104], [0, 4, 0]], [[20, 20, -50], [-60, 3, 40]], [[-96, 22, -70], [-118, 3, -110]], [[-60, 16, 10], [-50, 2, 70]], [[-20, 7, 26], [-36, 2, 76]]] },
  stage: {
    mist: (hour) => 0.0008 + 0.004 * smoothstep(3.4, 5.2, hour) * (1 - smoothstep(6.2, 7.6, hour)),
    land, blocks: made.BLOCKS, parts: made.SCENERY, grass: made.grass, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, kites: made.KITES, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED }, Old: Garden,
    plants: [{ make: () => shadeTree(7), spots: made.TREES, trunk: TRUNK.shade }, { make: coconutPalm, spots: made.PALMS, trunk: TRUNK.coconut }, { make: () => bush(4), spots: made.BUSHES }, { make: () => bush(6, true), spots: made.FLOWERS }],
    boats: { models: { blue: () => trawler('#2f7fae', '#f0e6d0'), green: () => trawler('#3f8f6a', '#f2e0a8'), red: () => trawler('#c8472c', '#e8eef0'), ghe: () => ghe('#2f6d7a'), coracle }, fleet: made.FLEET },
  },
  spots: [
    { id: 'lang-chai', name: t('Bờ kè làng chài'), position: [-26, UP, 36.4], yaw: S }, { id: 'chan-doi', name: t('Chân đồi cát'), position: onSand(30, -38), yaw: -0.5 }, { id: 'dinh-doi', name: t('Đỉnh đồi cát'), position: onSand(74, crestAt(74) - 1), yaw: S }, { id: 'suoi-tien', name: t('Cửa Suối Tiên'), position: onSand(-108, 0), yaw: 0.3 },
    { id: 'thac-nho', name: t('Thác nhỏ cuối suối'), position: onSand(FALLS.x + 4.4, -163), yaw: 0.4 }, { id: 'thap-cham', name: t('Sân tháp Pô Sah Inư'), position: [HILL.x, HILL.top + 0.02, -27.4], yaw: 0 }, { id: 'vuon', name: t('Vườn thanh long'), position: [-36, UP, -7], yaw: 0 },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'lau-tha', name: t('Lẩu thả'), description: t('Cá mai, trứng, thịt, dưa leo, xoài xắt sợi, mỗi thứ nằm trong một cánh hoa chuối đỏ. Gắp thả vào chén, chan nước lẩu nóng lên trên. Ăn bằng mắt trước, bằng miệng sau.'),
      sources: ['https://vnexpress.net/lau-tha-phan-thiet-4085148.html', 'https://vnexpress.net/12-mon-ngon-tru-danh-dat-phan-thiet-3030208.html'],
      parts: [{ icon: 'fish', name: t('Cá mai ướp tỏi ớt') }, { icon: 'egg', name: t('Trứng chiên xắt sợi') }, { icon: 'herbs', name: t('Dưa leo, xoài, rau sống') }, { icon: 'sauce', name: t('Nước lẩu nóng') }], serving: t('Mỗi thứ gắp một chút, thả vô chén, đừng bỏ sót ai. Món này mà thiếu một màu là nó hờn đó.'),
    },
    {
      ...here, id: 'goi-ca-mai', name: t('Gỏi cá mai'), description: t('Con cá mai nhỏ xíu, trong veo như gió đầu mùa. Lóc xương, trộn với hành tây, rau răm, thính gạo, cuốn bánh tráng rồi chấm nước sốt có me, chuối chín và đậu phộng.'),
      sources: ['https://vinwonders.com/vi/wonderpedia/news/mon-ngon-phan-thiet/', 'https://vnexpress.net/12-mon-ngon-tru-danh-dat-phan-thiet-3030208.html'],
      parts: [{ icon: 'fish', name: t('Cá mai') }, { icon: 'herbs', name: t('Hành tây, rau răm') }, { icon: 'rice-paper', name: t('Bánh tráng') }, { icon: 'sauce', name: t('Nước sốt me, đậu phộng') }], serving: t('Cuốn nhỏ thôi con. Nước chấm nhà cô là công thức bà ngoại để lại, có một muỗng nhớ nhà trong đó.'),
    },
    {
      ...here, id: 'thanh-long', name: t('Thanh long'), description: t('Vỏ hồng như má người mới đi nắng về, bổ ra trắng tinh, hạt đen li ti như ai rắc mè. Mát, ngọt nhẹ, ăn giữa trưa là nghe lòng dịu xuống.'),
      sources: ['https://nhandan.vn/thuan-hoa-nang-gio-lam-giau-tu-thanh-long-post947831.html'],
      parts: [{ icon: 'fruit', name: t('Thanh long ruột trắng') }], serving: t('Mới cắt hồi sáng, còn ngậm sương. Ăn đi con, ngọt của nó là ngọt thức đêm đó.'),
    },
  ],
  counters: [
    counter('lau-tha', made.COUNTERS.lau, t('Gọi một mâm lẩu thả')), counter('goi-ca-mai', made.COUNTERS.goi, t('Gọi một dĩa gỏi cá mai')), counter('thanh-long', made.COUNTERS.qua, t('Ăn thử thanh long')),
    { id: 'stall', position: [made.STALL[0], made.STALL[1] + 0.02, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua dừa, nước suối'), action: { type: 'take', itemIds: ['dua', 'nuoc-suoi', 'nuoc-ep'] } },
    ...made.STARTS.map((position, i) => ({ id: `board-${i}`, position, radius: 2.1, prompt: t('Ngồi lên ván, trượt xuống đồi'), action: { type: 'sled' as const, yaw: S } })),
  ],
  guide: {
    npc: { id: 'ong-nam-gio', name: t('Ông Năm Gió'), position: [-33, UP, 41], yaw: -0.7, look: { body: 'male-adult-14', shirt: '#4a6d7c', trousers: '#2a2c34', tan: 0.8, hat: true } },
    hints: {
      'cat-khong-nho-dau-chan': t('Đồi cát thì phải lên lúc mặt trời mới ló. Đứng trên sống đồi, phía xa chòi ván, ngó dọc theo đường gió vẽ.'), 'con-suoi-di-chan-khong': t('Suối Tiên vô từ bên hông cầu. Tháo dép, lội ngược dòng một khúc, tới chỗ hai vách đỏ trắng nhìn nhau là tới.'), 'vinh-thuyen-ngu-trua': t('Vịnh thuyền thì đứng ngay bờ kè này, xế chiều, ngó xuống. Thuyền về đủ mặt, không thiếu đứa nào.'),
    },
    first: [
      them(t('Coi chừng dính dầu rái nghen con. Ông đang trét lại cái thúng, nó bằng tuổi ba con chớ không ít.')),
      {
        ...me('...'), choices: [
          { text: t('Dạ, con đi tìm mấy chỗ ông nội con từng ngồi vẽ.'), then: [them(t('Đưa ông coi... Trời đất, cái ông xách dép quàng cổ đây mà! Đi bộ dọc biển tới, chân rộp hết trơn mà miệng cứ cười. Ông cho ngủ nhờ dưới cái thúng này nè.'))] },
          { text: t('Thúng này còn đi biển được không ông?'), then: [them(t('Được chớ. Thúng giống người, lâu lâu phải có ai trét lại mấy chỗ rạn, rồi lại nổi.'))] },
        ],
      },
      them(t('Bữa đó ổng hốt một nắm cát, hỏi ông mấy màu. Ông đếm sơ sơ cũng chục màu. Ổng ngồi nghe, bàn tay cứ xòe ra cho gió lấy lại từng hạt.')),
    ],
    after: [them(t('Ba tấm này còn khát màu. Trong làng ai cũng đang dở tay, con phụ một chút là người ta mở lòng liền.')), them(t('Còn rảnh chân thì leo lên đồi mượn tấm ván, trượt thử một lần. Bảy mươi tuổi ông còn trượt, té hoài mà chưa chừa.'))],
    finish: [them(t('Để ông coi. Cát có gió, suối có tiếng chân, thuyền về đủ... Con vẽ vầy, ông nội con chắc phủi cát đứng dậy mà khen.')), them(t('Con dấu này ông khắc từ miếng ván thúng cũ. Ấn nhẹ thôi, nó còn mặn.')), me(t('Con cảm ơn ông. Trang này con sẽ không phủi cát đâu.'))],
    later: [them(t('Gió đổi rồi đó con thấy không? Mai lên đồi là thấy khác liền. Xứ này ngày nào cũng mới, chỉ có ông là cũ.'))],
  },
  people: [
    { id: 'be-suong', name: t('Bé Sương'), position: [41.2, land.height(41.2, -42.6) + 0.02, -42.6], yaw: 0.5, look: { body: 'male-child-01', shirt: '#e0a83a', tan: 0.7 }, lines: () => [them(t('Bí quyết nè: ngồi giữa ván, tay nắm dây, miệng la thiệt lớn. Không la là nó chạy chậm.')), them(t('Em đếm được mười tám màu cát. Cô giáo nói không có, mà cô giáo có lên đây bao giờ đâu.'))] },
    { id: 'co-hanh', name: t('Cô Hạnh'), position: [-34.6, UP, -16.6], yaw: 0.9, look: { body: 'female-adult-09', shirt: '#b8486a', trousers: '#2a2c34', tan: 0.55, hat: true }, lines: () => [them(t('Trồng thanh long phải thức với nó. Người ta nói cô nuôi cây, cô thấy giống cây nuôi cô hơn.'))] },
    { id: 'chu-sau-luoi', name: t('Chú Sáu Lưới'), position: onSand(34.4, 53.4), yaw: 0.4, look: { body: 'male-adult-09', shirt: '#2f5f7a', trousers: '#33363c', tan: 0.85, hat: true }, lines: () => [them(t('Dô ta là dô ta! Hò cho biển nghe, nghe rồi nó mới chịu trả cá.')), them(t('Đi lùi riết thành quen. Cái hay là lúc nào cũng thấy được chỗ mình vừa đi qua.'))] },
    { id: 'chu-thong-hieu', name: t('Chú Thông Hiếu'), position: [-170, HILL.top + 0.02, -31.6], yaw: 1, look: { body: 'male-adult-01', shirt: '#f0ece0', trousers: '#e8e2d2', tan: 0.7 }, lines: () => [them(t('Gạch này xếp khít tới nỗi không thấy mạch. Ông bà Chăm của chú giấu bí quyết kỹ lắm, giấu luôn cả con cháu.')), them(t('Tới mùa Katê con lên đây. Trống Ghi-năng, kèn Saranai, áo trắng bay kín đồi, tháp trẻ lại cả nghìn tuổi.'))] },
    { id: 'co-lau', name: t('Cô Thắm'), position: [made.COUNTERS.lau[0], UP, made.COUNTERS.lau[2] - 1], yaw: S, look: { body: 'female-adult-03', shirt: '#3f7f6a', tan: 0.5 } }, { id: 'chi-goi', name: t('Chị Lài'), position: [made.COUNTERS.goi[0], UP, made.COUNTERS.goi[2] - 1], yaw: S, look: { body: 'female-adult-12', shirt: '#d2603c', tan: 0.5 } },
    { id: 'anh-qua', name: t('Anh Tín'), position: [made.COUNTERS.qua[0], UP, made.COUNTERS.qua[2] - 1], yaw: S, look: { body: 'male-adult-01', shirt: '#6a8f4a', tan: 0.65 } }, { id: 'di-dua', name: t('Dì Bảy'), position: [made.STALL[0], land.height(made.STALL[0], made.STALL[2] - 1.1) + 0.02, made.STALL[2] - 1.1], yaw: S, look: { body: 'female-adult-05', shirt: '#7a5a8a', tan: 0.6, hat: true } },
  ],
  onSand: (x, z) => sandy(x, z) || inDunes(x, z) > 0.3,
  lost: (x, _, z) => x < -205 || x > 205 || z < -252 || z > 260,
  sounds: {
    sea: (x, _, z) => Math.max(Math.exp(-Math.max(63 - z, 0) / 32), inCanyon(x, z) ? 0.1 + 0.5 * Math.exp(-Math.hypot(x - FALLS.x, z - FALLS.z) / 9) : 0),
    ground: (x, y, z) => (y < 0.05 && (offShore(x, z) > 0 || stream(x, z).away < 2.2) ? 'water' : sandy(x, z) || inDunes(x, z) > 0.1 || inCanyon(x, z) || inGarden(x, z) ? 'sand' : made.grass(x, z) ? 'grass' : 'hard'),
  },
  bike: { position: [-20, UP, 30.6], yaw: -W }, canDrive: made.canDrive,
}
