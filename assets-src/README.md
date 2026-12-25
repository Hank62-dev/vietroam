# Nguồn của những thứ không tự làm

Bản gốc nặng khoảng 1 GB nên không nằm trong git. Tải về `assets-src/raw/` rồi chạy lại các lệnh dưới đây khi cần làm lại.

| Thứ | Nguồn | Giấy phép | Nằm trong game ở |
|---|---|---|---|
| 13 người, 24 chuyển động | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox): `Assets/Avatars/**/<tên>/{Export,Textures}`, `Assets/Animations/all_animations_max_motextr_{static,xy}` | MIT | `src/entities/character/assets/` |
| 15 bề mặt (cát, gạch, nhựa đường, mái ngói…) | [Poly Haven](https://polyhaven.com), bản 1K JPG: `Diffuse`, `nor_gl`, `arm` | CC0 | `src/widgets/region-nha-trang/assets/surfaces/` |
| Ghế nhựa | [Poly Haven](https://polyhaven.com/a/plastic_monobloc_chair_01), bản glTF 1K, để trong `assets-src/raw/polyhaven/things/` | CC0 | `src/widgets/region-nha-trang/assets/things/` |

Nón lá, ba lô, xe máy, ô tô, xe buýt, mũ bảo hiểm và mọi cành lá do script tự dựng trong Blender, không lấy từ đâu cả. Lời ghi công và giấy phép MIT đi kèm game ở `public/licenses.txt`.

## Làm lại

Cần Blender 5.3 (`winget install BlenderFoundation.Blender`). `B` là đường dẫn tới `blender.exe`, `R` là `assets-src/raw/rocketbox`, `T` là một thư mục tạm.

```bash
node scripts/assets/build-surfaces.mjs                                             # bề mặt
$B -b --factory-startup --python scripts/assets/people.py -- person $R $T Male_Adult_10   # mỗi người một lần
$B -b --factory-startup --python scripts/assets/people.py -- moves $R $T
$B -b --factory-startup --python scripts/assets/gear.py -- $R $T                    # nón lá, ba lô
node scripts/assets/build-people.mjs $T                                            # đóng gói người, chuyển động, nón, ba lô
node scripts/assets/build-things.mjs                                               # ghế nhựa
$B -b --factory-startup --python scripts/assets/vehicles.py -- $T                   # xe cộ, mũ bảo hiểm
node scripts/assets/build-vehicles.mjs $T
$B -b --factory-startup --python scripts/assets/foliage.py -- $T                    # cành lá, tàu dừa, hoa, cỏ
node scripts/assets/build-foliage.mjs $T
```
