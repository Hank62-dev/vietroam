# VietRoam: Dấu Chân Việt

<img src="src/shared/ui/logo.svg" alt="Logo VietRoam: Dấu Chân Việt" width="420" />

Game khám phá Việt Nam 3D, chơi ngay trên trình duyệt, không cần tải về. Người chơi đi theo cuốn sổ tay của ông nội, chụp lại các góc ảnh ông từng phác thảo và biến nét chì thành tranh màu nước.

**[Chơi ngay tại vietroam.vercel.app](https://vietroam.vercel.app)**

## Trong game có gì

- **Mười tám điểm đến:** Nha Trang, Hạ Long, Tràng An, Hà Nội, Mã Pí Lèng, Bản Giốc, Sa Pa, Huế, Đà Nẵng, Hội An, Pleiku, Buôn Ma Thuột, Đà Lạt, Mũi Né, TP.HCM, Trà Sư, Cái Răng và Phú Quốc.
- **Một câu chuyện:** An dọn gác, tìm thấy cuốn sổ của ông nội, rồi đi tìm từng góc ông từng ngồi vẽ. Đứng đúng chỗ, chụp đúng góc và đúng giờ thì nét chì lên màu.
- **Việc để làm:** câu cá, cấy lúa, hái cà phê, treo đèn lồng, chèo thúng, đi xe máy, bay dù lượn từ miệng núi lửa xuống hồ, ngồi ăn, nằm võng, hỏi chuyện người địa phương.
- **Bản đồ từng nơi và chỉ đường** tới chỗ cần đến.
- Tiếng Việt và tiếng Anh, chỉnh được âm lượng, đồ họa, cỡ chữ và phím. Bố cục có bản cho điện thoại nhưng chưa thử trên máy thật.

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

## Bản quyền

© 2026 [Hank62-dev](https://github.com/Hank62-dev). **Bảo lưu mọi quyền.** Kho này mở để mọi người xem và học hỏi, không phải phần mềm nguồn mở.

| Được | Cần hỏi trước |
|---|---|
| Xem code, fork trên GitHub, chạy trên máy mình để học | Đăng lại, phát hành hoặc bán game hay bản sửa đổi |
| Chụp ảnh, quay phim, stream, viết bài về game, kể cả trên kênh có kiếm tiền, miễn là ghi tên game | Đưa code, cốt truyện, nhân vật, hình ảnh, âm thanh vào sản phẩm khác |
| Trích vài đoạn code ngắn để trao đổi, có dẫn nguồn | Dùng tên hoặc logo như thể là bản chính thức |

Điều khoản đầy đủ nằm trong [LICENSE](LICENSE). Mô hình người và chuyển động của Microsoft Rocketbox (MIT), bề mặt và đồ vật của Poly Haven (CC0), phông chữ và thư viện giữ giấy phép gốc: xem [lời ghi công](public/licenses.txt) và [bảng nguồn](assets-src/README.md).

## Quyền riêng tư

- Không cần tài khoản, không quảng cáo.
- Trang dùng Cloudflare Web Analytics để đếm lượt ghé: trang giới thiệu, quốc gia, loại trình duyệt, thiết bị và tốc độ tải. Công cụ này không dùng cookie. Tiến trình chơi không được gửi đi: xem [chính sách của Cloudflare](https://www.cloudflare.com/privacypolicy/).
- Tiến trình, ảnh chụp trong game và cài đặt chỉ nằm trong trình duyệt của người chơi (IndexedDB và localStorage), không gửi về máy chủ. Xóa dữ liệu trang web là xóa hết, và không khôi phục được.
- Trang chạy trên Vercel. Như mọi máy chủ web, Vercel nhận các thông tin kỹ thuật của lượt truy cập như địa chỉ IP: xem [chính sách của Vercel](https://vercel.com/legal/privacy-policy).
- Các liên kết "Nguồn" trong game dẫn sang trang khác, có chính sách riêng.

## Nội dung và văn hóa

- Nhân vật và lời thoại là hư cấu. Cảnh vật được dựng lại theo cách nhìn của game, có rút gọn, không dùng để đi đường ngoài đời.
- Thông tin về địa danh, món ăn đều kèm nguồn ngay trong game. Thấy sai, xin [báo giúp](https://github.com/Hank62-dev/vietroam/issues) kèm nguồn đáng tin.
- Trang phục, nơi thờ tự và phong tục được dựng với sự tôn trọng. Góp ý từ người trong cộng đồng được ưu tiên sửa trước.
- Bản đồ Việt Nam trong game có Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa).
- Game không liên kết với doanh nghiệp hay khu du lịch nào.

## Góp ý và báo lỗi

Mở [Issue](https://github.com/Hank62-dev/vietroam/issues) và ghi: địa danh, đang làm gì, trình duyệt, kèm ảnh nếu có. Muốn gửi code thì mở Issue trao đổi trước; khi gửi Pull Request, bạn xác nhận phần đó do mình làm và cho phép dự án dùng nó trong game.

Phát hiện lỗ hổng bảo mật thì đừng ghi chi tiết ở Issue công khai, chỉ cần báo là có để được hẹn kênh riêng.
