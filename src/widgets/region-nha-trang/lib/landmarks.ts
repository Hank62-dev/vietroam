import type { Interactable } from '@/entities/interactable'
import type { Landmark } from '@/entities/landmark'
import { t } from '@/shared/i18n'
import { JOURNAL_SPOT, LOTUS, WHEEL_AXLE } from './layout'
import { groundHeight, ISLAND, ISLAND_PLAZA, TEMPLE_HILL, TOWN } from './terrain'

const { x: DX, y: DY, z: DZ } = ISLAND_PLAZA
const here = { destinationId: 'nha-trang', provinceId: 'khanh-hoa' }

// The bounds follow the blocks in layout.ts. Texts say only what the sources agree on.
export const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'thap-tram-huong', name: t('Tháp Trầm Hương'),
    description: t('Ngọn tháp hình đóa sen bên quảng trường 2/4, sát bờ biển, hoạt động từ năm 2008. Tên tháp nhắc tới trầm hương của xứ Khánh Hòa.'),
    sources: ['https://tuoitre.vn/so-vhtt-khanh-hoa-phan-hoi-ve-viec-sua-thap-tram-huong-2022111011041482.htm', 'https://mia.vn/cam-nang-du-lich/thap-tram-huong-trai-tim-cua-vinh-bien-nha-trang-thay-ao-moi-12103'],
    figure: { kind: 'count', shape: 'petal', count: 6, caption: t('Tháp có 6 tầng') }, years: { from: 2008, label: t('Mở cửa năm 2008') },
    view: { from: [LOTUS[0] - 12, TOWN + 9, LOTUS[2] + 41], look: [LOTUS[0], TOWN + 10.5, LOTUS[2]] },
    bounds: { center: [LOTUS[0], TOWN + 12.6, LOTUS[2]], size: [11, 25, 11] },
  },
  {
    ...here, id: 'thap-ba', name: t('Tháp Bà Ponagar'),
    description: t('Cụm tháp gạch của người Chăm trên đồi Cù Lao, xây trong khoảng thế kỷ 8 đến thế kỷ 13. Nay còn bốn tòa tháp, tháp chính cao chừng 23 m. Đây là nơi thờ Nữ thần Ponagar, Mẹ Xứ sở của người Chăm; người Việt thờ bà là Thiên Y A Na Thánh Mẫu. Lễ hội Tháp Bà diễn ra vào tháng Ba âm lịch.'),
    sources: ['https://nhandan.vn/ocop/thap-ba-ponagar-di-san-ngan-nam-duoc-vinh-danh-di-tich-quoc-gia-dac-biet-post857184.html', 'https://baovanhoa.vn/dan-toc-ton-giao/diem-den-thu-hut-dong-dao-nguoi-dan-du-khach-128804.html'],
    figure: { kind: 'scale', shape: 'cham-tower', metres: 23, beside: 'person', square: 2, caption: t('Tháp chính cao chừng 23 m, đặt cạnh một người') }, years: { from: 700, to: 1300, label: t('Xây từ thế kỷ 8 đến thế kỷ 13') },
    view: { from: [-302, TOWN + TEMPLE_HILL.height + 6, 28], look: [TEMPLE_HILL.x, TOWN + TEMPLE_HILL.height + 8, TEMPLE_HILL.z] },
    bounds: { center: [TEMPLE_HILL.x, TOWN + TEMPLE_HILL.height + 11, TEMPLE_HILL.z + 3], size: [28, 23, 20] },
  },
  {
    ...here, id: 'cau-xom-bong', name: t('Cầu Xóm Bóng'),
    description: t('Cây cầu bắc qua sông Cái, ngay dưới chân Tháp Bà. Cầu mới đưa vào khai thác tháng 9 năm 2023, thay cho cây cầu cũ 15 nhịp.'),
    sources: ['https://baovanhoa.vn/doi-song/chinh-thuc-thong-xe-cau-xom-bong-moi-o-nha-trang-43826.html', 'https://baovanhoa.vn/di-san/xay-dung-moi-cau-xom-bong-khong-anh-huong-den-di-tich-quoc-gia-thap-ba-ponagar-28930.html'],
    figure: { kind: 'scale', shape: 'bridge', metres: 330, beside: 'cham-tower', square: 15, caption: t('Cầu mới dài 330 m, vẽ cạnh Tháp Bà') }, years: { from: 2023, label: t('Thông xe năm 2023') },
    view: { from: [-158, TOWN + 9, 8], look: [-208, TOWN + 1, 44] },
    bounds: { center: [-210, TOWN + 0.2, 43], size: [82, 2.4, 20] },
  },
  {
    ...here, id: 'cap-treo', name: t('Cáp treo Hòn Tre'),
    description: t('Tuyến cáp treo đi trên mặt biển, nối Nha Trang với đảo Hòn Tre.'),
    sources: ['https://en.wikipedia.org/wiki/Vinpearl_Cable_Car'],
    figure: { kind: 'scale', shape: 'pylon', metres: 115, beside: 'cham-tower', square: 10, caption: t('Trụ cao nhất 115 m, vẽ cạnh Tháp Bà. Cả tuyến dài 3.320 m.') },
    view: { from: [262, TOWN + 16, 50], look: [226, TOWN + 24, -70] },
    bounds: { center: [230, TOWN + 6.5, 72], size: [32, 13, 20] },
  },
  {
    ...here, id: 'hon-tre', name: t('Đảo Hòn Tre'),
    description: t('Hòn đảo lớn nhất vịnh Nha Trang, chỗ cao nhất khoảng 460 m so với mặt biển. Có người kể tên đảo đến từ những rừng tre mọc trên sườn đồi.'),
    sources: ['https://mia.vn/cam-nang-du-lich/review-hon-tre-nha-trang-20039', 'https://vtcnews.vn/kinh-nghiem-du-lich-hon-tre-nha-trang-ar845261.html'],
    figure: { kind: 'scale', shape: 'island', metres: 460, beside: 'cham-tower', square: 50, caption: t('Đỉnh đảo cao khoảng 460 m. Chấm nhỏ bên cạnh là Tháp Bà.') },
    view: { from: [60, 62, -640], look: [ISLAND.x - 20, 42, ISLAND.z] },
    bounds: { center: [ISLAND.x, 50, ISLAND.z], size: [480, 110, 240] },
  },
  {
    ...here, id: 'vong-quay', name: t('Vòng quay Hòn Tre'),
    description: t('Vòng quay khổng lồ trên đảo Hòn Tre. Từ khoang cao nhất nhìn được cả vịnh.'),
    sources: [],
    bounds: { center: WHEEL_AXLE, size: [74, 76, 8] },
  },
  {
    ...here, id: 'vien-hai-duong-hoc', name: t('Viện Hải dương học'),
    description: t('Viện nghiên cứu biển ở Cầu Đá, có từ đầu những năm 1920. Bảo tàng của viện lưu giữ hơn 22 nghìn mẫu sinh vật biển.'),
    sources: ['https://tuoitre.vn/vien-hai-duong-hoc-la-bao-tang-lich-su-chu-quyen-bien-dao-can-bao-ve-va-bao-toan-20260424200216974.htm', 'https://daidoanket.vn/vao-bao-tang-sinh-vat-bien-10063599.html', 'https://mia.vn/cam-nang-du-lich/vien-hai-duong-hoc-nha-trang-noi-bao-ton-mau-vat-cua-hon-5000-loai-sinh-vat-bien-570'],
    figure: { kind: 'count', shape: 'jar', count: 22, caption: t('Hơn 22 nghìn mẫu vật. Mỗi lọ là một nghìn.') }, years: { from: 1922, label: t('Có từ năm 1922') },
    view: { from: [366, TOWN + 4, 42], look: [390, TOWN + 4, 76] },
    bounds: { center: [390, TOWN + 4.8, 78], size: [45, 9.6, 27] },
  },
  {
    ...here, id: 'xuong-ca-voi', name: t('Bộ xương cá voi lưng gù'),
    description: t('Bộ xương dài 18 m, nặng khoảng 10 tấn, được người dân tìm thấy năm 1994.'),
    sources: ['https://mia.vn/cam-nang-du-lich/vien-hai-duong-hoc-nha-trang-noi-bao-ton-mau-vat-cua-hon-5000-loai-sinh-vat-bien-570'],
    figure: { kind: 'scale', shape: 'whale', metres: 18, beside: 'person', square: 1, caption: t('Dài 18 m, đặt cạnh một người') }, years: { from: 1994, label: t('Tìm thấy năm 1994') },
    view: { from: [377.6, TOWN + 3.7, 70], look: [390.5, TOWN + 2.6, 79.6] },
    bounds: { center: [390, TOWN + 3.6, 79.4], size: [18, 3.2, 3.4] },
  },
]

const read = (landmarkId: string, x: number, y: number, z: number): Interactable => ({ id: `board-${landmarkId}`, position: [x, y, z], radius: 2.6, prompt: t('Đọc bảng giới thiệu'), action: { type: 'read', landmarkId } })

/** The boards stand where layout.ts puts them. */
export const BOARDS: Interactable[] = [
  read('thap-tram-huong', LOTUS[0] + 5.2, TOWN, LOTUS[2] + 10.6),
  read('thap-ba', -324, groundHeight(-324, 20), 20),
  read('cau-xom-bong', -166, TOWN, 36),
  read('cap-treo', 222, TOWN, 57.5),
  read('hon-tre', DX + 12, DY, DZ + 1.6),
  read('vien-hai-duong-hoc', 384, TOWN, 61.5),
  read('xuong-ca-voi', 395.4, TOWN + 0.2, 75),
]

export const JOURNAL: Interactable = { id: 'journal', position: JOURNAL_SPOT, radius: 2.8, prompt: t('Mở cuốn sổ cũ'), action: { type: 'take-journal' } }
