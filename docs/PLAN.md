# VietRoam: Dấu Chân Việt – Kế hoạch triển khai

> v3.0, 25/12/2026. Tên cũ: Dấu Chân Chữ S (bản v2.0), Sổ Tay Di Sản (tới M2). "Sổ Tay Di Sản" giờ là tên cuốn sổ của ông trong game. Thay thế phần kỹ thuật và lộ trình của [bản v2.0](archive/master-plan-v2-unity.md). Cốt truyện và ý tưởng gameplay ở mục 2–4 của bản cũ vẫn dùng, trừ những điểm được sửa bên dưới.

## 1. Quyết định công nghệ

**Chọn: TypeScript + Vite + React + Three.js (React Three Fiber).** Yêu cầu quyết định là mở link là chơi được.

| Phương án | Hợp với dự án này không | Kết luận |
| :-- | :-- | :-- |
| **Vite + R3F** | Web là nền tảng gốc. Sổ tay, bản đồ, hội thoại, album làm bằng React. Test và deploy như web app thường. Phải tự ráp nhân vật, hoạt ảnh, công cụ dựng map. | **Chọn** |
| Next.js + R3F | Phần 3D vẫn giống hệt. Game chạy hoàn toàn ở client nên SSR và server component gần như không giúp gì, lại thêm ranh giới server/client phải xử lý. | Không. Nếu sau này cần trang giới thiệu hoặc SEO thì làm trang tĩnh riêng |
| Godot 4 | Có editor và hệ thống scene tốt. Bản web chỉ dùng được renderer Compatibility (WebGL 2), phải tải cả engine WASM. Theo tài liệu Godot 4.4, dự án C# chưa export được ra web, tức là phải viết GDScript. | Không. Chỉ xét lại nếu đổi mục tiêu sang bản cài đặt |
| Unity WebGL | Bản build nặng và chờ lâu so với mục tiêu mở link là chơi. | Bỏ |

**Cái giá phải chấp nhận:** công trình và nhân vật đi theo hướng stylized, ít chi tiết; biển, trời và ánh sáng là phần được đầu tư để tạo ấn tượng (mục 1.1). Không có editor kéo thả sẵn, nên map được dựng trong Blender rồi xuất `.glb`.

### 1.1. Tham khảo hình ảnh: [Lướt Sóng](https://one61-surf.vercel.app/)

Đã mở và chạy thử ngày 25/12/2026. Chỉ tham khảo hướng làm, không chép code hay asset.

- **Rất nhẹ:** khoảng 174 KB cho 35 file, vì nước, trời, núi và nhân vật được dựng bằng code và shader (WebGL 2 thuần, không dùng Three.js).
- **Chạy được trên máy phát triển:** trình duyệt báo khoảng 56 khung/giây ở 1874×875 trên Iris Xe. Game tự hạ độ phân giải khi máy đuối, nên số này không có nghĩa là luôn render đủ nét.

| Học theo | Áp dụng |
| :-- | :-- |
| Nước xanh ngọc, thấy đáy, bọt trắng, nắng lấp lánh | Chuẩn hình ảnh cho vịnh Nha Trang, nhất là khi ngồi cáp treo |
| Dựng bằng shader thay vì tải model | Nước, trời, mây, cát, đồi xa và rừng dừa dùng code; model chỉ dành cho công trình và nhân vật |
| Màn mở đầu là cảnh game đang chạy | Menu là vịnh Nha Trang sống động, bấm một nút là vào chơi |
| HUD rất ít, chỉ dẫn hiện đúng lúc | Không khung viền, không minimap; gợi ý phím hiện một lần rồi ẩn |
| Chữ và nút có cá tính, tiếng Việt đủ dấu | Bộ chữ và nút mang chất sổ tay ký họa, con dấu mộc |
| Tự điều chỉnh độ phân giải | Có từ M1, không để tới cuối |

**Khác biệt cần nhớ:** đó là game một cảnh, máy quay bám theo người lướt. Game này đi bộ tự do, nhìn gần công trình nên vẫn cần model và tải nhiều hơn.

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
| Photo Mode mở bằng `P` / `Tab` | `Tab` là phím chuyển focus của trình duyệt | Chụp ảnh ở `C`, bản đồ ở `M`, có nút trên màn hình. `Tab` chỉ mở sổ khi không có nút nào đang được chọn, nên vẫn chuyển focus được trong bảng |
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
- [x] Scaffold Vite + React + TypeScript strict, Tailwind, ESLint, Vitest, Playwright (pnpm)
- [x] Cấu trúc thư mục theo ARCHITECTURE; CI chạy lint, typecheck, test, build
- [x] Canvas có vòng lặp game, bảng debug FPS / draw call / triangle
- [ ] Deploy preview

**Nghiệm thu:** mở link preview thấy một cảnh 3D; CI xanh.

### M1. Đi lại trong greybox
- [x] Nhân vật tạm (capsule), camera góc nhìn thứ ba không xuyên tường
- [x] Đi 2,2 m/s, chạy 5,5 m/s, nhảy 1,1 m, tự bước qua bậc 0,35 m
- [x] Bàn phím + chuột, và joystick cảm ứng
- [x] Greybox cả 5 khu, đúng tỷ lệ, khoảng cách 150–400 m
- [x] Tự điều chỉnh độ phân giải theo tốc độ khung hình
- [x] Thử nghiệm hình ảnh: nước, trời và bãi cát bằng shader ở một góc biển, nhìn được cả từ bờ và từ độ cao cáp treo
- [x] Rơi xuống biển thì mờ màn hình và quay về chỗ an toàn gần nhất

**Nghiệm thu:** đi bộ hết map không kẹt, không rơi vô tận; đo hiệu năng trên laptop Iris Xe và một điện thoại để chốt lại ngân sách. Góc biển thử nghiệm phải đẹp ở cả hai góc nhìn mà vẫn giữ ngân sách. Nếu đi bộ thấy chán thì sửa bố cục ngay ở đây, trước khi làm model.

**Đã đo (25/12/2026, Iris Xe, cửa sổ 1536×730):** 58–60 FPS ở cả 6 điểm, 12–19 draw call, tối đa 189 nghìn tam giác. Màn mở đầu tải khoảng 0,5 MB, vào chơi khoảng 2,1 MB.

**Còn thiếu để đóng M1:** đo trên điện thoại thật, và ý kiến của bạn về cảm giác đi bộ, khoảng cách giữa các khu.

### M2. Vòng lặp chính (cổng quyết định)
- [x] Hệ thống tương tác `E` và nút chạm
- [x] Photo Mode: xoay, nghiêng, FOV 20–90°, xóa phông, bộ lọc
- [x] Nhận diện địa danh và so khớp góc phác thảo
- [x] Sổ tay: tranh chì chuyển màu nước, album, tải ảnh (JPEG thay vì PNG để đỡ tốn bộ nhớ trình duyệt)
- [x] Lưu và tiếp tục (IndexedDB)
- [ ] 5 người chơi thử

**Đã làm (25/12/2026):** ba góc vẽ (bãi biển, chân bậc đá Tháp Bà, mép nước đảo Hòn Tre) và 8 địa danh. Tranh chì và tranh màu được vẽ bằng shader từ chính cảnh game, nên khi thay greybox bằng model thật ở M4 thì tranh tự đẹp theo. Công trình dựng sau thập niên 1980 không có trong tranh chì, chỉ hiện ra khi trang lên màu. Đo trên laptop Iris Xe, cửa sổ 1536×730, DPR 1,25: 60 FPS khi đi bộ và khi ngắm, 50–60 FPS khi xóa phông tối đa; chụp một tấm mất khoảng 0,4 giây. Chưa đo trên điện thoại thật.

**Nghiệm thu:** 5 người chơi thử greybox hoàn thành một góc chụp mà không cần chỉ dẫn. Nếu khoảnh khắc tranh lên màu không gây thích thú thì chỉnh lại trước khi đầu tư đồ họa.

### M3. Nội dung và phương tiện
- [x] Cáp treo: lên, ngắm 360°, xuống; chụp ảnh được khi đang đi
- [x] Hội thoại, quest, quầy ẩm thực, ghế đá tua giờ
- [x] Chu kỳ ngày đêm liên tục
- [x] Menu và bản đồ Việt Nam (chỉ Nha Trang mở)
- [x] Logo và nhân vật chính theo bản thiết kế trang phục

**Nghiệm thu:** chơi hết quest chính từ đầu tới Golden Stamp bằng greybox; test e2e chạy được luồng này.

**Kết quả (25/12/2026):** `e2e/quest.spec.ts` đi trọn từ lúc nhặt sổ, gặp bác Tư, tô ba tranh đúng giờ, ăn thử, tới lúc đóng dấu và tải lại trang vẫn còn dấu. Bài này dùng menu "Đi nhanh" của `?debug` để nhảy giữa các khu; phần đi bộ giữa các khu do unit test kiểm tra.

### M4. Đồ họa và âm thanh
- [x] Model khu A, B, C, ga Hòn Tre; nhân vật và hoạt ảnh
- [x] Hoàn thiện nước, trời, mây theo giờ; gió cho cây
- [x] Menu là cảnh vịnh đang chạy
- [x] Sóng biển, nhạc nền, bước chân, tiếng máy ảnh
- [x] Khu E, chợ đêm, vòng quay (mức "nên có")

**Nghiệm thu:** không còn greybox ở phần bắt buộc, vẫn trong ngân sách hiệu năng.

**Kết quả (25/12/2026):** mọi khối tạm đã thay bằng model sinh từ code, âm thanh cũng sinh từ code, nên không có file model hay file nhạc nào phải tải hoặc xin giấy phép. Đo trên laptop Iris Xe ở 960×540: mức "Đẹp" 60 FPS, nhiều nhất khoảng 355 nghìn tam giác và 120 draw call. Khung hình giả lập Pixel 7 ở mức "Nhẹ máy" vẽ 120–142 nghìn tam giác.

**Còn thiếu:** chưa ai nghe thử âm thanh bằng tai (mới đo mức to nhỏ), và ý kiến của bạn về hình ảnh.

### M5. Phát hành demo
- [x] LOD theo khoảng cách, hai mức đồ họa, tự hạ khi máy yếu (không còn asset để nén hay tải theo khu)
- [x] Test tự động trên Chrome và Edge; Firefox và WebKit (nhân của Safari) chạy trong CI khi bấm tay. CI không tự chạy khi push để không hết phút miễn phí; lint, typecheck, test, build chạy trên máy trước khi phát hành
- [ ] Thử trên iPhone và điện thoại Android thật
- [x] Mỗi thông tin lịch sử có nguồn đã đọc; bản tiếng Anh
- [ ] Một người khác soát lại câu chữ tiếng Việt và tiếng Anh
- [x] Trợ năng: cỡ chữ, giảm chuyển động, đổi phím, độ nhạy (thoại vốn là chữ nên không cần phụ đề)
- [x] Xuất và nhập tệp lưu, xin trình duyệt giữ dữ liệu, báo khi mất card đồ họa
- [ ] Playtest, sửa lỗi
- [ ] Đưa lên mạng, mở công khai (chờ bạn quyết)

### M6. Thật từng chi tiết
- [x] Biển từ phổ sóng thật, sóng vỡ trên bãi; trời tính từ khí quyển, mây, nắng, trăng
- [x] Vẽ dải sáng rộng (HDR), góc khuất tối dần, vùng sáng tỏa nhẹ
- [x] Bề mặt chụp từ vật thật; dừa, cây bóng mát, hoa giấy, hoa sứ, cỏ ghép từ từng cành lá
- [x] Người thật thay hình khối: nhân vật chính, người đi bộ, chạy bộ, ngồi ăn, trò chuyện
- [x] Ngồi hẳn xuống ghế đá để nghỉ, ngồi vào bàn để ăn
- [x] Xe máy có người lái đội mũ bảo hiểm, ô tô, xe buýt
- [x] Đèn đường soi lên mọi vật, cửa sổ và cửa tiệm có đồ bên trong, lồng đèn giấy
- [ ] Mặt tiền nhà, trạm xe buýt, quầy chợ, thuyền
- [ ] Cử chỉ tay khi nói chuyện
- [ ] Soát lại giao diện của bản Nha Trang, chế độ chụp ảnh, tranh trong sổ và mức "Nhẹ máy"
- [ ] Đo lại hiệu năng ở 1080p và trên điện thoại

**Nghiệm thu:** người lạ mở link, chơi hết slice, không gặp lỗi chặn.

### M7. Câu chuyện mở đầu
- [x] An dọn gác, thấy cuốn sổ của ông nội, tự tay phủi bụi, mở ra trang bản đồ có vòng đỏ ở Nha Trang
- [x] Máy quay bay dọc bờ biển rồi hạ xuống sau lưng An, logo hiện trên trời, không cắt cảnh
- [x] Gợi ý phím hiện lúc mới vào rồi tự ẩn; có nút bỏ qua và xem lại
- [x] Mỗi điểm đến trên bản đồ có hai câu ông viết, làm gợi ý cho chặng sau
- [x] Dựng lại đoạn mở đầu: An bước vào căn gác, bàn vẽ, vali, phủi bụi, sổ tự lật trang, chữ ông hiện từng nét, tranh lên màu, bước chân tới Nha Trang; nhạc viết riêng, cắt cảnh theo nhịp; bay vào vịnh đủ màu rồi màu rút đi

### M8. Pack 1: Miền Bắc
- [x] Hạ Long: đảo Ti Tốp leo được tới đỉnh, hang Sửng Sốt ba ngăn đi xuyên qua được, làng chài nổi, hòn Trống Mái
- [x] Thuyền buồm nâu chạy vòng ba bến, ngồi ngắm vịnh, lên bờ ở bến nào cũng được
- [x] Ba tranh, hai món ăn, năm địa danh có nguồn, con dấu Hạ Long, bay vào vịnh khi tới nơi
- [x] Test: đi bộ mọi lối trong hang, trên đỉnh, ở làng chài; tuyến thuyền không chạm đá
- [x] Tràng An (Ninh Bình): thuyền chèo tay đi vòng qua hai hang, Phủ Khống, đình giữa hồ, leo Hang Múa tới con rồng đá; ba tranh, hai món, bốn bảng giới thiệu
- [x] Hà Nội: hồ Gươm với Tháp Rùa, cầu Thê Húc, đền Ngọc Sơn; phố cổ; Văn Miếu; xe cộ chạy quanh hồ; ba tranh, hai món, bốn bảng giới thiệu
- [x] Rùa Vàng ở hồ Gươm: ban ngày nổi lên gần tháp, ban đêm phát sáng và ngậm gươm theo truyền thuyết. Cô Nhàn kể về Cụ Rùa thật, mất năm 2016, dài 2,08 m ([Mekong ASEAN](https://mekongasean.vn/ha-noi-ngam-nhung-tieu-ban-rua-ho-guom-trung-bay-o-den-ngoc-son-27808.html))
- [x] Trang phục vùng miền: áo dài ở Huế, Hội An, Hà Nội; áo bà ba ở miền Tây; đồ Mông ở Sa Pa, Hà Giang; đồ Ê Đê ở Buôn Ma Thuột

Tư liệu cho Tràng An, kiểm lại nguồn trước khi viết thành lời trong game:

- UNESCO ghi danh năm 2014, di sản hỗn hợp, vùng lõi 6.226 ha, dấu vết con người hơn 30.000 năm: [UNESCO](https://whc.unesco.org/en/list/1438). Có báo ghi diện tích khác, lấy theo UNESCO.
- Tuyến 1: bến thuyền, Đền Trình, hang Địa Linh, hang Tối, hang Sáng, hang Nấu Rượu, Đền Trần... Phủ Khống rồi về bến: [Mia](https://mia.vn/cam-nang-du-lich/trang-an-tuyen-1-kham-pha-cac-diem-du-lich-tam-linh-tai-ninh-binh-3233). Chiều dài từng hang mỗi nơi ghi một khác, không đưa vào game.
- Hang Múa: 486 bậc đá lên núi Ngọa Long, nhìn xuống Tam Cốc: [Vietnam Tourism](https://vietnamtourism.vn/en/index.php/news/items/17968).
- Món ăn: cơm cháy, thịt dê núi: [VietNamNet](https://vietnamnet.vn/dac-san-ninh-binh-khong-chi-co-com-chay-va-de-khach-say-me-thuong-thuc-2094242.html). Nguồn gốc cơm cháy chưa có nguồn chắc.

Tư liệu cho Hà Nội (trong game Văn Miếu đặt sát hồ, ngoài đời cách chừng hai cây số, bảng giới thiệu có nói rõ):

- Tháp Rùa cao 8,8 m, cuối thế kỷ 19: [Wikipedia](https://en.wikipedia.org/wiki/Turtle_Tower), [Tuổi Trẻ](https://tuoitre.vn/thap-rua-goc-nhin-binh-yen-cua-ha-noi-20180730093535287.htm). Số tầng mỗi nơi đếm một khác, không ghi vào game.
- Cầu Thê Húc 15 nhịp, dựng cùng Tháp Bút năm 1865: [Wikipedia](https://en.wikipedia.org/wiki/Th%C3%AA_H%C3%BAc_Bridge), [Nhân Dân](https://nhandan.vn/hoi-cac-nha-su-hoc-post514503.html).
- Khuê Văn Các 1805, 82 bia tiến sĩ khoa thi 1442 đến 1779: [VietnamPlus](https://www.vietnamplus.vn/khue-van-cac-hon-cot-van-hien-cua-thu-do-nghin-nam-tuoi-post1145743.vnp), [Báo Lâm Đồng](https://baolamdong.vn/van-mieu-quoc-tu-giam-cam-nang-kham-pha-di-tich-nghin-nam-411008.html).
- Phố mang chữ Hàng: [Nhân Dân](https://nhandan.vn/ha-noi-con-bao-nhieu-pho-mang-chu-hang-post559547.html), [VnExpress](https://vnexpress.net/chuyen-pho-co-ha-noi-5122545.html).
- Phở là di sản phi vật thể quốc gia năm 2024, gốc gác còn tranh luận: [Nhân Dân](https://nhandan.vn/post-823904.html). Bún chả: [VnExpress](https://vnexpress.net/bun-cha-ha-noi-huong-vi-xua-4594150.html).

### M8b. Các nơi còn lại trên bản đồ
- [x] Mã Pí Lèng: đường đèo có xe chạy, xóm nhà trình tường, ruộng tam giác mạch, lối ngoằn ngoèo xuống sông, thuyền qua hẻm Tu Sản; ba tranh, hai món, bốn bảng giới thiệu
- [x] Sa Pa: thị trấn với nhà thờ đá, bản nhuộm chàm, suối có guồng nước, cầu treo, ruộng bậc thang đi lên tới đỉnh, sương sớm trong thung lũng; ba tranh, hai món, bốn bảng giới thiệu
- [x] Huế: bờ nam sông Hương với hàng quán và phố, thuyền rồng ghé ba bến, cầu Trường Tiền sáu nhịp lên đèn ban đêm, Kỳ Đài và tường thành, hồ sen, Ngọ Môn lên được tới lầu Ngũ Phụng, điện Thái Hòa, chùa Thiên Mụ trên đồi; ba tranh, hai món (bún bò, cơm hến)
- [x] Đà Nẵng: bờ sông Hàn, Cầu Rồng đi bộ và chạy xe qua được, buổi tối rồng phun lửa rồi phun nước, biển Mỹ Khê với thuyền thúng, Ngũ Hành Sơn có hang nắng rọi xuống và sân chùa trên núi, làng đá Non Nước, tượng Quan Âm ở Sơn Trà nhìn từ xa; thuyền ghé ba bến; ba tranh, hai món (mì Quảng, bánh tráng cuốn thịt heo). Ông chưa từng tới, tranh vẽ theo lời bác thợ đá
- [x] Hội An: hai bờ sông Hoài với dãy nhà cổ tường vàng, đường Trần Phú treo đèn lồng, đi bộ xuyên Chùa Cầu, hội quán Phúc Kiến, giếng Bá Lễ, tối thả hoa đăng trôi theo dòng, đi ghe xuống rừng dừa nước, ăn cao lầu và cơm gà. Các tuyến đường có test tự động (`test/hoi-an.test.ts`)
- [x] Pleiku (Gia Lai): Biển Hồ giữa rừng thông, núi lửa Chư Đăng Ya nở kín dã quỳ, nhà rông Jrai vào được, giọt nước, hàng thông trăm tuổi, đồi chè, phố núi; leo vòng lên miệng núi rồi mặc dù lượn bay xuống hồ, bay tới đâu đất lên màu tới đó; ba tranh, ba món (phở khô, bún mắm cua, khoai nướng). Test: `test/pleiku.test.ts`, `test/glider.test.ts`
- [x] Buôn Ma Thuột: buôn Ê Đê trên đất đỏ với nhà dài vào được, gõ chiêng, bến nước, rẫy cà phê ra hoa, thác Dray Nur, cầu treo và voi Buôn Đôn, phố cà phê, tối đốt lửa giữa buôn
- [x] Đà Lạt: hồ Xuân Hương với hàng mai anh đào và thiên nga đạp nước, ga ba chóp có tàu hơi nước chở khách qua lại Trại Mát, nhà thờ Con Gà trên đồi, chợ lầu với cầu và cầu thang lên khu Hòa Bình, chợ đêm, vườn hoa nhà vòm, sương sớm trên hồ; ba tranh, ba món, sáu bảng giới thiệu
- [x] TP.HCM: chợ Bến Thành đi vào được với các sạp hàng, bưu điện có sảnh mái vòm, nhà thờ, trụ sở Ủy ban nhìn xuống phố đi bộ, hẻm có cà phê vợt, cơm tấm, hủ tiếu gõ, buýt sông từ Bạch Đằng qua Nhà Rồng, Cầu Mống, xe chạy khắp phố. Tranh của ông chỉ có nửa cái chợ, nửa kia để trắng.
- [x] Cái Răng: bến Ninh Kiều và nhà lồng chợ, chợ nổi giữa sông với ghe hàng treo cây bẹo, bè nổi ăn hủ tiếu, lò tráng bánh có sân phơi, vườn chôm chôm qua cầu khỉ, nhà cổ Bình Thủy bước lên hiên được, cầu lớn bắc qua sông, sương sớm. Ông chưa tới, vẽ theo lời kể của ông lái ghe; người dẫn đường là con gái ông lái
- [x] Phú Quốc: dải đảo có biển ở cả hai phía, mặt trời mọc ở làng chài Hàm Ninh và lặn cạnh Dinh Cậu; nhà thùng nước mắm đi vào được, vườn tiêu, cầu gỗ dài ra nhà bè, cầu cảng với ghe câu mực, đêm có hàng đèn ngoài khơi. Ba trang sổ để trắng, không có nét chì để dò theo: người trên đảo chỉ chỗ đứng
- [x] Bản Giốc (Cao Bằng): thác ba bậc trên sông Quây Sơn, động Ngườm Ngao có nhũ đá vào xem được, làng đá Khuổi Ky, lò rèn Phúc Sen, cọn nước, rừng dẻ; ba tranh, ba món, ba việc
- [x] Mũi Né (Lâm Đồng): đồi cát có gợn theo gió, trượt ván từ đỉnh xuống, suối lội chân trần giữa hai vách đất đỏ, vịnh kín thuyền thúng, tháp Pô Sah Inư, vườn thanh long chong đèn đêm; ba tranh, ba món, ba việc
- [x] Trà Sư (An Giang): rừng tràm ngập nước, thảm bèo rẽ ra sau mũi xuồng rồi chừng mười bảy giây sau khép lại, cầu tre, tháp vọng rừng leo tới đỉnh, lò đường giữa đồng thốt nốt, làng Chăm với khung cửi dưới nhà sàn; ba tranh, ba món, ba việc

Tư liệu cho Mã Pí Lèng (vực trong game chỉ cao 64 m để đi bộ xuống được, bảng giới thiệu có nói):

- Đèo dài khoảng 20 km, hẻm Tu Sản sâu chừng 800 m, dài hơn 1,7 km: [Vietnam Tourism](https://www.vietnamtourism.com/vi/deo-ma-pi-leng-va-duong-mon-tren-khong-cam-nang-day-du-ve), [VnExpress](https://vnexpress.net/cam-nang-du-lich-meo-vac-4654320.html). Độ cao đỉnh đèo mỗi nơi ghi một khác, không đưa vào game.
- Đường Hạnh Phúc 184 km, 1959 đến 1965, 11 tháng treo mình mở Mã Pí Lèng: [Pháp luật Việt Nam](https://baophapluat.vn/chuan-bi-11-co-ao-quan-truoc-khi-mo-duong-deo-ma-pi-leng-post193909.html), [Báo Mới](https://baomoi.com/Duong-hanh-phuc-ban-hung-ca-tuoi-tre-noi-cuc-bac-c55493219.epi). Số người tham gia các nguồn ghi khác nhau, không đưa vào game.
- Nhà trình tường, hàng rào đá: [VietnamPlus](https://www.vietnamplus.vn/doc-dao-kien-truc-nha-trinh-tuong-cua-nguoi-mong-post169923.vnp), [Văn Hóa](https://baovanhoa.vn/nhung-hang-rao-da-luu-giu-nep-song-dong-bao-mong-noi-mien-bien-vien.html).
- Cháo ấu tẩu: [VietnamPlus](https://www.vietnamplus.vn/4-mon-ngon-tieu-bieu-du-khach-khong-nen-bo-lo-khi-den-ha-giang-post906596.vnp). Thắng cố: [Tiền Phong](https://tienphong.vn/van-nghe/555140/Thang-co-mon-an-doc-dao-cua-nguoi-Mong-tpp.html). Mùa tam giác mạch: [VnExpress](https://vnexpress.net/nguoi-mong-thu-hoach-tam-giac-mach-3687343.html).

Tư liệu cho Sa Pa:

- Ruộng bậc thang 749 ha, danh thắng quốc gia 2013: [Nhân Dân](https://nhandan.vn/ky-vi-ruong-bac-thang-sa-pa-post375053.html). Người Mông, Dao, Tày, Giáy ở Mường Hoa: [Báo Lào Cai](https://baolaocai.vn/anh-binh-yen-ban-lang-muong-hoa-post401325.html).
- Fansipan 3.147,3 m, đo lại 2019: [Viet Nam News](https://vietnamnews.vn/environment/521999/highest-mountain-in-indochina-just-got-higher.html), [VietnamPlus](https://en.vietnamplus.vn/fansipan-peak-found-to-be-4m-higher-than-old-measurement/155087.vnp).
- Cát Cát, se lanh, nhuộm chàm: [Báo Lào Cai](https://baolaocai.vn/doc-dao-lang-nghe-ban-cat-cat-sa-pa-post371271.html), [Vietnam.vn](https://www.vietnam.vn/nghe-se-lanh-det-vai-o-ban-cat-cat).
- Nhà thờ đá: [Vietnam Tourism](https://vietnamtourism.gov.vn/en/post/12851), [VietNamNet](https://vietnamnet.vn/en/the-old-church-in-sapa-E87040.html). Năm xây mâu thuẫn (1895, hoặc 1926 đến 1935), trong game không ghi năm.
- Cơm lam, cá hồi: [Báo Lào Cai](https://baolaocai.vn/8-mon-dac-san-sa-pa-nhac-den-la-them-post367434.html), [Znews](https://znews.vn/nhung-mon-dac-san-du-khach-khong-nen-bo-lo-khi-den-sa-pa-post1029034.html).

Tư liệu cho Huế:

- Quần thể di tích, sông Hương: https://whc.unesco.org/en/list/678, https://whc.unesco.org/en/activities/322/
- Ngọ Môn, lầu Ngũ Phụng, lễ thoái vị 30/8/1945: https://vnexpress.net/lau-ngu-phung-sau-8-nam-trung-tu-4221828.html, https://vnexpress.net/noi-vua-bao-dai-trao-an-kiem-thoai-vi-4926107.html
- Chùa Thiên Mụ, tháp Phước Duyên: https://vnexpress.net/chua-hon-400-nam-tuoi-o-hue-luu-giu-hai-bao-vat-quoc-gia-5151342.html
- Cầu Trường Tiền: https://baolamdong.vn/cau-truong-tien-ve-dep-va-lich-su-bieu-tuong-cua-hue-401885.html, https://nhandan.vn/cau-truong-tien-se-ve-mau-cu-post966174.html
- Bún bò, cơm hến: https://vnexpress.net/bon-mon-bun-noi-danh-xu-hue-4524071.html, https://daidoanket.vn/com-hen-xu-hue-10297212.html
- Trong game khoảng cách bị thu ngắn: chùa Thiên Mụ thật ra cách Kinh thành vài cây số, cầu dài khoảng 400 m.

Tư liệu cho Đà Nẵng:

- Cầu Rồng 666 m, 19/7/2009 đến 29/3/2013, phun lửa và nước 21 giờ cuối tuần: https://vnexpress.net/nhung-cay-cau-doc-dao-o-da-nang-2655809.html, https://danangfantasticity.com/en/cac-cay-cau/cau-rong
- Ngũ Hành Sơn, di tích quốc gia đặc biệt 2018, động Huyền Không: https://www.vietnamplus.vn/danh-thang-ngu-hanh-son-tuyet-tac-cua-thien-nhien-post915498.vnp, https://vnexpress.net/chon-than-tien-o-ngu-hanh-son-2864701.html, https://baophapluat.vn/bang-khuang-dong-huyen-khong-post63999.html
- Làng đá Non Nước, di sản phi vật thể quốc gia 2014, tuổi nghề mỗi nơi ghi một khác: https://tuoitre.vn/ngu-hanh-son-danh-thang-nui-da-ky-la-vang-danh-nghe-da-20171014144843338.htm, https://daidoanket.vn/bao-ton-nghe-thuat-dieu-khac-da-non-nuoc-o-lang-nghe-hon-300-nam.html
- Voọc chà vá chân nâu, tượng Quan Âm 67 m: https://www.sggp.org.vn/ket-qua-nghien-cuu-moi-nhat-hien-trang-vooc-cha-va-chan-nau-tai-ban-dao-son-tra-post435220.html, https://www.vietnamplus.vn/chiem-nguong-ngoi-chua-linh-ung-tuyet-dep-nam-tren-ban-dao-son-tra/865251.vnp. Danh hiệu "cao nhất" không còn đúng nên không đưa vào game.
- Đò ngang trước khi có cầu, bến Hà Thân: https://baophapluat.vn/ben-do-ha-than-post79207.html
- Mì Quảng, di sản phi vật thể quốc gia 8/2024: https://www.vietnamplus.vn/my-quang-duoc-cong-nhan-la-di-san-van-hoa-phi-vat-the-quoc-gia-post970227.vnp. Bánh tráng cuốn thịt heo: https://vnexpress.net/dam-da-banh-trang-cuon-thit-heo-2321825.html
- Trong game khoảng cách bị thu ngắn: Ngũ Hành Sơn thật ra cách Cầu Rồng một quãng xa, và tối nào rồng cũng diễn.

Tư liệu cho Hội An:

- Chùa Cầu: tuổi chừng 400 năm và người dựng là theo lời kể, nên trong game ghi "tương truyền". Trùng tu từ 28/12/2022, khánh thành 3/8/2024: [VnExpress](https://vnexpress.net/khanh-thanh-trung-tu-chua-cau-4777443.html), [Nhân Dân](https://nhandan.vn/hoi-an-khanh-thanh-cong-trinh-tu-bo-di-tich-chua-cau-post822540.html).
- Hội quán Phúc Kiến: gốc là chùa dựng năm 1697 theo [lý lịch di tích](https://hoianheritage.danang.gov.vn/uploads/download/hoi-quan-phuc-kien.pdf).
- Giếng Bá Lễ: thời Champa, khoảng thế kỷ 8 đến 9: [Tiền Phong](https://tienphong.vn/gieng-co-o-hoi-an-noi-tieng-the-gioi-dang-bi-quen-lang-post1858832.tpo).
- Đèn lồng: nghề phát triển từ đầu những năm 1990: [Nhân Dân](https://nhandan.vn/giu-thuong-hieu-den-long-hoi-an-post1009814.html). Vì vậy tranh của ông không có đèn lồng, chỉ có đèn dầu.
- Rừng dừa Bảy Mẫu: ngoài đời cách phố cổ vài cây số, trong game kéo lại gần để đi ghe vài phút là tới: [Báo Quốc tế](https://baoquocte.vn/lac-thuyen-thung-dac-san-moi-cua-du-lich-quang-nam-196450.html).
- Mặt bằng phố là thu gọn, không đúng tỉ lệ. Tên hiệu trên bảng là từ chung, không phải tiệm có thật.

Tư liệu cho Pleiku:

- Biển Hồ (T’Nưng): hồ miệng núi lửa, thắng cảnh quốc gia năm 1988: [VnExpress](https://vnexpress.net/bien-ho-pleiku-4071746.html), [Tạp chí Công Thương](https://tapchicongthuong.vn/bien-ho-to-nung-1648.htm). Các nguồn ghi diện tích và độ sâu khác nhau nên game không nói con số.
- Chư Đăng Ya: nghĩa là củ gừng dại, dã quỳ nở tháng 11, trồng khoai lang, bí đỏ, dong riềng: [VnExpress](https://vnexpress.net/len-nui-lua-o-gia-lai-ngam-hoa-da-quy-3497038.html), [VietnamPlus](https://www.vietnamplus.vn/me-dam-ve-dep-hoang-so-cua-nui-lua-chu-dang-ya-giua-dai-ngan-post907903.vnp).
- Dù lượn từ miệng núi trong mùa hoa: [Pháp Luật TP.HCM](https://plo.vn/ngam-hoa-da-quy-va-bay-du-luon-tren-mot-trong-10-mieng-nui-lua-dep-nhat-the-gioi-post707532.html), [Nhân Dân](https://nhandan.vn/post-724533.html).
- Nhà rông, mái Jrai mảnh như lưỡi rìu: [Nhân Dân](https://nhandan.vn/nha-rong-va-nha-rong-van-hoa-post383934.html), [MIA](https://mia.vn/cam-nang-du-lich/nha-rong-tay-nguyen-bieu-tuong-van-hoa-cua-buon-lang-19855).
- Hàng thông trồng năm 1917, đồi chè từ những năm 1920: [Người Quan Sát](https://nguoiquansat.vn/ngam-nhin-con-duong-voi-hang-thong-tram-tuoi-tuyet-dep-nhu-trong-phim-han-tai-vung-dat-dai-ngan-cua-viet-nam-101474.html), [Tuổi Trẻ](https://tuoitre.vn/giu-62-7ha-che-tai-bien-ho-de-tao-canh-quan-du-lich-khong-cho-pha-de-trong-ca-phe-20260422161138413.htm).
- Lễ cúng giọt nước: [Đại Đoàn Kết](https://daidoanket.vn/nguoi-jrai-voi-le-cung-giot-nuoc-10189352.html). Khoảng cách trong game kéo gần lại: ngoài đời núi cách Pleiku chừng 30 km, cách hồ cũng xa.
- Không dựng nhà mồ và tượng mồ, vì đó là chỗ thiêng của người đã khuất.

Tư liệu cho Buôn Ma Thuột:

- Nhà dài: hai cầu thang, cầu thang cái chạm vầng trăng khuyết và đôi bầu sữa: [Nhân Dân](https://nhandan.vn/kien-truc-doc-dao-nha-dai-truyen-thong-cua-nguoi-e-de-post746302.html), [Znews](https://znews.vn/xom-nha-truyen-thong-nguoi-e-de-giua-long-pho-thi-post1105688.html).
- Cồng chiêng: UNESCO ghi danh năm 2005, vào danh sách đại diện năm 2008: [Nhân Dân](https://nhandan.vn/20-nam-ben-bi-bao-ton-van-hoa-cong-chieng-post929672.html).
- Thác Dray Nur: rộng chừng 250 m, cao hơn 30 m: [Lonely Planet](https://www.lonelyplanet.com/pois/1588253). Trong game thu nhỏ còn chừng một phần ba.
- Buôn Đôn: không còn cho khách cưỡi voi: [Tuổi Trẻ](https://tuoitre.vn/du-khach-tuoi-ngo-duoc-li-xi-ve-tham-quan-cau-treo-buon-don-20260219171053652.htm). Cầu treo có nguồn ghi dựng cuối 1998, đầu 1999, tức sau thời ông vẽ. Ông chưa tới đây, tranh là theo lời kể.
- Hoa cà phê nở theo đợt sau khi tưới: [SGGP](https://www.sggp.org.vn/me-man-mua-hoa-ca-phe-tay-nguyen-post839996.html).
- Buôn, thác và Buôn Đôn ngoài đời cách nhau hàng chục cây số, trong game kéo lại gần. Nhân vật và lời kể là hư cấu.

Tư liệu cho Đà Lạt:

- Ga: xây 1932 đến 1938, ba chóp mái, từng có đường ray răng cưa: [Nhân Dân](https://nhandan.vn/doc-dao-kien-truc-ga-da-lat-post968689.html). Đường còn lại chừng 7 km: [Tuổi Trẻ](https://tuoitre.vn/tren-7km-duong-ray-539282.htm). Thời ông vẽ thì tàu đã nghỉ, nên tranh của ông không có tàu.
- Nhà thờ: xây 1931 đến 1942, tháp cao 47 m: [VietNamNet](https://vietnamnet.vn/en/da-lat-s-chicken-church-showcases-french-architecture-from-the-1930s-2393617.html). Trong game tháp cao chừng 38 m.
- Hồ: đắp đập năm 1919, đổi tên năm 1953: [Wikipedia](https://en.wikipedia.org/wiki/Xu%C3%A2n_H%C6%B0%C6%A1ng_Lake). Trong game hồ thu nhỏ, đi một vòng chừng 500 m.
- Chợ lầu xong năm 1960, có cầu nối khu Hòa Bình: [Kiến Thức](https://kienthuc.net.vn/kho-tri-thuc/cong-trinh-hinh-chiec-dan-piano-cua-cha-de-dinh-doc-lap-o-da-lat-1909829.html), [VOV](https://vov.vn/du-lich/nhung-cong-trinh-kien-truc-dac-biet-o-da-lat-ban-khong-the-bo-qua-786211.vov). Mốc 1929 của chợ gỗ chỉ có một nguồn ghi.
- Lang Biang: chuyện tình kể cho khách khác với truyền thuyết của người K’Ho: [Tiền Phong](https://tienphong.vn/sang-tac-truyen-thuyet-sai-lech-ve-lang-biang-post1457559.tpo). Các nguồn ghi độ cao 2.167 m hoặc 2.169 m.
- Mai anh đào nở chừng cuối tháng 12 tới tháng 2: [Nhân Dân](https://nhandan.vn/ocop/mai-anh-dao-bung-sang-pho-nui-da-lat-post350036.html). Trong game lúc nào cũng là mùa hoa.
- Nhân vật và lời kể là hư cấu.

Tư liệu cho TP.HCM (các nơi được kéo lại gần nhau hơn ngoài đời, tên cửa hiệu là tên chung):

- Chợ Bến Thành: xây 1912 tới cuối tháng 3 năm 1914, sửa lớn 1985: [Nhân Dân](https://nhandan.vn/cho-ben-thanh-post558645.html), [Tuổi Trẻ](https://tuoitre.vn/cho-ben-thanh-100-tuoi-604743.htm), [PLO](https://plo.vn/cho-ben-thanh-mien-ky-uc-dac-biet-cua-do-thi-sai-gon-tphcm-post758369.html).
- Bưu điện: 1886 đến 1891, chuyện Eiffel không có giấy tờ: [Wikipedia](https://en.wikipedia.org/wiki/Saigon_Central_Post_Office).
- Nhà thờ Đức Bà: 1877 đến 1880, gạch Marseille để trần: [Tuổi Trẻ](https://tuoitre.vn/ten-goi-nha-tho-duc-ba-tu-buc-tuong-duc-me-hoa-binh-988690.htm). Tháp trong game cao chừng 42 m, ngoài đời chừng 58 m.
- Trụ sở Ủy ban: 1898 đến 1909, di tích quốc gia năm 2020: [Tuổi Trẻ](https://tuoitre.vn/tru-so-ubnd-tphcm-duoc-cong-nhan-di-tich-quoc-gia-nen-dua-di-san-den-cong-chung-20201105220401497.htm).
- Nhà Rồng: [Nhân Dân](https://nhandan.vn/ocop/tu-ben-nha-rong-ten-nguoi-sang-mai-post884609.html), [Wikipedia](https://en.wikipedia.org/wiki/Dragon_House_(Ho_Chi_Minh_City)). Cầu Mống: [PLO](https://plo.vn/cay-cau-kien-truc-co-nhat-tphcm-xuong-cap-nghiem-trong-post452578.html).
- Cơm tấm: [Tuổi Trẻ](https://tuoitre.vn/com-tam-sai-gon-tu-binh-dan-den-sang-trong-20180521123447473.htm). Hủ tiếu gõ: [VnExpress](https://vnexpress.net/hu-tieu-go-loc-coc-dem-khuya-2961749.html). Cà phê vợt: [VnExpress](https://vnexpress.net/ca-phe-vot-o-sai-gon-2877860.html).

Tư liệu cho Cái Răng (chợ, lò hủ tiếu và nhà cổ được kéo lại gần bến Ninh Kiều hơn ngoài đời; bè nổi là hư cấu):

- Chợ nổi, cây bẹo: [VnExpress](https://vnexpress.net/du-lich/buoi-sang-tren-cho-noi-cai-rang-3988950.html), số ghe xưa và nay: [VnExpress](https://vnexpress.net/vang-ghe-thuyen-cho-noi-lon-nhat-mien-tay-nguy-co-xoa-so-4570813.html), di sản phi vật thể 2016: [VOV](https://vov.vn/du-lich/bao-ton-cho-noi-cai-rang-theo-huong-hai-hoa-tu-nhien-tu-tao-786674.vov).
- Lò hủ tiếu: [VnExpress](https://vnexpress.net/lo-hu-tieu-ba-doi-o-can-tho-3983123.html). Nhà lồng chợ 1915: [VnExpress](https://vnexpress.net/cong-trinh-bieu-tuong-cua-cac-thanh-pho-du-lich-3378501.html).
- Nhà cổ Bình Thủy: [VnExpress](https://vnexpress.net/ngoi-nha-co-dep-nhat-mien-tay-3103185.html), [Văn Hóa](https://baovanhoa.vn/du-lich/theo-dau-chan-nguoi-tinh-o-xu-tay-do-74400.html).
- Hủ tiếu trên ghe: [VnExpress](https://vnexpress.net/bua-sang-tren-song-4050576.html). Bánh cống: [VnExpress](https://vnexpress.net/banh-cong-dac-san-cua-nguoi-khmer-o-soc-trang-4523101.html), [food tour Cần Thơ](https://vnexpress.net/thuong-thuc-food-tour-can-tho-voi-200-000-dong-4929713.html).

Tư liệu cho Phú Quốc (hai bờ được kéo lại gần nhau, không dùng tên khu du lịch nào):

- Dinh Cậu, 29 bậc, dựng lại 1937, năm lập miếu không rõ: [Việt Nam News](https://vietnamnews.vn/sunday/features/1800513/dinh-cau-phu-quoc-s-sunset-landmark.html), [bài thứ hai](https://vietnamnews.vn/travel/570433/300-year-old-temple-on-phu-quoc-protects-fishermen.html).
- Nước mắm: [PLO](https://plo.vn/nghe-lam-nuoc-mam-phu-quoc-duoc-cong-nhan-la-di-san-van-hoa-phi-vat-the-post712479.html), [Pháp luật Việt Nam](https://baophapluat.vn/chuyen-ve-nhung-nha-thung-khong-lo-lam-nen-thuong-hieu-nuoc-mam-phu-quoc-tru-danh-post404319.html).
- Hồ tiêu: [Thế giới và Việt Nam](https://baoquocte.vn/check-in-mo-vang-den-o-dao-ngoc-phu-quoc-293255.html), [Tạp chí Công Thương](https://tapchicongthuong.vn/magazine/ho-tieu-san-vat-tren-dao-ngoc-phu-quoc-127768.htm).
- Hàm Ninh: [Đại Đoàn Kết](https://daidoanket.vn/lang-chai-co-ham-ninh-10054589.html). Câu mực đêm: [Việt Nam News](https://vietnamnews.vn/life-style/1728611/24-hours-as-a-fisherman-in-phu-quoc-beneath-the-stars-and-waves.html).
- Bún quậy: [VnExpress](https://vnexpress.net/bun-quay-phu-quoc-4066543.html). Gỏi cá trích: [VnExpress](https://vnexpress.net/goi-ca-trich-phu-quoc-2823685.html).

Tư liệu cho Bản Giốc (thác, động, làng đá và lò rèn được kéo lại gần nhau hơn ngoài đời):

- Thác Bản Giốc: [Nhân Dân](https://nhandan.vn/thac-ban-gioc-ngay-nang-dep-post708762.html), [Nhân Dân](https://nhandan.vn/canh-tien-ban-gioc-post311544.html), [VOV](https://vov.vn/du-lich/toan-canh-thac-ban-gioc-hung-vy-noi-bien-cuong-677017.vov), [VnExpress](https://vnexpress.net/kham-pha-thac-nuoc-dep-nhat-viet-nam-2858497.html).
- Động Ngườm Ngao: [VTC News](https://vtcnews.vn/chiem-nguong-thien-nhien-ky-thu-tai-dong-nguom-ngao-cao-bang-ar891758.html), [PLO](https://plo.vn/ngo-ngang-truoc-ve-dep-ky-bi-cua-dong-nguom-ngao-post739164.html), [Pháp luật Việt Nam](https://baophapluat.vn/ky-bi-nhung-hang-dong-bong-lai-tien-canh-noi-bien-cuong-post221490.html).
- Làng đá Khuổi Ky: [VnExpress](https://vnexpress.net/lang-da-co-o-cao-bang-4336257.html), [Nông nghiệp và Môi trường](https://nongnghiepmoitruong.vn/lang-da-khuoi-ky-hon-400-nam-tuoi-cua-nguoi-tay-i351970.html), [Đại Đoàn Kết](https://daidoanket.vn/lang-da-khuoi-ky-ban-lang-binh-yen-vung-bien-gioi-10263037.html), [Nhân Dân](https://nhandan.vn/tham-lang-da-mien-bien-vien-post374992.html).
- Lò rèn Phúc Sen: [VOV](https://vov.vn/du-lich/lang-ren-quanh-nam-do-lua-o-pac-rang-cao-bang-828963.vov), [Pháp luật Việt Nam](https://baophapluat.vn/tham-lang-dao-bua-nguoi-nung-an-post159272.html), [Tạp chí Công Thương](https://tapchicongthuong.vn/magazine/emagazine--dao-phuc-sen--giu-lua-nghe-ren-cua-nguoi-nung-an-547596.htm).
- Cọn nước bên suối: [Báo Lào Cai](https://baolaocai.vn/ve-dep-con-nuoc-trong-vung-cvdc-toan-cau-unesco-non-nuoc-cao-bang-post906148.html), [Báo Mới](https://baomoi.com/con-nuoc-dac-trung-van-hoa-vung-cao-c48108785.epi).
- Rừng dẻ Trùng Khánh: [MIA](https://mia.vn/cam-nang-du-lich/dac-san-hat-de-trung-khanh-cao-bang-16644), [VietNamNet](https://vietnamnet.vn/top-5-dac-san-cao-bang-ngon-tu-tuyet-mua-lam-qua-bieu-khach-2082628.html).
- Vịt quay bảy vị: [VietNamNet](https://vietnamnet.vn/top-5-dac-san-cao-bang-ngon-tu-tuyet-mua-lam-qua-bieu-khach-2082628.html), [VnExpress](https://vnexpress.net/mon-ngon-cao-bang-2342689.html).
- Bánh cuốn nước xương: [VietNamNet](https://vietnamnet.vn/top-5-dac-san-cao-bang-ngon-tu-tuyet-mua-lam-qua-bieu-khach-2082628.html), [VnExpress](https://vnexpress.net/mon-ngon-cao-bang-2342689.html).
- Hạt dẻ Trùng Khánh: [MIA](https://mia.vn/cam-nang-du-lich/dac-san-hat-de-trung-khanh-cao-bang-16644), [VnExpress](https://vnexpress.net/mon-ngon-cao-bang-2342689.html).

Tư liệu cho Mũi Né (đồi cát, suối, làng chài, tháp Chăm và vườn thanh long được kéo lại gần nhau; chuyện đếm màu cát chỉ là lời kể trong game):

- Đồi Cát Bay: [VnExpress](https://vnexpress.net/cam-nang-du-lich-mui-ne-3838646.html), [VinWonders](https://vinwonders.com/vi/bai-viet-du-lich/doi-cat-mui-ne/).
- Suối Tiên: [VnExpress](https://vnexpress.net/cam-nang-du-lich-mui-ne-3838646.html), [VinWonders](https://vinwonders.com/vi/bai-viet-du-lich/du-lich-mui-ne/).
- Làng chài Mũi Né: [VietnamPlus](https://www.vietnamplus.vn/theo-buoc-chan-giat-lui-kham-pha-nghe-keo-luoi-rung-cua-ngu-dan-bien-mui-ne-post1144644.vnp), [Báo Lâm Đồng](https://baolamdong.vn/nhip-song-binh-yen-o-lang-chai-mui-ne-443184.html), [VnExpress](https://vnexpress.net/mua-danh-ca-gan-bo-mui-ne-4308163.html).
- Tháp Pô Sah Inư: [Pháp luật Việt Nam](https://baophapluat.vn/bi-an-toa-thap-co-tho-cong-chua-cham-pa-post226951.html), [Văn Hóa](https://baovanhoa.vn/van-hoa/ky-2-giu-hon-di-san-danh-thuc-gia-tri-du-lich-260291.html), [VnExpress](https://vnexpress.net/le-hoi-kate-cua-nguoi-cham-4527801.html).
- Vườn thanh long: [VOH](https://voh.com.vn/lam-nong/xu-ly-thanh-long-ra-hoa-trai-vu-bang-den-255545.html), [VOV](https://vov.vn/kinh-te/giai-bai-toan-dien-cho-thanh-long-442517.vov).
- Lẩu thả: [VnExpress](https://vnexpress.net/lau-tha-phan-thiet-4085148.html), [VnExpress](https://vnexpress.net/12-mon-ngon-tru-danh-dat-phan-thiet-3030208.html).
- Gỏi cá mai: [VinWonders](https://vinwonders.com/vi/wonderpedia/news/mon-ngon-phan-thiet/), [VnExpress](https://vnexpress.net/12-mon-ngon-tru-danh-dat-phan-thiet-3030208.html).
- Thanh long: [Nhân Dân](https://nhandan.vn/thuan-hoa-nang-gio-lam-giau-tu-thanh-long-post947831.html).

Tư liệu cho Trà Sư (làng Châu Phong ngoài đời ở bên kia sông Hậu, gần Châu Đốc; bảng giới thiệu có nói rõ):

- Rừng tràm Trà Sư: [Vietnam Discovery](https://vietnamdiscovery.com/vi/attractions/tra-su-cajuput-forest/), [VnExpress](https://vnexpress.net/kham-pha-an-giang-cuoi-mua-nuoc-noi-3505402.html).
- Cầu tre trong rừng: [VinWonders](https://vinwonders.com/?p=245393), [Pháp luật Việt Nam](https://baophapluat.vn/mot-ngay-lam-lu-khach-o-rung-tram-tra-su.html).
- Tháp vọng rừng: [VietNamNet](https://vietnamnet.vn/rung-tram-tra-su-mua-doc-nhat-trong-nam-gio-may-la-co-anh-dep-me-2204063.html), [VOH](https://voh.com.vn/du-lich/rung-tram-tra-su-thien-nhien-uu-dai-dang-de-dat-chan-kham-pha-471691.html).
- Đồng thốt nốt Bảy Núi: [Văn Hóa](https://baovanhoa.vn/gin-giu-vi-ngot-hon-que-141338.html), [Nhân Dân](https://nhandan.vn/cheo-leo-nghe-treo-thot-not-post759991.html), [Lao Động](https://news.laodong.vn/kinh-doanh/muu-sinh-tren-ngon-thot-not-cao-chot-vot-de-lay-mat-o-mien-tay-1698678.ldo).
- Làng Chăm Châu Phong: [VietnamPlus](https://www.vietnamplus.vn/lang-cham-chau-phong-diem-den-hap-dan-tren-hanh-lang-du-lich-song-mekong-post1142511.vnp), [Báo Mới](https://baomoi.com/nhip-kinh-cau-noi-lang-cham-ben-dong-song-hau-c55411727.epi), [Sài Gòn Giải Phóng](https://www.sggp.org.vn/sac-mau-chau-phong-300793.html).
- Bún cá Châu Đốc: [VnExpress](https://vnexpress.net/dam-da-bun-ca-chau-doc-2749807.html), [VnExpress](https://vnexpress.net/mon-ngon-dac-trung-cua-dat-an-giang-3143359.html).
- Canh chua cá linh bông điên điển: [VietnamPlus](https://www.vietnamplus.vn/khai-thac-loc-troi-bien-gia-tri-cua-mua-nuoc-noi-thanh-san-pham-du-lich-post1133088.vnp), [VnExpress](https://vnexpress.net/san-vat-mua-lu-mien-tay-2321871.html).
- Bánh bò thốt nốt: [VinWonders](https://vinwonders.com/vi/wonderpedia/news/banh-bo-thot-not-an-giang/), [Việt Nam News](https://vietnamnews.vn/life-style/1605586/palm-sugar-honeycomb-cake-a-specialty-of-an-giang.html).

### M9. Giúp người, tô màu, và soát lại toàn bộ game

**Điểm nhấn của game:** thế giới là một trang ký họa. Chỗ chưa tới chỉ có nét chì, và màu loang ra từ chính việc mình làm cho nơi đó: đi tới, nói chuyện, ăn một món, giúp một người, tìm ra góc vẽ. Người chơi luôn thấy phía trước còn chỗ chưa có màu, nên luôn có lý do đi tiếp.

**Vòng chơi:** gặp người hướng dẫn → được chỉ tới ba người đang cần giúp → làm việc thật bằng tay → họ chỉ chỗ ông từng ngồi vẽ → chụp cho khớp → màu loang ra → con dấu.

- [x] Thế giới tô màu, phần trăm đã lên màu cho mỗi nơi
- [x] Bản đồ Việt Nam cũng là nét chì: mỗi nơi, Hoàng Sa và Trường Sa lên màu theo những gì đã làm, có phần trăm cho cả nước
- [x] 54 việc ở 18 nơi, mỗi trang ký họa một việc: câu cá, cấy lúa, trồng cây, tưới hoa, hái cà phê, treo đèn lồng, phơi vải chàm, khâu nón, đánh chiêng, đục đá, quạt bếp, treo cây bẹo, tráng hủ tiếu, hái chôm chôm, gỡ ghẹ, đảo thùng nước mắm, câu mực, nướng bánh tráng, giao hàng, dắt dê, dọn bãi, quai búa, nhặt hạt dẻ, buộc cọn nước, kéo lưới rùng, chong đèn thanh long, gom ván, hái điên điển, thăm lợp, thắng đường thốt nốt
- [x] Câu cá có bốn bước: quăng, chờ phao chìm, giật đúng lúc, thu dây mà không để đứt; việc gõ nhịp canh kim vào giữa
- [x] Danh sách việc đang dở trên màn hình; cột sáng chỉ người cần gặp hoặc chỗ cần làm
- [ ] Hoạt ảnh, hiệu ứng, độ thật, độ nét, tương tác ở mọi điểm đến; tìm chỗ yếu rồi sửa

### M10. Mượt, có chuyện, sống động, chơi trên điện thoại

- [x] Mượt hơn: mặt đất vẽ sau cùng, lá xa thưa bớt, làm mềm cạnh ở nửa độ phân giải; máy yếu được nhớ một tuần. Cảnh nặng nhất từ khoảng 42 xuống 29 ms mỗi khung hình (Iris Xe, 1280×720, mức cao)
- [x] Lý do đi tiếp: 15 món quà gửi từ nơi này sang nơi khác, mỗi lần trao được một dòng trong thư ông, cuối cùng là một lá thư hồi âm
- [x] Trời và người theo giờ: chim ở cả 18 nơi, diều chiều ở Hạ Long, Nha Trang, Đà Nẵng, Huế, Phú Quốc; sáng sớm tập thể dục, trưa ngồi nghỉ, tối tụ lại trò chuyện; không ai hiện ra hay biến mất ngay trước mắt
- [x] Lối xuống sông Nho Quế là đường đất có bờ và đá kè
- [x] Điện thoại (giả lập Pixel 7, dọc và ngang): tràn màn hình khi bắt đầu, các thẻ nằm trọn trong màn hình, dòng nhắc không đè nhau, danh sách việc cuộn được
- [ ] Đo và chơi thử trên điện thoại thật (iPhone không cho trang web tràn màn hình)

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
| 2. Vùng cao | Sa Pa (Lào Cai); Mã Pí Lèng (Tuyên Quang, trước là Hà Giang); Bản Giốc (Cao Bằng) |
| 3. Miền Trung | Huế; Đà Nẵng; Hội An (Đà Nẵng, trước là Quảng Nam); Mũi Né (Lâm Đồng, trước là Bình Thuận) |
| 4. Tây Nguyên | Đà Lạt (Lâm Đồng); Buôn Ma Thuột (Đắk Lắk); Pleiku (Gia Lai) |
| 5. Miền Nam | TP. Hồ Chí Minh; Cái Răng (Cần Thơ); Trà Sư (An Giang); Phú Quốc (An Giang, trước là Kiên Giang) |

Pack 1 đang làm (M8). Các pack sau lên kế hoạch chi tiết khi tới lượt.

## 7. Nguồn đã dùng

- 34 tỉnh thành: [Báo Lâm Đồng](https://baolamdong.vn/danh-sach-34-tinh-thanh-cua-viet-nam-theo-vung-mien-394955.html)
- Export web của Godot: [Godot 4.4 docs](https://docs.godotengine.org/en/4.4/tutorials/export/exporting_for_web.html)
- Tháp Bà: [Nhân Dân](https://nhandan.vn/ocop/thap-ba-ponagar-di-san-ngan-nam-duoc-vinh-danh-di-tich-quoc-gia-dac-biet-post857184.html)
- Xương cá voi: [VinWonders](https://vinwonders.com/vi/wonderpedia/news/vien-hai-duong-hoc-nha-trang/)
- Cáp treo: [Wikipedia](https://en.wikipedia.org/wiki/Vinpearl_Cable_Car)
- Mixamo: [Adobe Community FAQ](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400)

Các số liệu địa danh lấy từ kết quả tìm kiếm, cần đọc lại nguồn gốc khi viết nội dung chính thức.
