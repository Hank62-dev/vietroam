import type { Landmark } from '@/entities/landmark'
import type { Sketch } from '@/entities/sketch'
import { t } from '@/shared/i18n'
import { smoothstep } from '@/shared/lib/math'
import { TRUNK } from '@/shared/nature/lib/trunks'
import { bush, fern, shadeTree } from '@/shared/nature/models/foliage'
import { groundOf } from '@/shared/nature/lib/paving'
import { tunnelRock } from '@/shared/nature/models/tunnel'
import type { PlacePlan } from '../kit/plan'
import { counter, from, me, them } from '../kit/region'
import { FAR, FORGE, land, LEDGE, MOUTH, NEAR, PLAIN, POOL, stream, TUNNELS, YARD } from './land'
import * as made from './layout'
import { raft, RAFT_HALF } from './models'
import { SIGNS } from './signs'
import { TASKS } from './tasks'
import { Wonders } from './Wonders'

const here = { destinationId: 'ban-gioc', provinceId: 'cao-bang' }, { offShore, height } = land, W = Math.PI / 2, PATH = PLAIN + 0.02
type At = [number, number, number]
const towards = ([x, , z]: At, tx: number, tz: number) => Math.atan2(x - tx, z - tz), on = (x: number, z: number): At => [x, height(x, z) + 0.02, z]
const AMONG_RICE = on(-13.4, -17), OVER_THE_STREAM = on(-47, 42), BY_THE_WHEELS = on(8.6, 38.4)
const inCave = (x: number, y: number, z: number) => y < 14 && (land.plan.dark?.(x, z) ?? 0) > 0.5

const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'thac-ban-gioc', name: t('Thác Bản Giốc'),
    description: t('Sông Quây Sơn đang đi hiền lành thì gặp ba bậc đá, bèn buông mình xuống thành thác. Thác chính rộng và hùng, thác phụ mảnh như tóc ai xõa. Danh lam thắng cảnh cấp quốc gia từ năm 1998.'),
    sources: ['https://nhandan.vn/thac-ban-gioc-ngay-nang-dep-post708762.html', 'https://nhandan.vn/canh-tien-ban-gioc-post311544.html', 'https://vov.vn/du-lich/toan-canh-thac-ban-gioc-hung-vy-noi-bien-cuong-677017.vov', 'https://vnexpress.net/kham-pha-thac-nuoc-dep-nhat-viet-nam-2858497.html'], years: { from: 1998, label: t('Xếp hạng năm 1998') },
    view: { from: [-6, 18, -30], look: [14, 12, -104] }, bounds: { center: [POOL.x, 13, -98], size: [124, 30, 44] },
  },
  {
    ...here, id: 'nguom-ngao', name: t('Động Ngườm Ngao'),
    description: t('Trong tiếng Tày, ngườm là hang, ngao là hổ. Có người lại kể rằng nước chảy trong hang gầm như hổ nên mới thành tên. Hang dài hơn hai cây số, nhũ đá rủ xuống như rèm, như sen úp, như bậc ruộng tí hon.'),
    sources: ['https://vtcnews.vn/chiem-nguong-thien-nhien-ky-thu-tai-dong-nguom-ngao-cao-bang-ar891758.html', 'https://plo.vn/ngo-ngang-truoc-ve-dep-ky-bi-cua-dong-nguom-ngao-post739164.html', 'https://baophapluat.vn/ky-bi-nhung-hang-dong-bong-lai-tien-canh-noi-bien-cuong-post221490.html'], years: { from: 1996, label: t('Đón khách từ năm 1996') },
    view: { from: [-84, 7, 14], look: [-106, 6, 0] }, bounds: { center: [-118, 6, -34], size: [46, 14, 84] },
  },
  {
    ...here, id: 'khuoi-ky', name: t('Làng đá Khuổi Ky'),
    description: t('Mười bốn nếp nhà sàn của người Tày, tường xếp bằng đá, mái lợp ngói âm dương. Lưng làng tựa núi, mặt làng ngó suối. Người làng kể đá ở đây đã đứng hơn bốn trăm năm, từ thời nhà Mạc.'),
    sources: ['https://vnexpress.net/lang-da-co-o-cao-bang-4336257.html', 'https://nongnghiepmoitruong.vn/lang-da-khuoi-ky-hon-400-nam-tuoi-cua-nguoi-tay-i351970.html', 'https://daidoanket.vn/lang-da-khuoi-ky-ban-lang-binh-yen-vung-bien-gioi-10263037.html', 'https://nhandan.vn/tham-lang-da-mien-bien-vien-post374992.html'],
    view: { from: [-30, 16, 52], look: [-36, 8, 90] }, bounds: { center: [-36, YARD + 4, 91], size: [94, 9, 24] },
  },
  {
    ...here, id: 'phuc-sen', name: t('Lò rèn Phúc Sen'),
    description: t('Người Nùng An ở Phúc Sen giữ lửa nghề rèn qua bao nhiêu đời. Dao rèn từ nhíp ô tô cũ, nung bằng than gỗ. Chẳng có công thức nào chép lại, người thợ nghe bằng tai, nhìn màu lửa bằng mắt.'),
    sources: ['https://vov.vn/du-lich/lang-ren-quanh-nam-do-lua-o-pac-rang-cao-bang-828963.vov', 'https://baophapluat.vn/tham-lang-dao-bua-nguoi-nung-an-post159272.html', 'https://tapchicongthuong.vn/magazine/emagazine--dao-phuc-sen--giu-lua-nghe-ren-cua-nguoi-nung-an-547596.htm'],
    view: { from: [-60, 6, 24], look: [FORGE.x, 4, FORGE.z] }, bounds: { center: [FORGE.x, PLAIN + 2, FORGE.z], size: [9.6, 4.4, 6.8] },
  },
  {
    ...here, id: 'con-nuoc', name: t('Cọn nước bên suối'),
    description: t('Trục gỗ, nan tre, cánh phên đan. Suối đẩy cho cọn quay, cọn múc nước đổ vào máng, máng dẫn lên ruộng cao. Dọc sông suối Trùng Khánh vẫn còn những vòng quay như thế, chẳng tốn gì ngoài kiên nhẫn.'),
    sources: ['https://baolaocai.vn/ve-dep-con-nuoc-trong-vung-cvdc-toan-cau-unesco-non-nuoc-cao-bang-post906148.html', 'https://baomoi.com/con-nuoc-dac-trung-van-hoa-vung-cao-c48108785.epi'],
    view: { from: [8, 6, 38], look: [20, 2, 45] }, bounds: { center: [19, 1.8, 44.4], size: [12, 5.4, 3] },
  },
  {
    ...here, id: 'rung-de', name: t('Rừng dẻ Trùng Khánh'),
    description: t('Hạt dẻ Trùng Khánh to, vỏ nâu sẫm, nhân vàng, bùi và thơm. Tháng chín, tháng mười, quả chín tự tách vỏ gai rồi buông hạt xuống đất. Người ta không hái, chỉ chờ cây cho.'),
    sources: ['https://mia.vn/cam-nang-du-lich/dac-san-hat-de-trung-khanh-cao-bang-16644', 'https://vietnamnet.vn/top-5-dac-san-cao-bang-ngon-tu-tuyet-mua-lam-qua-bieu-khach-2082628.html'],
    view: { from: [18, 11, 66], look: [40, 7, 86] }, bounds: { center: [39, YARD + 3.4, 84], size: [34, 8, 38] },
  },
]

// Grandfather came here on foot, behind a trader with horses. His words are fiction.
const SKETCHES: Sketch[] = [
  {
    id: 'nuoc-xuong-ba-bac', destinationId: 'ban-gioc', title: t('Nước xuống ba bậc'), place: t('Lối đi giữa ruộng lúa, sáng nắng lên'),
    note: t('Nước xuống tới bậc thứ nhất thì nghỉ, bậc thứ hai thì hát, bậc thứ ba thì tan thành sương. Tôi đứng xa vậy mà trang giấy cũng ướt.'), back: t('Người dắt ngựa hỏi vẽ nước thì vẽ bằng gì. Tôi nói vẽ bằng chỗ trống.'),
    hours: [7, 11], drawnAt: 9, ...from(AMONG_RICE, towards(AMONG_RICE, 10, -100), -0.1, 54),
  },
  {
    id: 'lang-da-giu-lua', destinationId: 'ban-gioc', title: t('Làng đá giữ lửa'), place: t('Bờ bên này suối, nhìn sang Khuổi Ky'),
    note: t('Đá lạnh là tại mình chưa vô nhà. Bếp giữa sàn cháy suốt, tường đá ôm lấy hơi ấm, ôm từ đời ông sang đời cháu.'), back: t('Bà cụ cho ngủ nhờ, đắp cho tấm chăn chàm. Nửa đêm nghe suối chảy, tưởng ai đang kể chuyện dưới sàn.'),
    hours: [13.5, 17.6], drawnAt: 15, ...from(OVER_THE_STREAM, towards(OVER_THE_STREAM, -38, 92), -0.03, 56),
  },
  {
    id: 'vong-quay-cua-suoi', destinationId: 'ban-gioc', title: t('Vòng quay của suối'), place: t('Bãi cỏ trên bến cọn, sớm tinh mơ'),
    note: t('Cái vòng tre quay cả đời mà không đi đâu. Vậy mà nhờ nó, nước đi được lên cao. Có những người cũng thương nhau kiểu đó.'), back: t('Ngồi đếm vòng cọn, đếm tới bảy mươi thì sương tan. Tôi bằng tuổi nó rồi sao?'),
    hours: [5.6, 9], drawnAt: 7.3, ...from(BY_THE_WHEELS, towards(BY_THE_WHEELS, 18.6, 45), 0.02, 60),
  },
]

export const PLAN: PlacePlan = {
  id: 'ban-gioc', name: t('Bản Giốc'), view: t('Bản Giốc, thác ba tầng đổ xuống giữa núi đá và lúa chín'), title: { home: [-30, 9, -34], look: [8, 10, -100] },
  goals: { meet: t('Tìm ké Thàng, người chống bè già ngồi nghe thác ở bến.'), back: t('Ba trang đã nghe được tiếng nước. Về bến bè, ké Thàng đang đợi.'), done: t('Dấu Bản Giốc đã in, còn vương hơi sương. Lên bè thêm một vòng, cho thác gọi tên mình.') },
  arrival: { seconds: 26, path: [[[-90, 60, 150], [-20, 14, 20]], [[-60, 34, 110], [10, 10, -30]], [[-10, 22, 60], [14, 10, -60]], [[30, 16, 10], [14, 12, -96]], [[36, 12, -44], [-6, 12, -104]], [[2, 7, -52], [-10, 11, -100]], [[-12, 6.4, -24], [0, 9, -100]]] },
  stage: {
    mist: (hour) => 0.002 + 0.016 * smoothstep(3, 5.4, hour) * (1 - smoothstep(6.8, 8.8, hour)),
    land, blocks: made.BLOCKS, parts: made.SCENERY, karst: { near: NEAR, far: FAR }, grounds: () => [groundOf(tunnelRock(TUNNELS[0]!))], grass: made.grass, blades: made.blades, woods: made.WOODS, tables: made.TABLES, signs: SIGNS, lamps: made.LAMPS, pools: made.POOLS, glints: made.GLINTS, birds: made.BIRDS, kites: made.KITES, standers: made.STANDERS, walks: made.WALKS, traffic: { roads: made.ROADS, parked: made.PARKED }, Old: Wonders,
    plants: [{ make: () => shadeTree(6), spots: made.TREES, trunk: TRUNK.shade }, { make: () => shadeTree(11), spots: made.CHESTNUTS, trunk: TRUNK.shade }, { make: () => bush(3), spots: made.BUSHES }, { make: () => fern(2), spots: made.FERNS }],
    boats: { models: { red: raft('#c8503a'), blue: raft('#3f7f9c') }, fleet: made.FLEET, ferry: { way: made.WAY, stops: made.STOPS, kind: 'red', half: RAFT_HALF, seat: [0.5, 0.58, 0.6], pace: 1.7, crew: { at: [-3.2, 0.2, 0], look: { body: 'male-adult-09', shirt: '#1d2946', trousers: '#171b28', tan: 0.7, hat: true }, act: 'scull' } } },
  },
  spots: [
    { id: 'ben-be', name: t('Bến bè dưới thác'), position: [-12.4, 1.52, -36.6], yaw: 0 }, { id: 'quan', name: t('Quán bên đường'), position: [7, PATH, 11.6], yaw: 0 }, { id: 'lang-da', name: t('Sân làng đá Khuổi Ky'), position: [-30, YARD + 0.02, 74], yaw: Math.PI },
    { id: 'cua-hang', name: t('Cửa động Ngườm Ngao'), position: [MOUTH.x + 2, PATH, MOUTH.z + 1], yaw: W }, { id: 'thac-phu', name: t('Ban công thác phụ'), position: [LEDGE.x, LEDGE.y + 0.02, LEDGE.z], yaw: -W }, { id: 'rung-de', name: t('Rừng dẻ'), position: [25, YARD + 0.02, 78.6], yaw: -W },
  ],
  landmarks: LANDMARKS, boards: made.BOARD_SPOTS, sketches: SKETCHES, tasks: TASKS, benches: made.BENCHES,
  foods: [
    {
      ...here, id: 'vit-quay', name: t('Vịt quay bảy vị'), description: t('Con vịt ướp bảy thứ gia vị từ trong bụng, phết mật ong rồi quay trên than. Da nâu óng, giòn rụm, chặt ra là nước thơm ứa xuống thớt.'),
      sources: ['https://vietnamnet.vn/top-5-dac-san-cao-bang-ngon-tu-tuyet-mua-lam-qua-bieu-khach-2082628.html', 'https://vnexpress.net/mon-ngon-cao-bang-2342689.html'],
      parts: [{ icon: 'meat', name: t('Vịt quay than') }, { icon: 'herbs', name: t('Bảy thứ gia vị') }, { icon: 'sauce', name: t('Nước chấm') }], serving: t('Bảy vị cô không kể hết đâu. Cháu cứ nhai chậm, đếm được tới vị thứ sáu là giỏi, vị thứ bảy là lòng cô.'),
    },
    {
      ...here, id: 'banh-cuon-canh', name: t('Bánh cuốn nước xương'), description: t('Ở Cao Bằng, bánh cuốn không chấm mà chan. Lá bánh mỏng cuốn nhân thịt, thả vào bát nước xương ninh nóng hổi, rắc hành. Sáng sương mù mà có một bát thì trời tự ấm.'),
      sources: ['https://vietnamnet.vn/top-5-dac-san-cao-bang-ngon-tu-tuyet-mua-lam-qua-bieu-khach-2082628.html', 'https://vnexpress.net/mon-ngon-cao-bang-2342689.html'],
      parts: [{ icon: 'roll', name: t('Lá bánh cuốn nhân thịt') }, { icon: 'sauce', name: t('Nước xương ninh') }, { icon: 'herbs', name: t('Hành, rau mùi') }], serving: t('Nóng đấy em, húp nước trước, ăn bánh sau. Sương ngoài kia có lạnh thì cũng đứng ngoài thôi.'),
    },
    {
      ...here, id: 'hat-de', name: t('Hạt dẻ Trùng Khánh'), description: t('Hạt dẻ rang nóng, vỏ nâu nứt một đường, nhân vàng ruộm, bùi và ngọt. Chỉ có một mùa, chừng tháng chín, tháng mười.'),
      sources: ['https://mia.vn/cam-nang-du-lich/dac-san-hat-de-trung-khanh-cao-bang-16644', 'https://vnexpress.net/mon-ngon-cao-bang-2342689.html'],
      parts: [{ icon: 'potato', name: t('Hạt dẻ rang') }], serving: t('Cầm cho ấm tay đã, rồi hẵng bóc. Hạt dẻ là thứ quà biết dạy người ta chờ.'),
    },
  ],
  counters: [
    counter('vit-quay', made.COUNTERS.vit, t('Gọi vịt quay bảy vị')), counter('banh-cuon-canh', made.COUNTERS.banh, t('Gọi bánh cuốn nước xương')), counter('hat-de', made.COUNTERS.de, t('Mua hạt dẻ rang')),
    { id: 'stall', position: [made.STALL[0], PLAIN, made.STALL[2] + 1], radius: 2.4, prompt: t('Mua cà phê, nước, bánh mì'), action: { type: 'take', itemIds: ['ca-phe', 'nuoc-suoi', 'banh-mi'] } },
  ],
  guide: {
    npc: { id: 'ke-thang', name: t('Ké Thàng'), position: [-16.6, 1.52, -37.8], yaw: -0.9, look: { body: 'male-adult-14', shirt: '#1d2946', trousers: '#171b28', tan: 0.75 } },
    hints: {
      'nuoc-xuong-ba-bac': t('Thác thì đừng đứng gần quá, gần thì chỉ thấy nước. Lùi ra lối đi giữa ruộng lúa, sáng nắng lên, nhìn đủ cả ba bậc.'), 'lang-da-giu-lua': t('Làng đá phải nhìn từ bên này suối, chỗ bờ cỏ cạnh đường. Chiều xuống, khói bếp lên, đá cũng thành người.'), 'vong-quay-cua-suoi': t('Cọn nước ở bờ suối, ngay dưới đường. Tới lúc trời vừa hửng, sương chưa tan, vòng tre ướt đẫm như vừa khóc xong.'),
    },
    first: [
      them(t('Ngồi xuống đây cháu. Đừng nói vội, thác đang nói dở một câu.')),
      {
        ...me('...'), choices: [
          { text: t('Dạ cháu tìm những chỗ ông nội cháu từng ngồi vẽ.'), then: [them(t('Cuốn sổ này... Cái năm ấy có người đi sau đoàn ngựa thồ, áo ướt sũng mà ôm quyển sổ trong ngực khô cong. Ké chống bè đưa ông ấy ra giữa thác, không lấy tiền.'))] },
          { text: t('Ké ngồi nghe thác cả ngày không chán ạ?'), then: [them(t('Chán sao được. Bảy mươi năm nó chưa nói câu nào giống câu nào. Hôm nước cạn nó thì thầm, hôm nước lên nó gọi cả bản dậy.'))] },
        ],
      },
      them(t('Ông cháu ngồi bè, không vẽ gì cả, chỉ ngửa mặt cho sương đậu. Ké hỏi sao không vẽ. Ông bảo: để tôi thuộc lòng đã.')),
    ],
    after: [them(t('Ba tấm này còn đợi màu. Người ở đây bận tay lắm, cháu giúp một tay thì họ kể cho nghe.')), them(t('Bè buộc ở cầu gỗ đấy, sang tận chân thác. Còn ưa bóng tối thì vào Ngườm Ngao, đi hết hang là ra ngay cạnh thác phụ.'))],
    finish: [them(t('Để ké xem nào. Ba bậc nước còn nguyên, làng đá còn khói, cọn còn quay. Cháu nhớ giỏi hơn ké rồi.')), them(t('Con dấu này ké gọt từ cây sào chống bè đầu tiên. Nó ngâm nước nửa đời người, in lên giấy chắc vẫn nghe tiếng thác.')), me(t('Cháu cảm ơn ké. Cháu sẽ áp trang này vào tai, mỗi lần nhớ.'))],
    later: [them(t('Tháng chín lúa vàng, nước xanh, dẻ rụng. Cháu cứ nhớ ba thứ ấy mà về.'))],
  },
  people: [
    { id: 'chu-hoi', name: t('Chú Hợi'), position: [FORGE.x - 1.2, PATH, FORGE.z - 0.1], yaw: 0, look: { body: 'male-adult-09', shirt: '#22304f', trousers: '#1a1d24', tan: 0.8 }, lines: () => [them(t('Dao tốt thì nhìn vào thấy trời. Cháu soi thử xem, có thấy mây không?')), them(t('Nghề này nghe bằng tai đấy. Sắt già kêu khác, sắt non kêu khác, người đang buồn gõ cũng kêu khác.'))] },
    { id: 'me-nhinh', name: t('Mế Nhình'), position: [25.6, YARD + 0.02, 75.4], yaw: 0.9, look: { body: 'local-ao-dai', shirt: '#1d2946', trousers: '#171b28', tan: 0.6 }, lines: () => [them(t('Cây dẻ kia mẹ chồng mế trồng. Mỗi mùa nó rụng hạt, mế lại thấy bà cho quà.'))] },
    { id: 'anh-tong', name: t('Anh Tòng'), position: [12.4, PATH, 36.9], yaw: 2.2, look: { body: 'male-adult-01', shirt: '#2a3a5c', trousers: '#22252c', tan: 0.65 }, lines: () => [them(t('Cọn quay thì ruộng no, ruộng no thì anh ngủ ngon. Đêm nào không nghe tiếng nó, anh lại tỉnh.'))] },
    { id: 'chi-sluong', name: t('Chị Slương'), position: [LEDGE.x - 2.4, LEDGE.y + 0.02, LEDGE.z + 3], yaw: -1.2, look: { body: 'female-adult-05', shirt: '#22304f', trousers: '#1b1e28', tan: 0.5, hat: true }, lines: () => [them(t('Vừa ra khỏi hang phải không em? Mắt còn mang bóng tối, nhìn thác nó trắng gấp đôi.')), them(t('Tên chị tiếng Tày nghĩa là thương. Mẹ đặt thế cho dễ gọi, mà khó giấu.'))] },
    { id: 'co-vit', name: t('Cô Lả'), position: [made.COUNTERS.vit[0], PATH, made.COUNTERS.vit[2] - 1], yaw: Math.PI, look: { body: 'female-adult-03', shirt: '#7a3a2a', tan: 0.5 } }, { id: 'chi-banh', name: t('Chị Bích'), position: [made.COUNTERS.banh[0], PATH, made.COUNTERS.banh[2] - 1], yaw: Math.PI, look: { body: 'female-adult-12', shirt: '#3a6a5a', tan: 0.4 } },
    { id: 'ba-de', name: t('Bà Én'), position: [made.COUNTERS.de[0], PATH, made.COUNTERS.de[2] - 1], yaw: Math.PI, look: { body: 'female-adult-09', shirt: '#22304f', tan: 0.6 } }, { id: 'anh-quan', name: t('Anh Páo'), position: [made.STALL[0], PATH, made.STALL[2] - 1.1], yaw: Math.PI, look: { body: 'male-adult-01', shirt: '#4a5a3a', tan: 0.5 } },
  ],
  lost: (x, _, z) => Math.hypot(x, z) > 300,
  sounds: {
    // The falls fill the whole valley; inside the mountain they are only a murmur.
    sea: (x, y, z) => { const near = Math.hypot((x - POOL.x) / POOL.rx, (z - POOL.z - 6) / POOL.rz); return inCave(x, y, z) ? 0.12 : Math.min(0.95 * Math.exp(-Math.max(near - 0.7, 0) * 1.1) + 0.2 * Math.exp(-stream(x, z).away / 12), 0.95) },
    ground: (x, y, z) => (y < 0.05 && offShore(x, z) > 0 ? 'water' : made.grass(x, z) ? 'grass' : 'hard'), inside: inCave,
  },
  bike: { position: [4, PATH + 0.02, 14.6], yaw: -W }, canDrive: made.canDrive,
}
