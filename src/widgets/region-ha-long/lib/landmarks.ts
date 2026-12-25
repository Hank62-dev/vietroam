import type { Interactable } from '@/entities/interactable'
import type { Landmark } from '@/entities/landmark'
import { t } from '@/shared/i18n'
import { MOUTHS } from './cave'
import { BOARD_SPOTS, ROOSTERS, VILLAGE } from './layout'
import { PEAK } from './terrain'

const here = { destinationId: 'ha-long', provinceId: 'quang-ninh' }, [MX, MY, MZ] = MOUTHS[0].at, [RX, , RZ] = ROOSTERS

// Texts say only what the sources agree on. Where they differ, the text says so.
export const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'vinh-ha-long', name: t('Vịnh Hạ Long'),
    description: t('Vịnh rộng 1.553 km² với 1.969 hòn đảo, phần lớn là núi đá vôi. UNESCO ghi vào danh sách Di sản Thiên nhiên Thế giới năm 1994 vì vẻ đẹp, rồi năm 2000 ghi thêm lần nữa vì giá trị địa chất.'),
    sources: ['https://special.nhandan.vn/ve-dep-ngoai-hang-cua-Vinh-Ha-Long/index.html', 'https://special.nhandan.vn/nhung-ky-quan-tren-vinh-ha-long/index.html'],
    figure: { kind: 'count', shape: 'islet', count: 20, caption: t('1.969 hòn đảo. Mỗi hòn vẽ ở đây là khoảng một trăm.') }, years: { from: 1994, label: t('Di sản thế giới từ năm 1994') },
    view: { from: [PEAK.x, PEAK.y + 9, PEAK.z - 8], look: [10, 12, -260] },
    bounds: { center: [0, 26, -300], size: [420, 60, 160] },
  },
  {
    ...here, id: 'dao-ti-top', name: t('Đảo Ti Tốp'),
    description: t('Hòn đảo mang tên phi hành gia Liên Xô Gherman Titov. Ông tới đây cùng Chủ tịch Hồ Chí Minh ngày 22/1/1962, và Bác lấy tên ông đặt cho đảo. Bãi cát dưới chân đảo cong như vầng trăng khuyết. Đường lên đỉnh chừng 400 bậc đá, mỗi sách ghi một khác.'),
    sources: ['https://halongbay.com.vn/en/places/3-dao-titop', 'https://en.wikipedia.org/wiki/Ti_T%E1%BB%91p_Island', 'https://www.vietnamtourism.com/vi/dao-ti-top-leo-len-diem-ngam-canh-vinh-ha-long-va-bai-bien'],
    years: { from: 1962, label: t('Mang tên Ti Tốp từ năm 1962') },
    view: { from: [-22, 34, -46], look: [4, 14, 60] },
    bounds: { center: [0, 26, 76], size: [120, 52, 100] },
  },
  {
    ...here, id: 'hang-sung-sot', name: t('Hang Sửng Sốt'),
    description: t('Hang lớn trên đảo Bồ Hòn, cách bến Bãi Cháy khoảng 14 km đường thủy. Khách đi qua ba ngăn, ngăn sau rộng hơn ngăn trước. Nhiều nơi kể người Pháp vào đây năm 1901 và gọi là “Grotte des Surprises”, hang của những bất ngờ.'),
    sources: ['https://plo.vn/can-canh-hang-dong-lam-du-khach-sung-sot-khi-den-ha-long-post535346.html', 'https://showcaves.com/english/vn/showcaves/SungSot.html', 'https://vietnamnews.vn/life-style/1109326/explore-the-cave-of-surprise.html'],
    figure: { kind: 'count', shape: 'chamber', count: 3, caption: t('Ba ngăn hang, càng vào càng rộng') }, years: { from: 1901, label: t('Tương truyền được biết tới từ năm 1901') },
    view: { from: [MX + 16, MY + 5, MZ + 30], look: [MX - 6, MY + 5, MZ] },
    bounds: { center: [-200, 12, -170], size: [140, 16, 66] },
  },
  {
    ...here, id: 'lang-chai', name: t('Làng chài trên vịnh'),
    description: t('Nhiều đời ngư dân từng sống trọn đời trên những nhà bè giữa vịnh. Từ năm 2014 các gia đình chuyển lên bờ, về khu tái định cư ở Hà Phong. Khoảng 20 nhà bè được giữ lại để kể tiếp nếp sống ấy.'),
    sources: ['https://special.nhandan.vn/sinh-ke-ben-vung-vinh-ha-long/index.html', 'https://daidoanket.vn/lang-chai-cua-van-10072205.html', 'https://vietnamnews.vn/environment/1594959/quang-ninh-makes-effort-to-preserve-old-fishing-villages-in-ha-long-bay.html'],
    figure: { kind: 'count', shape: 'raft', count: 20, caption: t('Khoảng 20 nhà bè còn được giữ lại') }, years: { from: 2014, label: t('Lên bờ từ năm 2014') },
    view: { from: [VILLAGE.x - 26, 15, VILLAGE.z + 34], look: [VILLAGE.x + 12, 1, VILLAGE.z - 6] },
    bounds: { center: [VILLAGE.x + 12, 2.6, VILLAGE.z - 2], size: [66, 5.4, 50] },
  },
  {
    ...here, id: 'hon-trong-mai', name: t('Hòn Trống Mái'),
    description: t('Hai khối đá chụm đầu như đôi gà, còn gọi là Hòn Gà Chọi. Phần nhô khỏi mặt nước cao chừng 12 m, tùy lúc triều lên xuống. Hình đôi gà là biểu tượng của du lịch Hạ Long.'),
    sources: ['https://vinpearl.com/vi/hon-trong-mai-diem-nhan-cua-du-lich-vinh-ky-quan-ha-long', 'https://mia.vn/cam-nang-du-lich/hon-trong-mai-ha-long-13786', 'https://special.nhandan.vn/nhung-ky-quan-tren-vinh-ha-long/index.html'],
    figure: { kind: 'scale', shape: 'roosters', metres: 12, beside: 'person', square: 1, caption: t('Cao chừng 12 m, đặt cạnh một người') },
    view: { from: [RX + 4, 5, RZ + 34], look: [RX, 6, RZ] },
    bounds: { center: [RX, 6, RZ], size: [22, 12, 7] },
  },
]

/** The boards stand where layout.ts puts them. */
export const BOARDS: Interactable[] = Object.entries(BOARD_SPOTS).map(([landmarkId, { at }]) => ({ id: `board-${landmarkId}`, position: at, radius: 2.6, prompt: t('Đọc bảng giới thiệu'), action: { type: 'read', landmarkId } }))
