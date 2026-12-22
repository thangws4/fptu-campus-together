# Đối chiếu game với tour FPT Hòa Lạc

Ảnh bên trái do Playwright ghi từ game. Ảnh bên phải lấy từ [VR Tour 360° của Trường Đại học FPT](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/?s=pano24&/toan-canh-ben-ngoai.html). Ảnh tour chỉ dùng để đối chiếu; cảnh chơi dùng mesh và vật liệu tự dựng.

| Game | Tour | Đối chiếu |
|---|---|---|
| [![Game Topview cùng hướng](screenshots/01-topview-square.png)](screenshots/01-topview.png) | [![Tour Topview](../reference/panos/topview/down.jpg)](../reference/panos/topview/down.jpg) | Camera game nhìn vuông góc xuống, cùng hướng và dùng phần vuông chính giữa cùng khung ảnh đã nắn. So Đường 30m, Hồ Sen bên phải, hai sân 1/2 phía DOM và dải mái trắng Võ đường. Cụm sân xanh OSM nằm ở đầu đông Alpha, một phần ngoài mép ảnh Topview gốc. |
| [![Gần tòa Alpha](screenshots/02-alpha.png)](screenshots/02-alpha.png) | [![Tour Alpha](../reference/panos/alpha/right.jpg)](../reference/panos/alpha/right.jpg) | Các khối hộp trắng nối nhau, ô đặc xen cửa tối lùi có ban công và cây, mái phẳng có lan can ở các cao độ. Đối chiếu thêm [đầu khối phía sân xanh](../reference/panos/bong-ro-bong-chuyen/left.jpg). |
| [![Cụm Võ đường trong game](screenshots/06-vo-duong.png)](screenshots/06-vo-duong.png) | [![Dãy mái thấp cạnh Alpha](../reference/panos/san-bong-1/right.jpg)](../reference/panos/san-bong-1/right.jpg) | Dãy nhà tập thấp giữa sân và đường: [Võ đường 1](../reference/panos/vo-duong-1/right.jpg), [2](../reference/panos/vo-duong-2/front.jpg), [3](../reference/panos/vo-duong-3/left.jpg) cho thấy lam thoáng, thảm xanh/đỏ và khung mái. |
| [![Ba sân ngoài trời ở đầu Alpha](screenshots/07-bong-ro-bong-chuyen.png)](screenshots/07-bong-ro-bong-chuyen.png) | [![Tour bóng rổ và bóng chuyền](../reference/panos/bong-ro-bong-chuyen/down.jpg)](../reference/panos/bong-ro-bong-chuyen/down.jpg) | Hai sân bóng rổ và một sân bóng chuyền có polygon OSM riêng; không nhầm với cụm mái tối cạnh khu xà tập. |
| [![Hồ Sen trong game](screenshots/03-ho-sen.png)](screenshots/03-ho-sen.png) | [![Tour Hồ Sen và Cầu Meta](../reference/panos/ho-sen/right.jpg)](../reference/panos/ho-sen/right.jpg) | Cầu gỗ cong, lá sen và bờ cây. Hình hồ và lỗ Đảo Cóc theo polygon OSM; cầu và cây làm theo ảnh. |
| [![Linh và Minh trò chuyện](screenshots/04-gap-nhau.png)](screenshots/04-gap-nhau.png) | [![Quảng trường Alpha](../reference/panos/alpha/right.jpg)](../reference/panos/alpha/right.jpg) | Hai avatar trước Alpha, cả chat log và bubble xuất hiện. [Ảnh tab của Minh](screenshots/05-gap-nhau-goc-minh.png). |

Xem [tọa độ trước/sau, nguồn và sai số](../reference/layout.md). Chạy lại ảnh và kiểm tra tương tác bằng `npm run test:e2e`.

## Tượng, cổng soát vé và Đường 30m

| Game | Tour | Đối chiếu |
|---|---|---|
| [![The Thinker trong game](screenshots/blender-thinker-after.jpg)](screenshots/blender-thinker-after.jpg) | [![Tour The Thinker](../reference/panos/the-thinker/left.jpg)](../reference/panos/the-thinker/left.jpg) | Người ngồi chống cằm bằng đồng sẫm, bệ có bia, bụi cây và sân bê tông xen cỏ ngoài Alpha. |
| [![Four Wise Monkeys trong game](screenshots/detail-monkeys.png)](screenshots/detail-monkeys.png) | [![Tour Four Wise Monkeys](../reference/panos/four-wise-monkeys/left.jpg)](../reference/panos/four-wise-monkeys/left.jpg) | Ba tư thế bịt tai, mắt và miệng; vị trí thứ tư để trống, với bia đá và dấu chân cạnh ghế. |
| [![Self Made Man trong game](screenshots/detail-self.png)](screenshots/detail-self.png) | [![Tour Self Made Man](../reference/panos/self-made-man/front.jpg)](../reference/panos/self-made-man/front.jpg) | Tay giơ búa, tay cầm đục, một chân nhô khỏi khối đá; bệ đá và đường bước lên đồi Delta. |
| [![Vườn Cóc Tiến sĩ trong game](screenshots/detail-frogs.png)](screenshots/detail-frogs.png) | [![Tour Vườn Cóc Tiến sĩ](../reference/panos/vuon-coc-tien-si/left.jpg)](../reference/panos/vuon-coc-tien-si/left.jpg) | Cóc đá trắng đội mũ tốt nghiệp, cầm bằng, giữa ô sỏi, giàn trắng và luống cây trước DOM A. |
| [![Đường 30m trong game](screenshots/detail-avenue.png)](screenshots/detail-avenue.png) | [![Tour Đường 30m](../reference/panos/duong-30m/front.jpg)](../reference/panos/duong-30m/front.jpg) | Mặt lát hồng, băng gạch sáng, các ô trồng cây, bó vỉa, vạch đỗ và hướng nhìn về Alpha. |
| [![Cổng soát vé và bãi xe trong game](screenshots/parking-vs-ref.png)](screenshots/parking-vs-ref.png) | [![Tour cổng soát vé xe](../reference/panos/cong-chinh/right.jpg)](../reference/panos/cong-chinh/right.jpg) | Mái lam xám, biển xanh, chốt và rào chắn từng làn; đây không phải cổng chính. |
| [![Topview mạng lối đi trong game](screenshots/detail-topview.png)](screenshots/detail-topview.png) | [![Topview tour](../reference/panos/topview/down.jpg)](../reference/panos/topview/down.jpg) | Cùng hướng và khung ảnh sau nắn; đối chiếu đường cong trung tâm, nhánh qua các DOM, các vòng hồ và đường ngoài trường. |

### Hiệu năng ngoài trời

Chromium/WebGL, 1920×1080, đo theo camera đã ổn định. Đây là số toàn cảnh, gồm cả thay đổi ngoại thất và avatar; không quy chênh lệch riêng cho tượng hoặc đường.

| Thiết bị / góc nhìn | Trước | Sau |
|---|---:|---:|
| Iris Xe · Alpha | 57,2 FPS | 60,0 FPS · 288 draw call |
| Iris Xe · Topview | 59,6 FPS | 60,0 FPS · 289 draw call |
| Iris Xe · Đường 30m | — | 60,0 FPS · 144 draw call |
| SwiftShader · cùng camera tĩnh hướng Alpha từ Đường 30m | 2,32 FPS · 92 draw call | 2,05 FPS · 95 draw call |

Dòng SwiftShader là phép đối chiếu trước/sau trên renderer phần mềm, không phải tốc độ người chơi trên GPU. Iris Xe dùng ANGLE/OpenGL ES, lấy trung bình `requestAnimationFrame` khoảng 2,5 giây; bản trước không ghi số draw call phần cứng.

## Ngoại thất các tòa nhà — Hòa Lạc

Các cặp ảnh dùng góc nhìn gần tương ứng; độ cao và hướng camera là ước lượng. Ảnh game chụp trực tiếp cảnh Three.js, không chèn ảnh tour hoặc giao diện.

| Game | Ảnh tham chiếu | Chi tiết đối chiếu |
|---|---|---|
| [![Alpha từ quảng trường](screenshots/exterior-alpha.jpg)](screenshots/exterior-alpha.jpg) | [![Alpha trong tour](../reference/panos/alpha/right.jpg)](../reference/panos/alpha/right.jpg) | Dãy hộp trắng giật cấp, khoảng mở lớn dưới nhà, biển α ALPHA, ban công và cửa lùi. |
| [![Sảnh Penrose](screenshots/exterior-alpha-penrose.jpg)](screenshots/exterior-alpha-penrose.jpg) | [![Nền gạch Penrose](../reference/panos/alpha-sanh-penrose/front.jpg)](../reference/panos/alpha-sanh-penrose/front.jpg) | Nền hình thoi sáng/tối, cột vuông, trần nan và khoảng mở hướng ra quảng trường. |
| [![Mái bậc Alpha](screenshots/exterior-alpha-roof.jpg)](screenshots/exterior-alpha-roof.jpg) | [![Cầu thang Alpha từ sân bóng](../reference/panos/bong-ro-bong-chuyen/back.jpg)](../reference/panos/bong-ro-bong-chuyen/back.jpg) | Cầu thang thép liên kết mái vườn, các dải lan can, bồn cây và lối lát trên từng mái. |
| [![Beta](screenshots/exterior-beta.jpg)](screenshots/exterior-beta.jpg) | [![Beta trong tour](../reference/panos/beta/right.jpg)](../reference/panos/beta/right.jpg) | Màn dây leo phủ gần kín mặt đứng và chừa khoảng vào sảnh bên dưới. |
| [![Delta](screenshots/exterior-delta.jpg)](screenshots/exterior-delta.jpg) | [![Delta trong tour](../reference/panos/delta/right.jpg)](../reference/panos/delta/right.jpg) | Bốn dải ban công phía trên sảnh, khung trắng, kính lùi và dây leo hai đầu. |
| [![Epsilon](screenshots/exterior-epsilon.jpg)](screenshots/exterior-epsilon.jpg) | [![Epsilon trong tour](../reference/panos/epsilon/right.jpg)](../reference/panos/epsilon/right.jpg) | Bốn dải ban công hướng ao, cửa vào đối diện bờ và các ô chắn nắng ở mặt bên. |
| [![Gamma](screenshots/exterior-gamma.jpg)](screenshots/exterior-gamma.jpg) | [![Gamma trong tour](../reference/panos/gamma/right.jpg)](../reference/panos/gamma/right.jpg) | Sảnh quay ra trục, dải kính sẫm màu và dây leo trên mặt chính. |
| [![Mái Delta và Epsilon](screenshots/exterior-academic-roofs.jpg)](screenshots/exterior-academic-roofs.jpg) | [![Các mái học thuật nhìn xiên](../reference/panos/toan-canh-ben-trong/front.jpg)](../reference/panos/toan-canh-ben-trong/front.jpg) | Giếng trời và hai tum Epsilon; các dải thiết bị có mái che của Delta; màu mái Beta đối lập. |
| [![Dom A](screenshots/exterior-dom-a.jpg)](screenshots/exterior-dom-a.jpg) | [![Cụm Dom A–D](../reference/panos/ktx-abcd/right.jpg)](../reference/panos/ktx-abcd/right.jpg) | Mái đỏ nhạt, hai tum, đầu hồi sáng có chữ DOMA và các ô hành lang lùi. |
| [![Dom F](screenshots/exterior-dom-f.jpg)](screenshots/exterior-dom-f.jpg) | [![Cụm Dom E–H](../reference/panos/ktx-efgh/right.jpg)](../reference/panos/ktx-efgh/right.jpg) | Đầu hồi cam, ô kính cầu thang, mái tôn sáng và hàng bồn nước. |
| [![Căng tin 1](screenshots/exterior-service.jpg)](screenshots/exterior-service.jpg) | [![Căng tin 1 trong tour](../reference/panos/can-tin-1/front.jpg)](../reference/panos/can-tin-1/front.jpg) | Sảnh ăn một tầng, cột cam, lam cao, sân cây ở giữa và hàng quầy phía sau. |
| [![Căng tin 2](screenshots/exterior-service-west.jpg)](screenshots/exterior-service-west.jpg) | [![Căng tin 2 trong tour](../reference/panos/can-tin-2/right.jpg)](../reference/panos/can-tin-2/right.jpg) | Khung giàn thép, các dãy bàn sáng với ghế xanh/vàng và vách thoáng. |
| [![Võ đường](screenshots/exterior-vo-duong.jpg)](screenshots/exterior-vo-duong.jpg) | [![Gian Võ đường 1](../reference/panos/vo-duong-1/front.jpg)](../reference/panos/vo-duong-1/front.jpg) | Thảm lam, mặt dưới mái xanh, cột mảnh và các dải lam ngang. |
| [![Nhà để xe đầu Alpha](screenshots/parking-vs-ref.png)](screenshots/parking-vs-ref.png) | [![Nhà để xe mái xanh trong tour](../reference/panos/bong-ro-bong-chuyen/left.jpg)](../reference/panos/bong-ro-bong-chuyen/left.jpg) | Mái tôn xanh, lam thoáng và biển xanh cạnh đầu nhà Alpha. Footprint và cự ly tới cổng là ước lượng. |

[Nhà bảo vệ](screenshots/exterior-guardhouse.jpg) dùng polygon OSM; không có ảnh cận đủ rõ để ghép đối chiếu phần mái và cửa.

### Hiệu năng cảnh ngoài trời

Chromium/ANGLE, Intel Iris Xe (TGL GT2, Mesa), **1920 × 1080**, tỉ lệ điểm ảnh 1. Đo cùng camera và thiết lập render trước/sau bằng `renderer.info.render.calls` và khung hình qua `requestAnimationFrame`, khoảng 1,75 giây mỗi góc sau làm nóng. Cảnh không gồm avatar, HUD hay mạng; số FPS quan sát được có giới hạn làm tươi 60 Hz.

| Góc đo | Draw call trước → sau | Tam giác trước → sau | FPS trước → sau |
|---|---:|---:|---:|
| Quảng trường nhìn Alpha | 129 → 164 | 233.419 → 373.755 | 60 → 60 |
| Đồi Tùng nhìn Delta | 60 → 85 | 155.797 → 287.840 | 60 → 60 |

Cửa kính, lan can, lam và bồn cây được dựng bằng instancing; khối tường và mái được gom theo tòa. Ở xa, các chi tiết nhỏ như nan lan can, lỗ thông gió, gân mái và đồ phơi không được vẽ.

## Nhân vật

Nhân vật chuyển thể từ mẫu Malfoid Chibi. Ảnh hiện tại: [nam và nữ 5 góc trong game](screenshots/avatar-male-vs-female.png), [8 kiểu tóc nam](screenshots/avatar-male-hair-8.png), [nữ so với mẫu Sketchfab](screenshots/avatar-ingame-vs-sketchfab.png). Tư thế ngồi lớp học, laptop và giường KTX: xem [docs/avatar-nam.md](avatar-nam.md). Tạo lại mô hình bằng `blender -b --factory-startup --python tools/blender/avatar_campus.py -- --preview-dir /tmp/campus-avatar-preview`.

### Hiệu năng nhân vật

Chromium/ANGLE trên **Intel Iris Xe (TGL GT2), 1920 × 1080**, tỉ lệ điểm ảnh 1. Đo khi GPU dùng chung; mỗi mẫu lấy trung bình `requestAnimationFrame` trong 1,5 giây sau làm nóng, với màn hình 60 Hz. Tổng draw call dưới đây là số đo trực tiếp từ renderer.

| Cảnh | Draw call | Tam giác | Thời gian khung | FPS |
|---|---:|---:|---:|---:|
| 1 avatar gần, không tính cảnh vật | 10 | 55.892 | 16,86 ms | 59,3 |
| 20 avatar gần, không tính cảnh vật | 196 | 1.119.858 | 16,85 ms | 59,3 |
| 20 avatar xa trên 40 m, không tính cảnh vật | 40 | 82.920 | 16,53 ms | 60,5 |
| 20 avatar gần và cảnh Alpha | 328 | 1.424.461 | 16,94 ms | 59,0 |

Chạy lại bằng `node tools/profile-avatars.mjs`; thêm `--screenshots` để chụp ảnh và đo tỷ lệ, tương phản mắt và độ lệch cổ tay. Trong ba cảnh bàn học, bàn phím PC và laptop, độ lệch cổ tay đo được không quá **10 mm**. Kiểm tra tủ đồ và whitelist bằng `node tools/check-campus.mjs --profiles-only`; kiểm tra vào phòng và đồng bộ tư thế ngồi bằng `node tools/check-campus.mjs --interiors-only`. Kiểm tra hướng ghế cạnh bàn bằng `node --experimental-strip-types tools/check-seat-yaw.mjs`.

## Mô hình Blender — tượng, cây và chi tiết ngoài trời

Ảnh trước/sau dùng cùng camera trong cảnh game, riêng cặp trên tim Đường 30m dùng hai góc gần tương ứng. Ảnh tour ở cột cuối, không được chèn vào cảnh chơi. Tượng được đặt lại theo tỷ lệ ước tính từ tour, nên kích thước trên cùng camera có thể khác bản trước.

| Vị trí | Game trước | Game sau | Tour |
|---|---|---|---|
| The Thinker | [![The Thinker trước](screenshots/blender-thinker-before.jpg)](screenshots/blender-thinker-before.jpg) | [![The Thinker sau](screenshots/blender-thinker-after.jpg)](screenshots/blender-thinker-after.jpg) | [![Tượng đồng The Thinker](../reference/crops/the-thinker/the-thinker-left.jpg)](../reference/panos/the-thinker/left.jpg) |
| Four Wise Monkeys | [![Four Wise Monkeys trước](screenshots/blender-monkeys-before.jpg)](screenshots/blender-monkeys-before.jpg) | [![Four Wise Monkeys sau](screenshots/blender-monkeys-after.jpg)](screenshots/blender-monkeys-after.jpg) | [![Ba tượng khỉ, ghế và chỗ trống](../reference/crops/four-wise-monkeys/four-wise-monkeys-left.jpg)](../reference/panos/four-wise-monkeys/left.jpg) |
| Self Made Man | [![Self Made Man trước](screenshots/blender-self-before.jpg)](screenshots/blender-self-before.jpg) | [![Self Made Man sau](screenshots/blender-self-after.jpg)](screenshots/blender-self-after.jpg) | [![Tượng Self Made Man đục ra khỏi đá](../reference/crops/self-made-man/self-made-man-front.jpg)](../reference/panos/self-made-man/front.jpg) |
| Vườn Cóc Tiến sĩ | [![Vườn Cóc trước](screenshots/blender-frogs-before.jpg)](screenshots/blender-frogs-before.jpg) | [![Vườn Cóc sau](screenshots/blender-frogs-after.jpg)](screenshots/blender-frogs-after.jpg) | [![Cóc Tiến sĩ đội mũ, ôm bằng](../reference/crops/vuon-coc-tien-si/vuon-coc-tien-si-left.jpg)](../reference/panos/vuon-coc-tien-si/left.jpg) |
| Cây trước Alpha | [![Cọ trước](screenshots/blender-trees-before.jpg)](screenshots/blender-trees-before.jpg) | [![Cọ sau](screenshots/blender-trees-after.jpg)](screenshots/blender-trees-after.jpg) | [![Hàng cọ nhìn từ Penrose](../reference/panos/alpha-sanh-penrose/back.jpg)](../reference/panos/alpha-sanh-penrose/back.jpg) |
| Đường 30m | [![Đường 30m trước](screenshots/detail-avenue.png)](screenshots/detail-avenue.png) | [![Đường 30m sau](screenshots/blender-avenue-road-after.jpg)](screenshots/blender-avenue-road-after.jpg) | [![Đường 30m trong tour](../reference/panos/duong-30m/front.jpg)](../reference/panos/duong-30m/front.jpg) |
| Sảnh Penrose, Alpha | [![Alpha trước](screenshots/blender-alpha-before.jpg)](screenshots/blender-alpha-before.jpg) | [![Alpha sau](screenshots/blender-alpha-after.jpg)](screenshots/blender-alpha-after.jpg) | [![Sảnh Penrose trong tour](../reference/panos/alpha-sanh-penrose/right.jpg)](../reference/panos/alpha-sanh-penrose/right.jpg) |

Từ trái sang phải: khỉ bịt tai, chân vắt; khỉ che mắt, một chân thõng; khỉ che miệng, hai chân gập. Ba pho có dáng mảnh, áo quần gấp nếp, ủng và đồng nâu đen loang xanh nhẹ; phần phải ghế để trống như tour. Cóc Tiến sĩ dùng đá màu ngà, mắt ít lồi, mũ hơi nghiêng và bằng cuộn. Bệ, bia và vườn tượng không bị thay thế khi mô hình tải xong. Cây có hai mức chi tiết. Xem thêm [chữ cam trước Alpha](screenshots/blender-letters-after.jpg) và [mặt Cầu Meta trong game](screenshots/blender-meta-after.jpg) với sàn ván, cọc gỗ và xích võng theo [tour](../reference/panos/cau-meta/right.jpg).

Khi cố tình trả HTTP 404 cho file The Thinker, [bản dựng sẵn vẫn hiện trên bệ](screenshots/blender-thinker-fallback.jpg) và cảnh tiếp tục vẽ.

### Hiệu năng ngoài trời — trước/sau Blender

Chromium có cửa sổ, ANGLE/OpenGL trên Intel Iris Xe (TGL GT2, Mesa), 1920 × 1080, DPR 1. FPS dùng trung bình `requestAnimationFrame` trong 1,65 giây sau làm nóng. Chỉ dựng cảnh ngoài trời, không gồm avatar, giao diện hay mạng. **Đo khi GPU dùng chung** và màn hình giới hạn 60 Hz; không quy riêng chênh lệch FPS cho các mô hình.

| Góc đo | Draw call trước → sau | Tam giác trước → sau | FPS trước → sau |
|---|---:|---:|---:|
| Lối bên Võ đường nhìn Alpha ([trước](screenshots/blender-avenue-before.jpg) / [sau](screenshots/blender-avenue-after.jpg)) | 72 → 81 | 185.957 → 205.975 | 59,4 → 58,8 |
| Trên tim Đường 30m | — → 93 | — → 235.319 | — → 59,6 |
| Alpha — Sảnh Penrose | 215 → 240 | 539.451 → 574.632 | 33,3 → 58,2 |
| Cây trước Alpha (ảnh tĩnh) | 84 → 81 | 227.410 → 237.164 | — |

Các số draw call và tam giác lấy từ `renderer.info.render` ở cùng góc nhìn. Có thể chụp lại và đo bản hiện tại bằng `HEADED=1 CHROME_FLAGS='--use-gl=angle --use-angle=gl --ozone-platform=x11' node tools/blender/profile-campus.mjs after`. **39 GLB** tượng, ngoại thất và nội thất nặng **1,37 MB**. Tại thời điểm đối chiếu, toàn bộ GLB và WebP trong `public/models/`, tính cả avatar và ảnh bảo tàng, nặng **3,22 MB**. Xem [bảng tài sản, nguồn và nơi dùng trong phòng](../public/models/ASSETS.md).

Ảnh và draw call nội thất: [lớp Alpha](interiors/alpha-class.md), [không gian công cộng Alpha](interiors/alpha-public.md), [Beta–Delta](interiors/beta-delta.md), [Epsilon–Gamma](interiors/epsilon-gamma.md), [ký túc xá](interiors/dorm.md), [phòng y tế](interiors/service.md).
