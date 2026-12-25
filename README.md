# VietRoam: Sổ Tay Di Sản

Game khám phá Việt Nam 3D, chơi ngay trên trình duyệt, không cần tải về. Người chơi đi theo cuốn sổ tay của ông nội, chụp lại các góc ảnh ông từng phác thảo và biến nét chì thành tranh màu nước.

**Trạng thái:** đang làm. Đi lại được trong map Nha Trang dựng bằng khối tạm (greybox), trên máy tính và điện thoại. Chưa có nhiệm vụ, chụp ảnh hay model thật.

**Công nghệ:** TypeScript, Vite, React, Three.js (React Three Fiber), Rapier, Zustand, Tailwind CSS.

## Tài liệu

- [Kế hoạch triển khai](docs/PLAN.md): phạm vi, các mốc, tiêu chí nghiệm thu
- [Kiến trúc kỹ thuật](docs/ARCHITECTURE.md): cấu trúc code, các hệ thống cốt lõi, ngân sách hiệu năng
- [Bản kế hoạch gốc v2.0 (Unity)](docs/archive/master-plan-v2-unity.md): giữ để tham khảo thiết kế, phần kỹ thuật đã bị thay thế

## Chạy thử

Cần Node 22 trở lên và pnpm.

```bash
pnpm install
pnpm dev        # mở http://localhost:5173, thêm ?debug để xem FPS và draw call
```

Thử trên điện thoại cùng Wi-Fi: chạy `pnpm dev --host` rồi mở địa chỉ Network hiện ra.

Kiểm tra trước khi đẩy code:

```bash
pnpm lint && pnpm test && pnpm build && pnpm check:size
pnpm test:e2e   # chạy trên bản build, dùng Chrome cài trên máy
```
