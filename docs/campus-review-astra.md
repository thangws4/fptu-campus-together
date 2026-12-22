# Review độc lập Campus Together — Astra

## Tiến độ
- [x] Khảo sát report cũ, layout, công cụ chụp và dữ liệu world.
- [x] Topview: đã so mặt thẳng xuống và khung trực giao; xem [mặt bằng](#mặt-bằng).
- [x] Pano ngoài trời: 32/32 · 24, 27, 28, 30, 15, 16, 12, 19, 11, 18, 31, 29, 22, 14, 13, 21, 23, 50, 56, 66, 73, 78, 81, 88, 108, 110, 111, 100, 96, 94, 98, 97
- [x] Sảnh/phòng: 47/47 · 48, 47, 34, 42, 33, 46, 45, 38, 37, 36, 35, 41, 49, 43, 40, 54, 55, 53, 52, 62, 63, 64, 65, 59, 67, 61, 60, 72, 71, 70, 77, 75, 229, 92, 82, 91, 85, 86, 89, 90, 87, 84, 112, 113, 104, 103, 102
- [x] [Đo màu Lab/HSV và ΔE](#bảng-màu) · 57/57 cặp, đã đối chiếu lại từ ảnh gốc.
- [x] [Kiểm chứng camera, độ phủ, giao cắt, kích thước mái](#kiểm-chứng-phục-vụ-sửa).
- [x] [Đối chứng 16h26](#đối-chứng-16h26) · 16 cảnh bị ảnh hưởng bởi cập nhật song song, 29 mặt và 1 ảnh trực giao.
- [x] [Top 20 và spec sửa](#thứ-tự-sửa) · 4 blocker, 16 major. [Kiểm lần cuối](#đối-chứng-cuối) lúc 16:32.

## Phạm vi và nguyên tắc
- Review độc lập, không sửa source/asset/test. Mọi script tạm nằm trong `/tmp/review-campus/`.
- Dùng ảnh 6 mặt `reference/panos/<scene>/{front,right,back,left,up,down}.jpg`, layout đã đăng ký trong `reference/layout.md`, và ảnh game chụp lại từ mã hiện tại ở cùng pose/FOV 90°.
- Tọa độ game dùng `(x,z)` mét; mọi sai số tuyệt đối của mốc topview phải ghi rõ RMS nắn ảnh 4,54 m khi nguồn không đủ chính xác hơn.
- Phân loại: **blocker** = sai/thiếu làm hỏng nhận diện hoặc điều hướng toàn khu; **major** = sai lớn về vị trí/kích thước/màu/vật thể nhìn rõ; **minor** = sai chi tiết cục bộ.

## Cách đọc
**Đọc [đối chứng 16h26](#đối-chứng-16h26) trước khi dùng các phiếu 15h49.** Bản mới đã bỏ cây xuyên sân 3–4, thông giữa hồ và thân cây sát máy 16. Những tọa độ giao cắt bên dưới chỉ dùng để kiểm hồi quy. Thứ tự sửa cuối báo cáo đã trừ các lỗi này.

**Lưu ý về pano28**. [Đối chứng camera](#cố-định-phiên-bản-và-camera) xác nhận hiện tượng mất cỏ sân trong ảnh phối cảnh do thông số chụp. Loại nhận xét này khỏi yêu cầu sửa game.

**Giữ mạng mốc chính; ưu tiên sửa lớp phủ và những gì thấy từ mắt người.** Không kéo tâm nhà theo chênh lệch vài mét của một mái nghiêng. Xem [thứ tự sửa](#thứ-tự-sửa) và [bảng màu](#bảng-màu).

### Bằng chứng đã chuẩn bị
- Pose ngoài trời và trong nhà: `tools/fidelity-audit-poses.mjs`.
- Công cụ chụp tương ứng: `tools/capture-fidelity.mjs` (chạy bản tạm trong `/tmp/review-campus/`).
- Dữ liệu footprint, hồ, sân, cây, vật thể: `src/world/campus-layout.ts`, `src/world/landscape-layout.ts`, `src/world/materials.ts`.

## Nhật ký review
### 2026-12-16 — Khởi tạo
- File report cũ chưa tồn tại; bắt đầu từ đầu.
- `docs/fidelity-audit.md` có bảng 79/79 pano và các nhận xét trước đó; dùng để lập danh sách kiểm tra, không coi là kết luận.
- Bản dựng hiện tại khai báo các khối chính Alpha/Beta/Delta/Epsilon/Gamma, DOM A–H, Căng tin 1/2, Võ đường, y tế, ATM, nhà bảo vệ, Twitter Bean, sân thể thao, 4 hồ/ao và các dải cây; sẽ kiểm chứng bằng ảnh render.

## Mặt bằng

[Ảnh thật | game trực giao](screenshots/review-campus/topview-down-ref-game.jpg) · [Ảnh thật | game phối cảnh đúng pano28](screenshots/review-campus/perspective.jpg). Khung 1.024², tâm (9,93;25,83), cạnh 585 m, phía trên ảnh là phương vị −73,478° **không phải Bắc**. Khung trực giao dùng chế độ aerial ở y=420, bỏ thị sai khi kiểm mặt đất. Khung phối cảnh y=292,5, FOV 90°, giữ thị sai và mức chi tiết bình thường. Cả hai dùng game tại localhost:5173, 12:00, Playwright cô lập mạng chơi, chỉ điều khiển máy, ẩn avatar/HUD, không chỉnh ảnh sáng lên. Đọc số liệu từ layout của chính trang. Ảnh đen và ô thiếu của lần chuẩn bị trước **không** dùng làm bằng chứng.

- **Blocker – dải cây**: hai cụm DOM và các dải sau Alpha, quanh Gamma đáng lẽ nằm trong nền tán liên tục; ảnh game chỉ có chấm nhỏ trên bãi vàng. Đảo Cóc lại còn khối cây rõ. Đây là lỗi nhìn thấy, chưa kết luận cây không được tạo. Phải kiểm cả mức chi tiết xa lẫn tán gần.
- **Major – biến mất theo phép chiếu**: sân 1–4 có dải cỏ rõ ở trực giao nhưng hòa vào nền ở mặt dưới phối cảnh. Không dựng thêm sân; kiểm cắt chi tiết và độ sâu trước khi đổi vật liệu. Vùng đồi thông hiện một miếng tối tứ giác có cạnh thẳng cắt ngang lối.
- **Major – rìa trường**: ảnh thật có công trường đất cam phía sân 3–4, vành cây, mặt nước nhỏ và đường ngoài; game có nền vàng trống, hàng mái xanh sát ranh đông và nhánh đường cụt. Tách phần phải khớp trong ranh khỏi cảnh nền ngoài ranh; không suy diễn công năng từ màu mái.
- **Đúng cấp toàn cục**: thứ tự Alpha–Beta–Delta/Epsilon–Gamma, hai cụm DOM so le, hai nhà ăn, hồ có đảo và hồ thuôn, trục gạch, cụm sân hai đầu đều đọc được. Các ô giếng trời, viền mái, nền đất và mật độ ven đường không đạt cùng mức. Dùng [phép nắn và OSM](../reference/layout.md) khi chỉnh, không lấy ghim tour làm tâm tòa.

### Gabarit và quyết định theo khu

Bảng là **mốc giữ/khóa của game** lấy trực tiếp từ `buildings`, `courts`, `lakes`, `parkingGate`; không phải đo lại hiện trường. Kích thước hộp bao theo hai trục local, yaw Three.js quanh +Y, không phải phương vị camera. Cột cuối = khoảng cách từ điểm mái chọn trên ảnh 28 đến tâm game (m), **không phải lệnh dịch**. Với nước phải dùng polygon và lỗ đảo; `at` Hồ Sen là neo của mô hình. Ký hiệu —: không đủ mốc độc lập. Mỗi tên mở crop 28 thật trái, game phải.

|Đối tượng|x; z (m)|D×R (m)|yaw °|Dư mái|
|---|---|---|---:|---:|
|[alpha](screenshots/review-campus/map-alpha.jpg)|244.3; 59.6|128.7 × 21.4|+37.6|2.6|
|[beta](screenshots/review-campus/map-beta.jpg)|72.4; -4.4|47.8 × 46.4|-51.2|0.2|
|[delta](screenshots/review-campus/map-delta.jpg)|45.5; -77.4|88.3 × 44.9|+48.4|4.6|
|[epsilon](screenshots/review-campus/map-epsilon.jpg)|-38.8; -98.2|49.3 × 47.7|+69.1|4.9|
|[gamma](screenshots/review-campus/map-gamma.jpg)|-144.2; 56|48.3 × 46.9|+38.4|3.8|
|[dom-a](screenshots/review-campus/map-dom-a.jpg)|51.9; 78.2|59.3 × 17|-0.5|7.0|
|[dom-b](screenshots/review-campus/map-dom-b.jpg)|80.5; 112|59.3 × 17|-0.5|6.2|
|[dom-c](screenshots/review-campus/map-dom-c.jpg)|48.8; 132.2|59.3 × 17|-0.5|3.5|
|[dom-d](screenshots/review-campus/map-dom-d.jpg)|77.5; 167.1|59.3 × 17|-0.5|3.3|
|[dom-e](screenshots/review-campus/map-dom-e.jpg)|-104.2; 124.2|59.5 × 17|+0.2|6.4|
|[dom-f](screenshots/review-campus/map-dom-f.jpg)|-78.9; 158.8|53.6 × 18.2|+0.5|3.8|
|[dom-g](screenshots/review-campus/map-dom-g.jpg)|-175.8; 149.7|57.7 × 15.8|+0.5|4.4|
|[dom-h](screenshots/review-campus/map-dom-h.jpg)|-146.5; 183.9|58.4 × 16.4|-0.1|4.8|
|[service](screenshots/review-campus/map-service.jpg)|-2.9; 76.6|57.6 × 41.8|-50.7|4.7|
|[service-west](screenshots/review-campus/map-service-west.jpg)|-231; 78.3|61.8 × 37.1|-50.5|3.5|
|[clinic](screenshots/review-campus/map-clinic.jpg)|-33.62; 53.14|15.09 × 10.78|+134.0|—|
|[tpbank-atm](screenshots/review-campus/map-tpbank-atm.jpg)|125.13; 80.84|3.82 × 4.23|+36.7|—|
|[guardhouse](screenshots/review-campus/map-guardhouse.jpg)|-156.6; -97.9|14.3 × 8.8|-85.4|—|
|[vo-duong](screenshots/review-campus/map-vo-duong.jpg)|162.5; 97.83|65.39 × 27.39|-45.4|—|
|[dom-cafe](screenshots/review-campus/map-dom-cafe.jpg)|133; 71.5|17.2 × 10.56|-135.4|—|
|[parking](screenshots/review-campus/map-parking.jpg)|308.39; 10.53|14.23 × 18.47|+112.0|—|
|[thinker-pavilion](screenshots/review-campus/map-thinker-pavilion.jpg)|181.12; 61.42|18.07 × 11.09|+38.8|—|
|[football-1](screenshots/review-campus/map-football-1.jpg)|160.9; 188|51.4 × 26.9|+40.8|—|
|[football-2](screenshots/review-campus/map-football-2.jpg)|132.7; 152.5|39.7 × 21.7|+39.4|—|
|[football-3](screenshots/review-campus/map-football-3.jpg)|-189.09; -19.04|47.31 × 27.58|+37.1|—|
|[football-4](screenshots/review-campus/map-football-4.jpg)|-144.9; -42.87|45.94 × 27.37|+19.7|—|
|[basket-1](screenshots/review-campus/map-basket-1.jpg)|306.4; 66.6|30.2 × 18.2|-50.6|—|
|[basket-2](screenshots/review-campus/map-basket-2.jpg)|320; 55.6|30.2 × 16.7|-50.6|—|
|[volley](screenshots/review-campus/map-volley.jpg)|332.6; 45.3|30.1 × 15.9|-50.7|—|
|[workout](screenshots/review-campus/map-workout.jpg)|191.44; 165.67|21.91 × 9.95|-54.9|—|
|[sen](screenshots/review-campus/map-sen.jpg)|186; -30|158.35 × 135.72|-49.9|—|
|[sung](screenshots/review-campus/map-sung.jpg)|-20.92; 138.51|139.8 × 53.33|-52.1|—|
|[south-pond](screenshots/review-campus/map-south-pond.jpg)|28.7; 246.7|101 × 69.9|-1.1|—|
|[thien-nga](screenshots/review-campus/map-thien-nga.jpg)|-53.02; -24.12|75.3 × 61.3|-21.7|—|
|[ticket-gate](screenshots/review-campus/map-ticket-gate.jpg)|289.13; -3.38|20 × 6|-52.4|—|

### Chi tiết ngoài trục và rìa

Đối chiếu thêm 81 ô [mặt 5 cấp 3 của tour](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/8_4.jpg) ghép 4.608². Cùng khung nhưng mái cao xô ra mép ảnh: so chi tiết, không ép viền trùng ảnh trực giao.

|Mức · ảnh 28|Nhận xét và chỉ dẫn|
|---|---|
|major · [Alpha / N16](screenshots/review-campus/hi-a.jpg)|Giữ sân vát 49×39 m, yaw +40,9°, chữ tại (256,51;90,51) dài 37,6 m, 6 cọ, đảo bia (279,61;107,26), chòi (283,68;65,20), hai lối xe. Thiếu độ nổi của ô xanh, lối ngang trắng, cụm kỹ thuật giữa mái và bóng cây che hai cánh. Không đặt dầm ngang cổng. Khung cắt mép nhà xe, kiểm thêm 12/98.|
|major · [Epsilon–Delta](screenshots/review-campus/hi-delta.jpg)|Epsilon có lỗ mái hướng ngang ảnh, game trực giao là miếng sáng dọc; kiểm lại cả phối cảnh trước khi xoay. Delta có hai mái phụ lớn **dài theo chiều sâu** và một ô nhỏ ở giữa; game hai ô lớn dẹt theo chiều dài nhà. Bổ sung hai hộp trắng ở tam giác cỏ giữa hai tòa, vạt cây sát chân, thu nhánh nối gạch thô.|
|major · [Gamma–DOM](screenshots/review-campus/hi-dom.jpg)|Gamma đúng hai ô xanh nhạt, thiếu dải mái trắng dài và tách mép khối giữa. DOM E–H thiếu độ sâu khe mái giữa và vành cây. Giữ trục ngang X, không xoay DOM theo cạnh màn hình. Đồi Thông (−81,50;80,94), 47×28 m, +61,7°, cao 2,85 m: hòa rìa vào đất, không để thấy cạnh bản vá.|
|major · [ao nam và Hồ Súng](screenshots/review-campus/hi-pond.jpg)|Ao (28,7;246,7) nước nhạt đục, chỉ có nét tối mảnh ở phần khuyết, game vệt chữ L vàng rộng và nước ngọc. Giữ ranh OSM cho đến khi đo được bờ, làm hẹp phần lộ, thêm cây che đường hai bên và dải trắng cắt lối chéo; không nối hai hồ.|
|major · [bãi xe, mái che và ranh](screenshots/review-campus/hi-north.jpg)|Dải sẫm dài có thật; **không xóa cả 10 mái** từ (−156;−140) đến (183;−131). Thiếu cây xen, nền tiếp nối, xe dưới tán, đường sát ranh nhạt và mặt nước ngoài trường. Giữ sân xám (−96,72;−98,76) ít xe, không tự gắn chức năng. [Nhà bảo vệ](screenshots/review-campus/map-guardhouse.jpg) có footprint OSM nhưng ảnh là đất thi công, không đủ chứng cứ đổi vị trí hoặc xóa.|
|major · [trục và sân](screenshots/review-campus/east.jpg)|Giữ đường rộng 30 m qua (−226;22,46) → (−12;23,63) → (45,97;23,95) → (67,99;32,29) → (132,62;30,05); thêm dải gạch sáng liền ngang và vành cây/vịnh đỗ cạnh Gamma (−101,87;23,06), sau Alpha (232,64;42,43). Giữ trục Đồi Tùng (−4,46;−10,02) 47×34 m +90° cao 2,55 m.|
|minor · [vành ngoài](screenshots/review-campus/park.jpg)|Ảnh có ít nhất hai vùng nước ngoài ranh ở khoảng pixel (890,127) và (877,560), nền game trống. Dùng mảng nền theo ảnh, không thêm hồ tương tác hoặc đường đi qua ranh. Cần phân biệt công trường tại ngày chụp với kiến trúc lâu dài.|

## Phiếu từng pano

Đã dùng 426 mặt cục bộ và lấy 48 mặt U/D thiếu từ `mobile/4.jpg`, `mobile/5.jpg` theo từng thư mục trong [XML](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/Tour360.xml). **Nhấn tên** để xem đủ 6 cột F/R/B/L/U/D (trước/phải/sau/trái/ngửa/đứng nhìn xuống), hàng trên thật, dưới game. Nhấn chữ mặt để so ngang 448². Mã theo XML tiếng Việt, không suy theo số trong slug. W = thế giới, L = mét local của phòng; phòng dùng tâm tòa bên trên để tìm khu, không cộng thẳng hai hệ tọa độ. Góc F từ −Z theo chiều kim đồng hồ. Pose dùng `tools/fidelity-audit-poses.mjs`, hướng theo mốc hoặc ước lượng; riêng 14 dùng 24,87° trong tool (layout ghi 24,47°). 82/84/86 chuyển local sang W theo khung nhà ăn mở. Y là cao độ mắt, không phải chiều cao tòa. Đây là so khung hình, không kiểm va chạm hay hoạt động cửa.

**B/V/M**: điểm thị giác 0–5 cho bố cục / vị trí tương đối / màu vật liệu. 5 gần trùng, 4 nhận diện đúng có sai nhỏ, 3 đúng khối nhưng thiếu lớp hoặc lệch vài mốc, 2 sai mảng lớn, 1 sai hướng hoặc mất chủ thể, 0 không có. Mức áp cho cả cụm vấn đề trong dòng, theo tác động lớn nhất. **ΔL/ΔS** = game trừ thật, trung bình đều 6 mặt thu 112², L* ICC Lab (0–100) và S HSV (điểm %), làm tròn; gồm trời, bóng và vật che, không dùng như ΔE vật liệu. “Thiếu” nghĩa là thiếu trong góc nhìn, không mặc định không có mesh. Các số đo vật liệu riêng ở cuối.

### Toàn cảnh, trục và cổng

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano28 · Topview](screenshots/review-campus/topview-6faces.jpg)|W 9.93; 25.83 · 292.50 · -73.5°|blocker · 4/3/2 · +8/-1|[D](screenshots/review-campus/p28-down.jpg) Nhận ra 5 tòa và cụm ao, nhưng mất thảm sân, tán, dải ngoài; F/R/B/L chỉ có nền vàng, U trời trơn thay mây. Khôi phục độ phủ trước khi dời nhà.|
|[pano24 · Toàn cảnh bên ngoài](screenshots/review-campus/toan-canh-ben-ngoai-6faces.jpg)|W 252.38; 276.69 · 132.00 · -105.9°|major · 3/3/2 · +16/-17|[R](screenshots/review-campus/p24-right.jpg) Alpha, sân xanh và hồ đúng phía; thiếu đường có cây, mặt nước bên đường, cụm nhà ngoài ranh và vạt đất ở D. Giảm mép bản đồ lộ dưới chân trời, thêm lớp cảnh xa.|
|[pano27 · Toàn cảnh từ bên trong](screenshots/review-campus/toan-canh-ben-trong-6faces.jpg)|W -33.51; 25.12 · 76.00 · 17.7°|major · 4/3/2 · +13/-14|[D](screenshots/review-campus/p27-down.jpg) Hồ oval và hai tòa đúng cặp; bờ trơ, bãi đỏ thành cam, mái nhà ăn trắng bệt, mất mảng rậm ngăn đường với DOM. Trồng theo hai mép, chừa hành lang nhìn hồ.|
|[pano15 · Đường 30m](screenshots/review-campus/duong-30m-tren-cao-6faces.jpg)|W -32.64; 22.35 · 45.00 · 20.5°|major · 4/3/2 · +14/-7|[R](screenshots/review-campus/p15-right.jpg) Đúng trục và ô đỗ, thiếu đai cây che phần lớn xe cùng mái thấp sau hàng cây; vạch ngang nhạt bị đứt, chân trời nhiều mây khối thừa. Khôi phục xen kẽ dải bóng và gạch hồng.|
|[pano16 · Đường 30m](screenshots/review-campus/duong-30m-6faces.jpg)|W 25.6; 29.2 · 1.67 · 94.8°|blocker · 2/2/2 · +15/+24|[R](screenshots/review-campus/p16-right.jpg) Thân cây cắt chính giữa R, tán che U và chân lấn D thay vì đứng ngoài lối; Beta lộ quá lớn bên F, mất đường nhìn tới Alpha và dãy xe dưới tán. Gạch cam sáng sạch, thiếu bóng lá và bó vỉa. Kiểm tra pose trước khi dịch hàng.|
|[pano12 · Cổng soát vé xe](screenshots/review-campus/cong-chinh-6faces.jpg)|W 278.8; 1.31 · 1.62 · -10.9°|blocker · 2/1/2 · +12/+10|[R](screenshots/review-campus/p12-right.jpg) Biển xanh đúng phía nhưng Alpha nằm B thay vì mép F, L thấy hồ thay hàng rào sân; D và dưới mái thành cỏ thay gạch. Phải giải lại máy và hướng tiếp cận, liền mặt lát xám, tăng chiều dày lam, biển tròn và chòi trắng; không nhập vào cổng N16.|
|[pano50 · Trước tòa nhà Alpha](screenshots/review-campus/alpha-6faces.jpg)|W 313.31; 110 · 38.00 · -125.2°|major · 4/3/2 · +16/-8|[R](screenshots/review-campus/p50-right.jpg) Nhận ra khối ca-rô, sân kẻ chéo và cụm xanh; thiếu tán che tầng thấp, cờ/biển ven đường, các mái xanh nhỏ phía đối diện ở D. Mặt tiền trắng phẳng, sân đỏ nâu tối; giữ hai nhánh xe.|
|[pano30 · Tượng The Thinker](screenshots/review-campus/the-thinker-6faces.jpg)|W 201.8; 71.9 · 1.65 · 74.0°|major · 4/4/2 · +27/-2|[L](screenshots/review-campus/p30-left.jpg) Đúng tượng, bệ, ô sỏi và nhà kính phía sau. So F/R thiếu bụi rậm ôm góc, dây rủ, bóng sát lam và bồn dọc tường; D khe cỏ vàng chói, bê tông quá nhẵn. Không dời tượng (198,79;68,15).|

### Eaux, đồi và Rừng Trúc

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano19 · Hồ Sen](screenshots/review-campus/ho-sen-6faces.jpg)|W 181.34; -24.71 · 16.80 · 109.5°|major · 4/3/2 · +5/-1|[L](screenshots/review-campus/p19-left.jpg) Giữ đảo và cung Meta; mép đảo lộ dải đất góc cạnh dưới các thân đều như vườn, thiếu tán rủ sát mặt. R thiếu vành cây giấu đường; D lá li ti phủ đều hơn các bè lớn có khoảng nước và ánh trời thật.|
|[pano11 · Cầu Meta](screenshots/review-campus/cau-meta-6faces.jpg)|W 176.45; 4.88 · 0.97 · -1.0°|major · 4/4/3 · +18/+9|[B](screenshots/review-campus/p11-back.jpg) Cung gỗ, cột vuông và xích nhận ra được; gỗ quá sáng, tương phản ván thấp, vụng hầu như không phản tán. Bổ sung bụi cầu, tán che, khe ván và bóng xích; giữ hai đầu cùng bờ.|
|[pano13 · Đồi Thông](screenshots/review-campus/doi-thong-6faces.jpg)|W -68.31; 102.65 · 1.64 · 112.4°|major · 4/3/2 · +12/+4|[F](screenshots/review-campus/p13-front.jpg) Lối đúng cong, nhưng bên kia nước trắng trống thay đầu hồi cam sau tán. Thông như cành khô, thiếu tầng lá trên U và bóng chéo; ghế trắng sát hàng xích lộ rõ hơn ảnh. D cần gạch cũ xám và vai cỏ.|
|[pano21 · Hồ Súng](screenshots/review-campus/ho-sung-6faces.jpg)|W -30.27; 127.56 · 7.92 · -130.6°|blocker · 3/2/2 · +3/-1|[R](screenshots/review-campus/p21-right.jpg) Nhiều thân thông mọc giữa nước, cả D có thân. Chòi F, bậc B và đầu hồi cam còn đúng thứ tự, nhưng bờ bị trơ, thiếu hàng cây và phản chiếu, nước kém vàng. Loại thân khỏi polygon nước, không di chuyển hồ.|
|[pano22 · Hồ Thiên Nga](screenshots/review-campus/ho-thien-nga-6faces.jpg)|W -81; 9.52 · 10.30 · -33.0°|major · 4/3/2 · +11/-7|[D](screenshots/review-campus/p22-down.jpg) Còn chữ FPTU, hai tòa và bồn tròn, nhưng dưới máy từ tán kín thành gạch, xe và một chỏm cây; R thừa khoảng cam trống. Khép vành cây quảng trường, làm nổi tia nước, viền bồn và bóng.|
|[pano14 · Đồi Tùng](screenshots/review-campus/doi-tung-6faces.jpg)|W -17.98; -8.96 · 1.64 · 24.9°|major · 4/3/2 · +22/+1|[R](screenshots/review-campus/p14-right.jpg) Giữ chuỗi hồ–đá–đồi. Mảng cỏ vàng nhạt, tùng hình thoi thưa, phiến đá nhô khỏi sườn như bục; thiếu dải xanh đậm ép mép nước và bóng dài. Hạ mép nổi, biến thiên cỡ viên và chân tán.|
|[pano29 · Tượng Self Made Man](screenshots/review-campus/self-made-man-6faces.jpg)|W -2.36; -1.05 · 3.90 · 4.9°|major · 3/3/2 · +15/+3|[F](screenshots/review-campus/p29-front.jpg) Tượng đúng hướng chung nhưng nhỏ trên bệ, khuất giữa tùng, D đường đá lệch khỏi trục đứng; các hàng tùng thưa lộ nền chanh, thiếu cỏ khô và vành rừng. Mở nón nhìn từ chân đồi tới bệ (−2,82;−9,53).|
|[pano23 · Rừng Trúc](screenshots/review-campus/rung-truc-6faces.jpg)|W -185.47; 79.9 · 1.58 · -36.6°|blocker · 1/1/2 · +28/+11|[F](screenshots/review-campus/p23-front.jpg) Thật đứng ở ngã rẽ trên gạch; game nhìn dọc cỏ giữa thân trúc, D gần hết là cỏ, B/L đường chạy lệch. Tán ngửa hở, thân quá to và sáng, thiếu lớp lá khô. Căn lại giao điểm rồi khép hành lang, không nâng thành đồi.|

### Giảng đường và các dịch vụ nhìn từ ngoài

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano56 · Trước tòa nhà Beta](screenshots/review-campus/beta-6faces.jpg)|W 28.58; 27.58 · 10.50 · -8.6°|major · 3/3/2 · +11/+0|[R](screenshots/review-campus/p56-right.jpg) Màn dây leo bị chia thành hàng bụi lộ nhiều ô trắng; tầng trệt thiếu bóng sâu, F/B/D thiếu hàng cây che xe và bóng phủ gạch. Giữ mái than ô kem, tăng độ liền của rèm xanh trên hai mặt.|
|[pano66 · Trước tòa nhà Delta](screenshots/review-campus/delta-6faces.jpg)|W -10.12; -17.94 · 15.00 · -18.9°|major · 3/3/2 · +13/-10|[R](screenshots/review-campus/p66-right.jpg) Delta đúng phía Epsilon nhưng mặt đứng lặp ô kính thay dải ban công, góc thiếu mảng leo kín và bảng đứng trước cửa; D hụt tượng và trục bậc. Không kéo tòa tới máy; đối chiếu chéo 14/29 để sửa điểm nhìn.|
|[pano73 · Trước tòa nhà Epsilon](screenshots/review-campus/epsilon-6faces.jpg)|W -58.63; -45.93 · 12.38 · -48.5°|major · 3/3/2 · +8/-8|[R](screenshots/review-campus/p73-right.jpg) Đúng quan hệ hồ–Epsilon–Delta, nhưng mất đường ngang sâu của ban công và bóng tầng, dải dây leo thừa giữa các ô, hiên xám lấn sân hồng. L/B vòi nước quá nhỏ; D lộ bờ trong khi ảnh thật chỉ là nước.|
|[pano78 · Trước tòa nhà Gamma](screenshots/review-campus/gamma-6faces.jpg)|W -104.55; 18.96 · 12.00 · -204.1°|major · 3/3/2 · +11/-9|[R](screenshots/review-campus/p78-right.jpg) Cổng vào Gamma khó đọc giữa các dải kính trắng; bụi xanh thẳng cắt nền đỏ chéo. Thiếu tầng cây cao, ô vạch ngang bản rộng và hàng xe dài cạnh nhà; D bãi xe tràn vào góc máy. Giữ tâm nhà, kiểm lại bãi theo 28.|
|[pano81 · ATM](screenshots/review-campus/dich-vu-atm-6faces.jpg)|W 121.33; 83.95 · 1.62 · 12.0°|major · 3/3/2 · +16/+16|[F](screenshots/review-campus/p81-front.jpg) Khối ATM và mái chung sau đúng góc; kính trắng đục, biển ngả rượu đỏ, thiếu màn hình màu bên hông, cọ và bồn góc. D/R/B phải là mặt xám liền có bó vỉa, không phải đường gạch đỏ chia bởi nêm cỏ.|
|[pano88 · Phòng y tế](screenshots/review-campus/dich-vu-phong-y-te-6faces.jpg)|W -24.34; 43.36 · 1.63 · 126.1°|major · 3/3/2 · +25/+2|[B](screenshots/review-campus/p88-back.jpg) Nhà thấp và ô cam bên R đúng, nhưng xe án ngay máy B/D, vạch đỗ và rãnh thu nước biến thành bê tông trơn; F lộ cả nhà ăn. Thêm cây sát hiên, bụi lá hai bên, gạch cũ, kiểm ô xe (−25,65;40,83).|
|[pano18 · Tượng Four Wise Monkeys](screenshots/review-campus/four-wise-monkeys-6faces.jpg)|W 103.61; 59 · 1.32 · 3.5°|major · 3/3/2 · +18/+8|[L](screenshots/review-campus/p18-left.jpg) Đã dùng góc hiệu chỉnh trong layout: đúng ghế, bia và khung trắng, nhưng thiếu đầu hồi cam ngay sau bên trái, hàng rào lá vàng, biển cấm đỗ và ghế đá; R góc cọ rậm biến thành quảng trường trống. Không nhân đôi khỉ.|
|[pano31 · Vườn Cóc Tiến sĩ](screenshots/review-campus/vuon-coc-tien-si-6faces.jpg)|W 85.47; 50.52 · 1.19 · 294.5°|major · 4/4/3 · +23/-4|[L](screenshots/review-campus/p31-left.jpg) Đã dùng góc hiệu chỉnh: đúng tượng, bệ vuông và giàn. Ô sỏi D/L phẳng tối, hàng rào thẳng như hộp, thiếu cụm lá cam hai góc, ghế lọt sau cây và bóng tán; giữ lối phiến tới đường.|

### DOM, thể thao và hiên giặt

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano108 · Khu KTX A-B-C-D](screenshots/review-campus/ktx-abcd-6faces.jpg)|W 157.05; 127.61 · 64.14 · 194.7°|major · 4/3/2 · +18/-8|[D](screenshots/review-campus/p108-down.jpg) Tìm thấy hai sân và mái Võ đường đúng tương quan, nhưng mái liền trắng mất nhịp tấm, đường viền sân và cây phân cách. Mái DOM A/B thiếu khe kỹ thuật, khoảng giữa trống, bãi mái xanh cạnh N16 thiếu cây chen.|
|[pano110 · Khu KTX E-F-G-H](screenshots/review-campus/ktx-efgh-6faces.jpg)|W -164.62; 104.77 · 53.00 · 71.8°|major · 4/3/2 · +20/-14|[D](screenshots/review-campus/p110-down.jpg) Nhận được dãy so le, lối ngang và nhà ăn phía xa; các khoảng rừng giữa E–H, Gamma và Hồ Súng thành bãi vàng, đường phụ đỏ cắt ngang, khe mái mờ. Khôi phục dải tán ở cụm x âm, không dùng hàng cạnh Võ đường thay thế.|
|[pano111 · Khu giặt là](screenshots/review-campus/ktx-khu-giat-la-6faces.jpg)|W -139; 126.8 · 1.58 · 91.2°|major · 2/2/2 · +25/+7|[L](screenshots/review-campus/p111-left.jpg) K·LAUNDRO nằm mép L chứ không mất; F chỉ thấy cửa. Gạch nâu cam cắt chéo cỏ thay sân gạch xám liên tục, thiếu cây bóng mát, đảo cỏ cong và vạch chân hiên. Thử góc kiểm ở dưới trước khi di chuyển máy giặt.|
|[pano96 · Sân bóng đá 1](screenshots/review-campus/san-bong-1-6faces.jpg)|W 176.14; 191.19 · 61.92 · -116.2°|major · 4/3/2 · +10/+2|[D](screenshots/review-campus/p96-down.jpg) Đúng sân ngoài và xà kế bên; mất hành lang cây giữa sân với đường ô tô, vỉa sáng và bóng rào; cỏ sọc tương phản mạnh, mái Võ đường trắng phẳng. Giữ bốn góc đã nắn.|
|[pano94 · Sân bóng đá 2](screenshots/review-campus/san-bong-2-6faces.jpg)|W 152.75; 128.76 · 17.00 · 146.0°|major · 3/3/2 · +19/-19|[R](screenshots/review-campus/p94-right.jpg) Tim sân đúng phía DOM nhưng mép trơ, nhìn xuyên sang bãi trống thay hàng cây, mái bên kia lối mất nhịp và cổng lưới khó thấy. D cần tăng mép bê tông và che phủ tán sát lối.|
|[pano97 · Sân bóng đá 3 & 4](screenshots/review-campus/san-bong-3-va-4-6faces.jpg)|W -172.16; -33.07 · 14.04 · -6.1°|blocker · 3/2/2 · +13/-9|[D](screenshots/review-campus/p97-down.jpg) Có lưới và hai khung, nhưng dải bụi, thân và tán cây **nằm trên mặt sân**; ngoài sân lại trống, thiếu hàng cây non và vùng đất thi công. Cỏ quá vàng và đều; di chuyển đối tượng xâm lấn, không xóa lưới giữa.|
|[pano98 · Sân bóng rỗ - bóng chuyền](screenshots/review-campus/bong-ro-bong-chuyen-6faces.jpg)|W 312.2; 46.5 · 20.98 · 65.2°|major · 4/3/2 · +14/-8|[D](screenshots/review-campus/p98-down.jpg) Giữ cụm hai sân rổ và sân chuyền, ô đỏ và chiều vạch. Trống cả mép trái D, thiếu dải tùng, bóng lưới và cây che chân Alpha; sân lam hơi thiên cyan. Tăng độ rõ nét vạch/lưới ở cao độ 21 m.|
|[pano100 · Street Work Out](screenshots/review-campus/street-workout-6faces.jpg)|W 188.8; 163.3 · 1.60 · 92.8°|major · 3/3/2 · +23/+2|[F](screenshots/review-campus/p100-front.jpg) Lốp và xà đen vàng có mặt; thiếu nền cao su hạt, trụ thấp, hàng bóng mát và vách xanh sau xà, chân trời trống. Khôi phục khung xà thấp tiền cảnh, giữ vị trí lốp (190,10;161,37).|

### Kiểm tra chéo trước khi sửa vị trí

- **18/31**: dùng đúng hai pose ở mục Vườn Cóc trong layout thay vì pose suy theo UV trong tool. Chênh hướng rất lớn: tool đặt người sau tượng Cóc, trong luống cạnh ghế. Xem [18](screenshots/review-campus/control-18.jpg) và [31](screenshots/review-campus/control-31.jpg) ở máy đúng. Không suy mất tượng từ pose cũ.
- **111**: [thử (−140,7;121), y=1,58; F=91,2°](screenshots/review-campus/control-111.jpg) đưa đủ 6 máy về mặt F; nên thay pose kiểm, không chuyển hốc sang cửa. **16**: [thử (25,6;23,9), y=1,67; F=92,2°](screenshots/review-campus/control-16.jpg) hết thân cây sát mắt, nhưng chưa khôi phục hàng bóng. Cây gần máy cũ nhất của dải bổ sung (25,34;30,41), cách 1,24 m.
- **23**: [thử (−183,22;82,35), y=1,58; F=−36,6°](screenshots/review-campus/control-23.jpg) trả D về gạch, **F vẫn cụt**; cần khôi phục lối xuyên thẳng. **12**: [thử (295;10), y=1,62; F=−101°](screenshots/review-campus/control-12.jpg) có Alpha bên trái nhưng nhìn sau mái, vẫn toàn cỏ dưới chân. Thử này không phải nghiệm đăng ký; không xoay cả khu để ép một mốc.

### Alpha · sảnh và phòng (local)

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano48 · Sảnh Penrose](screenshots/review-campus/alpha-sanh-penrose-6faces.jpg)|L -2.4; 0.4 · 1.60 · 0.0°|minor · 4/4/3 · +1/-1|[L](screenshots/review-campus/p48-left.jpg) Đúng cột, phông hoa, 5 chậu và nền Penrose; L kính thiếu phản chiếu, U lam thưa, D có sọc sáng quá đều. Giảm độ nổi của chữ ngược B, thêm bóng cọ, giữ hướng đọc từ ngoài.|
|[pano47 · Phòng tuyển sinh](screenshots/review-campus/alpha-phong-tuyen-sinh-6faces.jpg)|L 1.6; -0.8 · 1.50 · 160.0°|major · 2/2/2 · -3/+10|[F](screenshots/review-campus/p47-front.jpg) Ảnh thật nhìn xuyên đảo quầy tới mảng đen có chữ, D sát ghế cam; game nhìn sofa/kính và D rơi vào bàn. Giữ trần lưới, chuyển máy ra cạnh ghế và quay về biển, thêm bàn tròn và cụm đĩa sáng.|
|[pano34 · Phòng dịch vụ sinh viên](screenshots/review-campus/alpha-phong-dich-vu-sinh-vien-6faces.jpg)|L 1; 0.75 · 1.52 · 4.0°|major · 3/3/2 · +1/-4|[L](screenshots/review-campus/p34-left.jpg) Quầy cam đúng phía; R mất vách bậc, hốc cây, L thiếu tranh màu phủ tường và kệ cây, trần xám quá tối. Bổ sung cụm ghế chờ sát quầy, tăng bóng đèn trên sàn.|
|[pano42 · Phòng tâm lý](screenshots/review-campus/alpha-phong-tam-ly-6faces.jpg)|L -0.7; 0.2 · 1.36 · 50.0°|major · 3/2/3 · +5/-3|[B](screenshots/review-campus/p42-back.jpg) Sofa và ghế xoay còn nhưng vách kính mờ ở B biến thành kính trong nhìn ra mảng trống; U thiếu dàn ô sáng vàng. Tách vùng tư vấn kín, thêm rèm cuốn, cây và kệ nhỏ.|
|[pano33 · Khu trưng bày linh vật](screenshots/review-campus/alpha-khu-trung-bay-linh-vat-6faces.jpg)|L -0.25; 1.25 · 1.61 · 0.0°|major · 3/3/3 · -1/-5|[L](screenshots/review-campus/p33-left.jpg) Đúng tủ bậc màu cam, sai khoảng cách tới tủ kính gỗ; trục B bị vách xám trống thay chuỗi tủ, ít vật trưng bày, sàn thiếu phản sáng. Nối tủ dọc hành lang, thêm điểm sáng từng tầng.|
|[pano46 · Bảo tàng - Phòng truyền thống](screenshots/review-campus/alpha-bao-tang-phong-truyen-thong-6faces.jpg)|L -2.2; 2.65 · 1.63 · -51.0°|major · 2/2/2 · -3/-3|[L](screenshots/review-campus/p46-left.jpg) Poster đúng chủ đề nhưng cạnh L là tường trống thay tủ kính, mất cửa thang và chiều cao thông tầng; U trần kín tối. Mở lại hướng qua tủ và lấy sáng, khóa cùng 45.|
|[pano45 · Bảo tàng - Phòng truyền thống](screenshots/review-campus/alpha-bao-tang-phong-truyen-thong-pano45-6faces.jpg)|L 3.2; -1.6 · 1.61 · 12.0°|major · 2/2/3 · -0/-4|[F](screenshots/review-campus/p45-front.jpg) Máy gần sát poster, không thấy ba bảng song song; R/B thiếu bàn kính thấp chứa hiện vật và ảnh treo trước cửa. Lùi máy ra khỏi mặt bảng, căn 3 chân khung rồi sửa tủ, không nhân bản phòng.|
|[pano38 · Phòng họp lớn](screenshots/review-campus/alpha-phong-hop-lon-6faces.jpg)|L 2.4; 2.1 · 1.56 · 0.0°|major · 3/2/3 · +1/-9|[F](screenshots/review-campus/p38-front.jpg) Bàn U, ghế cam và thảm xanh có thật nhưng máy nhìn dọc cạnh bàn thay qua đầu chữ U; R khối kính quá lớn, trần mất bo sáng và điều hòa giữa. Đưa góc nhìn về trục đối xứng, bổ sung hốc tường.|
|[pano37 · Phòng học giật cấp](screenshots/review-campus/alpha-phong-hoc-giat-cap-6faces.jpg)|L 0.05; -3.15 · 1.74 · 180.0°|major · 4/3/3 · +1/+7|[B](screenshots/review-campus/p37-back.jpg) Dãy giật cấp, hai cửa, bảng đúng quan hệ; bảng quá nhỏ/xa, bàn thiếu yếm trắng, D lọt vào chân bàn. Giữ nền gỗ, hạ sắc vàng và thêm nẹp bậc, căn góc bàn giáo viên.|
|[pano36 · Phòng học điển hình 30 chỗ](screenshots/review-campus/alpha-phong-hoc-dien-hinh-30-cho-6faces.jpg)|L -0.14; -2.7 · 1.61 · 180.0°|major · 3/3/3 · -7/+1|[D](screenshots/review-campus/p36-down.jpg) Đúng ghế cam, màn và đồng hồ nhưng thấy mặt bàn thay nền sát cửa; B bảng xa và cửa đôi thay cánh đơn. Dịch máy khỏi bàn, thu ô kính cuối và làm sàn xám bóng.|
|[pano35 · Phòng học điển hình](screenshots/review-campus/alpha-phong-hoc-dien-hinh-6faces.jpg)|L 0.12; -1.95 · 1.63 · 180.0°|minor · 4/4/3 · -5/+9|[B](screenshots/review-campus/p35-back.jpg) Bố trí đôi dãy, màn di động và cửa gỗ tương đối đúng. Thiếu cây sau lớp kính, bóng sàn, mặt bàn tối nâu hơn; đổi xám trung tính, thêm phản sáng có kiểm soát.|
|[pano41 · Phòng Studio](screenshots/review-campus/alpha-phong-studio-6faces.jpg)|L 0.35; 0.15 · 1.62 · -12.0°|major · 3/3/3 · +2/+5|[R](screenshots/review-campus/p41-right.jpg) Có phông, bàn logo, ray và máy quay. Cụm dựng phim lệch về B, quá nhiều cửa nâu, thiếu rèm xếp kín góc và thiết bị treo; giảm xanh chanh phông, đưa cụm màn về R.|
|[pano49 · Sảnh thiết kế đồ họa](screenshots/review-campus/alpha-sanh-thiet-ke-do-hoa-6faces.jpg)|L -5.13; 0.08 · 1.62 · 0.0°|minor · 4/4/4 · +1/-3|[B](screenshots/review-campus/p49-back.jpg) Hai tầng tranh và tông xanh ngọc rất gần; trần U mất đèn tuýp ở tâm, nền ít phản, cửa đôi L quá rộng. Giữ nhịp tranh và chỉ sửa đèn, khe cửa, len chân tường.|
|[pano43 · Phòng học Thiết kế đồ họa](screenshots/review-campus/alpha-phong-hoc-thiet-ke-do-hoa-6faces.jpg)|L -1.05; 0.32 · 1.63 · 4.0°|major · 3/3/2 · -8/+5|[R](screenshots/review-campus/p43-right.jpg) Còn giá vẽ và tủ nhưng thưa, thiếu cụm khung xếp dựa vách và vùng nền trắng viền tối dưới giá; B quá trống, D thành nâu. Gom giá cạnh kính, thêm ranh lát và ổ âm sàn.|
|[pano40 · Phòng Lab 1](screenshots/review-campus/alpha-phong-lab-1-6faces.jpg)|L 0.02; -3.62 · 1.60 · 180.0°|major · 3/3/3 · -9/+5|[D](screenshots/review-campus/p40-down.jpg) D rơi lên bàn/phím thay lối giữa, hai dãy máy không kẹp đều F; B bảng và TV còn đúng. Khôi phục lối trống, thêm phản kính và dải sáng trần giao nhau trong U.|

### Beta

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano54 · Sảnh trống đồng](screenshots/review-campus/beta-sanh-trong-dong-6faces.jpg)|L 0.65; 15.4 · 1.76 · 0.0°|major · 3/3/3 · +4/+2|[R](screenshots/review-campus/p54-right.jpg) Trống giữa hai cột cam nằm F thay vì R; máy nhìn lệch một mặt, kiểm xoay F −90° để trống sang R và cửa kính sang L. Bệ đúng màu, thiếu bóng sàn, quầng đèn tròn và đồ quầy.|
|[pano55 · Sảnh chính](screenshots/review-campus/beta-sanh-chinh-6faces.jpg)|L 0; 5.4 · 1.65 · 180.0°|minor · 4/4/4 · +2/-4|[U](screenshots/review-campus/p55-up.jpg) Đúng trống đối diện ô ca-rô và giếng trời. Lan can trắng phẳng, góc bo ít, ô mái đều và quá nhỏ nét; đưa mảng ca-rô lùi khỏi D, thêm ánh hắt tầng dưới.|
|[pano53 · Phòng học điển hình](screenshots/review-campus/beta-phong-hoc-dien-hinh-6faces.jpg)|L 0.12; -2.43 · 1.63 · 180.0°|major · 3/3/3 · +6/+4|[B](screenshots/review-campus/p53-back.jpg) Màn ở B thay vì R, cửa đen từ L sang F; thiếu dãy cửa kính rộng sau bàn và phản cây. Căn máy theo TV, cửa và bảng, hạ vàng sàn; giữ ghế cam.|
|[pano52 · Blackbox](screenshots/review-campus/beta-blackbox-6faces.jpg)|L 0; 1.65 · 1.58 · 0.0°|minor · 4/4/3 · -9/+13|[B](screenshots/review-campus/p52-back.jpg) Đúng hộp đen và gỗ xương cá, nhưng cửa/ghế lộ giữa mảng rèm, thiếu nếp dọc, đường ống trần và ánh lạnh chân rèm. Giảm độ tương phản vân gỗ, không thêm sân khấu.|

### Delta

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano62 · Sảnh chính](screenshots/review-campus/delta-sanh-chinh-6faces.jpg)|L 0; 2.4 · 1.64 · 0.0°|major · 4/3/3 · +5/-3|[B](screenshots/review-campus/p62-back.jpg) Vạch xanh và giếng trời đúng; khối mái thấp hai lớp trên lối ra B hầu như mất, kính lẫn nền, thiếu chiều sâu sảnh và đèn hắt. Giảm vân nâu lặp, làm nổi khung cửa và góc thụt.|
|[pano63 · Thư viện](screenshots/review-campus/delta-thu-vien-6faces.jpg)|L -0.74; -2.5 · 1.57 · 0.0°|major · 3/3/2 · -6/+11|[L](screenshots/review-campus/p63-left.jpg) Đúng gỗ và thang nhưng thang trượt sang rìa, thiếu hai cánh tầng lửng, dãy ghế cam và đảo bàn dài; U bịt bằng trần xám thay hệ cơ điện nổi. Căn điểm chia thang từ L.|
|[pano64 · Thư viện](screenshots/review-campus/delta-thu-vien-pano64-6faces.jpg)|L -3.3; -10.35 · 4.82 · 120.0°|blocker · 2/1/2 · +9/-7|[F](screenshots/review-campus/p64-front.jpg) Máy nằm sát thang, nhìn vào dải tường trắng/lan can, không có dãy kệ và bàn cao sát rèm, D lộ bậc. L phải là khoảng thông tầng có lan can thay góc kính ngoài. Cần khôi phục tầng đọc trước khi chỉnh màu.|
|[pano65 · Thư viện](screenshots/review-campus/delta-thu-vien-pano65-6faces.jpg)|L -14.7; 3.4 · 1.62 · 0.0°|major · 3/3/2 · -0/+7|[B](screenshots/review-campus/p65-back.jpg) Có giá và bàn nhưng quá thưa, lệch hướng so với cửa kính, ghế đen thay vỏ trắng. Thêm cụm bàn dài trắng xám cạnh kệ, dải cửa và trần kỹ thuật, giảm sọc gỗ tương phản.|
|[pano59 · Phòng học điển hình](screenshots/review-campus/delta-phong-hoc-dien-hinh-6faces.jpg)|L 0.13; 0.93 · 1.60 · 0.0°|minor · 4/3/3 · -0/+4|[R](screenshots/review-campus/p59-right.jpg) Nhận đúng bàn, bảng TV, trần nổi; cửa chạy từ R sang B, mảng trắng và hàng ghế lệch. Xoay/căn bằng góc cửa–TV, chuyển sàn kem sang xám, thêm quạt và bóng chân ghế.|
|[pano67 · Trung tâm khởi nghiệp & nghiên cứu](screenshots/review-campus/delta-trung-tam-khoi-nghiep-nghien-cuu-6faces.jpg)|L 2.3; -0.68 · 1.52 · 180.0°|major · 2/2/2 · -3/+3|[B](screenshots/review-campus/p67-back.jpg) Mất phòng họp kính ở B, ghế chặn ngang thay vì đối diện qua bàn thấp F, D trúng mặt bàn. Bổ sung vách kính và tủ thấp, đặt lại máy cạnh bàn để nhìn xuyên phòng họp.|
|[pano61 · Phòng thí nhiệm đổi mới & sáng tạo SAP](screenshots/review-campus/delta-phong-thi-nhiem-doi-moi-sang-tao-sap-6faces.jpg)|L 0; 1.95 · 1.62 · 180.0°|major · 3/3/2 · +3/+2|[R](screenshots/review-campus/p61-right.jpg) Khu SAP trống giữa quá lớn, thiếu mật độ ghế xoay, thiết bị, dây và cụm bàn sát cột; kính nhìn ra mảng cây chung. Chia lại đảo bàn, thêm dàn ống và đèn U, giảm màu kem.|
|[pano60 · Phòng học Nhạc cụ dân tộc](screenshots/review-campus/delta-phong-hoc-nhac-cu-dan-toc-6faces.jpg)|L 0.1; -1.86 · 1.61 · 180.0°|major · 3/2/2 · +0/+7|[F](screenshots/review-campus/p60-front.jpg) Nhạc cụ thưa dạt hai bên, lối giữa quá rộng, dãy ghế cam thành các cụm nhỏ. Đưa nhạc cụ trên giá chữ X về hai hàng tiền cảnh, cửa về mép trái, thêm chân đàn và phản sáng màn B.|

### Epsilon

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano72 · Sảnh chính](screenshots/review-campus/epsilon-sanh-chinh-6faces.jpg)|L 6.17; 0.25 · 1.62 · 0.0°|minor · 4/4/3 · -8/-0|[R](screenshots/review-campus/p72-right.jpg) Đúng nhận diện cam, lam trần, quầy và thảm; cửa R quá xa trong khi D phải chạm thảm, nền ô xám tương phản quá mạnh. Đưa máy sát cửa, bớt đen trần, làm kính sáng hơn.|
|[pano71 · Phòng học điển hình](screenshots/review-campus/epsilon-phong-hoc-dien-hinh-6faces.jpg)|L 0.13; 2.68 · 1.59 · 0.0°|minor · 4/4/3 · +1/+3|[U](screenshots/review-campus/p71-up.jpg) Đúng dãy bàn, cửa gỗ và cửa sổ; U mất cụm điều hòa, đèn và ống nổi trên đầu, trần quá tối, nền quá ấm. Căn cụm đèn giữa theo tim lối.|
|[pano70 · Phòng diễn án bộ môn Luật](screenshots/review-campus/epsilon-phong-dien-an-bo-mon-luat-6faces.jpg)|L 0.25; 0.08 · 1.61 · 0.0°|major · 4/3/3 · +1/+1|[R](screenshots/review-campus/p70-right.jpg) Đúng vách gỗ, huy hiệu và bảng; bàn xét xử thấp/xa, biển vai trò chìm, bục gỗ mất khỏi D. Kéo cụm bàn gần trục máy, tăng bề rộng biểu kiến vách, làm sáng trần.|

### Gamma

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano77 · Sảnh chính](screenshots/review-campus/gamma-sanh-chinh-6faces.jpg)|L -1.1; -0.75 · 1.65 · -4.0°|major · 3/3/3 · +7/-2|[D](screenshots/review-campus/p77-down.jpg) Phông hội trường lệch từ R về F, sàn sao vàng đỏ thay mô-típ vòng bát giác nâu, thiếu phản chiếu và độ cong lan can. Đăng ký lại theo phông và cửa; sửa ô lát trước khi chỉnh hoa văn nhỏ.|
|[pano75 · Hội trường](screenshots/review-campus/gamma-hoi-truong-6faces.jpg)|L -2.8; -8.7 · 1.61 · 0.0°|major · 3/3/2 · +1/-9|[F](screenshots/review-campus/p75-front.jpg) Sân khấu, ghế cam và ghế đen có mặt, nhưng hàng ghế cắt trục máy thay lối thoáng; bậc sân khấu quá nhô, trần lạnh mất đường hắt vàng. Giữ hai vùng ghế, canh trục tới giữa màn.|
|[pano229 · Hội trường](screenshots/review-campus/gamma-hoi-truong-pano229-6faces.jpg)|L -1.25; 9.2 · 2.26 · 0.0°|major · 3/3/3 · +2/-4|[B](screenshots/review-campus/p229-back.jpg) Đúng góc nhìn ngược trong cùng phòng; ghế đen rời thưa, thiếu lưng ốp gỗ liền, D lệch lối và U thiếu nhiều đèn âm/điều hòa. Khóa cùng 75, giảm bề rộng khoảng trống sau.|

### Dịch vụ và nhà ăn

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano92 · Twitter Bean Coffee](screenshots/review-campus/khu-dich-vu-6faces.jpg)|L 0.85; 0.25 · 1.49 · -85.0°|major · 3/3/2 · -2/+1|[D](screenshots/review-campus/p92-down.jpg) Máy cắt sofa cong, thiếu bàn dài áp kính sát F, cửa đôi L và tủ bánh chưa nổi, quầy quá xa. Áo trần phẳng đen, đèn thành tam giác thay hai oval, sàn mất ron gạch. Đặt máy ở lối bên quầy trước.|
|[pano82 · Căn tin 1](screenshots/review-campus/can-tin-1-6faces.jpg)|W -3; 80.43 · 1.73 · -129.3°|major · 3/3/2 · +17/+0|[U](screenshots/review-campus/p82-up.jpg) Đúng nhóm ghế vàng/xanh và AnViet, nhưng mái kem phẳng, thiếu lưới kèo tam giác, quạt tâm và lam che biên; R cây chen vào trục bàn. Tăng chiều sâu mái, đưa dải biển đỏ lên cao, thêm băng vạch xám sàn.|
|[pano84 · Căn tin 2](screenshots/review-campus/can-tin-2-6faces.jpg)|W -225.08; 90.2 · 1.76 · -129.5°|major · 3/3/2 · +18/+1|[L](screenshots/review-campus/p84-left.jpg) Giữ dãy xanh, vàng và biển đen cuối trục. L thiếu tường lửng, lam, lan can và cây ngay sau ghế, B mở trống thay đầu hồi, U thiếu kèo chéo. Cột vàng nhạt thay cam, sàn bạc thiếu bóng và chỉ sẫm.|
|[pano91 · Siêu thị](screenshots/review-campus/dich-vu-sieu-thi-6faces.jpg)|L 4.8; 3.64 · 1.57 · 15.0°|major · 3/3/2 · +5/+0|[B](screenshots/review-campus/p91-back.jpg) Hướng B gặp quầy đỏ thay kệ snack sát kính; kệ thưa và hộp lặp vàng–đỏ, thiếu hàng treo, giỏ và cụm sản phẩm nhỏ. Đưa quầy về phía cửa, thu lối trống và chỉnh nền trắng xám.|
|[pano85 · Hair salon & Nails](screenshots/review-campus/dich-vu-hair-salon-nails-6faces.jpg)|L -1.55; 1.7 · 1.54 · 0.0°|major · 3/3/2 · +7/+8|[R](screenshots/review-campus/p85-right.jpg) Kệ cao còn đúng phía, thiếu chuỗi gương, ghế cắt, mặt bàn dài và hàng đèn ấm. L phải thấy bàn ăn sau cửa thay dải cây. Giảm vân gỗ sọc, thêm chi tiết quầy và viền gương.|
|[pano86 · Highlands Coffee](screenshots/review-campus/highlands-6faces.jpg)|W -2.08; 98.46 · 1.77 · -115.3°|major · 2/2/2 · +15/+1|[L](screenshots/review-campus/p86-left.jpg) Quầy Highlands dạt ra rìa, D máy ở giữa ghế cam chứ không cạnh quầy. Thiếu trong góc B cặp máy bán hàng, dải lát xám và thảm xanh L. Định vị lại theo biển tròn, cột cam, vạch nền trước khi thêm thiết bị.|
|[pano89 · Phòng y tế](screenshots/review-campus/dich-vu-phong-y-te-pano89-6faces.jpg)|L -0.32; 2.76 · 1.59 · -18.0°|major · 3/3/3 · +15/+2|[L](screenshots/review-campus/p89-left.jpg) Quầy gỗ kính đúng loại nhưng trượt từ R về F; cửa kính L sát thật thành cửa rất xa, ghế chờ lọt vào tường trống. Thu chiều sâu biểu kiến, thêm thiết bị nước, thùng phân loại và phản chiếu đèn trên nền trắng.|
|[pano90 · Phòng y tế](screenshots/review-campus/dich-vu-phong-y-te-pano90-6faces.jpg)|L 1.81; -4.27 · 1.53 · 155.0°|major · 3/2/3 · +9/+2|[L](screenshots/review-campus/p90-left.jpg) Có giường xanh và rèm nhưng ở R thay L; tủ thuốc và cửa gỗ không kề nhau như thật, thiếu ray cong và chi tiết y dụng. Căn đồng thời mặt sau quầy, cánh gỗ và cụm giường, giữ thông với 89.|
|[pano87 · Phòng thiền](screenshots/review-campus/dich-vu-phong-thien-6faces.jpg)|L 3.26; 0.4 · 1.60 · 15.0°|minor · 4/4/3 · +1/+8|[F](screenshots/review-campus/p87-front.jpg) Đúng vách ô gỗ và không gian trống, bình phong và bục lệch về trái, sàn sọc cam quá rõ. Thêm viền hắt đứng, giảm tương phản vân và gom lại cụm bục sát vách.|

### Phòng DOM và Võ đường

|Pano → 6 mặt|Máy (x; z) · y · phương vị F|Mức · B/V/M · ΔL/ΔS|Mặt → thật bên trái, game bên phải · quan sát và yêu cầu sửa|
|---|---|---|---|
|[pano112 · Phòng 4 giường](screenshots/review-campus/ktx-phong-4-giuong-6faces.jpg)|L 0.03; 0.02 · 1.28 · 0.0°|minor · 4/4/3 · +16/-8|[F](screenshots/review-campus/p112-front.jpg) Đúng hai bên giường cao, bàn kệ và ghế đỏ. Cửa ban công rộng, thiếu hai rèm vàng rủ và máy lạnh trên đầu cửa, U quạt nhỏ, nền quá trắng. Thu khẩu độ và tăng bóng dưới giường.|
|[pano113 · Phòng 6 giường](screenshots/review-campus/ktx-phong-6-giuong-6faces.jpg)|L 0.17; 2.49 · 1.56 · 90.0°|major · 3/3/3 · +16/-9|[F](screenshots/review-campus/p113-front.jpg) Lối giường L nhận ra, nhưng chậu rửa và cửa chính đổi từ R về F, thiếu mảng giường sát F, gỗ quá cam và mép gạch nét gắt. Căn máy tại ngưỡng theo cả cửa thông gió và cửa ban công.|
|[pano104 · Võ đường 1](screenshots/review-campus/vo-duong-3-6faces.jpg)|L 0; 0.15 · 1.63 · 0.0°|major · 4/3/3 · -2/+4|[R](screenshots/review-campus/p104-right.jpg) Giữ thảm hồng hai phía lối giữa, thiếu biển lớn thẳng trục, biểu tượng và băng chữ ngang; trần phẳng tím thay tôn phản hồng, D lối hẹp hơn. Tăng nhịp vì kèo, làm rõ viền thảm và nền gạch.|
|[pano103 · Võ đường 2](screenshots/review-campus/vo-duong-2-6faces.jpg)|L 0.64; 1.25 · 1.59 · 0.0°|major · 3/3/2 · -12/+13|[R](screenshots/review-campus/p103-right.jpg) Thảm xanh đúng loại nhưng khung lưới gian liền kề từ R sang F, trần xanh quá tối, thiếu dải lam sát mái và sáng phản trên thảm. Đăng ký bằng khung gian bên và hàng ghế trước khi xoay trần.|
|[pano102 · Võ đường 3](screenshots/review-campus/vo-duong-1-6faces.jpg)|L -4.2; 3.3 · 1.59 · -110.0°|major · 3/3/2 · -15/+10|[F](screenshots/review-campus/p102-front.jpg) Đáng lẽ thấy lồng khung gian bên trước mặt; game thấy rìa thoáng và cây, mái xanh chìm đen. Giữ thảm xanh, dựng rõ chân khung, băng ghế, lam và bóng cây sát biên; kiểm cả góc ngược 103.|


## Bảng màu

[57 cặp mẫu phóng to và ô màu trung bình](screenshots/review-campus/palette.jpg) · [Độ phủ trên mặt bằng](screenshots/review-campus/green-mask.jpg). Thật bên trái, game bên phải. **Trung vị ΔE76 = 19,1. Có 36/57 vùng trên 15, chỉ 10/57 vùng ≤8.** Mẫu chọn có chủ đích để chẩn đoán cả vùng sai lẫn vùng gần đúng. Tỷ lệ này không đại diện cho diện tích toàn trường.

### Kết luận để chỉnh màu

- **Ánh sáng ngoài trời**. Cả 32/32 pano ngoài trời sáng hơn, 28/32 tăng từ 10 L* trở lên. Trung vị ΔL*/ΔS là **+15/−1** ngoài trời và **+1/+1** ở 47 cảnh sảnh, phòng và nhà ăn, tính từ các phiếu đã làm tròn. Độ bão hòa lệch hai chiều, chẳng hạn 16 tăng 24 điểm %, 94 giảm 19. Chụp lại sau khi sửa tán, bóng tiếp xúc, phản xạ và phân vùng lát. Hạ sáng toàn game sẽ làm trần Võ đường và ao nam tệ hơn.
- **Cỏ và tán**. 17/19/21 ở đồi Tùng có trung vị ΔE 31,9, ΔL* +29,4, Δa* −8,4 và Δb* +9,2. Cỏ sáng xanh vàng gần màu chanh, cần trở về ô-liu khô. 20/22/28/44 cho tán và rèm cây sáng hơn khoảng 16 L*. Giữ cỏ đồi Thông 23 (ΔE 4,2). Vùng 12 lẫn bóng và thực vật, chỉ dùng làm chỉ tiêu cảnh quan.
- **Nền**. Gạch 30 m hứng nắng 35 đã gần đúng. Dưới tán 34 dư +22,3 L*, +14,4 a*, +33,1 b*. Cần thêm bóng loang, đổi nêm gạch cam ở ATM sang xám và khôi phục gạch cũ tại hiên giặt. Sân N16 ở 14 lại **tối hơn** 19,1 L*. Cầu Meta cần tách gỗ trong bóng 29 khỏi gỗ nắng 30.
- **Mái và mặt đứng**. Epsilon, Delta, Gamma 01–03 chuyển từ cam đất sang be hồng, trung vị Δa* −15,8 và Δb* −14,4. Mái xanh Alpha giảm S từ 72% xuống 26%. Giữ mái than Beta và tôn DOM. Tường DOM mất đỏ, kính Delta thiếu lam, biển ATM dư đỏ. Tường Alpha 41 có bóng lá ở ảnh thật nên khôi phục che sáng trước khi chỉnh sơn.
- **Nước**. Ao nam 08 quá xanh lục và tối (−25,7 L*). Hồ Súng 09 sẫm, bão hòa cao khi nhìn từ trên, nhưng 26 giữa hồ lại thiếu vàng. Hồ Sen 11/27 tối, cần khoảng nước phản trời giữa bè lá. Thiên Nga 31 quá nhạt, thiếu vàng (−17,4 b*), còn 33 nhìn xa chỉ lệch 7,8. Không có bằng chứng cho một lỗi xanh lam chung ở cả bốn hồ.
- **Trong nhà**. Giữ nền Penrose 48, nhà ăn 1 số 49, thảm xanh 53 và tường đồ họa 56. Giảm sáng nền nhà ăn 2 khoảng 18 L*, làm rõ ron và bóng đồ đạc. Tăng sáng mặt dưới tôn 52 khoảng 21 L* độc lập với thảm. Gỗ thiền 55 dư vàng, gỗ thư viện 57 quá sáng.

### Đọc lại phép đo

Mỗi mã gồm số thứ tự, ID pano và mặt. O là ảnh thật 28D ghép với game trực giao, các mặt còn lại dùng khung 90°. Hộp **u,v,rộng,cao** tính từ góc trên trái trên lưới 1.024² cho O, 256² cho các mặt khác. Một hộp dùng cho cả hai nếu trùng nhau, hai hộp phân cách bằng → khi chọn cùng loại bề mặt ở vị trí khác. Nhân từng biên với cạnh ảnh gốc chia cạnh lưới, làm tròn tới pixel gần nhất rồi lấy khoảng nửa mở. Bấm vào mã xem khung hồng. Đo trên JPEG gốc của tour và PNG game trước khi đóng khung, không đo trên JPEG minh họa.

Coi ảnh là sRGB, tuyến tính hóa từng pixel, đổi XYZ D65 2° rồi CIELAB, lấy trung bình từng kênh L*, a*, b*. **ΔE76** là độ dài Euclid của hiệu hai vector trung bình trước làm tròn. ΔL* = game trừ thật. HEX và HSV (độ, %, %) lấy từ trung bình RGB mã hóa sRGB, H không ổn định khi S gần 0. **HEX cột thật là mục tiêu trên ảnh sau render**, đã gồm ánh sáng và xử lý của tour. Không sao chép trực tiếp sang màu vật liệu Three.js. 11–13, 16, 27, 41–46, 48, 51 gồm cả lá, vạch, khe, khung hoặc hoa văn. Các ô nhỏ đặc biệt nhạy với dịch máy. Khi sửa hình học phải bám lại cùng bề mặt và lưu hộp mới.

|Mẫu → cặp ảnh|Hộp thật → game|Đích HEX · Lab / HSV|Game HEX · Lab / HSV|ΔE76 / ΔL*|
|---|---|---|---|---:|
|[01 · 28O · Mái Epsilon](screenshots/review-campus/roi-01.jpg)|706,340,27,19|`#FCB796` 80.2,21.0,26.7 / 19,40,99|`#EFC9B4` 83.7,10.1,15.8 / 22,25,94|15.8 / +3.5|
|[02 · 28O · Mái Delta](screenshots/review-campus/roi-02.jpg)|689,490,12,19 → 690,490,15,16|`#FBA888` 76.2,27.0,28.8 / 17,46,98|`#ECC6B4` 82.7,10.7,14.4 / 20,24,93|22.7 / +6.6|
|[03 · 28O · Mái Gamma](screenshots/review-campus/roi-03.jpg)|398,267,12,13 → 401,273,11,13|`#F7A685` 75.3,26.3,29.1 / 17,46,97|`#E7C2B0` 81.1,10.5,13.8 / 20,24,90|22.7 / +5.8|
|[04 · 28O · Mái Beta](screenshots/review-campus/roi-04.jpg)|624,603,9,12 → 621,603,8,10|`#737472` 48.8,-0.9,1.0 / 97,2,46|`#838682` 55.5,-1.5,1.6 / 99,3,52|6.7 / +6.7|
|[05 · 28O · Mái Alpha cỏ](screenshots/review-campus/roi-05.jpg)|565,939,9,11 → 548,911,14,12|`#A6B233` 69.8,-19.9,58.6 / 66,72,70|`#BFD29A` 81.6,-15.7,25.5 / 80,26,82|35.4 / +11.8|
|[06 · 28O · Mái DOM E](screenshots/review-campus/roi-06.jpg)|275,377,5,10 → 282,375,6,11|`#D4D7D7` 85.7,-0.7,-0.5 / 191,1,84|`#E3E6E6` 91.0,-0.9,-0.7 / 191,2,90|5.3 / +5.3|
|[07 · 28O · Mái phụ Delta](screenshots/review-campus/roi-07.jpg)|651,508,12,10 → 652,505,12,9|`#F5F4F2` 96.3,0.0,1.2 / 40,1,96|`#E2E2E0` 90.0,-0.4,1.0 / 66,1,89|6.3 / -6.3|
|[08 · 28O · Nước ao nam](screenshots/review-campus/roi-08.jpg)|155,651,35,30|`#DAE0C4` 88.0,-6.7,12.8 / 73,12,88|`#6EA27F` 62.3,-24.7,12.8 / 139,32,64|31.4 / -25.7|
|[09 · 28O · Nước Súng](screenshots/review-campus/roi-09.jpg)|302,489,30,28|`#A8B197` 70.8,-7.9,12.0 / 82,14,69|`#7C905C` 57.2,-16.6,25.6 / 83,36,57|21.2 / -13.6|
|[10 · 28O · Nước Thiên Nga](screenshots/review-campus/roi-10.jpg)|555,362,28,35|`#A8B373` 70.6,-14.3,31.3 / 71,36,70|`#A6B183` 70.3,-11.6,22.1 / 74,26,69|9.6 / -0.3|
|[11 · 28O · Nước Sen và lá](screenshots/review-campus/roi-11.jpg)|657,796,26,31|`#92A182` 64.5,-11.3,14.6 / 89,19,63|`#656F4A` 45.0,-10.8,19.2 / 77,33,44|20.0 / -19.5|
|[12 · 28O · Cỏ giữa Delta–Epsilon](screenshots/review-campus/roi-12.jpg)|699,448,19,9 → 700,448,19,9|`#317205` 42.2,-38.2,45.9 / 96,96,45|`#C7CF8E` 81.1,-12.8,31.4 / 67,31,81|48.7 / +39.0|
|[13 · 28O · Cỏ sân 3–4 hỗn hợp](screenshots/review-campus/roi-13.jpg)|464,142,29,22 → 473,144,29,22|`#709558` 57.7,-23.8,27.4 / 97,41,59|`#8DA259` 63.3,-19.7,35.5 / 78,45,64|10.7 / +5.6|
|[14 · 28O · Nền sân N16](screenshots/review-campus/roi-14.jpg)|482,969,28,16 → 481,972,28,16|`#D7B6AC` 76.6,10.0,9.7 / 15,20,84|`#A78273` 57.5,11.9,13.4 / 17,31,65|19.6 / -19.1|
|[15 · 28O · Nền bãi Epsilon](screenshots/review-campus/roi-15.jpg)|653,250,30,24|`#B9B8B7` 74.7,0.5,0.6 / 17,1,73|`#A89D88` 65.2,0.5,12.6 / 39,19,66|15.4 / -9.5|
|[16 · 28O · Nền trục 30m](screenshots/review-campus/roi-16.jpg)|389,80,14,20|`#F2BAA1` 80.0,17.1,20.5 / 18,34,95|`#C28550` 60.6,18.0,37.5 / 28,59,76|25.7 / -19.3|
|[17 · 14D · Cỏ kẽ đá](screenshots/review-campus/roi-17.jpg)|102,139,17,35 → 106,75,18,85|`#6D6D3D` 45.0,-7.7,27.0 / 60,45,43|`#BCC278` 76.5,-13.8,36.8 / 65,38,76|33.6 / +31.5|
|[18 · 14D · Đá bậc](screenshots/review-campus/roi-18.jpg)|59,116,34,17 → 144,68,38,40|`#938175` 55.3,4.7,9.4 / 25,21,58|`#CEC9B5` 80.9,-1.7,10.6 / 48,12,81|26.3 / +25.5|
|[19 · 14R · Cỏ sườn Tùng](screenshots/review-campus/roi-19.jpg)|75,182,30,54 → 28,166,72,69|`#75703F` 46.3,-5.4,27.6 / 54,46,46|`#B9C076` 75.7,-13.8,36.8 / 65,39,75|31.9 / +29.4|
|[20 · 14R · Tán tùng](screenshots/review-campus/roi-20.jpg)|13,114,31,86 → 34,55,13,44|`#495115` 32.4,-12.3,31.7 / 68,74,32|`#6B7A24` 48.5,-17.8,43.0 / 70,70,48|20.4 / +16.1|
|[21 · 29L · Cỏ đỉnh Tùng](screenshots/review-campus/roi-21.jpg)|133,215,95,34 → 26,186,55,57|`#9C905A` 59.5,-3.6,30.4 / 49,42,61|`#B3BF79` 74.8,-15.3,33.8 / 70,37,75|19.5 / +15.3|
|[22 · 29L · Tán tùng](screenshots/review-campus/roi-22.jpg)|108,144,16,42 → 107,79,43,79|`#545F16` 37.6,-14.4,36.9 / 69,77,37|`#87A456` 63.6,-23.3,37.2 / 82,48,64|27.5 / +26.0|
|[23 · 13B · Cỏ đồi Thông](screenshots/review-campus/roi-23.jpg)|24,168,93,68 → 20,198,103,50|`#58602C` 38.8,-11.2,27.5 / 69,54,38|`#5D5D30` 38.5,-7.4,25.6 / 60,48,36|4.2 / -0.3|
|[24 · 13D · Gạch chân Thông](screenshots/review-campus/roi-24.jpg)|42,70,128,80 → 58,89,116,67|`#645D56` 40.0,1.3,5.3 / 31,14,39|`#A19684` 62.5,1.0,11.4 / 37,19,63|23.3 / +22.5|
|[25 · 13F · Nước Súng sát bờ](screenshots/review-campus/roi-25.jpg)|124,146,34,11 → 31,139,48,12|`#AAAAA0` 69.3,-1.4,5.4 / 58,6,67|`#A4B499` 71.5,-10.7,11.9 / 96,15,71|11.6 / +2.3|
|[26 · 21R · Nước Súng giữa](screenshots/review-campus/roi-26.jpg)|100,210,79,30 → 139,192,38,44|`#849F65` 62.2,-19.8,27.3 / 88,36,62|`#81976F` 59.7,-15.3,18.3 / 93,26,59|10.3 / -2.4|
|[27 · 19B · Nước Sen](screenshots/review-campus/roi-27.jpg)|85,181,38,17 → 69,221,52,27|`#768D72` 56.2,-13.5,11.9 / 109,19,55|`#616F4E` 44.9,-11.9,16.4 / 87,29,44|12.3 / -11.3|
|[28 · 19L · Tán đảo](screenshots/review-campus/roi-28.jpg)|40,104,92,48 → 33,148,98,33|`#60793C` 46.9,-19.7,30.0 / 84,51,47|`#83A157` 62.5,-23.2,35.0 / 85,46,63|16.8 / +15.6|
|[29 · 11D · Gỗ cầu bóng](screenshots/review-campus/roi-29.jpg)|62,97,95,60|`#686158` 41.6,0.9,6.1 / 35,15,41|`#D2B598` 75.4,5.8,18.9 / 31,28,82|36.5 / +33.8|
|[30 · 11R · Gỗ cầu nắng](screenshots/review-campus/roi-30.jpg)|72,205,32,18 → 110,194,65,24|`#BF9266` 63.7,11.5,29.7 / 30,47,75|`#D3B9A0` 76.7,5.5,15.9 / 29,24,83|19.8 / +13.0|
|[31 · 73D · Nước Thiên Nga](screenshots/review-campus/roi-31.jpg)|70,41,91,141|`#8D964B` 60.0,-14.8,38.5 / 67,50,59|`#A8AF84` 69.9,-9.7,21.2 / 69,24,69|20.6 / +9.9|
|[32 · 14L · Nước Thiên Nga sát bờ](screenshots/review-campus/roi-32.jpg)|51,146,110,24 → 51,137,110,23|`#8A8B83` 57.6,-2.3,4.5 / 71,6,55|`#BFC6B2` 78.8,-5.8,9.0 / 81,10,78|21.9 / +21.1|
|[33 · 22R · Nước Thiên Nga xa](screenshots/review-campus/roi-33.jpg)|79,158,50,21|`#A8AE96` 69.9,-6.0,11.4 / 73,13,68|`#B7C3AD` 77.2,-8.2,9.6 / 93,11,76|7.8 / +7.3|
|[34 · 16D · Gạch 30m bóng](screenshots/review-campus/roi-34.jpg)|26,55,146,161|`#625752` 37.9,3.5,4.6 / 19,16,38|`#C1844F` 60.1,17.9,37.7 / 28,59,76|42.4 / +22.3|
|[35 · 16L · Gạch 30m nắng](screenshots/review-campus/roi-35.jpg)|20,158,83,25 → 123,156,83,25|`#BD814F` 59.0,18.2,36.2 / 27,58,74|`#C68F5F` 63.8,15.4,33.6 / 28,52,78|6.1 / +4.8|
|[36 · 78D · Gạch Gamma](screenshots/review-campus/roi-36.jpg)|106,105,41,42 → 71,23,41,42|`#C87451` 57.4,29.8,33.3 / 17,59,78|`#C28655` 61.1,17.6,35.8 / 27,56,76|13.0 / +3.6|
|[37 · 81D · Nền ATM đổi vật liệu](screenshots/review-campus/roi-37.jpg)|40,41,146,154|`#8C8177` 54.6,2.5,7.1 / 28,15,55|`#C1844F` 60.2,17.9,37.8 / 28,59,76|34.8 / +5.6|
|[38 · 30D · Đá sân tượng](screenshots/review-campus/roi-38.jpg)|90,78,52,17 → 117,102,24,11|`#686762` 43.5,-0.7,3.0 / 52,6,41|`#BCB7AC` 74.5,-0.2,6.0 / 42,8,74|31.2 / +31.0|
|[39 · 111D · Gạch DOM](screenshots/review-campus/roi-39.jpg)|33,38,109,115|`#6B5A50` 39.4,4.9,8.4 / 23,25,42|`#C18551` 60.4,17.7,37.0 / 28,58,76|37.7 / +20.9|
|[40 · 111F · Tường cam DOM](screenshots/review-campus/roi-40.jpg)|22,10,99,29 → 170,34,60,74|`#F07E38` 64.8,39.0,55.1 / 23,77,94|`#E99C54` 70.5,22.0,48.5 / 29,64,91|19.1 / +5.7|
|[41 · 30R · Tường Alpha](screenshots/review-campus/roi-41.jpg)|215,42,8,14 → 23,14,47,43|`#83817B` 53.8,-0.7,3.9 / 49,6,51|`#E7E3DB` 90.5,-0.1,4.4 / 41,5,91|36.7 / +36.7|
|[42 · 66R · Kính Delta](screenshots/review-campus/roi-42.jpg)|56,122,18,5 → 54,117,20,5|`#527686` 47.7,-8.1,-12.7 / 199,39,53|`#5F6F65` 45.3,-8.3,3.8 / 142,15,44|16.7 / -2.4|
|[43 · 73R · Kính và khung Epsilon](screenshots/review-campus/roi-43.jpg)|78,107,12,5 → 41,106,25,5|`#5D655C` 41.2,-4.5,4.0 / 108,9,40|`#80928A` 58.8,-8.1,2.2 / 153,12,57|18.1 / +17.6|
|[44 · 56R · Tán leo và khe Beta](screenshots/review-campus/roi-44.jpg)|102,110,45,22 → 57,104,52,33|`#314C2A` 29.0,-17.4,16.2 / 109,44,30|`#616D36` 43.4,-13.5,28.4 / 73,50,43|19.3 / +14.4|
|[45 · 98D · Sân rổ lam](screenshots/review-campus/roi-45.jpg)|171,62,39,26|`#63B7F6` 71.7,-6.9,-39.0 / 206,60,97|`#439FD3` 62.2,-10.0,-34.8 / 202,68,83|10.9 / -9.5|
|[46 · 98D · Sân rổ đỏ](screenshots/review-campus/roi-46.jpg)|127,114,17,14 → 127,114,16,14|`#D0776E` 59.7,33.7,20.6 / 6,47,81|`#E3876D` 65.7,32.8,29.0 / 13,52,89|10.3 / +6.0|
|[47 · 81F · Biển ATM tím](screenshots/review-campus/roi-47.jpg)|139,82,10,8 → 139,78,10,8|`#6B5264` 38.0,13.5,-6.0 / 318,23,42|`#914B66` 41.2,32.9,-2.1 / 337,49,57|20.0 / +3.1|
|[48 · 48D · Nền Penrose](screenshots/review-campus/roi-48.jpg)|40,44,161,165|`#615F5D` 40.0,0.2,1.6 / 37,4,38|`#706C68` 45.6,0.8,3.0 / 31,8,44|5.8 / +5.6|
|[49 · 82D · Nền nhà ăn 1](screenshots/review-campus/roi-49.jpg)|100,58,80,100|`#9FA2A4` 66.4,-0.6,-1.6 / 206,3,64|`#ACAFB3` 71.2,-0.4,-2.4 / 213,4,70|4.9 / +4.9|
|[50 · 84D · Nền nhà ăn 2](screenshots/review-campus/roi-50.jpg)|73,33,104,68|`#7D7D7B` 52.1,-0.1,0.8 / 48,1,49|`#AAADB1` 70.6,-0.4,-2.4 / 213,4,69|18.8 / +18.5|
|[51 · 77D · Nền Gamma](screenshots/review-campus/roi-51.jpg)|31,31,175,175|`#A87B4D` 55.1,12.7,32.0 / 30,54,66|`#CCA06E` 69.1,10.3,33.3 / 32,46,80|14.3 / +14.0|
|[52 · 103U · Mái trong Võ đường](screenshots/review-campus/roi-52.jpg)|22,30,189,121|`#026F35` 40.5,-41.0,24.7 / 148,98,43|`#013717` 19.2,-25.4,15.1 / 145,99,22|28.1 / -21.4|
|[53 · 103D · Thảm xanh](screenshots/review-campus/roi-53.jpg)|35,31,178,178|`#014776` 28.9,0.0,-32.0 / 204,99,46|`#044F78` 31.6,-3.7,-29.4 / 202,97,47|5.3 / +2.7|
|[54 · 104R · Thảm hồng](screenshots/review-campus/roi-54.jpg)|24,183,148,40 → 15,184,79,40|`#AD4362` 44.0,46.2,4.8 / 342,61,68|`#C04962` 48.2,49.7,11.4 / 348,62,75|8.6 / +4.3|
|[55 · 87D · Gỗ thiền](screenshots/review-campus/roi-55.jpg)|32,49,154,154|`#998677` 57.2,4.8,10.5 / 26,22,60|`#B9946E` 63.8,8.5,25.4 / 31,40,72|16.7 / +6.6|
|[56 · 49F · Tường sảnh đồ họa](screenshots/review-campus/roi-56.jpg)|31,170,160,60|`#5B8B84` 54.3,-17.7,-1.7 / 172,35,54|`#5F8F86` 56.0,-18.6,-0.3 / 169,34,56|2.4 / +1.7|
|[57 · 63D · Gỗ thư viện](screenshots/review-campus/roi-57.jpg)|42,41,153,160|`#A57F61` 56.1,11.2,22.1 / 26,41,65|`#BD966C` 64.6,10.4,28.0 / 31,43,74|10.4 / +8.5|

## Kiểm chứng phục vụ sửa

### Cố định phiên bản và camera

**Mốc đánh giá** là loạt ảnh 15:49–15:50 ngày 16/12/2026 (UTC+7), góc thử lúc 15:57. Trong lúc hoàn thiện báo cáo, workspace tiếp tục thay đổi, có cả `paths.ts` và `vehicle-layout.ts`. Kiểm lại phiên bản đang ghép trước khi áp dụng thay đổi đường / xe / cây. Không trộn ảnh mới vào thống kê 79 cảnh. Lần chụp đầu có cảnh báo shader `fixed` trong chương trình đỉnh, avatar đã ẩn. Lần thử camera dưới đây không còn báo lỗi đó.

**Đính chính mục mặt bằng và phiếu 28**. [Thử riêng mặt D với ba mặt phẳng cắt gần](screenshots/review-campus/near-28.jpg) cùng 1.024², cao 292,5 m, FOV 90°, cùng lần chạy. Cả bốn sân mất dải cỏ khi `near=0.025` của script chụp. Dải cỏ hiện ở **0,16 m mặc định ngoài trời** và 1 m. Đây là sai lệch của phép chụp, **loại khỏi danh sách lỗi game**. Cây xuyên sân và khoảng trống xung quanh vẫn còn. Bản xuất layout lúc thử khớp từng byte với bản dùng đo màu. Các mặt cao khác cũng cần kiểm lại ở 0,16 m trước khi kết luận mất vạch hoặc lớp lát sát nền. Giữ `near=0.075` trong phòng. Mặt O không đổi thông số near của camera trực giao.

### Mức phủ xanh tối ở góc 28

[Hai mặt nạ cùng tỷ lệ](screenshots/review-campus/green-mask.jpg). Phần tô xanh ngọc là pixel thỏa H 46–117, S ≥46, V <184 theo PIL HSV 0–255 (xấp xỉ H 65–165°, S ≥18%, V <72,2%). Mẫu số chỉ gồm pixel trong `campusBoundary` sau khi loại hình chiếu mặt bằng của `buildings`, `courts`, `lakes` và trả lại đảo. Hộp u,v từ trái trên tới phải dưới, bỏ biên cuối. Các hộp có giao nhau.

|Vùng 28O|Hộp 1.024²|Số pixel xét|Thật|Game|
|---|---|---:|---:|---:|
|Trong ranh trừ các polygon|0,0–1024,1024|387021|48.5%|4.5%|
|DOM E–H|125,204–329,489|40540|62.6%|2.9%|
|DOM A–D|264,543–492,756|31941|68.3%|2.9%|
|Cạnh Alpha|435,794–675,985|28566|49.4%|4.2%|
|Cạnh Gamma|311,193–461,351|16777|46.8%|6.6%|
|Hai sân 1–2 và Võ đường|248,707–520,884|28974|76.7%|1.0%|
|Dải Đồi Thông|312,340–436,419|9796|91.9%|14.5%|
|Đảo Cóc|674,693–810,819|11261|89.5%|40.9%|

Chỉ số này gộp tán, cỏ sẫm và bóng xanh. Nó bỏ sót lá sáng, còn lẫn mép mái do thị sai, **không phải phần trăm đất thật có cây**. Đích đề xuất sau chỉnh sáng là 43,5–53,5% toàn vùng và trong ±10 điểm % từng hộp so với ảnh thật. Kiểm thêm ảnh ngang tương ứng và mặt nạ riêng của tán, không làm tối nền cỏ để đạt chỉ số. Thử cả hai phía giới hạn chuyển mô hình gần/xa. Trong `campus.ts`, khoảng chuyển tính trên XZ từ 24 m gần bờ Thông, 62 m nơi khác, cộng nửa kích thước cây và 8 m trễ khi đi ra. Chế độ aerial ép cây xa. `landscape.ts` truyền `false` cho bóng giả của hàng bổ sung, bóng động cây gần còn phụ thuộc khu. Đây là nơi kiểm tra trước khi tăng mật độ.

### Các giao cắt theo tọa độ

Chồng `rowSamples` và đường tâm bụi `rowSegments` trong `landscape-layout.ts` lên polygon của bản chụp. Mỗi ảnh 28 có viền lam chỉ ranh game, chấm đỏ chỉ chân cây, nét vàng chỉ phần đường tâm bụi nằm trong ranh. Hai nửa cùng vẽ một bộ tọa độ game để định vị, không phải phát hiện cây thật. Hồ Súng dùng `pineWaterline` tại chân bờ. Chưa tính bề rộng bụi, bán kính cây hay các cây sinh riêng ngoài hàng.

|Khu → ảnh 28|Hàng và phần nằm trong ranh|STT trên ảnh và (x, z) game, m|
|---|---|---|
|[football-3](screenshots/review-campus/overlap-football-3.jpg)|`sports-west-verge` 34.9 m; `sports-campus-edge` ×10; `campus-west-boundary` ×1|1: (-201.81; -7.36) • 2: (-200.52; -5.34) • 3: (-194.98; -11.71) • 4: (-193.69; -9.68) • 5: (-188.14; -16.06) • 6: (-186.85; -14.03) • 7: (-181.4; -20.51) • 8: (-180.07; -18.51) • 9: (-174.63; -25.02) • 10: (-173.37; -22.98) • 11: (-213.24; -14.14)|
|[football-4](screenshots/review-campus/overlap-football-4.jpg)|`sports-inner-verge` 35.3 m; `sports-dorm-divider` ×2|1: (-141.78; -48.84) • 2: (-132.57; -50.69)|
|[sung](screenshots/review-campus/overlap-sung.jpg)|`pine-lake-divider` ×5|1: (-63.26; 111.41) • 2: (-55.14; 114.53) • 3: (-46.98; 117.54) • 4: (-38.59; 119.7) • 5: (-30; 121.05)|
|[dom-a](screenshots/review-campus/overlap-dom-a.jpg)|`dorm-abcd-divider` ×7|1: (54.86; 71.16) • 2: (54.72; 73.76) • 3: (63.64; 71.63) • 4: (63.51; 74.22) • 5: (71.95; 70.21) • 6: (72.48; 72.75) • 7: (81.09; 70.94)|
|[gamma](screenshots/review-campus/overlap-gamma.jpg)|`gamma-west-verge` 0.4 m; `avenue-canopy-north` ×2; `campus-north-boundary` ×8|1: (-134.74; 34.33) • 2: (-134.9; 36.82) • 3: (-164.38; 62.14) • 4: (-164.81; 64.91) • 5: (-154.31; 63.6) • 6: (-154.31; 66.4) • 7: (-143.91; 63.6) • 8: (-143.91; 66.4) • 9: (-133.51; 63.6) • 10: (-133.51; 66.4)|
|[service](screenshots/review-campus/overlap-service.jpg)|`avenue-canopy-north` ×2|1: (-6.2; 42.91) • 2: (-6.43; 45.4)|
|[thinker-pavilion](screenshots/review-campus/overlap-thinker-pavilion.jpg)|`alpha-lotus-edge` 8.2 m; `alpha-lotus-divider` ×4|1: (174.95; 61.13) • 2: (176.07; 63.36) • 3: (182.42; 57.36) • 4: (183.6; 59.56)|
|[alpha](screenshots/review-campus/overlap-alpha.jpg)|`front-plaza-edge` 3.7 m|—|

- **Blocker, 97 và 21**. Sân 3 có 11 gốc, sân 4 có 2 gốc và hai sân có tổng cộng 70,2 m tim bụi. Năm thông nằm trong đường nước. Đối chiếu [97D](screenshots/review-campus/p97-down.jpg), [21R](screenshots/review-campus/p21-right.jpg). Đây là lỗi bố trí đã thấy được trong game.
- **Major cần kiểm tra theo khối đặc, 108/78/82/30/50**. Còn 23 gốc trong footprint DOM A, Gamma, Căng tin 1 và nhà kính, cùng 12,3 m tim bụi ở Gamma, Alpha và nhà kính. Loại những điểm thật sự xuyên cột, tường, kính, quầy, ghế. Giữ được cây trong sân hở khi hình cắt đứng xác nhận có khoảng trống. Số giao cắt mặt bằng không đồng nghĩa số cây xuyên mái.
- **Major, 110/98**. Tên hàng không chứng minh khu phục vụ. Hai hàng `dorm-efgh-*` ở x=108…157, các tòa E–H ở x=−175,8…−78,9. `basket-court-edge` ở x=−145…−129 trong khi ba sân ở x=306…333. Kiểm theo polygon đích, giữ lại phần hợp lý ở nơi hiện tại với tên đúng, bổ sung dải thực sự còn thiếu tại [DOM E–H](screenshots/review-campus/hi-dom.jpg) và [sân rổ](screenshots/review-campus/p98-down.jpg). Không dịch hàng trăm mét theo tên.

### Kích thước mái cần sửa

[Đo bốn góc mái trên ảnh độ phân giải cao, đối chiếu phối cảnh 28D với near 0,16 m](screenshots/review-campus/roof-targets.jpg). Mỗi mái có một phép biến đổi phối cảnh riêng từ tứ giác lam sang bốn góc ngoài footprint tòa theo thứ tự tương ứng. Lấy trung bình hai cạnh đối diện của từng ô hồng và tâm bốn đỉnh sau nắn. Các kích thước tính cả viền ngoài nhìn thấy. Đây là **ước lượng tương đối trên mặt mái** với dung sai đề xuất ±2 m, không phải tọa độ đo đạc độc lập ngoài thực địa. Sai số vị trí tuyệt đối của phép nắn toàn khu vẫn là RMS 4,54 m. Lấy local theo `world(u,v,building)`, yaw tương đối 0°, trục kích thước u × v, yaw thế giới +69,1° cho Epsilon và +48,4° cho Delta.

|Mã|Tâm local đề xuất (u, v) m|Tâm game quy đổi (x, z) m|Hiện tại → đề xuất (m)|Hạng mục|
|---|---|---|---|---|
|E|9,2 · 0,0|−35,5 · −106,8|10,6×18,8 → 22,9×11,1|Giếng trời Epsilon, mở đồng bộ sàn mái và lõi, không lấp kín|
|E1|−8,2 · −9,5|−50,6 · −93,9|7,1×6,8 → 11,2×8,2|Hộp viền trắng phía trên ảnh|
|E2|−7,9 · 8,3|−33,8 · −87,8|7,1×6,8 → 11,4×8,3|Hộp viền trắng phía dưới ảnh|
|D1|−21,8 · −0,1|30,9 · −61,1|22,5×15,5 → 17,6×22,2|Mái phụ Delta trái|
|D2|−0,7 · 0,2|45,2 · −76,8|9,15×7,9 → 17,4×7,9|Mái phụ giữa|
|D3|21,0 · 0,4|59,8 · −92,8|21,4×15,2 → 18,5×22,6|Mái phụ phải|

Chỉnh `well` và `roofEquipment` trong `buildings/academic.ts`. Ưu tiên đúng chiều, tỷ lệ và khe giữa các hộp. Nếu viền chạm nhau khi làm tròn, giữ khe như ảnh. Kiểm cả [trực giao](screenshots/review-campus/hi-delta.jpg) và phối cảnh, không xoay thân tòa.

## Đối chứng 16h26

**Ưu tiên kết quả ở mục này khi khác phiếu ban đầu.** Trong khi viết spec, các hàng ở `landscape-layout.ts`, mảng lát và bãi xe đã thay đổi. Chụp kiểm chứng chọn lọc tại cùng pose, FOV 90°, giữa trưa, near 0,16 m. 16 pose khớp tệp cũ, hai trường dữ liệu xuất lại thay đổi là `parkingLayout` và `pavedAreas`. Ảnh này cố định trạng thái lúc 16:26 ngày 16/12 (UTC+7), không xác nhận các chỉnh sửa sau mốc đó.

|Ảnh → thật trái, game phải trong từng cặp|Kết luận cập nhật|
|---|---|
|[28, 97, 21F](screenshots/review-campus/now-1.jpg) · [28D đủ cỡ](screenshots/review-campus/now28-down.jpg) · [28O đủ cỡ](screenshots/review-campus/now28-ortho.jpg)|Sân 3–4 sạch cây và bụi, đủ sân 1–4. 97 còn **major** vì hành lang cây, đường biên và cảnh nền, giảm một bậc. 28 còn **blocker** do thiếu mảng tán và cảnh xa.|
|[21R/D, 16, 23F](screenshots/review-campus/now-2.jpg)|**21 và 16 còn major**. Không còn thông giữa hồ, không còn thân áp máy đường 30 m ở pose gốc. Giữ pose 16 để kiểm, không cần chuyển cây theo phép thử cũ. Vẫn thiếu tán, bóng và dải ven nước. 23F vẫn nhìn ra cỏ.|
|[23D, 12, 78](screenshots/review-campus/now-3.jpg)|23 và 12 vẫn **blocker**. 78 hết dải bụi chắn chéo nhưng xe nằm sát máy, quảng trường còn thiếu cây và vạch rộng.|
|[82, 110, 111, 88B](screenshots/review-campus/now-4.jpg)|Bỏ yêu cầu dời cây giữa bàn 82 nếu không còn xuyên bàn. 82U vẫn thiếu hệ kèo và quạt. 110D, 111F/D và 88B còn lệch rõ.|
|[88D, 108, 56, 19, 15, 98](screenshots/review-campus/now-5.jpg)|Xe 88 vẫn chiếm góc D, cụm sân, bờ đảo, hai dải đường và mặt đứng Beta vẫn quá thoáng.|
 
Kiểm lại 51 điểm từ hàng cây mới cùng ba đường tâm bụi. **0 điểm và 0 đường tâm bụi giao polygon sân, nhà, hồ** theo cùng phép thử. Không suy ra mọi cây sinh từ các hệ khác đều an toàn. Các tên hàng E–H và sân rổ gắn sai vị trí trong bản cũ cũng đã được bỏ. **Không áp lại danh sách dời cây cũ.** [Sơ đồ phương án bổ sung nếu còn thưa](screenshots/review-campus/tree-targets.jpg) có dấu × ở lỗi cũ và chấm vàng ở vị trí tham khảo trên nền cũ. Điểm gợi ý trên lưới 0,5 m, cách ranh sân hoặc đỉnh bờ ≥1,5 m, đã trừ đường theo bề rộng cộng 0,85 m và bãi xe cũ. Kiểm lại đường mới, cây sinh ngẫu nhiên, ghế và tầm nhìn trước khi thêm. Đây là phương án thiết kế, không phải đo vị trí từng cây thật.

- Dọc mép sân phía cây non, theo số trên hình. 1 (-202; 6.5) • 2 (-196.5; 6) • 3 (-193; 3.5) • 4 (-190; 1) • 5 (-186; -2) • 6 (-182.5; -4.5) • 7 (-179; -7.5) • 8 (-175.5; -10) • 9 (-172; -12.5) • 10 (-168.5; -15.5) • 11 (-165; -18) • 12 (-160; -19) • 13 (-119; -33)
- Bờ phía đồi, theo số trên hình. 1 (-75; 113) • 2 (-70.5; 103) • 3 (-65; 93) • 4 (-63.5; 86) • 5 (-51.5; 71)

[Đo lại mặt nạ 28O](screenshots/review-campus/green-now.jpg) bằng cùng ngưỡng. Sau khi bỏ hàng cây sai vị trí, xanh tối còn **4,1% so với 48,5%** trong ảnh thật. Các mục tiêu độ phủ ở trên vẫn áp dụng.

|Vùng|Hộp|Pixel xét|Thật|Game 16:26|
|---|---|---:|---:|---:|
|Trong ranh trừ các polygon|0,0–1024,1024|387021|48.5%|4.1%|
|DOM E–H|125,204–329,489|40540|62.6%|2.9%|
|DOM A–D|264,543–492,756|31941|68.3%|2.7%|
|Cạnh Alpha|435,794–675,985|28566|49.4%|3.4%|
|Cạnh Gamma|311,193–461,351|16777|46.8%|5.6%|
|Hai sân 1–2 và Võ đường|248,707–520,884|28974|76.7%|1.0%|
|Dải Đồi Thông|312,340–436,419|9796|91.9%|14.4%|
|Đảo Cóc|674,693–810,819|11261|89.5%|40.9%|

Đo lại 25 mẫu có mặt trong lần kiểm bổ sung. 22 mẫu giữ nguyên ΔE ở một chữ số thập phân. Ba thay đổi là 09 → `#7D905C` ΔE 21,1, 13 → `#8A9F57` ΔE 9,8 và 26 → `#81976F` ΔE 10,2. Không thay đổi kết luận hệ màu. Giữ số liệu gốc cho cả bộ 57 và trung bình 6 mặt của 79 phiếu.

### Góc thử trong nhà để phân biệt sai máy và sai vật thể

Năm phép thử riêng với near 0,075 m và cùng cao độ mắt trên sàn. Hàng trên ảnh thật, hàng dưới game tại góc thử. Các tọa độ là local của phòng, chỉ dùng để kiểm hình ảnh. Không thay điểm xuất hiện của nhân vật theo các tọa độ này.

|Pano → sáu mặt|Máy thử (x, z), y và F|Kết quả để quyết định sửa|
|---|---|---|
|[45](screenshots/review-campus/pose-45.jpg)|4,65 · 0,65 / 1,61 / 0°|Hai bảng Hòa Lạc ở F và tủ cạnh kính ở R hiện ra. Giữ hai bảng x=3,76 và 5,54 cùng z=−1,93. B vẫn trống, cần trả lại tủ thấp, tranh và dải kính đối diện, kiểm bảng vuông góc ở rìa R.|
|[46](screenshots/review-campus/pose-46.jpg)|−4,95 · 1,18 / 1,63 / −9°|Thấy tủ mô hình F, bảng Gặp gỡ bên R và tủ cúp bên L. B và U vẫn là mảng kín. Giữ tủ hiện có tại (−5,71, −2,51), mở góc nhìn tới phần tiếp theo của phòng và giếng sáng.|
|[47](screenshots/review-campus/pose-47.jpg)|2,88 · 2,95 / 1,50 / −22°|Đảo và biển về F, kính cùng sofa về B, D đã ra sàn. Biển vẫn nhỏ và phẳng. Căn vách theo góc quầy, giữ cao độ tâm biển 2,33 m làm mốc thử. Các đĩa đèn đã có, cần tăng độ sáng và chỉnh phân bố.|
|[54](screenshots/review-campus/pose-54.jpg)|0,65 · 15,40 / 1,76 / −90°|Trống về đúng R, cửa về L, thảm đỏ D. Không xoay sảnh hoặc di chuyển trống. Còn phản xạ sàn, sắc ấm và quầy phụ.|
|[92](screenshots/review-campus/pose-92.jpg)|−2,65 · 2,34 / 1,49 / −17°|D hết cắt sofa, F có bàn dài và R thấy quầy. Cửa lại trượt về B. Giữ bàn 1,28×4,84 m ở (−4,71, −0,70) khi thử tiếp. Đo đồng thời hai mép bàn, góc tủ bánh và hai khung cửa trước khi điều chỉnh cửa.|

### Đối chứng cuối

Lúc 16:32, sau khi đường và khoảng cách một số cây lại thay đổi, kiểm chọn lọc 18 ảnh của 7 cảnh. [28O thật và game](screenshots/review-campus/last28.jpg) · [23F, 12D, 16R, 88B, 21R, 97D](screenshots/review-campus/last6.jpg). So với 16:26, từng ảnh có tối đa khoảng 0,4% pixel đổi trên 20 mức ở ít nhất một kênh 8 bit. Toàn vùng vẫn 4,1% xanh tối, cạnh Alpha 3,3%. Trong 49 điểm cây mới và ba hàng bụi không còn giao cắt đã nêu. Giữ thứ tự ưu tiên bên dưới. Các số của đợt kiểm bổ sung không thay thế số đo sáu mặt ban đầu.

## Thứ tự sửa

**Bốn blocker còn lại** là độ phủ cảnh quan, lối Rừng Trúc, cổng soát vé và tầng đọc Delta. Xếp hạng theo mức cản trở việc nhận ra địa điểm hoặc tìm đường, sau đó theo số góc bị ảnh hưởng và độ chắc chắn của bằng chứng. Một hạng có thể gom nhiều phiếu cùng nguyên nhân. Điểm thô ban đầu của 79 phiếu có 7 blocker, 62 major, 10 minor. Hạ 16/21/97 xuống major sau đối chứng, còn **4 blocker, 65 major, 10 minor** nếu chỉ thay ba nhãn này. Đây là mức độ lệch hình ảnh. Không kết luận nơi nào thực sự chặn nhân vật.

### Quy tắc nghiệm thu đề xuất

1. Giữ footprint OSM theo [bảng mặt bằng](#mặt-bằng), không xê dịch tâm hoặc biên quá 0,5 m, kích thước quá 1%, yaw quá 1° so với dữ liệu đã khóa nếu chưa có mốc độc lập tốt hơn. Đó là dung sai giữ bản đồ. Sai số nắn tuyệt đối là RMS 4,54 m, thường lớn hơn nơi tán che. Với vật thể chỉ suy từ pano, tọa độ dưới đây là mốc thử. Không có đủ dữ liệu để khẳng định kích thước thực địa từng nội thất tới cm.
2. Mỗi góc có ít nhất ba mốc nhận diện thuộc từ hai mặt trở lên. Đăng ký lại máy theo mốc tĩnh trước, sau đó cố định y và FOV. Sai lệch hướng tới từng mốc ≤5° ngoài trời, ≤4° trong phòng, bề rộng biểu kiến sai ≤15%. Trong ảnh 90° có thể tính góc ngang bằng atan(2u/W − 1) cộng góc tâm mặt. Kiểm cả D và U. Khi không có nghiệm chung, ghi riêng góc và khoảng cách còn dư. Không dời cả tòa để chữa một mặt.
3. Chụp PNG giữa trưa cùng cấu hình [camera đã kiểm](#cố-định-phiên-bản-và-camera), đủ sáu mặt cho từng pano liên quan, cả 28O và 28D. Bề mặt đồng nhất có ΔE76 ≤8, vùng hỗn hợp hoặc phản xạ ≤12, chênh L* tuyệt đối của vật liệu trung tính ≤5. Trung vị 57 mẫu ≤8 và ít nhất 90% mẫu ≤12. Mẫu ban đầu ≤6 chỉ được tăng tối đa 2. Trung vị ΔL* và ΔS sáu mặt theo từng nhóm ngoài / trong ở khoảng ±5. Giữ màu tốt tại khu khác khi chỉnh vật liệu dùng chung.
4. Vùng phủ đo theo cùng khung và cùng ngưỡng ở [bảng vùng](#mức-phủ-xanh-tối-ở-góc-28). Với tỷ lệ nền D, khoanh phần mặt lát trên cả ảnh D, chia cho tổng diện tích ảnh. Với tán hoặc dây leo trên một mặt đứng, khoanh riêng trên phần tường nhìn thấy, bỏ trời và phần bị khuất. Tỷ lệ mục tiêu là tiêu chí đề xuất để xét duyệt, không phải số liệu đo địa chính.
5. Khi các hạng dưới đây đã đạt, xử lý các phiếu major còn lại trước minor. Với từng phiếu, giữ các mốc được ghi đúng, thêm và bỏ theo cột quan sát. Áp dụng ngưỡng góc, màu và kích thước trên nếu không có tiêu chí riêng. Chụp lại từ pose gốc và pose đã đăng ký, kèm tọa độ cuối để phân biệt sửa máy và sửa cảnh.

### 01–04 · Blocker

|Hạng và bằng chứng|Phạm vi và mốc sửa (m)|Việc cần làm và điều kiện qua|
|---|---|---|
|**01** [28O](screenshots/review-campus/green-now.jpg) · [108/15/19](screenshots/review-campus/now-5.jpg) · [110](screenshots/review-campus/now-4.jpg)|DOM E–H quanh (−139 · 145), A–D quanh (64 · 123), Gamma (−144,2 · 56), sau Alpha (232,64 · 42,43)|Khôi phục vành tán giữa các dãy, qua vịnh đỗ và hai bên lối. Thử tăng bề rộng chiếu bằng tán xa trước khi bổ sung cây. Đo 28O từ 4,1% lên 43,5–53,5%, A–D ≥58,3%, E–H ≥52,6%. Không xuyên nhà, sân, hồ. Kiểm xa và gần ở 15, 108, 110.|
|**02** [23F](screenshots/review-campus/now-2.jpg) · [23D](screenshots/review-campus/now-3.jpg) · [thử](screenshots/review-campus/control-23.jpg)|Nối nhánh hiện có tại (−183,22 · 82,35) với trục từ (−183,77 · 82,19) đến (−205,91 · 52,38), dài 37,1 m, phương vị −36,6°|Lát gạch cũ rộng thử 2,8 m theo trục trúc, nối kín với đường 4,6 m bên L và nhánh 2,8 m về Gamma bên R. Loại gốc cắt lối, làm thân mảnh, thêm lớp lá. Kiểm ở góc thử, D ≥95% gạch, F thấy lối liên tục tới điểm tụ giữa ảnh, R còn thấy Gamma. Giữ mặt bằng phẳng.|
|**03** [12F/R/D](screenshots/review-campus/now-3.jpg) · [góc sau](screenshots/review-campus/control-12.jpg)|Neo cổng vé (289,13 · −3,38), 20×6 m, yaw −52,4°. Nhà xe (308,39 · 10,53), yaw +112°. Tách sân N16|Lát liền dưới mái và qua vạch ở z local +5,5 m, thử dải rộng 20,5 m từ z=−3,15 tới +6,5, cắt theo đảo và mép đường. Giữ 5 làn, 4 chòi, thêm chiều sâu lam, biển tròn, cọ và rào. D ≥95% gạch tại máy đã nắn. Biển xanh giữa R, Alpha mép trái F, rào sân L. Hai pose hiện có đều chưa khớp đủ ba mốc, chưa đủ căn cứ ấn định góc xoay mới cho mái.|
|**04** [64](screenshots/review-campus/delta-thu-vien-pano64-6faces.jpg) · [63L](screenshots/review-campus/p63-left.jpg) · [65B](screenshots/review-campus/p65-back.jpg)|Delta (45,5 · −77,4). Phòng 34,7×25,4 m, sàn trên y=3,24. Máy L (−3,30 · −10,35), mắt 4,82|Trong `delta-thu-vien.ts` tầng trên đi được chỉ có thang và chiếu nghỉ 5,21×2,66 m. Mở cánh đọc ở cao độ 3,24 m thay phần trần thấp y=3,62, giữ ô thang x=−5,29…−2,05 và z=−9,93…−3,84. Thử F −90° để R nhìn về z âm. Dải thử x=−15…6, z=−12,5…−9,93, bàn sâu 0,55 m sát kính, lối hữu dụng ≥1,2 m. F/B thấy đầu kệ, R thấy ghế cao và rèm, L thấy thông tầng, D sàn gỗ ≥90%. Kiểm cửa, thang, tầm nhìn cả 63/65 trước khi chốt.|

### 05–20 · Major

|Hạng và bằng chứng|Phạm vi và mốc sửa (m)|Việc cần làm và điều kiện qua|
|---|---|---|
|**05** [16](screenshots/review-campus/now-2.jpg) · [15](screenshots/review-campus/now-5.jpg)|Đường 30 m, máy (25,60 · 29,20), F 94,8°. Tim gần máy z≈23,84|Giữ bề rộng 30 m. Khép tán trên vịnh đỗ, thêm bóng loang, bó vỉa và dải gạch ngang, chừa tim nhìn Alpha. Không phục hồi hàng cây xuyên lối. Giữ vùng nắng gần `#BD814F`, bóng `#625752`. Tương phản sáng giữa hai vùng ≥15 L*, mẫu 34 ≤12 ΔE, 35 ≤8.|
|**06** [28D](screenshots/review-campus/roof-targets.jpg) · [66](screenshots/review-campus/p66-right.jpg) · [73](screenshots/review-campus/p73-right.jpg)|Epsilon (−38,8 · −98,2), Delta (45,5 · −77,4)|Áp sáu ô ở [bảng kích thước mái](#kích-thước-mái-cần-sửa). Tỷ lệ rộng/sâu E ≈2,06, D1/D3 ≈0,8, D2 ≈2,2, sai ≤15%. Thêm hai hộp sáng giữa hai tòa theo [ảnh gốc](screenshots/review-campus/hi-delta.jpg). Mái `#FCB796` và `#FBA888`, ô phụ `#F5F4F2`.|
|**07** [24R](screenshots/review-campus/p24-right.jpg) · [27D](screenshots/review-campus/p27-down.jpg) · [28](screenshots/review-campus/park.jpg)|Rìa ngoài, nước nền gần (−139,5 · −243,8) và (95,5 · −166,3), công trường ngoài sân 3–4|Dựng đường nối tiếp, vành cây, mặt nước và cụm nhà xa theo ngày chụp. Giữ mười mái đỗ dọc ranh nếu còn khớp ảnh. Không gán chức năng hay thay ranh đi được dựa trên màu mái. 24R và 28F/R/B/L không lộ mép nền, 97F còn khoảng đất cam và hai dải cây phân cách.|
|**08** [56R](screenshots/review-campus/now-5.jpg) · [66R](screenshots/review-campus/p66-right.jpg) · [73R](screenshots/review-campus/p73-right.jpg)|Cửa Beta (52,54 · 8,95), Delta (16,44 · −42,39), Epsilon (−48,06 · −73,92)|Nối rèm leo Beta, giảm ô trắng, thêm bóng hiên. Delta và Epsilon cần đường ngang ban công, lan can, khe sâu và kính có phản xạ. Độ phủ lá trên mặt Beta trong ±10 điểm % so với ảnh. Đích mẫu 44 `#314C2A`, 42 `#527686`, 43 `#5D655C`. Cửa vẫn nhận ra được.|
|**09** [50R](screenshots/review-campus/p50-right.jpg) · [28O](screenshots/review-campus/hi-a.jpg) · [30](screenshots/review-campus/roi-41.jpg)|Alpha (244,3 · 59,6) và N16 (256,51 · 90,51), sân 49×39 m +40,9°|Khôi phục mảng xanh mái `#A6B233`, lối cắt trắng, cụm kỹ thuật và độ sâu ô ca-rô. Giữ 6 cọ, chữ, hai lối xe và chòi. Tăng sáng sân tới `#D7B6AC`, thêm bóng cây chân tường. Kiểm 05, 14 và 41 riêng. Không sơn cả tòa theo màu vùng bóng.|
|**10** [78D/R](screenshots/review-campus/now-3.jpg) · [77D](screenshots/review-campus/p77-down.jpg)|Gamma, cửa (−125,36 · 39,71), vịnh (−101,87 · 23,06), máy 78 (−104,55 · 18,96)|Căn lại camera bằng góc nhà, bờ vịnh và giao vạch rồi thu ô xe nếu còn chồng sân. Khôi phục hai bề rộng vạch, bóng tầng trệt, mái `#F7A685`. Trung tâm 50% chiều rộng × 50% chiều cao 78D phải sạch xe. 77D đổi sao sang vòng bát giác nâu `#A87B4D`.|
|**11** [21](screenshots/review-campus/now-2.jpg) · [13F](screenshots/review-campus/p13-front.jpg) · [110](screenshots/review-campus/now-4.jpg)|Hồ Súng (−20,92 · 138,51), Đồi Thông (−81,50 · 80,94), lối qua (−68,08 · 103,99)|Giữ mép và bờ rộng 1,55 m. Phủ mềm mép đồi, tăng tán thông và bóng ngả ra nước, thêm cụm súng tách biệt. Đồi đạt ≥81,9% xanh tối trong hộp 28O, 0 thân trong nước, thấy đầu hồi cam qua cây ở 13F. Nước trên cao `#A8B197`, ngang hồ `#849F65`.|
|**12** [22D](screenshots/review-campus/p22-down.jpg) · [14R](screenshots/review-campus/p14-right.jpg) · [29F](screenshots/review-campus/p29-front.jpg)|Đồi Tùng (−4,46 · −10,02), tượng (−2,82 · −9,53), vòi (−70,94 · −24,97) và (−34,16 · −30,45)|Giữ đồi 47×34 m cao 2,55 m. Hạ mép đá nổi, làm rõ đường bước và nón nhìn tượng, tăng vành cây quanh FPTU. Tách hai quầng nước trên nền hồ. Cỏ sườn `#75703F`, tán `#495115`, nước 73D `#8D964B`. Hai vòi thấy được từ 28 và góc 73 tương ứng.|
|**13** [19L](screenshots/review-campus/now-5.jpg) · [11B](screenshots/review-campus/p11-back.jpg) · [ao nam](screenshots/review-campus/hi-pond.jpg)|Hồ Sen (186 · −30), Meta từ (163,99 · 16,71) đến (186,71 · 17,97), ao nam (28,7 · 246,7)|Giữ cung cầu dài 36,45 m, xích và đảo. Phá hàng thân đều, thêm bụi rủ, khoảng phản trời giữa bè lá. Gỗ sáng `#BF9266`, bóng `#686158`, nước Sen `#768D72`. Đảo ≥79,5% xanh tối. Thu phần đất chữ L của ao theo đường bờ thấy được và làm nước đục sáng `#DAE0C4`.|
|**14** [108/98](screenshots/review-campus/now-5.jpg) · [97](screenshots/review-campus/now-1.jpg) · [100](screenshots/review-campus/p100-front.jpg)|Sân 1–4 và cụm rổ/chuyền theo bảng mặt bằng. Workout (191,44 · 165,67), lốp (190,10 · 161,37)|Bổ sung cây non ngoài rào, hành lang rợp giữa sân 1–2, vỉa và lưới. Giữ lưới phân cách 3–4 cao 4,3 m, không có cây trong sân. Thêm trụ thấp, nền hạt và mép rào sau xà. Sân lam `#63B7F6`, đỏ `#D0776E`. Vùng sân 1–2 trừ footprint đạt ≥66,7% xanh tối.|
|**15** [82U](screenshots/review-campus/now-4.jpg) · [84L](screenshots/review-campus/p84-left.jpg) · [86L](screenshots/review-campus/p86-left.jpg)|Khung sảnh ăn 1 (2,55 · 82,47) 34×42 m +129,3°, sảnh 2 (−230,36 · 79,07) 34,4×37 m +129,5°. Khác tâm footprint|Giữ cao mái 7,08 và 6,74 m làm mốc. Thêm kèo tam giác, quạt, lam, lan can và đầu hồi. 82U thấy quạt ở nút kèo, 84L thấy lan can trước cây, 86 căn biển tròn và cột cam để quầy sát máy. Nền 1 giữ `#9FA2A4`, nền 2 giảm về `#7D7D7B`.|
|**16** [111](screenshots/review-campus/control-111.jpg) · [110](screenshots/review-campus/now-4.jpg) · [108](screenshots/review-campus/now-5.jpg)|DOM A–H theo bảng. Hiên giặt thử (−140,70 · 121), y=1,58, F 91,2°|Khơi khe mái, giữ nhà so le, bổ sung sân gạch cũ liên tục và đảo cỏ cong. Sáu máy lọt F tại pose thử, không nhân đôi hốc. D ≥90% gạch, đích `#6B5A50`, tường `#F07E38`. Kiểm giường và cửa phòng theo 112/113 độc lập với mặt ngoài.|
|**17** [81](screenshots/review-campus/dich-vu-atm-6faces.jpg) · [88B](screenshots/review-campus/now-4.jpg) · [88D](screenshots/review-campus/now-5.jpg)|ATM (125,13 · 80,84), y tế (−33,62 · 53,14), ô xe (−25,65 · 40,83)|ATM cần kính có chiều sâu, màn hình cạnh, bó vỉa, bồn và cọ. Nền D ≥90% lát xám `#8C8177`, biển tím `#6B5264`. 88 kiểm khoảng máy tới xe trước khi đổi ô. Giữ lối thoáng từ (−24,34 · 43,36) tới cửa (−29,15 · 48,01), không có thân xe giữa B, có vạch và rãnh D.|
|**18** [102](screenshots/review-campus/p102-front.jpg) · [103](screenshots/review-campus/p103-right.jpg) · [104](screenshots/review-campus/p104-right.jpg)|Võ đường (162,50 · 97,83), 65,39×27,39 m, yaw −45,4°|Giữ ba gian. Căn đồng thời khung ngăn, ghế và mép thảm ở hai góc ngược. Bổ sung kèo, lam, biển và dải chữ. Làm sáng mặt dưới mái xanh đến `#026F35`, giữ thảm `#014776` ΔE ≤7, thảm hồng `#AD4362`. Khung bên hiện ở 102F và 103R.|
|**19** [45](screenshots/review-campus/pose-45.jpg) · [46](screenshots/review-campus/pose-46.jpg) · [47](screenshots/review-campus/pose-47.jpg)|Alpha, bảo tàng 18,8×10,8 m, tuyển sinh 13×10 m. Dùng các [góc thử trong nhà](#góc-thử-trong-nhà-để-phân-biệt-sai-máy-và-sai-vật-thể)|Giữ bảng và quầy đã thấy ở góc thử. 45B có tủ thấp dưới ảnh, 46U có giếng sáng và quạt, 47F dải chữ qua góc quầy. Căn ba mốc mỗi phòng, không có máy bên trong bảng, bàn hoặc ghế.|
|**20** [92](screenshots/review-campus/pose-92.jpg) · [28](screenshots/review-campus/map-dom-cafe.jpg)|Twitter Bean (133 · 71,50), yaw −135,4°. Cửa (129,58 · 65,49), quầy L (3,65 · −3,41)|Giữ sofa cong, chỉnh lối máy trước. Bàn dài F phía kính, quầy R, cửa đôi L phải đồng thời đúng mặt, D không cắt sofa. Làm rõ tủ bánh, ron sàn, thay hai cụm đèn góc cạnh bằng hai vòng bầu dục có hắt sáng.|


### Mục lục ảnh xem nhanh

Các tờ tổng hợp sau thuộc loạt gốc, ưu tiên dùng ảnh đối chứng mới hơn cho các hạng đã cập nhật. Số ở đầu hàng là ID pano, hàng G là game.

- Ngoài trời · [Trục và cổng](screenshots/review-campus/contact-outdoor-01.jpg) · [Nước và đồi](screenshots/review-campus/contact-outdoor-02.jpg) · [Giảng đường và dịch vụ](screenshots/review-campus/contact-outdoor-03.jpg) · [KTX và thể thao](screenshots/review-campus/contact-outdoor-04.jpg).
- Trong nhà · [Alpha 1](screenshots/review-campus/contact-indoor-01.jpg) · [Alpha 2 và Beta](screenshots/review-campus/contact-indoor-02.jpg) · [Beta và Delta](screenshots/review-campus/contact-indoor-03.jpg) · [Delta, Epsilon và Gamma](screenshots/review-campus/contact-indoor-04.jpg) · [Hội trường và dịch vụ](screenshots/review-campus/contact-indoor-05.jpg) · [Y tế, KTX và Võ đường](screenshots/review-campus/contact-indoor-06.jpg).
- Mặt bằng · [Khu phía tây](screenshots/review-campus/west.jpg) · [Khu phía nam](screenshots/review-campus/south.jpg) · [Khu Alpha](screenshots/review-campus/alpha-site.jpg).

## Kết quả sửa

### GREEN

Ảnh PNG chụp lúc 12:00, 1.024² mỗi mặt trước khi ghép. Mỗi pano gốc có đủ F/R/B/L/U/D, camera phối cảnh FOV 90° và near 0,16 m. 28O dùng khung trực giao đã đăng ký với topview. Tọa độ và hướng của máy ghi trên từng tờ ảnh. [28O trước](screenshots/review-campus/fix-green-28O-before.png) · [28O trung gian 37,7%](screenshots/review-campus/fix-green-28O-progress.png) · [28O sau](screenshots/review-campus/fix-green-28O-after.png) · [28D trước](screenshots/review-campus/fix-green-28D-before.png) · [28D sau](screenshots/review-campus/fix-green-28D-after.png).

|Hạng|Thay đổi và số đo|
|---|---|
|**01 · Độ phủ**|Mở tán xa, nối các vành DOM, Gamma, Alpha và bóng qua vịnh đỗ. Xanh tối tăng **4,08% → 37,7% → 43,87%**, đạt khoảng 43,5–53,5% trên 388.844 pixel hợp lệ của mặt nạ OSM bản ghép. E–H **68,79%**, A–D **69,99%**, Alpha **42,58%**, Gamma **49,20%**, sân 1–2 **73,62%**, Đồi Thông **93,94%**, Đảo Cóc **93,64%**. Cả bảy hộp trong ±10 điểm % so với ảnh thật raster cùng mặt nạ, E–H và A–D vượt 52,6% và 58,3%. [15 trước](screenshots/review-campus/fix-green-pano15-before.png) · [15 sau](screenshots/review-campus/fix-green-pano15-after.png) · [108 trước](screenshots/review-campus/fix-green-pano108-before.png) · [108 sau](screenshots/review-campus/fix-green-pano108-after.png) · [110 trước](screenshots/review-campus/fix-green-pano110-before.png) · [110 sau](screenshots/review-campus/fix-green-pano110-after.png).|
|**02 · Rừng Trúc**|40 cụm trúc xếp so le, chừa trục 37,13 m cùng nhánh nhìn Gamma. Hai mô hình trúc gần và xa dùng cùng khung thân mảnh, uốn ở ngọn, và có các tầng lá nhỏ. Gốc giữ nguyên. Pixel trời xanh trong 23U giảm **83,14% → 79,96%** cùng pose và ngưỡng. 75/75 điểm trên trục có gạch PAVING. Phép chiếu hình học đo D gốc **91,2%**, D thử **99,9%**, vượt đích 95% tại máy (−183,22; 82,35), y 1,58, F −36,6°. 23F thử thấy lối liên tục và 23R thấy Gamma. Hướng điểm tụ F và tâm nhánh R lệch khoảng 1–2°, mép mái Gamma ở R lệch khoảng 6° theo chiều đứng. Bề rộng nhánh R tại cùng hàng ảnh còn hẹp khoảng 40%, đã chuyển PAVING đối chiếu. [23 trước](screenshots/review-campus/fix-green-pano23-before.png) · [23 sau](screenshots/review-campus/fix-green-pano23-after.png) · [Góc thử trước](screenshots/review-campus/fix-green-pano23-registered-before.png) · [Góc thử sau](screenshots/review-campus/fix-green-pano23-registered-after.png).|
|**05 · Cây và bóng Đường 30 m**|Mở tán cây bồn có sẵn, thêm 5 cây ở vịnh đủ đất trồng và bóng loang instanced hướng vào vai đường. Hành lang 30 m thông, thân nằm ngoài tim lối. Mẫu bóng 34 `#685448`, ΔE76 **5,9** ≤12. Mẫu nắng 35 `#C68F5F`, ΔE76 **6,1** ≤8. Chênh **26,3 L*** ≥15. [16 trước](screenshots/review-campus/fix-green-pano16-before.png) · [16 sau](screenshots/review-campus/fix-green-pano16-after.png) · [Góc thử sau](screenshots/review-campus/fix-green-pano16-registered-after.png).|
|**07 · Rìa trường**|Nối đầu đường ngoài ranh, vành cây, hai mảng nước ở các neo review và lớp cụm nhà xa. Bốn hướng ngang 28 và 24R che mép nền. 97F còn dải đất cam giữa hai lớp cây. Cảnh rìa được gom theo ô. [24 trước](screenshots/review-campus/fix-green-pano24-before.png) · [24 sau](screenshots/review-campus/fix-green-pano24-after.png) · [27 trước](screenshots/review-campus/fix-green-pano27-before.png) · [27 sau](screenshots/review-campus/fix-green-pano27-after.png) · [97 trước](screenshots/review-campus/fix-green-pano97-before.png) · [97 sau](screenshots/review-campus/fix-green-pano97-after.png) · [28 sáu mặt](screenshots/review-campus/fix-green-pano28-after.png).|
|**11 · Hồ Súng và Đồi Thông**|Giữ bờ **1,55 m**, thêm tán nhiều tầng, bóng phản xuống nước và các cụm súng rời. Đồi đạt **93,94%** xanh tối, đích ≥81,9%. **0 thân trong nước**. Đầu hồi cam hiện qua cây ở 13F. Mẫu nước 28O `#A2AB97`, ΔE76 **3,6**. Nước 21R `#809567`, ΔE76 **7,6**. Cỏ đồi 13B `#585D2D`, ΔE76 **2,0** sau chỉnh cục bộ. [13 trước](screenshots/review-campus/fix-green-pano13-before.png) · [13 sau](screenshots/review-campus/fix-green-pano13-after.png) · [21 trước](screenshots/review-campus/fix-green-pano21-before.png) · [21 sau](screenshots/review-campus/fix-green-pano21-after.png).|
|**12 · Đồi Tùng và Hồ Thiên Nga**|Giữ đồi **47 × 34 m**, cao **2,55 m**. Hạ đá sát sườn, làm rõ dải bước và nón nhìn tượng. Thêm vành cây quanh chữ FPTU. Hai quầng tách nhau tại (−70,94; −24,97) và (−34,16; −30,45), thấy ở 28O và 73L/B. Mẫu đá 18 ΔE76 **3,7**, cỏ sườn 19 **5,4**, tán 20 **3,2**, nước 31 **3,4**. Mẫu cỏ kẽ đá 17 đo lại tại hộp **127,79,9,71** trên 14D quy về 256² vì hộp cũ cắt mặt đá. Cùng hộp mới, ΔE76 **17,7 → 3,2**, ra `#736F3A`. [14 trước](screenshots/review-campus/fix-green-pano14-before.png) · [14 sau](screenshots/review-campus/fix-green-pano14-after.png) · [22 sau](screenshots/review-campus/fix-green-pano22-after.png) · [29 sau](screenshots/review-campus/fix-green-pano29-after.png) · [73 sau](screenshots/review-campus/fix-green-pano73-after.png).|
|**13 · Hồ Sen, Meta và ao nam**|Phá nhịp đều của thân đảo, thêm bụi rủ và khoảng phản trời giữa các bè lá. Đảo đạt **93,64%** ≥79,5%. Cung Meta **36,45 m**, xích và đảo theo bố cục khóa. ΔE76 nước Sen **4,2**, gỗ bóng **4,2**, gỗ nắng **6,8**. Mặt ao thu phần đất chữ L, tăng khoảng **162 m²** nước hiển thị. Mẫu ao `#D1D5C0`, ΔE76 **5,1**. Lọc 4 thân trong ao và 1 thân sát mép theo đường bờ render có khoảng hở 0,5 m. Sau lọc, **0 thân trong cả bốn hồ** trên 2.661 lần đặt cây/bụi của bản render. [11 trước](screenshots/review-campus/fix-green-pano11-before.png) · [11 sau](screenshots/review-campus/fix-green-pano11-after.png) · [19 trước](screenshots/review-campus/fix-green-pano19-before.png) · [19 sau](screenshots/review-campus/fix-green-pano19-after.png).|
|**14 · Cây ngoài sân**|12 cây non ngoài hàng rào và 168 cây trong hành lang sân 1–2. Vùng ngoài footprint **73,62%** xanh tối, đích ≥66,7%. **0 thân trong sân**, kiểm cả bóng đá, bóng rổ, bóng chuyền và workout. [94 trước](screenshots/review-campus/fix-green-pano94-before.png) · [94 sau](screenshots/review-campus/fix-green-pano94-after.png) · [96 sau](screenshots/review-campus/fix-green-pano96-after.png) · [98 sau](screenshots/review-campus/fix-green-pano98-after.png) · [100 sau](screenshots/review-campus/fix-green-pano100-after.png).|
|**03/09 · Yêu cầu gửi GREEN**|Chừa dải dưới mái cổng vé và khoảng hở quanh hai cọ cổng. Alpha có 15 cây tạo bóng chân hai cánh, đủ 6 cọ N16 và hai hành lang xe. Mẫu tường 41 ở 30R vẫn **ΔE76 35,8**, thuộc lượt màu/ánh sáng chung. Cả hai yêu cầu đã đánh dấu `[XONG]`. [12 trước](screenshots/review-campus/fix-green-pano12-before.png) · [12 sau](screenshots/review-campus/fix-green-pano12-after.png) · [50 sau](screenshots/review-campus/fix-green-pano50-after.png) · [30 sau](screenshots/review-campus/fix-green-pano30-after.png).|

Mặt nạ render riêng của lá trên mô hình cây gần/xa chiếm **42,70%** 28O. Hai lượt kiểm LOD dùng cùng ảnh D và dời điểm chọn LOD qua vùng trễ 8 m. Chênh diện tích mặt nạ lá ở 15D **0,00**, 108D **0,03**, 110D **0,23** điểm %. [Mặt nạ lá trước đợt tiếp tục](screenshots/review-campus/fix-green-28O-canopy-before.png) · [Mặt nạ lá sau](screenshots/review-campus/fix-green-28O-canopy-after.png). Các pose thử 12, 16, 23 được giữ làm ảnh đối chứng. Chưa xác nhận đồng thời mọi góc ngoài trời đạt ngưỡng ba mốc và bề rộng của quy tắc 2.

Hiệu năng trong cùng tư thế và kích cỡ ảnh, lấy mốc trước đợt tiếp tục đã có cây bổ sung. 28O **647 → 649 draw calls**, **1.227.774 → 1.256.510 tam giác**. 28D **602 → 606 draw calls**, **1.326.410 → 1.358.434 tam giác**. Lượt cuối, đo riêng đổi mô hình trúc theo cặp cùng camera và 1.024². 28O **649 → 649 draw calls**, **1.256.510 → 1.287.506 tam giác**. 28D **606 → 606 draw calls**, **1.351.892 → 1.382.888 tam giác**. 23F **127 → 127 draw calls**, **607.949 → 619.751 tam giác**. Mỗi mô hình trúc có một primitive, gần **2.010 tam giác**, xa **600**. Cây gần dùng instancing, cây xa gộp theo ô.

`npx tsc --noEmit`, `npm run build` với đầu ra trong thư mục tạm, `npm run test:landscape` và `npm run test:ground` đều qua. Bài cảnh quan kiểm **1.632 cây trong các khoảnh**, **9.101 mẫu nền** và các lối vào. Lượt cuối `E2E_VITE_PORT=5606 node tools/check-campus.mjs --campus-only` qua trên WS 8906, gồm đi lên Đồi Thông, chặn ở hai bờ hồ, đi hết cầu Meta và đồng bộ hai tab, không có lỗi JavaScript/WebGL. Cổng thử đã đóng.

### INTERIOR

Đã kiểm tra 34 pano. Ảnh sau dùng máy gốc của review lúc 12:00, FOV 90°, near 0,075 m, mỗi mặt 448 × 448 px. Có thêm 27 bộ ảnh đăng ký theo mốc tĩnh. Tọa độ trong bảng dưới là local theo thứ tự x, z, cao độ mắt y và hướng F. Không đổi điểm xuất hiện, vị trí tòa hoặc ánh sáng toàn cục. Ảnh trước 102, 103 và 113 trích hàng game trong tờ review. Ảnh trước 104 là mốc trước lần cân lại thảm. Đã khôi phục PNG góc thử 85 bị rỗng khi tiếp quản.

**04 · Thư viện Delta**

- Giữ phòng 34,7 × 25,4 m, sàn đọc +3,24 m, ô thang x −5,29…−2,05 và z −9,93…−3,84. Hai dãy bàn dưới ở z −5,65 m trả 8 ghế và điểm đứng về cùng tầng. Giữ 140 mã ghế. Kiểm điểm cách tâm ghế 0,45 m theo hướng ngồi, nằm trên mặt bàn cùng tầng và cao hơn mặt ghế 0,10–0,35 m. Đạt **140/140** gồm 112 ghế bàn đọc, 10 ghế quầy và 18 ghế trên.
- Bàn sát kính sâu 0,55 m. Từ mép vùng va của ghế z −11,51 tới mép kệ z −10,30 còn **1,21 m**, đích ≥1,20 m. Bài kiểm tra rà cả dải rộng 1,20 m, đường lên tầng và lan can. Chia kệ phía tây để lộ hai đầu kệ 7 và 8. Dời kệ che kính phía tây tầng dưới, bỏ mảng trần thấp kín và treo đường ống, đèn, điều hòa.
- [64 đăng ký](screenshots/review-campus/fix-interior-pano64-registered.png) ở (−10,10, −9,60), y 4,82 m, F −76°. F/B thấy đầu kệ, R có ghế cao và rèm, L nhìn xuống tầng dưới. Mặt nạ vật liệu cùng máy cho **193.317/200.704 pixel gỗ, 96,32%**, đích ≥90%. Mẫu 57 ở 63D gốc đạt `#9E7A5D`, ΔE76 10,4 → **2,28**, ΔL* −2,11.
- 63L có hai chân thang và tâm thang lệch ngang khoảng 0–2°, rộng lệch khoảng 4%. 64F giữa đầu kệ lệch khoảng 1°, bề rộng mặt đầu kệ gần khớp. Kệ 8 còn hiện ở đầu B thay vì cuối R như tour, lệch khoảng 36° theo phương ngang. Tủ điều hòa U lệch phía và chiều cao biểu kiến của hai kệ còn lớn. 65B đã có bàn sáng, ghế trắng và kệ bên trái, ô kính R còn rộng, 65F thiếu mật độ bàn. Chưa đạt toàn bộ ngưỡng hình học.

**19 · Alpha**

- Giữ hai bảng Hòa Lạc x 3,76 và 5,54 tại z −1,93, gập hai khung bên, thêm tủ thấp dưới ảnh và dải kính B. Giữ tâm tủ mô hình (−5,71, −2,51), đưa tủ cúp sang L, dựng giếng sáng, quạt và khung tầng trên. [45](screenshots/review-campus/fix-interior-pano45-registered.png) có tâm hai bảng F và ảnh B lệch ngang khoảng 0–2°, rộng lệch dưới 10%. Ảnh treo B còn thấp. Ở [46](screenshots/review-campus/fix-interior-pano46-registered.png), khoảng ngang của tủ mô hình F, bảng Gặp gỡ R và tủ cúp L lần lượt xấp xỉ 54–135, 49–108 và 26–101 trên ảnh quy về 200 px. Tour tương ứng 56–133, 47–112 và 24–94. Tâm lệch khoảng 0, 1 và 2°, bề rộng lệch 5%, 9% và 7%. Bảng Mở rộng B còn lệch trái khoảng 10°, chiều cao biểu kiến tủ cúp L còn thiếu.
- [47](screenshots/review-campus/fix-interior-pano47-registered.png) có dải chữ qua góc quầy ở y 2,33 m, hành lang sau kính R, hốc cam B, bàn tròn, LED cong và đĩa sáng. Dải chữ qua F/R và góc bàn ở mép F lệch ngang khoảng 1–3°. Hốc cam đã về B nhưng tâm phần tường cam còn lệch khoảng 8°. Biển thấp theo chiều ảnh và góc kính B trượt phải khoảng 25°. D không cắt bàn. Kệ tài liệu từng chặn ghế ngoài cùng, đã dịch điểm đứng 0,25 m về trái và kiểm lại.

**20 · Twitter Bean**

Giữ sofa cong, bàn 1,28 × 4,84 m ở (−4,71, −0,70), mốc quầy (3,65, −3,41) và cửa. Xoay tủ bánh theo nhánh quầy tại (5,16, 0,12), hạ đế, thêm bánh, đèn hắt, hai vòng oval, ron nền và tay nắm. [92 đăng ký](screenshots/review-campus/fix-interior-pano92-registered.png) có bàn dài F, quầy và tủ bánh R, cửa đôi L. D là lối gạch, sofa chỉ ở rìa. Trên mặt quy về 200 px, tủ bánh R khoảng 141–195 so với 145–195, cửa đôi L khoảng 24–133 so với 23–144. Tâm lệch khoảng 1° và 3°, rộng lệch 8% và 10%. Đầu xa bàn F còn lệch phải khoảng 10° và cạnh gần còn quá xa. Chưa đạt ngưỡng 4° ở cả ba mốc.

**10 và 18 · Gamma và Võ đường**

- Vòng bát giác ghép tám mảnh trên terrazzo, giữ sọc sàn và lớp phản sáng. 77D gốc đạt `#A87345` so với `#A87B4D`, ΔE76 14,3 → **4,57**, ΔL* −2,03. [77 đăng ký](screenshots/review-campus/fix-interior-pano77-registered.png) có phông R và cửa L. Tâm phông lệch khoảng 4°, rộng lệch khoảng 5%. Vị trí các cột và độ cong lan can còn khác tour.
- Hiệu chỉnh riêng bảng màu thảm hồng theo ảnh render. 104R gốc đạt `#AD4463` so với `#AD4362`, ΔE76 8,73 → **0,32**, ΔL* +0,14. [104 đăng ký](screenshots/review-campus/fix-interior-pano104-registered.png) đạt **0,38**. Không thay bảng màu xanh. 103D đo lại **5,41 ≤7**. Mái, khung và mốc 102/103 xem thêm kết quả EXTERIOR.

**Kết quả chung**

Trung vị của chênh lệch trung bình sáu mặt theo 34 pano gốc là ΔL* **+2,1** và ΔS **+1,4** điểm %, trong khoảng ±5. Các số này không thay thế thống kê 57 mẫu toàn campus. Sai lệch còn lớn ở một số pano, đặc biệt 64 gốc (+10,6 L*), 89 (+8,3 L*) và 103 (+12,4 điểm % S). Sai số mốc phía trên ước lượng theo tâm và bề rộng phần thấy được, dùng atan(2u/W − 1). Các phiếu bên dưới ghi kiểm tra trực quan khi chưa đo đủ ba mốc độc lập, không quy thành đạt dung sai 4° và 15%.

**Ảnh và chi phí dựng hình theo từng pano**

Đo trên mặt F gốc. Pano 64 và 92 dùng mốc đầu từ biên bản trước khi máy khởi động lại. Các phòng khác dùng lượt đo sớm nhất còn log khi tiếp quản. Số không đổi có thể do sửa từ trước lần đo. Ký hiệu “đăng ký” dẫn tới bộ sáu mặt theo máy thử, “gốc” giữ nguyên máy review.

|Pano và ảnh|x / z / y / F|Lượt vẽ trước → sau|Tam giác trước → sau|Mốc và phần còn lệch|
|---|---|---:|---:|---|
|33 · [trước](screenshots/review-campus/fix-interior-pano33-before.png) · [sau](screenshots/review-campus/fix-interior-pano33-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano33-registered.png)|−0,56 / 0,9 / 1,61 / 4°|15 → 15|142.458 → 158.922|Dãy tủ gỗ sáng ba tầng ở L nối qua hai tủ kính mới B. Giữ tủ bậc cam R, đường ra và đèn U. Chiều dài hành lang còn ngắn.|
|34 · [trước](screenshots/review-campus/fix-interior-pano34-before.png) · [sau](screenshots/review-campus/fix-interior-pano34-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano34-registered.png)|2,1 / 0,48 / 1,52 / −24°|11 → 11|22.244 → 22.244|Quầy cam, ghế đợi, kệ cây và ba bậc có hốc cây ở R. Vách bậc còn thấp và tranh L chưa phủ hết tường.|
|36 · [trước](screenshots/review-campus/fix-interior-pano36-before.png) · [sau](screenshots/review-campus/fix-interior-pano36-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano36-registered.png)|1,06 / −4,44 / 1,61 / 180°|18 → 18|31.526 → 31.526|D ở lối cạnh bàn. Bảng B, ghế cam và cửa kính còn khác tỷ lệ.|
|37 · [trước](screenshots/review-campus/fix-interior-pano37-before.png) · [sau](screenshots/review-campus/fix-interior-pano37-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano37-registered.png)|0,05 / −5,04 / 1,74 / 180°|22 → 22|42.480 → 42.480|D rời chân bàn, B thấy bảng và đồng hồ. Giữ hai cửa và yếm bàn. Bảng chưa choán hết B.|
|38 · [trước](screenshots/review-campus/fix-interior-pano38-before.png) · [sau](screenshots/review-campus/fix-interior-pano38-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano38-registered.png)|0 / 7,1 / 1,56 / 0°|10 → 10|18.254 → 18.254|Đưa máy ra trục giữa bàn U, giữ hai dãy ghế, hốc tường và trần hắt sáng. Cửa F và hướng nhìn qua đầu bàn chưa khớp tour.|
|40 · [trước](screenshots/review-campus/fix-interior-pano40-before.png) · [sau](screenshots/review-campus/fix-interior-pano40-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano40-registered.png)|1,56 / −3,62 / 1,6 / 180°|18 → 18|33.486 → 33.486|Lối giữa hai dãy máy thông, D ra sàn, B giữ bảng và TV. Phản kính còn yếu.|
|41 · [trước](screenshots/review-campus/fix-interior-pano41-before.png) · [sau](screenshots/review-campus/fix-interior-pano41-after.png)|gốc|11 → 11|9.028 → 9.028|R đã có bàn dựng, màn hình và rèm. Máy quay còn che cụm màn và phông xanh còn sáng.|
|42 · [trước](screenshots/review-campus/fix-interior-pano42-before.png) · [sau](screenshots/review-campus/fix-interior-pano42-after.png)|gốc|13 → 13|22.454 → 22.454|Vách kính mờ B, rèm cuốn, cây và ô đèn ấm U. Mảng kính còn sáng so với tour.|
|43 · [trước](screenshots/review-campus/fix-interior-pano43-before.png) · [sau](screenshots/review-campus/fix-interior-pano43-after.png)|gốc|15 → 15|10.062 → 10.062|R có cụm giá gần kính, ranh lát sáng và ổ sàn. B còn ít khung tựa tường.|
|45 · [trước](screenshots/review-campus/fix-interior-pano45-before.png) · [sau](screenshots/review-campus/fix-interior-pano45-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano45-registered.png)|4,65 / 0,01 / 1,61 / −4,5°|13 → 13|26.230 → 26.746|Hai bảng Hòa Lạc F, tủ thấp và ảnh B. Khung L còn sát mép.|
|46 · [trước](screenshots/review-campus/fix-interior-pano46-before.png) · [sau](screenshots/review-campus/fix-interior-pano46-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano46-registered.png)|−4,9 / 1,34 / 1,63 / −10°|14 → 14|26.290 → 26.806|Tủ mô hình F, Gặp gỡ R, Mở rộng B, tủ cúp L và giếng sáng U.|
|47 · [trước](screenshots/review-campus/fix-interior-pano47-before.png) · [sau](screenshots/review-campus/fix-interior-pano47-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano47-registered.png)|2,24 / 3,41 / 1,5 / −47°|14 → 15|22.192 → 26.158|Biển F/R, hốc cam B và đĩa sáng U. Hành lang R còn lệch.|
|53 · [trước](screenshots/review-campus/fix-interior-pano53-before.png) · [sau](screenshots/review-campus/fix-interior-pano53-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano53-registered.png)|2,91 / −3,62 / 1,63 / 195°|17 → 17|22.360 → 22.360|R có màn, bảng và kính sau bàn. Cửa đen còn trượt sang L.|
|54 · [trước](screenshots/review-campus/fix-interior-pano54-before.png) · [sau](screenshots/review-campus/fix-interior-pano54-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano54-registered.png)|0,65 / 15,4 / 1,76 / −90°|40 → 40|37.991 → 37.991|Trống giữa hai cột R, cửa kính L, bệ đỏ D, quầy phụ và phản đèn. ΔL* gốc +11,9 → +2,4.|
|60 · [trước](screenshots/review-campus/fix-interior-pano60-before.png) · [sau](screenshots/review-campus/fix-interior-pano60-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano60-registered.png)|−0,36 / −1,86 / 1,61 / 184°|17 → 17|29.570 → 29.570|Đàn trên chân chữ X, cửa trái F và hàng ghế cam. Lối giữa còn rộng.|
|61 · [trước](screenshots/review-campus/fix-interior-pano61-before.png) · [sau](screenshots/review-campus/fix-interior-pano61-after.png)|gốc|10 → 10|36.092 → 36.092|Đảo bàn sát cột, màn hình, dây nối và đường ống U. Ghế xoay R còn thưa.|
|62 · [trước](screenshots/review-campus/fix-interior-pano62-before.png) · [sau](screenshots/review-campus/fix-interior-pano62-after.png)|gốc|19 → 19|23.689 → 23.689|Giữ vạch xanh và giếng trời, khung cửa và mái hai lớp B còn thiếu chiều sâu.|
|63 · [trước](screenshots/review-campus/fix-interior-pano63-before.png) · [sau](screenshots/review-campus/fix-interior-pano63-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano63-registered.png)|−4,36 / 1,57 / 1,57 / 90°|21 → 21|90.832 → 92.740|Thang L, bàn dài và hai cánh đọc. Còn thiếu ghế cam bên trái thang.|
|64 · [trước](screenshots/review-campus/fix-interior-pano64-before.png) · [sau](screenshots/review-campus/fix-interior-pano64-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano64-registered.png)|−10,1 / −9,6 / 4,82 / −76°|35 → 29|122.372 → 94.192|Đầu kệ 7 và 8 F/B, rèm và ghế R, thông tầng L. Ảnh gốc vẫn quay F 120°.|
|65 · [trước](screenshots/review-campus/fix-interior-pano65-before.png) · [sau](screenshots/review-campus/fix-interior-pano65-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano65-registered.png)|−12,35 / 4,68 / 1,62 / 166°|26 → 27|90.936 → 92.846|B có kệ trái, vỏ ghế trắng và bàn dài. Đã dọn kệ chắn dải kính R.|
|67 · [trước](screenshots/review-campus/fix-interior-pano67-before.png) · [sau](screenshots/review-campus/fix-interior-pano67-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano67-registered.png)|2,22 / −2,03 / 1,52 / 180°|15 → 15|16.430 → 16.430|Vách kính B, bàn thấp và ghế chờ F. Khung kính gần trục máy còn lớn.|
|70 · [trước](screenshots/review-campus/fix-interior-pano70-before.png) · [sau](screenshots/review-campus/fix-interior-pano70-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano70-registered.png)|−0,65 / 0,03 / 1,61 / 21°|8 → 8|8.660 → 8.660|Vách gỗ, huy hiệu và biển vai trò R, bục còn ít hiện trên D.|
|75 · [trước](screenshots/review-campus/fix-interior-pano75-before.png) · [sau](screenshots/review-campus/fix-interior-pano75-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano75-registered.png)|−0,8 / −8,5 / 1,61 / −18°|15 → 15|211.072 → 211.072|Canh máy trong lối đến màn F. Có hai vùng ghế và đèn hắt U. Thiếu hàng cam tiền cảnh F.|
|77 · [trước](screenshots/review-campus/fix-interior-pano77-before.png) · [sau](screenshots/review-campus/fix-interior-pano77-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano77-registered.png)|−0,52 / 1,65 / 1,65 / −85°|18 → 18|27.624 → 27.624|Phông xanh R, cửa L và vòng bát giác D.|
|85 · [trước](screenshots/review-campus/fix-interior-pano85-before.png) · [sau](screenshots/review-campus/fix-interior-pano85-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano85-registered.png)|−1,33 / 1,88 / 1,54 / −4°|17 → 17|35.414 → 35.626|Bổ sung ghế cắt, gương, bàn, đèn ấm và giảm tương phản vân gỗ. L có bàn nhà ăn, R còn khuất gương.|
|89 · [trước](screenshots/review-campus/fix-interior-pano89-before.png) · [sau](screenshots/review-campus/fix-interior-pano89-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano89-registered.png)|−0,49 / 5,44 / 1,59 / −64°|19 → 20|19.478 → 19.528|Quầy gỗ kính R, cửa kính L, ghế chờ B và phản đèn trên nền. Quầy còn thấp.|
|90 · [trước](screenshots/review-campus/fix-interior-pano90-before.png) · [sau](screenshots/review-campus/fix-interior-pano90-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano90-registered.png)|−4,08 / −1,49 / 1,53 / 111°|20 → 21|21.240 → 21.290|Giường và ray rèm L, tủ thuốc bên cửa gỗ R/B. Bề rộng cửa còn nhỏ.|
|91 · [trước](screenshots/review-campus/fix-interior-pano91-before.png) · [sau](screenshots/review-campus/fix-interior-pano91-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano91-registered.png)|−2,83 / 5,55 / 1,57 / 0°|16 → 18|227.248 → 160.474|Đầu kệ và giỏ F, quầy bên phải, kệ snack ngang B trước kính. L còn thưa. Dùng chung hình học cho túi và nhãn một mặt.|
|92 · [trước](screenshots/review-campus/fix-interior-pano92-before.png) · [sau](screenshots/review-campus/fix-interior-pano92-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano92-registered.png)|−0,58 / 1,86 / 1,49 / −50,5°|23 → 22|40.938 → 41.618|Bàn sát kính F, tủ bánh R, cửa đôi L và hai đèn oval. Mép sofa ở rìa D.|
|102 · [trước](screenshots/review-campus/fix-interior-pano102-before.png) · [sau](screenshots/review-campus/fix-interior-pano102-after.png)|gốc|6 → 6|8.734 → 8.734|Đối chứng khung gian bên F, ghế và lam. Giữ bảng màu thảm xanh.|
|103 · [trước](screenshots/review-campus/fix-interior-pano103-before.png) · [sau](screenshots/review-campus/fix-interior-pano103-after.png)|gốc|8 → 8|13.606 → 13.606|Đối chứng khung gian bên R, mái U và thảm D.|
|104 · [trước](screenshots/review-campus/fix-interior-pano104-before.png) · [sau](screenshots/review-campus/fix-interior-pano104-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano104-registered.png)|−0,4 / −2,57 / 1,63 / 17,2°|14 → 14|16.546 → 16.546|Hai dải thảm hồng, huy hiệu R và lối gạch D. Chỉ hiệu chỉnh thảm.|
|113 · [trước](screenshots/review-campus/fix-interior-pano113-before.png) · [sau](screenshots/review-campus/fix-interior-pano113-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano113-registered.png)|0,1 / 1,95 / 1,56 / 48°|20 → 20|63.042 → 63.042|Cửa chính và chậu rửa R, lối giường L. Hạ sắc cam của gỗ, dịu ron. ΔL* gốc +15,0 → +5,7.|
|229 · [trước](screenshots/review-campus/fix-interior-pano229-before.png) · [sau](screenshots/review-campus/fix-interior-pano229-after.png) · [đăng ký](screenshots/review-campus/fix-interior-pano229-registered.png)|0 / 9,2 / 2,26 / 0°|22 → 22|278.470 → 278.470|Đưa máy về giữa lối, giữ ghế đen có lưng gỗ, dàn đèn và điều hòa U. Khoảng trống sau còn rộng.|

**Kiểm tra sau khi ghép**

- Đạt kiểm tra đường đi trên lưới 0,15 m tại 36 phòng với 936 chỗ ngồi hoặc nằm. Dùng hàm va chạm và bước tầng của game để kiểm từ điểm xuất hiện tới cửa, điểm đứng và các máy đăng ký. Bài riêng Delta kiểm bàn phía trước ghế, cao độ, bề rộng lối, lan can và hai đầu cánh đọc.
- Đạt `npx tsc --noEmit`, `npm run build` với thư mục đầu ra riêng, `npm run test:landscape`, `npm run test:ground` và `E2E_VITE_PORT=5624 node tools/check-campus.mjs --interiors-only`. Dùng bộ nạp tạm để đặt WS 8924. E2E qua 19 điểm đến, cả hai căng tin, cửa hàng, đồng bộ ngồi tại Alpha, lên xuống thang và ngồi đúng tầng Delta, vào ra và ngồi trong quán lẫn ngoài hiên Twitter Bean. Sau khi bổ sung các tọa độ máy thử cuối vào bài kiểm tra, chạy lại trực tiếp `checkReviewedRoomLayouts` đạt.
- Không có lỗi JavaScript/WebGL. Có cảnh báo gói build trên 500 kB và hai lần proxy Vite ghi EPIPE khi đóng socket, mã thoát E2E là 0. Đọc lại đủ 95 tệp PNG. Đã đóng Vite, WS và Chrome thử. Hai cổng 5173 và 8787 giữ nguyên.

### EXTERIOR

- **03 · Cổng soát vé.** Khung 20 × 6 m tại (289,13; −3,38), yaw −52,4°, có 5 làn, 4 chòi kính, lam sâu 0,48 m chạy cả bốn mép, biển tròn đường kính 0,574 m, 2 cọ và rào 6,36 m. Cả 5 làn qua 105/105 điểm thử mỗi làn. Lớp gạch do PAVING phủ 100% 12D ở cả hai pose, ngưỡng 95%. Ở pose gốc (278,80; 1,31), y 1,62 m, F −10,9°, biển xanh R lệch ngang khoảng 2,2° và rộng hơn khoảng 9%, biển đỏ F lệch ngang 1,5° và lệch dọc 4,2°, góc mái R còn lệch dọc 11,5°. Alpha hiện ở mép L tại pose gốc. Pose thử (295; 10), F −101° thấy Alpha ở mép F nhưng biển xanh bị rào che. Rào sân bên L vẫn chưa khớp, đã ghi yêu cầu đăng ký lại. Ảnh trước còn bốn mặt mỗi pose, ảnh sau đủ sáu mặt. [Gốc trước](screenshots/review-campus/fix-exterior-12-before.png) · [Gốc sau](screenshots/review-campus/fix-exterior-12-after.png) · [Thử trước](screenshots/review-campus/fix-exterior-12-thu-before.png) · [Thử sau](screenshots/review-campus/fix-exterior-12-thu-after.png).
- **06 · Mái Epsilon và Delta.** E, E1, E2 lần lượt 22,9 × 11,1, 11,2 × 8,2 và 11,4 × 8,3 m. D1, D2, D3 lần lượt 17,6 × 22,2, 17,4 × 7,9 và 18,5 × 22,6 m. Tỷ lệ E/D1/D2/D3 là 2,063 / 0,793 / 2,203 / 0,819, đều trong dung sai 15%. Giếng Epsilon xuyên qua mái và lõi. Hai hộp sáng ngoài trời có kích thước 4,65 × 3,68 và 4,22 × 3,45 m. Mẫu 01/02/07 đạt ΔE76 2,81 / 1,41 / 2,43. [28D trước](screenshots/review-campus/fix-exterior-28D-before.png) · [28D sau](screenshots/review-campus/fix-exterior-28D-after.png) · [28 sáu mặt sau](screenshots/review-campus/fix-exterior-28-after.png).
- **08 · Đã sửa mặt đứng, còn dư đăng ký ở một số góc.** Hai mặt Beta có rèm leo liền. Tỷ lệ lá sẫm trên phần mặt đứng nhìn thấy ở 56R là 63,1% → 84,9%, so với 92,3% ảnh thật, lệch 7,4 điểm %, đạt dung sai ±10. Mẫu 44 giảm ΔE76 18,5 → 5,6. Delta và Epsilon có lan can, mép sàn nổi và kính phản xạ lùi khoảng 1,38 m. Mẫu 42/43 giảm 16,6 → 10,8 và 17,9 → 7,0, đều trong ngưỡng phản xạ 12. [56 trước](screenshots/review-campus/fix-exterior-56-before.png) · [56 sau](screenshots/review-campus/fix-exterior-56-after.png) · [66 trước](screenshots/review-campus/fix-exterior-66-before.png) · [66 sau](screenshots/review-campus/fix-exterior-66-after.png) · [73 trước](screenshots/review-campus/fix-exterior-73-before.png) · [73 sau](screenshots/review-campus/fix-exterior-73-after.png).
- **09 · Mái và mặt đứng Alpha.** Có bồn cỏ mái, đường trắng, cụm kỹ thuật, kính ca-rô lùi 1,68 m thay cho 1,35 m và dây rủ phía The Thinker. N16 đủ 6 cọ, chữ dài 37,6 m, hai lối xe và chòi (283,68; 65,20). Mẫu 05 cỏ mái `#A5B235`, ΔE76 1,00. Mẫu 14 sân N16 `#A78273`, ΔE76 19,60, gửi PAVING cho lượt màu. Mẫu 41 tường `#E5E1D8`, ΔE76 35,63 và ΔL* +35,61, còn lệch sáng sau khi bổ sung bóng và tán chân tường. Đã ghi yêu cầu kiểm tra vùng râm trong lượt cuối. [28O trước](screenshots/review-campus/fix-exterior-28O-before.png) · [28O sau](screenshots/review-campus/fix-exterior-28O-after.png) · [50 trước](screenshots/review-campus/fix-exterior-50-before.png) · [50 pose gốc sau](screenshots/review-campus/fix-exterior-50-after.png) · [50 pose review F −125,2° sau](screenshots/review-campus/fix-exterior-50-review-after.png) · [30R trước](screenshots/review-campus/fix-exterior-30R-before.png) · [30R sau](screenshots/review-campus/fix-exterior-30R-after.png).
- **10 · Gamma.** Dải mái dài đạt ΔE76 2,21 ở mẫu 03, lối vào rõ hơn và hai túi đỗ có vạch rộng 0,085 m và 0,21 m. Ở pose gốc 78D, biên gần tâm nhất của hộp bao xe chiếu tới u = 75,19%, ngoài vùng giữa 25–75%. INTERIOR đã thay mô-típ sao bằng vòng bát giác. [78 trước](screenshots/review-campus/fix-exterior-78-before.png) · [78 sau](screenshots/review-campus/fix-exterior-78-after.png).
- **15 · Hai căng tin.** Hai mốc mái 7,08 và 6,74 m, quạt 82U tại nút giằng, lam và lan can 84L trước hàng cây, đầu hồi ở 84B. Mẫu nền 49 giữ ΔE76 4,89. Mẫu 50 từ khoảng 18,6 xuống 2,39, màu cuối `#797776`. E2E qua hai lối vào mở, sử dụng ghế và quầy Highlands. Mốc biển tròn, cột cam và vạch 86 còn cần đăng ký đồng thời. [82 trước](screenshots/review-campus/fix-exterior-82-before.png) · [82 sau](screenshots/review-campus/fix-exterior-82-after.png) · [84 trước](screenshots/review-campus/fix-exterior-84-before.png) · [84 sau](screenshots/review-campus/fix-exterior-84-after.png) · [86 gốc](screenshots/review-campus/fix-exterior-86-after.png) · [86 thử](screenshots/review-campus/fix-exterior-86-thu-sau.png).
- **16 · DOM và hiên giặt.** Tám DOM giữ thứ tự so le, có khe kỹ thuật sâu 0,80 m, rộng 1,55 m ở A/B và 1,16 m ở C–H. Hiên DOM E che hốc cũ và đưa mép tới gần mép mái cửa. Ở (−140,70; 121), y 1,58 m, F 91,2° thấy 6/6 máy và lớp gạch phủ 100% 111D, ngưỡng 90%. Mẫu tường cam 40 đạt ΔE76 5,51 ở pose gốc và 6,22 ở pose thử, hộp mới `(90,20,72,55)/256`. Mẫu gạch 39 ở pose thử còn ΔE76 8,05 và ΔL* −7,48, phần nền thuộc PAVING. Đã chụp riêng cửa/giường ở 112/113. [108 trước](screenshots/review-campus/fix-exterior-108-before.png) · [108 sau](screenshots/review-campus/fix-exterior-108-after.png) · [110 trước](screenshots/review-campus/fix-exterior-110-before.png) · [110 sau](screenshots/review-campus/fix-exterior-110-after.png) · [111 gốc trước](screenshots/review-campus/fix-exterior-111-before.png) · [111 gốc sau](screenshots/review-campus/fix-exterior-111-after.png) · [111 thử trước](screenshots/review-campus/fix-exterior-111-thu-before.png) · [111 thử sau](screenshots/review-campus/fix-exterior-111-thu-after.png) · [112](screenshots/review-campus/fix-exterior-112-after.png) · [113](screenshots/review-campus/fix-exterior-113-after.png).
- **17 · ATM và phòng y tế.** ATM có kính lùi 0,32 m, màn hình có khung, bồn/cọ và bó vỉa. Nền xám phủ 100% 81D, ngưỡng 90%. Mẫu 37 và 47 đạt ΔE76 4,60 và 2,06. Bỏ hai xe gần máy 88 và giữ xe gần nhất hiện cách máy 11,10 m. Giữa 88B thoáng, 88D có gạch cũ, vạch và rãnh. Dải đi bộ 6,69 × 1,20 m từ máy tới cửa qua 175/175 điểm thử. [81 trước](screenshots/review-campus/fix-exterior-81-before.png) · [81 sau](screenshots/review-campus/fix-exterior-81-after.png) · [88 trước](screenshots/review-campus/fix-exterior-88-before.png) · [88 sau](screenshots/review-campus/fix-exterior-88-after.png).
- **18 · Võ đường.** Ba gian có kèo, khung ngăn, lam, ghế và biển. 102F/103R thấy khung bên. 104R thử local (−0,40; −2,57), y 1,63 m, F 17,2° đưa cột gần, huy hiệu và tâm mép thảm về sai lệch khoảng 1,8° / 0,4° / 2,9°. Mép thảm phía phải còn lệch lớn hơn. Mẫu 52 mái `#047235`, ΔE76 28,3 → 1,45. Mẫu 53 xanh giữ 5,36 ≤7, mẫu 54 hồng còn 8,73 ở pose gốc và 8,68 ở pose thử, gửi INTERIOR. [102 trước](screenshots/review-campus/fix-exterior-102-before.png) · [102 sau](screenshots/review-campus/fix-exterior-102-after.png) · [103 trước](screenshots/review-campus/fix-exterior-103-before.png) · [103 sau](screenshots/review-campus/fix-exterior-103-after.png) · [104 trước](screenshots/review-campus/fix-exterior-104-before.png) · [104 gốc sau](screenshots/review-campus/fix-exterior-104-after.png) · [104 thử sau](screenshots/review-campus/fix-exterior-104-thu-after.png).

- **Ảnh và hiệu năng.** Chụp giữa trưa, FOV 90°, near 0,16 m ngoài trời và 0,075 m trong nhà. 28O dùng máy trực giao. Các tỷ lệ lát tính theo tam giác lớp lát chiếu vào lưới 256², kiểm lại bằng ảnh D. Các cặp dưới đây là toàn khung ở cùng pose, bao gồm thay đổi từ các nhóm song song. Alpha riêng tại 30R giữ 8 lệnh vẽ, 69.398 → 71.426 tam giác sau khi thêm dây rủ instanced với LOD gần/xa.

|Mặt|Lệnh vẽ trước → sau|Tam giác trước → sau|
|---|---:|---:|
|28D|605 → 606|1.354.405 → 1.352.552|
|28O|652 → 649|1.259.814 → 1.257.170|
|12R|71 → 76|227.140 → 221.078|
|30R|93 → 93|377.267 → 383.134|
|81F|232 → 233|698.001 → 699.390|
|88D|55 → 55|382.285 → 379.524|
|111D thử|50 → 50|472.820 → 470.956|

- **Kiểm tra.** TS2556 ở `buildings/index.ts` đã hết. `npx tsc --noEmit`, `npm run build` với thư mục đầu ra riêng, `npm run test:landscape`, `npm run test:ground`, E2E `--campus-only` (5618/8918) và `--interiors-only` (5616/8916) đều qua. Bộ nội thất bao gồm cửa và hai căng tin. Proxy Vite có lỗi đóng socket khi thu dọn kết nối, các assertion và kiểm tra JavaScript/WebGL đều qua. Đã xác minh 49 PNG được liên kết. Máy chủ và trình duyệt thử đã đóng, hai cổng 5173/8787 vẫn chạy.

### PAVING

Ảnh chụp lúc 12:00, FOV 90°, near 0,16 m, 1.024² mỗi mặt. 28O dùng máy trực giao. Cột trước dùng bản nền lưu trước khi sửa, ghép với cùng phiên bản các nhóm còn lại. Mỗi bảng ảnh thu nhỏ xếp F/R/B và L/U/D. [Mặt nạ tám ảnh D](screenshots/review-campus/fix-paving-masks.png) đếm pixel đúng lớp vật liệu sau kiểm tra chiều sâu, chia cho 1.048.576 pixel. Tỷ lệ này trừ cả các vật che. Số đo trên mesh bên dưới được ghi riêng.

|Hạng|Kết quả và sai số còn lại|Cùng pose trước và sau|
|---|---|---|
|**02 · Rừng Trúc**|Lối phẳng 2,8 × 37,13 m nối đường 4,6 m và nhánh Gamma 2,8 m tại (−183,22 · 82,35). Trên trục, **4/75 → 75/75** điểm có gạch và đi được. 23D gốc 91,13%, ở nút thử y=1,58, F −36,6° **>99,99%** so với 95%. F thông tới điểm tụ, R còn thấy Gamma. Chỉ nới miệng nhánh. Ở 70/75/80% chiều cao 23R, bề rộng tăng từ 372/465/558 lên 701/861/1.004 px, ảnh thật xấp xỉ 700/880/1.024 px, sai khoảng 0–3% trong khung. Mép mái Gamma còn lệch dọc khoảng 6° theo GREEN. Dải trồng giữa hai nhánh tại (−190,05 · 69,49) được khoanh theo đường cong bán kính 1,85 m. Bài kiểm tra giữ đất ở đó và thử cả tim lẫn hai bên lối cách tim 1,2 m.|[23 trước](screenshots/review-campus/fix-paving-pano23-before.png) / [23 sau](screenshots/review-campus/fix-paving-pano23-after.png) · [23 thử trước](screenshots/review-campus/fix-paving-pano23-thu-before.png) / [23 thử sau](screenshots/review-campus/fix-paving-pano23-thu-after.png)|
|**03 · Cổng soát vé**|Tách khỏi N16, lát theo khung (289,13 · −3,38), yaw −52,4°, rộng 20,5 m từ z −3,15 tới +6,50 qua vạch +5,50 m, mở ra đường dẫn. Lưới 0,25 m có **3.076/3.076** ô gạch sau khi cắt 90 ô thuộc kè Hồ Sen. 5 làn đều đi được 105/105 mẫu. Gạch cũ dưới 12D từ 0% lên 100% trên mesh ở cả hai máy. Phần **nhìn thấy** ở (278,80 · 1,31), y=1,62, F −10,9° đạt **100%** so với 95%. Ở (295 · 10), F −101° chỉ 77,76% do rào che. Đây là góc thử phía sau mái. Chưa có máy khớp đồng thời biển R, Alpha F và rào L, xem yêu cầu AUDIT của EXTERIOR.|[12 trước](screenshots/review-campus/fix-paving-pano12-before.png) / [12 sau](screenshots/review-campus/fix-paving-pano12-after.png) · [12 thử trước](screenshots/review-campus/fix-paving-pano12-thu-before.png) / [12 thử sau](screenshots/review-campus/fix-paving-pano12-thu-after.png) · [98 trước](screenshots/review-campus/fix-paving-pano98-before.png) / [98 sau](screenshots/review-campus/fix-paving-pano98-after.png)|
|**05 · Đường 30 m**|Giữ rộng 30 m. Dải gạch ngang rộng 0,43 m cách 16 m, dừng trước dải trồng và ô xe. Bó vỉa chạy theo mép sân đỗ, chừa lối rẽ. Giữ vạch sơn ô xe. Tại (25,60 · 29,20), y=1,67, F 94,8°, mẫu 34 bóng `#675448` ΔE76 ≈5,89/12 và 35 nắng `#C68F5F` 6,03/8, chênh **26,30 L*** so với 15. Hai mẫu đã đạt khi ghép bóng của GREEN và giữ nguyên sau thay nền.|[16 trước](screenshots/review-campus/fix-paving-pano16-before.png) / [16 sau](screenshots/review-campus/fix-paving-pano16-after.png) · [16 Astra trước](screenshots/review-campus/fix-paving-pano16-review-before.png) / [16 Astra sau](screenshots/review-campus/fix-paving-pano16-review-after.png) · [15 trước](screenshots/review-campus/fix-paving-pano15-before.png) / [15 sau](screenshots/review-campus/fix-paving-pano15-after.png) · [15 Astra trước](screenshots/review-campus/fix-paving-pano15-review-before.png) / [15 Astra sau](screenshots/review-campus/fix-paving-pano15-review-after.png)|
|**10 · Gamma**|Hai dải gạch 2,55 m đi qua sân đỗ, chỉ hẹp 0,24 m và vạch dọc 0,23 m. Ở 78D F −204,1°, giao vạch rộng và hẹp lần lượt gần (155,143) và (289,201) trên lưới 420², so với khoảng (154,142) và (292,204) ở ảnh review, sai dưới 1° mỗi trục. Hộp bao xe gần nhất dừng ở u=24,70% (gốc 24,29%), ngoài ô giữa 25–75%. Không dời xe hay tòa. Ô cũ 36 nay lẫn dải vàng, ΔE76 ≈9,88. Bám lại ô gạch đỏ nắng (145,73,41,42)/256, cùng cỡ, `#C87552`, **≈13,30 → 0,39**. Mẫu 34 và 36 dùng Lab thật đã làm tròn trong bảng Astra do thiếu hai JPEG mặt D gốc.|[78 trước](screenshots/review-campus/fix-paving-pano78-before.png) / [78 sau](screenshots/review-campus/fix-paving-pano78-after.png) · [78 Astra trước](screenshots/review-campus/fix-paving-pano78-review-before.png) / [78 Astra sau](screenshots/review-campus/fix-paving-pano78-review-after.png)|
|**16 · DOM E**|Sân gạch cũ nối hiên, lối ngang và đường vòng, viền thấp ôm đảo cỏ cong. 111D gốc 100%, ở (−140,70 · 121), y=1,58, F 91,2° **>99,99%** so với 90%. F thấy đủ sáu máy. Mẫu 39 ở pose thử `#6E5B50` so với `#6B5A50`, ΔE76 **24,55 → 1,25**, ΔL* +0,53. Pose gốc 37,63 → 1,35.|[111 trước](screenshots/review-campus/fix-paving-pano111-before.png) / [111 sau](screenshots/review-campus/fix-paving-pano111-after.png) · [111 thử trước](screenshots/review-campus/fix-paving-pano111-thu-before.png) / [111 thử sau](screenshots/review-campus/fix-paving-pano111-thu-after.png) · [108 trước](screenshots/review-campus/fix-paving-pano108-before.png) / [108 sau](screenshots/review-campus/fix-paving-pano108-after.png) · [110 trước](screenshots/review-campus/fix-paving-pano110-before.png) / [110 sau](screenshots/review-campus/fix-paving-pano110-after.png) · [110 Astra trước](screenshots/review-campus/fix-paving-pano110-review-before.png) / [110 Astra sau](screenshots/review-campus/fix-paving-pano110-review-after.png)|
|**17 · ATM và y tế**|Sân ATM thay nêm đỏ và cỏ. 81D **97,85%** xám so với 90%, mẫu 37 `#8E837A` so với `#8C8177`, ΔE76 **33,72 → 1,07**, ΔL* +0,72. Sân y tế 14,60 × 8,52 m ở cao độ 0,05 m. 88D gạch cũ phủ 100% mesh, còn 80,78% nhìn thấy sau rãnh và vạch. Từ (−24,34 · 43,36) tới (−29,15 · 48,01) đi được 101/101 điểm.|[81 trước](screenshots/review-campus/fix-paving-pano81-before.png) / [81 sau](screenshots/review-campus/fix-paving-pano81-after.png) · [88 trước](screenshots/review-campus/fix-paving-pano88-before.png) / [88 sau](screenshots/review-campus/fix-paving-pano88-after.png)|
|**09 · N16 chờ lượt màu**|Giữ hình sân, hai lối xe và vật liệu. Mẫu 14 trước và sau đều `#A78273`, ΔE76 19,59 và ΔL* −19,14 so với `#D7B6AC`. Để mở yêu cầu chỉnh màu sau khi chốt ánh sáng. Không đổi exposure, tone mapping hoặc HDRI.|[28 trước](screenshots/review-campus/fix-paving-pano28-before.png) / [28 sau](screenshots/review-campus/fix-paving-pano28-after.png) · [28O trước](screenshots/review-campus/fix-paving-pano28O-before.png) / [28O sau](screenshots/review-campus/fix-paving-pano28O-after.png) · [50 trước](screenshots/review-campus/fix-paving-pano50-before.png) / [50 sau](screenshots/review-campus/fix-paving-pano50-after.png) · [50 Astra trước](screenshots/review-campus/fix-paving-pano50-review-before.png) / [50 Astra sau](screenshots/review-campus/fix-paving-pano50-review-after.png) · [30 trước](screenshots/review-campus/fix-paving-pano30-before.png) / [30 sau](screenshots/review-campus/fix-paving-pano30-after.png) · [30 Astra trước](screenshots/review-campus/fix-paving-pano30-review-before.png) / [30 Astra sau](screenshots/review-campus/fix-paving-pano30-review-after.png)|

**Hiệu năng.** Dùng chung vật liệu PBR, gộp mesh lát theo ô 112 m và thêm bốn lớp trong texture array. 28D toàn cảnh từ 605 draw calls / 1.390.000 tam giác lên 606 / 1.381.704. Riêng nền trong khung từ **34 / 24.438 → 34 / 24.734** (+296 tam giác, +1,21%). 28O toàn cảnh 595 / 1.379.831 → 596 / 1.371.535, riêng nền 32 / 24.213 → 32 / 24.509. Số toàn cảnh còn phụ thuộc cây và LOD. Không quy phần giảm toàn cảnh cho mesh lát.

**Kiểm tra cuối.** `npx tsc --noEmit`, `npm run build` với thư mục đầu ra riêng, `npm run test:landscape` và `npm run test:ground` đều qua. Vite cảnh báo chunk lớn hơn 500 kB. E2E `--campus-only` qua ở 5635/8935. Sau lần chỉnh cuối miệng nhánh 23R, shell chạy lệnh bị ngắt nhưng tiến trình E2E 5637/8937 tiếp tục và ghi đủ 16 dòng PASS, gồm kiểm tra JavaScript/WebGL cuối. Dùng preload tạm để ép cổng WS riêng. Đã xác minh 49 PNG và các tiến trình thử đã đóng. Hai cổng 5173/8787 vẫn hoạt động.
