# Nội thất khu dịch vụ

**Căng tin 1** và **Căng tin 2** là nhà ăn mở ngay trong khuôn viên: đi thẳng qua lối vào, không có nút **Vào** và không đổi cảnh. Bàn ghế, quầy, quầy Highlands (ngồi ghế quầy) đều ở ngoài trời; mọi ghế ngồi được và người chơi khác thấy nhau. Trong Căng tin 1, **Siêu thị AnViet Mart**, **Hair Salon & Nails** và **Phòng thiền** có cửa thật trên mặt tiền: đứng trước cửa sẽ hiện **Vào <tên cửa hàng>** (phím **E** hoặc nút trên điện thoại); **Ra ngoài** đưa người chơi về đứng trước cửa đó. Phòng y tế chỉ có một mục trong menu: từ quầy tiếp nhận có lối đi bên trái sang khu giường.

Bố cục nhà ăn và mặt tiền dùng chung ở `src/world/canteen-halls.ts` (tọa độ theo nhà ăn: lối vào ở +z, dãy quầy/cửa hàng ở −z). Ảnh ngoài/trong, ngày/đêm và đối chiếu tour: [canteen-seamless.png](../screenshots/canteen-seamless.png), tạo lại bằng `node tools/capture-canteens.mjs` (thêm `--perf-only` để chỉ đo).

| Phòng | Kích thước ngang × sâu × cao (m) | Đồ chính | Chỗ ngồi/nằm · điểm thông tin | Draw call · tam giác | FPS |
| --- | --- | --- | ---: | ---: | ---: |
| Khu dịch vụ · Twitter Bean Coffee | 17,2 × 14,6 × 3,66 | Quầy L, 1 tủ bánh, 1 vách kệ, 1 sofa cong hai mặt, 2 sofa sát kính, 2 đèn oval, 1 mặt tiền TPBank | 29 · 4 | 34 · 82.832 | 60 |
| Siêu thị AnViet Mart | 17,4 × 20,6 × 5,38 | 6 dãy kệ hai mặt, 2 dãy sát vách, 3 tủ mát, 2 quầy thu ngân, 1 màn hình | 0 · 3 | 29 · 275.890 | 58–60 |
| Hair Salon & Nails | 7,8 × 10,2 × 3,16 | 5 ghế làm móng, 3 ghế làm tóc, 2 ghế đợi, kệ 5 tầng hai mặt, gương ngang, 3 gương đứng | 10 · 2 | 31 · 87.696 | 60 |
| Phòng y tế | 13,4 × 13,6 × 3,16 | Quầy kính, 2 giường chăm sóc, 1 cáng, 7 ghế chờ gỗ, 3 ghế xếp đỏ, tủ thuốc, xe inox, bình ôxy | 15 · 3 | 28 · 69.118 (tiếp nhận); 24 · 68.776 (chăm sóc) | 60 |
| Phòng thiền | 16,6 × 9,65 × 3,14 | Vách ô gỗ, bình phong 3 cánh, 1 phản gỗ, 1 băng ghế dài, 4 đệm sát tường | 7 · 2 | 26 · 64.316 | 60 |

Đo tại góc chụp sau khi tải cảnh, viewport và bộ đệm 1.920 × 1.080, Chromium với ANGLE GL trên Intel Iris Xe (TGL GT2), **đo khi GPU dùng chung**. Cửa sổ X11 cho phép chụp lần đầu nhưng tab đóng giữa các lượt, nên bộ ảnh hoàn chỉnh dùng Chromium `headless: false` với nền tảng Ozone ngoài màn hình; bộ dựng vẫn báo GPU Intel thực. Mỗi phòng được mở bằng menu cửa hoặc cửa cửa hàng thật; phiên chụp đặt người chơi tại cửa và vị trí quan sát để ghép ảnh. Số draw call và tam giác là số `renderer.info.render` tại góc ghi nhận, không phải cực đại khi đi quanh phòng.

`npx tsc --noEmit` đã qua. Số liệu các phòng trên đo trước khi gộp Căng tin 1/2 vào khuôn viên; số đo nhà ăn ngoài trời ghi ở [fidelity-audit](../fidelity-audit.md#bổ-sung-và-thay-đổi-trong-game). Đã thử **Nằm → Đứng dậy** ở phòng y tế và **Ngồi → Đứng dậy** trên đệm thiền trong trình duyệt, qua máy chủ.

## Đối chiếu cùng hướng nhìn

| Góc | Campus Together | Tour 360° |
| --- | --- | --- |
| Twitter Bean: sofa nhìn lên quầy và tủ bánh | ![Sofa cong, quầy và tủ bánh trong game](../screenshots/interiors/khu-dich-vu.png) | ![Sofa và quầy Twitter Bean trong tour](../../reference/panos/khu-dich-vu/right.jpg) |
| Hành lang: nhìn vào mặt kính TPBank | ![Mặt tiền tím cam cạnh vách quán](../screenshots/interiors/khu-dich-vu-hanh-lang.png) | ![Mặt tiền TPBank nhìn từ sân](../../reference/panos/dich-vu-atm/front.jpg) |
| Siêu thị: nhìn dọc các lối giữa kệ | ![Đầu kệ và lối đi trong game](../screenshots/interiors/dich-vu-sieu-thi.png) | ![Đầu kệ trong tour](../../reference/panos/dich-vu-sieu-thi/front.jpg) |
| Salon: từ kệ gỗ nhìn vào bàn móng và gương | ![Bàn móng và gương ngang trong game](../screenshots/interiors/dich-vu-hair-salon-nails.png) | ![Bàn làm móng nhìn từ đầu kệ trong tour](../../reference/panos/dich-vu-hair-salon-nails/right.jpg) |
| Y tế: từ sảnh nhìn vào quầy tiếp nhận | ![Quầy tiếp nhận và vách kính trong game](../screenshots/interiors/dich-vu-phong-y-te.png) | ![Quầy tiếp nhận trong tour](../../reference/panos/dich-vu-phong-y-te-pano89/right.jpg) |
| Y tế: nhìn về hai giường và rèm | ![Hai giường phía sau quầy trong game](../screenshots/interiors/dich-vu-phong-y-te-cham-soc.png) | ![Hai giường bệnh trong tour](../../reference/panos/dich-vu-phong-y-te-pano90/left.jpg) |
| Phòng thiền: nhìn về vách ô, phản gỗ và bình phong | ![Vách ô gỗ và phản thấp trong game](../screenshots/interiors/dich-vu-phong-thien.png) | ![Vách ô và phản thấp trong tour](../../reference/panos/dich-vu-phong-thien/right.jpg) |

## Phần ước lượng

- Kích thước và số bàn ghế ở đoạn khuất được ước lượng theo các nhịp nhìn thấy. Hành lang gom mặt tiền dịch vụ để dễ tìm; vị trí và tỷ lệ các cửa không phải sơ đồ đo đạc. TPBank chỉ có mặt tiền và đồ nhìn thấy qua kính từ sân, không có phần máy khuất hay giao dịch.
- Chữ nhỏ trên bao bì, bảng món, sơ đồ y tế và các màn hình không đọc hết được từ tour, nên được vẽ lại theo nhóm hàng hoặc vị trí. Tên món/giá có ghi **minh họa**; màn hình không phát hình thật. Trong salon, gương ngang phản chiếu cảnh; các gương đứng nhỏ dùng mặt phản sáng tĩnh.
- Hiên và hàng cây qua kính mô phỏng độ thoáng chứ không ghép ảnh sân nguyên bản. Bốn đệm ngồi là bổ sung cho gameplay, đặt sát tường để không lấp khoảng trống giữa phòng thiền.

## Chậu cây Blender tại quầy y tế

**Phòng y tế:** [Trước — bản dựng sẵn](../screenshots/room-models/dich-vu-phong-y-te-before.jpg) · [Sau — mô hình Blender](../screenshots/room-models/dich-vu-phong-y-te-after.jpg). Draw call **19 → 21**, cùng camera, Chromium 1600 × 900 trên Intel Iris Xe. Không đổi lối đi, bố cục hay đồ đạc khác.
