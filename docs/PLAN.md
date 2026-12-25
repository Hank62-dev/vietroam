# Kế hoạch triển khai: Dấu Chân Chữ S

> v3.0, 25/12/2026. Thay thế phần kỹ thuật và lộ trình của [bản v2.0](archive/master-plan-v2-unity.md). Cốt truyện và ý tưởng gameplay ở mục 2–4 của bản cũ vẫn dùng, trừ những điểm được sửa bên dưới.

## 1. Quyết định công nghệ

**Chọn: TypeScript + Vite + React + Three.js (React Three Fiber).** Yêu cầu quyết định là mở link là chơi được.

| Phương án | Hợp với dự án này không | Kết luận |
| :-- | :-- | :-- |
| **Vite + R3F** | Web là nền tảng gốc. Sổ tay, bản đồ, hội thoại, album làm bằng React. Test và deploy như web app thường. Phải tự ráp nhân vật, hoạt ảnh, công cụ dựng map. | **Chọn** |
| Next.js + R3F | Phần 3D vẫn giống hệt. Game chạy hoàn toàn ở client nên SSR và server component gần như không giúp gì, lại thêm ranh giới server/client phải xử lý. | Không. Nếu sau này cần trang giới thiệu hoặc SEO thì làm trang tĩnh riêng |
| Godot 4 | Có editor và hệ thống scene tốt. Bản web chỉ dùng được renderer Compatibility (WebGL 2), phải tải cả engine WASM. Theo tài liệu Godot 4.4, dự án C# chưa export được ra web, tức là phải viết GDScript. | Không. Chỉ xét lại nếu đổi mục tiêu sang bản cài đặt |
| Unity WebGL | Bản build nặng và chờ lâu so với mục tiêu mở link là chơi. | Bỏ |

**Cái giá phải chấp nhận:** đồ họa đi theo hướng stylized, low-poly có ánh sáng đẹp, không đạt mức Genshin. Không có editor kéo thả sẵn, nên map được dựng trong Blender rồi xuất `.glb`.

## 2. Những điểm đã sửa so với bản gốc

| Bản gốc | Vấn đề | Sửa thành |
| :-- | :-- | :-- |
| 63 tỉnh thành | Từ 01/07/2025 Việt Nam còn 34 đơn vị cấp tỉnh | Nội dung chia theo **điểm đến**; tỉnh chỉ là nhãn dữ liệu (mục 6) |
| Phân khu D gồm cả Hòn Tre và Tháp Bà | Một nơi là đảo, một nơi ở đất liền phía bắc, không thể là một khu | Tách thành 5 khu A–E |
| Bake lightmap (tuần 11) và chu kỳ ngày đêm (tuần 9) | Lightmap cố định hướng nắng, xung đột với mặt trời di chuyển | Không bake nắng. Một đèn mặt trời realtime, AO bake vào model |
| 4 khung giờ có khoảng trống (07:00–11:00, 14:00–17:00...) | Không biết hiển thị gì ở giữa | Mốc ánh sáng nội suy liên tục trong 24 giờ |
| 1 ngày = 24 phút | Hoàng hôn chỉ còn 1,5 phút thật, dễ lỡ góc chụp | Giữ nhịp này, nhưng ghế đá tua thẳng tới khung giờ, và đồng hồ dừng trong Photo Mode |
| Cáp treo dừng đón khách nhưng 8 cabin chạy đều | Cabin sau sẽ đâm cabin đang dừng | Tất cả cabin dùng chung một hàm thời gian (xem ARCHITECTURE) |
| `isDiscovered` nằm trong dữ liệu địa danh | Trộn nội dung tĩnh với tiến trình người chơi | Nội dung bất biến; tiến trình nằm trong save |
| Photo Mode mở bằng `P` / `Tab` | `Tab` là phím chuyển focus của trình duyệt | Chỉ dùng `P`, có nút trên màn hình |
| Stamina "tốn nhẹ hoặc không giới hạn" | Chưa chốt | Bỏ stamina, đúng tinh thần cozy |
| Đờn ca tài tử là ví dụ tương tác chung | Đây là nghệ thuật Nam Bộ | Để dành cho Pack miền Nam |
| Mốc 12 tuần gồm toàn bộ nội dung | Mọi thứ đều bắt buộc, trễ một khâu là trễ hết | Các mốc có cổng nghiệm thu và mức ưu tiên |

## 3. Phạm vi map Nha Trang

| Khu | Nội dung | Ưu tiên |
| :-- | :-- | :-- |
| A. Biển Trần Phú | Spawn, bờ biển, dừa, ghế đá, quầy bún chả cá và nem nướng, bác ngư dân | Bắt buộc |
| B. Tháp Bà Ponagar | Đồi, 4 tháp còn lại (tháp chính cao khoảng 23 m), cây sứ, khói hương | Bắt buộc |
| C. Cáp treo | 2 nhà ga, 8 cabin, khoảng 900 m, đi 60–75 giây | Bắt buộc |
| D. Đảo Hòn Tre | Ga đến và điểm ngắm vịnh (bắt buộc), vòng quay (nên có), lâu đài (nếu còn sức) | Hỗn hợp |
| E. Hải dương học | Sảnh xương cá voi 18 m, bể cá, 5 thẻ sinh vật | Nên có |
| Chợ đêm | Đèn lồng, quầy hàng buổi tối ở khu A | Nên có |
| Đường hầm thủy cung | Chưa có nguồn xác nhận Viện Hải dương học có hạng mục này. Nếu làm thì là chi tiết hư cấu | Nếu còn sức |

**Quest chính của vertical slice:** nhận sổ tay → nói chuyện với bác ngư dân → chụp 3 góc phác thảo (bình minh ở biển, Tháp Bà, vịnh nhìn từ Hòn Tre) → 3 tranh lên màu → nhận Golden Stamp Nha Trang. Chơi hết khoảng 20–30 phút.

**Chưa làm trong slice này:** tài khoản, multiplayer, đồng bộ đám mây, tỉnh khác, lồng tiếng đầy đủ.

## 4. Các mốc

Làm lần lượt, đạt nghiệm thu mới sang mốc sau. Mỗi mốc kết thúc bằng một link chơi được. Tôi không gán số tuần vì chưa biết bạn dành bao nhiêu giờ mỗi tuần và ai làm model 3D, khâu tốn công nhất.

### M0. Nền móng
- [ ] Scaffold Vite + React + TypeScript strict, Tailwind, ESLint, Vitest, Playwright (pnpm)
- [ ] Cấu trúc thư mục theo ARCHITECTURE; CI chạy lint, typecheck, test, build
- [ ] Canvas có vòng lặp game, bảng debug FPS / draw call / triangle
- [ ] Deploy preview

**Nghiệm thu:** mở link preview thấy một cảnh 3D; CI xanh.

### M1. Đi lại trong greybox
- [ ] Nhân vật tạm (capsule), camera góc nhìn thứ ba không xuyên tường
- [ ] Đi 2,2 m/s, chạy 5,5 m/s, nhảy 1,1 m, tự bước qua bậc 0,35 m
- [ ] Bàn phím + chuột, và joystick cảm ứng
- [ ] Greybox cả 5 khu, đúng tỷ lệ, khoảng cách 150–400 m
- [ ] Rơi xuống biển thì mờ màn hình và quay về chỗ an toàn gần nhất

**Nghiệm thu:** đi bộ hết map không kẹt, không rơi vô tận; đo hiệu năng trên laptop Iris Xe và một điện thoại để chốt lại ngân sách. Nếu đi bộ thấy chán thì sửa bố cục ngay ở đây, trước khi làm model.

### M2. Vòng lặp chính (cổng quyết định)
- [ ] Hệ thống tương tác `E` và nút chạm
- [ ] Photo Mode: xoay, nghiêng, FOV 20–90°, xóa phông, bộ lọc
- [ ] Nhận diện địa danh và so khớp góc phác thảo
- [ ] Sổ tay: tranh chì chuyển màu nước, album, tải ảnh PNG
- [ ] Lưu và tiếp tục (IndexedDB)

**Nghiệm thu:** 5 người chơi thử greybox hoàn thành một góc chụp mà không cần chỉ dẫn. Nếu khoảnh khắc tranh lên màu không gây thích thú thì chỉnh lại trước khi đầu tư đồ họa.

### M3. Nội dung và phương tiện
- [ ] Cáp treo: lên, ngắm 360°, xuống; chụp ảnh được khi đang đi
- [ ] Hội thoại, quest, quầy ẩm thực, ghế đá tua giờ
- [ ] Chu kỳ ngày đêm liên tục
- [ ] Menu và bản đồ Việt Nam (chỉ Nha Trang mở)

**Nghiệm thu:** chơi hết quest chính từ đầu tới Golden Stamp bằng greybox; test e2e chạy được luồng này.

### M4. Đồ họa và âm thanh
- [ ] Chốt phong cách trên **một** góc hoàn chỉnh ở khu A trước khi nhân rộng
- [ ] Model khu A, B, C, ga Hòn Tre; nhân vật và hoạt ảnh
- [ ] Shader nước, gió, trời; hậu kỳ nhẹ
- [ ] Sóng biển, nhạc nền, bước chân, tiếng máy ảnh
- [ ] Khu E, chợ đêm, vòng quay (mức "nên có")

**Nghiệm thu:** không còn greybox ở phần bắt buộc, vẫn trong ngân sách hiệu năng.

### M5. Phát hành demo
- [ ] LOD, nén asset, tải theo khu, mức đồ họa tự động
- [ ] Kiểm tra Chrome, Edge, Firefox, Safari, iOS, Android
- [ ] Kiểm chứng nội dung lịch sử, soát chính tả; tiếng Việt và tiếng Anh
- [ ] Trợ năng: phụ đề, cỡ chữ, giảm chuyển động, đổi phím
- [ ] Playtest, sửa lỗi, mở công khai

**Nghiệm thu:** người lạ mở link, chơi hết slice, không gặp lỗi chặn.

## 5. Rủi ro chính

| Rủi ro | Cách xử lý |
| :-- | :-- |
| Model 3D quá nhiều cho một người | Greybox tới hết M3; bộ kit dùng lại; model có giấy phép cho đồ vật phụ, chỉ tự làm công trình biểu tượng |
| Tải lâu | Vào chơi khi khu A xong, các khu khác tải ngầm; kiểm tra dung lượng trong CI |
| iPhone hết bộ nhớ | Mức đồ họa thấp mặc định trên di động, giải phóng khu ở xa, thử máy thật từ M1 |
| Trình duyệt xóa save | Xin `navigator.storage.persist()`, cho xuất và nhập file save |
| Giấy phép asset | Ghi nguồn và giấy phép mỗi asset. File Mixamo thô không được phát tán, nên không commit |
| Nhãn hiệu | Không dùng tên, logo Vinpearl hay VinWonders; gọi là "Cáp treo Hòn Tre" |

## 6. Dữ liệu và nội dung cần cẩn trọng

- **Bản đồ Việt Nam phải có Hoàng Sa và Trường Sa.**
- Tháp Bà là nơi thờ tự đang hoạt động: không có tương tác đùa cợt với tượng, bàn thờ.
- Mỗi thông tin lịch sử cần nguồn. Đang mâu thuẫn: năm lập Viện Hải dương học (1922 hoặc 1923); chiều dài cáp treo hiện nay (3.320 m ban đầu, một nguồn ghi còn 2.642,8 m sau khi dời ga). Chưa kiểm chứng xong thì không đưa vào game.

Lộ trình sau Nha Trang, theo đơn vị hành chính hiện nay:

| Pack | Điểm đến (tỉnh/thành hiện nay) |
| :-- | :-- |
| 1. Miền Bắc | Hà Nội; Hạ Long (Quảng Ninh); Tràng An (Ninh Bình) |
| 2. Vùng cao | Sa Pa (Lào Cai); Mã Pí Lèng (Tuyên Quang, trước là Hà Giang) |
| 3. Miền Trung | Huế; Đà Nẵng; Hội An (Đà Nẵng, trước là Quảng Nam) |
| 4. Tây Nguyên | Đà Lạt (Lâm Đồng); Buôn Ma Thuột (Đắk Lắk) |
| 5. Miền Nam | TP. Hồ Chí Minh; Cái Răng (Cần Thơ); Phú Quốc (An Giang, trước là Kiên Giang) |

Chỉ lên kế hoạch chi tiết cho Pack 1 sau khi có kết quả playtest M5.

## 7. Nguồn đã dùng

- 34 tỉnh thành: [Báo Lâm Đồng](https://baolamdong.vn/danh-sach-34-tinh-thanh-cua-viet-nam-theo-vung-mien-394955.html)
- Export web của Godot: [Godot 4.4 docs](https://docs.godotengine.org/en/4.4/tutorials/export/exporting_for_web.html)
- Tháp Bà: [Nhân Dân](https://nhandan.vn/ocop/thap-ba-ponagar-di-san-ngan-nam-duoc-vinh-danh-di-tich-quoc-gia-dac-biet-post857184.html)
- Xương cá voi: [VinWonders](https://vinwonders.com/vi/wonderpedia/news/vien-hai-duong-hoc-nha-trang/)
- Cáp treo: [Wikipedia](https://en.wikipedia.org/wiki/Vinpearl_Cable_Car)
- Mixamo: [Adobe Community FAQ](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400)

Các số liệu địa danh lấy từ kết quả tìm kiếm, cần đọc lại nguồn gốc khi viết nội dung chính thức.
