# Mô hình 3D Campus Together

Các GLB trong bảng dùng Meshopt, trục Y hướng lên và mặt trước +Z, đơn vị mét. Gốc ở mặt dưới, riêng Cầu Meta giữ cao độ sàn 0,23 m. Với xe, gốc nằm trên nền, giữa hai trục bánh. Cột KiB là dung lượng tải của GLB (1 KiB = 1.024 byte).

## Avatar

- Robot và Xương cung thủ do người dùng cung cấp, nguồn chưa xác định. Chưa rõ tác giả và giấy phép. Hai bản gốc ở `tools/blender/source/user/` có SHA-256 như sau.
  - `pixellabs-skeleton-archer-4240.glb` có mã `d677f063bfd946be2badecf3d5bfce53bbbef62fd3049b25fa0e56c83c747afd`.
  - `tiny_planet_friends_3d-chibi3d-2886.glb` có mã `61da9a60e62dd86e97cb5d4058cc9813cc4a802772bd08846f174c0d59fa0b4e`.
- `avatar-robot.glb` và `avatar-skeleton.glb` có một lưới 19.000 tam giác và một vật liệu mỗi tệp. Meshoptimizer giảm lưới, giữ UV của các đỉnh còn lại. Ảnh màu, normal và metallic/roughness chuyển sang WebP 1.024². Giữ màu và tỷ lệ gốc. Mỗi mẫu dùng rig Schoolboy 18 khớp, 16 clip đã chỉnh theo tầm tay, đế và phụ kiện. Cờ lê dùng điểm cầm chung cho hai tay. Cung theo tay trái, ống tên theo thân và vạt áo theo BagSwing. Các mẫu này giữ đạo cụ khi ngồi, dùng cử chỉ khi biểu cảm.
- Dựng lại với `node tools/blender/build-user-avatars.mjs` sau `npm ci`. Kiểm tra bằng `node tools/check-user-avatars.mjs`. Chụp bằng `E2E_VITE_PORT=5891 node tools/capture-user-avatars.mjs`. Dùng `E2E_VITE_PORT=5892 node tools/check-foot-slide.mjs --user-avatars` để thử riêng hai mẫu. Hồ sơ dùng tám ID đã bỏ chuyển về Schoolboy khi đọc ở client và server.

- Mẫu nam trong `avatar-schoolboy.glb` dùng [Chibi Anime Schoolboy](https://mint.gg/free-3d-models/chibi-anime-schoolboy) của **Mint**, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) cho cả lưới và texture. SHA-256 của GLB gốc là `56a69ca3da33983586ba30f0d8d0ccf5f6e3ebf3a67e1ffed9df58c4e31e450e`. Nguồn bất biến ở `tools/blender/source/mint/chibi-anime-schoolboy.glb`.
- `avatar-schoolboy.glb` có 14.332 đỉnh, 18.628 tam giác và một vật liệu. Giữ nguyên chỉ số, normal, UV và ba JPEG nhúng gồm màu nền, ORM và normal. Giữ nguyên cách nối ORM của nguồn vào metallic/roughness. Hệ số đồng đều 0,6744681752032182, tịnh tiến để đưa đế thấp nhất lên 1 mm, tâm cổ chân về z = 0. Mẫu cao 1,29 m. Thêm rig 18 xương và trọng số tại các khớp của mẫu, chuyển 16 clip từ rig Campus. Dùng một lưới ở mọi khoảng cách. Không dùng atlas nữ, đồ ghép hay tải từ Mint lúc chơi.
- Dựng riêng nam bằng `node tools/blender/build-schoolboy.mjs` từ thư mục gốc sau `npm ci`. Mặc định đọc clip từ `public/models/avatar-campus.glb`. Có thể truyền lần lượt đường dẫn đầu ra và đường dẫn GLB chứa clip. Chạy `node tools/check-avatar-male.mjs` để so với nguồn và `node tools/capture-schoolboy.mjs` để đối chiếu WebGL bằng Chrome trên cổng 5841. Bản nam 1.931.968 byte có SHA-256 `f83c7c944638001d6b241497295d3eb0a6f67da9baa9591097c46fafcfa7d2a6`.
- Để dựng cả hai tệp, chạy `blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python tools/blender/avatar_campus.py` trước lệnh dựng nam. Blender 4.5.17 LTS và glTF Transform 4.4.0 xuất tủ đồ nữ cùng 16 clip qua Meshopt. Có thể thêm `-- --output /tmp/avatar-campus.glb`. Bản nữ 1.906.796 byte có SHA-256 `042fa57f6202eb6e5a33d6ab392c39b776931dc960788059e202b0f906616a29`.

- `avatar-campus.glb`: chuyển thể từ [Malfoid Chibi (Draco Malfoy)](https://sketchfab.com/3d-models/malfoid-chibi-draco-malfoy-25dce601e17945a89fac8381fab5f7cc) của **0x00001337**, theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bản chuyển thể đã đổi tư thế, tỷ lệ, rig, biểu cảm và tủ đồ; loại bỏ đũa phép, áo choàng và cà vạt gốc, chỉnh lại một số màu. Không có sự bảo trợ của tác giả gốc. Bản nguồn chưa chỉnh sửa và ghi công nằm tại `tools/blender/source/malfoid/`.

## Tượng và ngoại thất đang dùng

| Asset (`.glb`) | Nguồn | Tam giác | KiB | Nơi dùng |
|---|---|---:|---:|---|
| `thinker` | Scan the World / Musée Rodin, CC BY-SA 4.0 | 13.400 | 73,7 | Alpha, trên bệ đá The Thinker (tượng cao 1,82 m) |
| `monkeys` | Blender, dựng theo tour pano18 | 13.460 | 76,2 | Vườn Four Wise Monkeys; ghế dài 2,02 m và ba nhân vật đồng nâu đen, áo quần có nếp và ủng |
| `self-made-man` | Blender, dựng theo tour pano29 | 11.478 | 73,4 | Đồi gần Delta, người đục ra khỏi trụ đá, cao 3,56 m chưa tính bệ |
| `graduate-frog` | Blender, dựng theo tour pano31 | 12.781 | 81,2 | Vườn Cóc Tiến sĩ, tượng trắng ngà cao khoảng 1,8 m chưa tính bệ, mũ vuông và văn bằng buộc nơ đen |
| `frog-gravel` | [Gravel Stones](https://polyhaven.com/a/gravel_stones), Amal Kumar / Poly Haven, CC0 | 2 | 552,0 | Sỏi xám vườn Cóc, 3 bản đồ 512² WebP giữ bóng tối giữa các viên |
| `alpha-letters` | Blender, dựng theo pano50 | 1.388 | 9,6 | Chữ nổi cam ở quảng trường Alpha |
| `stone-bench` | Blender, thủ tục | 276 | 6,5 | Ghế đá có tựa trên Đường 30m |
| `football-goal` | Blender, dựng theo pano94/96/97 | 1.300 | 16,1 | Bốn sân bóng; khung sơn trắng, lưới nghiêng có giằng |
| `football-divider` | Blender, dựng theo mặt xuống pano28/97 | 456 | 6,3 | Đoạn lưới lặp chia sân 3 và 4, cao khoảng 4,3 m |
| `basketball-hoop` | Blender, dựng theo pano98 | 708 | 13,1 | Hai sân bóng rổ; cột giằng, bảng đích, vành và lưới |
| `workout-tire` | Blender, dựng theo pano100 | 1.244 | 14,7 | Lốp cao su đặt nằm cạnh xà Street Work Out |
| `street-lamp` | Blender, thủ tục | 608 | 6,2 | Đèn một vươn trên Đường 30m |
| `street-lamp-twin` | Blender, thủ tục | 1.108 | 9,1 | Đèn hai vươn trên Đường 30m |
| `meta-bridge` | Blender, dựng theo pano11 | 6.648 | 56,1 | Cầu Meta: sàn gỗ cong, cọc gỗ và xích võng theo ảnh |
| `tree-canopy-near` / `tree-canopy-far` | Blender, thủ tục | 1.388 / 132 | 14,8 / 3,7 | Tán tầng kiểu bàng Đài Loan trên Đường 30m và ven hồ |
| `tree-palm-near` / `tree-palm-far` | Blender, thủ tục | 2.306 / 200 | 29,5 / 5,3 | Cau/cọ ở sân trước Alpha |
| `tree-pine-near` / `tree-pine-far` | Blender, thủ tục | 984 / 100 | 9,2 / 3,3 | Thông ở đồi và rải rác dọc lối đi |
| `tree-cypress-near` / `tree-cypress-far` | Blender, thủ tục | 348 / 86 | 5,0 / 2,8 | Tùng dáng tháp quanh đồi và Self Made Man |
| `tree-bamboo-near` / `tree-bamboo-far` | Blender, thủ tục | 1.240 / 108 | 19,3 / 3,5 | Cụm thân đốt và lá trúc trong vườn trường |
| `tree-shrub-near` / `tree-shrub-far` | Blender, thủ tục | 560 / 40 | 6,9 / 2,7 | Cây bụi thấp dọc lối đi và bãi cỏ |
| `goose` / `goose-far` | Blender, nguyên bản | 982 / 370 | 9,1 / 5,3 | Đàn ngỗng quanh Đồi Thông và Đồi Tùng |
| `swan` / `swan-far` | Blender, nguyên bản | 1.038 / 342 | 9,0 / 4,9 | Hai thiên nga ở Hồ Thiên Nga |
| `koi` | Blender, nguyên bản | 346 | 4,7 | Đàn cá nhiều màu ở Hồ Thiên Nga |

### Bản quyền tượng và vật liệu

- **The Thinker**: tác phẩm của Auguste Rodin, bản quét của **Scan the World** từ mẫu của Musée Rodin. [Tệp nguồn và thông tin ghi công trên Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Scan_the_World_-_The_Thinker_%28Auguste_Rodin%29.stl), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). File nguyên bản `reference/scans/thinker.stl` không phát qua Vite. Bản game giản lược lưới, đưa về đúng tỷ lệ và thêm chất đồng; **`thinker.glb` cũng phát hành theo CC BY-SA 4.0**.
- **Gravel Stones**: Amal Kumar, [Poly Haven](https://polyhaven.com/a/gravel_stones), [CC0](https://polyhaven.com/license). Chỉ đóng gói bản đã chỉnh màu và nén, không đưa ảnh tour vào GLB.
- Ảnh gốc và ảnh cắt trên từng hàng đối chiếu thuộc [VR Tour Đại học FPT](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/), chỉ dùng làm tham chiếu. Mỗi cảnh tượng có một mặt cubemap nhìn rõ tượng; các mặt còn lại cùng điểm chụp quay ra cảnh khác. Không dùng ảnh cắt lặp lại để thay cho góc chụp mới.

## Xe trong khuôn viên

**Campus Together, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)**. Cả chín mẫu được dựng mới trong Blender, không có logo hãng xe, dùng biển trắng chữ đen minh họa và màu sơn theo từng xe đỗ. Không dùng ảnh tour làm texture. Mã nguồn Blender, giấy phép và ghi công nằm trong [`tools/blender/source/vehicles/`](../../tools/blender/source/vehicles/); xem [đối chiếu vị trí bãi đỗ](../../reference/layout.md#bãi-đỗ-và-nhà-xe).

| Asset (`.glb`) | Loại xe / tham chiếu | Tam giác gần / xa | KiB |
|---|---|---:|---:|
| `vehicle-sedan` | Sedan hạng B; Đường 30m | 2.734 / 504 | 33,3 |
| `vehicle-crossover` | SUV nhỏ; Đường 30m, Cầu Meta | 2.898 / 504 | 35,6 |
| `vehicle-hatchback` | Hatchback đô thị 5 cửa; tỷ lệ xe phổ thông | 2.746 / 504 | 33,5 |
| `vehicle-pickup` | Bán tải cabin kép, thùng mở; Cầu Meta | 2.822 / 542 | 35,3 |
| `vehicle-minibus` | Minibus 16 chỗ; tỷ lệ xe phổ thông | 2.962 / 504 | 34,7 |
| `orange-shuttle` | Xe điện cam, mái kem và hông mở; The Thinker, Epsilon | 3.432 / 520 | 38,6 |
| `vehicle-scooter` | Xe tay ga có sàn để chân; tỷ lệ xe phổ thông | 1.982 / 156 | 24,6 |
| `vehicle-underbone` | Xe số khung thấp; tỷ lệ xe phổ thông | 1.948 / 156 | 24,6 |
| `vehicle-bicycle` | Xe đạp khung kim cương; tỷ lệ xe phổ thông | 1.616 / 100 | 22,0 |

Tổng **288.908 byte**. Hai LOD nằm trong mỗi GLB, mức xa đều nhỏ hơn 20% số tam giác của mức gần. Ảnh: [đủ chín xe](../../docs/screenshots/vehicles-lineup.png) · [bãi xe ban ngày](../../docs/screenshots/vehicles-parking.png) · [ban đêm](../../docs/screenshots/vehicles-night.png) · [trước/sau](../../docs/screenshots/vehicles-before-after.png).

## Đã gắn vào phòng

Mô hình nạp khi vào phòng, các mẫu lặp được vẽ theo lô và được giải phóng khi rời. Nếu GLB không tải được, vật thể cũ vẫn hiện; vị trí ghế, tư thế avatar và vùng va chạm không đổi.

| Asset (`.glb`) | Nguồn | Tam giác | KiB | Nơi dùng |
|---|---|---:|---:|---|
| `dong-son-drum` | Blender, tour pano54 | 2.606 | 17,1 | Hai sảnh Beta: trên bục đá đỏ có sẵn. Mặt trống Ø1,04 m, cao 0,84 m. |
| `fpt-frog-figurine` | Blender, tour pano33 | 2.812 | 24,8 | Alpha – 17 linh vật cóc cao tối đa 0,26 m trên các đợt tủ kính; giữ các hiện vật khác. |
| `dan-tranh` | Blender, tour pano60 | 1.652 | 24,8 | Delta – Phòng nhạc cụ, sáu đàn có giá chữ X. |
| `dan-bau` | Blender, theo loại nhạc cụ | 650 | 12,0 | Delta – Phòng nhạc cụ, một đàn một dây có giá chữ X sát cửa sổ. |
| `sao-truc` | Blender, theo loại nhạc cụ | 544 | 8,3 | Delta – Phòng nhạc cụ, ba sáo tre trên đợt trưng bày. |
| `folk-drum` | Blender, theo loại nhạc cụ | 1.656 | 16,1 | Delta – Phòng nhạc cụ, một trống thân gỗ sát cụm nhạc cụ. Tour không cho thấy cận cảnh mẫu trống. |
| `classroom-chair` | Blender, tour lớp học Alpha/Delta | 532 | 10,3 | Ghế học Alpha/Beta/Delta/Epsilon; ghế phòng nhạc cụ và 92 ghế đọc ở thư viện Delta. |
| `lecture-desk` | Blender, tour phòng 30 chỗ Alpha | 616 | 11,8 | Bàn học trắng ở lớp 30 chỗ Alpha, lớp giật cấp Alpha và lớp thường Beta, Delta, Epsilon. |
| `auditorium-chair` | Blender, tour hội trường Gamma | 1.240 | 13,7 | Gamma – 160 ghế lưng oval cam ở các dãy trước. |
| `auditorium-fixed` | Blender, tour hội trường Gamma | 416 | 9,7 | Gamma – 162 ghế chân sẫm, đệm vàng ở khu giật cấp. |
| `dorm-bunk` / `dorm-bunk-mirror` | Blender, tour pano113 / `ktx-phong-6-giuong` | 2.024 / 2.024 | 33,6 / 33,0 | DOM A–H, mỗi phòng 6 giường có ba khung tầng; hai hướng thang về lối đi. |
| `dorm-loft` / `dorm-loft-mirror` | Blender, tour pano112 | 1.496 / 1.496 | 25,4 / 24,9 | DOM A–H, mỗi phòng 4 giường có bốn khung gác; giữ bàn và tủ bên dưới. |
| `laundry-stack` | Blender, tour pano111 | 1.200 | 17,4 | Khu giặt là KTX, ba cột, mỗi cột hai máy; giữ biển và số máy. |
| `planter` | Blender, thủ tục | 1.440 | 18,8 | Văn phòng và sảnh Penrose Alpha; sảnh, thư viện, hai phòng làm việc Delta; quầy y tế. Chậu để sàn và trên bàn dùng chung mẫu. |

## Ảnh trưng bày

- `alpha-gallery-prints.webp`: ảnh trưng bày cắt từ [Tour 360 Đại học FPT Hà Nội](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/), pano49; tác phẩm thuộc sinh viên/FPT. Dùng riêng cho các khung tranh tại sảnh Thiết kế đồ họa. Tạo lại bằng `python3 tools/crop-alpha-gallery.py` (Pillow).

## Phương án không dùng

- Hyper3D Rodin từ ảnh cắt The Thinker trả về `API_INSUFFICIENT_FUNDS`, không tạo job/model; không thử lại hoặc mua tín dụng. Dùng bản quét mở cho The Thinker. Các truy vấn Wikimedia Commons, Smithsonian Open Access và Zenodo không cho bản quét khớp ba tượng còn lại có giấy phép phù hợp; dựng theo tour bằng Blender.
- PBR `interlocking_concrete_pavers` và `red_brick_pavers` của Poly Haven đã xem nhưng không dùng: một mẫu có lỗ hình thoi, mẫu kia là gạch chữ nhật đan, đều khác gạch lượn sóng ở Đường 30m. Giữ mẫu gạch game. `grass_ground` có nền nâu/đất quá mạnh nên chỉ lấy độ sáng làm hạt; màu vẫn theo bảng màu cỏ của cảnh.
- `brick_pavement`, `asphalt_01`, `gravel_stones` (bản 1K), `oak_wood_planks`, `box_profile_metal_sheet`, `bark_brown_01` và các map normal/roughness/AO đã thử rồi bỏ: hoa văn gạch lệch mẫu gạch lượn sóng vẽ sẵn, tấm tôn có màu đỏ, còn gỗ/vỏ cây/kim loại không có lưới nào dùng. Không đóng gói vào bản build.
- Một lượt xuất trống đồng (3.638 tam giác) vượt 3k; đã giảm mật độ hình tròn và quai, bản dùng 2.606 tam giác. Không phát hành bản vượt ngân sách.
- Không thêm biểu tượng ngoài trời suy đoán ngoài tượng Cóc Tiến sĩ và cụm chữ Alpha đã thấy trong tour.

## Tạo lại

1. `python3 tools/blender/crop-statues.py` tạo lại ảnh cắt chuẩn từ `reference/panos/` (cần Pillow).
2. Đặt bản quét [STL nguyên gốc](https://upload.wikimedia.org/wikipedia/commons/e/e2/Scan_the_World_-_The_Thinker_%28Auguste_Rodin%29.stl) tại `reference/scans/thinker.stl`.
3. `BLENDER=/đường/dẫn/blender npm run assets:models` xuất toàn bộ; có thể thêm `-- thinker monkeys` để chỉ xuất từng tên asset. Script tự tải ba map CC0 nếu xây `frog-gravel`. Các công thức Blender, chuẩn bị vật liệu và đóng gói ở `tools/blender/`.
## Vật liệu PBR Poly Haven (CC0)

Map diffuse 1K tải từ [Poly Haven](https://polyhaven.com), chuyển sang WebP (quality 82), nằm ở `public/textures/pbr/`. `src/world/materials.ts` chỉ lấy độ sáng của ảnh làm hạt chi tiết mờ (chiếu theo mét thế giới); màu bề mặt vẫn do bảng màu của cảnh quyết định:

- `concrete_diff_1k.webp` — **Concrete** của Rob Tuytel, [Poly Haven](https://polyhaven.com/a/concrete), [CC0](https://polyhaven.com/license). Hạt cho mặt lát và tường nhà.
- `grass_ground_diff_1k.webp` — **Grass Ground** của Charlotte Baglioni, [Poly Haven](https://polyhaven.com/a/grass_ground), [CC0](https://polyhaven.com/license). Hạt cho bãi cỏ và nền đồi thông.
- `public/environment/courtyard_1k.hdr` — HDRI **Courtyard** của Greg Zaal, [Poly Haven](https://polyhaven.com/a/courtyard), [CC0](https://polyhaven.com/license), bản 1K nguyên gốc (MD5 `c9f92690f97deab491c5f97dd652cee2`). Ánh sáng môi trường và phản xạ cho các vật liệu Standard, cường độ đổi theo giờ trong `src/world/day-night.ts`.
