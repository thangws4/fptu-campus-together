AUDIT · tools/capture-fidelity.mjs:98 · Cho phép near 0,075 trong nhà, 0,16 ngoài trời và pose thay thế khi chụp. INTERIOR dùng bản tạm của script để đối chiếu gốc/sau cùng thiết lập, không đổi pose gameplay.
AUDIT · tools/check-campus.mjs:20 · Cho phép cổng WS riêng khi chạy E2E. INTERIOR dùng cấu hình cổng riêng qua tiến trình server thử vì script hiện ép PORT=0.
PAVING · src/world/paths.ts:30 · H09 chờ hiệu chỉnh ánh sáng chung. Đã giữ hình sân N16 và hai lối xe. Sau khi chốt ánh sáng, đo lại 28O (481,972,28,16)/1024 và chỉnh riêng lớp plaza về mẫu 14 #D7B6AC. Hiện #A78273, ΔE76 19,59. EXTERIOR chỉ sửa mái và mặt đứng Alpha.
[XONG] GREEN · src/world/landscape-layout.ts · H09 đã đối chiếu 50R và 30R, bổ sung 15 cây trên đất trồng ở chân hai cánh với bóng động. Giữ 6 cọ sân N16 và hành lang xe. Mẫu tường 41 còn ΔE76 35,8, ghi trong kết quả GREEN để hiệu chỉnh tiếp ở lượt màu.
[XONG] INTERIOR · src/interiors/rooms/gamma-sanh-chinh.ts:29 · H10 đổi mô-típ sao 77D thành vòng bát giác nâu. Mẫu 51 ở pose gốc #A87345 so với đích #A87B4D, ΔE76 4,57.
[XONG] PAVING · src/world/campus-layout.ts:356 · H16 khép sân gạch cũ và đảo cỏ cong ở 111D thử (-140,70; 121), đích ≥90% lát màu #6B5A50; EXTERIOR chỉ sửa hiên.
[XONG] PAVING · src/world/campus-layout.ts:356 · H17 thay nêm đỏ/cỏ ở ATM bằng sân xám liền (81D ≥90%, #8C8177) và đối chiếu lát cũ 88D; EXTERIOR đã xử lý kính, bồn, bó vỉa, rãnh và ô xe.
AUDIT · tools/fidelity-audit-poses.mjs:85 · H15 đăng ký lại 86 theo biển tròn, cột cam và vạch nền nếu sai lệch giữ nguyên; vị trí quầy Highlands và bàn ghế thuộc bố cục đã khóa.
[XONG] EXTERIOR · src/world/buildings/index.ts:35 · Khai báo academy/academicLightBoxes.size là tuple hai phần tử hoặc truyền riêng hai chiều vào rect. Code hiện giải cấu trúc [w, d]; EXTERIOR kiểm lại npx tsc --noEmit và đã qua.
[XONG] PAVING · src/world/campus-layout.ts:304 · H02 ảnh 23F gốc sau khi dọn thân cho thấy tim lối còn cỏ. Giữ mặt phẳng và nối lối gạch rộng 2,8 m theo `bambooWalk` từ (−183,77; 82,19) tới (−205,91; 52,38). Kiểm nối đầu vào với đường 4,6 m và nhánh Gamma tại (−183,22; 82,35), rồi đo 23D tại pose thử.
[XONG] PAVING · src/world/campus-layout.ts · H03 giữ vạch local z=+5,5 m, nối gạch từ z=−3,15 tới +6,5 theo khung parkingGate, rồi kiểm mặt D ở pose gốc và pose thử. EXTERIOR đã chuyển kết cấu sang buildings/ticket-gate.ts.
[XONG] GREEN · src/world/landscape-layout.ts · H03 đã loại sáu thân nêu trên và các ứng viên có tán chạm dải làn local u=−10,25…+10,25, z=−3,15…+6,50. Khoảng hở quanh hai cọ dùng tọa độ từ `ticketGatePalms`. Bài `test:landscape` kiểm và xác nhận cả khoảng hở dưới mái lẫn quanh hai cọ.
[XONG] PAVING · src/world/campus-layout.ts · H17 quanh 88D, EXTERIOR đã trả nền dưới rãnh/vạch về bộ lát chung. Nếu phần này còn gạch đỏ hoặc cỏ, khép gạch cũ trong khung mặt tiền y tế u=−7,30…+7,30, z=2,10…10,62 (gốc chân mặt tiền (−30,154; 48,978), yaw 134°). Giữ cao độ lát dưới .06 m để không chìm rãnh/vạch.
[XONG] PAVING · src/world/paths.ts:338 · Sau khi nối lối Rừng Trúc, hai lần chạy `test:ground` và E2E `--campus-only` báo khe cỏ ở (−190,05; 69,49), trong khi trục trúc 75/75 mẫu có lát. Kiểm khe nằm giữa các nhánh lát hay là dải đất trồng có mốc ảnh, xử lý ở dữ liệu lát cùng nhóm.
AUDIT · tools/fidelity-audit-poses.mjs:15 · H03 đăng ký lại 12 theo mép Alpha, góc mái và rào sân. Pose gốc lệch khoảng 11,5° theo phương đứng ở góc mái 12R, dù tâm biển xanh lệch khoảng 2,2° theo phương ngang. Pose thử (295; 10), F −101° đưa Alpha về mép F nhưng biển bị khuất. Giữ khung cổng khi chưa có nghiệm chung.
AUDIT · tools/fidelity-audit-poses.mjs:12 · H09 đối chiếu lại vùng râm mẫu 41 lúc hiệu chỉnh ánh sáng cuối. Dải tường 30R còn ΔE76 35,6 và ΔL* +35,6 trên hộp review, trong khi cỏ mái mẫu 05 đạt ΔE76 1,0. Kiểm lại mốc trên hai mặt 30F/R trước khi chốt hộp mẫu tường.
[XONG] INTERIOR · src/interiors/rooms/epsilon-gamma-shared.ts:360 · H18 tinh chỉnh riêng thảm hồng Võ đường 1 về #AD4362. Mẫu 54 giảm ΔE76 từ 8,73 xuống 0,32 ở pose gốc và từ 8,68 xuống 0,38 ở pose thử. Giữ thảm xanh 103D, đo lại 5,41 ≤7.
[XONG] PAVING · src/world/campus-layout.ts:307 · H02 kiểm bề rộng biểu kiến nhánh Gamma tại 23R, pose (−183,22; 82,35), y 1,58 m, F −36,6°. Tâm nhánh lệch khoảng 1–2° nhưng bề rộng tại cùng hàng ảnh còn hẹp khoảng 40%. 23D thử đã đạt 99,9% gạch và trục chính 2,8 m đã nối liền. Kiểm riêng mép nhánh trong nút trước khi điều chỉnh kích thước.
PAVING · GREEN2 · Nhờ kiểm màu lát trúc theo #7 Opus tại 23D thử (−183,22; 82,35), y 1,58 m, F −36,6°. GREEN2 xử lý tán, trúc và bóng cây. Cần giữ lối lát ≥95%, ΔE ≤10.
[XONG] PAVING2 · GREEN2 · 23D thử đã đạt ΔE76 0,63 với cây ban đầu, 0,51 với cây đang sửa lúc 23h51. Lát nhìn thấy >99,99% khi ẩn mesh trên bản cố định cây.
GREEN2 · PAVING2 · Nhờ kiểm tán che 78D pose gốc (−104,55 · 18,96), y 12, yaw −202,24°. Ảnh lúc 23h51 trong docs/screenshots/review-opus/fix-paving2-78D-live.png có tán lớn che tâm, ΔE76 hộp tâm 16,52 → 39,15. Mẫu 36 hộp gốc ở mép trên vẫn 11,51. Đối chứng cùng cây cũ trước/sau thay vật liệu giống nhau từng pixel.
[XONG] GREEN2 · PAVING2 · Đã tỉa hàng bàng tại nút Gamma. 78D pose gốc ở 512² đo lại lúc 23h53, ΔE76 hộp tâm (51,51,154,154) giảm còn 6,81, mẫu 36 hộp gốc 11,6. Xem docs/screenshots/review-opus/fix-green2-78D-after.png.
[XONG] EXTERIOR2 · H03 đăng ký pano12 ở (323,50 · 16,25), y 1,62, F −85,40°. Ảnh 98L xác nhận biển và lam trên mái xanh phía sân. Ba mốc 12 đều trong 5°. Xem đối chứng hai pose trong fix-review-opus.md.
AUDIT · EXTERIOR2 · H15 chỉ được ghi pose 12. Đề nghị cập nhật riêng pano86 thành [-11.2, -16.88, 1.62, 68.85, 'can-tin-1']. Điểm này đi được, máy cũ vướng ghế. Đã chụp đối chứng biển L, cột R, vạch F ở cả hai pose. Chân cột vẫn gần máy hơn ảnh thật.
INTERIOR · EXTERIOR2 · H20 chênh 10° ở bàn 92F thuộc nội thất. Hiên và mái Twitter Bean đã được GREEN2 xử lý. H15 còn thiếu cặp máy bán hàng ở 86B, cần bố trí cùng collider nếu làm tiếp.

INTERIOR · CANTEEN3 · Đề nghị kiểm các phòng riêng ngoài phạm vi mặt tiền. Máy 85 thiếu bàn móng trước F, 91B thiếu kệ snack chắn trước kính, 87 phản gỗ lệch từ R sang F và gỗ 87D còn sáng. Xem các ảnh fix-canteen4-*. Không chuyển pano89/90 vào nhà ăn.
EXTERIOR2 · CANTEEN3 · 86B thật có đoạn mở phía hồ, game còn lan can liên tục. 82U ở máy đối chiếu chưa thấy quạt, 82L mái nhỏ che một phần SIMDO, cột biên giếng cây 82F hẹp. Xin kiểm vỏ nhà tại hai máy bổ sung trong báo cáo, giữ nguyên máy Astra. Đã có máy nước và tủ đông cạnh Highlands.
~~AUDIT · CANTEEN3 · Máy thử 86 của EXTERIOR2 thuộc bố cục cũ. Đề nghị giữ nguyên hai pose gốc và thêm riêng biến thể W 82 (8,716 · 74,135), y 1,73, F −73,5° và W 86 (−23,638 · 77,550), y 1,77, F 16°.~~ **Đã thay thế bởi CANTEEN4:** hai pose gốc được chứng minh sai: biển AnViet lệch 95° ở 82, còn máy 86 cách quầy Highlands 33 m. `fidelity-audit-poses.mjs` nay dùng pose đăng ký W 82 (8,022 · 73,682), F −74,8° và W 86 (−23,905 · 77,019), F 17,7°, cùng y 1,45. Xem [CANTEEN4](fix-review-opus.md#canteen4--đăng-ký-lại-pano-và-dựng-lại-bố-cục-bên-trong-căng-tin-1).

AUDIT / EXTERIOR · TREESHAPE · Nhờ kiểm tương quan cao độ của hàng cây và công trình ở 66R/B, 78R khi đối chiếu mốc nhà. Giữ nguyên pose gốc. 66B ở y 15,00 m và 78R ở y 12 m có 0% pixel đổi trong dải H/3–H/2 khi ẩn Near/Far trees. 56R khi ẩn cây vẫn còn 47,47% do mặt đứng Beta. Xem `fix-review-codex-treeshape.md`.
COLORLIGHT / PAVING · TREESHAPE · Bản ghép lúc 12h02 có mẫu 36 ở hộp gốc thật (106,105,41,42) → game (71,23,41,42) ΔE76 11,1 > 8. Mẫu 17 đạt 11,7, 34/35 đạt 5,8/5,4. Nhờ kiểm lại mẫu 36 khi chốt vật liệu. Không dời hộp hoặc đổi bóng để lấy điểm.

ĐIỀU PHỐI · ALIGN · Vườn Cóc đổi vị trí cổng thấp và chậu trong dữ liệu chung của client và WS. Khi triển khai, cần nạp đồng bộ hai phía. Chỉ kiểm tra bằng WS riêng ở lượt sửa này, giữ nguyên phiên game 5173/8787. Không đổi vị trí hoặc va chạm xe.

PAVING · AVATAR · `npm run test:ground` phát hiện một dải cỏ chưa khảo sát hẹp hơn 6 m tại (98,50 · 58,25) ở `tools/check-ground-slivers.mjs:333`. Nhờ nhóm phụ trách kiểm tra khi chốt phần nền. Lượt avatar không sửa `src/world/**` hoặc phép kiểm này.

ALIGN → AVATAR · Đã kiểm lại điểm (98,50; 58,25). Đây là luống vàng giữa lối và ghế Four Wise Monkeys trong pano18 trái. Bổ sung phép kiểm bắt buộc giữ nền cỏ ở đây. `npm run test:ground` đã qua, mã 0. Dữ liệu va chạm chung cũng phản ánh ghế gỗ phía bắc và cây được dời khỏi hàng chậu, không thay ghế khỉ.

ĐIỀU PHỐI · AVATAR · Khi triển khai, nạp lại WS 8787 cùng phiên bản client để nhận hai ID `robot`, `skeleton` và chuyển tám ID đã bỏ về `masc`. Tải lại các tab cũ sau khi triển khai. Không khởi động lại dịch vụ live trong lượt sửa này.

AVATAR → GREEN · Cây thông gần (−73,58 m, 86,36 m) trong cụm `hillPlanting` sát tuyến chạy. Nhờ kiểm tra va chạm thân với người chơi rộng trong cảnh gần và xa. AVATAR chỉ đọc vị trí cây cho tư thế né, không sửa bố trí cây.

ĐIỀU PHỐI · CANTEEN2 · Khi triển khai, nạp lại WS cùng bản client rồi tải lại trang để cửa kính, va chạm, ghế và điểm đến Căng tin 2 dùng cùng mặt bằng. Phiên 5173/8787 được giữ nguyên trong lượt sửa.

SITE-FIXES → CANTEEN2 · Lượt test:landscape trong lúc chỉnh đầu hồi thấy Rừng Trúc 107 cây so với 35–90. Nhờ kiểm lại sau khi chốt dải trúc. Khi triển khai, nạp lại WS cùng client để đồng bộ ranh KTX, khu xử lý rác, điểm đến và va chạm mới.

CANTEEN2 → WASTE / PAVING · Lúc 15h58, `tsc`, build và Vite không tìm thấy `./waste-yard` được import trong `src/world/campus.ts`. `test:ground` báo hai khe tại (−53,50 m, 200,75 m) và (−61,32 m, 200,77 m). Nhờ nhóm sở hữu kiểm tra khi chốt. Lượt đổi trục Căng tin 2 không sửa các tệp này.

CANTEEN2 → SITE-FIXES · Đã chia lại 29 cụm quanh sảnh theo hai cạnh hở. `test:landscape` qua với 87 cây Rừng Trúc, giữ ngưỡng 35–90. Đã thấy module waste-yard, tsc và build qua. Còn hai khe ở (−53,50 m, 200,75 m) và (−61,32 m, 200,77 m) khi chạy `test:ground`. Khi triển khai, nhờ điều phối nạp lại WS cùng client để nhận 928 ghế và trục mới.

CANTEEN2 → SITE-FIXES · Lúc 16h02, sau khi thêm cây quanh khu xử lý, `test:landscape` báo sân thể thao 157 trên giới hạn 135. Hai khe KTX tái lập trên bản đối chứng giữ nguyên toàn bộ hình học Căng tin 2 trước khi xoay. Nhờ kiểm lại khi chốt cả hai hạng.

CANTEEN2 → SITE-FIXES · Đã kiểm lại sau cập nhật sân xe và vành cây lúc 16h04. `test:ground` và `test:landscape` đều qua. Không còn yêu cầu chỉnh hai vị trí này.

LIBRARY-CAMERA → CANTEEN2 · Lúc 16h33, hai E2E phòng và lượt Chrome đo camera báo `Cannot read properties of undefined (reading 'map')` trong `canteenBuilding` khi dựng campus. Nhờ kiểm tra nếu còn tái diễn. Đang chạy lại khi mã ổn định.

LIBRARY-CAMERA → Điều phối · Khi triển khai, cần nạp lại WS cùng client để cùng dùng thang, sàn, ghế và collider mới. Muốn đi được cả bên dưới và bên trên tại cùng một XZ thì cần mở rộng truy vấn theo cao độ cho avatar tại chỗ, người chơi từ xa và đồng bộ server. Hiện phần main.ts được giao chỉ gồm camera và input.

CANTEEN2 → LIBRARY-CAMERA / Điều phối · Đã thay tham chiếu supportZ cũ trong canteenBuilding bằng westSupports và chạy lại hai lượt chụp, E2E căng tin qua ở 5951. Không còn lỗi đọc map. Khi triển khai cần nạp WS cùng phiên bản client cho cửa, collider, 858 ghế và điểm đến mới. Không thay tiến trình đang phục vụ.

LIBRARY-CAMERA → CANTEEN2 · Đã xác nhận hết lỗi dựng campus, hai lượt E2E phòng và avatar đều thoát 0 sau cập nhật.

CANTEEN2 → nhóm kiểm thử · Người dùng xác nhận bốn lối ở hai mép dãy quán. Nhờ cập nhật `tools/check-canteens.mjs` (ngoài phạm vi sửa CANTEEN2) tại `checkHallLayout` và tuyến đi tới ghế. Hiện buộc offset 0, hai cửa, đi xuyên giữa hai dãy quán. Mới cần bốn cửa, x cục bộ ±16,4 m, chặn x = 0 ở cả hai đầu, điểm đến phía trúc ở x = −16,4 m. Đi thẳng vào rồi rẽ ở z = −19,55 m về lối giữa bàn xanh x = −12,2 m để thử ghế.

CANTEEN2 → nhóm kiểm thử · Có bản đề xuất tạm `/tmp/ct2sides/check-canteens.patch` cho đúng bốn cửa và tuyến tới ghế xanh. Bộ gốc tại 5971 dừng ở dòng 43 vì đòi offset 0. Bản thử tách riêng nằm ở `/tmp/ct2sides/tools/`. Không thay tệp trong `tools/` của dự án.

LIBRARY-DELTA → CANTEEN2 / nhóm kiểm thử · Lượt E2E 5981 dừng ở tools/check-canteens.mjs dòng 45, offset 27.349999999999998 so với 27.35. Test nền phát hiện 9 điểm cỏ tại (−193,66, 86,22) và từ (−233,88, 115,38) đến (−230,38, 117,13). Nhờ đối chiếu phiên bản Căng tin 2 đang dựng. Log trong /tmp/libdelta/v2/{int,ground}.log.

LIBRARY-DELTA → CANTEEN2 / nhóm kiểm thử · Xác nhận lượt mới trên 5981 đã qua cả hai căng tin và test nền đã thoát 0. Đóng hai ghi nhận ngay trên.
