# VietRoam: Dấu Chân Việt

<img src="src/shared/ui/logo.svg" alt="Logo VietRoam: Dấu Chân Việt" width="420" />

Game khám phá Việt Nam 3D, chơi ngay trên trình duyệt, không cần tải về. Người chơi đi theo cuốn sổ tay của ông nội, chụp lại các góc ảnh ông từng phác thảo và biến nét chì thành tranh màu nước.

**Trạng thái:** chơi được tại [vietroam.vercel.app](https://vietroam.vercel.app). Đã có đủ mười bốn điểm đến: Nha Trang, Hạ Long, Tràng An, Hà Nội, Mã Pí Lèng, Sa Pa, Huế, Đà Nẵng, Hội An, Buôn Ma Thuột, Đà Lạt, TP.HCM, Cái Răng và Phú Quốc. Mở đầu bằng đoạn phim ngắn: An dọn gác, tìm thấy cuốn sổ của ông nội, rồi máy quay bay dọc bờ biển Nha Trang. Chơi được trọn câu chuyện đầu tiên: gặp bác Tư, đi cáp treo ra đảo, tô màu ba bức tranh đúng giờ ông từng vẽ, ăn thử món địa phương và nhận con dấu Nha Trang. Từ bản đồ đi được sang Hạ Long: theo thuyền buồm của chú Hải đi quanh vịnh, leo đỉnh Ti Tốp, qua ba ngăn hang Sửng Sốt, ăn chả mực ở làng chài nổi. Tiến trình và ảnh lưu ngay trong trình duyệt. Có tiếng Việt và tiếng Anh, chỉnh được âm lượng, đồ họa, cỡ chữ và phím. Bố cục có bản cho điện thoại nhưng chưa thử trên máy thật.

**Công nghệ:** TypeScript, Vite, React, Three.js (React Three Fiber), Rapier, Zustand, Tailwind CSS.

## Tài liệu

- [Kế hoạch triển khai](docs/PLAN.md): phạm vi, các mốc, tiêu chí nghiệm thu
- [Kiến trúc kỹ thuật](docs/ARCHITECTURE.md): cấu trúc code, các hệ thống cốt lõi, ngân sách hiệu năng
- [Bản kế hoạch gốc v2.0 (Unity)](docs/archive/master-plan-v2-unity.md): giữ để tham khảo thiết kế, phần kỹ thuật đã bị thay thế

## Chạy thử

Cần Node 22 trở lên và pnpm.

```bash
pnpm install
pnpm dev        # mở http://localhost:5173, thêm ?debug để xem FPS và đi nhanh tới các góc vẽ
```

Thử trên điện thoại cùng Wi-Fi: chạy `pnpm dev --host` rồi mở địa chỉ Network hiện ra.

Kiểm tra trước khi đẩy code:

```bash
pnpm lint && pnpm test && pnpm build && pnpm check:size
# chạy trên bản build, dùng Chrome cài trên máy; Firefox và WebKit chỉ chạy trong CI, khi bấm tay: Actions > CI > Run workflow, tick ô browsers (tốn nhiều phút của tài khoản)
pnpm test:e2e --project=desktop --project=mobile
```
