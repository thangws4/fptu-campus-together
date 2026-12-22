# Nội thất Epsilon, Gamma và Võ đường

Kích thước dưới đây là kích thước dựng (rộng × sâu × cao, mét), ước lượng từ tour chứ không phải số đo hiện trường. Mỗi phòng có lối vào/ra qua cửa tòa tương ứng. Các tên Võ đường giữ đúng thứ tự hiển thị của tour: `vo-duong-3` là **Võ đường 1** (thảm đỏ), `vo-duong-1` là **Võ đường 3** (thảm xanh).

| Phòng | Kích thước (m) | Đồ vật chính | Chỗ ngồi / điểm thông tin | Draw calls / tam giác | FPS |
| --- | ---: | --- | ---: | ---: | ---: |
| Sảnh chính Epsilon | 24 × 11,4 × 3,68 | 2 pa-nô, quầy vàng, ghế băng, 2 tấm thảm, xe điện ngoài cửa | 1 / 3 | 25 / 55.750 | 59,4 |
| Phòng học điển hình Epsilon | 12,5 × 11,6 × 3,45 | 10 cụm bàn (20 mô-đun), 40 ghế học, 1 bàn–ghế giảng viên, 2 bảng kính, TV, đồng hồ, quạt và cassette | 41 / 2 | 18 / 64.814 | 60,0 |
| Phòng diễn án bộ môn Luật | 12,7 × 10,7 × 3,52 | 6 bàn vai diễn, 18 ghế học, bàn hội đồng và 3 ghế, bục khai báo và ghế, vành móng ngựa, quốc huy, bảng kính–TV | 22 / 3 | 30 / 59.786 | 52,6 |
| Sảnh thông tầng Gamma | 28 × 25 × 14,5 | 3 tầng ban công bo tròn, 16 trục cột tròn, mái lưới, sàn hoa lát, standee TEACHERVERSE | 0 / 2 | 28 / 69.228 | 52,5 |
| Hội trường Gamma | 24 × 35 × 5,73 | 8 hàng ghế cam (160 chỗ), 9 hàng ghế băng vàng (162 chỗ), 3 lối dốc, sân khấu 3 bậc, màn LED, pa-nô, loa | 322 / 3 | 29 / 139.780 (phía sau); 26 / 139.774 (phía trước) | 60,0 / 60,0 |
| Võ đường 1 – thảm đỏ (`vo-duong-3`) | 23,5 × 27,4 × 5,48 | 2 vùng thảm đỏ, lối gạch, 20 cột, mái hai dốc, bộ biển Vovinam/động tác và băng-rôn, 1 giá và 1 bao tập | 0 / 2 | 33 / 65.726 | 59,4 |
| Võ đường 2 – thảm xanh (`vo-duong-2`) | 18,8 × 21,2 × 4,94 | 1 vùng thảm, 10 băng ghế, 10 cột, 1 giá và 1 bao tập; thấy gian mái xanh kế bên | 30 / 2 | 17 / 67.304 | 58,1 |
| Võ đường 3 – thảm xanh (`vo-duong-1`) | 19,6 × 23,4 × 5,10 | 1 vùng thảm, 10 băng ghế, 10 cột, 1 giá và 1 bao tập; thấy gian mái xanh kế bên lệch góc | 30 / 2 | 16 / 67.326 | 55,1 |

Đã vào các phòng trong Chromium headed qua menu cửa tòa nhà, dùng `--use-gl=angle --use-angle=gl` với Iris Xe (Mesa OpenGL 4.6). Bảng dùng lần chụp/đo cuối bằng Chromium headless trên cùng Iris Xe (ANGLE OpenGL ES 3.2), 1920 × 1080, lấy draw calls và tam giác của toàn khung hình từ `renderer.info.render`, gồm cả avatar. FPS đo trong 1,6 giây ở góc ảnh, khi GPU dùng chung; không phải kết quả đo độc lập. Phòng diễn án và sảnh Gamma dưới mốc 55 FPS trong lượt đo này. Kiểm tra riêng `tsc --noEmit` và đường đi từ spawn đến mọi điểm đứng cạnh ghế của tám phòng; ở hội trường đi được cả xuống lối dốc và lên khu ghế bậc.

## Ảnh đối chiếu

| Phòng / hướng nhìn | Campus Together | Tour 360° |
| --- | --- | --- |
| Sảnh Epsilon · pa-nô và cửa kính | ![Sảnh Epsilon trong game](../screenshots/interiors/epsilon-sanh-chinh.png) | ![Pa-nô và cửa kính](../../reference/panos/epsilon-sanh-chinh/front.jpg) · [cửa và xe điện](../../reference/panos/epsilon-sanh-chinh/right.jpg) |
| Phòng học Epsilon · hai dãy bàn nhìn về bảng | ![Phòng học trong game](../screenshots/interiors/epsilon-phong-hoc-dien-hinh.png) | ![Bảng và TV trong tour](../../reference/panos/epsilon-phong-hoc-dien-hinh/front.jpg) |
| Diễn án Luật · nhìn về bàn hội đồng | ![Phòng diễn án trong game](../screenshots/interiors/epsilon-phong-dien-an-bo-mon-luat.png) | ![Bàn hội đồng trong tour](../../reference/panos/epsilon-phong-dien-an-bo-mon-luat/right.jpg) |
| Sảnh Gamma · sàn và TEACHERVERSE | ![Sảnh Gamma trong game](../screenshots/interiors/gamma-sanh-chinh.png) | ![Sàn và TEACHERVERSE trong tour](../../reference/panos/gamma-sanh-chinh/right.jpg) · [mái](../../reference/panos/gamma-sanh-chinh/up.jpg) |
| Hội trường Gamma · từ lối giữa khu ghế cam | ![Phía trước hội trường trong game](../screenshots/interiors/gamma-hoi-truong-front.png) | ![Phía trước hội trường trong tour](../../reference/panos/gamma-hoi-truong/front.jpg) |
| Hội trường Gamma · từ khu ghế băng nhìn về cùng sân khấu | ![Phía sau hội trường trong game](../screenshots/interiors/gamma-hoi-truong.png) | ![Phía sau hội trường trong tour](../../reference/panos/gamma-hoi-truong-pano229/front.jpg) |
| Võ đường 1 · dọc lối gạch giữa hai thảm | ![Võ đường 1 trong game](../screenshots/interiors/vo-duong-3.png) | ![Võ đường 1 trong tour](../../reference/panos/vo-duong-3/front.jpg) |
| Võ đường 2 · nhìn sang khoang xanh kế bên | ![Võ đường 2 trong game](../screenshots/interiors/vo-duong-2.png) | ![Võ đường 2 trong tour](../../reference/panos/vo-duong-2/right.jpg) |
| Võ đường 3 · nhìn xiên qua phần sân mở | ![Võ đường 3 trong game](../screenshots/interiors/vo-duong-1.png) | ![Võ đường 3 trong tour](../../reference/panos/vo-duong-1/front.jpg) |

## Khác biệt còn lại với tour

- Cây, tòa nhà và cảnh nhìn qua kính là lớp cảnh vẽ và mô hình đơn giản; không tải lại toàn bộ sân ngoài trong scene phòng. Xe điện là mô hình tĩnh.
- Đồ họa pa-nô, quốc huy, TEACHERVERSE và huy hiệu Vovinam được vẽ lại từ ảnh. Không chép nguyên văn chi tiết nhỏ không đọc được. Vành móng ngựa và bao tập dựng theo yêu cầu gameplay; hình dáng và vị trí không phải số đo từ tour.
- Gamma mở tham quan tầng trệt của sảnh; các ban công phía trên nhìn được từ dưới, không dựng hành lang/phòng phía sau chưa có ảnh. Hội trường chỉ có một sân khấu: `pano229` bổ sung phần ghế băng phía sau, không mở thành phòng riêng. Sàn hàng sau có cao độ thực trong game; độ tăng từng bậc là ước lượng.
- Võ đường giữ mặt thoáng; các khoang mái xanh nhìn thấy qua khoảng hở là bối cảnh, không phải lối xuyên scene. Hai khoang xanh có thể vào riêng từ menu ở cửa Võ đường.

## Bàn ghế Blender — trước và sau

Ảnh cùng camera, Chromium 1600 × 900 trên Intel Iris Xe. Hội trường vẽ theo lô 160 ghế oval cam phía trước và 162 ghế đệm vàng ở khu giật cấp. Giữ đủ 322 chỗ tương tác, cao độ bậc và tư thế avatar.

| Không gian | Vật thể thay | Ảnh trước / sau | Draw call | Tam giác |
|---|---|---|---:|---:|
| Phòng học điển hình Epsilon | 40 ghế, 20 bàn | [Trước](../screenshots/room-models/epsilon-phong-hoc-dien-hinh-before.jpg) · [Sau](../screenshots/room-models/epsilon-phong-hoc-dien-hinh-after.jpg) | 7 → 15 | — |
| Hội trường Gamma | 322 ghế | [Trước](../screenshots/room-models/gamma-hoi-truong-before.jpg) · [Sau](../screenshots/room-models/gamma-hoi-truong-after.jpg) | 17 → 20 | 90.614 → 277.254 |
