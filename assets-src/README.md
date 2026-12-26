# Nguồn của những thứ không tự làm

Bản gốc nặng khoảng 1 GB nên không nằm trong git. Tải về `assets-src/raw/` rồi chạy lại các lệnh dưới đây khi cần làm lại.

| Thứ | Nguồn | Giấy phép | Nằm trong game ở |
|---|---|---|---|
| 13 người, 24 chuyển động | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox): `Assets/Avatars/**/<tên>/{Export,Textures}`, `Assets/Animations/all_animations_max_motextr_{static,xy}` | MIT | `src/entities/character/assets/` |
| 17 bề mặt (cát, gạch, nhựa đường, mái ngói, vách đá…) | [Poly Haven](https://polyhaven.com), bản 1K JPG: `Diffuse`, `nor_gl`, `arm` | CC0 | `src/shared/nature/assets/surfaces/` |
| Ghế nhựa | [Poly Haven](https://polyhaven.com/a/plastic_monobloc_chair_01), bản glTF 1K, để trong `assets-src/raw/polyhaven/things/` | CC0 | `src/shared/nature/assets/things/` |
| Vali, máy ảnh, bàn gỗ, thùng giấy, chổi, đèn dầu | [Poly Haven](https://polyhaven.com): `vintage_suitcase`, `Camera_01`, `wooden_table_02`, `cardboard_box_01`, `wooden_broom`, `vintage_oil_lamp`, bản glTF 1K, để trong `assets-src/raw/polyhaven/things/` | CC0 | Chỉ để vẽ bốn bức tranh mở đầu: `src/widgets/intro/assets/` |

Quần áo của người chơi (`outfits.py`) và trang phục vùng miền (`locals.py`: áo dài, áo bà ba, đồ Mông, đồ Ê Đê) do script may trên người Rocketbox. Kiểu dáng dựa theo [áo dài](https://www.wikipedia.org/wiki/Ao_Dai), [áo bà ba](https://en.wikipedia.org/wiki/%C3%81o_b%C3%A0_ba), [người Mông ở Sa Pa](https://english.vov.vn/en/your-vietnam/costumes-of-mong-people-in-sa-pa-814480.vov) và [người Ê Đê](https://nhandan.vn/dan-toc-e-de-post723907.html).

Nón lá, ba lô, xe máy, ô tô, xe buýt, mũ bảo hiểm và mọi cành lá do script tự dựng trong Blender, không lấy từ đâu cả. Lời ghi công và giấy phép MIT đi kèm game ở `public/licenses.txt`.

## Làm lại

Cần Blender 5.3 (`winget install BlenderFoundation.Blender`). `B` là đường dẫn tới `blender.exe`, `R` là `assets-src/raw/rocketbox`, `T` là một thư mục tạm.

```bash
node scripts/assets/build-surfaces.mjs                                             # bề mặt
$B -b --factory-startup --python scripts/assets/people.py -- person $R $T Male_Adult_10   # mỗi người một lần
$B -b --factory-startup --python scripts/assets/people.py -- moves $R $T
$B -b --factory-startup --python scripts/assets/gear.py -- $R $T                    # nón lá, ba lô
node scripts/assets/build-people.mjs $T                                            # đóng gói người, chuyển động, nón, ba lô
node scripts/assets/build-outfits.mjs sheets $T                                     # ảnh vải, mặt, tay cho trang phục
$B -b --factory-startup --python scripts/assets/locals.py -- $R/people $T $T ao-dai  # mỗi bộ một lần, outfits.py cũng vậy
node scripts/assets/build-outfits.mjs pack $T                                       # đóng gói trang phục
node scripts/assets/build-things.mjs                                               # ghế nhựa
$B -b --factory-startup --python scripts/assets/vehicles.py -- $T                   # xe cộ, mũ bảo hiểm
node scripts/assets/build-vehicles.mjs $T
$B -b --factory-startup --python scripts/assets/foliage.py -- $T                    # cành lá, tàu dừa, hoa, cỏ
node scripts/assets/build-foliage.mjs $T
node scripts/assets/intro-prints.mjs assets-src/raw/intro                           # bìa sổ, hai trang sổ, bản đồ giấy
node scripts/assets/unpack-gear.mjs assets-src/raw/intro/gear.glb                   # nón lá, ba lô cho Blender đọc được
for k in loft case cover pages; do $B -b --factory-startup --python scripts/assets/intro.py -- <raw> <raw>/intro <raw>/intro/gear.glb $T $k 1920 96; done   # 4 đến 7 phút mỗi bức
node scripts/assets/build-intro.mjs $T
```
