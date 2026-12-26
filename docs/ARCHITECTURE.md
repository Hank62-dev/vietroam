# Kiến trúc kỹ thuật

## Stack

| Phần | Dùng | Ghi chú |
| :-- | :-- | :-- |
| Build | Vite, pnpm, TypeScript strict | SPA, không cần server |
| 3D | three, @react-three/fiber 9, drei 10 | Bắt đầu với `WebGLRenderer`; chưa dùng WebGPU |
| Vật lý | @dimforge/rapier3d-compat | Dùng trực tiếp, không qua @react-three/rapier: thế giới đứng yên nên chỉ cần hỏi "đi được tới đâu" và "camera có bị che không", và test chạy được không cần trình duyệt |
| Hậu kỳ | Shader tự viết (`shared/lib/post.ts`) | Chỉ dùng trong Photo Mode và khi vẽ tranh cho sổ tay |
| State | Zustand | Chỉ cho state thay đổi chậm |
| UI | React + Tailwind CSS 4 | HTML phủ lên canvas |
| Lưu trữ | Dexie (IndexedDB) | Save và ảnh chụp (Blob) |
| Model, âm thanh | Sinh từ code | `shared/lib/mesh-kit.ts` và WebAudio; không có file nào phải tải |
| Test | Vitest, Playwright | |
| Deploy | Vercel | |

React Three Fiber 9.8.2 yêu cầu React `>=19 <19.4`; kiểm tra lại trước khi nâng React.

## Cấu trúc thư mục

Feature-Sliced Design: lớp trên chỉ import lớp dưới.

```text
src/
├── app/            # khởi động, provider, vòng lặp game
├── pages/          # play: nối các feature thành luồng chơi
├── widgets/        # play-hud, journal, info-card, vietnam-map, title-screen, settings-panel, intro, bag, region-*
├── features/       # move-player, interact, photo-mode, draw-sketches,
│                   # adapt-resolution, ride-cable-car, ride-boat, locals, camp, converse, rest, soundscape
├── entities/       # player, physics, session, interactable, landmark,
│                   # sketch, photo, progress, npc, character, quest, food, cable-car, time-of-day, settings
└── shared/         # ui, lib (toán, lưới, âm thanh, phím), i18n, config
```

Mỗi điểm đến là một slice `widgets/region-*`, nạp bằng `import()` động. `pages/play/region.ts` khai báo mỗi điểm đến phải có gì (`Region`) và nơi nào đã mở (`REGIONS`). Mỗi lần mở trang chỉ có một điểm đến: đi nơi khác là nạp lại trang, để điện thoại không phải giữ cảnh cũ trong bộ nhớ.

`shared/nature` là phần thiên nhiên dùng chung: trời, biển, ánh sáng, cây, đá, bề mặt. Trước khi vẽ, mỗi vùng gọi `setPlace()` (`lib/place.ts`) để cho biết bờ biển ở đâu, nước màu gì, sương dày cỡ nào; các shader chèn những đoạn đó lúc biên dịch.

### Đoạn mở đầu

`widgets/intro` có ba phần. `Loft` chiếu mười một cảnh ghi trong `shots.ts`: hai đoạn phim và các bức tranh dựng sẵn bằng Blender (`scripts/assets/intro.py`, đóng gói bằng `build-intro.mjs`), tranh có kèm bản đồ độ sâu nên nhìn như máy quay đang di chuyển, chữ của ông hiện ra theo thứ tự nét viết. Mỗi cảnh dài một số nốt móc đơn để chỗ cắt rơi đúng nhịp nhạc (`score.ts`). Máy không phát được phim thì hiện khung cuối của nó; điện thoại dọc có khung nhìn riêng (`tall`). Người chơi tự phủi bụi bìa sổ. `pages/play/ui/ArrivalCamera` bay qua cảnh thật theo `arrival` của vùng, trong lúc An đọc rồi gấp bản đồ; nửa đầu có đủ màu, rồi màu rút đi và chỉ còn nét chì. `Arrival` là logo trên trời và nút bỏ qua. Người đã chơi rồi xem lại được từ màn đầu. Thêm `?debug` vào địa chỉ thì bỏ qua đoạn này, `?debug&intro` thì chiếu.

Từ điểm đến khác bay sang thì cũng có đoạn bay này, với tên nơi vừa tới thay cho logo.

Phim được chép từng khung lên card đồ họa. Có trình duyệt quên lật khung hình, nên `film.ts` so khung đầu tiên với bản do trang tự vẽ rồi mới quyết định có xoay lại không.

### Kiểm thử không có card đồ họa

Máy của GitHub phải tự vẽ hình bằng CPU, mỗi hình ở bãi biển mất khoảng mười giây. Vì vậy test ở đó mở game với `?debug&rest=600` (`shared/lib/pace.ts`): chỉ vẽ hai hình đầu và các tấm ảnh người chơi chụp, còn game vẫn chạy đủ tốc độ. Chạy `SOFTWARE=1 pnpm test:e2e` để thử điều kiện này trên máy mình.

## Quy tắc vòng lặp

1. Không `setState` mỗi frame. Vị trí, camera, cabin, cá được sửa qua ref trong `useFrame`.
2. Không tạo `Vector3`, `Quaternion`... mới trong `useFrame`; dùng lại biến tạm.
3. Logic (cabin, giờ trong ngày, so khớp ảnh) là hàm thuần không phụ thuộc React, để test bằng Vitest.
4. Có một đồng hồ game duy nhất. Photo Mode dừng đồng hồ này; camera tự do dùng thời gian thật.
5. Giới hạn `delta` để đổi tab rồi quay lại không làm nhân vật nhảy vị trí.

## Hệ thống cốt lõi

### Nội dung và tiến trình

- `Landmark` (`entities/landmark`): tên, mô tả, nguồn, và hộp bao dùng để nhận diện trong ảnh. Câu nào về lịch sử cũng phải có nguồn đã mở ra đọc.
- `Sketch` (`entities/sketch`): chỗ đứng, tư thế máy ảnh (`shot`), lời ông viết ở mặt trước và mặt sau.
- `SaveData` (`entities/progress`): `version`, đã có sổ chưa, địa danh và trang ký họa đã xong, chỗ đứng khô ráo gần nhất, người đã gặp, món đã ăn, con dấu, khu đã tới và giờ trong game. `readSave` nhận dữ liệu bất kỳ và giữ lại mọi phần đọc được, nên save cũ hoặc hỏng không làm sập game. Thêm trường thì tăng `version` và nâng cấp ở đây.
- Ảnh nằm ở bảng IndexedDB riêng. Trình duyệt không cho lưu thì game vẫn chạy và sổ tay hiện cảnh báo. Save không đọc được thì không bao giờ bị ghi đè.

Dữ liệu của một điểm đến gom trong `widgets/region-*/lib/region.ts`.

### Hai ngôn ngữ

Câu tiếng Việt trong code cũng là khóa: `t('Còn {0} địa danh chưa có trong sổ.', n)`. `shared/i18n/en.ts` ghi câu đó thành gì trong tiếng Anh và chỉ được tải khi người chơi chọn English. `main.tsx` nạp ngôn ngữ trước rồi mới nạp phần còn lại, nên hằng số ở đầu file cũng dùng `t()` được; đổi ngôn ngữ thì trang tải lại. `test/i18n.test.ts` đọc toàn bộ mã nguồn và báo câu nào quên bọc `t()`, thiếu bản dịch hoặc thừa trong từ điển. Biển hiệu ngoài phố và địa danh trên bản đồ giữ nguyên tiếng Việt.

### Cài đặt

`entities/settings` lưu trong `localStorage`, tách khỏi save: ngôn ngữ, đồ họa, âm lượng, cỡ chữ, giảm chuyển động, độ nhạy, phím. Phím đi qua tên hành động (`shared/lib/bindings.ts`), không so mã phím trực tiếp. Tệp lưu xuất ra chỉ có tiến trình, không có ảnh.

### Bản đồ và di chuyển

- `lib/terrain.ts` của mỗi vùng là một hàm độ cao. Lưới vẽ và lưới va chạm dùng chung một geometry nên chân luôn chạm đúng mặt đất. Công thức bờ biển và sông được lặp lại trong shader nước, sửa một nơi phải sửa cả hai.
- `lib/layout.ts` liệt kê các khối va chạm (`Block`), kèm loại mặt nền để chọn tiếng bước chân. Hình nhìn thấy nằm ở `models/*` và được ghép trong `lib/scenery.ts`.
- `move-player/lib/walker.ts` là logic đi, chạy, nhảy thuần TypeScript, chia bước 1/60 giây để cao độ nhảy không phụ thuộc FPS.
- `test/nha-trang-walk.test.ts` cho một người chơi máy chạy hết các tuyến đường trên map thật. Sửa bố cục mà chặn lối đi thì test này báo.

### Trạng thái phiên chơi

`entities/session` giữ người chơi đang làm gì: `walk`, `photo`, `journal`, `reading`, `talking`, `tasting` hoặc `resting`. Đi lại chỉ chạy ở `walk`; `photo` dừng đồng hồ game. `pages/play/model.ts` là nơi duy nhất nối các feature với nhau (chụp xong thì ghi sổ, khớp tranh thì mở sổ).

### Quest và hội thoại

`questStep` suy ra bước hiện tại từ save, không lưu bước riêng nên không thể lệch nhau: tìm sổ → gặp bác Tư → ba góc vẽ → quay lại → xong. HUD, cột sáng và lời thoại đều đọc từ đây. Mỗi `Npc` có hàm `lines(save)` trả về danh sách câu; câu trả lời của người chơi có thể rẽ sang danh sách khác.

### Việc giúp người
`entities/task` giữ một việc (`Task`): ai nhờ, dẫn tới trang ký họa nào, làm gì (`craft`), ở những chỗ nào (`at`). Tiến độ nằm trong save: `tasks` là một bit cho mỗi chỗ đã làm, `doneTaskIds` là việc đã xong. Trạng thái (`new`, `active`, `ready`, `done`) luôn tính ra từ đó. Trang nào đã tô màu thì coi như việc của nó đã xong, để save cũ không mất gì.

- Mỗi nơi khai báo việc trong `tasks.ts` cạnh `plan.ts`, một việc cho mỗi trang ký họa. `test/tasks.test.ts` và `test/journey.ts` kiểm tra đủ việc, chỗ làm đứng được, và có nước trước mặt người câu cá.
- `pages/play/favours.ts` nối việc với cuộc chơi: lời thoại, mục tiêu, cột sáng, khóa góc vẽ, và chuỗi động tác (`MOVES`), ví dụ trồng cây là cuốc, đặt cây rồi tưới.
- `features/do-task` vẽ đồ vật trước và sau khi làm, con dê đi theo dấu chân, dây câu, và bảng kỹ năng cho câu cá và gõ nhịp. `skill.ts` chạy theo đồng hồ game.
- Động tác tay viết trong `entities/character/figure.ts`: hai tay với tới đúng chỗ (IK), người tự bước tới vừa tầm (`Deed.at`).
- `?debug&helped` coi như mọi việc đã xong, để thử thẳng góc vẽ.

### Thế giới tô màu
Nơi nào chưa tới là tranh chì, tới rồi mới lên màu. `entities/paint` giữ một lưới 128 × 128 ô trên mặt đất và một lượt vẽ biến hình thành nét chì; `pages/play/paint.ts` quyết định việc nào làm màu loang tới đâu. Lưới lưu trong save (`painted`). Tắt được trong cài đặt.

### Mặt lát và mép trang
Tấm lát, thảm và bậc thềm sát đất chỉ là hình vẽ. `character-world.ts` có `lift(feet)` để nâng hình người lên đúng mặt lát mà không đụng tới vật lý; `move()` giữ người chơi trong `edge`, mép của trang vẽ.

Sàn cao thì phải cứng thật. `floorsOf()` trong `shared/nature/lib/paving.ts` đi qua mọi khối đã vẽ, tự tìm sàn gỗ, cầu tàu, nền nhà rồi dựng mặt đứng cho chúng, thêm vách ẩn ở mép và dốc ẩn ở mép thấp. Chỗ nào khối va chạm hay cầu thang đã đỡ thì bỏ qua. `test/firm-ground.ts` thả người xuống các sàn của từng nơi và báo nếu ai lún.

### Nhân vật

`entities/character` chạy người Rocketbox đã đóng gói trong `assets/`: mỗi người có ba mức chi tiết và dùng chung một tập chuyển động. `figure.ts` trộn chuyển động, đặt tay chân theo việc đang làm (chèo, cuốc, chặt, câu, nằm võng, kể chuyện, vẫy, cúi chào) và đổi màu vải ngay trong shader.

Trang phục vùng miền là các thân `local-*` do `scripts/assets/locals.py` may. Vải của chúng màu xám có nếp gấp, đánh dấu hồng tím cho áo và xanh ngọc cho quần, nên một bộ nhuộm được mọi màu qua `Look.shirt` và `Look.trousers`. `inDress()` trong `features/locals/folk.ts` cho một phần người qua lại mặc đồ của vùng đó. Thân chỉ tải khi có người mặc.

### Tương tác

Mỗi thứ dùng được là một `Interactable { id, position, radius, prompt, action }`. `pickTarget` chọn một mục tiêu: trong bán kính, ưu tiên hướng đang nhìn. UI chỉ cập nhật khi mục tiêu đổi. Nút nhắc cũng là nút chạm trên điện thoại.

### Photo Mode

Máy ảnh riêng, rời mắt nhân vật tối đa 4 m và không xuyên tường. Cảnh vẽ vào render target kèm depth, rồi một lượt hậu kỳ lo xóa phông (lấy nét vào giữa khung), tone mapping và bộ lọc. Khung ngắm và ảnh chụp dùng chung lượt này nên ảnh ra đúng như lúc ngắm. Đọc pixel bằng `readRenderTargetPixelsAsync` để không khựng hình.

Khi bấm chụp:

1. **Địa danh:** `shareInView` lấy 27 điểm trong hộp bao, đếm điểm nằm trong khung và không bị vật khác che (raycast). Từ 30% trở lên thì ghi vào sổ; quá nhỏ trong khung thì bỏ qua.
2. **Góc vẽ:** `judgeShot` so vị trí, hướng, độ zoom, độ nghiêng. Chưa khớp thì trả về một câu chỉ dẫn duy nhất, việc cần sửa trước nói trước. Câu này hiện ngay lúc ngắm.

### Tranh trong sổ tay

`features/draw-sketches` vẽ cảnh từ đúng góc của từng `Sketch` ngay sau khi màn đầu hiện ra, rồi biến thành tranh chì và tranh màu nước bằng shader. Không có file tranh nào phải tải. Nhóm tên `LAYER.modern` bị ẩn trong tranh chì; nhóm `LAYER.guides` và nhân vật không bao giờ vào tranh.

### Cáp treo

Đường cáp là `CatmullRomCurve3` khép kín, vị trí lấy bằng `getPointAt(u)` (đều theo độ dài cung). Không cộng dồn `t` riêng cho từng cabin. Mọi cabin dùng chung một hàm tuần hoàn:

```text
u_i(time) = profile((time + i * T / 8) mod T)
```

`profile` chạy đều ngoài biển và chậm dần, dừng, tăng dần ở hai ga. Ví dụ mỗi chiều 68 giây và dừng 12 giây thì `T = 160` giây, cabin cách nhau 20 giây. Thời gian dừng luôn nhỏ hơn khoảng cách này nên hai cabin không chồng nhau. Test: tại mọi thời điểm, khoảng cách tối thiểu giữa hai cabin lớn hơn chiều dài cabin.

Bấm lên cáp là đứng đợi, cabin kế tiếp dừng thì tự lên. Trong cabin, `playerView.carrier` chỉ vào sàn cabin và nhân vật bám theo điểm đó, không đi lại; mặc định nhìn từ mắt mình, cuộn chuột để nhìn từ ngoài. Tới ga thì hiện nút xuống, hoặc ngồi tiếp để quay về. Rời game giữa chuyến thì trở lại sân ga lúc lên.

### Nước, trời và cảnh nền

Dựng bằng `ShaderMaterial` và hình học sinh từ code, không tải model:

- **Nước:** vài sóng Gerstner cho hình dạng, normal cuộn cho gợn nhỏ, màu theo độ sâu, bọt ở mép bờ, phản chiếu màu trời và nắng. Không render lại cảnh để làm phản chiếu.
- **Trời và mây:** một shader cho cả bầu trời, có sao, mặt trăng và mây đổi màu theo giờ.
- **Đồi xa, rừng dừa:** heightmap và instancing.

### Model và mức chi tiết

Mỗi file trong `models/` trả về một lưới gộp có màu theo đỉnh; `surfaceMaterial` thêm vân gạch, gỗ, đá bằng shader. `withDetail` tạo `THREE.LOD` nên máy ảnh nào cũng tự chọn bản gần hay bản xa. Địa hình và công trình dài được cắt thành dải để phần ngoài khung hình không phải vẽ. Mức "Nhẹ máy" dùng lưới biển, địa hình và rừng thưa hơn.

### Âm thanh

`shared/lib/sound` là bàn trộn WebAudio có bộ chặn đỉnh; `features/soundscape` lo tiếng sóng, gió, chợ đêm, bước chân và nhạc nền. Mỗi vùng khai báo `sounds` để cho biết chỗ nào gần nước, chỗ nào đông người.

### Màn hình chờ

Màn tải là một trang sổ của ông, nằm thẳng trong `index.html` nên hiện ra trước khi code game tải về. Tranh bút chì loang dần thành màu theo phần trăm; `shared/ui/loader.ts` đổi chữ và phần trăm. Chỉ `transform` và `opacity` chuyển động, vì trình duyệt tự chạy hai thứ đó được khi trang đang bận. Phần trăm là việc thật (tải code, dựng cảnh, dịch shader, chép ảnh lên card), không phải đồng hồ giả. Vào chơi mà nhân vật chưa có mặt thì chỉ hiện một dòng chữ ở mép dưới.

Tranh của mỗi nơi là `public/covers/<id>-pencil.webp` và `-colour.webp`, vẽ bằng chính cảnh trong game: chạy `pnpm dev` rồi `node scripts/draw-covers.mjs <id>`. Mở một điểm đến mới thì phải vẽ thêm, có test nhắc.

Không để máy đứng khựng lúc tải:

- Shader được dịch ở phía sau. Ai dùng một shader chưa dịch xong thì cả trình duyệt đứng chờ, có khi vài giây. Vì vậy mọi pass đều có `ask()`, và `Picture` chỉ vẽ sau `shadersReady()`.
- Việc nặng chia nhỏ theo khung hình: `useGradually` dựng từng phần của cảnh, `Unhurried` để React dựng từng nhóm, ảnh được chép lên card mỗi khung một tấm, và 14 khung đầu vẽ mỗi khung vài món (không ai thấy).
- `hold()` trong `shared/lib/readiness.ts` báo còn thứ phải chờ. Quá 15 giây thì vẫn mở cảnh.

`playerView.safe` là `null` cho tới khi nhân vật thật sự đứng trong map; không được lưu chỗ đứng trước lúc đó.

### Lúc không cần vẽ

Mở sổ tay thì cảnh phía sau đứng yên và không vẽ lại (`StillWorld`), đỡ tốn pin và giúp máy yếu lật trang mượt.

### Tự điều chỉnh chất lượng

Theo dõi thời gian khung hình: trễ liên tục thì hạ tỷ lệ render từng nấc (thấp nhất 0,5), ổn định một lúc mới thử tăng lại và chờ lâu hơn nếu lần tăng trước thất bại. Bỏ qua khung hình khi tab vừa hiện lại và những khung hình trễ đơn lẻ (lúc lưu ảnh chẳng hạn). Chạm đáy mà vẫn trễ, hoặc hạ hai nấc mà không nhanh hơn, thì đồ họa đang để "Tự chọn" chuyển sang mức "Nhẹ máy". Điện thoại dùng "Nhẹ máy" ngay từ đầu.

### Ngày đêm

Một giờ game dài một phút. `daylight.ts` là danh sách mốc giờ, nội suy vòng qua nửa đêm. Một `DirectionalLight` có bóng đi theo người chơi: ban ngày là mặt trời, ban đêm là mặt trăng. Đèn lồng tự sáng, chỉ vài đèn là đèn thật. Tranh trong sổ được vẽ với ánh sáng lúc ông ngồi vẽ (`lightForDrawing`), và chỉ khớp khi chụp đúng khung giờ của tranh.

### Đàn cá

Boids chạy CPU với `InstancedMesh`, khoảng 100–200 con, chỉ cập nhật khi người chơi ở khu E.

## Ngân sách hiệu năng

Cột di động là mục tiêu, chưa đo trên máy thật.

| Chỉ số | Laptop (Iris Xe) | Di động |
| :-- | :-- | :-- |
| FPS | 60 ở 1080p, DPR 1 | 30 |
| Draw call | ≤ 200 | ≤ 100 |
| Triangle nhìn thấy | ≤ 500 nghìn | ≤ 200 nghìn |
| Tải để thấy menu | ≤ 2 MB | ≤ 2 MB |
| Tải để bắt đầu chơi | ≤ 4 MB | ≤ 4 MB |
| Tất cả của Nha Trang, tải dần trong lúc chơi | ≤ 20 MB | ≤ 20 MB |

Hiện màn đầu tải 0,7 MB, vào chơi 2,3 MB (`pnpm check:size`). Đồ vật lặp lại dùng instancing.

## Đặc thù trình duyệt

- Âm thanh chỉ phát sau thao tác đầu tiên, nên có nút "Bắt đầu hành trình".
- Khóa chuột cần thao tác của người chơi, và `Esc` luôn thoát khóa. Game không có nguy hiểm nên không cần tạm dừng; trình duyệt từ chối khóa thì vẫn kéo chuột để xoay được.
- Mất WebGL context thì hiện thông báo kèm nút tải lại; trình duyệt trả lại card thì tự chơi tiếp.
- Không có WebGL 2 thì hiện trang giải thích thay vì màn hình đen.
- Tạm dừng khi tab bị ẩn.

## Quy ước

- Commit tiếng Anh theo Conventional Commits, tách nhỏ theo từng phần.
- Thông số điều chỉnh được nằm trong `config` hoặc `lib/` của slice, không rải trong component.
- Mỗi task giao cho AI agent ghi rõ: mục tiêu, file được đụng tới, tiêu chí nghiệm thu, test cần có.
