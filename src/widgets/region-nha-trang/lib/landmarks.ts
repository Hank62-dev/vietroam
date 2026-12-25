import type { Interactable } from '@/entities/interactable'
import type { Landmark } from '@/entities/landmark'
import { t } from '@/shared/i18n'
import { JOURNAL_SPOT } from './layout'
import { groundHeight, ISLAND, ISLAND_PLAZA, TEMPLE_HILL, TOWN } from './terrain'

const { x: DX, y: DY, z: DZ } = ISLAND_PLAZA
const here = { destinationId: 'nha-trang', provinceId: 'khanh-hoa' }

// The bounds follow the blocks in layout.ts. Texts say only what the sources agree on.
export const LANDMARKS: Landmark[] = [
  {
    ...here, id: 'thap-tram-huong', name: t('Tháp Trầm Hương'),
    description: t('Ngọn tháp hình đóa sen bên quảng trường 2/4, sát bờ biển, hoạt động từ năm 2008. Tên tháp nhắc tới trầm hương của xứ Khánh Hòa.'),
    sources: ['https://tuoitre.vn/so-vhtt-khanh-hoa-phan-hoi-ve-viec-sua-thap-tram-huong-2022111011041482.htm', 'https://vinwonders.com/vi/wonderpedia/news/thap-tram-huong-nha-trang/'],
    bounds: { center: [-60, TOWN + 8.6, 34], size: [6, 17.2, 6] },
  },
  {
    ...here, id: 'thap-ba', name: t('Tháp Bà Ponagar'),
    description: t('Cụm tháp gạch của người Chăm trên đồi Cù Lao, xây trong khoảng thế kỷ 8 đến thế kỷ 13. Nay còn bốn tòa tháp, tháp chính cao chừng 23 m. Đây là nơi thờ Nữ thần Ponagar, Mẹ Xứ sở của người Chăm; người Việt thờ bà là Thiên Y A Na Thánh Mẫu. Lễ hội Tháp Bà diễn ra vào tháng Ba âm lịch.'),
    sources: ['https://nhandan.vn/ocop/thap-ba-ponagar-di-san-ngan-nam-duoc-vinh-danh-di-tich-quoc-gia-dac-biet-post857184.html', 'https://baovanhoa.vn/dan-toc-ton-giao/diem-den-thu-hut-dong-dao-nguoi-dan-du-khach-128804.html'],
    bounds: { center: [TEMPLE_HILL.x, TOWN + TEMPLE_HILL.height + 11, TEMPLE_HILL.z + 3], size: [28, 23, 20] },
  },
  {
    ...here, id: 'cau-xom-bong', name: t('Cầu Xóm Bóng'),
    description: t('Cây cầu bắc qua sông Cái, ngay dưới chân Tháp Bà. Cầu mới đưa vào khai thác tháng 9 năm 2023, thay cho cây cầu cũ 15 nhịp.'),
    sources: ['https://baodautu.vn/cau-xom-bong-bac-qua-song-cai-nha-trang-se-di-vao-khai-thac-tu-ngay-209-d197844.html', 'https://baovanhoa.vn/di-san/xay-dung-moi-cau-xom-bong-khong-anh-huong-den-di-tich-quoc-gia-thap-ba-ponagar-28930.html'],
    bounds: { center: [-210, TOWN + 0.2, 43], size: [82, 2.4, 20] },
  },
  {
    ...here, id: 'cap-treo', name: t('Cáp treo Hòn Tre'),
    description: t('Tuyến cáp treo đi trên mặt biển, nối Nha Trang với đảo Hòn Tre.'),
    sources: ['https://en.wikipedia.org/wiki/Vinpearl_Cable_Car'],
    bounds: { center: [230, TOWN + 6.5, 72], size: [32, 13, 20] },
  },
  {
    ...here, id: 'hon-tre', name: t('Đảo Hòn Tre'),
    description: t('Hòn đảo lớn nhất vịnh Nha Trang, chỗ cao nhất khoảng 460 m so với mặt biển. Có người kể tên đảo đến từ những rừng tre mọc trên sườn đồi.'),
    sources: ['https://mia.vn/cam-nang-du-lich/review-hon-tre-nha-trang-20039', 'https://vtcnews.vn/kinh-nghiem-du-lich-hon-tre-nha-trang-ar845261.html'],
    bounds: { center: [ISLAND.x, 50, ISLAND.z], size: [480, 110, 240] },
  },
  {
    ...here, id: 'vong-quay', name: t('Vòng quay Hòn Tre'),
    description: t('Vòng quay khổng lồ trên đảo Hòn Tre. Từ khoang cao nhất nhìn được cả vịnh.'),
    sources: [],
    bounds: { center: [DX - 38, DY + 43, DZ - 20], size: [74, 76, 8] },
  },
  {
    ...here, id: 'vien-hai-duong-hoc', name: t('Viện Hải dương học'),
    description: t('Viện nghiên cứu biển ở Cầu Đá, có từ đầu những năm 1920. Bảo tàng của viện lưu giữ hơn 22 nghìn mẫu sinh vật biển.'),
    sources: ['https://daidoanket.vn/vao-bao-tang-sinh-vat-bien-10063599.html', 'https://mia.vn/cam-nang-du-lich/vien-hai-duong-hoc-nha-trang-noi-bao-ton-mau-vat-cua-hon-5000-loai-sinh-vat-bien-570'],
    bounds: { center: [390, TOWN + 4.8, 78], size: [45, 9.6, 27] },
  },
  {
    ...here, id: 'xuong-ca-voi', name: t('Bộ xương cá voi lưng gù'),
    description: t('Bộ xương dài 18 m, nặng khoảng 10 tấn, được người dân tìm thấy năm 1994.'),
    sources: ['https://mia.vn/cam-nang-du-lich/vien-hai-duong-hoc-nha-trang-noi-bao-ton-mau-vat-cua-hon-5000-loai-sinh-vat-bien-570', 'https://vinwonders.com/vi/wonderpedia/news/vien-hai-duong-hoc-nha-trang/'],
    bounds: { center: [390, TOWN + 5, 78], size: [18, 2.4, 3.4] },
  },
]

const read = (landmarkId: string, x: number, y: number, z: number): Interactable => ({ id: `board-${landmarkId}`, position: [x, y, z], radius: 2.6, prompt: t('Đọc bảng giới thiệu'), action: { type: 'read', landmarkId } })

/** The boards stand where layout.ts puts them. */
export const BOARDS: Interactable[] = [
  read('thap-tram-huong', -60, TOWN, 27.6),
  read('thap-ba', -324, groundHeight(-324, 20), 20),
  read('cau-xom-bong', -166, TOWN, 36),
  read('cap-treo', 222, TOWN, 57.5),
  read('hon-tre', DX + 12, DY, DZ + 4),
  read('vien-hai-duong-hoc', 384, TOWN, 61.5),
  read('xuong-ca-voi', 395, TOWN + 0.2, 74.6),
]

export const JOURNAL: Interactable = { id: 'journal', position: JOURNAL_SPOT, radius: 2.8, prompt: t('Mở cuốn sổ cũ'), action: { type: 'take-journal' } }
