# TÀI LIỆU THIẾT KẾ TỔNG THỂ (GDD & TDD SIÊU CHI TIẾT)
# DỰ ÁN: DẤU CHÂN CHỮ S (VIETNAM ODYSSEY 3D)

> **Phiên bản tài liệu:** v2.0 (Deep-Dive Agent-Ready Specification)
> **Thể loại:** 3D Exploration / Virtual Tourism / Cozy Open-Hub Adventure / Cultural Archive
> **Nền tảng mục tiêu:** PC (Windows/macOS), mở rộng Mobile (iOS/Android) & WebGL (Demo)
> **Đối tượng đọc tài liệu:** Game Director, 3D Artist, Technical Artist, Sound Designer, QA Engineer và **AI Coding Agents**.

---

## MỤC LỤC
1. Tầm nhìn sản phẩm & Giải pháp kiến trúc không gian
2. Cốt truyện, Thế giới quan & Hệ thống Tiến trình (Narrative & Progression)
3. Thiết kế Gameplay cốt lõi (Core Gameplay Loop & Mechanics)
4. Thiết kế chi tiết Map mẫu (Vertical Slice): Khánh Hòa – Nha Trang
5. Lộ trình 63 tỉnh thành theo cụm (Macro World Progression)
6. Kiến trúc kỹ thuật & Cấu trúc thư mục Unity URP (Agent Blueprint)
7. Pipeline Đồ họa 3D, Kiến trúc, Hoạt ảnh & Âm thanh
8. Hệ thống Kiểm thử (QA), Tối ưu hóa (Optimization) & Metrics
9. Lộ trình triển khai từng tuần (Sprint Breakdown: Tuần 1 – Tuần 12)
10. Chuẩn giao việc cho AI Agent (Prompt & Coding Standards)

---

## 1. TẦM NHÌN SẢN PHẨM & GIẢI PHÁP KIẾN TRÚC KHÔNG GIAN

### 1.1. Tuyên ngôn trải nghiệm (Experience Pillars)
1. **Chân thực về linh hồn, cô đọng về không gian:** Không sao chép tỷ lệ thực tế $1:1$ gây nhàm chán khi di chuyển hàng giờ. Thay vào đó, áp dụng kỹ thuật **Environmental Compression (Nén không gian nghệ thuật)** — đặt các địa danh biểu tượng cách nhau khoảng $150\text{ m} - 400\text{ m}$ ($1\text{ – }3$ phút đi bộ hoặc $30\text{ – }60$ giây đi phương tiện), đảm bảo **mỗi góc quay camera đều có một khung hình đẹp (Vista Point)**.
2. **Cozy & Không áp lực (Zero-Fail State):** Không có thanh máu, không có kẻ thù, không có Game Over. Người chơi tự do tận hưởng theo nhịp độ riêng.
3. **Tương tác văn hóa thực chất:** Mọi địa điểm không chỉ để "ngắm" mà phải có hành động gắn với đời sống thật (lên cáp treo, cho cá ăn, gõ chuông chùa, ngồi quán cóc uống cà phê, ăn hải sản, nghe đờn ca tài tử).

### 1.2. Giải pháp đồ họa: Stylized Semi-Realistic (Ghibli / Genshin-inspired)
* **Tỷ lệ kiến trúc:** $1\text{ Unity Unit} = 1\text{ meter}$. Chiều cao nhân vật chính $= 1.7\text{ m}$. Cửa ra vào cao $2.4\text{ m}$, rộng $1.2\text{ m}$.
* **Phong cách Texture:** Hand-painted kết hợp PBR nhẹ (Albedo, Normal, Roughness/Smoothness). Không dùng texture siêu thực $4\text{K}$ đại trà; chuẩn chung là $1024\times1024$ cho prop nhỏ và $2048\times2048$ cho công trình chính.
* **Ánh sáng (Lighting):** Dynamic Time-of-Day (Chu kỳ 24h trong game: $1\text{ ngày game} = 24\text{ phút thực tế}$, có thể tua nhanh tại điểm nghỉ/ghế đá). Gồm 4 preset chính:
  * *Bình minh ($05:30 - 07:00$):* Ánh sáng vàng cam nhạt, sương mù biển nhẹ.
  * *Trưa nắng ($11:00 - 14:00$):* Nắng xanh trong, độ tương phản cao, mặt nước biển lấp lánh màu ngọc lam.
  * *Hoàng hôn ($17:00 - 18:30$):* Golden Hour đỏ rực, lên đèn đường và đèn lồng.
  * *Ban đêm ($19:00 - 04:30$):* Ánh đèn đô thị, chợ đêm, vòng quay mặt trời phát sáng Bloom nhẹ.

---

## 2. CỐT TRUYỂN, THẾ GIỚI QUAN & HỆ THỐNG TIẾN TRÌNH

### 2.1. Nhân vật chính & Tiền đề (Premise)
* **Nhân vật:** **Minh** (hoặc **An** — người chơi chọn giới tính/trang phục ở đầu game), một nhiếp ảnh gia kiêm ký giả du lịch $23$ tuổi.
* **Vật phẩm cốt lõi:** **Cuốn Sổ Tay Di Sản (The Heritage Journal)** do ông nội — một họa sĩ kiến trúc từng đi dọc đất nước thập niên 1980 — để lại. Nhiều trang giấy trong sổ chỉ mới vẽ dở nét chì, ghi chú mờ nhạt và thiếu các con dấu mộc.
* **Mục tiêu cốt truyện:** Hành trình đi từ điểm xuất phát đến từng tỉnh thành, chụp lại các góc ảnh tương ứng với bản phác thảo của ông, trải nghiệm các nét văn hóa địa phương để **chuyển hóa trang vẽ nét chì thành tranh màu nước sống động** trong sổ tay.

### 2.2. Hai chế độ chơi song song
* **Story Journey (Hành trình di sản):** Có tuyến đường gợi ý, các nhiệm vụ nhỏ (Story Quests) ở từng tỉnh để mở khóa tem hộ chiếu đặc biệt (Golden Stamp) và cutscene kết thúc chương.
* **Free Roam Map (Bản đồ Việt Nam 3D):** Tại bất kỳ thời điểm nào, người chơi mở Bản đồ Chữ S (phím `M`), chọn bất kỳ tỉnh nào đã được phát hành để **Fast Travel** (kèm hoạt ảnh máy bay/tàu hỏa chuyển cảnh ngắn $3\text{ – }5$ giây).

---

## 3. THIẾT KẾ GAMEPLAY CỐT LÕI (CORE GAMEPLAY LOOP & MECHANICS)

### 3.1. Vòng lặp cốt lõi (Core Loop)
$$\text{Khám phá (Explore)} \rightarrow \text{Quan sát/Tìm điểm sáng (Discover)} \rightarrow \text{Tương tác/Trải nghiệm (Interact)} \rightarrow \text{Chụp ảnh/Ghi chép (Document)} \rightarrow \text{Nhận Tem & Mở khóa (Reward)}$$

### 3.2. Bộ điều khiển nhân vật (Player Controls & States)
| Phím (PC) | Hành động | Chi tiết kỹ thuật / Hoạt ảnh |
| :--- | :--- | :--- |
| `W A S D` | Di chuyển | Đi bộ ($2.2\text{ m/s}$), tự động xoay mượt theo hướng camera |
| `Shift` | Chạy nhanh | Chạy ($5.5\text{ m/s}$), tốn nhẹ stamina hoặc không giới hạn (Cozy) |
| `Space` | Nhảy | Độ cao nhảy $1.1\text{ m}$, hỗ trợ bước qua bậc thang tự động (Step Offset $0.35\text{ m}$) |
| `E` | Tương tác | Kích hoạt `IInteractable` gần nhất (hiện icon nổi trên vật thể) |
| `P` / `Tab` | Photo Mode | Đóng băng thời gian, điều khiển camera tự do, chỉnh tiêu cự, filter màu, chụp lưu vào Album |
| `M` | Bản đồ Việt Nam | Mở UI bản đồ 3D để Fast Travel hoặc xem tiến độ |
| `J` | Sổ Tay Di Sản | Xem danh sách địa danh, ảnh đã chụp, tem hộ chiếu, công thức ẩm thực |
| `1 - 4` | Biểu cảm (Emote) | Vẫy tay, ngồi xuống đất, tạo dáng chụp ảnh, giơ máy ảnh lên ngắm |

### 3.3. Hệ thống Photo Mode (Điểm nhấn giữ chân người chơi)
* Cho phép xoay góc nghiêng (Dutch Angle), chỉnh **Depth of Field (Xóa phông)**, chỉnh **Field of View ($20^\circ - 90^\circ$)**.
* Hệ thống **Smart Landmark Detection (Nhận diện địa danh):** Khi chụp, game bắn một loạt **Raycast / Frustum Check** để kiểm tra công trình biểu tượng có nằm trong khung hình không và không bị che khuất. Nếu đúng góc ông nội từng vẽ, hiện thông báo *"Góc ảnh di sản trùng khớp!"* và tự động mở khóa tranh màu nước.

---

## 4. THIẾT KẾ CHI TIẾT MAP MẪU (VERTICAL SLICE): KHÁNH HÒA – NHA TRANG

Map Nha Trang được thiết kế thành **1 Scene chính (`Scene_NhaTrang`)** chia làm **4 Phân khu (Sub-Zones)** nối liền nhau.

### Phân khu A: Bờ biển Trần Phú & Chợ Đêm (Spawn Point)
* **Không gian:** Đường đi bộ lát gạch sát bờ biển, hàng dừa cong vút (dùng SpeedTree/Blender có Wind Shader đung đưa theo gió), công viên có tượng/cột cờ, bãi cát trắng thoai thoải.
* **Tương tác:**
  * *Ghế đá bãi biển:* Nhấn `E` để ngồi nghỉ và tua thời gian (Sáng/Trưa/Hoàng hôn/Tối).
  * *Quầy ẩm thực (Bún chả cá, Nem nướng):* Nhấn `E` mở cutscene ngắn nhân vật cầm tô/cuốn nem ăn, cộng mục "Ẩm thực" vào Sổ tay.
  * *NPC Hướng dẫn viên / Bác ngư dân:* Hộp thoại kể chuyện về vịnh Nha Trang, giao quest *"Tìm 3 góc ảnh bình minh và biển đảo"*.

### Phân khu B: Viện Hải dương học (Khu tham quan trong nhà + ngoài trời)
* **Kiến trúc:** Tòa nhà mang nét kiến trúc Pháp cổ vàng nhạt, biển hiệu lớn phía trước, sân vườn cây xanh.
* **Bên trong (Indoor Sub-area):**
  * **Sảnh xương cá voi khổng lồ:** Model 3D bộ xương cá voi lưng gù dài $\sim 18\text{ m}$ treo giữa sảnh.
  * **Đường hầm thủy cung (Aquarium Tunnel):** Kính cong vòm $180^\circ$ với hiệu ứng **Caustics Shader** (ánh sáng xuyên qua mặt nước loang lổ trên sàn).
  * **Bể cá 3D:** Áp dụng thuật toán **Boids Algorithm** cho đàn cá nhỏ bơi tránh nhau và tránh vách kính; cá mập, rùa biển bơi theo đường Spline mượt mà.
* **Tương tác:** Đọc biển chú thích sinh vật biển (UI thẻ bài), chụp ảnh $5$ loài cá đặc trưng để hoàn thành bộ sưu tập Hải dương học.

### Phân khu C: Nhà ga & Tuyến Cáp treo vượt biển
* **Cơ chế kỹ thuật (Spline Transport System):**
  * Tuyến cáp treo dài mô phỏng (nén không gian thành $\sim 900\text{ m}$ trong game để chuyến đi kéo dài khoảng $60\text{ – }75$ giây — đủ để ngắm cảnh mà không bị chán).
  * Hệ thống gồm $12$ trụ tháp thép dựng trên biển và $8$ cabin di chuyển tuần hoàn dọc theo `SplineContainer`.
  * **Luồng lên cáp treo:** Người chơi đến bến đón $\rightarrow$ Nhấn `E` khi cabin chạy vào vùng dừng (Station Zone) $\rightarrow$ Cửa cabin mở (`Animator`) $\rightarrow$ Nhân vật bước vào làm con (`SetParent`) của cabin $\rightarrow$ Camera chuyển sang góc nhìn toàn cảnh $360^\circ$ $\rightarrow$ Hệ thống phát audio thuyết minh nhẹ nhàng.
* **Góc nhìn trên cao:** Nhìn xuống mặt biển có **Stylized Water Shader** (bọt sóng trắng, phản chiếu mây trời, hiệu ứng thuyền thúng/cano chạy để lại vệt nước phía dưới).

### Phân khu D: Đảo Hòn Tre (Khu vui chơi) & Tháp Bà Ponagar (Văn hóa)
* **Đảo Hòn Tre:** Quảng trường phong cách châu Âu, lâu đài màu sắc, **Vòng quay mặt trời (Sky Wheel)** quay liên tục (cho phép người chơi nhấn `E` vào khoang vòng quay để ngắm toàn vịnh từ độ cao $80\text{ m}$).
* **Tháp Bà Ponagar (bố trí ở mỏm đồi phía Bắc map):**
  * Quần thể tháp gạch nung Chăm Pa cổ, bậc thang đá rêu phong, cây sứ trắng rụng hoa (Particle System).
  * Hiệu ứng khói hương bay nghi ngút từ lư đồng, nhạc cụ trống Paranưng & kèn Saranai phát nhẹ theo khoảng cách (3D Spatial Audio).

---

## 5. LỘ TRÌNH 63 TỈNH THÀNH THEO CỤM (MACRO WORLD PROGRESSION)

Để tránh phân mảnh nguồn lực, $63$ tỉnh thành sẽ được phát hành theo **Season / Region Packs**:

| Giai đoạn | Khu vực | Các tỉnh/điểm nhấn ưu tiên | Điểm đặc trưng gameplay mới |
| :--- | :--- | :--- | :--- |
| **Vertical Slice** | Khánh Hòa | **Nha Trang** | Cáp treo, Thủy cung, Bãi biển, Tháp Chăm |
| **Pack 1 (Miền Bắc)** | Thủ đô & Đông Bắc | Hà Nội (Hồ Gươm, Phố cổ), Quảng Ninh (Vịnh Hạ Long), Ninh Bình (Tràng An) | Đi du thuyền, chèo thuyền nan qua hang động |
| **Pack 2 (Tây Bắc)** | Vùng núi cao | Lào Cai (Sa Pa - Fansipan), Hà Giang (Đèo Mã Pí Lèng) | Điều khiển xe máy leo đèo, sương mù dày, tuyết rơi |
| **Pack 3 (Miền Trung)** | Con đường Di sản | Huế (Đại Nội), Đà Nẵng (Cầu Rồng), Hội An (Phố cổ) | Thả hoa đăng trên sông Hoài, đi xích lô |
| **Pack 4 (Tây Nguyên)** | Cao nguyên | Lâm Đồng (Đà Lạt), Đắk Lắk | Săn mây sáng sớm, uống cà phê đồi thông, cồng chiêng |
| **Pack 5 (Miền Nam)** | Đô thị & Sông nước | TP. Hồ Chí Minh, Cần Thơ (Chợ nổi Cái Răng), Kiên Giang (Phú Quốc) | Đi ghe xuồng mua trái cây trên sông, ngắm hoàng hôn biển Tây |

---

## 6. KIẾN TRÚC KỸ THUẬT & CẤU TRÚC THƯ MỤC UNITY URP

### 6.1. Cấu trúc thư mục chuẩn (`Assets/_Project/`)
```text
Assets/_Project/
├── Art/
│   ├── Characters/          # Model nhân vật chính, NPC, Animator Controllers
│   ├── Environments/        # Materials, Shaders (Water, Wind, Caustics), Terrain
│   └── Props/               # Ghế đá, quầy hàng, thuyền, cây cối
├── Audio/
│   ├── BGM/                 # Nhạc nền theo từng vùng miền
│   ├── SFX/                 # Bước chân trên cát/đá/gỗ, tiếng chụp ảnh, cửa cáp treo
│   └── Ambience/            # Sóng biển, gió, chợ đêm, tiếng chim
├── Prefabs/
│   ├── Core/                # GameManager, AudioManager, UIManager
│   ├── Player/              # Player_Prefab (CharacterController + Cinemachine)
│   └── Interactables/       # Bench, FoodStall, InfoBoard, PhotoSpot
├── Scenes/
│   ├── 00_Bootstrap.unity   # Scene khởi động, load Core managers
│   ├── 01_MainMenu.unity    # Màn hình chính + Bản đồ Việt Nam 3D
│   └── Provinces/
│       └── Scene_NhaTrang.unity
├── Scripts/
│   ├── Core/                # GameManager.cs, SaveSystem.cs, SceneLoader.cs
│   ├── Interfaces/          # IInteractable.cs, IPhotoTarget.cs
│   ├── Player/              # PlayerMovement.cs, PlayerInteraction.cs, PhotoModeController.cs
│   ├── Transport/           # SplineVehicle.cs, CableCarStation.cs
│   ├── Wildlife/            # BoidManager.cs, FishAgent.cs
│   └── UI/                  # JournalUI.cs, DialogueUI.cs, MapUI.cs
└── ScriptableObjects/
    ├── Landmarks/           # Dữ liệu từng địa danh (Tên, Mô tả, Ảnh mẫu, ID)
    └── Dialogues/           # Dữ liệu hội thoại NPC
```

### 6.2. Thiết kế các Interface & Class cốt lõi
* **`IInteractable`:** Mọi vật thể tương tác được đều kế thừa:
  * `string GetPromptText()` (VD: *"Nhấn E để lên Cáp treo"*)
  * `void Interact(GameObject interactor)`
* **`LandmarkData` (ScriptableObject):** Chứa `landmarkID`, `provinceID`, `displayName`, `historicalInfo`, `sketchSprite` (tranh nét chì), `colorSprite` (tranh màu nước sau khi chụp), `isDiscovered`.
* **`SaveData` (JSON serialization lưu vào `Application.persistentDataPath`):** Lưu danh sách `unlockedProvinces`, `discoveredLandmarks`, `collectedFoods`, `capturedPhotoPaths` và tọa độ cuối cùng của người chơi.

---

## 7. PIPELINE ĐỒ HỌA 3D, KIẾN TRÚC, HOẠT ẢNH & ÂM THANH

### 7.1. Quy trình dựng hình 3D (Blender $\rightarrow$ Unity)
1. **Blockout (Greybox):** Dựng khối hình hộp đúng tỉ lệ ngay trong Unity bằng `ProBuilder` để test đường đi và góc nhìn trước.
2. **Modeling trong Blender:** Áp dụng quy tắc **Clean Topology** (chỉ dùng quad/tri sạch), giới hạn polygon:
   * Đạo cụ nhỏ (ghế, tô bún, đèn lồng): $200 - 1,000\text{ tris}$.
   * Nhà dân / quầy hàng: $2,000 - 8,000\text{ tris}$.
   * Công trình biểu tượng (Tháp Bà, Cổng Viện Hải dương học): $15,000 - 40,000\text{ tris}$.
3. **Export:** Xuất file `.fbx`, bật *Apply Transform*, trục Forward là `-Z` hoặc `Y Up` đồng bộ chuẩn Unity.

### 7.2. Hệ thống Hoạt ảnh (Animation State Machine)
* **Nguồn Animation:** Lấy chuyển động cơ bản từ **Mixamo** (`Idle`, `Walk`, `Run`, `Jump`, `Sit`, `Wave`, `TakePhoto`) sau đó tinh chỉnh lại trong Blender/Unity Animator.
* **Animator Layers:**
  * *Base Layer:* Di chuyển toàn thân (Blend Tree dựa trên `Speed`).
  * *Upper Body Layer (Avatar Mask):* Cho phép nhân vật **vừa đi bộ vừa giơ máy ảnh** hoặc **vẫy tay** mà chân vẫn bước bình thường.

---

## 8. HỆ THỐNG KIỂM THỬ (QA), TỐI ƯU HÓA (OPTIMIZATION) & METRICS

### 8.1. Chỉ tiêu hiệu năng bắt buộc (Performance Budgets)
* **PC tầm trung (GTX 1650 / Intel i5):** Ổn định $\ge 60\text{ FPS}$ ở độ phân giải $1080\text{p}$.
* **Draw Calls (Batches):** Duy trì dưới $1,500$ batches (sử dụng GPU Instancing cho cây cối/cỏ và Static Batching cho nhà cửa).
* **RAM sử dụng:** Dưới $3\text{ GB}$ khi chạy map Nha Trang.

### 8.2. Kỹ thuật tối ưu áp dụng
* **Occlusion Culling:** Không render các vật thể nằm phía sau tòa nhà hoặc đồi núi.
* **LOD Group (Level of Detail):**
  * `LOD0` ($0\text{ – }30\text{ m}$): $100\%$ chi tiết.
  * `LOD1` ($30\text{ – }80\text{ m}$): Giảm $50\%$ lưới.
  * `LOD2` ($80\text{ m+}$): Khối đơn giản hoặc Billboard (đối với cây).
* **Object Pooling:** Áp dụng cho bọt sóng, đàn cá, cánh hoa rơi và hiệu ứng UI nổi.

### 8.3. Danh sách kiểm thử (QA Checklist)
* [ ] Không có khe hở (seam/gap) nào trên địa hình khiến nhân vật rơi xuống vực vô tận.
* [ ] Va chạm (Collider) của cửa kính, lan can, bến cáp treo khớp chính xác với hình ảnh 3D.
* [ ] Chuyển scene `Additive Loading` không làm treo màn hình quá $0.5$ giây (phải có thanh Loading mượt).
* [ ] Kiểm tra độ chính xác lịch sử & chính tả tiếng Việt/Anh của toàn bộ thông tin địa danh.

---

## 9. LỘ TRÌNH TRIỂN KHAI TỪNG TUẦN (SPRINT BREAKDOWN: TUẦN 1 – TUẦN 12)

* **Tuần 1:** Khởi tạo dự án Unity URP, cấu hình Git + Git LFS, thiết lập `00_Bootstrap`, viết `GameManager`, `SaveSystem`.
* **Tuần 2:** Hoàn thiện `PlayerMovement`, `Cinemachine` camera, `PlayerInteraction` và `IInteractable`.
* **Tuần 3:** Xây dựng `PhotoModeController` (chụp ảnh, lưu file PNG, nhận diện địa danh bằng Raycast) và UI `JournalUI` cơ bản.
* **Tuần 4:** Dựng Greybox toàn bộ 4 phân khu của map **Nha Trang** bằng ProBuilder. Test cảm giác khoảng cách và góc nhìn.
* **Tuần 5:** Lập trình hệ thống **Cáp treo vượt biển** (`SplineVehicle` + `CableCarStation`) và **Vòng quay mặt trời**.
* **Tuần 6:** Lập trình **Boids Algorithm** cho đàn cá tại Viện Hải dương học + Shader nước biển & Caustics.
* **Tuần 7 – 8:** Thay thế toàn bộ khối Greybox bằng model 3D chính thức từ Blender (Tháp Bà, Viện Hải dương học, nhà cửa, cây dừa).
* **Tuần 9:** Tích hợp hệ thống **Time-of-Day** (Sáng/Trưa/Hoàng hôn/Đêm), Post-Processing (Bloom, Color Grading) và Particle Systems.
* **Tuần 10:** Tích hợp âm thanh 3D (Sóng biển, nhạc cụ dân tộc, SFX bước chân, lồng tiếng thuyết minh mẫu).
* **Tuần 11:** Bake ánh sáng (Lightmap), Bake Occlusion Culling, tối ưu LOD và sửa lỗi va chạm/bug.
* **Tuần 12:** Đóng gói bản build Demo **Vertical Slice: Nha Trang**, tổ chức Playtest và thu thập feedback để bắt đầu **Pack 1 (Hà Nội)**.

---

## 10. CHUẨN GIAO VIỆC CHO AI AGENT (PROMPT & CODING STANDARDS)

Khi yêu cầu AI Agent viết code hoặc thiết kế bất kỳ module nào trong dự án này, hãy tuân thủ cấu trúc chuẩn:

1. **Nguyên tắc Single Responsibility:** Mỗi file C# chỉ làm đúng 1 nhiệm vụ rõ ràng (tách biệt hoàn toàn Logic và UI).
2. **Không hardcode dữ liệu:** Mọi thông số (tốc độ đi bộ, thời gian cáp treo, tên địa danh) phải để `[SerializeField]` hoặc đọc từ `ScriptableObject`.
3. **Mẫu Prompt giao việc chuẩn:**
   > *"Dự án: Dấu Chân Chữ S (Unity URP, C#).*
   > *Module: `Assets/_Project/Scripts/Transport/CableCarStation.cs`.*
   > *Nhiệm vụ: Viết script quản lý trạm đón cáp treo, implement `IInteractable`. Khi cabin chạy vào trigger `StationZone`, mở cửa cabin bằng `Animator.SetBool("IsOpen", true)` và cho phép người chơi nhấn `E` để bước vào (SetParent) hoặc bước ra.*
   > *Ràng buộc: Sử dụng New Input System, có xử lý null check và comment giải thích từng hàm bằng tiếng Việt."*