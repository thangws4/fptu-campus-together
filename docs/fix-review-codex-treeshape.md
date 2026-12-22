## Kết quả sửa sau review Opus

### TREESHAPE · lượt tiếp nối

- Đối chiếu 10 bộ ảnh bàn giao, pano11 từ Cầu Meta và ảnh khảm 4.608 px. Pose gốc trong `tools/fidelity-audit-poses.mjs` giữ nguyên. Dùng lại baseline trước TREESHAPE và số đo `cov-after2.json` của lượt bàn giao.
- Cây Đường 30 m có cành vươn từ nhiều cao độ, đầu cành phân nhánh lệch. Hàng phía nam cạnh bãi xe có 11 cây được điều chỉnh chiều cao theo 56B/L. Hàng non nút Gamma, tùng, thông, trúc, cọ và hàng rào giữ nguyên vị trí và chiều cao. Đây là các lớp hình thái quan sát được, không xác định loài từ pano.
- Cây lá rộng có cụm lá nhỏ hơn ở gần. Cành con bắt đầu trên nhánh chính. Ở xa, cụm lá nghiêng và nối về nhánh. Đảo Hồ Sen có mẫu riêng với chạc thấp và tầng cây cao so với lớp cây ven bờ, dựa trên 11F và 19B/L. Chiều cao ước lượng, giới hạn 23 m. Giữ nguyên kích thước ngang dành cho mỗi cây khi thay đổi chiều cao.
- Chỉ dựng các GLB `tree-{canopy,avenue,island}-{near,far}`. Không sửa vật liệu nền, máy chụp hay màu đích.
- So hai lần xuất dữ liệu trình duyệt. Cả **1.968/1.968** lượt đặt, gồm cả bụi và trúc, giữ nguyên tọa độ XYZ, thứ tự và hạt giống. 152 cây lá rộng trên đảo chuyển mẫu, 87 trong số đó thay đổi chiều cao. 11 cây đường sau chỉnh cao 11,41–14,86 m. Sai khác lớn nhất của tích chiều cao × spread là 1,78×10⁻¹⁵ m. Bán kính cực đại từ đỉnh GLB theo đơn vị ngang ở mức gần/xa lần lượt là 0,353/0,297 cho đường, 0,323/0,256 cho lá rộng và 0,344/0,331 cho đảo. Cả sáu đều dưới bán kính kiểm tra 0,48. Checksum các GLB khác khớp trước lượt này.

#### Độ che trên các mặt đứng

Lúc 12h, FOV 90°, giữ pose và cấu hình của `capture-fidelity --stats` (near 0,025 m). Từ ảnh thật trong `reference/panos` và ảnh game 512², dùng đúng `coverage.py` bàn giao, lấy mẫu song tuyến tính về 256². Dải hàng 85–127, tức [H//3, H//2). Tính pixel có hue 55–170°, S ≥ 0,16, V ≥ 0,10 hoặc V < 0,30, G ≥ R, G ≥ B, S ≥ 0,08. Không cộng phần dưới đường chân trời.

**29/40 mặt** trong ±10 điểm %, so với 26/40 lúc bàn giao và 28/40 trước TREESHAPE. Sai lệch tuyệt đối trung bình 40 mặt lần lượt 8,32 / 10,56 / 10,01 điểm %. Mỗi ô ghi % **ảnh thật / bản bàn giao / bản cuối**. Ô mặt in đậm còn vượt ngưỡng. Xét số chưa làm tròn. 78F chỉ vừa đạt với sai lệch −9,984 điểm.

|Pano và ảnh|F|R|B|L|Trung bình|Đạt|
|---|---|---|---|---|---|---|
|[16](screenshots/review-opus/fix-treeshape-pano16.png)|**45,4 / 70,2 / 74,6**|**68,8 / 53,4 / 46,0**|**51,4 / 40,8 / 40,7**|49,8 / 53,6 / 56,1|53,8 / 54,5 / 54,4|1/4|
|[19](screenshots/review-opus/fix-treeshape-pano19.png)|6,0 / 1,4 / 1,3|**20,4 / 0,3 / 0,2**|**42,5 / 0,2 / 13,0**|**68,5 / 0,0 / 34,0**|34,3 / 0,5 / 12,1|1/4|
|[22](screenshots/review-opus/fix-treeshape-pano22.png)|0,0 / 0,6 / 0,8|0,8 / 10,2 / 10,5|6,1 / 7,9 / 11,7|8,2 / 4,8 / 4,7|3,8 / 5,9 / 6,9|4/4|
|[50](screenshots/review-opus/fix-treeshape-pano50.png)|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|4/4|
|[56](screenshots/review-opus/fix-treeshape-pano56.png)|20,9 / 26,2 / 26,2|44,5 / 50,0 / 50,2|47,1 / 7,6 / 38,0|**44,7 / 5,3 / 22,3**|39,3 / 22,3 / 34,2|3/4|
|[66](screenshots/review-opus/fix-treeshape-pano66.png)|5,7 / 1,3 / 1,3|**27,0 / 12,1 / 10,6**|**19,6 / 2,9 / 2,9**|9,7 / 0,1 / 0,1|15,5 / 4,1 / 3,7|2/4|
|[73](screenshots/review-opus/fix-treeshape-pano73.png)|1,0 / 1,2 / 0,6|8,8 / 17,1 / 15,9|7,3 / 5,4 / 4,9|6,0 / 1,1 / 1,1|5,8 / 6,2 / 5,6|4/4|
|[78](screenshots/review-opus/fix-treeshape-pano78.png)|14,9 / 4,9 / 5,0|**16,8 / 3,4 / 3,4**|0,1 / 0,3 / 0,5|0,9 / 5,0 / 5,9|8,2 / 3,4 / 3,7|3/4|
|[81](screenshots/review-opus/fix-treeshape-pano81.png)|**37,5 / 20,4 / 23,6**|33,1 / 33,4 / 33,1|63,0 / 47,4 / 55,2|61,2 / 55,6 / 60,8|48,7 / 39,2 / 43,2|3/4|
|[108](screenshots/review-opus/fix-treeshape-pano108.png)|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|0,0 / 0,0 / 0,0|4/4|

Trung bình tính lại từ bốn giá trị gốc trong `cov-after2.json`. Một vài số trong lời bàn giao khác phép tính này, gồm 56 (22,1 → 22,3), 66 (4,0 → 4,1), 78 (4,4 → 3,4), 81 (48,9/39,5 → 48,7/39,2). Số từng mặt của bản bàn giao tính lại bằng script cũ được giữ nguyên. Các ảnh chụp khác thời điểm trong lúc nhóm khác sửa nền, ánh sáng và công trình nên không quy mọi biến động màu cho cây.

#### Đối chứng và phần chưa đạt

[Ảnh đối chứng dải đo](screenshots/review-opus/fix-treeshape-bands.png) gồm ảnh thật, game và game ẩn cây. Ẩn riêng hai nhóm mesh `Near trees` và `Far trees` rồi so cùng pose. Giữ nguyên phép đo HSV. Tỷ lệ pixel đổi ở đây dùng tổng chênh RGB > 24 trên cùng dải, chỉ để xác định nguồn sai lệch. Có cả thân, bóng và mép khử răng cưa. Màu xanh có thể gồm tường lá, bóng công trình, nền cỏ và nước. Hai cảnh 50 và 108 nhìn từ trên cao có dải đo hầu như toàn trời. Tám kết quả 0/0 ở đó không xác nhận mật độ cây bên dưới.

- **16F/R/B.** Khi ẩn cây, 16F còn 40,52% xanh, chủ yếu rèm lá Beta. 16F và 16R đều xa ảnh thật hơn lúc bàn giao. Trên 16R có 58,12% pixel đổi khi ẩn cây nhưng chỉ 46,02% được bộ lọc nhận. Ảnh thật thấy bãi xe và hàng cây thấp sau xe, trong game lộ nhà và mái. Tán cao ở hàng nam để lại nhiều khoảng trống dưới cành. 16B còn thiếu 10,66 điểm.
- **19R/B/L.** 19B và L đã có tầng cây trên đường chân trời. So thêm [11F từ cầu Meta](screenshots/review-opus/fix-treeshape-pano11.png). Vẫn có khoảng hở ở mép đảo và một số cụm ngọn nhọn hơn ảnh thật. Máy cao 16,8 m, thân gần nhất ở phía đảo cách khoảng 17,8 m, trong khi tâm máy trên ảnh khảm ở sát mép tán. Phía cầu trên 19R vẫn thấy hàng cây thấp hơn máy. Ẩn cây đổi 0% dải 19R. Không kéo toàn bộ hàng cây ven hồ lên ngang máy.
- **56B/L.** B tăng 7,6 → 38,0%, đạt. L tăng 5,3 → 22,3%, thiếu 22,4 điểm. Nhìn dọc hàng còn nhiều khe giữa tán, nhất là trước khoảng mở phía nhà xe. F/R đạt theo chỉ số nhưng khi ẩn cây vẫn có 26,19/47,47% do mặt đứng Beta.
- **66R/B.** Máy cao 15,00 m do pose đặt cao 13 m trên nền đồi. Trên B, hai cây hướng gần hàng đường ở (−19,0 · 7,0) và (0,3 · 11,4) cách máy theo phương ngang 26,5 và 31,2 m, cao 13,1 và 11,5 m. Đỉnh dưới máy 1,9 và 3,5 m. Khi ẩn cây, R còn 10,46% và B giữ 2,86%. Mất mảng che do tương quan cao độ và khoảng cách hàng cây. [13F/R/B/L](screenshots/review-opus/fix-treeshape-pano13.png) vẫn có nhiều thân thông trống phía dưới. Đối chiếu thêm 14B cho thấy một cây đường phía đồi vốn đã cao sát máy, nên giữ cao độ hàng bắc.
- **78R.** Ẩn cây vẫn 3,37%. Tán non dưới dải, mặt đứng và dây leo Gamma khác ảnh thật. Giữ lối mở và khoảng hở ở nút. **81F** còn thiếu 14,0 điểm ở phía mái ATM và hiên. 81B đạt sau khi hạ điểm phân cành và tách cụm lá. Ảnh thật còn có hàng bụi thấp bên đường.
- **Bóng.** 16R, 56L và 66B cho thấy các vệt tối lệch vào lòng đường. Decal đại lộ lấy tâm trưa dịch về trục 41% khoảng cách từ gốc đến trục (khoảng 5 m ở ô cách trục 12,25 m), kích thước theo cỡ ô cây cũ. Bóng di chuyển theo giờ, không bám sát hình chiếu các cành mới. Bóng tiếp xúc hình bầu dục của một số cây ngoài hàng đường cũng chỉ là xấp xỉ. Giữ nguyên lớp bóng và vật liệu lát. Đo quỹ đạo bằng test ở gốc (23,59 · 36,08) được x = 13,30 / 23,62 / 33,94 m lúc 08/12/16h, tắt ban đêm.

#### Màu đối chứng và hiệu năng

ΔE76 theo hộp Astra trên lưới 256 (riêng 28O trên lưới 1.024). Mũi tên trong cột hộp nối vị trí ảnh thật sang vị trí game.

|Mẫu|Hộp gốc|Bàn giao → cuối|Đích|
|---|---|---:|---:|
|11 · 28O|657,796,26,31|15,2 → 11,5|≤12|
|17 · 14D|102,139,17,35 → 106,75,18,85|10,4 → 11,7|≤12|
|28 · 19L|40,104,92,48 → 33,148,98,33|3,7 → 6,1|≤8|
|34 · 16D|26,55,146,161|5,9 → 5,8|≤12|
|35 · 16L|20,158,83,25 → 123,156,83,25|3,1 → 5,4|≤8|
|36 · 78D|106,105,41,42 → 71,23,41,42|9,5 → **11,1**|≤8|

**28O trực giao** dùng `aerialCamera` ở y 420 m với hướng lên, tâm và span của `topviewFrame`, LOD trên cao, 1.024². [Trước lượt tiếp nối](screenshots/review-opus/fix-treeshape-28O-before.png) 644 / 1.065.988 → [sau](screenshots/review-opus/fix-treeshape-28O.png) 646 / 1.085.338 (+0,31% / +1,82%). Đã thay ảnh ghép nhầm bằng chính PNG của khung trực giao. Không có baseline 28O riêng từ trước TREESHAPE. Mốc 70 / 160.210 thuộc mặt **28F**.

Các mặt F có số trước từ cùng công cụ đều trong ngân sách +5% draw calls, +15% tam giác. Mỗi cặp là draw calls / tam giác.

|Mặt|Trước TREESHAPE|Bàn giao|Cuối|Δ calls / tam giác so với trước TREESHAPE|
|---|---:|---:|---:|---:|
|28F|70 / 160.210|70 / 151.002|70 / 152.442|+0,00% / -4,85%|
|16F|253 / 638.133|254 / 597.785|256 / 612.877|+1,19% / -3,96%|
|19F|120 / 276.695|120 / 253.635|121 / 274.341|+0,83% / -0,85%|
|22F|151 / 478.503|153 / 353.343|153 / 356.113|+1,32% / -25,58%|
|14F|163 / 562.892|162 / 445.160|162 / 457.498|-0,61% / -18,72%|
|13F|290 / 1.016.609|286 / 769.129|288 / 787.039|-0,69% / -22,58%|
|23F|128 / 648.832|128 / 529.604|128 / 533.834|+0,00% / -17,72%|
|50F|343 / 915.608|339 / 750.392|339 / 766.686|-1,17% / -16,26%|
|56F|176 / 713.543|176 / 568.399|176 / 583.137|+0,00% / -18,28%|
|66F|144 / 339.588|144 / 324.044|144 / 325.260|+0,00% / -4,22%|
|73F|127 / 258.912|127 / 249.212|127 / 249.212|+0,00% / -3,75%|
|78F|265 / 929.216|261 / 680.292|261 / 687.014|-1,51% / -26,07%|
|81F|234 / 619.617|235 / 567.853|235 / 591.917|+0,43% / -4,47%|
|108F|80 / 235.021|81 / 218.477|81 / 220.997|+1,25% / -5,97%|

**Đối chiếu bổ sung.** Mẫu 35 và 34 chênh 26,0 L* (đích ≥15). Mặt nạ xanh 28O cũ của Opus (388.844 pixel, HSV PIL H 46–117, S ≥46, V <184) cho toàn vùng 20,7 → 14,7%, thấp hơn ngưỡng cũ 43,5%, đảo 56,5 → 66,7%. GREEN3 đã chuyển tiêu chí sang đếm thân theo khu. Trong khoảng hai lần chụp, cấu hình vật liệu cỏ và ánh sáng trên workspace cũng thay đổi. Không thể tách tác động riêng của dáng cây từ hai số HSV này. Mẫu 11 dùng hai ảnh trực giao của lượt tiếp nối.

#### Kiểm tra

- `npx tsc --noEmit`, `npm run build -- --outDir /tmp/treeshape/dist` qua. Có cảnh báo module import cả tĩnh lẫn động, chunk trên 500 kB và thư mục build riêng ngoài dự án.
- `npm run test:landscape` qua với 1.111 tán, 1.023 cây khoảnh, 8.189 mẫu, 33 hàng gồm 22 hàng rào dài 416,2 m. Đủ giới hạn thân từng khu, hai lối N16, cửa và điểm đến thông. `npm run test:ground` qua.
- Chụp 15 pano bằng `tools/capture-fidelity.mjs --stats` trên Vite 5701, kiểm 28O bằng hook của Opus và chụp ẩn cây ở 8 pano trên 5702. Kiểm lại từng tọa độ pose và tái lập đúng toàn bộ 40 cặp số thật/bàn giao. Không có lỗi JS khi chụp. Lượt chụp ẩn cây đầu dừng do thiếu bộ nhớ, lượt chạy tuần tự đã hoàn thành.
- `E2E_VITE_PORT=5703 node tools/check-campus.mjs --campus-only` qua 16/16, mã thoát 0, không lỗi JavaScript/WebGL. Dùng preload tạm đặt WS 9003 vì script mặc định ép PORT=0. Vite ghi ECONNRESET sau dòng PASS cuối khi đóng kết nối. Đã đóng Chrome, Vite 5701–5703 và WS 9003. Cổng 9001 có dịch vụ khác từ trước nên không sử dụng. Không đụng 5173/8787.
