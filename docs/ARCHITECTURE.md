# Kiến trúc kỹ thuật

## Stack

| Phần | Dùng | Ghi chú |
| :-- | :-- | :-- |
| Build | Vite, pnpm, TypeScript strict | SPA, không cần server |
| 3D | three, @react-three/fiber 9, drei 10 | Bắt đầu với `WebGLRenderer`; chưa dùng WebGPU |
| Vật lý | @dimforge/rapier3d-compat | Dùng trực tiếp, không qua @react-three/rapier: thế giới đứng yên nên chỉ cần hỏi "đi được tới đâu" và "camera có bị che không", và test chạy được không cần trình duyệt |
| Hậu kỳ | @react-three/postprocessing | Tắt được theo mức đồ họa |
| State | Zustand | Chỉ cho state thay đổi chậm |
| UI | React + Tailwind CSS 4 | HTML phủ lên canvas |
| Lưu trữ | Dexie (IndexedDB) | Save và ảnh chụp (Blob) |
| Asset | Blender → glTF Transform → `.glb` | Meshopt cho lưới, KTX2 cho texture |
| Test | Vitest, Playwright | |
| Deploy | Vercel | |

React Three Fiber 9.8.2 yêu cầu React `>=19 <19.4`; kiểm tra lại trước khi nâng React.

## Cấu trúc thư mục

Feature-Sliced Design: lớp trên chỉ import lớp dưới.

```text
src/
├── app/            # khởi động, provider, vòng lặp game
├── pages/          # menu, play
├── widgets/        # hud, journal, vietnam-map, region-nha-trang
├── features/       # move-player, interact, photo-mode, ride-cable-car,
│                   # time-of-day, dialogue, fast-travel, save-game
├── entities/       # player, landmark, npc, quest, fish
└── shared/         # ui, lib (toán, spline), config, assets
content/            # dữ liệu tĩnh: landmarks, dialogues, quests (vi, en)
assets-src/         # .blend và file gốc (Git LFS)
public/assets/      # .glb, .ktx2, âm thanh đã tối ưu
```

Mỗi điểm đến là một slice `widgets/region-*`, nạp bằng `import()` động. Thêm điểm đến không phải sửa hệ thống lõi.

## Quy tắc vòng lặp

1. Không `setState` mỗi frame. Vị trí, camera, cabin, cá được sửa qua ref trong `useFrame`.
2. Không tạo `Vector3`, `Quaternion`... mới trong `useFrame`; dùng lại biến tạm.
3. Logic (cabin, giờ trong ngày, so khớp ảnh) là hàm thuần không phụ thuộc React, để test bằng Vitest.
4. Có một đồng hồ game duy nhất. Photo Mode dừng đồng hồ này; camera tự do dùng thời gian thật.
5. Giới hạn `delta` để đổi tab rồi quay lại không làm nhân vật nhảy vị trí.

## Hệ thống cốt lõi

### Nội dung và tiến trình

```ts
interface Landmark {
  id: string
  destinationId: string   // 'nha-trang'
  provinceId: string      // 'khanh-hoa'
  name: LocalizedText
  description: LocalizedText
  sources: string[]
  sketch?: SketchShot
}

interface SketchShot {
  position: Vec3
  direction: Vec3
  fov: number
  positionTolerance: number  // mét
  angleTolerance: number     // độ
  timeWindow?: [number, number]
  sketchImage: string
  colorImage: string
}

interface SaveData {
  version: number
  discoveredLandmarkIds: string[]
  completedSketchIds: string[]
  collectedFoodIds: string[]
  questProgress: Record<string, number>
  gameTime: number
  lastSafePosition: { destinationId: string; position: Vec3 }
}
```

Save có `version` và hàm nâng cấp từng phiên bản. Ảnh nằm ở bảng riêng, không nhét vào save.

### Bản đồ và di chuyển

- `lib/terrain.ts` của mỗi vùng là một hàm độ cao. Lưới vẽ và lưới va chạm dùng chung một geometry nên chân luôn chạm đúng mặt đất. Công thức bờ biển và sông được lặp lại trong shader nước, sửa một nơi phải sửa cả hai.
- `lib/layout.ts` liệt kê khối greybox (`Block`). Danh sách này sinh ra cả hình (hai draw call) lẫn collider.
- `move-player/lib/walker.ts` là logic đi, chạy, nhảy thuần TypeScript, chia bước 1/60 giây để cao độ nhảy không phụ thuộc FPS.
- `test/nha-trang-walk.test.ts` cho một người chơi máy chạy hết các tuyến đường trên map thật. Sửa bố cục mà chặn lối đi thì test này báo.

### Tương tác

Vật thể đăng ký `{ id, position, radius, prompt, onInteract }`. Mỗi lần chỉ chọn một mục tiêu: trong bán kính, gần hướng nhìn nhất. UI chỉ cập nhật khi mục tiêu đổi.

### Nhận diện địa danh

Chỉ chạy khi bấm chụp:

1. Bounding box của địa danh có cắt frustum không.
2. Chiếu box lên màn hình, bỏ qua nếu quá nhỏ.
3. Raycast tới nhiều điểm mẫu; đạt nếu đủ tỷ lệ điểm không bị che.
4. Với góc phác thảo: so thêm vị trí, hướng, FOV và khung giờ. Gần đúng thì gợi ý ("lùi lại một chút") thay vì báo trượt.

Ảnh lấy bằng cách render rồi `canvas.toBlob()` ngay trong cùng lượt, không bật `preserveDrawingBuffer`.

### Cáp treo

Đường cáp là `CatmullRomCurve3` khép kín, vị trí lấy bằng `getPointAt(u)` (đều theo độ dài cung). Không cộng dồn `t` riêng cho từng cabin. Mọi cabin dùng chung một hàm tuần hoàn:

```text
u_i(time) = profile((time + i * T / 8) mod T)
```

`profile` chạy đều ngoài biển và chậm dần, dừng, tăng dần ở hai ga. Ví dụ mỗi chiều 68 giây và dừng 12 giây thì `T = 160` giây, cabin cách nhau 20 giây. Thời gian dừng luôn nhỏ hơn khoảng cách này nên hai cabin không chồng nhau. Test: tại mọi thời điểm, khoảng cách tối thiểu giữa hai cabin lớn hơn chiều dài cabin.

Khi lên cabin: tắt điều khiển và collider nhân vật, cho nhân vật bám theo cabin; khi xuống thì đặt ở điểm cố định trên sân ga. Nếu tải lại trang giữa chuyến thì trở về ga gần nhất.

### Nước, trời và cảnh nền

Dựng bằng `ShaderMaterial` và hình học sinh từ code, không tải model:

- **Nước:** vài sóng Gerstner cho hình dạng, normal cuộn cho gợn nhỏ, màu theo độ sâu, bọt ở mép bờ, phản chiếu màu trời và nắng. Không render lại cảnh để làm phản chiếu.
- **Trời và mây:** nướng ra texture nhỏ, chỉ cập nhật từng phần khi giờ thay đổi.
- **Đồi xa, rừng dừa:** heightmap và instancing.

### Tự điều chỉnh chất lượng

Theo dõi thời gian khung hình: trễ liên tục thì hạ tỷ lệ render từng nấc (thấp nhất 0,5), ổn định một lúc mới thử tăng lại và chờ lâu hơn nếu lần tăng trước thất bại. Bỏ qua khung hình khi tab vừa hiện lại. Khi đã chạm đáy mới tắt hậu kỳ, giảm bóng.

### Ngày đêm

Danh sách mốc `{ hour, sunColor, sunIntensity, fog, sky, exposure }`, nội suy vòng qua nửa đêm. Một `DirectionalLight` có bóng, đi theo người chơi. Đèn đường và đèn lồng dùng vật liệu emissive, chỉ vài đèn gần nhất là đèn thật.

### Đàn cá

Boids chạy CPU với `InstancedMesh`, khoảng 100–200 con, chỉ cập nhật khi người chơi ở khu E.

## Ngân sách hiệu năng

Đây là mục tiêu ban đầu, đo và chốt lại ở M1.

| Chỉ số | Laptop (Iris Xe) | Di động |
| :-- | :-- | :-- |
| FPS | 60 ở 1080p, DPR 1 | 30 |
| Draw call | ≤ 200 | ≤ 100 |
| Triangle nhìn thấy | ≤ 500 nghìn | ≤ 200 nghìn |
| Texture GPU | ≤ 256 MB | ≤ 128 MB |
| Tải để thấy menu | ≤ 2 MB | ≤ 2 MB |
| Tải để bắt đầu chơi | ≤ 15 MB | ≤ 10 MB |

Mỗi model: đồ vật nhỏ 200–1.000 tri, nhà 2.000–8.000, công trình biểu tượng 15.000–40.000 kèm LOD. Texture 1024, chỉ công trình biểu tượng dùng 2048. Đồ vật lặp lại dùng instancing.

## Đặc thù trình duyệt

- Âm thanh chỉ phát sau thao tác đầu tiên, nên có nút "Bắt đầu hành trình".
- Khóa chuột cần thao tác của người chơi, và `Esc` luôn thoát khóa. Game không có nguy hiểm nên không cần tạm dừng; trình duyệt từ chối khóa thì vẫn kéo chuột để xoay được.
- Mất WebGL context thì hiện thông báo và khôi phục từ save.
- Không có WebGL 2 thì hiện trang giải thích thay vì màn hình đen.
- Tạm dừng khi tab bị ẩn.

## Quy ước

- Commit tiếng Anh theo Conventional Commits, tách nhỏ theo từng phần.
- Thông số điều chỉnh được nằm trong `config` hoặc `content/`, không rải trong component.
- Mỗi task giao cho AI agent ghi rõ: mục tiêu, file được đụng tới, tiêu chí nghiệm thu, test cần có.
