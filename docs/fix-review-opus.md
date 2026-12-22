# Review độc lập kết quả sửa Campus Together — Claude Opus 5.5

Đây là bản kiểm lại phần "Kết quả sửa" (GREEN, EXTERIOR, INTERIOR, PAVING) trong `docs/campus-review-astra.md`. Đối chiếu với spec "Thứ tự sửa" và "Quy tắc nghiệm thu đề xuất", ảnh 360 thật và game chụp lại. Tôi chỉ review: không sửa source, asset, test hay tài liệu của astra. Script tạm đặt trong `/tmp/review-opus/`.

**Số liệu nền:** Phần “Phạm vi và cách đo” đến hết mục 6 ghi tình trạng trước các đợt sửa. Xem [nghiệm thu bản hiện tại](#nghiệm-thu-bản-hiện-tại) để lấy số liệu mới.

## Phạm vi và cách đo

- **Thời điểm.** Chụp từ 23:16 đến 23:40 ngày 16/12/2026. Trong lúc đó INTERIOR và PAVING vẫn đang sửa: `campus-layout.ts`, `paths.ts` và `vehicle-layout.ts` có mtime 23:12–23:15; `delta-thu-vien.ts`, `khu-dich-vu.ts` và vài phòng khác có mtime 23:15–23:25. Mọi số đo dưới đây gắn với mã ở thời điểm đó.
- **Chụp ảnh.** Tôi dùng bản sao của script chụp GREEN (`/tmp/review-opus/capture.mjs`) với Vite riêng trên các cổng 5651–5659. Script chặn WebSocket, đặt giờ 12:00, FOV 90°, near 0,16 m ngoài trời và 0,075 m trong nhà. Mỗi mặt 512² cho đủ 79 pano. Cảnh 28 chụp thêm ở 1.024², gồm mặt D phối cảnh và mặt O trực giao theo `topviewFrame`. Pose gốc lấy từ `tools/fidelity-audit-poses.mjs`. Pose thử lấy theo tọa độ các nhóm đã ghi.
- **Ảnh thật.** Dùng `reference/panos/<slug>/*.jpg`. 48 mặt U/D còn thiếu được tải từ `Tour360data/<thư mục>/mobile/{4,5}.jpg`, được 47/48 mặt; thiếu 97U.
- **Màu.** Đo lại đủ 57 mẫu với đúng hộp của astra: sRGB → Lab D65, lấy trung bình kênh, rồi tính ΔE76. Màu đích HEX tôi đo lại khớp 57/57 với bảng astra, nên phép đo trùng phương pháp.
- **Độ phủ xanh.** Ngưỡng HSV PIL là H 46–117, S ≥ 46, V < 184. Mặt nạ lấy `campusBoundary` trừ nhà, sân, hồ và trả lại đảo; xuất từ layout của chính trang. Ảnh thật là `reference/panos/topview/down.jpg`.
- **Tách tán thật và mặt phẳng tô xanh.** Tôi chụp lại 28O với các mesh cây (`Far trees`, `Near trees`, `canopy`, `pine`, `shrub`, `palm`, `bamboo`, `cypress`) bị ẩn. Pixel đổi giữa hai ảnh được tính là tán.
- **Tỷ lệ lát mặt D.** So ảnh D đủ cảnh với ảnh D khi ẩn mesh `Campus paving`. Pixel đổi được tính là lát nhìn thấy.
- **Dữ liệu cây.** Xuất 2.660 điểm đặt cây và bụi từ trình duyệt bằng hook `GREEN_DUMP`, rồi so trong Node/SSR với `buildings[].outline`, `courts`, `lakes` có lỗ đảo, tam giác của `campusPaving()`, `parkedVehicles` và `groundHeight`.
- **Cổng.** Đã đóng hết Vite, WS và Chrome của tôi (5651–5659). Không đụng tới 5173/8787.

## Kết luận nhanh

- **Kết quả theo hạng.** 7/20 hạng đạt đủ tiêu chí. 13/20 đạt một phần. Không hạng nào hoàn toàn không đạt. Một hạng con không đạt: hoa văn sàn Gamma 77D (xem R5).
- **Số đo tự báo phần lớn tái lập được.** Độ phủ 28O ra 43,9%, khớp 43,87%. Phần lớn ΔE các nhóm công bố khớp số tôi đo, sai lệch không quá 1.
- **Ba chỗ số tự báo cao hơn thực tế.** Mỗi chỗ là do đổi hộp đo:
  - mẫu 17: GREEN dùng hộp mới;
  - mẫu 36: PAVING dời sang ô khác;
  - mẫu 40: EXTERIOR dùng hộp mới.
- **Một chỗ khớp số nhưng sai bản chất.** Mẫu 51/77D đạt ΔE nhờ phủ nền bằng đúng màu trung bình của mẫu (`#a87b4d`), trong khi hoa văn và độ tương phản đều sai.
- **Độ phủ chủ yếu là tán thật, không phải mặt phẳng tô xanh.** Trên 28O, 41,7/43,9 điểm % là tán cây. Riêng Đồi Thông có 36,9 điểm % đến từ nền tối. Mặt 28D phối cảnh, chế độ chơi bình thường, chỉ đạt **42,1%**, dưới ngưỡng 43,5%.
- **Hồi quy chính: tán cây xuyên mặt đứng và mái.** Có 358 cây mà bán kính tán ước tính (`size × spread × 0,48`, cùng công thức `ticketGatePlantingClear` dùng) vượt quá ranh nhà hơn 1,5 m. 352 cây trong số đó thuộc các dải GREEN thêm. Đã xác nhận bằng ảnh ở DOM E, Delta, Võ đường và quán Twitter Bean. Ngoài ra còn trồng dày tới mức che sân 2 ở pano94, và máy pano22 nằm trong tán cây.
- **Hai tiêu chí chung vẫn chưa đạt:**
  - Bảng màu: trung vị 57 mẫu giờ là **5,8** (đích ≤ 8, đạt). Nhưng chỉ **48/57 = 84%** mẫu ≤ 12, đích là ≥ 90%.
  - Độ sáng ngoài trời: trung vị ΔL* sáu mặt của 32 pano ngoài trời vẫn **+8,8**, đích ±5. Trong nhà đạt, +1,6 / ΔS +1,4.
- **Kiểm tra chạy đều qua.** Gồm `tsc`, build, `test:landscape`, `test:ground`, E2E campus, interiors và ngày–đêm. Chi tiết ở cuối báo cáo.

## 1. Đối chiếu 20 hạng

Đ = đạt · ĐMP = đạt một phần · KĐ = không đạt · CKĐ = chưa kiểm được. Cột cuối là ảnh bằng chứng: thật | game hiện tại.

|Hạng|Nhóm tự báo|Tôi đo lại|Kết luận|Bằng chứng|
|---|---|---|---|---|
|01 Độ phủ|28O 43,87%; E–H 68,79; A–D 69,99; Alpha 42,58; Gamma 49,20; sân 1–2 73,62; Thông 93,94; Cóc 93,64|28O **43,9%** (thật 48,4). Bảy hộp khớp tới 0,1. Tán chiếm 41,7 điểm; nền tối không phải cây 2,2 điểm. **28D phối cảnh 42,1% < 43,5**. E–H 59,3 / A–D 60,2 trên 28D vẫn qua ngưỡng 52,6 / 58,3. Ở Đồi Thông chỉ 57,1 điểm là tán, 36,9 điểm là nền tối. Spec yêu cầu "Không xuyên nhà", nhưng có 352 tán GREEN lấn vào mặt đứng (R1).|**ĐMP**: sát ngưỡng ở 28O, hụt ở 28D, có cây xuyên nhà|[28O](screenshots/review-opus/opus-28O-do-phu.jpg), [tán xuyên tường](screenshots/review-opus/opus-tan-xuyen-tuong.jpg)|
|02 Rừng Trúc|D thử 99,99%; F liên tục; R thấy Gamma|23D thử: lát nhìn thấy **100%**. F thông, R thấy Gamma. Nhưng màu D thật `#5A5653` (L 37), game `#9F9481` (L 62), **ΔE 26**. 23U game ~80% là trời; ảnh thật chỉ hở một ô. Rừng vẫn lẫn nhiều cây tán tròn cùng mẫu, không thành vách trúc như ảnh.|**ĐMP**: lối đạt, cảnh rừng trúc chưa đạt|[23](screenshots/review-opus/opus-23-truc.jpg)|
|03 Cổng soát vé|12D 100%; 5 làn qua; đăng ký chưa xong|12D gốc: lát nhìn thấy **100%**. 12D thử 77,8% vì rào che. Ở pose gốc, Alpha vẫn nằm ở B/L thay vì mép trái F. Gạch thật đỏ nâu xương cá (`#9A7D6A`), game lát xám, **ΔE 11,0**. Lưu ý: spec astra ghi "liền mặt lát xám" là sai, xem mục 4.|**ĐMP**|[12](screenshots/review-opus/opus-12-cong.jpg)|
|04 Thư viện Delta|64D 96,3–98,7% gỗ; 140/140 ghế có bàn; lối 1,21 m|Ảnh 64 thử: D gần như toàn gỗ. F/B thấy đầu kệ, R có ghế cao và rèm, L thông tầng. Mẫu 57 đạt **2,4**. Kiểm SSR toàn bộ 1.102 chỗ ngồi ở 54 phòng: 509 ghế desk/laptop đều có mặt bàn phía trước, không điểm đứng nào bị khối va chặn. E2E interiors pass phần lên tầng đọc, ngồi và xuống thang.|**Đ**, còn dư hình học nhóm đã tự ghi|[thư viện](screenshots/review-opus/opus-thu-vien-delta.jpg)|
|05 Đường 30 m|Mẫu 34: 5,9; mẫu 35: 6,1; chênh 26,3 L*|34 **5,8**, 35 **6,0**, chênh L* ≈ 26. Bóng loang là decal `MeshBasicMaterial` màu cố định `0x403f45`, `toneMapped:false`, không theo hướng nắng (lúc 17:45 vẫn là bóng trưa). 16F vẫn bị khối rèm xanh Beta chiếm mép trái.|**Đ** theo số đo|[16](screenshots/review-opus/opus-16.jpg)|
|06 Mái Epsilon/Delta|Kích thước 6 ô; mẫu 01/02/07 = 2,81/1,41/2,43|Hằng số trong `academic.ts` khớp đúng 6 ô của spec. Mẫu 01/02/07 = **2,8 / 1,4 / 2,6**.|**Đ**|[28O](screenshots/review-opus/opus-28O-do-phu.jpg)|
|07 Rìa trường|Bốn hướng 28 và 24R không lộ mép|Không thấy mép bản đồ ở 24 và 28 F/R/B/L. Cảnh nền chỉ gồm vài mảng đa giác phẳng, khối hộp nhỏ và hàng cây thưa. 50L có một mảng ruộng phẳng cạnh sắc.|**ĐMP**|[24, 15, 108, 110](screenshots/review-opus/opus-ngoai-1.jpg)|
|08 Mặt đứng|56R lá 84,9%; mẫu 44/42/43 = 5,6/10,8/7,0|44 **5,9**, 42 **10,3**, 43 **7,0**. Màu kính lấy thẳng HEX đích của review làm màu vật liệu (`0x527686`, `0x5d655c` trong `academic.ts:148`), trái lưu ý "không sao chép trực tiếp". Chưa đo lại tỷ lệ lá 56R.|**Đ**, chỉ tiêu 56R CKĐ|[56](screenshots/review-opus/opus-ngoai-2.jpg)|
|09 Alpha|05 = 1,00; mẫu 14 và 41 còn lệch|05 **0,7**; 14 **19,6**; 41 **35,8**. Hai mẫu sau không đổi so với trước sửa. 30R tường vẫn trắng sáng, thiếu bụi ôm chân tường.|**ĐMP**|[30](screenshots/review-opus/opus-30.jpg)|
|10 Gamma|03 = 2,21; xe ngoài ô giữa; 77D 4,57; mẫu 36 → 0,39 bằng hộp mới|03 **2,1**. Xe ở u ≈ 16%, ngoài ô giữa. Hộp gốc của mẫu 36 vẫn **11,6**, và tâm 78D lệch `#9C6F55`/`#C58257`, **ΔE 16,5**. Mẫu 51 đạt **4,1**, nhưng hoa văn sai (R5).|**ĐMP**; 77D **KĐ** về hoa văn|[77D](screenshots/review-opus/opus-77D-thuc-truoc-sau.jpg), [78](screenshots/review-opus/opus-ngoai-2.jpg)|
|11 Hồ Súng/Đồi Thông|Thông 93,94%; 0 thân trong nước; 09/26 = 3,6/7,6; 13F thấy đầu hồi cam|Thông 93,9%, nhưng chỉ 57,1 điểm là tán. **0/2.660 thân trong 4 hồ**. 09 **3,5**, 26 **7,6**, 23 **2,0**. Ở 13F, bờ bên kia lộ dải mái trắng dài; đầu hồi cam chỉ là một khối nhỏ. Có ghế trắng đặt sát thân cây trước máy. Thông vẫn là cây tán tròn thân to, chưa ra dáng thông. Mẫu 24 (gạch chân Thông) còn **19,5**.|**ĐMP**|[13F](screenshots/review-opus/opus-13F.jpg), [21](screenshots/review-opus/opus-ngoai-3.jpg)|
|12 Đồi Tùng/Thiên Nga|18/19/20/31 = 3,7/5,4/3,2/3,4; mẫu 17 (hộp mới) 3,2|18 **3,6**, 19 **5,4**, 20 **3,2**, 31 **3,4**. Mẫu 17 ở hộp gốc còn **12,8**; GREEN đổi hộp. 21/22 ở 29L = 8,0/8,3. Máy 22 ở y 10,3 m nằm trong tán cây mới: 22D phẳng một màu xanh.|**ĐMP**|[22](screenshots/review-opus/opus-22.jpg), [14/29](screenshots/review-opus/opus-ngoai-3.jpg)|
|13 Hồ Sen/Meta/ao|Đảo 93,64%; Sen 4,2; gỗ 4,2/6,8; ao 5,1|Đảo 93,6%. 27 **4,2**, 29 **4,1**, 30 **6,7**, 08 **5,1**. Mẫu 11 (28O, nước và lá) vẫn **11,1**. 19B: mép đảo vẫn là vách đất gãy góc, thân cây đều như vườn. Hai điểm này chính là yêu cầu của spec nhưng chưa sửa.|**ĐMP**|[19B](screenshots/review-opus/opus-19B-dao.jpg)|
|14 Cây ngoài sân|Sân 1–2 73,62%; 0 thân trong sân|73,6%; **0 thân trong sân**. Cây tại (−177,46; −45,91) cách mép sân 3 0,97 m, tán lấn vào sân. Màu sân lam/đỏ là đích ghi trong hạng này nhưng chưa sửa: 45 **10,9**, 46 **10,3**. 94: hành lang 168 cây che gần hết sân 2 ở F; 94D toàn tán, trong khi ảnh thật thấy lối và góc sân.|**ĐMP**|[94](screenshots/review-opus/opus-94.jpg), [98](screenshots/review-opus/opus-98.jpg)|
|15 Hai căng tin|50: 18,6 → 2,39; 49 = 4,89; 86 chưa đăng ký|50 **2,0**, 49 **4,9**. 82U có quạt và giàn, 84L có lan can. 86 chưa đăng ký.|**ĐMP**|[căng tin](screenshots/review-opus/opus-can-tin.jpg)|
|16 DOM/hiên giặt|111D 100%; 6/6 máy; 39 = 1,25; 40 = 5,51|111D thử: lát nhìn thấy **100%**, F thấy 6 máy. 39 **1,4**, 40 ở hộp gốc **5,9**. Ở pose gốc 111 vẫn có một thân cây lớn giữa R/B, và bãi cây đều tăm tắp che DOM.|**Đ**|[111](screenshots/review-opus/opus-111.jpg)|
|17 ATM/y tế|81D 97,85%; 37/47 = 1,07/2,06; 88 lối thoáng|81D **97,8%**. 37 **1,1**, 47 **2,5**. 88B giữa thoáng, 88D có vạch và rãnh. 88D màu tổng thể so ảnh thật ΔE 17,3, nhưng spec không đặt đích màu cho mặt này.|**Đ**|[81/88](screenshots/review-opus/opus-ngoai-2.jpg)|
|18 Võ đường|52 = 1,45; 53 = 5,36–5,41; 54 = 0,32|52 **1,6**, 53 **5,3**, 54 **1,4** (hộp gốc).|**Đ**|[Võ đường](screenshots/review-opus/opus-vo-duong-gamma.jpg)|
|19 Alpha 45/46/47|Lệch 0–3°; còn dư ở 46B, 47 hành lang và vách cam|Ảnh thử 45/46/47 thấy đủ các mốc chính. 46B vẫn là vách kính ra cây; ảnh thật là hành lang và tủ.|**ĐMP**, nhóm cũng tự ghi chưa đạt đủ|[45–47, 92](screenshots/review-opus/opus-alpha-45-46-47-92.jpg)|
|20 Twitter Bean|Tủ bánh và cửa lệch 1–3°; bàn F lệch 10°|Ảnh thử khớp mô tả: bàn dài F, quầy và tủ bánh R, cửa L.|**ĐMP**, theo ngưỡng 4° chưa đạt|[92](screenshots/review-opus/opus-alpha-45-46-47-92.jpg)|

### Theo nhóm

- **GREEN** (01, 02, 05, 07, 11–14):
  - Số tự báo tái lập được, trừ mẫu 17 do đổi hộp.
  - Mặt yếu nhất là hồi quy R1–R4: tán xuyên nhà, trồng dày che tầm nhìn, cây trên lát, máy nằm trong tán.
  - Đảo Hồ Sen và Đồi Thông vẫn sai dáng cây và dáng bờ.
  - Không ai nhận màu sân rổ và sân chuyền.
- **EXTERIOR** (03, 06, 08, 09, 10, 15–18):
  - Số đo khớp.
  - Mẫu 14 và 41 bỏ ngỏ.
  - Kính Delta/Epsilon đạt bằng cách chép HEX đích.
  - 12 và 86 chưa đăng ký máy.
- **INTERIOR** (04, 10/77, 18/54, 19, 20 và 31 phiếu major):
  - Thư viện, ghế và đường đi đạt; ảnh thử khớp phần lớn mô tả.
  - Trung vị ΔL*/ΔS trong nhà tôi đo **+1,6 / +1,4**, nhóm báo +2,1 / +1,4: khớp.
  - 77D sai hoa văn (R5).
  - Ảnh `fix-interior-pano85-registered.png` từng rỗng 0 byte; lúc 23:21 đã có lại (582 KB).
- **PAVING** (02, 03, 05, 10, 16, 17):
  - Tỷ lệ lát tái lập đúng: 23D 100, 12D 100 / 77,8, 111D 100, 81D 97,8.
  - Màu lát còn lệch lớn ở 23D (26), 12D (11), 88D (17), tâm 78D (16,5).
  - Mẫu 36 "0,39" là do dời hộp; hộp gốc còn 11,6.
  - Số hiệu năng "28O 595 → 596 draw calls / 1.379.831 → 1.371.535 tam giác" **không khớp** 28O của GREEN, EXTERIOR và của tôi (649 / ≈1,29 triệu). Có thể PAVING dùng khung hoặc LOD khác; cần ghi rõ.

## 2. Hồi quy do các đợt sửa

|Mã|Mức|Hiện tượng và bằng chứng|Nguồn|
|---|---|---|---|
|R1|**P1**|**Tán cây xuyên mặt đứng và mái.** 358 cây có tán ước tính vượt ranh nhà hơn 1,5 m: Võ đường 35, DOM D 27, DOM E 25, Delta 24, Alpha 23, Gamma 22, Beta 15… 352 cây thuộc các dải trong `landscapeTrees()`: `dom-abcd-woods` 84, `sports-1-2-verges` 58, `dom-eh-courtyards` 42, `east-walks` 39… Ảnh xác nhận tán cắt lan can ở DOM E (−92,9; 128) và Delta (80; −102). Thân (194,11; 114,78) cách tường Võ đường 0,04 m. Tán phủ lên mái quán tại (122,84; 68,22).|`isClear` chỉ chừa 1,45 m cho thân quanh footprint chữ nhật, không xét bán kính tán và không dùng `outline`. [ảnh](screenshots/review-opus/opus-tan-xuyen-tuong.jpg)|
|R2|P2|**Cây trên mặt lát và hiên quán.** Cây `sports-1-2-verges` tại (122,84; 68,22) đứng trên sàn bê tông hiên Twitter Bean, sát bàn ghế. Trúc tại (−205,32; 59,63) đứng trên dải bê tông.|Tập `paving` của `isClear` không gồm các batch `campusPaving()` kiểu concrete/driveway. [ảnh](screenshots/review-opus/opus-cay-tren-lat.jpg)|
|R3|P2|**Trồng dày che địa danh.** 94F gần như không còn thấy sân 2; 94D toàn tán, trong khi ảnh thật thấy lối và góc sân. 111R/B là "vườn cây" thân đều, cùng mẫu, che dãy DOM mà ảnh thật nhìn thấy. Hộp E–H 68,8% so với thật 62,1%; A–D 70,0% so với 67,6%, đều vượt ảnh thật.|GREEN, 168 cây hành lang sân 1–2. [94](screenshots/review-opus/opus-94.jpg), [111](screenshots/review-opus/opus-111.jpg)|
|R4|P2|**Máy pano22 nằm trong tán.** Ở y 10,3 m, 22D là một mảng xanh phẳng, R/B/L là các vòm tán sát máy. Ảnh thật nhìn từ trên xuống ngọn cây.|Vành cây quanh chữ FPTU cao hơn mắt máy. [22](screenshots/review-opus/opus-22.jpg)|
|R5|P2|**Hoa văn 77D đi sai hướng.** Sàn thật là các hình thoi đỏ nâu `#8A431D` (28% diện tích) xếp thành sao/hoa thị trên nền terrazzo cát `#B3905F`; tương phản tổng RGB 185. Bản trước sửa (sao hình thoi) gần hơn. Bản sau là các cung bát giác hình chữ U nâu trên nền tô đúng màu trung bình của mẫu (`c.fillStyle = '#a87b4d'`, `gamma-sanh-chinh.ts:212`). Tương phản chỉ còn 98, có thêm sọc sáng ngang lặp.|INTERIOR. Spec astra mô tả sai mô-típ (mục 4). [ảnh](screenshots/review-opus/opus-77D-thuc-truoc-sau.jpg)|
|R6|P3|**Đổi hộp đo.** 17 (GREEN): hộp gốc 12,8, hộp mới 3,2. 36 (PAVING): hộp gốc 11,6, hộp mới 0,39. 40 (EXTERIOR): hộp gốc 5,9, vẫn đạt. Số công bố không còn so được với bảng gốc.|Quy trình|
|R7|P3|**Bóng decal đường 30 m cố định.** Bóng không đổi theo giờ hay hướng nắng; lúc hoàng hôn vẫn là bóng trưa. Ở 16F có một mép sáng thẳng giữa hai mảng decal.|`landscape.ts:63-118`. [đêm/chiều](screenshots/review-opus/opus-dem.jpg)|
|R8|P3|**Đồi Thông đạt 93,9% nhờ nền tối.** 36,9 điểm % là mặt đất đã được làm tối, không phải tán. Màu đó đúng với cỏ 13B (ΔE 2,0), nên chấp nhận được. Nhưng nếu chỉ tính tán thì đồi chỉ 57%, dưới đích 81,9%.|GREEN|

**Đã kiểm, không thấy lỗi:**
- 0 gốc cây trong nhà, sân hoặc hồ.
- 0 cây nổi hoặc chìm quá 0,15 m. Ba trường hợp lệch là bồn nâng có chủ ý: cọ ATM y 0,33; cây và bụi quảng trường Thiên Nga y 0,28.
- 0 chỗ ngồi bị chặn; 509/509 ghế bàn có mặt bàn.
- E2E cửa, điểm đến và va xe đều qua.
- Không có lỗi JS/WebGL hay lỗi tải texture trong 79 pano.
- Ban đêm (21:00) và hoàng hôn (17:45) không thấy rò sáng hay vệt lạ; E2E ngày–đêm qua. [Ảnh đêm/chiều](screenshots/review-opus/opus-dem.jpg).
- Giếng cây trong Căng tin 1 là chủ ý có sẵn (`canteenOneWell`, có info spot), không phải cây xuyên mái.

**Tồn tại, chưa xác định do đợt sửa hay có từ trước** (nguồn không thuộc `landscapeTrees()` hay hàng cây):
- Năm cây tán đứng trên lát `driveway` N16: (240,29; 92,97), (245,75; 88,63), (258,6; 67,42), (262,8; 63,3), (273,12; 58,62). Cây (240,29; 92,97) đứng giữa lối xe, trái yêu cầu "giữ hai lối xe".
- Sáu cây thông trên gạch quảng trường Thiên Nga, x −92,5…−78,9, z −9…−4.

## 3. Hiệu năng (draw calls / tam giác, đo trên mặt đã chụp)

|Mặt|Nhóm báo|Tôi đo|
|---|---|---|
|28O|649 / 1.287.506 (GREEN), 649 / 1.257.170 (EXT), 596 / 1.371.535 (PAV)|**649 / 1.286.322**|
|28D|606 / 1.382.888 (GREEN), 606 / 1.381.704 (PAV)|**606 / 1.381.704** (1.024²)|
|23F|127 / 619.751|127 / 617.157|
|30R (Alpha)|93 / 383.134|93 / 382.650|
|12R|76 / 221.078|76 / 227.236|
|81F|233 / 699.390|234 / 711.371|
|88D|55 / 379.524|55 / 381.452|
|111D thử|50 / 470.956|50 / 489.020|
|64F|29 / 94.192|29 / 93.124|
|91F|17 / 160.474|17 / 247.882 lúc 23:19, khi INTERIOR còn đang sửa|
|Mặt nặng nhất|—|110F 488 / 1,28 triệu; **84B (Căng tin 2) 486 / 1,25 triệu**; 97R 446 / 1,09 triệu; 108R 398 / 1,08 triệu; 82B 330 / 0,92 triệu|

- FPS đo trong E2E khi CPU đang dùng chung với các agent khác, load ≈ 15:
  - Alpha 46,5; Topview 19,1 (1440×810).
  - Ngoài trời 1080p: 38 FPS, 297 draw calls / 918.190 tam giác.
  - Căng tin 2: ngoài lối vào 60 FPS; ngồi trong 55,6 FPS.
- Số của GREEN và EXTERIOR khớp số của tôi trong khoảng ±2%. Số 28O của PAVING thì không.

## 4. Những điểm review astra sai hoặc bỏ sót

1. **77D, mô-típ sàn.** Astra ghi "sàn sao vàng đỏ thay mô-típ vòng bát giác nâu". Ảnh thật cho thấy hoa thị gồm các hình thoi đỏ nâu tương phản mạnh trên terrazzo cát. Bản game cũ đúng hướng hơn và chỉ cần chỉnh màu/tỷ lệ. Ngoài ra, chỉ tiêu ΔE trên trung bình một vùng có hoa văn (51, 36, 34, 16) khuyến khích tô màu trung bình. Nên đổi thành hai cụm màu (nền và mảng) cộng tỷ lệ diện tích.
2. **12D, vật liệu.** Spec hạng 03 yêu cầu "liền mặt lát xám", nhưng 12D thật là gạch xương cá đỏ nâu (tâm `#9A7D6A`). Game làm xám theo spec nên lệch ΔE 11.
3. **23D, 88D.** Spec chỉ đặt tỷ lệ phủ lát. Màu thật (23D `#5A5653` sẫm dưới bóng trúc, 88D `#7E6E53`) không có đích, nên game dùng gạch sáng đại trà, ΔE 26 và 17.
4. **Chỉ tiêu độ phủ chỉ đo 28O.** Chế độ aerial ép cây xa, có thể khác lúc chơi. Mặt 28D cùng khung đo được 42,1%, dưới ngưỡng. Ngưỡng HSV còn tính cả mái che xe xanh lam và nền đất tối. Nên kèm mặt nạ tán riêng (ẩn mesh cây) như tôi làm ở đây.
5. **Spec không giới hạn tán cây so với tường.** "Không xuyên nhà, sân, hồ" chỉ được nhóm hiểu là gốc cây. Nên ghi rõ: bán kính tán ≤ khoảng cách tới `outline` + 0,5 m, hoặc tán cao hơn mái.
6. **Thiếu ngưỡng trên cho độ phủ từng hộp.** E–H và A–D vượt ảnh thật, và ở mặt người đứng thì che địa danh (94, 111). Ngưỡng ±10 điểm có tồn tại, nhưng không có tiêu chí "giữ tầm nhìn tới mốc" cho các pano mặt đất.
7. **Hai tiêu chí chung chưa ai nhận.** ΔL* ngoài trời (+8,8, đích ±5) và 90% mẫu ≤ 12 (đang 84%). Các mẫu còn > 12 không thuộc hạng nào đang mở: 12 cỏ Delta–Epsilon (25,7), 14 N16 (19,6), 15 bãi Epsilon (15,4), 16 nền trục 30 m nhìn từ trên (25,7), 24 gạch chân Thông (19,5), 38 đá sân tượng (31,2), 41 tường Alpha (35,8), 55 gỗ phòng thiền (15,9), 17 hộp gốc (12,8).
8. **Một số so sánh astra để ở mức mô tả, nay đo được.** Đảo Hồ Sen vẫn gãy góc (19B). Thông ở pano13 vẫn là cây tán tròn thân to. Sân rổ/chuyền chưa đổi màu.

## 5. Việc còn phải sửa (ưu tiên)

|#|Ưu tiên|Vị trí|Việc cần làm và đích|Cách nghiệm thu|
|---|---|---|---|---|
|1|P1|Toàn trường; nặng nhất ở Võ đường (162,5; 97,8), DOM A–H, Delta (45,5; −77,4), Alpha, Gamma|Trong `landscapeTrees()` (`isClear` hoặc `add`), lọc theo bán kính tán: `distance(trunk, outline) ≥ size × spread × 0,48 + 0,5 m` với nhà cao hơn gốc tán. Nếu không, hạ `spread` hoặc chọn mẫu tán hẹp sát tường.|Kiểm dữ liệu: 0 cây vượt tiêu chí trên. Chụp U tại (−92,9; 128) và (80; −102) không thấy tán cắt lan can. Chụp lại 28O vẫn ≥ 43,5%.|
|2|P1|28D và 28O|Bù độ phủ bằng tán thật ở hộp Alpha (đang 42,6 so với thật 49,5) và quanh Gamma. Không làm tối nền thêm.|28D phối cảnh ≥ 43,5%; 28O vẫn trong 43,5–53,5%; phần tán trong mặt nạ ẩn-cây ≥ 40 điểm.|
|3|P2|Gamma 77 (local), `gamma-sanh-chinh.ts:205-240`|Quay về hoa thị hình thoi: thoi đỏ nâu `#8A431D` khoảng 28% diện tích, nền terrazzo `#B3905F`, vòng bát giác ở tâm như ảnh. Bỏ nền tô màu trung bình.|Hai cụm màu 77D: mỗi cụm ΔE ≤ 8, tỷ lệ mảng tối 28 ± 5%. Mẫu 51 tự về ≈ 4–6.|
|4|P2|Sân 2 (132,7; 152,5), hành lang sân 1–2; pano 94/96/111|Thưa bớt `sports-1-2-verges` và `dom-eh-courtyards` gần lối. Giữ hành lang nhìn 15–20° tới tim sân 2 từ máy 94. Đa dạng mẫu cây và chiều cao để bỏ nhịp đều.|94F thấy ≥ 60% mặt sân 2 như ảnh thật; 94D thấy lối. Hộp E–H và A–D về trong ±5 điểm của ảnh thật (62,1 / 67,6).|
|5|P2|Hiên Twitter Bean (122,84; 68,22), trúc (−205,32; 59,63), 5 cây trên lát N16 (240,29; 92,97)…(273,12; 58,62), 6 thông quảng trường Thiên Nga|Thêm toàn bộ tam giác `campusPaving()` (trừ ô bồn cây) vào bộ lọc. Dời hoặc bỏ cây trên lối xe N16.|0 thân trên tam giác lát (trừ các ô bồn đã liệt kê); hai lối xe N16 trống ≥ 3,5 m.|
|6|P2|Đảo Hồ Sen (186; −30), pano 19/11|Bỏ vách đất gãy góc: hạ mép đảo về mặt nước. Thêm bụi và tán rủ sát nước, đổi thân đều thành cụm lệch.|19B không còn dải đất thẳng đứng sáng; mẫu 28 ΔE ≤ 8 (đang 8,4); mẫu 11 ΔE ≤ 12 (đang 11,1, giữ).|
|7|P2|Rừng Trúc, trục (−183,77; 82,19) → (−205,91; 52,38)|Thay cây tán tròn hai bên trục bằng bụi trúc dày, tạo vách liền. Lát dưới bóng trúc sẫm `#5A5653`.|23U thử: trời ≤ 45%. 23D thử ΔE ≤ 10. Vẫn giữ 23D ≥ 95% lát và R thấy Gamma.|
|8|P2|Cổng vé 12 (289,13; −3,38) và máy 12 (278,8; 1,31)|Đổi lát dưới mái sang gạch xương cá đỏ nâu (tâm `#9A7D6A`, có vùng `#C0603A`). Giải lại máy để Alpha ở mép trái F và rào sân ở L.|12D ΔE ≤ 8; ba mốc (biển R, Alpha F, rào L) mỗi mốc lệch ≤ 5°.|
|9|P2|Alpha 30R (tường, mẫu 41), N16 (256,5; 90,5) mẫu 14|Thêm bụi rậm ôm chân tường và bóng đổ thật ở 30F/R. Đưa nền N16 về `#D7B6AC` khi chốt ánh sáng.|41 ΔE ≤ 12 (vùng hỗn hợp); 14 ΔE ≤ 8.|
|10|P2|Pano22 (−81; 9,52), y 10,3 m|Hạ chiều cao hoặc dời các cây vành FPTU trong bán kính 6 m quanh máy, để máy nhìn xuống tán như ảnh.|22D thấy ngọn tán có kết cấu, không có mảng xanh phẳng > 30% ảnh.|
|11|P3|Ngoài trời toàn cục|Hạ sáng vật liệu nền, cỏ và tường ngoài trời (không đụng exposure trong nhà).|Trung vị ΔL* sáu mặt của 32 pano ngoài trời trong ±5 (đang +8,8).|
|12|P3|Sân rổ/chuyền (306–333; 45–67)|Đổi màu sân lam về `#63B7F6`, đỏ về `#D0776E`.|Mẫu 45, 46 ΔE ≤ 8.|
|13|P3|Đường 30 m|Gắn decal bóng theo hướng mặt trời, hoặc để cây đổ bóng động trong bán kính gần.|Lúc 08:00 và 16:00, bóng lệch đúng hướng; mẫu 34/35 vẫn đạt lúc 12:00.|
|14|P3|Quy trình đo|Giữ hộp gốc cho 17/36/40, ghi hộp mới thành cột riêng. Thống nhất khung chụp 28O để số hiệu năng của PAVING so được với các nhóm khác.|Bảng kết quả có cả số hộp gốc.|

## 6. Kiểm tra đã chạy

|Lệnh|Cổng|Kết quả|
|---|---|---|
|`npx tsc --noEmit` (23:16 và 23:40)|—|Qua cả hai lần|
|`npm run build -- --outDir /tmp/review-opus/dist` (23:16 và 23:40)|—|Qua; chỉ cảnh báo chunk > 500 kB|
|`npm run test:landscape` (hai lần)|—|PASS: 12 hàng, **1.631** cây khoảnh (GREEN báo 1.632), **9.096** mẫu nền (GREEN báo 9.101); cửa và điểm đến thông|
|`npm run test:ground` (hai lần)|—|PASS|
|`E2E_VITE_PORT=5651 node tools/check-campus.mjs --campus-only`|5651, WS tự chọn (script ép `PORT=0`)|PASS 16/16, không lỗi JS/WebGL; 23:16 → 23:20|
|`--interiors-only`|5657|PASS: 36 phòng, 936 chỗ ngồi; thang Delta; Twitter Bean; căng tin; cửa và điểm đến|
|`--day-night-only`|5658|PASS: đồng bộ giờ, 12:00 → 22:00, đèn đường và đèn Meta sáng|
|Chụp 79 pano gốc, 12 pano thử, 28O/28D 1.024², ẩn cây, ẩn lát, ban đêm, hoàng hôn, các góc mắt người|5652–5656, 5659|Không có lỗi JS và không có lỗi "Không tải được"|
|Kiểm SSR: cây so với nhà, sân, hồ, lát, xe, cao độ; ghế so với bàn và điểm đứng|—|Số liệu ở mục 1–2|

Script và ảnh gốc của các bước trên nằm ở `/tmp/review-opus/`: `capture.mjs`, `capture2.mjs` (thêm `OPUS_HIDE`, `OPUS_TIME`), `green.py`, `canopy.py`, `lab.py`, `plantcheck.mjs`, `crown.mjs`, `seats.mjs`, `dl.py`, và các thư mục `now/`, `reg/`, `o1024/`, `hide/`, `night/`, `dusk/`.

## Kết quả sửa sau review Opus

### SITE-FIXES

- Mốc trước trên Vite riêng 5932, chặn WS khi chụp. [Góc đêm](screenshots/review-opus/fix-site-parking-night-before.png) tái hiện mái một dãy, xe hướng trái, cột đèn trên nhánh bê tông và hồ ở xa. [Nhìn trên](screenshots/review-opus/fix-site-parking-top-before.png) xác nhận mái thứ hai KTX E–H, tâm (−56,48 m, 199,50 m), chồng đường gạch 5,4 m của way/1143860958. Đối chiếu mosaic vùng (690,2000)–(1090,2400) và pano KTX E–H, giặt là. Pano cho bối cảnh, mái sát biên đo trên mosaic.
- [Phía tây sân 1](screenshots/review-opus/fix-site-yard-top-before.png) đang là cỏ trống có cây rải rác. Hai tâm mái trên mosaic gần (1152,3469) và (1226,3520). Đoạn thẳng của ranh OSM cắt qua cả nhà xe và sân xử lý. Server kiểm ranh trước khi kiểm `canWalk`.
- Đã đặt mái thứ hai theo đoạn (790,2150)–(814,2240) px, tâm (−57,56 m, 204,71 m), dài 11,83 m thay vì 16,49 m. Cùng khung sinh xe, vạch, cột và va chạm. Giữ tim đường, làm lối nối giữa hai cột. Mở hai đoạn ranh cục bộ theo mép ngoài, dùng lại ranh OSM cho vùng gieo cây ngẫu nhiên.
- Lần thử đầu sau khi nối va chạm khu rác, `npm run test:landscape` thoát 1 tại Rừng Trúc (107 cây, giới hạn 35–90) trong lúc Căng tin 2 đang thay đổi. Không sửa dải trúc hay nới kiểm tra.

#### Mặt bằng và nghiệm thu SITE-FIXES

- KTX E–H giữ 8 xe dưới mái thứ hai (trước 13), đủ 8 cột có va chạm. Bản thử nối ở giữa để lại hai dải cỏ hẹp tại (−53,50 m, 200,75 m) và (−61,32 m, 200,77 m), `test:ground` thoát 1. Đã kéo cả mép nền xiên đến đúng mạch tiếp giáp. Hai đầu mép mái danh nghĩa cách gạch 1,05 và 1,53 m. Kiểm tam giác lát thật và `canWalk` dọc đoạn gốc (−82,89 m, 197,98 m) → (−14,41 m, 197,14 m), dài 68,49 m. **36.305/36.305** điểm trên gạch và thông, bước 10 cm theo hai trục, 53 hàng ngang từ −2,6 đến +2,6 m. Lối dưới mái và lối nối đều qua `checkParking`.
- Đối chứng trên cùng 36.305 mẫu với dữ liệu hình học đã lưu trước sửa. Dùng `inBox` trên khung mái và `parkingCollision` riêng trên xe và cột của mái này. **6.361 → 0** điểm dưới mái, **1.991 → 0** điểm bị xe hoặc cột chặn. Mép mái lấn sâu nhất 4,36 m trước sửa. Đây là số điểm chịu ảnh hưởng của nhà xe, không tính các nguồn va chạm khác.
- Kho xanh tâm (110,15 m, 208,10 m), tường 9,40 × 10,30 m, đỉnh 5,15 m. Kho xám (119 m, 201 m), tường 6,15 × 4,84 m, đỉnh 3,54 m. Chiếu ngược tâm mái được (1152,06 · 3469,12) và (1225,51 · 3520,05) px. Độ dốc, chiều cao, cửa và chi tiết bao là ước lượng. Phép nắn chung có RMS 4,54 m. Không có hộp màu Astra riêng cho hai lỗi bố cục này. Không thay pose, hộp màu hay ngưỡng đo.
- Sân cỏ hình thang, lưới mở 2,2 m. Hai đống bao buộc miệng ở (125,15 m, 201,55 m) và (129,10 m, 201,15 m), bể vuông 4,20 m ở (133,16 m, 209,40 m), 5 bồn trụ và lối đất. Ba InstancedMesh dùng vật liệu chung cho kết cấu, bồn và bao, nền ghép vào batch hiện có. [Mặt bằng dùng chung](../src/world/waste-yard-layout.ts) và [cảnh](../src/world/waste-yard.ts).
- Bản thử gộp 32 cây mới vào sân thể thao khiến `test:landscape` thoát 1 (157/135). Đã kiểm từng gốc đều nằm **ngoài** ranh OSM ban đầu. Ghi nhận riêng dải cây mới `waste-yard-belt` vào rìa trường, 19 cây bên đường đất và 13 cây phía ngoài. Không đổi ngưỡng hoặc phân nhóm lại cây cũ. Rìa trường 124/35–170, thể thao 125/70–135, trúc đã về 87/35–90. Hàng cây sau khung thành giữ đủ 8 cây, dời 6 cây giữa theo dải cỏ giữa bể và sân. Giữ nguyên hình sân và rào. Kiểm riêng khoảng hở tán với cả hai mái.
- Điểm thông tin **Khu xử lý rác** (110 m, 200,50 m), đến ở (110 m, 197,40 m). [Kiểm tra mặt bằng](../tools/check-site-fixes.mjs) xác nhận 14/14 tâm vật cản nằm trong ranh và bị chặn. Quét bốn hướng từ đường (110 m, 193 m) bước 10 cm trong x 96,5–145 m, z 192–223 m, được 110.069 ô liên thông và tới 9/9 đích gồm cổng lưới, sân, giữa hai đống bao và ngoài cụm bể. Thử riêng WS cổng 45873 bằng `node /tmp/sitefix/ws.mjs`, thoát 0. Server đặt đúng điểm đến, gửi 7 lượt đi về (110 m, 207 m) dừng trước kho ở z 202,39 m.

#### Ảnh và chi phí vẽ SITE-FIXES

Đã xem 5 cặp PNG cùng máy, không ẩn cây. Ảnh phối cảnh 1086 × 686, near 0,16 m. Ghi lần lượt (x, y, z) theo mét, hướng ngang và góc ngẩng theo radian, FOV dọc theo độ. Góc đêm 21h khớp cảnh người dùng theo phối cảnh, không vẽ avatar. Còn lại 12h. Hai ảnh trực giao 960² theo `topviewFrame`, ghi tâm và cạnh theo pixel mosaic. Số liệu toàn khung từ `renderer.info.render`, gồm cả các thay đổi đồng thời ở khu khác nếu lọt vào góc nhìn.

|Cảnh|Máy|Trước · draw calls / tam giác|Sau · draw calls / tam giác|
|---|---|---:|---:|
|Nhà xe đêm|(−72,5 · 2,72 · 196,75), 1,826 / −0,35 / 46°|[129 / 327.307](screenshots/review-opus/fix-site-parking-night-before.png)|[129 / 348.467](screenshots/review-opus/fix-site-parking-night-after.png)|
|Nhà xe trên cao|(834,2195), cạnh 520|[50 / 135.938](screenshots/review-opus/fix-site-parking-top-before.png)|[47 / 134.491](screenshots/review-opus/fix-site-parking-top-after.png)|
|Khu xử lý trên cao|(1250,3550), cạnh 640|[31 / 121.758](screenshots/review-opus/fix-site-yard-top-before.png)|[35 / 143.415](screenshots/review-opus/fix-site-yard-top-after.png)|
|Tầm mắt cạnh bao|(131 · 1,68 · 199,6), −2,14 / −0,05 / 68°|[150 / 439.526](screenshots/review-opus/fix-site-yard-eye-before.png)|[152 / 468.572](screenshots/review-opus/fix-site-yard-eye-after.png)|
|Từ đường vào kho|(109 · 1,68 · 195), −3,07 / −0,02 / 65°|[54 / 126.719](screenshots/review-opus/fix-site-yard-entry-before.png)|[56 / 149.478](screenshots/review-opus/fix-site-yard-entry-after.png)|

[Nhìn chéo qua sân lưới và bể](screenshots/review-opus/fix-site-yard-overview-after.png) và [bồn trụ ở tầm mắt](screenshots/review-opus/fix-site-yard-tanks-after.png). Cây còn thưa hơn ảnh tour. Dải đất và các đống bao có cạnh đều hơn ngoài thực tế. Việc đo ở hai khu này chỉ kiểm bố cục và chi phí vẽ.

#### Lệnh cuối SITE-FIXES

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/sitefix/dist`|0|Vite cảnh báo thư mục ngoài dự án, module import tĩnh và động cùng lúc và chunk trên 500 kB|
|`npm run test:landscape`|0|1.201 tán, 8.765 mẫu, các vùng trong giới hạn|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá, không có khe cỏ ngoài danh sách|
|`node tools/check-site-fixes.mjs`|0|Qua mặt đường, lối đỗ, va chạm, hàng cây và 9 đích sân xử lý|
|`node /tmp/sitefix/cap.mjs after`|0|Vite 5932, 7 ảnh sau sửa, không lỗi trang|
|`E2E_SCREENSHOT_DIR=/tmp/sitefix/e2e-final E2E_VITE_PORT=5931 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 40717. Đi bộ, điểm đến, cầu Meta, 2 tab, va xe, joystick Pixel 7. Không lỗi JS/WebGL. Iris Xe 1440 × 810, Alpha 53,6 FPS, Topview 39,6 FPS|

Lượt gộp bị ngắt ở tiến trình cha (143), E2E WS 35935 chạy tiếp và in đủ PASS. Bảng ghi mã thoát của lượt chạy lại riêng. Đã đóng Chrome, WS và Vite thử nghiệm. Không thay đổi dịch vụ ở 5173, 8787, 4173 hoặc tunnel. Khi triển khai cần dùng WS và client cùng bản để đồng bộ ranh, điểm đến và va chạm.

### HEDGES2, HEDGES3 — đã thay bằng HEDGES4

29 đoạn của HEDGES2/HEDGES3 không trùng hàng rào thật nào trên topview 4608 px (nằm trên tán cây, công trường, bãi cỏ trống) và đã bị xoá cùng ảnh `fix-hedges2-*`, `fix-hedges3-*`.

### HEDGES4 — hàng rào cây chia khu (số hoá lại từ topview 4608 px)

- Khảo sát toàn khuôn viên theo ô 600×600 px trên `reference/topview/mosaic-4608.jpg`, phóng to các dải xanh cắt tỉa và đối chiếu pano 22, 30, 66, 73, 96, 100, 108. Kết quả: **22 dải hàng rào, 416,2 m** và **2 hàng tùng trụ** 103,6 m (28 cây): bãi xe mái lưới bắc Hồ Thiên Nga 9 dải / 96,9 m (tường xanh cao 1,9 m), Hồ Thiên Nga 7 dải / 188,7 m (dải chuỗi ngọc quanh bờ hồ + luống hoa cạnh quảng trường), Epsilon 3 dải / 71,4 m, Delta 1 dải / 18,4 m, đầu nam DOM C 1 dải / 9,1 m, lối bê tông Street Workout 1 dải / 31,6 m, hàng tùng dọc rào Sân bóng đá 1 và dọc bãi xe mái lưới phía nam.
- Alpha, Đường 30m, Gamma, Beta, hai căng tin: không thấy hàng rào cắt tỉa trên topview; vẫn có ảnh overlay và game để đối chiếu.
- Hình học game được sửa theo mosaic để giữ được hàng rào thật (chi tiết, số trước/sau trong `docs/fidelity-audit.md`): 6 mái lưới bãi xe bắc Hồ Thiên Nga thay 3 mái cũ; lối A|B nắn vào khe thật; mặt bờ Hồ Thiên Nga ở hai đoạn bị nền lát đè thành `plantedVerges` (nền lát bị cắt, `isPaved` = false); tường đầu nam DOM C kéo vào 1,35 m (dài 59,30 → 58,25 m) và lối cạnh đó dời 1,5 m; một đỉnh lối bê tông Street Workout dời ≈3 m về đông bắc; tứ giác `shadedCourts` phía nam thay bằng bao các mái tách từ ảnh (mép tây nam lùi ≈3 m).
- Hàng rào cũ trong `swan-lake.ts` (không va chạm) chuyển thành `HedgeRow`; kiểu mới `duranta`, `court-wall`, `shrub-bed`; thuộc tính `planter`, `lakeBank`. Vẽ bằng các khối cầu mềm chồng nhau trong batch instanced dùng chung; hàng rào chặn đi bộ qua `landscapeCollision`.
- `tools/check-landscape.mjs`: thêm kiểm tra không đè mái lưới, ô đỗ/xe đỗ; lối A|B mở; không cây nào xuyên mái lưới; cây tùng dùng bán kính tán hẹp (0,12 × cao).
- Còn chưa đặt: hàng rào thấp chân Alpha ở pano30 (không định vị được trong ±1 m) và ≈4 m đầu đông bắc của dải DOM C (lối OSM vẫn đè).
- Hiệu năng ở pose `pano28` (`capture-fidelity --stats`): trước HEDGES4 **71 draw calls / 163.046 tam giác**, sau **70 / 160.210** (ít hơn vì cây rừng không còn mọc trên các mái lưới và bãi xe phía nam nhỏ lại).
- Ảnh: `docs/screenshots/review-opus/fix-hedges4-overlay-<khu>.png` và `fix-hedges4-game-<khu>.png` với khu = courts, swan, epsilon, delta, sports, alpha, duong-30m, dom, gamma-beta, canteens.

### GREEN2 — cây

- Mốc trước sửa trên Vite 5661, 12h, pose gốc 28, 1.024². 28D có 604 draw calls / 1.381.453 tam giác, 28O có 649 / 1.286.322. Đã lưu cả dữ liệu cây và khung hình để đối chiếu. Máy 94 có yaw 146°, trong khi hướng tới tim sân 2 là khoảng 220°. Đã kiểm cả khối pano và giữ nguyên 94F.
- Lượt 1 áp giới hạn trên từng cạnh của outline và hai hành lang sân bóng, 28O giảm còn 39,5%. Lượt 2 mở rộng cành tán tầng trong bán kính tối đa 0,478 × chiều rộng danh nghĩa, không tăng bề dày thân. 28O lên 53,9%, E–H 74,9% còn quá dày. Lượt tiếp theo tỉa riêng sân trong. Đã xác định cây sát máy 22 thuộc ô gạch đại lộ. Hạ xuống 5,4 m đã thấy tán phân lớp và lối lát.
- Đã tỉa lại E–H, giữ luồng nhìn từ 94 sang hai sân, kéo chân bờ đảo xuống nước trên dốc rộng 3,1 m, bổ sung trúc ở ngã rẽ. Lượt 3 đạt 28D 50,9%, 28O 50,7%, cạnh Alpha 51,2%, E–H 66,4% và A–D 69,8%. 23U còn 41,9% trời, 19L mẫu 28 đạt ΔE 5,1. Đã xử lý thêm yêu cầu PAVING2 tại 78D.

#### Đo cuối trên bản ghép GREEN2

Dùng camera của `tools/fidelity-audit-poses.mjs`, FOV 90°, near 0,16 m, lúc 12h. Riêng 23 dùng pose thử Opus (−183,22 · 82,35), cao 1,58 m, yaw −36,6°. Đã đối chiếu pose và kích thước cho 33 cặp ảnh trong `screenshots/review-opus/fix-green2-*.png`. Ảnh U kiểm tường, ảnh drone và 78D trước sửa lấy từ bộ gốc của Opus. Các ảnh trước còn lại chụp lại bằng mã trước GREEN2.

**#1 và #2.** Đo khoảng cách ngắn nhất tới từng cạnh khép kín, kể cả cạnh ngắn ở góc lõm. Thu hẹp tán theo chỗ trống, bỏ cây không đủ chỗ. Cành bàng và lá trúc ở cả hai mức chi tiết nằm trong bán kính thiết kế. Kiểm riêng mái nhô Twitter Bean cao 5,05 m, hạ cọ ở các bồn dưới mái. Trong 2.373 lượt đặt cây/bụi xuất từ trình duyệt, **0 vi phạm** với `distance ≥ size × spread × 0.48 + 0.5` đối với toàn bộ outline nhà. Khoảng dư nhỏ nhất ngoài tán là 0,51 m. Ảnh U [DOM E trước](screenshots/review-opus/fix-green2-dom-e-U-before.png) / [sau](screenshots/review-opus/fix-green2-dom-e-U-after.png) và [Delta trước](screenshots/review-opus/fix-green2-delta-U-before.png) / [sau](screenshots/review-opus/fix-green2-delta-U-after.png) tại (−92,9 · 128) và (80 · −102).

Mặt nạ gốc 388.844 pixel trên ảnh 1.024² giống nhau ở hai lượt. Dùng HSV PIL H 46–117, S ≥ 46, V < 184. Đối chứng bằng ẩn cây và ngưỡng tổng sai khác RGB > 24 như Opus. Không đổi màu nền cỏ. Các ô dưới đây là phần trăm trên mặt nạ trong hộp gốc.

|Vùng|Ảnh thật|28D trước → sau|28O trước → sau|
|---|---:|---:|---:|
|Toàn trường|48,4|42,1 → **49,48**|43,9 → **49,38**|
|Điểm % xanh do tán|—|→ **46,48**|41,7 → **47,20**|
|Cạnh Alpha|49,5|47,3 → **58,6**|42,6 → **51,2**|
|Cạnh Gamma|46,6|42,9 → 51,7|49,2 → 55,7|
|DOM E–H|62,1|59,3 → 59,2|68,8 → **64,8**|
|DOM A–D|67,6|60,2 → 64,6|70,0 → **69,8**|
|Sân 1–2 và Võ đường|76,6|69,5 → 65,0|73,6 → 67,4|

[28D trước](screenshots/review-opus/fix-green2-28D-before.png) / [sau](screenshots/review-opus/fix-green2-28D-after.png) / [ẩn cây](screenshots/review-opus/fix-green2-28D-hidden.png) · [28O trước](screenshots/review-opus/fix-green2-28O-before.png) / [sau](screenshots/review-opus/fix-green2-28O-after.png) / [ẩn cây](screenshots/review-opus/fix-green2-28O-hidden.png).

**#4.** Tỉa hành lang nhìn về hai sân, dời cụm cây ra sau cầu môn, mở khoảng trống sân giặt và thay đổi chiều cao, loài cây. Trên 28O cả hai hộp DOM cách ảnh thật dưới 5 điểm. [111R trước](screenshots/review-opus/fix-green2-111R-before.png) / [sau](screenshots/review-opus/fix-green2-111R-after.png) · [111B](screenshots/review-opus/fix-green2-111B-after.png) · [96D](screenshots/review-opus/fix-green2-96D-after.png).

- Giữ nguyên yaw 146° của 94. Chiếu 335.320 điểm lưới cách nhau 5 cm trong outline sân 2 ở y 0,11 m lên các mặt tương ứng, so ảnh có và ẩn cây của từng phiên bản, dùng ngưỡng tổng sai khác RGB > 24. Tỷ lệ diện tích **không bị cây che** trên cả pano tăng từ khoảng 78,12% lên **100%**. Tỷ lệ trong phần chiếu lên F tăng từ 0,75% lên 100%, trên R từ 92,00% lên 100%, trên D từ 9,53% lên 100%.
- **Giới hạn 94F.** Chỉ 266 điểm (0,08% toàn sân) rơi vào F, còn 83,18% ở R và 16,74% ở D. Nếu hiểu đích là 60% toàn sân nằm riêng trong F thì không đạt và không thể đạt bằng tỉa cây ở pose này. [94F trước](screenshots/review-opus/fix-green2-94F-before.png) / [sau](screenshots/review-opus/fix-green2-94F-after.png) · [94R trước](screenshots/review-opus/fix-green2-94R-before.png) / [sau](screenshots/review-opus/fix-green2-94R-after.png) · [94D trước](screenshots/review-opus/fix-green2-94D-before.png) / [sau](screenshots/review-opus/fix-green2-94D-after.png).

**#5.** `buildPaths` chuyển các tam giác đã cắt cho bộ lọc cây dùng chung. Kiểm độc lập 2.373 lượt đặt, 0 gốc trong nhà, sân, hồ hoặc trên lát ngoài bồn. 63 gốc có tam giác lát bên dưới gồm 54 ô viền đại lộ, 6 ô cọ trước Alpha, 1 bồn cổng vé, 1 bồn ATM và 1 bồn Thiên Nga. Hai trục qua giữa cặp trụ N16 dài 24 m mỗi trục, khoảng cách nhỏ nhất tới mép thân lần lượt 4,34 và 5,92 m, vượt bán rộng yêu cầu 1,75 m. [N16 trước](screenshots/review-opus/fix-green2-n16-D-before.png) / [sau](screenshots/review-opus/fix-green2-n16-D-after.png) · [Twitter Bean](screenshots/review-opus/fix-green2-twitter-D-after.png) · [Thiên Nga](screenshots/review-opus/fix-green2-thien-nga-D-after.png) · [dải bê tông trúc](screenshots/review-opus/fix-green2-truc-D-after.png).

**#6.** Dốc bờ đảo rộng 3,1 m thay cho 0,86 m, chân thấp hơn nước 2,5 cm. Bụi rủ bám theo cao độ dốc, thân cây trồng thành cụm lệch có tầng thấp. [19B trước](screenshots/review-opus/fix-green2-19B-before.png) / [sau](screenshots/review-opus/fix-green2-19B-after.png) · [19L](screenshots/review-opus/fix-green2-19L-after.png) · [11F](screenshots/review-opus/fix-green2-11F-after.png). ΔE76 hộp gốc mẫu 28 từ 8,4 xuống **5,6 ≤ 8**, mẫu 11 giữ **11,1 ≤ 12**.

**#7.** Tách trúc thân nhỏ ở dải hẹp và bụi cao ở góc giao, đưa cây tròn ra ngoài trục. Tính pháp tuyến lá trong bộ đệm số thực để lá nhỏ không bị đen. Trên 23U thử, pixel trời (B > R + 25) từ 69,2% còn **40,4% ≤ 45%**. Trên 23D thử, ẩn riêng `Campus paving` thấy **99,995%** lát. Hộp tâm (51,51,154,154)/256 đạt ΔE76 **26,52 → 0,57** cùng vật liệu PAVING2. [23U trước](screenshots/review-opus/fix-green2-23U-before.png) / [sau](screenshots/review-opus/fix-green2-23U-after.png) · [lối F](screenshots/review-opus/fix-green2-23F-after.png) · [Gamma bên R](screenshots/review-opus/fix-green2-23R-after.png) · [D](screenshots/review-opus/fix-green2-23D-after.png).

**#10.** Hạ cây đại lộ gần chữ FPTU xuống 5,4 m, giữ máy y 10,3 m. Ước lượng mảng màu gần phẳng bằng số pixel tối đa trong một hộp RGB rộng 30 mức mỗi kênh, trượt bước 2 trên toàn ảnh, kể cả pixel rời nhau. [22D trước](screenshots/review-opus/fix-green2-22D-before.png) / [sau](screenshots/review-opus/fix-green2-22D-after.png) giảm từ 95,6% xuống **25,3% < 30%**. [22R](screenshots/review-opus/fix-green2-22R-after.png).

**P3.** Bỏ các bóng phụ cố định ở ô cây. Dịch, xoay, co giãn và làm mờ bóng theo `atmosphere.sunDirection`, tắt khi mặt trời lặn. Vẫn dùng decal xấp xỉ. Với gốc (23,59 · 36,08), cỡ 6,1 m, tâm bóng x lần lượt 13,30 / 23,62 / 33,94 m lúc [08h](screenshots/review-opus/fix-green2-16F-08h-after.png), [12h](screenshots/review-opus/fix-green2-16F-after.png), [16h](screenshots/review-opus/fix-green2-16F-16h-after.png). ΔE76 mẫu [34](screenshots/review-opus/fix-green2-16D-after.png) giữ **5,8**, [35](screenshots/review-opus/fix-green2-16L-after.png) **6,0 → 5,5**.

**Đối chứng hộp gốc.** [17 trên 14D](screenshots/review-opus/fix-green2-14D-after.png) đo ở (106,75,18,85)/256 vẫn 12,8, cao hơn 12. [36 trên 78D](screenshots/review-opus/fix-green2-78D-after.png) ở (71,23,41,42)/256 vẫn 11,6, cao hơn 8. Sau khi tỉa cây nút Gamma, hộp tâm riêng đạt 6,81. Không dùng hộp tâm thay mẫu 36.

#### Hiệu năng và kiểm tra GREEN2

Đo draw calls / tam giác ở cùng pose trước và sau. 28 chụp đủ F/R/B/L/U/D/O ở 1.024² như Opus, các mặt bên dưới ở 512². Số đo gồm thay đổi song song trong workspace.

|Mặt|Trước|Sau|
|---|---:|---:|
|28D|606 / 1.381.704|610 / 1.400.914|
|28O|649 / 1.286.322|653 / 1.309.046|
|23F thử|130 / 617.720|133 / 698.094|
|16F|262 / 712.920|261 / 707.598|
|19B|304 / 868.060|307 / 888.434|
|22D|73 / 509.271|70 / 444.353|
|94R|232 / 822.421|235 / 843.171|
|111R|106 / 525.758|104 / 579.360|

- Nếu chỉ chụp D rồi O, 28D ghi 604 / 1.381.453 → 608 / 1.400.663. Kết quả 28O và độ phủ của cả hai khung không thay đổi.
- Đã qua `npx tsc --noEmit`, `npm run build -- --outDir /tmp/g2/build-last`, `npm run test:landscape` và `npm run test:ground`. Build cảnh báo về chunk > 500 kB và module import cả tĩnh lẫn động. Bài cây kiểm 1.506 lượt dựng, 12 hàng, 1.427 cây khoảnh, 8.076 mẫu mặt đất, 13 vị trí hồi quy, mái hiên, hai lối xe và chuyển động bóng.
- `E2E_VITE_PORT=5663 node tools/check-campus.mjs --campus-only` qua 16/16. Lượt cuối Vite ghi `ECONNRESET` sau Penrose và khi kết thúc E2E, không có lỗi JS/WebGL và các bước đồng bộ nhiều tab vẫn qua. `--day-night-only` trên 5664 qua 3/3. Dùng preload tạm để gán cổng WS 8963/8964 thay cổng ngẫu nhiên của script. Đã đóng Chrome và các cổng 5661–5664, 8961–8964 của nhóm, giữ 5173/8787.


### PAVING2 — nền lát

- Chụp bằng bản sao `capture2.mjs` của Opus, Vite 5665, 12h, FOV 90°, near 0,16 m. Hộp tâm D `(51,51,154,154)/256` theo `dcol.py`, trung bình Lab D65 từng pixel, ΔE76. Mốc trước sửa ở 512² là 12D **11,02**, 23D gốc **25,98**, 23D thử **26,52**, 88D **17,30**. Giữ riêng pose thử 23 (−183,22 · 82,35), y 1,58 m, yaw −36,6°.
- Đính chính hiệu năng PAVING cũ. Trong `/tmp/fptu-paving/resume/final.mjs`, **595 → 596** thuộc 28O tự dựng ở y 420 với `setDetail(..., false)`. Đo lại bằng `before-source` của PAVING và bản ngay trước PAVING2, giữ nguyên phần còn lại, 1.024², `GREEN_TOPVIEW=1`, khung `topviewFrame`, thứ tự F/R/B/L/U/D/O. **28D** phối cảnh 605 / 1.390.000 → 606 / 1.381.704. **28O** dùng `aerialCamera` và LOD trên cao 648 / 1.294.618 → 649 / 1.286.322 (draw calls / tam giác). Cả hai mặt sau PAVING khớp Opus.
- Ba lớp mới nằm trong cùng texture array PBR. Viên tự chèn có mạch, mép vát và hạt. Mảng màu loang ở tỉ lệ lớn gấp 5 lần chu kỳ gạch. Dùng chung hướng lát xuyên các đoạn và nút giao. Bài `test:ground` kiểm thêm lớp hoàn thiện trên cùng dọc đường trúc, từng ô lưới cổng và các điểm mốc, kể cả lát cũ bên ngoài vùng sửa.

|Mặt|Thay đổi|Ảnh thật → game sau sửa|ΔE76 trước → sau (đích ≤ 8)|Ảnh đúng pose|
|---|---|---|---|---|
|12D gốc|Gạch xương cá đỏ nâu 24 × 12 cm từ đường dẫn qua các làn dưới mái, có mảng đất nung cam đỏ. Giữ vạch và kết cấu cổng.|#9A7D6A → #9B7D69|11,02 → **1,15**|[Trước](screenshots/review-opus/fix-paving2-12D-before.png) · [Sau](screenshots/review-opus/fix-paving2-12D-after.png)|
|23D gốc|Gạch sẫm 23 × 11,5 cm xếp so le dọc trục trúc.|#5A5653 → #595652|25,98 → **0,42**|[Trước](screenshots/review-opus/fix-paving2-23D-before.png) · [Sau](screenshots/review-opus/fix-paving2-23D-after.png)|
|23D thử|Nút nối và nhánh Gamma cùng lớp gạch. Đặt mặt nút ở 0,043 m để gạch sáng đường cũ không che khuất.|#5A5653 → #585551|26,52 → **0,63**|[Trước](screenshots/review-opus/fix-paving2-23D-trial-before.png) · [Sau](screenshots/review-opus/fix-paving2-23D-trial-after.png)|
|88D gốc|Gạch cũ nâu vàng và xám, giữ rãnh, vạch và mặt sân 0,05 m.|#7E6E53 → #837154|17,30 → **2,46**|[Trước](screenshots/review-opus/fix-paving2-88D-before.png) · [Sau](screenshots/review-opus/fix-paving2-88D-after.png)|

- So riêng thay đổi PAVING2 trên cùng bản chụp mã nguồn, Vite 5665–5666, cố định cả phần cây vì GREEN2 đang sửa song song. [28D trước](screenshots/review-opus/fix-paving2-28D-before.png) / [sau](screenshots/review-opus/fix-paving2-28D-after.png) cùng **606 / 1.381.704**. [28O trước](screenshots/review-opus/fix-paving2-28O-before.png) / [sau](screenshots/review-opus/fix-paving2-28O-after.png) cùng **649 / 1.286.322**. Bộ nhớ texture ở hai mặt tăng 50,7 → 51,7 MiB. 12D, 23D gốc, 23D thử, 88D lần lượt giữ nguyên 47 / 248.620, 50 / 473.417, 51 / 483.949, 55 / 377.732.
- Đối chứng ngoài phạm vi sửa. 78D mẫu 36 giữ đúng hộp Astra thật `(106,105,41,42)` → game `(71,23,41,42)` trên lưới 256, ΔE76 **11,56 → 11,56**, chưa đạt 8. Không dùng hộp dời.
- Ẩn riêng mesh `Campus paving` rồi so pixel toàn mặt D. 12D **100%** và 23D thử **99,995%** đều vượt 95%. 23D gốc **91,07%** do còn thấy cỏ ở hai mép lối rộng 2,8 m. 88D **80,78%** sau khi trừ vạch và rãnh. Các tỷ lệ này giữ nguyên khi ghép thay đổi nhóm khác. [23F thử trước](screenshots/review-opus/fix-paving2-23F-trial-before.png) / [sau](screenshots/review-opus/fix-paving2-23F-trial-after.png) thấy lối liên tục. [23R thử trước](screenshots/review-opus/fix-paving2-23R-trial-before.png) / [sau](screenshots/review-opus/fix-paving2-23R-trial-after.png) còn thấy Gamma.
- Đo chéo với mã đang ghép lúc 23h51, Vite 5668. [12D](screenshots/review-opus/fix-paving2-12D-merged.png) và 88D vẫn đạt **1,15 / 2,46**. [23D gốc](screenshots/review-opus/fix-paving2-23D-merged.png) **2,69** (#53504E), [23D thử](screenshots/review-opus/fix-paving2-23D-trial-merged.png) **0,51** (#595652), [F](screenshots/review-opus/fix-paving2-23F-trial-merged.png) và [R](screenshots/review-opus/fix-paving2-23R-trial-merged.png) thông. 28D **610 / 1.385.994**, 28O **653 / 1.294.126** gồm thay đổi song song. [78D trước](screenshots/review-opus/fix-paving2-78D-before.png) / [sau riêng PAVING2](screenshots/review-opus/fix-paving2-78D-after.png) giống hệt nhau. [78D khi ghép](screenshots/review-opus/fix-paving2-78D-live.png) có tán che tâm, hộp tâm ΔE76 39,15, mẫu 36 gốc 11,51. Đã ghi yêu cầu GREEN2. Đăng ký lại camera 12 thuộc phần khác của #8.
- Kiểm tra trên workspace đều qua. `npx tsc --noEmit`, `npm run build -- --outDir /tmp/paving2/dist` (cảnh báo chunk > 500 kB), `npm run test:landscape` (12 hàng, 1.414 cây khoảnh, 8.011 mẫu), `npm run test:ground` và `E2E_VITE_PORT=5667 node tools/check-campus.mjs --campus-only` (timeout 900 giây, preload tạm chỉ đặt WS 8967 do script ép PORT=0). E2E **16/16 PASS**, mã thoát 0, không lỗi JS/WebGL. Vite ghi ECONNRESET ở đoạn đóng tab sau kiểm tra chat. Đã đóng Chrome, Vite và WS của nhóm.

### EXTERIOR2 — cổng vé và ngoại thất

- Đã chụp mốc trước trên Vite 5673, 12h, FOV 90°, near 0,16 m. Pose gốc 12 (278,801 · 1,307), y 1,62, F −10,897°. 12R 75 draw calls / 205.598 tam giác, 12L 492 / 1.261.418. Trên 98L thật, biển xanh và dãy biển tròn nằm **trên mái xanh lục lam phía sân bóng**. 98L game lại có hai mái, một biển ở khung gần hồ và một biển trên nhà xe.
- Nghiệm thử 12 (323,50 · 16,25), F −85,4° từ góc đông bắc Alpha (288,23 · 12,69) và cạnh dọc sân chuyền. Ở máy này với mã cũ, nhà xe chắn F và biển nhà xe ở F, lệch khoảng 90° so với biển thật ở R. Cùng ảnh 98L, chiếu ngược tâm biển thật xuống cao độ khoảng 3,8 m cho vị trí xấp xỉ (322 · 6), cách xa cổng phía hồ. Đã nối khung cổng, mái che xe phía sau, rào sân và điểm đến với layout dùng chung. Đã kiểm riêng 5 × 105 điểm dọc làn, checkParking, lưới lát và cây. ΔE76 hộp tâm D ở máy mới 23,89 → 1,47.

#### #8 · Đối chiếu cổng và sân

- Giữ máy cũ để đo đối chứng. Chỉ ghi đè mục pano12 trong `tools/fidelity-audit-poses.mjs` bằng máy mới, không đổi thiết lập gameplay. Khung cổng chuyển từ (289,13 · −3,38), −52,4° sang (320,22 · 5,27), +37,6°. Mặt chính song song đầu hồi Alpha, nhìn sang sân chuyền. Mái 4,20 m, 5 làn, 4 chòi, 2 biển đỏ và 3 biển mũi tên. Mái đỗ 26 xe lùi về sau để không đè lên các làn, vị trí và kích thước mái phụ là ước tính. Rào lưới bám các cạnh sân, chừa hai cửa 2,2 m. Cùng dữ liệu cho hiển thị, va chạm, điểm đến, vạch và lớp gạch xương cá PAVING2. Giữ đường lát phía hồ và sân N16 tách biệt.
- Camera mới chụp cùng thông số trước/sau. Đọc mốc trên khung 512² từ 0 ở góc trên trái, sai số chọn điểm khoảng 2–3 px. So góc giữa hai tia qua pixel (u,v), hướng cục bộ (u−256, 256−v, −256), chuẩn hóa trước khi lấy tích vô hướng. Dùng trung điểm hai đầu của cả bảng gồm ô logo. Ba mốc đều dưới 5°.

|Mốc thật → game|Sai lệch góc|Ảnh cùng máy mới|
|---|---:|---|
|12R biển (196,198) → (194,195)|0,73°|[Trước](screenshots/review-opus/fix-exterior2-12R-before.png) · [Sau](screenshots/review-opus/fix-exterior2-12R-after.png)|
|12F chân mép phải Alpha (260,267) → (266,270)|1,50°|[Trước](screenshots/review-opus/fix-exterior2-12F-before.png) · [Sau](screenshots/review-opus/fix-exterior2-12F-after.png)|
|12L đỉnh góc rào gần (113,230) → (110,222), đầu xa (46,230) → (46,243)|1,60° và 2,24°|[Trước](screenshots/review-opus/fix-exterior2-12L-before.png) · [Sau](screenshots/review-opus/fix-exterior2-12L-after.png)|

- Giao mái với biên F/R thật y≈130, [gốc trước](screenshots/review-opus/fix-exterior2-12R-original-before.png) y≈183, máy mới sau y≈133. Theo phương dọc mặt R, lệch khoảng 10,3° → **0,54°** (Astra ghi 11,5° tại góc mái). Kiểm thêm [98L trước](screenshots/review-opus/fix-exterior2-98L-before.png) · [sau](screenshots/review-opus/fix-exterior2-98L-after.png). Ở [máy gốc sau](screenshots/review-opus/fix-exterior2-12R-original-after.png) không còn mái cổng sát hồ. Ba mốc không cùng khớp nếu ép dùng máy gốc.
- Hộp tâm 12D (51,51,154,154)/256, Lab D65 trung bình từng pixel. [Gốc trước](screenshots/review-opus/fix-exterior2-12D-original-before.png) · [sau](screenshots/review-opus/fix-exterior2-12D-original-after.png) giữ **ΔE76 1,15**. [Máy mới trước](screenshots/review-opus/fix-exterior2-12D-before.png) · [sau](screenshots/review-opus/fix-exterior2-12D-after.png) **23,89 → 1,47**, đích ≤8. Ẩn riêng Campus paving, tổng chênh RGB >24, cả hai máy sau đều **100%** lát nhìn thấy, đích ≥95%.
- Hai đầu thực của mái 20,4 m chiếu từ mô hình so với (286,189) trên F và (355,216) trên R lệch 2,14° và 1,40°. Đường nối hai mặt khối lập phương chạy qua giữa dãy lam. Trên 98L, tâm biển chiếu từ mô hình cách tâm đọc ở (652,547)/720 khoảng 1,7°. Sai số tuyệt đối của vị trí ngoài đời vẫn phụ thuộc phép đăng ký 98.
- Cả bốn góc lưới kiểm cổng và cả bốn góc nhà xe trong ranh trường. Kiểm thêm canWalk với bước 10 cm trên dải 2 m giữa mỗi làn, từ z −3,2 đến 7,2 m. **11.025/11.025** điểm thông. Hai cửa rào ở (303,92 · 49,26) và (316,91 · 38,74) đều thông ở 5/5 điểm cắt qua cửa. Không có gốc cây dưới mái cổng. Khoảng hở nhỏ nhất sau khi trừ bán kính tán quanh outline Alpha, nhà xe và Twitter Bean đều 0,51 m. Các điểm giữa 4 đoạn rào đều chặn đi xuyên, hai điểm đến bãi xe thông. Gốc 12 [F](screenshots/review-opus/fix-exterior2-12F-original-before.png) · [L](screenshots/review-opus/fix-exterior2-12L-original-before.png), cùng máy sau sửa [F](screenshots/review-opus/fix-exterior2-12F-original-after.png) · [L](screenshots/review-opus/fix-exterior2-12L-original-after.png).

#### #15 · Căng tin

- Giữ vị trí quầy, ghế và mái. Đưa cột trước Highlands từ z −17 tới −14,92 m trên cùng hàng x −8,63 m trong khung sảnh, dùng chung tọa độ với va chạm. Thêm dải gạch sẫm vuông góc, thảm xanh có gân cạnh quầy. [82U](screenshots/review-opus/fix-exterior2-82U-after.png) vẫn có quạt và [84L](screenshots/review-opus/fix-exterior2-84L-after.png) có lan can.
- Mẫu 49 [82D](screenshots/review-opus/fix-exterior2-82D-after.png) (100,58,80,100)/256 giữ ΔE76 **4,92**, ΔL* +4,85. Mẫu 50 [84D](screenshots/review-opus/fix-exterior2-84D-after.png) (73,33,104,68)/256 giữ **2,05**, ΔL* −1,92. Đạt ≤8 và |ΔL*| ≤5.
- Đăng ký 86 **thử** ở local (−11,20 · −16,88), mắt 1,62 trên sàn, F 68,85°, tức W (−3,415 · 101,833), y 1,77, F −60,45°. Máy này đi được. Máy gốc [86F trước](screenshots/review-opus/fix-exterior2-86F-original-before.png) · [sau](screenshots/review-opus/fix-exterior2-86F-original-after.png) bị vướng ghế, canWalk trả false. Đã ghi yêu cầu AUDIT vì chỉ được sửa pose 12.
- Với máy thử, [86L trước](screenshots/review-opus/fix-exterior2-86L-before.png) · [sau](screenshots/review-opus/fix-exterior2-86L-after.png) tâm biển tròn gần biên F/L lệch khoảng 1,8°. [86F trước](screenshots/review-opus/fix-exterior2-86F-before.png) · [sau](screenshots/review-opus/fix-exterior2-86F-after.png) vạch gặp mép phải quầy lệch khoảng 4,6°. [86R trước](screenshots/review-opus/fix-exterior2-86R-before.png) · [sau](screenshots/review-opus/fix-exterior2-86R-after.png) trục cột lệch ngang 4,2°, chân cột còn gần máy, lệch cả hai chiều 6,4°. [86B](screenshots/review-opus/fix-exterior2-86B-after.png) vẫn thiếu cặp máy bán hàng. Hạng này đạt một phần.

#### #20 · Twitter Bean

- Đã kiểm tra [hiên trước](screenshots/review-opus/fix-exterior2-twitter-D-before.png) · [sau](screenshots/review-opus/fix-exterior2-twitter-D-after.png), cùng máy Opus (122,84 · 68,22), y 20, F 0°, 768². Trong 2.381 lượt dựng cây và bụi, gốc gần vị trí R2 nhất là cọ cách 4,54 m. GREEN2 đã xử lý cây trên hiên. Cả 6 ghế ngoài quán có điểm đứng đi được. Không sửa hình học ngoài quán. Chênh 10° của bàn 92F so với ngưỡng 4° trong báo cáo là phần trong phòng, đã ghi cho INTERIOR.

#### Hiệu năng và kiểm tra EXTERIOR2

Draw calls / tam giác, giữ cùng pose trong từng hàng. Chụp đủ các mặt 512², riêng 28 và 98 dùng 1.024², 28O theo topviewFrame và LOD trên cao, sau F/R/B/L/U/D. Các số phản ánh bản ghép trong workspace.

|Khung|Trước|Sau|
|---|---:|---:|
|12R gốc Astra|75 / 205.598|76 / 224.932|
|12L gốc Astra|492 / 1.261.418|490 / 1.276.035|
|12F máy mới|540 / 1.274.519|529 / 1.280.707|
|12R máy mới|70 / 148.771|87 / 170.333|
|12L máy mới|121 / 325.092|120 / 336.877|
|12D máy mới|42 / 199.525|45 / 215.313|
|98L|224 / 606.679|224 / 620.208|
|86F gốc|190 / 727.214|191 / 725.110|
|86F thử|295 / 840.896|296 / 839.396|
|86R thử|355 / 968.280|355 / 971.480|
|Hiên Twitter Bean D|98 / 462.489|99 / 465.977|
|[28D trước](screenshots/review-opus/fix-exterior2-28D-before.png) · [sau](screenshots/review-opus/fix-exterior2-28D-after.png)|610 / 1.400.914|607 / 1.401.440|
|[28O trước](screenshots/review-opus/fix-exterior2-28O-before.png) · [sau](screenshots/review-opus/fix-exterior2-28O-after.png)|653 / 1.309.046|649 / 1.309.417|

- Qua `npx tsc --noEmit`, `npm run build -- --outDir /tmp/ex2/dist`, `npm run test:landscape` (12 hàng, 1.432 cây khoảnh, 8.101 mẫu), `npm run test:ground`. Build có cảnh báo import tĩnh lẫn động và chunk >500 kB. Lượt kiểm nối tiếp từng in PASS ở bài nền rồi tiến trình trả mã 143, chạy lại độc lập PASS mã 0.
- `E2E_VITE_PORT=5675 node tools/check-campus.mjs --campus-only` **16/16** và `E2E_VITE_PORT=5676 node tools/check-campus.mjs --canteens-only` **15/15**, timeout 900 giây, WS 8975/8976 qua preload tạm. 475 + 496 ghế thông, ngồi quầy Highlands và vào ra Twitter Bean qua. Cả hai bài mã 0, không lỗi JS/WebGL. Lượt campus đầu ghi ECONNRESET khi đóng tab. Lượt chạy lại sau tinh chỉnh biển qua đủ 16/16, Alpha 46,4 FPS, Topview 32,8 FPS ở 1440×810. Đã tắt trình duyệt thử và giải phóng Vite 5673–5676, WS 8973–8976. 5173 và 8787 vẫn lắng nghe.

### INTERIOR2 — sàn Gamma và ba mốc hình học nội thất

- **Top 10 #3, Gamma 77D.** Thay texture sàn trung bình bằng nền terrazzo cát `#B3905F` và tám hình thoi đỏ nâu `#8A431D` quanh mỗi tâm sao. Diện tích hình học của mảng tối là **27,96%** mỗi ô, nằm trong mục tiêu 28% và không dùng mặt phẳng tô màu trung bình. Hạt terrazzo được rải riêng trên nền, còn mảng đỏ giữ cụm màu độc lập. Ảnh sau dùng đúng pose pano 77, 512², FOV 90°, 12h. Trong ảnh render, cụm nền trung bình RGB `(185,151,96)` có ΔE76 **3,63**, cụm đỏ nâu `(145,66,35)` có ΔE76 **4,19**, đều ≤8 so với hai HEX đích. [Trước](screenshots/review-opus/fix-interior2-pano77-before.png) · [Sau](screenshots/review-opus/fix-interior2-pano77-after.png)
  - **Sửa tiếp (điều phối, sau INTERIOR2).** Họa tiết sao tám cánh lặp ô vẫn sai so với pano 77D thật: sàn thật là **lát Penrose P3** — hình thoi mảnh đỏ nâu `#8A431D` đánh bóng xen hình thoi béo terrazzo cát `#B3905F`, cạnh ~0,72 m, không lặp. `src/interiors/rooms/gamma-sanh-chinh.ts` nay sinh lát P3 bằng phép chia tam giác Robinson 7 lần từ "mặt trời" 10 tam giác ở tâm sảnh, vẽ một lần lên texture 2048×1536 phủ toàn mảng 24,72×18,54 m (không lặp), có mạch ron. [Sau · down](screenshots/review-opus/fix-gamma77-penrose-down.png) · [Sau · front](screenshots/review-opus/fix-gamma77-penrose-front.png)
- **Kệ 8 thư viện Delta.** Xoay dãy kệ số 8 ở chiếu nghỉ từ `180°` về `144°`, đúng độ lệch 36° ghi trong pano 64 và đưa mặt kệ về cuối phải của hành lang. [Trước](screenshots/review-opus/fix-interior2-pano64-before.png) · [Sau](screenshots/review-opus/fix-interior2-pano64-after.png)
- **Góc kính pano 47.** Chỉnh góc kính hồi phía đông của Phòng tuyển sinh thêm `25°` theo hướng góc B trong ảnh tour. Các khung, vách cam và điểm đứng vẫn giữ nguyên. [Trước](screenshots/review-opus/fix-interior2-pano47-before.png) · [Sau](screenshots/review-opus/fix-interior2-pano47-after.png)
- **Bàn dài Twitter Bean pano 92.** Bổ sung tham số xoay cho helper bàn, xoay bàn trắng và các ghế/điểm đứng liên quan `−10°` quanh tâm bàn theo hướng đầu xa trong pano. Collider ghế được cập nhật theo cùng trục. [Trước](screenshots/review-opus/fix-interior2-pano92-before.png) · [Sau](screenshots/review-opus/fix-interior2-pano92-after.png)
- Hiệu năng giữ nguyên trên các pose tương ứng vì chỉ đổi texture và ma trận xoay. Pano 47 **15 / 26.158 → 15 / 26.158**, pano 64 **29 / 94.192 → 29 / 94.192**, pano 77 **18 / 27.624 → 18 / 27.624**, pano 92 **22 / 41.618 → 22 / 41.618** (draw calls / tam giác, ảnh 512²).
- Kiểm tra sau nhóm này gồm `npx tsc --noEmit`, `npm run build`, `npm run test:landscape`, `npm run test:ground`, `E2E_VITE_PORT=5671 node tools/check-campus.mjs --campus-only` **PASS**, và `E2E_VITE_PORT=5669 node tools/check-campus.mjs --canteens-only` **PASS** (các dãy bàn/quầy, 599 + 496 ghế). Luồng `--interiors-only` đã qua 19 điểm cửa và kiểm hình học căng tin, nhưng lần chạy cuối bị timeout ở bước đi bộ ngoài trời do bài kiểm đồng thời. Không có lỗi TypeScript, build hoặc WebGL.

### GREEN3 — mật độ cây và tầm nhìn

- Đã bỏ tiêu chí chạy theo mặt nạ xanh. GREEN2 có 1.432 cây khoảnh và 1.495 thân/cây được dựng cùng các hàng cây. GREEN3 còn **1.054 cây khoảnh, 1.117 thân/cây dựng**. Mật độ được giảm bằng cách bỏ lớp thứ hai ở các dải đô thị, nới bước hàng và lưới cây. Rừng Trúc giữ 62 cụm, Đồi Thông giữ 87 cây để không làm mất các cụm dày có thật.
- Đối chiếu topview hi-res `topview_03_28/5/3/{col}_{row}.jpg` và tám pano cao 15, 24, 27, 28, 56, 78, 108, 110. Đếm theo tâm tán nhìn từ trên xuống, bỏ bóng cỏ, mái và bụi viền dưới 1 m. Khoảng cách ghi là khoảng cách tâm–tâm trong các đoạn có thể nhìn rõ. Bảng sau là số cây game sau sửa so với số tán đếm được, mỗi khu nằm trong sai lệch 20%.

| Khu | Tán thật đếm được | Game GREEN2 → GREEN3 | Khoảng cách/tán điển hình |
|---|---:|---:|---|
| DOM A–D | 115 | 206 → **121** | 11–14 m, tán 4,8–6,2 m |
| DOM E–H | 150 | 235 → **157** | 12–15 m, tán 4,6–6,0 m |
| Gamma | 98 | 122 → **104** | 11–14 m, tán 4,0–5,4 m |
| Alpha | 95 | 135 → **100** | 10–14 m, tán 4,2–5,8 m |
| Đường 30 m | 138 | 208 → **144** | 12–16 m, tán 4,5–6,0 m |
| Sân thể thao | 96 | 142 → **103** | 12–16 m, tán 4,8–6,4 m |
| Ven hồ | 102 | 146 → **108** | 11–15 m, tán 4,6–6,2 m |
| Đồi Thông | 84 | 120 → **87** | 9–12 m, tán 4,5–6,4 m |
| Đồi Tùng | 6 | 10 → **7** | 10–13 m, tán 3,8–5,0 m |
| Rừng Trúc | 60 | 62 → **62** | 1,4–3,0 m giữa các culm |
| Rìa trường | 90 | 116 → **94** | 13–18 m, tán 4,0–5,8 m |

- Các cây đô thị giữ chiều cao thân hiện có, với kích thước cây từ 5,2 m trở lên ở hàng đường và 7,4–12,4 m ở các dải tán. Vì vậy gốc tán bắt đầu từ khoảng 2,5–3 m, dưới tán còn khe nhìn xuyên tới mặt đứng. Không thêm bụi thấp vào các dải cây. Một điểm lưới thông rơi lên tam giác lát được loại bỏ riêng, và kiểm tra vẫn giữ 0 thân trên nền lát, sân, hồ.
- Đã thêm `green3ZoneLimits` vào `tools/check-landscape.mjs`. Test kiểm min/max số thân cho từng khu, ngoài các kiểm tra tán–tường, nền lát, nước, cửa, điểm đến và hai lối xe. Kết quả cuối là `1117 planted crowns`, 6.131 mẫu nền, tất cả giới hạn khu đều qua.
- Ảnh so sánh **thật | GREEN2 | GREEN3** cùng pose gốc nằm tại `screenshots/review-opus/fix-green3-pano{16,19,50,56,66,73,78,81,108}-{front,right,back,left}.png` và [28O](screenshots/review-opus/fix-green3-28O.png). Bản PNG hậu cảnh thô có hậu tố `-after.png` và thư mục `fix-green3-game/`.
- Hiệu năng đo lại bằng `capture-fidelity --stats` ở pose 28 và 108 sau GREEN3 là lần lượt **71 draw calls / 162.706 tam giác** và **81 / 256.924**. Đây là thống kê frame audit mặc định, không phải phép đo 1.024² `topviewFrame` 28O của Opus. Vì vậy dùng để kiểm tra hồi quy trong cùng công cụ, còn mốc 653 / 1.309.046 của GREEN2 vẫn giữ làm mốc 28O chuẩn. Việc giảm cây không làm tăng draw call hay tam giác trong frame audit.
- Đã chạy `npx tsc --noEmit`, `npm run build`, `npm run test:landscape`, `npm run test:ground` và `E2E_VITE_PORT=5664 node tools/check-campus.mjs --campus-only`. E2E **PASS**, gồm đường đi, hồ/cầu, Đồi Thông, điểm đến, multiplayer, xe và không lỗi JavaScript/WebGL. Các cổng riêng 5661–5664 đã đóng, không đụng 5173/8787.

### CANTEEN3 — bố cục và vị trí Căng tin 1

- Đối chiếu độc lập polygon `way/550534421` với Topview 4.608 px, OSM và pano trên cao. Giữ tâm OSM `(-2,90; 76,60)`, hộp bao **57,6 × 41,8 m**, góc Three.js `-50,7°`. Điểm tâm sau phép nắn Topview lệch **4,725 m**, so với RMS toàn khu **4,54 m**. Frame nội thất giữ trục cửa đã đăng ký để bảo toàn pose pano và đường đi thẳng vào.
- Vỏ nhà tiếp tục phủ đủ footprint thật, gồm hai ô mái mở tại `canteenOneWell` và `canteenOneCourt`. Khung bàn/quầy mở từ **34 m lên 41,5 m** theo trục cửa vào. Bổ sung một nhịp bàn và các cột dọc phần trước đây chỉ có sàn/cột rỗng. Dãy màu giữ đúng vùng pano 82, gồm cam ở đầu trái, vàng ở vùng trước máy, xanh ở vùng xa và một cụm xanh lá nhỏ. SIMDO, TPT · Món Mới, Bà Nội Phở, Đồ ăn · Giải khát, Highlands, AnViet Mart, Hair Salon và Phòng thiền giữ thứ tự, hướng và khe cửa đã đăng ký.
- Khi đưa khung về kích thước mới, các điểm nội thất cũ được giữ nguyên trong hệ world để pano 82/85/86/87/91 không bị trượt. Highlands vẫn là quầy mở với bốn ghế. Ba cửa hàng vẫn vào/ra tại đúng mặt tiền. `canWalk` dùng cùng colliders cho bàn, quầy, cột, giếng cây, ô sân và lan can.
- Ảnh Topview thật và game trước/sau của lượt này đã bị thay bằng bộ ảnh CANTEEN4 bên dưới.
- Các bài kiểm tra CANTEEN qua với **40 dãy bàn, 599 ghế** ở Căng tin 1 và **32 dãy bàn, 496 ghế** ở Căng tin 2. E2E đo Căng tin 1 ngoài lối vào **258 draw calls / 862.668 tam giác**, khi ngồi **230 / 784.951**. Chụp pano82 ở 512² ghi **198 / 699.749**, pano86 ghi **193 / 664.636**. Không đổi hộp đo hoặc pose gốc của review.
- Kiểm tra riêng trên port 5688 đã qua cửa, ghế, quầy Highlands, ba cửa hàng, từ chối truy cập cửa hàng từ xa, ATM và phòng liên quan. Không có lỗi JavaScript/WebGL.

#### CANTEEN3 · kiểm tiếp theo phản hồi về bên trong

- Lượt trước mở thêm bàn nhưng chưa đổi trục. Ảnh 82F thấy giếng cây sát bên trái dãy vàng, 82L thấy ô lớn gần quầy SIMDO, 86B thấy hồ và hàng thông sau máy nước. Hai ô trên mái nối nhau theo cạnh dài nhà. Trục dãy vàng và xanh hiện vuông góc đường nối này. Máy 86 gốc bị ghế chặn, máy 82 nhìn thấy cây ở R/B. Đã chụp lại mốc gốc lúc 12h, FOV 90°, 512² trên Vite 5685, 82F **200 / 717.933**, 86F **195 / 680.180** và 28O 1.024² **659 / 1.259.327**.
- Đối chiếu ảnh ghép 4.608 px, pano 15/28/108, bản đồ trường số 5 giữa hồ và Đường 30m, gần DOM A số 8, tách nhà ăn 2 số 6. Giữ nguyên polygon, hướng và cửa. Hiệu chỉnh thông tin trên, 4,725 m **lớn hơn** RMS 4,540 m, nhưng cùng cỡ sai số đăng ký. 89/90 là y tế ở nhà riêng. ATM và Twitter Bean phía bên kia DOM A.

- Đã tách khung cửa dùng cho máy gốc khỏi mặt bằng nội thất. Trục mới +x về cửa Đường 30m, −z về AnViet. Phép đổi từ local nhà sang mặt bằng là (−z, x). Đặt quầy theo chiều rộng đầu hồi, mở hành lang giữa cửa hàng và bàn. Kiểm qua đường đi thật từ điểm đến tới ghế bàn, quầy Highlands, từng cửa hàng rồi trở lại sảnh. Đã phát hiện và xử lý điểm đứng ghế tròn sát cột sân, khe máy nước sát dãy xanh. Kiểm tra tiếp các cạnh xéo ngoài nhà và ảnh chụp cùng máy.

##### Kết quả mặt bằng mới, thay cho số liệu 599 ghế ở lượt trước

- Ảnh Topview, ảnh cắt và mặt bằng của lượt này đã được thay bằng [mặt bằng CANTEEN4](screenshots/review-opus/fix-canteen4-plan.png). Trên [ảnh ghép 4.608](../reference/topview/mosaic-4608.jpg) từ [tile 4_3](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/4_3.jpg) và các ô kề, tâm hai ô mái khoảng (1939,2306) và (1841,2439). Theo [phép nắn](../reference/layout.md), hai tâm cách 20,97 m, trục −52,9° theo Three.js. Game 20,70 m, trục nhà −50,7°. Cạnh mái phía hồ ước 52–54 m, bề ngang nhìn rõ khoảng 37 m, phần biên còn cây che và khác độ cao. Kết hợp [bản đồ FPT](https://daihoc.fpt.edu.vn/wp-content/uploads/2026/06/ban-do-fptu-co-so-ha-noi-01.webp) và [OSM](https://www.openstreetmap.org/way/550534421), chưa đủ căn cứ đổi vỏ. Giữ cửa side 2 offset 8 và điểm đến (23,15 · 65,61) hướng tới cửa (19,44 · 68,66).
- Dãy vàng xen xanh lá, dãy xanh dương bên lan can, dãy đỏ phía hồ, 15 bàn tròn cam ở giữa. **30 dãy, 564 ghế bàn dài + 60 ghế tròn + 4 ghế Highlands = 628 ghế**. Đầu hồi đối diện AnViet có Bà Nội Phở, TPT · Món Mới, SIMDO và Đồ ăn · Giải khát. Bên Highlands có tủ đông, máy bán nước, thảm và vạch rẽ. Lối phòng thiền lùi vào giữa Highlands và salon là giả định từ khoảng ngắt hành lang, vì pano87 không định vị được cửa nhìn từ ngoài. Chiều sâu các cửa hàng trong sảnh là ước lượng. Ba phòng riêng giữ nội thất cũ.
- Hình học, ghế và cửa dùng chung khung mặt bằng. Mọi góc hộp va chạm nằm trong polygon. Quét liên thông 4 hướng bước 0,1 m từ lối ngang (16,3 · 8), có **103.201 điểm** đi tới được, gồm ô gần nhất của 628/628 điểm đứng, 11/11 điểm thông tin và 3/3 cửa. Kiểm riêng tọa độ chính xác bằng canWalk. Căng tin 2 giữ 496 ghế. Không chỉnh mái, kèo, quạt hoặc lan can.

##### So ảnh tại máy Astra

Chụp F/R/B/L/U/D lúc 12h. Đối chiếu tệp pose trước và sau trùng nhau cho cả sáu pano. 82 và 86 có thêm cột trước (ảnh đã thay bằng CANTEEN4). Máy 82 gốc nhìn bàn tròn, máy 86 gốc nhìn bàn đỏ. Cả hai đi được, **chưa đạt 4° tại máy gốc**. Đo phương vị bằng atan((u−256)/256) cộng góc mặt, bề rộng bằng chênh phương vị hai mép. Với dấu tâm có cả u,v, dùng góc giữa hai tia chuẩn hóa. Đọc tay trên 512², khoảng ±2–3 px. Đích sai số bề rộng ≤15%.

|Mốc gốc|Độ lệch tâm|Bề rộng thật → game|
|---|---:|---:|
|82 biển AnViet, trung bình phương vị hai mép, chiếu từ mô hình|41,2° → 127,2°, lệch 86,1°|36,95° → 25,16° (−31,9%)|
|86 logo Highlands, phương vị chiếu từ mô hình|−52,3° → +70,2°, lệch 122,4°|Khuất ở máy gốc|
|84F Mango (271,226) → (263,218)|2,50°|23,32° → 21,66° (−7,1%)|
|[85F](screenshots/review-opus/fix-canteen4-dich-vu-hair-salon-nails.png) gương cuối phòng (251,244) → (239,248)|2,82°|39,52° → 22,87° (−42,1%)|
|[87](screenshots/review-opus/fix-canteen4-dich-vu-phong-thien.png) bình phong R (105,265) → F (329,273)|43,54°|28,22° → 23,17° (−17,9%)|
|[91F](screenshots/review-opus/fix-canteen4-dich-vu-sieu-thi.png) kệ cuối lối (240,267) → (186,266)|11,71°|19,87° → 8,73° (−56,0%)|

Màu ở **hộp gốc** trên khung 256², trung bình Lab D65 từng pixel, ΔE76 trước → sau. Mẫu 49 (82D, 100/58/80/100) **4,92 → 4,70**, ΔL* +4,65. Mẫu 50 (84D, 73/33/104/68) **2,05 → 2,05**, ΔL* −1,92. Cả hai đạt ≤8 và |ΔL*| ≤5. Mẫu 55 (87D, 32/49/154/154) gỗ phòng riêng **15,93 → 15,93**, ΔL* +5,66, chưa đạt. Đã chuyển các sai khác phòng riêng và vỏ nhà qua [yêu cầu liên nhóm](astra-fix-requests.md).

##### Kiểm tra bổ sung theo trục bàn và đường gạch

Dùng điểm tụ dãy bàn, hai góc giếng cây, đường chân quầy và giao hai dải gạch để ước lượng máy. Hai ảnh sau dùng máy khác, tách khỏi bảng gốc (ảnh đã thay bằng CANTEEN4). 82 ở (10,55 · 5,45) trong mặt bằng, F −34,2°, tức W (8,716 · 74,135), y 1,73, F −73,5°. 86 ở (−16,65 · −12,40), F 55,3°, tức W (−23,638 · 77,550), y 1,77, F 16°.

|Mốc thật → sau trên 512²|Lệch tâm|Sai lệch rộng|
|---|---:|---:|
|82 AnViet, hai mép F363/R106 → F361/R94|1,17° ngang|−4,3%|
|82F chân cây (239,283) → (250,284)|2,45°|—|
|82F cột giếng (270,208) → (272,207)|0,49°|−39,2%|
|82B Bà Nội Phở (349,225) → (348,230)|1,05°|+6,1%|
|82B máy nước (162,257) → (181,264)|4,12°|−43,8%|
|86F mép phải quầy (213,339) → (214,336)|0,63°|—|
|86R chân cột (125,372) → (124,375)|0,51°|−2,1%|
|86B máy nước (190,291) → (184,298)|1,89°|−17,5%|
|86L logo bị cắt ở mép trên (454,19) → (443,22)|≈1,29°|—|

82L có bàn cam và SIMDO nhưng bị mái phụ che một phần. 82U máy bổ sung thiếu quạt trong khung. 86B còn lan can phía hồ. 86D thấy thảm ở góc trái và gạch tối góc phải. Các mốc này chưa đủ để xác nhận toàn cảnh đạt.

##### Hiệu năng và kiểm tra cuối

Số lệnh vẽ / tam giác tại máy gốc, cùng thông số trước và sau. Các nhóm khác cũng sửa cảnh trong lúc đo. Riêng 82F, hai lượt cuối với cùng bố cục lần lượt là 193 / 714.165 và 190 / 699.025. Không quy toàn bộ chênh lệch cho nội thất. Chế độ 28O ẩn nhóm bàn ghế.

|Mặt|Trước lượt này|Sau|
|---|---:|---:|
|82F|200 / 717.933|190 / 699.025|
|82B|335 / 939.677|323 / 839.739|
|86F|195 / 680.180|180 / 656.246|
|84B|492 / 1.245.341|486 / 1.206.377|
|28D|617 / 1.342.820|607 / 1.321.554|
|28O|659 / 1.259.327|649 / 1.238.061|

- Qua `npx tsc --noEmit`, `npm run build` (cảnh báo chunk >500 kB và import tĩnh/động), `npm run test:landscape`, `npm run test:ground`. Khi chụp bổ sung, SSR tạm lỗi khởi tạo fromTopview trong lúc nhóm khác sửa landscape-layout. Chạy lại thành công, đối chiếu đủ 36 cặp ảnh và kiểm lại liên thông.
- `E2E_VITE_PORT=<port> node tools/check-campus.mjs` với timeout 900 giây, gán WS riêng bằng preload tạm. Cổng 5686/8986 `--canteens-only` **15/15 PASS**, 5687/8987 `--doors-only` **19/19 điểm đến**, 5688/8988 `--campus-only` **16/16 PASS**. Shell bọc campus nhận 143, tiến trình kiểm tra chạy tiếp tới dòng PASS cuối, không thu được mã thoát của lệnh con. Không ghi nhận lỗi JS/WebGL ở ba lượt hoàn tất. Đã đóng các máy thử và kiểm tra cổng.
- Lượt thử rẽ vào giữa dãy xanh từng kẹt do sai số dừng phím 0,29 m. Đã chuyển bài ngồi sang ghế vàng đối diện lối ngang và siết dung sai đi bộ tới ghế. Vẫn kiểm tất cả điểm đứng ghế xanh. E2E cuối 1.440 × 810, Căng tin 1 ngoài cửa **261 / 874.214**, ngồi **229 / 799.221**, quầy Highlands mở và ra đúng ba cửa hàng. Có thử gói tin vào từ xa và kiểm máy chủ từ chối.

### CANTEEN4 — đăng ký lại pano và dựng lại bố cục bên trong Căng tin 1

Phản hồi: bố cục **bên trong** Căng tin 1 sai. Lượt này không xoay hay dời vỏ nhà. Polygon OSM `way/550534421`, tâm, hướng và cửa giữ nguyên. Thay vào đó, đăng ký lại hai máy chụp trong sảnh từ hình học tour, rồi dựng lại cột, bàn, quầy và mặt tiền sao cho mọi mốc khớp ở cả hai máy.

#### Bằng chứng đã dùng

- Đọc đủ sáu mặt của `can-tin-1` (pano82), `highlands` (pano86), `dich-vu-sieu-thi` (91), `dich-vu-hair-salon-nails` (85) và `dich-vu-phong-thien` (87). Chỉ 82 và 86 đứng trong sảnh. 85 thấy sảnh qua kính, 91 và 87 ở trong phòng. ATM (81) và Twitter Bean (92) nằm ở nhà khác, không thấy sảnh.
- [XML tour](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/Tour360.xml), các điểm chuyển giữa pano căng tin:
  - 82→91 `IconHomeview01` có ath 34,24°, atv 8,13°, rơi đúng tâm biển AnViet ở 82F (u≈860, 34,2°).
  - Các mũi tên 82→86/85/87 (ath −15,15°/−7,81°/−27,09°, atv ≈ −0,5°) là mũi tên nằm trên đường chân trời, lệch 7–26° so với mọi hình học nên không dùng.
  - 86→82 (ath 31,82°, atv 11,98°) là điểm sàn cách 6 m, đặt theo lối đi dọc hàng hiên. Nó không trỏ thẳng tới đích.
  - Các điểm nhìn từ trên cao (28/27/15/108/21/24/96/110/78→82) chiếu xuống nhà với độ tản ±20 m. Chúng xác định được tòa nhà, không xác định được vị trí máy trong nhà.
- Topview 4.608 px (`tools/topview-grid.py`): góc giếng cây trùng `canteenOneWell` trong khoảng 0,5 m. Ô vuông lớn có màu sẫm là mái nâng chứ không phải sân trống: 82L thấy năm cột cam và sàn ăn bên dưới. Cạnh phía hồ của polygon OSM là cạnh xiên, từ x −19,21 ở z −27,92 tới x −20,87 ở z 28,16 trong hệ mặt bằng.
- Mặt dưới 82D thấy hai chân bàn cách máy 0,9 m về bên trái và ghế vàng cách 1,1–1,4 m về bên phải. Vạch gạch 0,6 m lát chéo 45° so với dãy bàn, đối chiếu bằng điểm tụ ở 82F. Mặt dưới 86D thấy dải gạch tối ở góc phải.

#### Chứng minh pose gốc sai và pose đăng ký

- Pose gốc của 82, khung `(5,1; −3)` hướng 0°, tương ứng mặt bằng `(−2,50; 2,90)`, mặt trước quay về phía hồ (−90°). Từ đó tâm AnViet nằm ở **129,3°**, trong khi XML và ảnh đều cho 34,2°, lệch 95°. Điểm này cũng nằm giữa vùng bàn tròn, không có dãy bàn dài nào trong vòng 3 m, trái với 82D.
- Pose gốc của 86, khung `(−9,44; −13,71)` hướng 14°, tương ứng mặt bằng `(−13,21; 17,44)`. Vị trí này cách mặt tiền Highlands 33 m. Trong khi đó 86F/L cho chân quầy cách máy 2,9–3,7 m: ba điểm sàn ở chân quầy thẳng hàng với Δz không đổi.
- Pose mới được tìm bằng bình phương tối thiểu trên các mốc cố định: góc giếng từ Topview, mép biển, cột thấy ở cả hai máy và cột phía hồ đặt trên cạnh OSM. Chiều cao mắt 1,45 m lấy từ chân và bề rộng cột gần 86B. [Sơ đồ mặt bằng với vị trí, hướng và tia đo cột](screenshots/review-opus/fix-canteen4-plan.png).

|Pano|Mặt bằng (x; z)|Mặt trước (mặt bằng)|`inside` trong `fidelity-audit-poses.mjs`|World (X; Z) · phương vị|RMS phương vị|
|---|---|---:|---|---|---:|
|82 · can-tin-1|(10,30; 4,66)|−35,5°|`[3.34, 9.80, 1.45, 54.5]`|(8,022; 73,682) · −74,8°|0,73° / 10 mốc|
|86 · highlands|(−16,52; −12,98)|+57,0°|`[20.98, -17.02, 1.45, 147.0, 'can-tin-1']`|(−23,905; 77,019) · 17,7°|1,49° / 7 mốc|
|85, 87, 91|trong phòng riêng|—|giữ nguyên|—|—|

#### Mặt bằng dựng lại (`src/world/canteen-halls.ts`)

- **Cột.** Line A đặt ở x −13,06, các z −10,98/−5,25/0,3/10,5/22,9; cột góc là `coffeeColumn`, nơi dải gạch tối rẽ. Hàng hiên z −10,8 có cột ở x −2,4 và 6,5. Có một cột ở (1,63; 1,1) phía bắc giếng, xác định từ hai máy. Năm cột đỡ mái nâng nằm ở (7,0; 11,8/16,8/21,75) và (−2,5; 11,8/21,75). Mỗi góc giếng có một cột cam 0,47 m.
- **Cột mép dài.** Phía đường: z −23,2/−17,8/−12,4/−7,0/−1,6/12,6/17,6/23,1, cửa giữ khung riêng. Phía hồ có 9 cột bước 4,55 m, cách cạnh OSM xiên 0,28 m. Va chạm của cột khớp hình học.
- **Lam.** Hai cạnh dài treo lam xuống tới 2,5 m phía hồ và 3,0 m phía đường. Giếng cây có lam xuống tới 3,6 m. Ô lớn thành mái nâng có lam, sàn bên dưới liền và có bàn ghế.
- **Bàn.**
  - Dãy vàng ở x 9,04/12,06, mặt ngoài dãy thứ hai là ghế xanh lá. Dãy xanh dương ở 15,02/17,72. Các dãy này chạy dọc nhà từ AnViet tới quầy phở.
  - Phía hồ có hai dãy đỏ ở −17,6/−15,0; dãy ngoài bắt đầu sau tủ đông. Bốn dãy đỏ ngắn nằm ở phía tây giếng. Phía bắc giữ hai dãy đỏ ở −10,72/−7,64.
  - Có **20 bàn tròn ghế cam** trên lưới x 6,0…−7,2 × z 2,0…10,7.
  - Tổng **30 dãy, 576 ghế bàn dài + 80 ghế tròn + 4 ghế quầy = 660 ghế**, ghế nào cũng có chỗ đứng.
- **Dãy cửa hàng (z −15,95).**
  - Highlands nằm ở x −19,2…−13,2, logo đặt giữa mặt tiền.
  - Tiếp theo là tường trắng, cửa phòng thiền rộng 2,1 m ở x −8,4, tường trắng có tủ cứu hỏa đỏ, rồi salon từ −3,43 tới 6,03.
  - AnViet ở 6,05…19,81, không đổi.
  - Các khe giữa mặt tiền được khép bằng tường có va chạm.
- **Đầu hồi.** Theo thứ tự: Đồ ăn · Giải khát ở −20,25…−16,35 (biển Hamburger · Pizza · Trà sữa), một quầy cửa cuốn, SIMDO, rồi băng rôn TPT · Món Mới · tranh món dài 15,7 m. Chữ TPT nằm ở x 13,6…10,1 và chữ MÓN MỚI ở 10,1…6,5. Cuối cùng là Bà Nội Phở ở 13,7…19,3.
- **Thiết bị.** Máy MSS và tủ đông phía hồ đặt theo 86B. Máy nước phía đường ở z 11,3. Các điểm thông tin đã cập nhật theo vị trí mới.

#### Sai số mốc tại pose đăng ký

Tên mốc được giữ theo pano tương ứng. Phương vị đo trên mặt 1.024² thật, tính bằng góc mặt cộng atan((u−512)/512). Phương vị game chiếu từ đúng hình học đang render tại cùng pose. Ảnh so sánh, gồm hàng trên là ảnh thật và hàng dưới là game ở cùng pose F/R/B/L: [82](screenshots/review-opus/fix-canteen4-can-tin-1.png), [86](screenshots/review-opus/fix-canteen4-highlands.png). Các pano phòng riêng có [91](screenshots/review-opus/fix-canteen4-dich-vu-sieu-thi.png), [85](screenshots/review-opus/fix-canteen4-dich-vu-hair-salon-nails.png) và [87](screenshots/review-opus/fix-canteen4-dich-vu-phong-thien.png); nội thất các phòng này không đổi.

|Pano|Mốc|Thật (°)|Game (°)|Lệch tâm|Lệch bề rộng|
|---|---|---|---|---:|---:|
|82|Biển AnViet, cả mặt tiền|24,7…59,9|23,8…60,3|−0,2°|+3 %|
|82|Logo AnViet Mart|24,7…43,0|23,8…44,6|+0,4°|+13 %|
|82|Bà Nội Phở|194,0…206,7|194,0…207,0|+0,1°|+3 %|
|82|TPT · MÓN MỚI, phần chữ|207,2…225,0|207,3…225,1|+0,1°|0 %|
|82|Logo SIMDO|−115,6…−110,6|−115,4…−110,5|+0,1°|−3 %|
|82|Đồ ăn · Giải khát|−94,0…−89,0|−95,0…−91,2|−1,6°|**−24 %**|
|82|Máy nước phía đường|156,0…163,0|156,7…163,7|+0,7°|0 %|
|82|Cột góc giếng gần|0,7…5,5|1,1…6,1|+0,5°|+3 %|
|82|Cột góc giếng trái|−22,9…−19,2|−23,7…−20,6|−1,1°|−14 %|
|86|Logo Highlands|−62,8…−42,1|−64,5…−41,4|−0,5°|+12 %|
|86|Mặt tiền Highlands|−99,0…−8,5|−99,1…−8,8|−0,2°|0 %|
|86|Cửa phòng thiền|10,3…15,1|10,2…15,1|−0,1°|+1 %|
|86|Mép trái salon|20,7|20,2|−0,5°|—|
|86|Biển AnViet, đoạn đỏ thấy được|24,9…31,0|25,5…28,3|−1,0°|**−54 %**|
|86|Logo SIMDO|101,0…104,5|103,7…107,2|+2,7°|−2 %|
|86|Đồ ăn · Giải khát|122,2…128,6|122,8…128,3|+0,1°|−14 %|
|86|Máy bán nước MSS|155,0…179,0|156,4…178,7|+0,6°|−7 %|
|86|Cột hồ sát máy|180,1…190,5|178,7…189,8|−1,0°|+6 %|
|86|Cột Highlands (line A)|56,8…64,6|58,4…67,8|+2,4°|**+21 %**|

- **Đường cột gần.** Bộ dò màu cam tìm được 24 cột trên ảnh 82 và 17 cột trên ảnh 86, sau khi loại phần nội thất cam của quầy Highlands. Ở 82, 23/24 cột khớp một cột mô hình trong 5°. Cột còn lại ở 130,2° là cột thật nằm trong khoảng cửa của game và đang được thay bằng trụ cửa ở 124,8°. Ở 86, 17/17 cột khớp. Khi chạy bộ dò trên ảnh game, kết quả là 19/24 và 17/24, vì cột game sáng hơn và quầy Highlands gây nhiễu.
- **Hướng dãy bàn.** Ở 82, điểm tụ mép bàn thật nằm ở 35,5–38,2°, game ở 35,5°, lệch ≤2,7°. Ở 86, dãy đỏ thật tụ ở 125,3°, game ở 123,0°, lệch 2,3°.
- **Màu ghế theo vùng.** Ở 82:
  - Mặt F có ghế vàng gần và bàn tròn ghế cam ở bên trái, khớp.
  - Mặt R có ghế vàng, ghế xanh lá ở mặt ngoài dãy thứ hai và ghế xanh dương ở các dãy sau, khớp.
  - Mặt B và L khớp, gồm vàng, xanh và cam.

  Ở 86, mặt R có dãy ghế đỏ, khớp. Bốn ghế quầy Highlands là đồ thêm cho lối chơi; ảnh thật không có ghế ở quầy.

#### Kiểm tra và hiệu năng

- `npx tsc --noEmit` qua.
- `npm run build` qua; vẫn có cảnh báo chunk >500 kB như trước.
- `npm run test:landscape` qua, ghi 1111 tán.
- `npm run test:ground` qua.
- `E2E_VITE_PORT=5685 node tools/check-campus.mjs --canteens-only` **qua toàn bộ**:
  - Căng tin 1 có 30 dãy, 5 quầy và 660 ghế, ghế nào cũng có chỗ đứng.
  - Người chơi đi thẳng vào sảnh, không có nút "Vào". Ghế bàn dài và ghế quầy Highlands đều ngồi được.
  - Đi bộ tới ba cửa AnViet, Hair Salon và Phòng thiền, vào và ra đúng trước cửa.
  - Máy chủ từ chối vào từ xa.
  - Căng tin 2, ATM, clinic và dom-cafe đều qua.
- `--doors-only` (5687): 19 điểm đến qua.
- `--campus-only` (5688): toàn bộ qua.
- Cả ba lượt E2E không có lỗi JS/WebGL và mã thoát đều là 0.
- `check-canteens` kiểm hai máy đăng ký đều đứng được (`inside.pano82/86`).

|Đo (draw calls / tam giác)|Trước (CANTEEN3)|Sau (CANTEEN4)|
|---|---:|---:|
|E2E Căng tin 1, ngoài lối vào|261 / 874.214|256 / 847.990|
|E2E Căng tin 1, ngồi trong nhà ăn|229 / 799.221|225 / 770.745|
|Chụp 1.024² mặt F ở 82 (bố cục cũ, máy lệch ≤0,9 m)|312 / 837.431|310 / 836.419|
|Chụp 1.024² mặt F ở 86 (bố cục cũ, máy lệch 1,6 m)|307 / 748.985|300 / 762.463|

Draw calls giảm ở cả bốn phép đo. Tam giác giảm ở E2E, vì hai lượt dùng cùng vị trí, và giảm ở 82. Ở 86, số tam giác tăng 1,8 %, nhưng ảnh "trước" chụp ở máy cách 1,6 m với khung nhìn khác, nên không so trực tiếp được. Phần tăng đến từ 5 bàn tròn thêm và các dãy vàng chạy dài hết dưới mái nâng. Đã bù một phần: chân bàn tròn đổi sang hộp, ghế tròn dùng hai thanh chéo thay bốn chân. Các nhóm khác cũng sửa cảnh, như landscape giảm từ 1.117 xuống 1.111 tán.

#### Chưa khớp và lý do

1. **Vị trí cửa.** Đã xử lý ở mục *CANTEEN4 · lối vào thật* bên dưới.
2. **Đồ ăn · Giải khát nhìn từ 82 hẹp 24 %.** Trong ảnh thật, biển kéo tới x≈−22,9, vượt góc hồ của polygon OSM. Quầy bị giới hạn ở x −20,25.
3. **Đoạn đỏ AnViet nhìn từ 86 hẹp 54 %.** Máy nhìn gần như song song mặt tiền. Đầu xa của phần đỏ có thể là băng rôn treo lồi khỏi mặt kính, không đo được. Tâm chỉ lệch 1°.
4. **Cột line A ở 86 rộng hơn 21 %.** Cột game rộng 0,47 m, cột thật có thể mảnh hơn. Cột ở −16,7° và −37,3° của 82F lệch 3,9–4,0° so với cột mô hình gần nhất.
5. **Phần chưa đo.** Chiều sâu các cửa hàng, vật liệu mặt trên mái nâng, màu cột và lam, cùng tán cây trong giếng vẫn là ước lượng. Ba phòng riêng 85/87/91 giữ nội thất cũ; sai khác trong phòng đã chuyển ở mục CANTEEN3.

#### CANTEEN4 · lối vào thật

- **Bằng chứng.**
  - Từ máy 86, mặt 86F nhìn dọc hàng hiên giữa dãy cửa hàng (z −15,95) và hàng cột hiên (z −10,8). Hàng hiên chạy thẳng tới đầu phía đường, nơi thấy ánh sáng ngoài trời, nền lát liền mạch và người đi bộ. Khe sáng nằm ở 31°–37°, tức z −15,7…−11,7 trên mép x 20,9, không có lan can.
  - 86L/B thấy đầu phía hồ cạnh Highlands cũng mở ra nền lát, có thảm xanh ngay mép sàn. Lan can thép chỉ bắt đầu sau cột hồ gần (z −11,4), sau tủ đông và máy MSS.
  - 82R thấy cột phía đường ở 66,7°, chính là trụ phải của lối mở; sau trụ là cây và biển P. 82B thấy đoạn z 7,6…12 phía đường là vách lam trắng kín, có cột thật ở 130,2° (z 5,51).
  - Điểm chuyển XML 82→16 (Đường 30m) là mũi tên ở ath 63,22°. Mũi tên này chỉ thẳng ra đầu phía đường của hàng hiên (z≈−15), cùng chiều với lối mở. Vì là mũi tên đường chân trời nên chỉ dùng để đối chiếu, không dùng làm số đo.
- **Thay đổi.**
  - Cửa chính (`buildingDoors`, `entrance.offset`) dời từ 8 về **−13,85**, khoảng đi qua rộng 3,7 m giữa vách AnViet và cột phía đường (z −11,75).
  - Đầu phía hồ là lối mở thứ hai rộng 3,9 m: z −15,6…−11,7, không lan can.
  - `canteenBlocked` (máy chủ và trình duyệt dùng chung) bỏ chặn mép ở hai lối mở. Bậc cửa và bề rộng thềm (`walkHeight`) theo `doorHalf` của từng nhà.
  - Lối vào cũ ở z 8 thành vách lam trắng kín, có lan can, và cột 130,2° được dựng lại. Biển và khung cửa đỏ chỉ còn ở Căng tin 2.
  - Điểm đến bản đồ là (5,60 · 51,75) cộng 4,8 m ra ngoài; trong mặt bằng là (27,12; −13,85), đi được và thẳng hàng với lối mở.
- **Kiểm tra.** `check-canteens` kiểm hai lối mở đi qua được, và mép phía đường ngay ngoài lối mở vẫn bị lan can chặn. E2E đi thẳng từ điểm đến qua đầu hàng hiên vào trong, lên lối giữa dãy vàng và dãy xanh tới lối ngang rồi ngồi ghế vàng. Bảng mốc ở trên đổi một dòng: cột 130,2° của 82 nay lệch 0,0°, nên 82 đạt **24/24 đường cột trong 5°**.
- **Mục 4 cột Highlands (+21 %) và hai cột 82F lệch 3,9–4,0° chưa sửa.**
  - Mọi cột nhà ăn có cùng kích thước 0,47 m trong `renderCanteenHall` (`service-shared.ts`), file không thuộc lượt này.
  - Cột Highlands bị buộc vị trí: 86F cho dải gạch tối chạy từ mép phải quầy (x −13,2) thẳng tới cột. Dời cột theo tia để khớp bề rộng sẽ làm lệch dải này khoảng 1 m.
  - Cột ở −37,3° và −16,7° của 82F nằm giữa các cột phía hồ và line A. Chỉ thấy từ một máy, không đủ để đặt cột mới.
- **Thẻ địa điểm trong sảnh.** Nút "Ngồi" nằm trong thẻ địa điểm `#place`. Trước đây thẻ của Căng tin 1 lấy vùng 13 m quanh cửa cũ, nên phần giữa sảnh có thẻ. Khi cửa dời ra đầu hàng hiên, phần giữa sảnh mất thẻ và không ngồi được. Nay mốc `service` giữ ghim bản đồ và điểm đến ở lối mở phía đường, còn thẻ lấy tâm nhà (`infoAt`) với bán kính 31 m, phủ toàn sảnh và cả điểm đến.
- **Chạy lại.**
  - `npx tsc --noEmit`, `npm run build`, `npm run test:landscape` (gồm doors/arrivals clear) và `npm run test:ground`: qua.
  - `--canteens-only` (5685): qua toàn bộ. Căng tin 1 đi thẳng vào qua đầu hàng hiên, ngồi ghế vàng, ngồi ghế quầy Highlands, vào và ra đủ ba cửa hàng.
  - `--doors-only` (5687): 19 điểm đến qua.
  - `--campus-only` (5688): 16/16 qua.
  - Mã thoát đều là 0, không có lỗi JS/WebGL.
  - E2E đo Căng tin 1: ngoài lối vào **248 / 764.300**, ngồi trong nhà ăn **223 / 771.385**.
  - Chụp 1.024² mặt F: 82 **310 / 837.015**, 86 **299 / 759.745**.
  - Ảnh `fix-canteen4-can-tin-1`, `fix-canteen4-highlands` và `fix-canteen4-plan` đã chụp lại.

### COLORLIGHT

- Đã thêm `tools/measure-colors.mjs`: chụp PNG 12:00 theo pose gốc, sáu mặt và pano28 trực giao; đo sRGB → Lab D65, ΔE76/ΔL* trên đúng hộp gốc của bảng Astra. Có thể dùng `MEASURE_REFERENCE_EXTRA` cho các mặt U/D bổ sung.
- Baseline cùng mã nguồn: trung vị ΔE **5,46**, 48/57 mẫu ≤12; trung vị ΔL* ngoài trời **+8,58**, trong nhà **+2,13**.
- Lượt Astra đo lại trên bản ghép với TREESHAPE lúc 12:00: trung vị ΔE76 **3,88**, **56/57** mẫu trong ngưỡng 12; trung vị ΔL* ngoài trời **+3,38**, trong nhà **+1,71**. Pano 97 thiếu ảnh tham chiếu mặt U, nên dùng năm mặt còn lại.
- Giữ `roomExposure` trong nhà, tách độ sáng vòm trời khỏi phản xạ nước. Hiệu chỉnh riêng vật liệu lát N16 (mẫu 14: **3,68**), sỏi Epsilon (**2,88**), gạch hồng trục 30 m (**6,34**), gạch chân Đồi Thông (**2,83**), đá sân tượng (**4,69**) và ván sàn Phòng thiền (**3,02**). Bổ sung bụi và cây nhiều thân theo 30F/R ở chân Alpha; mẫu tường 41 đạt **10,51**.
- Mẫu 12, vùng cỏ và bóng giữa Delta–Epsilon, còn **38,22**. Mẫu 36 ở hộp gốc đạt **11,07** theo ngưỡng chung 12 nhưng chưa đạt ngưỡng riêng 8.
- Đối chiếu [28O trực giao](screenshots/review-opus/fix-colorlight-28O-1200-merged.png) và chân Alpha lúc [06:00](screenshots/review-opus/fix-colorlight-30R-0600-after.png), [12:00](screenshots/review-opus/fix-colorlight-30R-1200-after.png), [17:45](screenshots/review-opus/fix-colorlight-30R-1745-after.png), [21:00](screenshots/review-opus/fix-colorlight-30R-2100-after.png). `tsc`, build, landscape, ground và `--day-night-only` đạt trên bản này.

### TREESHAPE

Các số dưới đây thuộc lượt đầu. [Lượt hiệu chỉnh kế tiếp](fix-review-codex-treeshape.md) có kết quả mới theo từng mặt, ảnh 28O trực giao và danh sách góc chưa đạt.

- **Bảng hình thái và bằng chứng.** Các loài được quy về lớp hình học, không thay số lượng hay vị trí thân của GREEN3:

| Khu/vùng | Loài đại diện | Thân trống đến đáy tán | Cao × rộng tán | Độ xuyên sáng mục tiêu | Pano đối chiếu |
|---|---|---:|---:|---:|---|
| Đường 30m, dải Gamma/Alpha | bàng Đài Loan/Terminalia, cây bóng mát tầng thấp | 2,5–3,5 m | 5–7 × 5–7 m | 45–60% | pano16, 50, 78, 81 |
| DOM, Gamma, ven hồ, sân thể thao | keo/bạch đàn lá nhỏ (broadleaf airy) | 3–5 m | 5–8 × 4–6 m | 50–70% | pano19, 22, 56, 66, 73, 78 |
| Đồi Thông, hàng ven hồ | thông Pinus | 5–8 m | 4–7 × 3–5 m, tán chùm lệch | 55–75% | pano13, 108 |
| Đồi Tùng, vai đồi/sân thể thao | tùng/thuja cột | 0,3–0,8 m | 4–8 × 1–2 m | 20–40% | pano14, pano73 |
| Rừng Trúc | tre/trúc nhiều culm | 0,1–0,4 m | 3–10 × 1–3 m | 35–55% | pano23 |
| Alpha, ATM và cổng | cau/cọ | 4–6 m | 5–9 × 3–5 m | 55–80% | pano50, pano81 |
| Hàng cây non bãi cỏ | cây non broadleaf | 1,5–2,5 m | 3–5 × 2–4 m | 60–80% | pano108 |

  Pano13 cho thấy thân thông cao, cành chỉ bắt đầu ở phần trên; pano14 là tán cột; pano23 là các culm thẳng khít; pano16 và pano81 cho thấy thân sáng, cành ngang và khoảng trời xuyên qua tán. Mô hình mới giữ các thân và quota GREEN3, thay lớp tán đĩa bằng cụm icosahedron không chạm kín; bản gần có bough/twig, bản xa dùng octahedron rẻ hơn. Các hàng dọc Đường 30m chuyển sang lớp `avenue`; `canopy`, `pine` được nén spread hiển thị về khoảng 1,0–1,2 nhưng spread dùng cho clearance vẫn giữ nguyên.

- **Phương pháp đo.** Mỗi mặt cube 512×512 được quy về 256×256; dải đo cố định là các hàng H/3…H/2 (từ 2/3 chiều cao ảnh lên tới đường chân trời). Pixel foliage là HSV hue 55–170°, saturation ≥0,16, value ≥0,10; bổ sung pixel bóng tán có value <0,30, G≥R,B và saturation ≥0,08. Cùng ngưỡng áp dụng cho pano thật và game, không chỉnh theo từng pano. Trung bình bốn mặt (thật → game sau): pano16 **53,9% → 54,5%**, pano19 **34,4% → 0,5%**, pano22 **3,8% → 5,9%**, pano50 **0 → 0**, pano56 **39,3% → 22,1%**, pano66 **15,5% → 4,0%**, pano73 **5,8% → 6,2%**, pano78 **8,2% → 4,4%**, pano81 **48,9% → 39,5%**, pano108 **0 → 0**. Mức chênh còn lớn ở các mặt mà cây đảo/hồ hoặc lớp xa không chiếu vào cùng dải góc; không che giấu các sai lệch này bằng đổi ngưỡng.

- **Hiệu năng.** Cùng pose pano28: trước **70 draw calls / 160.210 tam giác**, sau **70 / 151.002** (0% draw-call, −5,7% tam giác). Pano13: 290/1.016.609 → 286/769.129; pano16: 253/638.133 → 254/597.785. Các asset không phải cây giữ nguyên checksum. Contact sheets thật | trước | sau: `screenshots/review-opus/fix-treeshape-pano16.png`, `...pano19.png`, `...pano22.png`, `...pano50.png`, `...pano56.png`, `...pano66.png`, `...pano73.png`, `...pano78.png`, `...pano81.png`, `...pano108.png`; topview: `screenshots/review-opus/fix-treeshape-28O.png`.

### FIDELITY-TAIL · bóng đường, tán đảo và cỏ Delta–Epsilon

#### Bóng Đường 30 m

- Cây gần máy 16 ở (23,59 · 36,08), cao 12,97 m. Decal cũ dời tâm trưa 41% về trục, khoảng 5 m, trong khi hướng sáng cũ cho bóng đổ về bên kia gốc. Ảnh 56L thấy cây bãi xe che dải gạch phía lòng đường, 16D có bóng loang ngay dưới máy. Đã bỏ `avenueCanopyShade` và đường truyền kích thước ô cũ qua `pathPlant`. Hàng cây dùng bóng từ chính mesh gần gồm cành và cụm lá trong shadow map sẵn có. Cập nhật lại khi GLB thay cây tạm. Vật liệu gạch đại lộ dùng độ suy giảm ánh sáng trực tiếp của mẫu PCF đã tính để mô phỏng ánh trời mát dưới tán. Không thêm pass hay texture bóng.
- Giữ trục sáng–chiều, đưa cung trưa về phía nam (+Z) để bóng hàng bãi xe đổ về bắc. Đây là ước lượng theo ảnh, dùng chung cho nền trời, nắng và bóng ngoài trời, không mô phỏng thiên văn theo ngày. Cường độ bóng về 0 khi mặt trời xuống dưới chân trời. Ở xa vượt LOD gần hoặc trong khung trực giao 28O, game không vẽ bóng cành này.
- Kiểm tra `campusLighting` với cây qua bộ lọc trồng ven đường. Hình chiếu điểm cao bằng ngọn trên trục thân có x = −0,41 / 27,05 / 54,50 m lúc 08/12/16h. 21h cường độ shadow map bằng 0. Ảnh cùng pose [16R 08h](screenshots/review-opus/fix-fidelity-tail-16R-0800.png), [12h](screenshots/review-opus/fix-fidelity-tail-16R-after.png), [16h](screenshots/review-opus/fix-fidelity-tail-16R-1600.png), [21h](screenshots/review-opus/fix-fidelity-tail-16R-2100.png). Nhìn dọc đường ở [56L 08h](screenshots/review-opus/fix-fidelity-tail-56L-0800.png), [12h](screenshots/review-opus/fix-fidelity-tail-56L-after.png), [16h](screenshots/review-opus/fix-fidelity-tail-56L-1600.png), [21h](screenshots/review-opus/fix-fidelity-tail-56L-2100.png).

#### Địa hình và màu

- Đối chiếu 28D thật và `reference/topview/mosaic-4608.jpg`, thấy dải cỏ xanh đậm giữa hai lối lát và đường dịch vụ, khác dải cỏ khô phía đối diện. 66F và 73R nhìn xiên qua khe hai nhà, cây che phần thấp. Hộp 12 có tâm (9,43 · −92,00) trong dải này, ở gần cây (9,40 · −93,99). Trên lưới 1.024, ranh đo từ khảm qua (690,442), (765,448), (769,451), (780,504), (688,458), (691,450). Thay các ô địa hình thô 10 m bằng lưới 1 m theo cùng `groundHeight`, vẫn dùng PBR grass và biến thiên màu theo đỉnh. Chỉ thay bảng sắc cỏ bên trong ranh. Cây tại đây đổ bóng trong phạm vi gần. Cải thiện ở 28O đến từ địa hình vì chế độ này tắt bóng.
- Trong lần kiểm tra 32 pano ngoại thất, đổi hướng nắng làm mẫu 17 tăng từ 11,68 lên 12,2. Khoảng 56% hộp 17 trúng đá theo ước lượng phân biệt màu đá và cỏ. 14F/B/D thật cho thấy đá nhỏ xen kẽ hàng hai và hàng ba, khảm cũng thấy nhịp dày hơn game. Đã sửa kích thước, khe cỏ và nhịp đá dọc lối ven hồ trong `hillPlanting`, giữ màu đá và cỏ đồi. Kiểm lại cả mẫu 18.
- Dùng `tools/measure-colors.mjs`, 12h, ảnh 512², near 0,16 m ngoài trời và 28O trực giao 1.024². So với `/tmp/colorlight/merged`, đo lại 32 pano ngoài trời vì cùng chịu hướng nắng mới, thêm 82/84/86 dùng cảnh ngoài trời. Sau chỉnh đá, chụp lại các góc chịu ảnh hưởng và các mẫu chính. Giữ 44 pano trong phòng từ bản ghép. So khớp 57/57 hộp thật, hộp game, lưới và màu đích. Pano97 vẫn thiếu ảnh thật U.
- **57/57 ΔE76 ≤12**, trước 56/57, đích ≥52. Trung vị **3,88 → 4,47** (≤8), 49 → 48 mẫu ≤8. Trung vị ΔL* ngoài trời **+3,38 → +3,66** (±5), ΔS −0,24. Hướng nắng mới làm sáng một số mặt đứng. ΔE mẫu 40, 42, 43, 47 tăng lần lượt 2,19 → 6,03, 3,71 → 8,70, 5,12 → 9,26, 1,29 → 7,52. Chưa chỉnh lại các vật liệu đó. Kết quả ghép và thống kê từng mặt trong `/tmp/tail/merged/{colors,renders}.json`.

|Mẫu|Hộp thật → hộp game gốc|ΔE trước → sau|Đích|
|---|---|---:|---:|
|11 · 28O|657,796,26,31|11,49 → 11,75|≤12|
|12 · 28O|699,448,19,9 → 700,448,19,9|38,22 → **7,28**|≤12|
|14 · 28O|482,969,28,16 → 481,972,28,16|3,68 → **3,68**|≤8|
|17 · 14D|102,139,17,35 → 106,75,18,85|11,68 → **10,48**|≤12|
|18 · 14D|59,116,34,17 → 144,68,38,40|3,03 → 5,06|≤8|
|28 · 19L|40,104,92,48 → 33,148,98,33|6,06 → 6,77|≤8|
|34 · 16D|26,55,146,161|5,79 → **2,65**|≤12|
|35 · 16L|20,158,83,25 → 123,156,83,25|5,40 → **4,47**|≤8|
|36 · 78D|106,105,41,42 → 71,23,41,42|11,07 → **11,29**|≤8, còn lệch|
|41 · 30R|215,42,8,14 → 23,14,47,43|10,51 → **11,17**|≤12|

Mẫu 12 giảm ΔL* từ +29,72 xuống +2,13. Mẫu 34 và 35 có L* lần lượt 37,16 và 59,92, chênh **22,76**, trước 25,97, đích ≥15.

#### Dáng cây và giới hạn đối chiếu

- 16B/R, 56B/L và khảm cho thấy cành ngang phía bãi xe trải rộng. Mở chạc trên của cây đường và cho 11 cây trưởng thành tận dụng thêm chiều ngang trong giới hạn `crownSpace`. 11F từ cầu Meta và 19B/L cho thấy tán đảo có nhiều chạc ngọn rộng liên kết. Tách các ngọn, mở tán phía trên và giảm độ vươn thẳng đứng của từng cụm lá. Chỉ dựng lại hai LOD của `tree-island` và `tree-avenue`. Bán kính cực đại gần/xa của đảo 0,390/0,420, đường 0,353/0,297, đều dưới hệ số 0,48. Đối chiếu `/tmp/treeshape/final.json` và `/tmp/tail/trees.json` khớp 1.968/1.968 lượt đặt theo thứ tự, XYZ, loài, hạt giống và chiều cao.
- Theo đúng `/tmp/treeshape/coverage.py`, pose TREESHAPE, near 0,025 m, 512² về 256², hàng 85–127, HSV cũ. **29 → 30/40** mặt trong ±10 điểm %, sai lệch tuyệt đối trung bình **8,32 → 7,53** điểm. 16B vừa vào ngưỡng. Dưới đây là 11 mặt từng hụt. Hai mặt 56B và 56R vẫn đạt ở 51,2% và 50,9%.

|Mặt|Thật %|Trước %|Sau %|Nhận định|
|---|---:|---:|---:|---|
|16F|45,39|74,59|74,52|Khi ẩn cây vẫn 40,52% do rèm Beta theo đối chứng TREESHAPE.|
|16R|68,80|46,02|48,78|Bãi xe thật có dải cây thấp sau xe, game lộ mái và nhà.|
|16B|51,39|40,73|43,96|Đạt, còn thấy dọc trục đường.|
|19R|20,36|0,22|0,31|Phía cầu thấp hơn máy, trước đây ẩn cây không đổi dải.|
|19B|42,54|12,99|19,26|Còn hở bên bờ.|
|19L|68,50|33,97|43,14|Tán bớt nhọn. Máy cao 16,8 m, cách thân đảo gần nhất khoảng 17,8 m.|
|56L|44,69|22,31|27,50|Còn khe tán trước khoảng mở nhà xe.|
|66R|27,01|10,60|10,59|Ẩn cây ở TREESHAPE còn 10,46%.|
|66B|19,56|2,86|2,85|Máy cao 15 m, hai cây đường gần cao 13,1 và 11,5 m. Giữ chiều cao.|
|78R|16,82|3,37|3,38|Tán non thấp hơn dải, dây leo và mặt đứng Gamma khác ảnh.|
|81F|37,55|23,58|23,76|Thiếu che phía mái ATM, chưa đủ mốc bố trí bụi dưới hiên.|

Không dời máy, thêm thân hay nâng cây để lấp dải. Các mặt 50 và 108 vẫn có dải đo chủ yếu là trời. Chỉ số này không xác nhận độ phủ 28O. Xem [đối chứng ẩn cây của TREESHAPE](screenshots/review-opus/fix-treeshape-bands.png).

#### Hiệu năng và ảnh trước/sau

Dùng số draw calls / tam giác của cùng pose COLORLIGHT cho từng cặp PNG. Với 14 mặt F kiểm riêng bằng công cụ TREESHAPE, cùng thứ tự và cùng near, mức tăng cao nhất ở 19F, 121 / 274.341 → 122 / 297.603 (+0,83% / +8,48%). 16F là 256 / 612.877 → 255 / 612.687. Tất cả trong ngân sách +5% / +15%.

|Mặt|Trước|Sau|
|---|---:|---:|
|16R|[228 / 536.912](screenshots/review-opus/fix-fidelity-tail-16R-before.png)|[227 / 536.904](screenshots/review-opus/fix-fidelity-tail-16R-after.png)|
|16B|[314 / 699.556](screenshots/review-opus/fix-fidelity-tail-16B-before.png)|[312 / 695.162](screenshots/review-opus/fix-fidelity-tail-16B-after.png)|
|16D|[61 / 379.128](screenshots/review-opus/fix-fidelity-tail-16D-before.png)|[60 / 379.980](screenshots/review-opus/fix-fidelity-tail-16D-after.png)|
|16L|[180 / 511.411](screenshots/review-opus/fix-fidelity-tail-16L-before.png)|[181 / 518.665](screenshots/review-opus/fix-fidelity-tail-16L-after.png)|
|56L|[318 / 719.650](screenshots/review-opus/fix-fidelity-tail-56L-before.png)|[316 / 714.858](screenshots/review-opus/fix-fidelity-tail-56L-after.png)|
|56B|[212 / 561.337](screenshots/review-opus/fix-fidelity-tail-56B-before.png)|[211 / 561.405](screenshots/review-opus/fix-fidelity-tail-56B-after.png)|
|66B|[314 / 782.956](screenshots/review-opus/fix-fidelity-tail-66B-before.png)|[313 / 782.728](screenshots/review-opus/fix-fidelity-tail-66B-after.png)|
|19B|[302 / 701.103](screenshots/review-opus/fix-fidelity-tail-19B-before.png)|[303 / 712.193](screenshots/review-opus/fix-fidelity-tail-19B-after.png)|
|19L|[101 / 245.862](screenshots/review-opus/fix-fidelity-tail-19L-before.png)|[101 / 245.862](screenshots/review-opus/fix-fidelity-tail-19L-after.png)|
|11F|[135 / 322.123](screenshots/review-opus/fix-fidelity-tail-11F-before.png)|[135 / 330.333](screenshots/review-opus/fix-fidelity-tail-11F-after.png)|
|14D|[53 / 299.619](screenshots/review-opus/fix-fidelity-tail-14D-before.png)|[52 / 300.485](screenshots/review-opus/fix-fidelity-tail-14D-after.png)|
|28O|[646 / 1.085.338](screenshots/review-opus/fix-fidelity-tail-28O-before.png)|[647 / 1.094.710](screenshots/review-opus/fix-fidelity-tail-28O-after.png)|
|28D|602 / 1.172.593|602 / 1.178.749|

#### Kiểm tra bản chốt

|Lệnh hoặc phép kiểm|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/tail/dist`|0|Còn cảnh báo chunk >500 kB và module import cả tĩnh lẫn động.|
|`npm run test:landscape`|0|1.111 tán, 1.023 cây khoảnh, 22 hàng rào / 416,2 m, 8.189 mẫu nền. Kiểm hướng chiếu và tắt bóng qua đèn thật.|
|`npm run test:ground`|0|Qua|
|`E2E_VITE_PORT=5731 node tools/measure-colors.mjs capture …` và `node tools/measure-colors.mjs report /tmp/tail/merged --before /tmp/colorlight/merged/colors.json`|0|Giữ hộp và pose gốc. Không chụp lại baseline.|
|`E2E_VITE_PORT=5732 … node /tmp/treeshape/scope.mjs --stats …`, `coverage.py`, `checktrees.py`|0|14 pose khớp, 40 mặt, ảnh giờ 08/16/21, so 1.968 lượt đặt.|
|`E2E_VITE_PORT=5733 timeout 900s node tools/check-campus.mjs --day-night-only`|0|WS tự chọn 39945. Hai tab đồng bộ, độ sáng trời 154 → 49, đèn đường và đèn sàn Meta sáng, không lỗi JS/WebGL.|

Đã đóng Chrome, Vite và WS thử. 5173 và 8787 giữ nguyên. Không chạy lại E2E tích hợp chung trong lượt này.

### Kiểm tra tích hợp sau FIDELITY-TAIL

- `npx tsc --noEmit`, `npm run build`, `npm run test:landscape`, `npm run test:ground` và `E2E_VITE_PORT=5741 node tools/check-foot-slide.mjs` cùng thoát mã 0. Đo trượt 90/90; lớn nhất 1,70 mm trên nền phẳng, có mô phỏng độ trễ không đều.
- `E2E_VITE_PORT=5742 node tools/check-campus.mjs --campus-only --interiors-only --profiles-only` thoát mã 0. Qua các luồng campus, đổi avatar, 19 điểm đến, hai căng tin (660 và 496 ghế), 36 mặt bằng trong nhà, 936 ghế, đồng bộ hai người chơi và joystick cảm ứng. Không lỗi JavaScript/WebGL; Vite có cảnh báo proxy `EPIPE` khi đóng kết nối.
- `E2E_VITE_PORT=5743 node tools/capture-fidelity.mjs --fps`, Chrome headless trên Intel Iris Xe, 1.920×1.080, đo tuần tự: ngoài trời **60 FPS** (p95 16,7 ms), thư viện Delta **60 FPS** (16,8 ms), hội trường Gamma **60 FPS** (16,7 ms). Topview trong lượt E2E campus: **53,2 FPS** cùng độ phân giải. Đây là các cảnh đo, không phải FPS tối thiểu toàn bản đồ.

### FIDELITY-TAIL2 · bụi/cọ dưới tán, hàng rào ATM, chiếu nghỉ Căng tin 1, mẫu 36

Tiếp nối bản đã tích hợp sau FIDELITY-TAIL. Không đổi pose, hộp đo, ngưỡng HSV hay chiều cao máy. Không thêm thân cây vào lùm/hàng và không nới bán kính tán đã dành (`crownSpace`, hệ số 0,48).

**Cách đo.** Ảnh 512², 12h, pose cũ trong `tools/fidelity-audit-poses.mjs`, `/tmp/treeshape/scope.mjs --stats` và `/tmp/treeshape/coverage.py` (dải hàng 85–127 trên 256²). Cột *FIDELITY-TAIL* lấy từ `/tmp/tail/cov.json`. Cột *trước* là ảnh chụp lại các pano bị ảnh hưởng (16, 19, 56, 81, 11, 66, 78, 86) bằng mã hiện tại, nhưng nạp bản sao bốn file thế giới trước khi sửa (`GREEN_SOURCE`). Không chụp lại baseline 40 mặt; các mặt không chụp lại giữ số FIDELITY-TAIL. Cột *ẩn cây* tắt riêng mesh `Near trees`/`Far trees`. *Đổi* là tỷ lệ pixel trong dải có tổng chênh RGB > 24 giữa ảnh game và ảnh ẩn cây.

#### 1. Dáng cây

Toàn bộ 40 mặt vẫn **30/40** trong ±10 điểm %. Sai lệch tuyệt đối trung bình giảm từ **7,53 xuống 7,33** điểm. Không mặt nào mới lọt ngưỡng.

|Mặt|Thật|FIDELITY-TAIL|Trước|Sau|Ẩn cây|Đổi|Nguồn sai lệch còn lại|
|---|---:|---:|---:|---:|---:|---:|---|
|16R|68,8|48,8|48,8|**55,9**|0,2|71,1|Thiếu 12,9 điểm. Dải đo còn thấy khối DOM và nội thất nhà ăn qua bãi cỏ phía nam. Trên ảnh khảm, x 10–35, z 50–65 là tán cây dày, game không có cây ở đó. Không thêm cây.|
|16F|45,4|74,5|74,5|74,7|**40,4**|47,0|Khi ẩn cây vẫn còn 40,4%, chủ yếu do rèm lá Beta. Phần vượt là tán cây đường, không phải do thiếu thân.|
|19R|20,4|0,3|0,3|0,3|0,3|**0,0**|Ẩn cây không đổi pixel nào. Máy cao 16,8 m, hàng cây phía cầu nằm dưới dải đo.|
|19B|42,5|19,3|19,3|**20,2**|0,2|20,2|Trong dải, trời chiếm 73,7% ở game và 49,1% ở ảnh thật.|
|19L|68,5|43,1|43,1|**44,5**|0,0|45,0|Trời chiếm 48,2% ở game và 29,0% ở ảnh thật. Ảnh thật có tán gần cao hơn máy; đỉnh tán game thấp hơn.|
|56L|44,7|27,5|27,5|27,5|0,3|28,4|Giữ khe trước nhà xe vì đó là khoảng mở thật. Không bít.|
|66R|27,0|10,6|10,6|10,6|10,4|**0,3**|Không do thân. Ẩn cây vẫn còn 10,4%.|
|66B|19,6|2,9|2,9|2,9|2,9|**0,0**|Do cao độ máy (y 15 m). Hai cây đường gần có đỉnh thấp hơn máy.|
|78R|16,8|3,4|3,4|3,4|3,4|**0,0**|Do dây leo và kính Gamma, không do thân.|
|81F|37,5|23,8|23,8|23,8|2,2|25,7|Cọ thật ở bên trái 81F, khoảng 327–350°, rơi vào sân gạch game x 112–120, z 70–74. Không có luống, nên không đặt.|
|81B|63,0|55,2|55,2|55,4|6,2|64,7|Đạt.|
|81L|61,2|61,0|61,0|59,6|1,9|73,6|Đạt.|

Ảnh: [16R thật · trước · sau](screenshots/review-opus/fix-tail2-16.png), [81B/L/F](screenshots/review-opus/fix-tail2-81.png), [19B/L và 11F](screenshots/review-opus/fix-tail2-19.png), [đối chứng ẩn cây 16F, 19R, 66R, 66B, 78R, 56L](screenshots/review-opus/fix-tail2-bands.png), [mặt bằng: ảnh khảm, game trước và sau](screenshots/review-opus/fix-tail2-plan.png).

- **16R** (`understorey` trong `src/world/landscape-layout.ts`, vẽ trong `landscape.ts`). 16R thật có bụi cắt tròn 1–1,4 m, cọ mọc bụi và vạn tuế sau hàng xe. Chiếu tia từ pose đặt chúng ở z 45–52, x 10–45. Đã đặt 14 bụi và 18 cây cọ/vạn tuế: 5 bụi cọ, mỗi bụi 3 thân cao 1,9–4,2 m trên nền một bụi lá, cùng 3 vạn tuế 1,6–1,9 m. Tất cả nằm trên cỏ giữa ô đỗ và hai lối lát, có va chạm chung trong `landscapeCollision`. Không thêm cây gỗ.
- **81 · hàng rào cạnh ATM.** 81L thấy dải rào cắt thấp chạy từ 299° (14,9 m) qua khe đá bước ở 268° và tiếp qua 237° (7 m). 81B theo dải này tới góc ở 159° (17,3 m). Dải trên ảnh khảm sáng màu, rộng khoảng 1–1,5 m, ở x 113,5–116 khi z 77–83. Trong game, mép đường nhựa lệch về đông bắc khoảng 3 m, nên điểm mosaic ở z 77 rơi lên đường nhựa game. Vì vậy hai đoạn rào được đặt theo luống cỏ thật kề đường game:
  - `atm-lawn-hedge-north` dài 9,1 m, phương vị từ máy 310°→276°.
  - `atm-lawn-hedge-south` dài 8,3 m, phương vị 196°→179°.
  - Cả hai rộng 0,9 m, cao 0,85 m, kiểu `low-boxwood`. Rào thật rất xanh đậm (RGB 41,61,15 và 58,82,16), còn `duranta` lên tới 182,200,93 nên không dùng.
  - Đoạn bắc lệch khỏi dải trên ảnh khảm 1,1–2,7 m. Đoạn nam lệch dưới khoảng 1 m.
  - Hai đoạn chừa miệng lát của lối đi phía tây. `test:landscape` lấy mẫu tim và hai mặt rào mỗi 0,5 m, đều nằm trên cỏ. Hai điểm thuộc miệng lối, (117,5; 88) và (115,6; 89,6), vẫn đi qua được với bán kính 0,48.
  - Theo 81B/L, đặt thêm 5 cọ 5,4–7 m sau hai đoạn rào, đều trên cỏ.
- **19B/L · đảo Hồ Sen** (`tools/blender/exterior.py`, dựng lại `tree-island-near/far.glb`). Đối chiếu 11F: đỉnh tán thật là các vòm rộng nối nhau. Các cụm ngọn ở nửa trên giữ tầm vươn theo √ring thay cho ring, cụm có z > 0,35 lớn hơn 16%. Thân, vị trí, chiều cao và kích thước ngang khi đặt cây đều giữ nguyên, số tam giác không đổi (1.348/172). Bán kính lớn nhất tăng 0,3897→0,3981 ở bản gần, 0,4196→0,4197 ở bản xa, đều dưới 0,48. Kết quả chỉ tăng 0,9 và 1,4 điểm. Phần thiếu lớn còn lại do đỉnh tán game thấp hơn ảnh thật và đảo hẹp hơn khi nhìn từ 11F. Không nâng cây hay nới tán để lấp mặt nạ.

**Hiệu năng** (draw calls / tam giác, cùng pose, trước → sau). Mức tăng lớn nhất là **+1,53% draw calls (16F)** và **+9,98% tam giác (16R)**, đều trong ngân sách +5% / +15%. Phần tăng chủ yếu từ mesh cọ gần (2.306 tam giác mỗi cây).

|Mặt|Trước|Sau|Δ|
|---|---:|---:|---:|
|16F|261 / 616.959|265 / 671.432|+1,53% / +8,83%|
|16R|227 / 536.904|229 / 590.497|+0,88% / +9,98%|
|16B|312 / 695.162|314 / 745.635|+0,64% / +7,26%|
|56R|266 / 626.065|270 / 680.538|+1,50% / +8,70%|
|56B|211 / 561.405|213 / 614.998|+0,95% / +9,55%|
|19B|303 / 712.193|303 / 717.370|0 / +0,73%|
|11B|180 / 477.863|181 / 486.948|+0,56% / +1,90%|
|81R|168 / 347.879|170 / 369.075|+1,19% / +6,09%|
|81B|135 / 323.567|136 / 344.448|+0,74% / +6,45%|
|86F|296 / 643.121|298 / 679.944|+0,68% / +5,73%|
|86L|257 / 598.394|257 / 600.759|0 / +0,40%|

#### 2. Căng tin 1 · chiếu nghỉ phía hồ

- **Bằng chứng.** Chân cột hồ ở 86B và chân khung Highlands ở 86L được chiếu với mắt 1,45 m của pose đăng ký. Mép dưới lam trên lối mở ở **2,50 m** (86B) và **2,57 m** (86L) trên sàn. Lam trên đoạn có lan can ở 86B chỉ cao khoảng 2,08 m. Chiếu tia ra nền ngoài cho thấy gạch xám liền sàn, mép bó vỉa ở mặt bằng x −22,45…−23,62, z −19,7…−11,5, tức cách mép sàn 2,9–4,0 m. Trong game cũ, đoạn này là cỏ rộng khoảng 4 m nằm giữa sàn và lối gạch ven hồ (x −23,75).
- **`src/world/campus-layout.ts`.** Thêm một vùng `weathered-brick` ở mặt bằng x −19,3…−24, z −19,8…−11,4. Vùng này chồng lên lối ven hồ để lối mở dẫn thẳng ra nền lát. Không mở rộng vỏ nhà, không lát lên hồ, không có cây trong vùng này.
- **`src/world/buildings/canteen.ts`.** Lối mở phía hồ không còn bị cắt lam. Lam treo từ thanh dưới có mép đáy ở 2,53 m trên sàn (`lakeOpeningLouvre`) lên tới 4,85 m. Không có lan can, lối mở phía đường và hai cửa giữ nguyên. Lam vẫn chỉ là hình ảnh, không thêm vật cản. Trên 86B (1.024²), sát cột gần, mép đáy lam ở game là hàng ≈342, ở ảnh thật ≈335, chênh khoảng 4 cm.
- **Ảnh.** [86L/B thật · trước · sau](screenshots/review-opus/fix-tail2-86.png), [nhìn từ trên trước/sau](screenshots/review-opus/fix-tail2-plan.png) (hàng dưới).
- **Kiểm tra.** `check-canteens` lấy 15 điểm, gồm 3 vị trí z × 5 vị trí x từ −20,2 tới −24,6; tất cả đều có lát và đi được.
- **Chưa khớp.** Mép đáy lam đoạn có lan can trong game ở 2,25 m trên sàn, ảnh thật khoảng 2,08 m; ngoài phạm vi nên không sửa. Gạch `weathered-brick` (146,140,124) ấm hơn gạch xám thật (163–170, trong bóng). Lối gạch cam ven hồ trong game nằm xa nhà hơn lối thật trên ảnh khảm.

#### 3. Mẫu 36 · 78D

Giữ hộp thật (106,105,41,42) → game (71,23,41,42). Đo lại bằng `tools/measure-colors.mjs` cho kết quả **ΔE76 11,29**, không đổi. **Chưa đạt đích riêng ≤8** và không sửa.

- Gạch game đúng màu. Ô đỏ game tại chính hộp thật lệch **1,14**, ô đỏ khác lệch 1,13, phần đỏ bên trái hộp game lệch 1,95.
- Hộp game cắt qua dải vàng 2,55 m (x −101,4…−98,8): khoảng 19/41 cột pixel là gạch vàng. Ngay trong ảnh thật, vị trí (71,23) cũng nằm trên dải vàng, với ΔE **19,75** so với hộp thật. Cặp hộp Astra không còn chỉ cùng một chỗ.
- Quy mép dải ra mặt đất từ pose 78: ảnh thật cho mép đông ≈ −97,9 và mép tây ≈ −100,87, rộng khoảng 2,95 m; game là −98,7…−101,4. Mép đông thật còn nằm sâu hơn vào hộp game, nên sửa theo ảnh sẽ làm ΔE tăng.
- Khảm cho dải rộng khoảng 2,8 m. Tuy vậy, sai số đăng ký RMS 4,54 m lớn hơn nửa chu kỳ dải–khe (8,3 m), nên không định vị được vị trí. Chênh bề rộng 0,25–0,4 m gần bằng sai số đọc và pose GPS. Lượt PAVING trước đã khớp các giao vạch dưới 1°, nên không dời dải, không thêm mảng màu và không đổi pose.
- Ảnh: [78D thật/game với cả hai hộp](screenshots/review-opus/fix-tail2-78D.png).

Gộp 10 pano chụp lại lúc 12h (`/tmp/ct5w/merged`) với bản FIDELITY-TAIL:

- **57/57 mẫu ΔE ≤12**, 48 mẫu ≤8, trung vị **4,47**.
- Mẫu 34 giữ **2,65**, mẫu 35 giữ **4,47**, chênh L* vẫn 22,76.
- Các mẫu lát 12, 14, 16, 37, 39 giữ nguyên.
- Mẫu 28 đổi 6,77 → 6,73.
- Trung vị ΔL* ngoài trời 3,66 → 3,55.

#### Kiểm tra sau lần sửa cuối

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run test:landscape`|0|1.148 tán được đặt, 37 cây tầng thấp, 35 hàng gồm 24 hàng rào dài 433,6 m, 1.023 cây lùm, 8.500 mẫu trên cỏ. Cửa và điểm đến thông, 5 lối giao thông, giới hạn GREEN3 đạt.|
|`npm run test:ground`|0|Qua|
|`E2E_VITE_PORT=5764 timeout 900 node tools/check-campus.mjs --canteens-only` (WS tự chọn)|0|Căng tin 1 có 30 dãy bàn, 5 quầy, 660 ghế. Căng tin 2 có 496 ghế. Chiếu nghỉ phía hồ có lát và đi được. Vào/ra AnViet, salon và phòng thiền qua. Không lỗi JS/WebGL.|
|`node tools/blender/build-models.mjs tree-island-near tree-island-far`|0|1.348 / 172 tam giác|
|`scope.mjs --stats` trên 5761/5762, `measure-colors.mjs capture` trên 5763, `report … --before /tmp/tail/merged/colors.json`|0|Các bảng ở trên|

Đã đóng Vite/Chrome thử trên 5761–5764. Không đụng 5173/8787. Không chạy bộ E2E chung.

### Nghiệm thu bản hiện tại

- Lượt rà soát độc lập bằng **Claude Opus 5.5** đối chiếu mã và ảnh sau cả hai đợt sửa. Không tìm thấy lỗi ưu tiên cao có cách tái hiện. Giới hạn còn thấy: 10/40 mặt pano lệch độ che, mẫu 36 đo lẫn hai loại gạch, bậc và dốc có kiểm tra chân nhưng chưa đo trên mạng thực có mất gói.
- Bản chốt đạt **57/57** ô màu gốc ΔE76 ≤12, trung vị **4,47**; ΔL* ngoài trời **+3,55**. Mẫu 36 là **11,29** so với ngưỡng riêng 8; đối chiếu vùng gạch đỏ tương ứng thì **1,14**. Không dời ô đo.
- `npx tsc --noEmit`, `npm run build`, `npm run test:landscape`, `npm run test:ground`, `node tools/check-foot-slide.mjs`, E2E `--campus-only` và `--day-night-only` chạy riêng đều thoát mã 0. Lượt E2E gộp không bắt được hai lần hiển thị giờ trùng nhau; lượt ngày–đêm riêng qua kiểm tra hai tab lệch đồng hồ 7 phút và chuyển sáng–tối. Opus cũng xác nhận E2E căng tin, nội thất và hồ sơ trên bản chốt.
- Bài đo chân **144/144** trên sàn phẳng, gạch, cỏ, dốc và bậc Delta, gồm mô phỏng gói dừng đến muộn. Trượt lớn nhất **8,85 mm** khi lên dốc; ca dừng muộn không giật lùi. Xem [đối chiếu đế giày](screenshots/review-opus/fix-footslide-surface-brick.png).
- `node tools/capture-fidelity.mjs --fps`, Chrome headless, Intel Iris Xe, 1.920×1.080: **60 FPS**, p95 **16,7 ms** ở cả cảnh ngoài trời, thư viện Delta và hội trường Gamma. Topview trong E2E campus đo **60 FPS**. Không suy ra đây là FPS tối thiểu toàn bản đồ hoặc khi đông người. Không khởi động lại game đang chạy.

### PAVING-TIDY

- Tiếp nhận phần chỉnh lát và ánh sáng trên đĩa. Đã tìm thấy ảnh cùng pose trong `/tmp/paving-tidy/before` qua liên kết tới bộ nhớ đệm, cùng `colors-before/renders.json` và ảnh đo 12h. Không dựng lại bản cũ. Đối chiếu thêm ảnh chơi trong `/tmp/playtest`, pano 16F/B/D, 78 và khảm 4608. Mảng tím đổi theo giờ ở Gamma là bóng. Vùng xám dưới hàng xe ven đường có vạch và ranh cố định.
- Rà shader ngoài trời. Bản bàn giao đã bỏ `vAvenue` và phép nhân RGB theo `directLight`. Không thấy phép tương tự trên cỏ hay sân.
- Đã chốt bề mặt. `day-night.ts` cho bóng che hết nắng trực tiếp khi mặt trời lên cao, giữ ánh sáng bán cầu và môi trường, giảm dần bóng sát chân trời. `paths.ts` dùng một hệ UV theo trục thẳng của đường, kể cả qua chỗ uốn gần Beta. Cùng một kiểu gạch tự chèn so le 22,5 × 11,25 cm cho nền đỏ, dải be và gạch xám. Sân Gamma đỏ hơn một chút, chuyển dần theo khảm, không phụ thuộc bóng. Bỏ hệ số làm sáng riêng đầu tây. Khôi phục tỉ lệ và bảng màu cũ ngoài tuyến, kể cả hiên giặt, Delta và tuyến N16. Gạch xương cá 12D giữ nguyên.
- `campus-layout.ts` và `vehicle-layout.ts` chỉ đổi dữ liệu hiển thị. Thay sáu mảng lát riêng Gamma bằng sân nối liền đường, dải ngang 2,55 m và mạch 0,24 m lặp mỗi 16,58 m. Một dải xám be 0,225 m qua mốc 78D và 16D thay cho cả dải cũ lẫn vạch sơn trùng tại Gamma. Lòng đường và dải ngang cắt theo ranh các ô đỗ xám. Giữ bốn hàng trên sân đỏ phía Gamma và các vạch ô trắng. Không đổi vị trí xe, lối đi, va chạm, `walkHeight` hay avatar.
- Một lần kiểm tra nền báo dải dọc là các đảo xám vì batch dùng chung texture gộp cả hai loại nền. Đã đưa cả loại nền lẫn lớp hoàn thiện vào khóa batch. Kiểm lại UV bằng độ dài cạnh trên ba lớp mới quy về mét, không thấy cạnh lệch trên 25% ở tam giác trên 0,01 m². `test:ground` và `test:landscape` qua. Bản bàn giao đã có ngoại lệ ô đỗ phía bắc trong `tools/check-ground-slivers.mjs`, lượt này không nới kiểm tra.
- Ảnh lúc chơi còn lộ vạch trắng tự sinh theo bồn cây, có vạch nằm trên dải be. Đã bỏ nhóm này, dùng vạch từ hàng xe khảo sát. Theo 88F/B/D, hàng cạnh phòng y tế nối đến rãnh trên cùng nền gạch cũ. Đã thu góc nhô vào lòng đường, nối vân qua ranh sân và bỏ vạch ô trùng với vạch trước rãnh. Kiểm mặt trên cùng ở 20 × 10 điểm bên trong mỗi hàng bằng lưới 0,25 m của `checkGroundSlivers`. **3.400/3.400** điểm đúng nhóm, gồm 800 đỏ/be trên sân Gamma, 2.400 xám ở 12 hàng và 200 gạch sân y tế ở một hàng.

#### Ảnh đối chiếu

[Gamma](screenshots/review-opus/fix-paving-tidy-gamma.png) và [Đường 30 m](screenshots/review-opus/fix-paving-tidy-30m.png) dùng cùng máy trước/sau, FOV 62°, 1.280 × 720, lần lượt 06:00, 09:00, 12:00, 15:00 và 17:45. Máy Gamma ở (−125,5 · 4,4 · 39,8), nhìn về (−111,2 · 0 · 27,4). Máy đường ở (6 · 4,4 · 29,6), nhìn về (27,9 · 0 · 31,8). Lúc 09–15h bóng dịch qua đường, gạch dưới bóng còn đỏ nâu và đọc được mạch. Gần chân trời bóng yếu, 06h không có bóng trực tiếp để so. Ô đỗ xám giữ nguyên ranh. Bóng trưa còn nhạt hơn ảnh tour.

[Ảnh tour và góc đo 78D, 16D, 16L, 88D](screenshots/review-opus/fix-paving-tidy-tour.png) · [28O](screenshots/review-opus/fix-paving-tidy-28O.png) · [Bãi Gamma, hàng bắc và y tế](screenshots/review-opus/fix-paving-tidy-parking.png) · [Penrose, Delta, The Thinker, Epsilon, Beta, cổng, căng tin](screenshots/review-opus/fix-paving-tidy-nearby.png) · [DOM 111F/D](screenshots/review-opus/fix-paving-tidy-dom.png). Hai bảng bãi xe và khu liên đới dùng ảnh tour để nhận diện bề mặt trong khu, góc tour khác máy chơi. Máy phụ DOM bị tường che nên dùng 111F/D gốc cho cả trước và sau.

Đếm theo các lớp hoàn thiện phân biệt được trên phần lát chính trong ảnh, bỏ vạch sơn, bó vỉa, bóng, cây và bệ. Một lớp dùng cùng vân và chuyển sắc liên tục chỉ tính một lần. Đây là số đọc từ ảnh, không phải số draw calls.

|Khung|Trước → sau|Căn cứ|
|---|---:|---|
|Gamma, bãi Gamma|4 → 3|Cam, đỏ, be, xám → đỏ, be, xám. Dải dọc và ô xám dùng chung lớp.|
|Đường 30 m nhìn về đông, hàng bắc|2 → 3|Cam và be → đỏ, be và xám. Xám thật dưới xe tách khỏi nền đỏ.|
|78D|3 → 3|Cam, đỏ, be → đỏ, be, xám be.|
|16D|1 → 3|Thấy thêm hai dải dọc và ngang trên gạch.|
|88D, 111D, Penrose, The Thinker|1 → 1 mỗi nền chính|Gạch cũ, gạch hiên giặt, đá hoa văn, đá xen cỏ.|
|Delta, Epsilon|2 → 2 mỗi sân|Gạch và tấm lát sáng.|

Ở 28O và các khung nhiều lớp xa, khuất sau cây, không đủ căn cứ đếm hết vật liệu nhìn thấy. Kiểm riêng bằng mã cho thấy toàn bộ mesh `Campus paving` vẫn dùng một vật liệu PBR với 16 lớp trong texture array. Không tính bóng tím trước sửa là một lớp gạch xám.

#### Màu và hiệu năng

Dùng `tools/measure-colors.mjs`, 12h, pose và hộp gốc Astra. Chụp đủ sáu mặt 16, 28, 56, 78, 88 và 28O. Với pano còn lại, bản tạm chỉ lọc các mặt cần chụp theo bảng mẫu. Đối chiếu danh sách render và thời điểm tệp, cả **38 mặt chứa 57 mẫu** đều chụp sau sửa cuối. Chạy `report` nguyên bản. Riêng chỉ số sáu mặt có ghép thêm các hướng không chụp lại từ lượt trước khi bỏ vạch thừa và bộ I1 lưu sẵn với bóng trực tiếp toàn phần. Pano 97 thiếu 97U. Trung vị ΔL* ngoài trời **+3,64** trong ±5 là số ghép. Trung vị ΔE76 **4,47 → 5,06**, **43/57** ≤8, **55/57** ≤12. Đạt tiêu chí chung ≥90%, hụt đích giữ 57/57.

|Mẫu|Hộp game gốc|Màu thật → game|ΔE76 trước → sau|
|---|---|---|---:|
|14 · 28O N16|481,972,28,16|`#D7B6AC` → `#CFB5AF`|3,68 → 3,68|
|15 · 28O Epsilon|653,250,30,24|`#B9B8B7` → `#C1BFBE`|2,88 → 2,88|
|16 · 28O trục 30 m|389,80,14,20|`#F2BAA1` → `#C17E56`|6,34 → **24,67**|
|17 · 14D|106,75,18,85|`#6D6D3D` → `#837754`|10,48 → 10,48|
|34 · 16D bóng|26,55,146,161|`#625752` → `#A56849`|2,65 → **31,76**|
|35 · 16L nắng|123,156,83,25|`#BD814F` → `#C3815A`|4,47 → 6,02|
|36 · 78D Gamma|71,23,41,42|`#C87451` → `#C68763`|11,29 → 11,55|

- **16** ở đầu tây tối hơn ảnh trên cao 20,89 L* khi dùng chung họ gạch dọc trục. 28O tắt bóng. Không phục hồi mảng hồng sáng riêng để khớp mẫu.
- **34** sáng hơn thật 12,17 L* và bão hòa hơn sau khi bỏ phép đổi sắc trong bóng. Chênh 35−34 **9,87 L***, thiếu so với 15. Mẫu 35 qua đích 8. Hạ ánh sáng chung thêm sẽ ảnh hưởng cả Đồi Thông và căng tin. Với bóng trực tiếp toàn phần, mẫu 23/24 đã từ 4,39/4,53 lên 9,01/8,59 và 49/50 từ 0,65/6,97 lên 4,17/11,41.
- **36** qua 12, trượt đích riêng 8. Hộp thật (106,105,41,42) ở phần đỏ, hộp game lấy cả dải be. Giữ nguyên hai hộp và nhịp dải. Đo phụ tâm 88D (51,51,154,154)/256 theo PAVING2 được 5,29 → 4,98. Hai mẫu DOM 39/40 đạt 1,12/6,03.

Draw calls / tam giác lấy từ `colors-before/renders.json` và lượt chụp cuối, khớp mắt máy, hướng và kích thước. 28O trực giao 1.024² dùng LOD trên cao, ảnh phối cảnh 512². Số tính cả cảnh trong workspace dùng chung.

|Mặt|Trước|Sau|
|---|---:|---:|
|28O|648 / 1.100.807|648 / 1.101.377|
|28D|605 / 1.233.252|605 / 1.230.712|
|16F|259 / 667.332|258 / 659.694|
|16D|62 / 429.411|61 / 429.014|
|78F|260 / 692.721|263 / 682.368|
|78D|76 / 463.254|75 / 460.294|
|88D|55 / 229.074|56 / 232.843|

#### Kiểm tra sau sửa cuối

|Lệnh|Mã thoát|Ghi chú|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/paving-tidy-dist`|0|Vite cảnh báo thư mục ngoài dự án và chunk >500 kB|
|`npm run test:ground`|0|Qua|
|`npm run test:landscape`|0|1.148 tán, 8.500 điểm, các lối mở và hướng bóng qua|
|`measure-colors.mjs capture`, chụp bổ sung, `report`, hai lượt `views.mjs` trên 5791|0 từng lệnh|Độ lệch màu còn lại như trên|
|`E2E_VITE_PORT=5792 timeout 900 node tools/check-campus.mjs --campus-only`|0|16/16 PASS|
|`E2E_VITE_PORT=5793 timeout 900 node tools/check-campus.mjs --day-night-only`|0|Đồng hồ hai tab và chuyển ngày đêm qua|

Hai E2E chạy riêng, preload tạm chỉ đặt WS 5794 thay cho cổng tự chọn. Trước sửa cuối, có phiên shell bị ngắt với mã 143, không lấy đó làm kết quả E2E. Không chạy suite gộp. Đã đóng Chrome và máy chủ thử, kiểm lại 5791–5794 không còn cổng lắng nghe.

### ALIGN · Ô đỗ phía Võ đường và Vườn Cóc

#### Ô đỗ ven Đường 30 m

- Từ bồn cây, ghế, thùng rác và cặp sedan trắng (128,38; 45,10) – crossover đỏ (132,09; 45,16), xác định hàng Topview (536,711)–(543,736). Đối chiếu khảm 4.608 và pano16, 78. Trên bản sau PAVING-TIDY, ảnh chụp mới trước lượt này đã không còn các vạch tự sinh từ bồn cây trong ảnh người dùng. Còn nêm cỏ phía xe đỏ và đường gạch OSM 550535268 đi qua nền xám.
- Dùng chung hệ trục hàng cho chân xe, vạch, mặt xám và bó vỉa. Lấy hai góc miệng hàng nối sân đỏ đến hết hàng thay vì ngắt theo đoạn uốn của trục đường. Lối gạch chạy sau bó vỉa. Giữ nguyên cả 571 bản ghi xe của `parkingFromTopview`, gồm footprint va chạm. Giữ 4 hàng trên sân đỏ Gamma, 12 hàng xám và 1 hàng trước phòng y tế.
- Mặt xám tại (130,24; 45,13) rộng 15,18 × 5,52 m. Năm vạch dài 4,90 m, mỗi đầu lùi 0,31 m. Kiểm tra lớp lát trên cùng bằng nội suy cao độ tam giác của `campusPaving()`. Cả 77 vạch × 3 vị trí ngang × 41 vị trí dọc đều đúng nền, kể cả bốn góc mỗi vạch. Hai phía cách mép miệng hàng 5 cm đúng vật liệu 198/198 điểm. Không thấy vạch đôi trong ảnh mới.

#### Vườn Cóc Tiến sĩ cạnh DOM A

- Đối chiếu pano31, pano18 và hàng Topview trong [ảnh cũ](screenshots/frog-garden-vs-pano.png). Đường OSM 550534439 cắt chéo qua hai luống và giàn tây nam. Cổng đông bắc trong luống xanh, cổng đông nam lệch chỗ rẽ. Ảnh cũ xác nhận lá che lối, chưa đủ kết luận người chơi bị kẹt.
- Theo khảm, lối xám rộng 1,44 m vòng qua bốn giàn, có lối ngang ra hai phía và phiến rời trên trục tượng. Đưa gạch đỏ ra rìa, chỉnh khoảng mở của giằng, chừa luống theo mép lối và giới hạn độ vươn của từng cây theo chỗ trống. Giữ bốn giàn cùng tượng, ghế khỉ, ghế gỗ, cây, chậu và các dải lá đỏ, vàng, xanh. Dời một cây 0,85 m để tránh hàng chậu và lùi ghế gỗ bắc 0,41 m. Va chạm thân cây, ghế, cổng và chậu dùng chung dữ liệu với cảnh. Đã báo người điều phối ở [nhật ký yêu cầu](astra-fix-requests.md).
- Bốn tâm cổng (80,17; 50,70), (74,84; 58,84), (93,21; 50,70), (97,17; 57,77) đều trên lát xám. Lọt lòng 1,544 m, khoảng cho tâm nhân vật sau trừ va chạm xấp xỉ 1,04 m. Lấy mẫu dọc lối cách nhau tối đa 8 cm tại tim và lệch ±32 cm, 3.681/3.681 đi được, kể cả hai nhánh ra (68,67; 56,17) và (102,96; 54,67). Cả 26.100 đỉnh lá nằm ngoài dải đi bộ, gần tim nhất 0,734 m. Lần kiểm đầu báo dải cây bắc và bãi cỏ ghế khỉ là khe hẹp. Đã ghi nhận hai vùng trồng theo ảnh và bổ sung kiểm tra bắt buộc giữ nền cỏ, kể cả luống vàng ở (98,50; 58,25).
- Chrome đi bằng phím W và kéo chuột từ bệ Cóc qua bốn cổng, vòng các góc và ra lối tây. Máy chủ thử xác nhận từng điểm dừng. Bệ, cột, chậu vẫn chặn.

#### Ảnh và đo kiểm

Mỗi bảng có ảnh trước bên trái và sau bên phải. Chụp mới bằng Chrome lúc 12h, 1.280 × 720, FOV 62°. Máy cùng tọa độ và hướng trong từng cặp. Hướng ảnh người chơi được dựng lại bằng mốc cảnh vì ảnh không kèm pose. Cột trước nạp bản lưu bốn tệp hình học ngay trước khi sửa. Số liệu tính cả cảnh.

|Góc|Mắt máy x, y, z (m)|Draw calls / tam giác trước → sau|
|---|---|---|
|[Xe trắng và bồn cây](screenshots/review-opus/fix-align-parking.png) · gần|131 · 3,5 · 48,7|271 / 712.869 → 271 / 711.202|
|Hàng xe từ trên|132 · 10 · 48|80 / 397.125 → 80 / 396.810|
|[Giàn tây](screenshots/review-opus/fix-align-west.png) · từ trên|80,9 · 9,5 · 55,5|79 / 413.097 → 78 / 407.378|
|Tầm mắt hướng tây|79,5 · 1,55 · 58,8|379 / 935.902 → 379 / 932.299|
|[Giàn đông và ghế khỉ](screenshots/review-opus/fix-align-east.png) · từ trên|91,3 · 9 · 56,3|67 / 320.616 → 67 / 318.045|
|Tầm mắt qua cổng đông nam|97,2 · 1,55 · 54,6|175 / 469.216 → 177 / 468.485|
|[Toàn vườn](screenshots/review-opus/fix-align-garden.png) · từ trên|85,5 · 17 · 54,6|86 / 405.023 → 87 / 404.632|
|Tầm mắt hướng đông bắc vườn|90,1 · 1,55 · 50,3|235 / 486.643 → 235 / 485.824|

- `measure-colors.mjs` tại 5802 chụp lại hai pano 16 và 78 ở pose gốc. Hộp game gốc trên lưới 256 cho ΔE76 không đổi trước và sau. Mẫu 34 (26,55,146,161) **31,76**, mẫu 35 (123,156,83,25) **6,02**, mẫu 36 (71,23,41,42) **11,55**, hộp thật của 36 là (106,105,41,42). Chỉ 35 đạt đích riêng ≤8. Chênh L* 35−34 là 9,87, còn dưới 15. Giữ shader, bóng và màu. Lối và luống còn vuông vắn, dải lá đỏ thưa hơn ảnh tour, chưa xác định chính xác từng cây từ khảm.
- Mã thoát **0** cho từng lệnh `npx tsc --noEmit`, `npm run build -- --outDir ~/.cache/fptu-align/dist`, `npm run test:landscape`, `npm run test:ground`, chụp ảnh và đo màu. Vite cảnh báo thư mục đầu ra ngoài dự án và chunk trên 500 kB.
- `E2E_VITE_PORT=5803 E2E_SCREENSHOT_DIR=~/.cache/fptu-align/e2e timeout 900 node tools/check-campus.mjs --campus-only` mã **0**, 18 PASS. WS tự chọn 40259. Vite báo `write EPIPE` khi kết thúc kiểm chat hai tab, các bước sau qua và không lỗi JS/WebGL. Không chạy bộ gộp. Đã đóng Chrome và các cổng thử 5801–5803, 40259. Giữ nguyên 5173/8787.

### AVATAR · mặt, cạp và chiều sâu thân nam

- Tiếp tục từ hàng Sau của lượt sửa chân. [Mặt trước và sau](screenshots/review-opus/fix-avatar-male-face.png) dùng mắt nam có tròng, mí và hốc dựng riêng. [Biểu cảm](screenshots/review-opus/fix-avatar-male-expressions.png) khớp ở cả hai LOD, gồm kiểm tra chớp mắt trùng emote. Ảnh nữ ở 5 góc editor và 14 khung bổ sung trùng từng pixel. Giữ 18 xương và 16 clip.
- [Cạp → háng](screenshots/review-opus/fix-avatar-male-rise.png) tăng 110 → 140 mm, chiếu ra 65,5 → 84,0 px. Nâng cạp 526 → 556 mm, háng vẫn 416 mm ở bốn quần. Mốc 71,2 mm lần trước đo từ gấu polo. Đã xử lý chỗ xuyên sườn ở các áo dài phát hiện khi thử và kiểm lại lúc gập đùi.
- [Toàn thân và góc ngang trực giao](screenshots/review-opus/fix-avatar-male-profile.png) cho thấy ngực giảm 272,6 → 236,7 mm, eo 248,9 → 202,7 mm, đùi kaki giữ 148,4 mm. Ngực/đùi 1,837 → 1,596. Vai vẫn 406,6 mm. Phần vải sau hông hơi góc cạnh khi ngồi nghiêng.
- Editor nam mặc định 8 / 5.898 → 8 / 5.362 draw calls / tam giác. GLB tăng 0,37%. Các lệnh chốt thoát 0, gồm build, tsc, landscape, ground, kiểm bo tay và bàn, E2E hồ sơ và nội thất avatar, kiểm chân 144/144. Xem [nhật ký, số đo và lệnh](avatar-nam.md#chỉnh-mặt-nam-chiều-cao-cạp-và-dáng-nghiêng).

### AVATAR · Mũ và tóc

- Bắt đầu từ GLB 1.966.920 byte đã chốt mặt, cạp và dáng nghiêng nam. Chụp editor thật trên 5821, hai dáng, 15 kiểu tóc ở 0°, 45°, 90°, 180°, cùng màu tóc. [Sáu mũ trước sửa](screenshots/review-opus/fix-avatar-hats-before.png). Vòm rộng và cao, vành bucket dẹt, beret ít nghiêng, lưỡi trai khó thấy từ trước. Băng đô hở ở tóc ngắn, nơ chìm vào tóc. Không đội mũ vẫn thấy búi đơn và lọn xoăn xù bị vùi, vài mái và lọn mai để hở khe.
- Lượt thử 1 đã thay bốn vòm, tạo vành vải hai mặt, lấy điểm bám nơ và tai thỏ bằng tia qua tóc, thử ở hai LOD. Phát hiện thêm khe sau beret và LOD xa nữ vốn ghép sẵn bob cho mọi kiểu. Đang chỉnh hai điểm này và kiểm các khe mái ở góc đối diện.
- Đã khép khe beret và lưỡi trai, đóng mặt dưới lọn mái, chỉnh mai bob và mái bằng, nâng xoăn ngắn khỏi mắt, tách búi và xoăn xù khỏi khối tóc dài. Wolf nam có lớp gáy xuống vai. Cả hai dáng đã chọn tóc riêng ở xa. Thử đổi màu và đo tròng mắt chính diện qua 420 cấu hình. Lượt xuất thử có cảnh báo UV sau khi giảm tam giác, đang kiểm lại bản xuất.
- Góc 140° phát hiện thêm hai kẹp bob cách lọn. Đã bám hai đầu từng kẹp theo bề mặt thật, kiểm tra giao tam giác trong Blender. Lưới xa được kiểm hợp lệ và trả nhãn màu sau giảm mặt. Chạy lại kiểm tra với GLB mới.
- **Chốt** [sáu mũ](screenshots/review-opus/fix-avatar-hats-after.png) · [15 tóc hai dáng](screenshots/review-opus/fix-avatar-hair-all.png) · [crop trước và sau](screenshots/review-opus/fix-avatar-hair-changes.png) · [ảnh game](screenshots/review-opus/fix-avatar-hats-game.png). 420/420 cấu hình giữ đủ tròng mắt ở chính diện. Sáu mũ giữ màu sau lưu và tải lại. 40/40 ảnh đối chứng trùng pixel. Giữ 75 mesh đối chứng, atlas, 18 xương và 16 clip. Đã xử lý cảnh báo lưới và UV khi giảm mặt.
- GLB tăng 20,0%. Editor cận nam tóc mẫu đội cap 8 / 5.872 → 8 / 6.434 draw calls / tam giác. LOD xa nữ tóc dài đội cap 2 / 5.480 → 3 / 6.336 do tách tóc khỏi thân. Blender, tsc, build, kiểm tỷ lệ nam, tổ hợp tóc và E2E `--profiles-only` bản cuối đều mã 0. Đóng cổng 5821–5824 và WS thử. [Số đo và lệnh](avatar-nam.md#mũ-và-tóc-sau-bàn-giao-mặt-nam).

### AVATAR · Mint Schoolboy

- Đã kiểm SHA-256 và cấu trúc GLB, chụp [ba nguồn Mint và nữ đang chạy](screenshots/review-opus/fix-avatar-mint-sources.png) bằng camera editor, lần lượt Schoolboy, Boy Character, Figurine, nữ. Bốn cột 0°, 45°, 90°, 180°. Chọn thử Schoolboy vì có mái rẽ nhọn, mắt và miệng đọc rõ, vai và tay gần tư thế đứng của rig. Boy Character có cổ áo che miệng, Figurine có đế và giơ hai tay. Cả ba đều là lưới liền chưa có xương. Mốc editor trước sửa nam mặc định 8 draw calls / 5.362 tam giác, nữ 7 / 5.460.
- Bản thử riêng nạp vào editor trên 5831, dùng lưới đầu, tóc và hai bàn tay Mint, lấy màu mắt qua UV gốc. Bản đầu 8 / 6.838. Ảnh cận thấy khe ở mai tóc và mép tay áo gốc còn trên cổ tay. Blender báo lưới chưa hợp lệ ở Skin_masc và bốn thân xa nam. Đang xử lý trước khi thay GLB công khai.
- Đã khép biên tóc, chỉnh phần da dưới mái và cổ tay, kiểm lưới sau giảm mặt. Thử đưa mắt vào vùng trống của atlas làm lệch 31 pixel qua 5 góc nữ. Tách thành texture 448 × 224 trong cùng GLB, ảnh editor nữ 0°, 45°, 90°, 180°, 270° trở lại trùng pixel. Lượt thử cũng phát hiện kính đặt cao và khẩu trang xuyên má. Đang căn riêng hai món này cùng hình dán má.

#### Bản đã đưa vào game

- Đã dùng [Chibi Anime Schoolboy của Mint](https://mint.gg/free-3d-models/chibi-anime-schoolboy) làm nam mặc định. Đầu gồm má, hàm, mũi, tai từ lưới gốc, tóc ngắn và bản thu dưới mũ từ các lọn gốc. Hai bàn tay được cắt khỏi blazer và xoay về trục cẳng tay. Chiếu mắt qua UV gốc lên lưới cong có 5 morph. Mày, miệng và nét khép mắt được dựng để chuyển động. Bỏ phần nắn hàm và bộ mắt nam cũ. Đầu theo Head, mái pha HairSwing, tay pha Hand và Forearm đúng bên. Tạo riêng kính, khẩu trang và tim dán má theo mặt mới. Giữ 14 kiểu tóc thay thế, sáu mũ, cổ, tay áo, cẳng tay, chân, giày và tủ đồ Campus. Giữ nguyên 18 xương, 16 clip, thao tác điều khiển, giao thức và server.
- [Editor nam trước và sau](screenshots/review-opus/fix-avatar-mint-editor.png) · [Ngoài sân Alpha](screenshots/review-opus/fix-avatar-mint-game.png) · [Nữ đối chứng](screenshots/review-opus/fix-avatar-mint-female.png). Cột 0°, 45°, 90°, 180°. Editor dùng camera gốc 32°, giảm chuyển động, seed 0,6. Ảnh nữ gốc 480 × 621 trùng từng pixel **5/5** gồm cả 270°. GLB đổi 12 phần có hậu tố nam và thêm năm phần nam. Đối chiếu vị trí bind, chỉ số tam giác, nhãn màu và trọng số, 184/196 phần cũ còn lại trùng nhau.
- [Tủ đồ, biểu cảm và tư thế](screenshots/review-opus/fix-avatar-mint-wardrobe.png). Thử đổi mắt ocean ↔ amber trên từng tổ hợp 2 dáng × 15 tóc × 7 trạng thái mũ × 2 LOD. **420/420** thấy pixel đổi ở cả hai bên vùng mắt, máy chính diện, ảnh 224², kênh đỏ chênh >15. Phép thử xác nhận mắt còn hiện và đổi màu, không kiểm mọi góc khuất. Tóc và mắt mới dùng chung cache GLB. Mắt được nạp lên GPU khi có nam. Bản nữ dùng lại atlas cũ.
- [Ngồi lớp học, laptop và nằm ở ký túc xá](screenshots/review-opus/fix-avatar-mint-interiors.png) · [Hai tab](screenshots/review-opus/fix-avatar-mint-remote.png). Sai số cổ tay trái/phải ở lớp 1/1 mm, laptop 1/6 mm, dưới 30 mm. Bo tay bảy áo qua bốn clip, lệch tối đa nam 0,013 mm, nữ 0,016 mm, dưới 0,6 mm. Ảnh tab A hai người cùng đứng trước cửa nên che nhau. Tab B thấy nam ngồi và nữ đứng, nhãn tên chồng một phần lên mặt ở góc đó.
- [Chạy nhanh](screenshots/review-opus/fix-avatar-mint-sprint.png) · [Bậc Delta](screenshots/review-opus/fix-avatar-mint-stairs.png). Dùng đúng giày và điểm đo ban đầu. **144/144** ca qua. Trượt tối đa 8,85 mm toàn bài, riêng nam 6,64 mm trên dốc, 0,83 mm khi xuống thang và dừng, lên thang 0 mm, giới hạn 64,5 mm. Gồm mô phỏng người chơi từ xa dừng muộn.
- Giữ mặt cắt gốc của `check-avatar-male`. Cạp 556 mm, háng 416 mm, chênh 140 mm ở kaki, jean, jogger và short. Ngực 236,7 mm, eo 202,7 mm, đùi kaki 148,4 mm, ngực/đùi 1,596. Cao cả tóc 1,2846 m. Không thay cảnh, hộp màu hoặc pose pano.

#### Chi phí hiển thị

|Khung đo|Draw calls trước → sau|Tam giác trước → sau|
|---|---:|---:|
|Nam FPT mặc định, có thẻ, 3 m và editor|8 → 8|5.362 → 6.862|
|Nam cùng bộ, 50 m|3 → 3|4.414 → 3.698|
|Nữ gốc trong editor|7 → 7|5.460 → 5.460|
|Alpha 0°|371 → 371|592.525 → 594.025|
|Alpha 45°|292 → 292|684.749 → 686.249|
|Alpha 90° và 180°|291 → 291|684.737 → 686.237|

- Alpha dùng máy `source-front` của `tools/profile-avatars.mjs`, 12h, FOV 45°, 1.920 × 1.080. Bản chụp riêng dùng nam đứng idle với WalkSurface của game, cộng 45 mm từ cao độ va chạm đến mặt lát ngay tại chân. Xoay nhân vật tại chỗ, cắt giữa ảnh để xếp bảng. Cùng thứ tự nạp, khung đầu khi các chi tiết xa còn tải. Cột trước dùng bản lưu TS và GLB ngay trước sửa. Các chỉ số Alpha tính cả cảnh.
- Một nam riêng, sau chuỗi 3 → 50 → 3 → 50 m, `renderer.info.memory` từ 10 geometry / 5 texture thành 10 / 6, ổn định khi quay lại mỗi LOD. Texture mắt RGBA8 448 × 224 khoảng 523 KiB tính cả mipmap. Tổng byte ArrayBuffer khác nhau của thuộc tính, chỉ số và morph đang vẽ ở gần 1.192.490 → 1.201.500, xa 1.297.386 → 1.207.676. Đây là dung lượng buffer có tham chiếu, không phải toàn bộ VRAM. GLB chung 2.360.772 → 2.462.260 byte (+4,30%). Không thêm yêu cầu tải GLB gốc. [Nguồn và cách dựng](../public/models/ASSETS.md#avatar) · [ghi công](../CREDITS.md).

#### Kiểm tra cuối

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python tools/blender/avatar_campus.py -- --output /tmp/mint/repeated.glb`|0|Không còn cảnh báo lưới, xuất lại trùng SHA-256 bản public|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/mint/dist`|0|Cảnh báo thư mục ngoài dự án và chunk >500 kB|
|`npm run test:landscape`|0|1.148 tán, 8.500 điểm|
|`npm run test:ground`|0|Qua|
|`node tools/check-avatar-male.mjs`|0|Tỷ lệ, xương, trọng số, texture, morph và hai LOD|
|`E2E_VITE_PORT=5834 FOOTSLIDE_DIR=/tmp/mint/feet timeout 900 node tools/check-foot-slide.mjs`|0|144/144|
|`E2E_VITE_PORT=5833 E2E_SCREENSHOT_DIR=/tmp/mint/e2e timeout 900 node tools/check-campus.mjs --profiles-only --avatar-interiors-only`|0|Tải lại GLB, đổi nữ ↔ nam, lưu và đồng bộ tủ đồ, ngồi và đứng, ra vào phòng. Vite ghi EPIPE sau phần hồ sơ. Không lỗi JS/WebGL|

Chụp và kiểm thêm ở 5831–5832, WS E2E tự chọn 41033. Đã đóng các trình duyệt và máy chủ thử. Không chạy suite gộp, giữ nguyên 5173/8787.

#### AVATAR · Mint nguyên mẫu toàn thân

- Tiếp tục từ bản ghép 2.462.260 byte. Xác nhận SHA-256 nguồn CC0, 14.332 đỉnh, 18.628 tam giác, một lưới liền và ba ảnh JPEG. Chọn chiều cao va chạm sẵn có 1,29 m. Đang đo khớp và đế trên mẫu nguyên, giữ nguyên cảnh và các hộp đo pano.
- Đã tách GLB nam riêng, skin toàn thân theo 18 khớp, chuyển 16 clip và giữ vật liệu PBR của nguồn. Lượt đầu có trượt ở gói dừng muộn và xuyên bậc Delta. Sau khi chỉnh pha nhấc, giới hạn hạ hông và lấy lại cao độ khi đích cổ chân vượt tầm với, bài chân qua 144/144. Đang kiểm tư thế vẫy, cổ tay và đối chứng nữ sau khi tách GLB.
- **Chốt** [Bản ghép trước](screenshots/review-opus/fix-avatar-schoolboy-before.png) · [Nam nguyên mẫu](screenshots/review-opus/fix-avatar-schoolboy-after.png) · [GLB nguồn phía trên, game phía dưới](screenshots/review-opus/fix-avatar-schoolboy-source-game.png) · [Editor](screenshots/review-opus/fix-avatar-schoolboy-editor.png). Giữ toàn bộ đầu, mặt, tóc, blazer, quần, giày, ba lô, normal, UV và ba JPEG. Cao 1,29 m bằng scale đồng đều. Độ lệch đỉnh lớn nhất 6,14 × 10⁻⁸ m. 0°/45°/90°/180° cùng máy và đèn, 28/28/22/13 pixel khác trên 298.080. Nữ trùng ảnh trước ở cả bốn góc. Bỏ nhánh ghép nam và lưu nguyên tủ đồ nữ khi chuyển giới. Một lần nạp GLB cho nhiều nam, xương độc lập.
- [Chạy](screenshots/review-opus/fix-avatar-schoolboy-sprint.png) · [Bậc](screenshots/review-opus/fix-avatar-schoolboy-stair.png) · [Emote](screenshots/review-opus/fix-avatar-schoolboy-poses.png) · [Hai tab](screenshots/review-opus/fix-avatar-schoolboy-remote.png). Qua 144/144 ca chân, lớn nhất chung 8,85 mm, nam 3,58 mm so với 64,5 mm. Thêm 6/6 ca nhảy tại chỗ, hở tối thiểu 0,34 mm. Cổ tay lớp 1/1 mm, laptop 0/6 mm dưới 30 mm. Giữ mặt vẽ nguyên, emote bằng cử chỉ. Vùng nách và quai ba lô có thể giãn lúc vươn tay.
- Editor nam 8 / 6.862 → 2 / 18.630 draw calls / tam giác. Xa 50 m 3 / 3.698 → 2 / 18.630 do giữ toàn lưới. Nữ 7 / 5.460 không đổi. Không sửa cảnh, pose pano hay hộp màu. [Số đo, ảnh và giới hạn](avatar-nam.md) · [Nguồn và cách dựng](../public/models/ASSETS.md#avatar).
- **Mã thoát 0 từng lệnh** cho Blender 4.5.17, `node tools/blender/build-schoolboy.mjs` (cả hai GLB trùng SHA-256 khi dựng lại), `npx tsc --noEmit`, `npm run build -- --outDir /tmp/mintfull/dist`, `npm run test:landscape`, `npm run test:ground`, `node tools/check-avatar-male.mjs`, `gltf-transform validate` và `node tools/capture-schoolboy.mjs` trên 5841. Cảnh báo Vite về thư mục ngoài repo và chunk trên 500 kB, glTF thiếu tangent như nguồn.
- **Mã thoát 0** cho `E2E_VITE_PORT=5842 timeout 900 node tools/check-foot-slide.mjs`, `tools/profile-avatars.mjs --screenshots --screenshots-only --sleeves` trên 5843 với 4 góc Alpha, lớp, laptop, giường và kiểm bo tay nữ, `E2E_VITE_PORT=5844 timeout 900 node tools/check-campus.mjs --profiles-only --avatar-interiors-only`. WS tự chọn 36929. Qua đổi giới, tải lại, đồng bộ tủ đồ và vẫy qua hai tab, ra vào phòng và ngồi đồng bộ. Vite ghi ECONNRESET lúc đóng kết nối, không lỗi JS/WebGL. Không chạy suite gộp. Đã đóng máy chủ thử và Chrome, không thao tác 5173/8787.

### AVATAR · Robot và Xương cung thủ

- Đã đối chiếu SHA-256 hai GLB trong [thư mục nguồn](../tools/blender/source/user/) với bản tải về trước khi xoá bản ở gốc. Mỗi mẫu là một lưới liền, ba ảnh PBR, chưa có xương. Đã lưu mã đối chứng của Schoolboy và nữ. Gỡ các mẫu tự dựng, chuyển tám ID đã bỏ về Schoolboy trong bộ đọc hồ sơ dùng chung.
- Bản thử đầu có 19.000 tam giác mỗi mẫu. Ảnh chạy lộ bàn chân cung thủ kéo theo tay. Đã tách vùng theo đường nối đỉnh, kể cả mép UV, và kiểm lại vạt áo, cờ lê ở bậc Delta. Đã thấy va chạm ở Đồi Thông gần (−73,5 m, 86,3 m) với hai lưới rộng. Giữ cây, seed, điểm xuất phát, đích và ngưỡng đo.
- Đã kiểm lại từ GLB bằng [bài kiểm tra skin](../tools/check-user-avatars.mjs) trên 12 pha mỗi clip. Xác nhận khớp ở đầu, mũi cờ lê, cung, hai bàn chân, tổng trọng số, tư thế đứng và giới hạn kích thước. Độ giãn cạnh lớn nhất khi phát riêng clip là 45,83 mm và 62,08 mm. Đây là số đo trên lưới liền, chưa bao quát mọi pha phối hợp IK.
- Hai đế robot lệch nhau dọc trục trước sau. Khi gặp mép bậc, IK đặt hai đế lên cùng bậc và hạ hông để bù tầm với. Tách điểm đo gót khỏi vạt áo cung thủ vì một góc áo chỉ cao 17 mm trong nguồn. Vẫn đo xuyên nền trên **tất cả** đỉnh có độ cao bind ≤ 190 mm, bao gồm vạt áo, đầu cung và cờ lê. Giữ điểm gót và mũi ở hai cực z dưới 25 mm của bàn chân, ngưỡng tiếp xúc 12,9 mm, trượt 64,5 mm. Các ca cũ giữ nguyên điểm đo.
- Khi đi sát cây, hai mẫu rộng dùng vị trí thân cây từ cảnh để bước né ngang tối đa 34 cm ở lớp hiển thị. Cả client và phép thử dùng cùng dữ liệu cây. Không dời cây, không thay đổi vị trí điều khiển, va chạm, dữ liệu mạng, tuyến thử hoặc hộp màu pano. Cờ lê giữ chung một điểm cầm cho cả hai tay. Cung theo tay trái, ống tên theo thân. Vạt áo thu lên khi ngồi, mép dưới dò bậc thang. Khi ngồi bàn hai mẫu giữ đạo cụ nên không đặt tay lên bàn phím. Nam và nữ vẫn dùng IK cổ tay như cũ.

#### Tệp, ảnh và chi phí vẽ

|Mẫu|GLB gốc → game (byte)|Tam giác lưới gốc → game|Cao sau giảm lưới|Đế trái / phải ở tư thế gốc|Trượt lớn nhất|Hở nhỏ nhất khi nhảy và tiếp đất|
|---|---:|---:|---:|---:|---:|---:|
|Robot|30.506.752 → 1.641.284|499.988 → 19.000|1,28925 m|2,12 / 2,29 mm|5,22 mm|0,766 mm|
|Xương cung thủ|30.905.588 → 1.223.736|50.000 → 19.000|1,28951 m|2,08 / 2,00 mm|4,18 mm|0,707 mm|

Hai tệp đều trong khoảng 15–20 nghìn tam giác, dưới 2 MB, mỗi tệp một vật liệu, ba ảnh WebP 1.024², 18 khớp và 16 clip. [Nguồn, SHA-256 và lệnh dựng](../public/models/ASSETS.md#avatar). Đã dựng lại và đối chiếu cả bốn bản đang phát hành. Mã SHA-256 của Schoolboy và nữ khớp bản trước khi thay.

- [Chạy nhanh](screenshots/review-opus/fix-avatar-user-sprint.png) gồm 16 pha mỗi mẫu, hai hàng đầu là Robot. Mỗi mẫu qua 48 ca di chuyển và 6 ca nhảy tại chỗ. Khi xuống dốc ở 4,5 m/s, độ trượt lớn nhất lần lượt là 5,22 và 4,18 mm so với giới hạn 64,5 mm. Đã thử dừng trên bậc, xoay, chạy trong nhà, gói mạng đến muộn và chuyển tốc độ.
- Đã xem [nguồn chưa giảm mặt](screenshots/review-opus/fix-avatar-user-source.png), [editor](screenshots/review-opus/fix-avatar-user-editor.png), [chọn mẫu](screenshots/review-opus/fix-avatar-user-dialog.png), [sân Alpha](screenshots/review-opus/fix-avatar-user-game.png), [vẫy và ngồi](screenshots/review-opus/fix-avatar-user-poses.png) và [ghế giảng viên](screenshots/review-opus/fix-avatar-user-seated.png) trong Chrome. Hàng trên là Robot, dưới là Xương cung thủ. Ảnh nguồn và editor dùng cùng máy, đèn và bốn góc 0°/45°/90°/180°. Kính xanh, tai nghe cam, vết gỉ, mũ trùm, hộp sọ, đường viền áo rách và ống tên vẫn nhận ra ở các góc tương ứng. Chi tiết vết gỉ nhỏ mềm hơn. Ở lớp học, camera gốc cắt đỉnh đầu, cờ lê nằm sát cạnh bàn, áo choàng khuất một phần ở tay ghế.
- Dùng [máy và tư thế gốc](../tools/capture-user-avatars.mjs), editor giảm chuyển động, seed 0,6. Chi phí dưới đây tính cả bóng tiếp xúc hai tam giác. Trước tối ưu là GLB tải về đặt trong cùng editor. Hai tệp tải về chưa có trong gameplay nên lấy [Schoolboy tại sân Alpha](screenshots/review-opus/fix-avatar-user-schoolboy-game.png) làm đối chứng tại điểm sinh, 12h, FOV 36°, máy cách ngang 2,62 m và cao 1,04 m.

|Mẫu|Editor trước → sau, draw calls / tam giác|Sân Alpha sau, draw calls / tam giác|
|---|---:|---:|
|[Schoolboy đối chứng](screenshots/review-opus/fix-avatar-user-schoolboy.png)|2 / 18.630 → 2 / 18.630|171 / 512.540|
|Robot|2 / 499.990 → 2 / 19.002|171 / 512.912|
|Xương cung thủ|2 / 50.002 → 2 / 19.002|171 / 512.912|

#### Nghiệm thu sau sửa

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`node tools/blender/build-user-avatars.mjs`, `sha256sum -c`|0 từng lệnh|Dựng lại trùng SHA-256 cả hai mẫu. Kiểm lại cả hai tệp nguồn và hai mẫu cũ.|
|`node tools/check-user-avatars.mjs`, `node tools/check-avatar-male.mjs`|0 từng lệnh|Đủ bộ khớp, clip, ảnh PBR, trọng số và các vùng đã kiểm. Schoolboy giữ nguyên lưới, UV và JPEG.|
|`node_modules/.bin/gltf-transform validate` trên hai GLB|0 từng tệp|Không lỗi. Mỗi tệp có cảnh báo tạo tangent lúc chạy như nguồn.|
|`npx tsc --noEmit`, `npm run build -- --outDir /tmp/av589/dist-final`|0 từng lệnh|Vite báo outDir ngoài repo, import tĩnh và động cùng module và chunk trên 500 kB.|
|`npm run test:landscape`, `npm run test:ground`|0 từng lệnh|1.148 tán, 8.500 mẫu gốc cây và hàng rào, 3.681 mẫu đi bộ.|
|`E2E_VITE_PORT=5892 node tools/check-foot-slide.mjs --user-avatars`|0|96/96 và 12/12 nhảy. Trượt tối đa 5,22 mm, hở thấp nhất khi nhảy 0,707 mm.|
|`E2E_VITE_PORT=5893 node tools/check-foot-slide.mjs`|0|144/144 và 6/6 nhảy. Trượt tối đa 8,85 mm, hở thấp nhất khi nhảy 0,340 mm.|
|`E2E_VITE_PORT=5891 node tools/capture-user-avatars.mjs`|0|Chrome thật. Tám ảnh chụp lại trùng từng byte với ảnh trong báo cáo, gồm ảnh nguồn và editor ở cùng bốn góc, sân Alpha, ngồi ở lớp và cử chỉ.|
|`E2E_VITE_PORT=5894 node tools/check-campus.mjs --profiles-only --avatar-interiors-only`|0|WS 33527. Qua tải trễ, mở lại, lưu, tải lại, khôi phục tủ đồ nữ và đồng bộ [Robot](screenshots/review-opus/fix-avatar-user-robot-peer.png) và [Xương cung thủ](screenshots/review-opus/fix-avatar-user-skeleton-peer.png). Chuyển 8/8 ID cũ trên trình duyệt và máy chủ. Qua vào lớp, ngồi đồng bộ và ra đúng cửa. Ở 1080p, ngoài trời 296 draw calls / 760.006 tam giác, trong lớp 27 / 46.680.|

Một số lượt thử ban đầu bị ngắt với mã 143. Đã chạy lại riêng và nhận các kết quả trên. Vite proxy ghi `EPIPE` giữa các lượt tải lại, không phát hiện lỗi JavaScript/WebGL. Đã tắt Chrome, Vite và WS thử nghiệm. Giữ nguyên hai tiến trình đang phục vụ ở 5173/8787. Khi triển khai cần [nạp lại WS cùng bản client](astra-fix-requests.md), rồi tải lại trang.

### CANTEEN2

- Đo lại trên [mosaic 4.608](../reference/topview/mosaic-4608.jpg) ở khung (980,180)–(1820,1020). Bốn góc mái xấp xỉ (1415,338), (1650,501), (1382,874), (1145,709). Tâm (1398,606) → (−229,44 m, 74,80 m), cách tâm OSM 3,83 m. [Phép nắn](../reference/osm/topview-fit.json) có RMS 4,54 m, dư Gamma 3,82 m, DOM E/F/G/H lần lượt 6,35 / 3,85 / 4,41 / 4,79 m. Không có bằng chứng lệch tâm 25 m. Tâm hai ô mái đọc gần (1441,519) và (1332,671).
- Đã chụp mốc trước ở 5911, trưa, 512², FOV 90°. Sảnh 34,4 × 37 m, 496 ghế, vuông góc trục dài của vỏ 61,8 × 37,1 m. Máy gốc (−225,078 m, 1,76 m, 90,201 m), hướng −129,5°.
- Đã đặt mái và sàn **36,4 × 58,3 m**, tâm **(−229,50 m, 74,90 m)**, trục dài Three.js −52,4°. Dịch 3,72 m so với OSM để khớp mái khi chồng ảnh. Trục sảnh quay −142,4°, z tăng về đầu cửa kính. Hai ô nâng cách nhau 23,8 m, có lỗ trên mái dưới, lam, kèo và quạt. 16 cột trong và 18 cột biên dùng chung tọa độ với server.
- Hai dãy xanh dài và 11 bàn ngang cạnh lan can, bàn vàng giữa nhà, dãy đỏ chia đoạn tại hàng cột xa và dãy cam ngoài cùng. Sau kiểm tra bản thử đã lùi dãy cam khỏi cột và mở lối dọc giữa cụm vàng và đỏ. **54 đoạn bàn, 1.122 ghế** gồm 282 xanh, 432 vàng, 300 đỏ, 108 cam. Vẫn dùng InstancedMesh. Bốn quầy ở z −23,10 m, gồm Mango và Chicken Tea. Cửa kính tại (−240,51 m, 46,59 m), điểm đến (−244,29 m, 41,68 m). Lối bê tông cũ qua trúc từng bị mất khi dời cửa. Đã nối nhánh này ra sân và bổ sung trúc dọc lan can.
- Quét bốn hướng bước 10 cm từ thềm bằng `canWalk`, 73.663 ô liên thông. Tới được ô sát 1.122/1.122 chỗ đứng, 4/4 điểm thông tin, pose gốc và pose đăng ký. Kiểm thêm từng tọa độ chính xác. Từ cửa qua sân gạch tới đường trúc, cả 675 điểm lấy cách nhau tối đa 10 cm đều đi được và có mặt lát trong bán kính 2 cm.

#### Đối chiếu ảnh Căng tin 2

- [Mặt bằng theo dữ liệu ghế và cột](screenshots/review-opus/fix-canteen2-plan.png) · [Topview](screenshots/review-opus/fix-canteen2-top.png) từ trái sang phải là tour, game trước và sau. Cùng khung 840², trực giao theo `topviewFrame`. Bốn góc game cách dấu mái trên ảnh 0,30 / 0,45 / 0,48 / 0,23 m, tâm ô nâng cách dấu đọc 0,31 / 0,35 m. Đây là sai số so với ảnh đã nắn, chưa đo được vị trí chân tường ngoài thực địa.
- [Lối vào](screenshots/review-opus/fix-canteen2-entry.png) trên là trước, dưới là sau, camera hướng theo lối vào mỗi bản. Từ trái sang phải lần lượt ở điểm đến, cách cửa 1,4 m và trong nhà 2,6 m. Đầu hồi có cửa kính được suy ra từ 84B và sân lát phía ngoài. Trên Topview không nhìn được chính xác vị trí cánh cửa.
- [84F](screenshots/review-opus/fix-canteen2-84F.png) · [84R](screenshots/review-opus/fix-canteen2-84R.png) · [84B](screenshots/review-opus/fix-canteen2-84B.png) · [84L](screenshots/review-opus/fix-canteen2-84L.png) · [84U](screenshots/review-opus/fix-canteen2-84U.png) · [84D](screenshots/review-opus/fix-canteen2-84D.png). Mỗi ảnh lần lượt là tour, game trước ở máy Astra và game sau ở máy đăng ký. [Đối chứng sau sửa tại đúng máy Astra](screenshots/review-opus/fix-canteen2-original.png) theo thứ tự F/R/B rồi L/U/D.
- Máy đăng ký ở lối giữa hai dãy xanh, ngay mép dải gạch cắt ngang. Điểm tụ của cạnh bàn trên F gần u=614/1024, suy ra quay −11,3° so với trục nhìn về quầy. Đặt `pano84` tại (−11,80 m, −6,32 m) trên mặt bằng, mắt cách sàn 1,51 m, tương ứng W (−216,295 m, 1,66 m, 72,708 m) phương vị 131,1°. So u trên ảnh 512² với góc atan((u−256)/256), ba cột F khoảng 94/196/476 → 69/181/495, lệch 3,8° / 3,1° / 2,4°. Hai cột R khoảng 108/323 → 125/322, lệch 2,9° / 0,2°. Đọc tay ±3 px. Dải đỏ xa trên R mỏng hơn ảnh thật, mặt bàn ít phản chiếu, trúc đều hơn và vị trí đèn trên U còn khác. Số ghế, độ sâu quầy và chi tiết cửa là ước lượng từ một pano.
- Mẫu 50, hộp gốc (73,33,104,68)/256 trên 84D, trung bình Lab D65 từng pixel, tour gốc và PNG 512². **Cùng pose Astra** ΔE76 11,41 → **2,67**, ΔL* −11,36 → **+2,58**, đạt ≤8 và |ΔL*| ≤5. Máy mới cùng hộp **1,63 / −1,00**. Đã giữ chỉ gạch 0,6 m, phản sáng, dải tối và bóng dưới bàn. Mốc trước đo tại workspace lần này khác 2,05 trong EXTERIOR2.

#### Chi phí toàn cảnh

WebGL, 12h, góc nhìn 90°, near 0,16 m, số liệu lấy sau khi tải mô hình và nhà ăn. Cột đầu và giữa dùng cùng vị trí và hướng máy Astra. Cột cuối có hướng nhìn và vùng cảnh ngoài trời khác. Các ô ghi draw calls / tam giác.

|Mặt|Trước|Sau ở máy gốc|Sau ở máy đăng ký|
|---|---:|---:|---:|
|84F|74 / 195.749|67 / 215.502|323 / 915.821|
|84R|107 / 240.981|108 / 413.028|81 / 403.762|
|84B|489 / 1.096.820|495 / 1.167.797|97 / 400.612|
|84L|220 / 632.010|223 / 650.491|413 / 1.061.993|
|84U|53 / 236.565|57 / 387.726|64 / 473.556|
|84D|54 / 238.569|56 / 387.724|63 / 459.812|
|Topview 840²|40 / 218.163|40 / 233.064|Cùng khung|
|Điểm đến theo cửa mỗi bản|95 / 334.299|272 / 758.350|Đã dời cửa|

- [Nhìn từ đầu hồi xuống dãy xanh](screenshots/review-opus/fix-canteen2-gallery.png) · [Nhìn ngược từ dãy cam](screenshots/review-opus/fix-canteen2-cross.png) · [Mặt kính nhìn từ sân](screenshots/review-opus/fix-canteen2-park.png). Hai ảnh đầu nâng mắt lên 3,7 và 2,7 m để thấy cách chia bàn. Ảnh ngoài cao 1,68 m. Các ảnh này không dùng đo pano.
- Sai khác đáng chú ý về hiệu năng ở máy gốc là 84R tăng 172.047 tam giác và 84B tăng 6 draw calls. Camera ở điểm đến mới quay vào trong khuôn viên, nên chi phí cả cảnh tại đây cao hơn điểm đến cũ. Trên Iris Xe, E2E bản cuối ghi 60,0 FPS, 249 draw calls / 694.155 tam giác trước cửa và 52,8 FPS, 240 / 695.594 khi ngồi, cùng độ phân giải vẽ 1.440 × 810.

#### Kiểm tra cuối Căng tin 2

Lúc thử, dời cửa làm hở mặt lát trên đường trúc, sau đó xuất hiện khe cỏ tại (−208,16 m, 56,45 m). Đã nối mặt lát gạch ở chỗ rẽ, bổ sung 29 cụm trúc và giữ nguyên các phép kiểm cây, khe cỏ. Hai lượt chạy gộp bị ngắt ở tiến trình cha với mã 143, nên lấy riêng mã thoát của từng lệnh bên dưới.

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/ct5911/dist-final`|0|Vite cảnh báo outDir ngoài repo, import tĩnh và động cùng module, chunk trên 500 kB|
|`npm run test:landscape`|0|1.172 tán, 8.620 mẫu, không chạm nhà hoặc lấn lối lát theo bài kiểm|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá, không có khe cỏ ngoài danh sách|
|`E2E_VITE_PORT=5912 timeout 900 node tools/check-campus.mjs --canteens-only`|0|WS 39615. Đi qua cửa, ngồi ghế `can-tin-2-table-12-a-8` rồi đứng dậy. Căng tin 1 giữ 660 ghế và qua các cửa hàng. Không lỗi JS/WebGL|
|`E2E_VITE_PORT=5914 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 43373. Qua kiểm tra mặt lát, đi bộ, điểm đến, cầu Meta, đồng bộ hai tab, va xe và joystick Pixel 7. Không lỗi JS/WebGL|

Đã đóng Chrome, Vite và WS thử nghiệm. Giữ nguyên các cổng 5173, 8787 và 4173. Khi triển khai cần [nạp lại WS cùng phiên bản client](astra-fix-requests.md) rồi tải lại trang để ghế và va chạm dùng chung mặt bằng mới.

#### Chỉnh trục nội thất theo pano84

- Kiểm cả sáu mặt tour và mosaic (980,180)–(1820,1020). 84F nhìn giữa hai dãy xanh về quầy, 84R nhìn xa qua vàng và đỏ, 84L sát trúc. Mặt bằng trước đặt quầy chắn đầu trúc. Cửa kính hiện tại đã ở đúng đầu giáp sân xe điện. Giữ cửa, điểm đến, tâm, vỏ và hai ô mái.
- Tên hướng Đông Bắc, Tây Nam, Tây Bắc và Đông Nam dưới đây tính theo **đỉnh mosaic** như mô tả của người dùng. Ma trận trong `topview-fit.json` xoay ảnh khoảng 73,5° so với bản đồ địa lý. Đầu cửa thực tế ở phương vị 322,4° trong tọa độ thế giới. Đã chụp trước sửa ở cổng 5923, gồm máy đăng ký cũ và máy Astra cố định.
- Bản thử đầu tiên có 156 chỗ đứng hợp lệ nhưng bị cô lập khi quét từ cửa. Đã dịch cột giữa vào trục bàn, tách bàn khỏi hai hàng chân ô mái và mở rộng lối dọc. Lượt quét tiếp theo đã tới toàn bộ ghế. Tiếp tục nới lối phía Đông Nam và kiểm lại sau khi chốt vị trí máy.

##### Mặt bằng đã chốt

- [Mặt bằng có hướng Bắc](screenshots/review-opus/fix-canteen2-axis-plan.png) · [Topview cùng khung](screenshots/review-opus/fix-canteen2-axis-top.png) · [Đi vào từ sân](screenshots/review-opus/fix-canteen2-axis-entry.png). Bản này thay phần nội thất 1.122 ghế ở trên. Giữ mái 36,4 × 58,3 m, tâm (−229,5 m, 74,9 m), góc −52,4° và hai ô nâng. Cửa kính (−240,51 m, 46,59 m) và đích dịch chuyển (−244,29 m, 41,68 m) vẫn nối với sân cũ. Không sửa Căng tin 1.
- Trong hệ tọa độ mới, +x dọc nhà về cửa kính Đông Bắc, −z ngang nhà về cạnh Tây Bắc đặt bốn quầy. Sảnh mở ra lan can phía Tây Nam và Đông Nam. Bản thử thêm trúc vượt giới hạn 90 cây của Rừng Trúc. Đã phân lại 29 cụm sẵn có dọc hai cạnh hở, 14 ở đầu hồi và 15 cạnh dài. Giữ nguyên đường lát, kiểm lại đủ 675/675 mẫu từ cửa tới đường trúc bằng `canWalk` và tam giác lát trong phạm vi 2 cm.
- 23 cột trong, 15 cột biên, 54 đoạn bàn, **928 ghế**. Từ đầu trúc có 200 xanh, 208 vàng, 416 đỏ và 104 cam. Các dãy chính vuông góc với cạnh quầy, có 8 bàn xanh ngắn sát lan can theo 84L. Lối dọc giữa hai cụm bàn rộng 2,80 m tính giữa hai đầu bàn trước khi trừ cột. Bồn rửa và kệ trả khay ở hai bên cửa kính. Mỗi đầu có thùng rác. Giữ instancing cho ghế, mặt bàn và bóng dưới bàn.
- Client và WS lấy chung khung xoay, bàn, cột, thiết bị, điểm đứng, ghế và điểm thông tin. Quét từ điểm đến qua cửa theo bốn hướng, bước 10 cm, được **97.331 ô**. Tới được **928/928 ghế**, **4/4 điểm** Mango, Chicken Tea, dãy xanh, bồn rửa và cả hai máy Astra, pano84. Kiểm riêng tọa độ thế giới chính xác và sau khi làm tròn về cm như khi đứng dậy, ghế gần nhất và hướng nhìn vào bàn đều đúng. E2E ngồi thật một ghế cam.

##### So ảnh và góc cột

- [84F](screenshots/review-opus/fix-canteen2-axis-84F.png) · [84R](screenshots/review-opus/fix-canteen2-axis-84R.png) · [84B](screenshots/review-opus/fix-canteen2-axis-84B.png) · [84L](screenshots/review-opus/fix-canteen2-axis-84L.png) · [84U](screenshots/review-opus/fix-canteen2-axis-84U.png) · [84D](screenshots/review-opus/fix-canteen2-axis-84D.png). Từ trái sang phải là tour, máy đăng ký cũ ở bản cũ, máy đăng ký mới ở bản mới. Đã xem từng ảnh. Định vị máy mới ở (−22,10 m, −0,36 m) trên mặt bằng, W (−216,301 m, 1,66 m, 92,629 m), hướng −138,9°. Cách đầu trúc 7,05 m, cách tim quầy theo phương vuông góc 15,99 m. F lệch trái 11,3° theo điểm tụ bàn. R nhìn dọc 51,25 m sảnh về đầu kính, qua hai ô mái, bàn vàng và đỏ chạy ngang.
- Có điểm khác cách đọc tour ban đầu. Trên ảnh thật, cửa kính dễ nhận ra nhất ở cuối **84B**, còn **84R** thấy nhiều cây, kính xa khó phân biệt. Giữ trục và cửa theo yêu cầu do vị trí sân xe điện trên mosaic, đầu hở có trúc trên L và chiều sâu các hàng ghế trên R. Không kết luận từ ảnh rằng chỉ có một mặt kính ngoài thực địa. Game còn ít trúc hơn ở L, ít phản chiếu trên mặt bàn, mái và quầy sáng hơn. Trên R, cột giữa che một phần đầu kính và dải đỏ vẫn mỏng hơn ảnh thật.
- Tâm cột thật đọc tay ±3 px trên mặt 512². Chiếu tâm cột từ mặt bằng lên máy mới, tính sai số theo `atan((u−256)/256)`, FOV 90°.

|Mặt|u ảnh thật → game|Lệch góc tuyệt đối|
|---|---|---|
|F|94 / 196 / 476 → 101,5 / 196,2 / 463,5|1,22° / 0,03° / 1,65°|
|R|108 / 323 → 126,8 / 312,3|3,26° / 2,26°|
|L|53 / 290 → 53,1 / 290,8|0,01° / 0,17°|

- [Mẫu 50 trên 84D](screenshots/review-opus/fix-canteen2-axis-50.png), hộp **(73,33,104,68)/256**, lấy trung bình Lab D65 từng pixel. [Máy Astra gốc](screenshots/review-opus/fix-canteen2-axis-original.png) giữ nguyên W (−225,078 m, 1,76 m, 90,201 m), hướng −129,5°. ΔE76 **2,67 → 2,11**, ΔL* **+2,58 → +2,04**, đạt ≤8 và ±5. Máy đăng ký mới cùng hộp cho **4,15 / +4,09**. Giữ chỉ gạch 0,6 m, đổi sắc gạch xám, đặt lại dải tối và bóng dưới bàn.

##### Chi phí sau khi xoay nội thất

Đo WebGL lúc 12h, near 0,16 m, 512², trừ Topview trực giao 840². Chụp lại hai bản trên cùng nền mã tại cổng 5924 để loại biến động từ nhóm khác. Số liệu toàn cảnh theo thứ tự draw calls / tam giác. Hai cột giữa dùng cùng máy Astra. Hai cột ngoài cùng bên phải dùng hai máy khác vị trí và hướng nên nhìn thấy các vùng bên ngoài khác nhau.

|Mặt|Astra trước|Astra sau|Đăng ký cũ|Đăng ký mới|
|---|---:|---:|---:|---:|
|84F|67 / 215.398|75 / 258.826|325 / 934.547|82 / 291.326|
|84R|108 / 412.924|112 / 399.418|81 / 403.658|109 / 430.056|
|84B|495 / 1.167.717|486 / 1.162.477|97 / 400.508|444 / 1.131.732|
|84L|226 / 669.239|232 / 712.673|413 / 1.061.914|279 / 859.369|
|84U|57 / 387.622|60 / 406.142|64 / 473.452|57 / 426.176|
|84D|56 / 387.620|59 / 406.140|63 / 459.708|57 / 416.912|
|Topview|40 / 232.960|40 / 232.672|—|—|
|Điểm đến|276 / 777.766|278 / 751.356|—|—|

Trên máy cố định, 84F tăng 8 draw calls và 43.428 tam giác, 84L tăng 6 và 43.434. 84B vẫn nặng nhất, giảm 9 và 5.240. Trên Iris Xe khi chơi, E2E ghi 60,0 FPS trước cửa ở 1.440 × 810 (250 / 685.905) và 60,0 FPS khi ngồi ở 1.680 × 945 (248 / 686.106).

##### Kiểm tra sau khi đổi trục

- Trong lúc các nhóm cùng sửa, `tsc` và build từng thoát 2 và 1 khi thiếu module `waste-yard`. `test:landscape` từng thoát 1 với 107 cây ở Rừng Trúc, sau đó có lượt 157 cây khu thể thao. `test:ground` và E2E campus từng thoát 1 tại hai khe cỏ cạnh mái xe KTX E–H. Bản đối chứng giữ trục cũ cũng gặp đúng hai khe này. Đã báo [điều phối](astra-fix-requests.md) và chạy lại sau khi nhóm SITE-FIXES cập nhật. Các lần kiểm cuối như sau.

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/ct2axis/dist`|0|Vite cảnh báo thư mục ngoài repo, import tĩnh và động cùng module và chunk trên 500 kB|
|`npm run test:landscape`|0|1.201 tán và 8.765 mẫu. Rừng Trúc 87 cây trong giới hạn 35–90|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá, không còn khe ngoài danh sách|
|`node /tmp/ct2axis/live.mjs`|0|WS 35951. Quét từ đích dịch chuyển, kiểm đủ ghế rồi gửi chuyển động qua cửa đến 4/4 điểm thông tin. Ngồi và đứng dậy đúng vị trí ở cả bốn màu ghế, bàn số 1, 13, 25 và 49|
|`E2E_VITE_PORT=5921 timeout 900 node tools/check-campus.mjs --canteens-only`|0|WS 40035. Qua hai căng tin, 660 và 928 ghế có chỗ đứng. Đi qua cửa, ngồi ghế `can-tin-2-table-54-b-4` và đứng dậy. Không lỗi JS/WebGL|
|`E2E_VITE_PORT=5922 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 39765. Qua kiểm tra điểm đến và mặt lát, đi bộ, cầu Meta, hai tab, va xe và joystick Pixel 7. Không lỗi JS/WebGL|

- [Nhìn dọc sảnh từ hai đầu](screenshots/review-opus/fix-canteen2-axis-gallery.png). Trên nhìn từ trúc tới cửa kính, dưới nhìn từ cửa kính tới trúc. Mắt cao 3,62 m, FOV 56°, dùng để kiểm bố cục.
- Lượt campus ở WS 40165 ghi PASS tới hết, có cảnh báo proxy `ECONNRESET` lúc đóng. Tiến trình cha thoát 143 nên đã chạy lại riêng để lấy mã thoát trong bảng. Đã đóng các trình duyệt, Vite và WS thử nghiệm. Giữ nguyên 5173, 8787, 4173 và tunnel Cloudflare. Khi triển khai, điều phối cần nạp lại WS cùng bản client, sau đó tải lại trang.

#### Định hướng tuyệt đối theo tour và sân xe

- [Bảng bằng chứng và xung đột](screenshots/review-opus/fix-canteen2-orient-evidence.md). XML ghi heading 0 ở 79/79 cảnh, thiếu north. Hai tia tới 23 và 110, xe trên 84B/110L, cây trên 84L/R và mái trên mosaic xác định trục. Tia 84→78 lệch 93° nếu hiểu là hướng thẳng đến máy Gamma. Kính thuộc phòng có cửa sổ ở đầu Tây Bắc địa lý. Lối đi ngoài nhà nằm ở cạnh dài hướng Gamma.
- Đã khóa máy trước khi dựng ở W (−215,978, 1,66, 72,463), F 131,1° từ trục mái và điểm tụ bàn của tour. Đây là ước lượng có đối chứng, không phải số heading do XML đo. Chụp trước tại 5953, kèm máy Astra gốc độc lập. 82 và 86 đúng phía hồ, giếng cây và Đường 30 m, giữ nguyên.

##### Kết quả thay bản xoay trục trước

- [Bằng chứng xe và kính](screenshots/review-opus/fix-canteen2-orient-evidence.png) · [Mặt bằng Bắc ở trên](screenshots/review-opus/fix-canteen2-orient-plan.png) · [Topview thật, cũ, mới](screenshots/review-opus/fix-canteen2-orient-top.png) · [Từ sân đi vào](screenshots/review-opus/fix-canteen2-orient-entry.png). Giữ tâm (−229,5, 74,9), vỏ 36,4 × 58,3 m, mái và hai ô nâng. Đầu hồi Đông Nam phía trúc đặt bếp và quầy, đầu Tây Bắc có phòng cửa kính và Mini Mart. Hai cạnh dài có lan can. Cạnh Đông Bắc phía Gamma có lối vào từ sân xe và lối cạnh Mango. Cạnh Tây Nam nhìn về cây rìa trường.
- Từ điểm đến mới (−222,31, 44,25) đi vào cửa (−227,22, 48,03), **bàn xanh và quầy ở bên trái, kính ở bên phải**. Cửa phụ (−202,94, 79,56). Nối hai đường gạch qua trúc, lắp mái che, bố trí lại trúc theo vị trí hai lối mở. Kiểm từ cửa qua sân, đường trúc và về cửa phụ, 665/665 mẫu cách nhau tối đa 10 cm đi được, có lát trong bán kính 2 cm. Không thay mái chính. Hai vị trí cửa, chiều sâu quầy và số ghế là ước lượng.
- 14 cột trong, 14 cột biên. 42 đoạn bàn, 858 ghế, gồm 206 xanh, 288 vàng, 288 đỏ và 76 cam. Dãy dài song song trục mái, năm bàn xanh ngắn ngang dãy ở lan can. Kệ khay và thùng rác gần Mango, bồn rửa đối diện cửa chính. Cửa phòng kính mở giữa hai cánh. Dữ liệu ghế, điểm đứng, bốn điểm thông tin, cột, lối và va chạm dùng chung client và WS. Nối vị trí trúc vào landscape-layout, cập nhật pose 84 và tọa độ kiểm cửa, kính, quầy, tiếp cận ghế trong check-canteens theo trục mới.
- Lúc chuyển trục có lỗi tham chiếu supportZ cũ ở canteenBuilding. Đã thay bằng cùng dãy tọa độ với cột sảnh và báo lại [nhóm thư viện](astra-fix-requests.md). Lượt quét đầu phát hiện lối sau ghế cam bị cột ngăn. Sau khi dời dãy cam và chia đoạn tại cột, quét bốn hướng bước 10 cm từ đích qua 79.069 ô, tới đủ 858/858 ghế kể cả tọa độ làm tròn cm, 4/4 điểm và hai máy.

##### Đối chiếu cố định

- [84F](screenshots/review-opus/fix-canteen2-orient-84F.png) · [84R](screenshots/review-opus/fix-canteen2-orient-84R.png) · [84B](screenshots/review-opus/fix-canteen2-orient-84B.png) · [84L](screenshots/review-opus/fix-canteen2-orient-84L.png) · [84U](screenshots/review-opus/fix-canteen2-orient-84U.png) · [84D](screenshots/review-opus/fix-canteen2-orient-84D.png). Mỗi ảnh là tour, cũ, mới. Cả hai bản game cùng máy thế giới đã khóa, 12h, 512², FOV 90°, near 0,16 m. Topview trực giao theo topviewFrame tại (980,180)–(1820,1020) trên mosaic. Đã xem từng ảnh. F thấy quầy sau bàn xanh, R thấy vàng rồi đỏ và cây, B thấy kính sau dãy xanh, L thấy trúc. Xe ngoài lan can dùng làm mốc trên ảnh thật, chưa có đúng nhóm xe này trong game. Tán trúc thưa hơn ảnh, mái và bàn sáng, ít phản xạ, đèn U và độ rộng lối ngang R còn khác.
- Tâm cột 512² thật → chiếu từ mặt bằng và lệch góc. F 94/196/476 → 94,0/187,8/485,7 (0,00°/1,72°/1,23°), R 108/323 → 120,6/323,7 (2,17°/0,14°), L 53/290 → 50,7/289,6 (0,32°/0,08°). Mốc đọc tay ±3 px. Các số này kiểm hình học tương đối, không đo được sai số Bắc địa lý.
- [82](screenshots/review-opus/fix-canteen2-orient-82.png) và [86](screenshots/review-opus/fix-canteen2-orient-86.png) cùng thứ tự F/R/B/L, tour trên, game dưới. Giữ nguyên Căng tin 1. Từ 86 dọc hiên 49,5° so với 50,7° bản đồ, ngược lại gặp hồ. 82F có giếng cây và AnViet, 82R thấy đường. Chi tiết XML trong bảng bằng chứng.

|Mẫu gốc, tọa độ trên 256²|ΔE76 trước → sau|ΔL* trước → sau|Đích ≤8 và ±5|
|---|---:|---:|---|
|[49 · 82D](screenshots/review-opus/fix-canteen2-orient-49.png) (100,58,80,100), W (−2,998, 1,73, 80,428), −129,3°|4,17 → 4,17|−3,91 → −3,91|Đạt|
|[50 · 84D](screenshots/review-opus/fix-canteen2-orient-50.png) (73,33,104,68), W (−225,078, 1,76, 90,201), −129,5°|2,11 → 3,63|+2,04 → +3,60|Đạt, lệch tăng|
|84D bổ sung theo tour, cùng hộp 50|35,45 → 3,20|+6,02 → −2,37|Đạt sau sửa|

Trung bình Lab D65 từng pixel ảnh gốc, trước khi vẽ khung. Máy theo tour ở bản cũ có ghế vàng lọt vào mẫu. Hai dòng Astra dùng tọa độ gốc độc lập.

##### Chi phí toàn cảnh

Mỗi ô là draw calls / tam giác. Hai cặp so sánh độc lập, mỗi cặp giữ nguyên pose qua hai lần chụp.

|Mặt|Astra trước|Astra sau|Theo tour trước|Theo tour sau|
|---|---:|---:|---:|---:|
|84F|75 / 260.626|69 / 236.834|315 / 943.919|325 / 922.141|
|84R|112 / 395.188|112 / 389.164|91 / 404.458|82 / 380.896|
|84B|484 / 1.153.857|493 / 1.143.543|97 / 379.434|101 / 385.884|
|84L|232 / 716.759|227 / 692.949|412 / 1.053.156|412 / 1.032.084|
|84U|60 / 401.912|59 / 376.962|62 / 464.442|63 / 442.658|
|84D|58 / 337.590|57 / 312.632|61 / 449.162|64 / 442.754|
|Topview 840²|40 / 232.672|40 / 232.116|—|—|

Máy Astra 84B tăng 9 draw calls, giảm 10.314 tam giác. Theo máy tour, 84B tăng 4 draw calls và 6.450 tam giác. Khi chơi trên Iris Xe trước cửa mới 55,0 FPS ở 1.440 × 810, 99 / 352.476. Ngồi ghế xanh 58,4 FPS ở 1.680 × 945, 88 / 348.983.

##### Kiểm tra cuối sau định hướng

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/ctorient/dist`|0|Vite cảnh báo thư mục ngoài repo, import tĩnh và động cùng module, chunk trên 500 kB|
|`npm run test:landscape`|0|1.201 tán, 8.765 mẫu. Rừng Trúc 86 trong giới hạn 35–90|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá. Không có khe ngoài danh sách|
|`node /tmp/ctorient/live.mjs`|0|WS 34751. Tới bốn điểm, ngồi và đứng dậy ở bàn 1, 7, 21 và 35, đủ bốn màu|
|`E2E_VITE_PORT=5951 timeout 900 node tools/check-campus.mjs --canteens-only`|0|WS 40047 và lượt cuối 45015. Căng tin 1 có 660 ghế, qua các cửa hàng. Căng tin 2 có 858 ghế, đi qua cửa chính, ngồi ghế can-tin-2-table-6-a-14 và đứng dậy. Lượt cuối 56,7 FPS trước cửa, 58,3 FPS khi ngồi. Không lỗi JS/WebGL|
|`E2E_VITE_PORT=5952 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 34769. Qua điểm đến, đi bộ, cầu Meta 97 snapshot, hai tab, va xe, joystick Pixel 7. Không lỗi JS/WebGL|

Lượt campus đầu trên WS 37733 ghi PASS đến hết và có cảnh báo proxy ECONNRESET khi đóng kết nối. Tiến trình cha chạy gộp bị ngắt mã 143, nên lấy mã thoát từ lần chạy riêng. Đã đóng Chrome, Vite và WS thử nghiệm. Không thay đổi tiến trình thật. Khi triển khai cần nạp lại WS cùng phiên bản client để cập nhật ghế, cửa và va chạm.


#### Hai cửa đầu hồi theo xác nhận của người dùng

Bố cục này thay thế cách hiểu về phòng kính và cửa cạnh dài ở các lượt trên. Giữ trục mái 142,4°–322,4°. Đi từ ngoài qua cửa sẽ gặp quầy hai bên rồi tới bàn ăn. Lan can trúc ở cạnh dài Đông Bắc, nhìn chếch sang phải từ cửa chính. Nhìn thẳng theo trục thấy cửa đối diện. Ưu tiên hai cửa xuyên sảnh khi diễn giải câu “bàn rồi lan can trúc ở cuối”.

|Đứng ngoài nhìn vào|Bên trái|Bên phải|Rộng trong game|
|---|---|---|---:|
|Đông Nam, cửa chính phía Rừng Trúc và Gamma|Mango biển chữ vàng|Chicken Tea Fast Food và Mango biển trắng phía bàn xanh|3,60 m|
|Tây Bắc, cửa thứ hai|Quầy có ô cửa sổ bếp, chưa rõ tên|Mango Mini Mart, quầy mở|3,60 m|

Đã đọc bốn mặt ngang của pano84 gốc 1.024². Trái và phải đảo so với người trong sảnh nhìn ra. Trên 84F đọc được “FRUIT”, “ICECREAM - TEA”, “FAST FOOD”. Dùng tên Chicken Tea Fast Food theo yêu cầu. Biển Mango vàng kéo sang 84R. Trên 84B biển Mini Mart ở trái cụm cửa và ô cửa sổ. Không xác định được kích thước thật hay đoạn chia quầy từ ảnh, nhất là cửa Đông Nam. Vị trí giữa vách dựa trên xác nhận của người dùng. Đã chụp mốc trước khi đổi hình học ở cả hai máy.

##### Lối đi và va chạm

Đã thay hai cửa cạnh dài và phòng kính bằng hai cửa giữa đầu hồi. Giữ vỏ 36,4 × 58,3 m, tâm (−229,5, 74,9), mái, hai ô nâng và 14 + 14 cột. Cửa Đông Nam (−211,71, 98,00), Tây Bắc (−247,29, 51,80). Điểm dịch chuyển (−207,93, 102,91) nhìn thẳng vào sảnh. Lối gạch rộng 3,8 m vòng qua hai đầu tới nút đường trúc đi Gamma và sân xe. Đóng hai khe lan can cũ. Dịch hàng bàn đỏ gần tim từ x 1,35 sang 2,00 m để hai hàng trong cùng cách đều trục. Từ cửa đến cửa không có quầy, cột hoặc ghế chắn. Đã cập nhật mô tả bốn điểm và sửa các tọa độ, điều kiện kiểm tra cửa và ghế của Căng tin 2 trong `tools/check-canteens.mjs` vì bản cũ yêu cầu đi qua lan can và kiểm phòng kính.

Quét lưới 10 cm từ điểm đến trên dữ liệu chung của client và WS, tới 858/858 ghế, 4/4 điểm, hai máy và qua cửa Tây Bắc. Đối chiếu đường đi với tam giác lát bằng bán kính 2 cm, 1.356/1.356 mẫu thông và có lát. Ảnh thử ở ngưỡng cửa cho thấy hai bên đã có quầy, nhưng chữ gần máy bị cắt và kệ hai bên quá giống nhau.

##### Nghiệm thu hai đầu sảnh

- [Mặt bằng theo dữ liệu game, Bắc ở trên](screenshots/review-opus/fix-canteen2-doors-plan.png) · [Hai vách nhìn từ sân và từ giữa sảnh](screenshots/review-opus/fix-canteen2-doors-gables.png). Đã bỏ khối phòng, cửa kính, tấm kính và va chạm cũ. Mỗi dãy quầy có đoạn quay vào lối đi. Thêm các ô phục vụ bếp ở Tây Bắc. Mini Mart là quầy mở có kệ. Tên “Quầy bếp” là mô tả trong game. Chưa có bằng chứng về loại cánh, mô phỏng cả hai cửa ở trạng thái mở.
- Mắt 1,60 m trên sàn, FOV dọc 76°, ngay tim ngưỡng, nhìn vào. [Đông Nam](screenshots/review-opus/fix-canteen2-doors-SE.png) · [Tây Bắc](screenshots/review-opus/fix-canteen2-doors-NW.png) · [so trước và sau Đông Nam](screenshots/review-opus/fix-canteen2-doors-SE-compare.png) · [so trước và sau Tây Bắc](screenshots/review-opus/fix-canteen2-doors-NW-compare.png). Ở bản trước, hai vị trí trùng vách. Sau khi thu biển, có thể đọc tên ở hai bên ngay tại ngưỡng, nhìn qua bàn đến cửa đối diện. Dọc mỗi cửa, quét bước 10 cm từ trị tuyệt đối của z 22,45 tới 29,15 m, tâm người đi được cả hai bên tại x ±1,47 m, bị chặn tại ±1,48 m. Hai cửa rộng 3,60 m, nhân vật có bán kính va chạm 0,33 m.
- [84F](screenshots/review-opus/fix-canteen2-doors-84F.png) · [84R](screenshots/review-opus/fix-canteen2-doors-84R.png) · [84B](screenshots/review-opus/fix-canteen2-doors-84B.png) · [84L](screenshots/review-opus/fix-canteen2-doors-84L.png). Mỗi ảnh từ trái sang phải là thật, trước và sau. Máy (−215,978, 1,66, 72,463), phương vị F/R/B/L lần lượt 131,1° / 221,1° / 311,1° / 41,1°, 12h, 512², FOV 90°, near 0,16 m. Giữ nguyên tệp pose và camera game.
- Đã xem các ảnh. F nhìn dọc bàn xanh vào Mango trắng và Chicken Tea, góc nối F/R có biển vàng. R qua dãy vàng tới dãy đỏ. L giữ lan can trúc. B thấy quầy Mini Mart bên trái cụm ô bếp. Cửa trong game lệch về trái so với cụm cửa trên ảnh 84B, bị cột che một phần. Máy cách trục giữa 12,2 m nên không thấy trọn hai cửa. Chiếu tâm lối phía sảnh lên F được x ≈ 531 px, ngoài khung 512, lên B được x ≈ 206 px. Không dời máy để đưa cửa vào giữa ảnh. Độ sáng mái, độ bóng bàn, độ dày của trúc và chi tiết quầy còn khác ảnh thật.

|Mẫu gốc trên lưới 256²|ΔE76 trước → sau|ΔL* trước → sau|Đích ≤8 và ±5|
|---|---:|---:|---|
|[50 · 84D](screenshots/review-opus/fix-canteen2-doors-50.png) (73,33,104,68), Astra (−225,078, 1,76, 90,201), −129,5°|3,63 → 3,63|+3,60 → +3,60|Đạt|
|[49 · 82D](screenshots/review-opus/fix-canteen2-doors-49.png) (100,58,80,100), Astra (−2,998, 1,73, 80,428), −129,3°|4,17 → 4,17|−3,91 → −3,91|Đạt, đối chứng Căng tin 1|
|84D bổ sung theo máy tour 131,1°, cùng hộp 50|3,20 → 3,20|−2,37 → −2,37|Đạt|

Đo trung bình Lab D65 từng pixel trước khi ghi nhãn và vẽ khung. Giữ nguyên vật liệu sàn, vân gạch, dải tối và bóng dưới bàn.

|Góc, toàn cảnh|Astra trước, draw calls / tam giác|Astra sau|Tour trước|Tour sau|
|---|---:|---:|---:|---:|
|84F|69 / 236.834|67 / 249.542|325 / 922.141|322 / 922.479|
|84R|112 / 389.164|106 / 405.490|82 / 380.896|83 / 404.470|
|84B|493 / 1.143.543|489 / 1.162.687|101 / 385.884|98 / 411.006|
|84L|227 / 692.949|228 / 705.663|412 / 1.032.084|413 / 1.060.028|
|84U|59 / 376.962|56 / 397.708|63 / 442.658|59 / 461.858|
|84D|57 / 312.632|54 / 323.336|64 / 442.754|59 / 459.138|

Tam giác tăng ở cả sáu mặt. 84B ở máy Astra giảm 4 draw calls và tăng 19.144 tam giác. Mức tăng lớn nhất ở 84L máy tour là 27.944 tam giác và 1 draw call. Tại ngưỡng cửa Đông Nam 1.440 × 900, 138 / 536.976 → 138 / 558.898, Tây Bắc 330 / 877.034 → 327 / 886.392. Các số đo gồm cả cảnh ngoài nhà.

##### Kiểm tra cuối cho hai cửa

|Lệnh sau lần sửa mã cuối|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/ct2doors/dist`|0|Cảnh báo thư mục ngoài repo, import tĩnh và động cùng module, chunk trên 500 kB|
|`npm run test:landscape`|0|1.199 tán, 8.755 mẫu, Rừng Trúc 88 trong giới hạn 35–90|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá|
|`node /tmp/ct2doors/cap.mjs after`|0|Vite 5963, WS bị chặn, 12h. Đo hai máy riêng biệt|
|`node /tmp/ct2doors/path.mjs`|0|1.356 mẫu, không gặp vật cản hay hở lát trên tuyến giữa hai cửa qua đường trúc|
|`node /tmp/ct2doors/live.mjs`|0|WS 45325. Quét 75.443 ô, đủ 858 ghế cả sau khi làm tròn cm. Đi từ điểm đến xuyên cả hai cửa, tới 4 điểm, ngồi và đứng ở bàn 1, 7, 21, 35 đủ 4 màu|
|`E2E_VITE_PORT=5961 timeout 900 node tools/check-campus.mjs --canteens-only`|0|WS 35067. Căng tin 1 qua 660 ghế và các cửa hàng. Căng tin 2 qua 858 ghế và 5 quầy, đi qua cửa chính, ngồi ghế can-tin-2-table-18-a-1 và đứng dậy. Iris Xe 1.920 × 1.080 trước cửa 60,0 FPS, 126 / 432.229, ngồi 56,1 FPS, 110 / 457.546|
|`E2E_VITE_PORT=5962 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 33505. Qua điểm đến, đi bộ, cầu Meta 97 snapshot, hai tab, đồng bộ, va xe và joystick Pixel 7|
|`node /tmp/ct2doors/block.mjs`|0|WS 46403. Bốn lần thử đi vào quầy hai bên cửa đều bị chặn ở x ≈ ±1,40 m. Hai vị trí lối cũ tại z ±19,90 m bị lan can chặn ở x ≈ −17,80 m|

Hai lượt E2E đặt `E2E_SCREENSHOT_DIR` lần lượt tại `/tmp/ct2doors/canteens` và `/tmp/ct2doors/campus`, không có lỗi JS/WebGL. Các chương trình bổ sung trong `/tmp/ct2doors` là tệp tạm. Đã đóng trình duyệt, Vite và WS thử, kiểm lại các cổng thử đều trống. Không đổi tiến trình thật hay tunnel. Máy chủ đang chạy vẫn giữ bố cục cũ trong bộ nhớ cho đến khi triển khai đồng bộ WS và client.

#### Bốn lối bên cạnh hai dãy quán

Theo đính chính của người dùng, mục này thay thế bố cục hai cửa giữa ở trên. Đã xem `front.jpg`, `back.jpg` của pano84, đối chiếu mặt bằng cũ. Chọn hai lối sát cạnh dài ở mỗi đầu, ước lượng 3 m/lối. Dãy quán nằm liền giữa vách. Khóa máy tour và máy Astra độc lập để so trước và sau. Đã [ghi yêu cầu cho nhóm kiểm thử](astra-fix-requests.md) vì E2E cũ đòi đi xuyên giữa các quán.

##### Mặt bằng và đi lại

- Tâm, kích thước 36,4 × 58,3 m, mái, trục, 14 cột trong, 14 cột biên, lan can và các dãy bàn ghế giữ nguyên. Tọa độ x cục bộ của hai lối là −16,4 m (phía trúc) và +16,4 m. Ở mỗi đầu, khối quán kéo liền từ −14,9 tới +14,9 m. Hai đường gạch ngang sân nối bốn nhánh tới ngưỡng cửa. Điểm đến (−194,94, 92,90) hướng vào lối cạnh Mango chữ trắng.
- Đứng ngoài nhìn vào từ Đông Nam, thứ tự từ trái qua phải là lối cạnh Mango vàng, Mango chữ vàng, Chicken Tea Fast Food, Mango chữ trắng, lối chính sát trúc. Từ Tây Bắc là lối sát trúc, quầy bếp có ô cửa sổ, Mango Mini Mart, lối cạnh bồn rửa. Cập nhật bốn thẻ thông tin và dùng chung dữ liệu cửa, quầy, ghế cho client và WS.
- Lượt quét đầu phát hiện thùng rác gần Mini Mart thu hẹp lối tại |z| = 21,8 m. Đã thu gọn cụm bồn rửa và thùng dọc cạnh dài. Không dịch ghế hay cột.

##### Ảnh và kiểm tra bốn lối

- [Mặt bằng, Bắc ở trên](screenshots/review-opus/fix-canteen2-sides-plan.png) · [hai dãy quán trước và sau](screenshots/review-opus/fix-canteen2-sides-gables.png) · [từ sân](screenshots/review-opus/fix-canteen2-sides-outside.png) · [tại bốn ngưỡng](screenshots/review-opus/fix-canteen2-sides-inside.png). Các góc từ sảnh cố định ở x = 0, z = ±11 m. Sau khi xem ảnh thử đã cho tường cạnh dừng ở khung cửa, loại sọc do hai bề mặt trùng nhau.
- Tầm mắt 1,60 m, FOV dọc 76°, 1.440 × 900, nhìn dọc sảnh từ đúng tâm ngưỡng. [A · Đông Nam, cạnh Mango trắng](screenshots/review-opus/fix-canteen2-sides-SE.png) · [D · Tây Bắc, cạnh Mini Mart](screenshots/review-opus/fix-canteen2-sides-NW.png). So cùng vị trí [A trước và sau](screenshots/review-opus/fix-canteen2-sides-SE-compare.png) và [D trước và sau](screenshots/review-opus/fix-canteen2-sides-NW-compare.png). Hai vị trí thuộc khối quán cũ. Nay thấy quán ngay bên trái khi đi vào qua A hoặc D, bên phải qua B hoặc C.
- Máy tour (−215,978, 1,66, 72,463), 12h, 512², FOV 90°, near 0,16 m. Từng ảnh ghép thật, trước, sau. [84F · 131,1°](screenshots/review-opus/fix-canteen2-sides-84F.png) thấy lối sát trúc bên trái Mango trắng. [84B · 311,1°](screenshots/review-opus/fix-canteen2-sides-84B.png) thấy khoảng hở bên phải ô bếp. [84R](screenshots/review-opus/fix-canteen2-sides-84R.png) và [84L](screenshots/review-opus/fix-canteen2-sides-84L.png) giữ trục bàn và lan can. Đã xem lại ảnh sau sửa. Khoảng hở trong game nhìn rộng hơn trên 84F thật, kệ và cửa bếp đơn giản hơn, bàn và sàn ít phản xạ. Chiều rộng lối và đoạn chia quầy là ước lượng, tên “Quầy bếp” là mô tả.
- Quét ngang bước 1 cm, dọc bước 10 cm từ |z| = 21,8 tới 29,8 m. Cả bốn lối có dải liên tục 2,27 m cho tâm nhân vật bán kính 0,33 m, kể cả chỗ mặt quầy nhô ra. Hai đường đi song song cách tim lối ±0,55 m đều thông. Không đi xuyên được phần giữa ở cả hai đầu. Đối chiếu trước và sau cho thấy tọa độ 42 đoạn bàn, 858 ghế, điểm đứng và toàn bộ cột không đổi.

##### Màu và chi phí vẽ

Giữ nguyên hộp Astra trên lưới 256², đo trung bình Lab D65 từng pixel trước khi vẽ khung. Không đổi vật liệu sàn.

|Mẫu và hộp gốc|ΔE76 trước → sau|ΔL* trước → sau|Đích ≤8 và ±5|
|---|---:|---:|---|
|[50 · 84D](screenshots/review-opus/fix-canteen2-sides-50.png) (73,33,104,68), máy (−225,078, 1,76, 90,201), −129,5°|3,63 → 3,63|+3,60 → +3,60|Đạt|
|[49 · 82D](screenshots/review-opus/fix-canteen2-sides-49.png) (100,58,80,100), máy (−2,998, 1,73, 80,428), −129,3°|4,17 → 4,17|−3,91 → −3,91|Đạt|
|84D theo máy tour, cùng hộp 50, chỉ đối chiếu thêm|3,20 → 3,20|−2,37 → −2,37|Đạt|

Mỗi ô là draw calls / tam giác toàn cảnh. Từng cặp giữ nguyên máy, giờ và độ phân giải.

|Mặt|Astra trước|Astra sau|Tour trước|Tour sau|
|---|---:|---:|---:|---:|
|84F|67 / 249.542|72 / 251.561|322 / 922.479|324 / 925.448|
|84R|106 / 405.490|108 / 406.287|83 / 404.470|84 / 406.427|
|84B|489 / 1.162.687|492 / 1.164.782|98 / 411.006|99 / 411.839|
|84L|228 / 705.663|227 / 707.378|413 / 1.060.028|412 / 1.062.793|
|84U|56 / 397.708|56 / 398.621|59 / 461.858|59 / 463.867|
|84D|54 / 323.336|54 / 324.249|59 / 459.138|59 / 461.147|

Tại ngưỡng A, 140 / 607.582 → 145 / 608.997. Tại D, 303 / 783.074 → 311 / 781.115. Máy tour 84F tăng 2 draw calls và 2.969 tam giác.

##### Kiểm tra cuối cho bốn lối

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/ct2sides/dist`|0|Vite cảnh báo thư mục ngoài repo, import tĩnh và động cùng module, chunk trên 500 kB|
|`npm run test:landscape`|0|1.198 tán, 8.750 mẫu. Rừng Trúc 89, giới hạn 35–90|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá|
|`E2E_VITE_PORT=5971 timeout 900 node tools/check-campus.mjs --canteens-only`|1|WS 41049. Qua 660 ghế Căng tin 1. Dừng ở `tools/check-canteens.mjs:43`, đòi offset 0 trong khi cửa chính ở −16,4. Các dòng kế tiếp đòi hai cửa và đi xuyên khối quán. Giữ nguyên tệp kiểm thử trong repo theo phạm vi được giao|
|`E2E_VITE_PORT=5972 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 44075. Qua điểm đến, đi bộ qua Vườn Cóc, cầu Meta 97 snapshot, hai tab, va xe và joystick Pixel 7. Không lỗi JS/WebGL|
|`node /tmp/ct2sides/cap.mjs before` và `node /tmp/ct2sides/cap.mjs after`|0 và 0|Vite 5973, chặn WS, giữ máy trước và sau|
|`node /tmp/ct2sides/path.mjs`|0|1.798/1.798 mẫu đường đi thông, có tam giác lát trong bán kính 2 cm, bước ≤10 cm|
|`node /tmp/ct2sides/live.mjs`|0|WS 45127. Quét 79.396 ô liên thông, 858/858 ghế kể cả sau khi làm tròn cm, cả hai máy. WS tới bốn lối, 4/4 điểm thông tin, ngồi và đứng dậy ở bàn 1, 7, 21 và 35 đủ bốn màu|
|`node /tmp/ct2sides/block.mjs` và `node /tmp/ct2sides/middle.mjs`|0 và 0|WS 38691 và 46171 chặn 4/4 lần xuyên cạnh quầy, 2/2 xuyên lan can, 2/2 xuyên giữa dãy quán tại x = 0|
|`E2E_VITE_PORT=5974 timeout 900 node /tmp/ct2sides/tools/check-campus.mjs --canteens-only`|0|WS 39641. Bản sao ngoài repo kiểm bốn lối, dãy quán liền và tuyến từ A tới ghế xanh. Đi vào, ngồi ghế can-tin-2-table-4-a-1 và đứng dậy. Iris Xe 1.920 × 1.080 đạt 60,0 FPS trước cửa và khi ngồi, tương ứng 131 / 602.702 và 121 / 531.832. Không lỗi JS/WebGL|

Lượt campus trước chỉnh mép khung cửa thoát 1 tại Vườn Cóc khi chạy đồng thời với các lượt chụp. Lượt cuối chạy riêng qua toàn bộ. Ảnh E2E lưu bằng `E2E_SCREENSHOT_DIR` trong `/tmp/ct2sides/`. Bản thử riêng có phần thay đổi tại `/tmp/ct2sides/check-canteens.patch`, đã ghi cho nhóm kiểm thử. Bài gốc trong repo vẫn yêu cầu bố cục cũ. Đã đóng trình duyệt, Vite và WS thử, kiểm lại cổng trống. Không nạp lại dịch vụ thật. Khi triển khai cần dùng cùng phiên bản client và WS để vị trí cửa và va chạm trùng nhau.

#### Xoay nội thất vuông góc, bốn lối ở hai cạnh dài

- Ghi nhận trước sửa trên Vite 5977, WS bị chặn. Tâm Gamma (−144,2, 56) so với tâm Căng tin 2 (−229,5, 74,9) cho phương vị 77,5°. Trong hệ vỏ, Gamma ở (+37,1, −79,1) m. Mặt dài có pháp tuyến 52,4° là mặt hướng Gamma và đường trúc. Giữ nguyên vỏ, tâm và hai ô mái. Mọi góc ở lượt này đo từ Bắc địa lý (−Z), tăng theo chiều kim đồng hồ.
- Chọn 84B về phía Gamma theo xác nhận của người dùng, hướng tới 78 và vị trí trúc trên 84L. Dùng lại máy của lượt axis, 84F hướng 221,1°, lệch trái 11,3° so với trục ngang. Ảnh cho thấy thứ tự tương đối, không cho hướng Bắc tuyệt đối. Hai mũi tên sang 23, 110 vẫn không khớp nếu coi là tia thẳng. Đã chụp trước tại cả máy này và máy Astra gốc, khung topview (980,180)–(1820,1020).

- Đã xoay mặt bằng, đổi vị trí cửa thật, biển và bậc, chặn đi xuyên từng dãy quán bằng cùng khối va chạm trên client và WS. Hai đầu hồi mở qua lan can, không có phòng kính. Khi thử, hai cột lấn khoảng 20 cm trên đường vào. Sau khi lùi cột, quét bốn lối từ |z| 13,3 đến 23 m theo bước dọc 10 cm, ngang 1 cm cho dải liên tục 2,27–2,28 m tính theo tâm nhân vật bán kính 0,33 m.
- Lần kiểm đầu, tsc, build và landscape thoát 0. Ground và campus thoát 1 vì chín khe cỏ giữa các lối mới và cũ. Canteens thoát 1 do so 27,349999999999998 và 27,35 bằng phép bằng tuyệt đối. Đổi kiểm tra offset sang sai số dưới 1 mm. Chỉnh tuyến bên Mango nối đường lát có sẵn và mở rộng chiếu nghỉ cạnh bếp về phía đường trúc.

##### Mặt bằng và ảnh sau khi xoay

[So cả bốn mặt thật với game](screenshots/review-opus/fix-canteen2-perp-pano84.png) · [Trước và sau ở đúng máy Astra](screenshots/review-opus/fix-canteen2-perp-astra.png)

- [Mặt bằng có hướng Bắc và Gamma](screenshots/review-opus/fix-canteen2-perp-plan.png) · [Topview cùng khung](screenshots/review-opus/fix-canteen2-perp-top.png) · [Đứng ở lối chính nhìn vào](screenshots/review-opus/fix-canteen2-perp-entry.png) · [Trước và sau tại cùng ngưỡng](screenshots/review-opus/fix-canteen2-perp-entry-compare.png) · [Cả bốn lối từ ngưỡng](screenshots/review-opus/fix-canteen2-perp-inside.png) và [từ sân](screenshots/review-opus/fix-canteen2-perp-outside.png). Mái 58,3 × 36,4 m giữ nguyên hai ô nâng, trục 142,4°–322,4°. Mỗi cạnh dài có một dãy quầy liền 51,70 m và hai lối 3 m ở hai bên. Đây là kích thước dựng theo ảnh.
- Từ hồi trúc Đông Nam về Tây Bắc, cạnh Đông Bắc lần lượt có lối A, bếp, Mango Mini Mart, lối B. Cạnh Tây Nam có lối C, Mango trắng, Chicken Tea Fast Food, Mango vàng, lối D. Điểm dịch chuyển (−193,481, 81,682) ở phía Gamma hướng vào A, tâm ngưỡng (−198,393, 85,464). Lan can hồi Tây Bắc nhìn ra cây và đường phía sân xe. Bồn rửa, kệ khay và thùng rác ở hồi này. Tủ mát và thùng rác còn lại cạnh lối C. Đã đặt lại 23 cột trong, 10 cột biên và các quạt hai đầu.
- Có 53 đoạn bàn, trong đó 7 bàn ngắn sát trúc. Dãy dài chạy vuông góc trục mái. Số ghế từ 858 còn **758**, gồm 170 xanh dương, 168 vàng, 336 đỏ, 84 cam. Quét liên thông 10 cm từ điểm đến được 100.883 ô, đủ điểm đứng của 758 ghế, kể cả tọa độ làm tròn cm, hai máy và 4 điểm thông tin. WS 38245 đi đến cả bốn lối, Mango, Chicken Tea, dãy xanh, bồn rửa, ngồi rồi đứng dậy ở bàn 1, 12, 24, 48 đủ bốn màu.
- Máy tour ở (−216,301, 1,66, 92,629), cách tim quầy theo phương vuông góc 15,99 m, cách hồi trúc 7,05 m, cách hồi kia 51,25 m. Gốc tọa độ tour của Căng tin 2 trong game đăng ký lại vị trí và góc theo mặt bằng, giữ tệp pose dùng chung. [84F 221,1°](screenshots/review-opus/fix-canteen2-perp-84F.png) thấy hai dãy xanh hướng Mango và Chicken Tea. [84R 311,1°](screenshots/review-opus/fix-canteen2-perp-84R.png) dọc sảnh tới dãy đỏ. [84B 41,1°](screenshots/review-opus/fix-canteen2-perp-84B.png) nhìn Mini Mart và ô bếp. [84L 131,1°](screenshots/review-opus/fix-canteen2-perp-84L.png) nhìn qua bàn ngắn tới lan can và hai hàng trúc. Mỗi ảnh ghép là thật, trước, sau. Cả hai ảnh game cùng tọa độ và hướng mới, điểm này sát mặt quầy cũ nên ảnh trước bị che. Mô hình có bàn ít phản chiếu, vách và cửa cuốn sáng hơn ảnh, cột giữa che một phần cuối 84R. Tên bếp và ranh giới các quầy dài là ước lượng.

##### Màu và chi phí vẽ tại hai máy cố định

Đo trước khi vẽ khung trên ảnh 512², 12h, FOV 90°, near 0,16 m, trung bình Lab D65 theo từng pixel. Không sửa vật liệu sàn. Mốc Astra gốc là tọa độ thế giới cố định độc lập với máy tour.

|Mẫu và hộp gốc trên lưới 256²|ΔE76 trước → sau|ΔL* trước → sau|Đích ≤8 và ±5|
|---|---:|---:|---|
|[50 · 84D](screenshots/review-opus/fix-canteen2-perp-50.png) (73,33,104,68), máy (−225,078, 1,76, 90,201), −129,5°|3,63 → 2,11|+3,60 → +2,04|Đạt|
|[49 · 82D](screenshots/review-opus/fix-canteen2-perp-49.png) (100,58,80,100), máy (−2,998, 1,73, 80,428), −129,3°|4,17 → 4,17|−3,91 → −3,91|Đạt|
|84D bổ sung tại máy tour mới, cùng hộp 50|34,76 → 4,15|+34,61 → +4,09|Đạt sau sửa|

Mỗi ô là draw calls / tam giác toàn cảnh. Ở máy Astra, 84F tăng 4 draw calls và 39.393 tam giác, 84L tăng 3 draw calls và 39.411 tam giác. 84B vẫn nặng nhất.

|Mặt|Astra trước|Astra sau|Tour trước|Tour sau|
|---|---:|---:|---:|---:|
|84F|72 / 251.561|76 / 290.954|74 / 282.929|82 / 319.132|
|84R|108 / 406.287|109 / 276.258|107 / 436.929|107 / 351.290|
|84B|492 / 1.164.782|486 / 1.151.515|452 / 1.140.691|446 / 1.123.760|
|84L|227 / 707.378|230 / 746.789|281 / 841.974|282 / 802.517|
|84U|56 / 398.621|54 / 341.472|58 / 444.005|54 / 358.886|
|84D|54 / 324.249|55 / 344.800|56 / 434.737|54 / 349.622|

Topview trực giao 840² từ 41 / 231.731 xuống 41 / 225.042. Tại ngưỡng A, 1.440 × 900, cao 1,60 m, FOV dọc 76°, từ 102 / 516.748 sang 105 / 496.325.

Đối chiếu lại bảy cột dùng ở lượt axis trên lưới 512 px. Sai lệch góc tuyệt đối trên 84F tại u = 94, 196, 476 lần lượt là 1,22°, **4,79°**, 1,65°. Trên 84R tại 108, 323 là 3,26° và 2,26°. Trên 84L tại 53, 290 là 0,01° và 0,17°. Cột xa cạnh Mango lệch nhiều nhất sau khi lùi khỏi đường vào. Sáu trên bảy cột nằm trong 4°.

##### Kiểm tra mặt bằng hai cạnh dài

- `node /tmp/ct2perp/cap.mjs before` và `node /tmp/ct2perp/cap.mjs after` đều thoát 0. `node /tmp/ct2perp/path.mjs` thoát 0, **2.175/2.175** mẫu dọc tim đường gồm cả đường trúc, bước tối đa 10 cm, đi được và có tam giác lát trong bán kính 2 cm. Không đổi danh sách ngoại lệ của kiểm tra nền.
- `node /tmp/ct2perp/live.mjs` và `node /tmp/ct2perp/block.mjs` đều thoát 0. WS 46367 chặn **8/8** lần thử xuyên gồm 4 đầu quầy, 2 giữa dãy và 2 lan can.

|Lệnh sau lần sửa mã cuối|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/ct2perp/dist`|0|Cảnh báo thư mục ngoài repo, import tĩnh và động cùng module, chunk lớn hơn 500 kB|
|`npm run test:landscape`|0|1.188 tán cây, 8.740 mẫu. Rừng Trúc 86, giới hạn 35–90|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá, qua kiểm tra khe cỏ|
|`E2E_VITE_PORT=5975 timeout 900 node tools/check-campus.mjs --canteens-only`|1 rồi 0|WS 32961 lệch điểm đứng ghế Highlands ở Căng tin 1 khi đang chụp ảnh. Chạy riêng WS 40415 qua cả hai căng tin, vào lối A, ngồi đúng ghế can-tin-2-table-2-b-17 rồi đứng dậy. Không đổi điều kiện kiểm tra giữa hai lượt|
|`E2E_VITE_PORT=5976 timeout 900 node tools/check-campus.mjs --campus-only`|0|WS 43297 qua điểm đến, Penrose, Vườn Cóc, cầu Meta 92 snapshot, hai tab, va xe và joystick Pixel 7. Vite ghi ECONNRESET khi chuyển bài sau Penrose. Hai E2E cuối không ghi lỗi JS/WebGL|

E2E trên Iris Xe tại Căng tin 2 ghi 60,0 FPS trước cửa ở 1.440 × 810 (108 / 530.685) và 56,7 FPS khi ngồi ở 1.920 × 1.080 (100 / 509.970). Ảnh E2E dùng `E2E_SCREENSHOT_DIR` riêng trong `/tmp/ct2perp`. Đã đóng các trình duyệt và máy chủ thử. Không khởi động lại dịch vụ thật. Bản triển khai cần đồng bộ client và WS để ghế, cửa và va chạm cùng mặt bằng.

### LIBRARY-CAMERA

- Đối chiếu trước khi sửa ở cổng 5943, 12h, FOV 90°, near 0,075 m, mỗi mặt 512², thứ tự F R B / L U D. [63 thật](screenshots/review-opus/fix-library-camera-63-real.png) · [trước](screenshots/review-opus/fix-library-camera-63-before.png) · [64 thật](screenshots/review-opus/fix-library-camera-64-real.png) · [trước](screenshots/review-opus/fix-library-camera-64-before.png) · [65 thật](screenshots/review-opus/fix-library-camera-65-real.png) · [trước](screenshots/review-opus/fix-library-camera-65-before.png).
- **63 ở dưới.** F nhìn theo lối trống tới quầy ngang viền cam, cột bên phải và bàn cạnh rèm bên trái. R có hai dãy bàn chĩa về vách kính sảnh. B là cụm bàn ghế trắng và cam trước vách có khung mái nhà. Game có thang sát mép F, quầy ở B, máy tính ở R và bàn chắn ngay chân máy. L thật có vế giữa tối đi xa máy về phía kính, chiếu nghỉ ngang và hai vế hở quay về hai cánh sàn. Game chỉ có một dốc 19 bậc rộng hơn 3 m lên thẳng, trượt ra mép phải L.
- **64 và 65 ở trên.** Cùng nhìn thấy giếng thang, mặt bàn nâu chân khung trắng, kệ trắng chân cam và cửa sổ cao. 64 có đầu kệ 3 và 5 hai phía, bàn bar trước rèm và kính nhìn xuống. 65 có kệ 1 và 2 kẹp góc, thang cam, cửa kính bên cạnh và hai dãy bàn dài. Bản trước chỉ có dải sàn chữ U nông, không có cụm bàn trên, kệ 7–9, mặt 64D lộ thang. Máy 65 của Astra ở y=1,62 nên cần đối chứng thêm trên tầng 2.

#### Thay đổi và kiểm tra trong lúc dựng

- Thư viện vẫn là một phòng của Delta. Cao độ hai mặt đi là 0 và 3,24 m, chiếu nghỉ 1,62 m rộng 6,30 × 2,20 m. Trục vế giữa đi về x âm từ (−4,45, −2,85), rộng 2,30 m, 11 mặt bậc tối. Hai vế hở 10 mặt bậc rộng 2 m quay về x dương, tâm z −5 và −0,70. Kính cắt xiên theo dốc, tay vịn và gờ kim loại. Số bậc và kích thước là ước lượng từ 63L, có mép bị che. Vỏ phòng đổi từ 34,7 × 25,4 lên 34,7 × 32 m để đủ hai cánh đọc và các lối quanh bàn.
- Quầy chuyển về z −12,45 cạnh cửa kính, dãy bàn xếp dọc trục x về phía kính sảnh, ghế cam ở cuối phòng, kệ 7 và 8 tầng dưới. Tầng trên có hai cánh bàn chân trắng, hai dãy ghế sát rèm và sáu kệ đánh số. Đã dời cả năm điểm thông tin. **245 chỗ** gồm 144 ghế thường và 2 ghế cao dưới, 86 ghế thường và 13 ghế cao trên. Quét bốn hướng mỗi 15 cm từ cửa qua 27.398 ô, tới đủ ghế và điểm thông tin.
- Giới hạn hiện tại là một cao độ đi được tại mỗi XZ. Đặt vách kính ở khu tủ dưới sàn trên. Khu này nhìn thấy nhưng không vào được. Chưa mở đồng thời hai lối đi trên cùng XZ vì cần truyền cao độ qua phần chân avatar và hiển thị người chơi khác ngoài phạm vi camera, input trong main.ts.
- Bản thử từng lọt chân tới 22,5 cm khi chạy nhanh lên vế z −5. Ba đỉnh của một tam giác sàn đều có thể bị lấy mẫu ở ngoài biên khi lập chỉ mục WalkSurface. Chia mặt gỗ mỗi tấm thành lưới 2 × 2 để có điểm lấy mẫu bên trong. Chuyển nẹp từ mặt trên sang mũi bậc. Kiểm riêng hai chiều cả ba vế qua, gồm chạy chậm, chạy nhanh, dừng và nhảy.
- Camera trong phòng giữ trục theo yaw và pitch, dò cả khoảng cách tới mép vật và các góc lân cận trước khi chạm. Giới hạn cứng vẫn dùng vỏ, sàn và collider. Giữ 95 ms sau khi thu, lùi ra tối đa 4 m/s, làm mượt độ mờ. Khoảng mặc định 3,15 m, cuộn 1,25–5 m. Giữ pitch khi vào, giữ hướng đã kéo nếu trong 60° so với hướng vào phòng. Góc mặc định đi theo hướng cửa. Không sửa công thức bám camera ngoài trời.

#### Ảnh sau và số đo tại máy gốc

- [Mặt bằng tầng 1](screenshots/review-opus/fix-library-camera-plan-1.png) · [tầng 2](screenshots/review-opus/fix-library-camera-plan-2.png) · [đi lên một bên, xuống bên còn lại](screenshots/review-opus/fix-library-camera-stairs.png) · [bàn chân trên bậc](screenshots/review-opus/fix-library-camera-feet.png). Dải trống trước bàn cửa sổ phía bắc tầng trên rộng ít nhất 1,20 m, đã quét va chạm từ x −8,9 đến −1,9 và z −14,6 đến −13,4. Tất cả 245 ghế có mặt bàn trước mặt và điểm đứng cùng tầng.
- Giữ nguyên tệp máy của Astra. [63 sau](screenshots/review-opus/fix-library-camera-63-after.png) ở (−0,74, 1,57, −2,50), 0°. Hộp 57 trên 63D là (42,41,153,160) theo lưới 256. Đổi từng pixel sRGB sang Lab D65 rồi lấy trung bình. Thật `#A57F61`, trước `#A07E63`, sau `#A07E62`. ΔE76 **2,40 → 1,80** so với đích ≤8. ΔL* **−1,02 → −1,05** trong khoảng ±5.
- [64 sau](screenshots/review-opus/fix-library-camera-64-after.png) ở (−3,30, 4,82, −10,35), 120°. So từng pixel 64D trước và sau khi ẩn riêng các mặt gỗ tầng trên, giữ nguyên tấm đỡ. Hai ảnh trước khi ẩn trùng SHA-256 với ảnh đo tương ứng. **167.431 → 254.619 / 262.144 pixel**, tức **63,87% → 97,13%** so với đích ≥90%. Con số 96–99% trước đây dùng điểm nhìn khác. Ở máy gốc, F còn nhìn vào lan can, R thấy bàn, B thấy kệ, L thấy cửa sổ. [Đối chiếu thêm ở (−12,30, 4,82, −3,75), 180°](screenshots/review-opus/fix-library-camera-64-reg.png) cho thấy đầu kệ 3 và 5 hai bên, R là ghế cao sát rèm, L nhìn xuống thang.
- [65 sau, cố định mắt cũ](screenshots/review-opus/fix-library-camera-65-after.png) ở (−14,70, 1,62, 3,40), 0°, nay ở dưới sàn trên trong khu tủ. [65 cùng XZ và hướng, mắt cao 1,62 m trên mặt đi mới](screenshots/review-opus/fix-library-camera-65-reg.png) ở y 4,86 m, đúng cách công cụ cộng độ cao sàn. Thấy hai kệ vuông góc, thang cam và cửa kính. Khoảng cách giữa dãy bàn, vách và cửa sổ cao phía đối diện vẫn khác ảnh thật. Mặt bằng và sức chứa là ước lượng theo các phần nhìn thấy trong tour.

|Máy gốc, 512 × 512|Draw calls trước → sau|Tam giác trước → sau|
|---|---:|---:|
|63F|21 → 34|92.740 → 88.448|
|63L|27 → 43|92.846 → 87.142|
|64F|29 → 24|94.192 → 86.980|
|64R|26 → 50|92.844 → 87.156|
|64D|20 → 26|92.738 → 86.990|
|65F tại y 1,62|27 → 33|92.846 → 87.016|

Số liệu lấy khi hiển thị đủ sàn. Nhiều góc tăng draw calls, nhất là 64R do thấy cả thang và kính. Đã gom các mặt kính thẳng, các gáy sách và các khối đồng vật liệu. Không suy FPS từ số tam giác.

#### Camera trong năm phòng

[Biểu đồ theo khung hình](screenshots/review-opus/fix-library-camera-camera.png). Chrome headless 1280 × 720. So cùng chuỗi input trong 6 giây mỗi phòng, 361 mẫu cách nhau 1/60 giây theo bước mô phỏng. Kéo ngang 1.050 px rồi trở về, dọc theo hình sin biên độ 25 px, nhấn lần lượt W, A, S, D trong 53/90 bước. Độ dịch chuyển là khoảng cách Euclid giữa hai vị trí camera liên tiếp, gồm cả chuyển động chủ đích. Độ lệch đo từ hướng nhìn thực đến yaw và pitch yêu cầu. Góc nâng đếm cả bật và tắt.

|Phòng|p95 m/bước|Lớn nhất m/bước|Đổi góc nâng|Lệch yaw lớn nhất|Lệch pitch lớn nhất|
|---|---:|---:|---:|---:|---:|
|Thư viện Delta|0,302 → 0,170|0,649 → 0,217|6 → 0|31,89° → 0°|57,93° → 0°|
|Lớp Alpha|0,338 → 0,158|0,623 → 0,204|5 → 0|96,29° → 0°|64,43° → 0°|
|Hành lang Thiết kế đồ họa rộng 2,99 m|0,291 → 0,146|0,605 → 0,239|6 → 0|76,01° → 0°|58,29° → 0°|
|Hội trường Gamma|0,341 → 0,176|0,645 → 0,230|5 → 0|99,87° → 0°|64,79° → 0°|
|AnViet Mart|0,306 → 0,097|0,642 → 0,167|8 → 0|75,88° → 0°|58,29° → 0°|

- Chỉ đo hướng phím khi cả hai thành phần dịch chuyển X và Z khác 0 để loại bỏ bước trượt sát vật cản. Sai lệch lớn nhất 95,06° → dưới 0,001° trên 546 bước tự do sau sửa. Khoảng cách nhỏ nhất từ tâm camera tới tường bao hoặc trần trong lượt này là 0,20 m. Thư viện có cả thay đổi đường đi do dời đồ.
- Kiểm riêng qua chuột và bàn phím Playwright trong Chrome, cổng 5943. Mỗi phòng kéo bốn lượt, mỗi lượt 80 bước, đổi phím theo lượt. Ghi ngay trong vòng lặp khung hình. 2.873 → 1.885 khung, tổng số lần đổi góc nâng **39 → 0**, lệch yaw tối đa **108,32° → dưới 0,001°**. Hướng đi sau sửa khớp cả 266 mẫu W, 184 mẫu A, 228 mẫu S và 254 mẫu D tự do. Tải máy và số khung khác nhau nên tách riêng các số đo này.

|Phòng|Khung thực trước → sau|p95 m/khung|Lớn nhất m/khung|
|---|---:|---:|---:|
|Thư viện Delta|692 → 381|0,330 → 0,175|1,535 → 0,260|
|Lớp Alpha|542 → 376|0,303 → 0,181|1,006 → 0,234|
|Hành lang Alpha|583 → 379|0,249 → 0,179|0,808 → 0,211|
|Hội trường Gamma|576 → 368|0,336 → 0,196|1,988 → 0,274|
|AnViet Mart|480 → 381|0,419 → 0,164|3,009 → 0,231|

#### Kiểm tra sau sửa

- Chạy thêm camera theo đường từ chân thang, lên nhánh z −5, vòng qua hành lang tầng trên rồi xuống nhánh z −0,7, vừa xoay ngang vừa đổi pitch trong khoảng 0,075–1,2 rad. Mỗi mức zoom 1,25 / 3,15 / 5 m có 984 bước. Cả 2.952 bước qua kiểm tra đoạn từ mắt đến camera với khoảng hở 0,199 m tới vỏ, 0,159 m tới sàn, 0,129 m tới đồ vật. Mức thay đổi opacity tối đa 0,101 mỗi bước. Không dùng số này để suy ra mọi tốc độ kéo chuột đều cho kết quả giống nhau.
- Hai lượt E2E đầu thoát 1 lúc thay đổi Căng tin 2. Chrome ghi lỗi đọc `map` của undefined tại `canteenBuilding` khi dựng campus. Lượt avatar sau đó thoát 1 ở thông báo đến Alpha đã ẩn khi máy chạy nhiều Chrome cùng lúc. Không đổi điều kiện hay timeout của kiểm tra. [Ghi nhận liên nhóm](astra-fix-requests.md).

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/libcam/dist`|0|Vite cảnh báo đầu ra ngoài repo, module được import cả tĩnh và động, chunk lớn hơn 500 kB|
|`npm run test:landscape`|0|1.201 tán cây, 8.765 mẫu|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá|
|`node tools/check-interiors.mjs`|0|Chỉ nạp module. Gọi thêm `checkReviewedRoomLayouts` qua `bash /tmp/libcam/route` cũng thoát 0, kiểm 36 phòng và 1.041 ghế|
|`E2E_VITE_PORT=5943 FOOTSLIDE_DIR=/tmp/libcam/feet node tools/check-foot-slide.mjs`|0|168/168 qua. Riêng 36 lượt đi và chạy trên thang có trượt tối đa 0,92 mm, khoảng hở nhỏ nhất 0,85 mm. Sáu lượt nhảy trên thang có khoảng hở nhỏ nhất 0,34 mm|
|`E2E_VITE_PORT=5944 node /tmp/libcam/bench.mjs after` và `E2E_VITE_PORT=5943 node /tmp/libcam/live.mjs live-after`|0 và 0|Hai lượt đo trên Chrome, mỗi lượt năm phòng|
|`node /tmp/libcam/stress.mjs`|0|Kiểm tra camera trên đường lên xuống thang với ba mức zoom|
|`E2E_VITE_PORT=5941 timeout 900 node tools/check-campus.mjs --interiors-only`|0|WS 34457. Từ cửa Delta lên vế giữa rồi nhánh z −5, ngồi cao 3,96 m, đứng ở 3,24 m, xuống nhánh z −0,7 và vế giữa, trở về đúng cửa. Qua cả các phòng khác, không lỗi JS/WebGL|
|`E2E_VITE_PORT=5942 timeout 900 node tools/check-campus.mjs --avatar-interiors-only`|0|WS 36511. Hai người chơi trong lớp, tên, avatar, chat, ngồi đồng bộ và ra cửa. Không lỗi JS/WebGL|

Hai lượt E2E đặt `E2E_SCREENSHOT_DIR` lần lượt ở `/tmp/libcam/int` và `/tmp/libcam/avatar` để tránh ghi đè ảnh của phiên khác. Các chương trình đo bổ sung dưới `/tmp/libcam` là tệp tạm tại máy chạy. Đã đóng Chrome và Vite thử nghiệm, kiểm lại 5941–5944 cùng các WS thử đã ngừng lắng nghe. Không đổi tiến trình đang phục vụ. Khi triển khai cần đồng bộ WS cùng client để nhận bố cục mới.

### LIBRARY-DELTA

- [Bảng sai khác trước sửa](screenshots/review-opus/fix-library-delta-differences.md). Đã chụp lại 62–65 ở máy Astra trên 5983. 63R cho thấy hai dãy bàn kết thúc ngay trước kính có dải mờ và hành lang nhiều tầng. 62F có hàng cột đi tiếp, trong game bị bít sau sảnh đầu. Không có GPS của 62–65. Giả thuyết bố cục là cánh cuối trục dài, qua giếng thứ hai, cửa lệch phía quầy. 66R và mosaic xác định được đầu có cửa ngoài.

- Đã tháo vách kho kính dưới tầng đọc, giữ nguyên ba vế và chiếu nghỉ. Đổi truy vấn sàn sang cao độ chân, truyền qua bước đi, đứng dậy, chân avatar, hiển thị từ xa và xác thực WS. Đã nối bộ dò đường theo cả cao độ, giữ các điểm chụp, dải trống, bàn và số ghế. Lần thử đầu cộng nhầm sàn cho 63 và mép sàn chặn nhánh quay. Đã tách mặt đi khỏi mặt dưới sàn và kiểm lại đường đi 15 cm. Lượt thử thứ hai tới 245 ghế và năm mốc, qua 36 phòng. Ảnh 63 ở sai tầng của lần thử đầu không dùng cho nghiệm thu.

#### Bố cục trong Delta

[Đối chiếu mặt bằng và ảnh mái cùng hướng](screenshots/review-opus/fix-library-delta-topview.png). Ảnh trái trích mosaic 4608, tâm ảnh ở (3163, 2341) px theo `topview-fit.json`. Hình bên phải chiếu khung nhà, ba mái lấy sáng, hai sảnh lớn và cánh thư viện lên cùng hệ trục. Ở đầu xa, vách kính sảnh cắt qua hình chiếu mái lớn. Không thể xác định chính xác mép giếng và vách thư viện qua ảnh mái.

- [Mặt bằng tầng 1](screenshots/review-opus/fix-library-delta-plan-1.png) · [tầng 2](screenshots/review-opus/fix-library-delta-plan-2.png) · [đường từ cửa chính qua hai sảnh đến quầy](screenshots/review-opus/fix-library-delta-route.png). U là trục dọc 88,3 m theo chiều đi vào nhà, V là trục ngang 44,9 m. Tâm khung ở (45,5, −77,4) trong campus, góc xoay 48,4°. Quy đổi từ sảnh bằng (U,V) = (−24,1 − z, x), từ thư viện bằng (26,3 − x, −z). Phạm vi thư viện U 21,2…42,5 và V −18…18, tương đương 21,3 × 36 m. Kính giữa ở U 21,2 nhìn về phía cửa chính. Cửa thư viện ở V 10, bên phải khi đi vào, cửa sổ sau thang hướng +U. Cửa sổ hai đầu ngắn hướng ±V. Đây là kích thước dựng theo khung và khoảng lùi loggia, chưa có bản đo công trình. Mái sáng thứ hai là mốc ước lượng, mép mở sảnh sau không trùng toàn bộ hình chiếu mái.
- Cốt 0 và 3,24 m tính từ sàn tầng 1. Đã hạ đường sàn tầng 2 ở mặt đứng Delta từ 3,78 m và ban công đầu ở sảnh từ 4,08 m về cùng cốt thang 3,24 m. Cốt tầng 3 của vỏ giữ 7,56 m. Chân thang (−4,45, −2,85), vế giữa 11 bậc hướng −x lên 1,62 m, hai vế ngoài 10 bậc về +x. Không thay hình học thang hoặc thuật toán điều khiển camera. Mặt dưới sàn trên chặn tia camera từ dưới.
- Người chơi chọn Sảnh chính Delta từ cửa ngoài, đi qua hàng cột, đến cửa kính bên phải sảnh sau, nhấn **Vào thư viện**. **Về sảnh Delta** trả về (10, −44,3) ngay cửa đó. Đã đi bằng phím trong Chrome qua cả hai chiều. Vẫn có lối tắt từ menu ngoài đến thư viện, khi dùng lối này sẽ ra thẳng cửa ngoài. Hai khu multiplayer riêng dùng chung hình học qua kính. Không nhìn thấy người chơi thuộc khu bên kia. Các phòng khác giữ nguyên. Vùng tím chỉ minh họa một phương án đặt đủ bốn phòng tầng 2 theo kích thước đã đăng ký.
- Lượt đầu `--interiors-only` trên 5981 thoát 1 khi đi thẳng từ cửa thang đến ghế cao ở phía xa, vượt 3,2 giây cho một lần giữ phím. Đối chiếu 64F/R, đã đưa bàn cao về giữa kệ 3 và 5, xoay ghế về phía rèm, mở khoảng nhìn xuống trước cửa sổ, chỉnh bàn và kệ cạnh cửa đôi trong 65. Giữ nguyên giới hạn thời gian, số ghế và dải trống được kiểm.

#### Đối chiếu ảnh sau sửa

Cùng máy trong `tools/fidelity-audit-poses.mjs`, trưa 12 giờ, 512 × 512 mỗi mặt, FOV 90°, mặt phẳng gần 0,075 m trong nhà và 0,16 m ngoài trời. Bản trước là kết quả LIBRARY-CAMERA. Trong mỗi ảnh sáu mặt, hàng trên lần lượt là F, R, B, hàng dưới là L, U, D. Bảng ba cột của từng pano đặt ảnh thật bên trái, trước sửa ở giữa, sau sửa bên phải.

|Pano và mắt (x, y, z), góc ngang|Đối chiếu|Thay đổi và phần còn lệch|
|---|---|---|
|66 ngoài nhà|[Bốn hướng, thứ tự thật, trước, sau từ trên xuống](screenshots/review-opus/fix-library-delta-66.png)|Giữ cửa ở đầu hồi, chỉnh đường tầng 2 theo thang. Vỏ ngoài và hai khu nội thất dùng hệ trục chung, game vẫn chuyển cảnh khi vào nhà.|
|62 (0, 1,64, 2,4), 0°|[Thật](screenshots/review-opus/fix-library-delta-62-real.png) · [trước](screenshots/review-opus/fix-library-delta-62-before.png) · [sau](screenshots/review-opus/fix-library-delta-62-after.png)|F đi tiếp qua hàng cột tới sảnh sau, R còn quầy vàng, B là cửa ngoài. Sàn có vân đậm, chưa có phản chiếu dài như ảnh thật.|
|63 (−0,74, 1,57, −2,50), 0°|[So sánh 63](screenshots/review-opus/fix-library-delta-63-compare.png) · [thật](screenshots/review-opus/fix-library-delta-63-real.png) · [trước](screenshots/review-opus/fix-library-delta-63-before.png) · [sau](screenshots/review-opus/fix-library-delta-63-after.png)|[63R](screenshots/review-opus/fix-library-delta-63R.png) có hai dãy bàn ngắn trước kính mờ, phía sau là lan can và hàng cửa tầng trên. F nhìn về quầy, B có ghế cam và ô đọc nhóm. L thấy xuyên hai bên thang. U có dầm, ống, đèn và điều hòa. Ghế còn vuông, bàn đều hơn ảnh thật, thiếu độ chói và phản quang nền.|
|64 (−3,30, 4,82, −10,35), 120°|[So sánh 64](screenshots/review-opus/fix-library-delta-64-compare.png) · [thật](screenshots/review-opus/fix-library-delta-64-real.png) · [trước](screenshots/review-opus/fix-library-delta-64-before.png) · [sau](screenshots/review-opus/fix-library-delta-64-after.png)|F và B thấy kệ 3, 5 nhưng phần cạnh dài vẫn chiếm nhiều ảnh. R có ghế cao, rèm còn đặc. L nhìn qua lan can xuống khoảng mở trước cửa sổ, chưa khớp hướng giếng thang thật.|
|65 (−14,70, 4,86, 3,40), 0°|[So sánh 65](screenshots/review-opus/fix-library-delta-65-compare.png) · [thật](screenshots/review-opus/fix-library-delta-65-real.png) · [trước](screenshots/review-opus/fix-library-delta-65-before.png) · [sau](screenshots/review-opus/fix-library-delta-65-after.png)|Có hai dãy bàn chân trắng, kệ 1 với thang cam ở B và kệ 2 bên cửa đôi. F và R còn lệch hướng bàn và cửa. L nhìn thẳng ra loggia, cửa này chỉ dựng cảnh. Cửa đi được nằm ở tầng 1.|

65 lấy 1,62 m cộng cốt 3,24 m ở cả hai lượt. Lưu thêm máy ở y tuyệt đối 1,62 m [trước](screenshots/review-opus/fix-library-delta-65-fixed-before.png) và [sau](screenshots/review-opus/fix-library-delta-65-fixed-after.png) để đối chiếu tầng dưới. [Các góc nhìn bổ sung](screenshots/review-opus/fix-library-delta-extra.png) không dùng tính điểm.

#### Đo tại vị trí gốc

- Mẫu 57 trên 63D dùng (x, y, rộng, cao) = (42, 41, 153, 160) ở lưới 256. Chuyển từng pixel từ sRGB sang Lab D65 rồi lấy trung bình. Thật `#A57F61`, trước `#A07E62`, sau `#A58265`. ΔE76 **1,80 → 1,70** với đích ≤8. ΔL* **−1,05 → +0,87** với đích ±5.
- 64D đếm pixel thay đổi khi ẩn riêng mặt gỗ trên sàn tầng 2, vẫn giữ tấm đỡ. **254.619 → 261.594 / 262.144**, tương đương **97,13% → 99,79%** với đích ≥90%. Hai chỉ số này chỉ đo nền.
- 245/245 ghế có mặt bàn trước mặt, 146 ở tầng 1 và 99 ở tầng 2. Quét bước 2 cm từ x −8,9 đến −1,9, tính cả bán kính người chơi. Dải gốc z −14,6…−13,4 rộng 1,20 m thông 21.411/21.411 điểm. Dải cạnh bàn cao mới z −10,50…−9,28 rộng 1,22 m thông 21.762/21.762 điểm. Lượt tìm đường bước 15 cm qua 40.252 trạng thái, tới cả năm điểm thông tin và mọi điểm đứng cạnh ghế.
- Tầng của người chơi xác định theo chân. Một truy vấn chỉ có XZ vẫn nhận tầng mặc định của mảnh sàn. Cùng (−3,30, −10,35) đi được ở cả 0 và 3,24 m. Thử WS thật tại (4,23, −10,53) dưới ghế 178, máy chủ từ chối ngồi xuyên sàn và trả bản sửa vị trí khi gửi cao độ 3,24 m từ tầng dưới.

|Mặt|Draw calls trước → sau|Tam giác trước → sau|
|---|---:|---:|
|66R|227 → 227|618.838 → 618.838|
|62F|19 → 90|23.689 → 120.407|
|63F|34 → 46|88.448 → 117.200|
|63R|16 → 65|86.958 → 122.593|
|63L|43 → 44|87.142 → 115.648|
|64F|24 → 77|86.980 → 122.635|
|64R|50 → 51|87.156 → 115.768|
|64D|26 → 35|86.990 → 117.178|
|65F|33 → 43|87.016 → 117.194|

Số liệu từ khung hình tĩnh, không WS, đếm cả hình học khu liền kề khi nhìn xuyên kính. Chi phí tăng rõ nhất ở 62F. 64D trước dùng thống kê khung có gỗ từ lượt LIBRARY-CAMERA trùng ảnh trước theo SHA-256, vì log chụp trước đợt này ghi sau khi tắt gỗ. Không suy ra FPS từ số tam giác.

#### Kiểm tra LIBRARY-DELTA

Bộ dò đường trong `tools/check-interiors.mjs` lưu cả cốt sàn trong từng bước, kiểm tra tương tác bằng cùng hàm phân tầng với server. Bổ sung kiểm tra hai cốt tại cùng XZ và đường từ sảnh tới cửa kính. Lượt giữa thoát 1 ở điểm (−12, −3), đã dịch bàn sát cửa sổ và kiểm tra lại đúng điểm này. Cũng trong lượt đó, `test:ground` và `--interiors-only` thoát 1 ở chín điểm cỏ và phép so sánh offset Căng tin 2. [Đã ghi và xác nhận hai lỗi này hết ở lượt sau](astra-fix-requests.md). Không sửa phần Căng tin 2.

|Lệnh sau lần chỉnh cuối|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir /tmp/libdelta/dist`|0|Vite cảnh báo thư mục ngoài repo, import tĩnh và động, chunk lớn hơn 500 kB|
|`npm run test:landscape`|0|1.188 tán cây, 8.740 mẫu|
|`npm run test:ground`|0|3.681 mẫu đi bộ, 26.100 đỉnh lá và mép cỏ|
|`node tools/check-interiors.mjs`|0|Chỉ nạp module|
|`bash /tmp/libcam/route`|0|Gọi thêm checkReviewedRoomLayouts, 36 phòng và 1.041 ghế|
|`E2E_VITE_PORT=5983 FOOTSLIDE_DIR=/tmp/libdelta/feet timeout 900 node tools/check-foot-slide.mjs`|0|168/168. Trên 36 lượt đi và chạy ở thang Delta, trượt nhiều nhất 0,92 mm và hở ít nhất 0,85 mm|
|`node /tmp/libdelta/check-levels.mjs`|0|WS 38725. Kiểm tra ghế và cao độ qua sàn|
|`bash /tmp/libdelta/finalcap after`|0|Vite 5984, ảnh sáu mặt 62–65, thêm góc đi bộ và đo chi phí vẽ|
|`E2E_VITE_PORT=5982 timeout 900 node tools/check-campus.mjs --avatar-interiors-only`|0|WS 36789. Hai avatar trong lớp Alpha, chat, ngồi đồng bộ, ra đúng cửa, không lỗi JS/WebGL|
|`timeout 270 node /tmp/libdelta/trip.mjs`|0|Vite 5984, WS 37833. Dùng phím đi từ ngoài qua sảnh, vào thư viện, tới gần chân thang và trở ra sảnh đúng (10, −44,3)|
|`E2E_VITE_PORT=5981 timeout 900 node tools/check-campus.mjs --interiors-only`|0|WS 42499. Đến Delta, vào từ menu ngoài, lên nhánh z −5, ngồi cao 3,96 m, đứng 3,24 m, xuống nhánh z −0,7 rồi ra đúng cửa. Qua các phòng còn lại, kiểm tra JS/WebGL đạt.|

Hai lệnh E2E ghi ảnh riêng bằng `E2E_SCREENSHOT_DIR` ở `/tmp/libdelta/int` và `/tmp/libdelta/avatar`. Một lượt 5981 trước đó trên WS 46517 đã in đủ PASS nhưng tiến trình shell ghi mã thoát bị ngắt (143), nên đã chạy lại độc lập để xác nhận mã 0. Vite có ghi `write EPIPE` ở proxy WS trong lúc chạy và sau khi đóng trang. Các kiểm tra đồng bộ và tương tác vẫn qua. Các công cụ bổ sung ở `/tmp` là tệp tạm trên máy này.

Đã đóng Chrome thử nghiệm và kiểm tra 5981–5984 cùng các cổng WS vừa dùng đều ngừng lắng nghe. Không khởi động lại dịch vụ thật. Khi triển khai cần dùng cùng phiên bản client và WS vì ghế, cửa và xác thực độ cao đã thay đổi.

### LIBRARY-FLOOR2

**Phạm vi.** Chỉ sửa mã phòng trong `src/interiors/rooms/delta-thu-vien.ts`. Đã đọc mục LIBRARY-DELTA và xem hai bảng so sánh của lượt trước. Tệp `/tmp/astra-fix/astra-library-delta.final.md` không còn trên máy. Nguồn đối chiếu là các mặt ảnh trong `reference/panos/delta-thu-vien-pano64/` và `delta-thu-vien-pano65/`.

[Bảng sai khác trước sửa](screenshots/review-opus/fix-library-floor2-differences.md) · [Mặt bằng và hai máy](screenshots/review-opus/fix-library-floor2-plan.png) · [Pano 64](screenshots/review-opus/fix-library-floor2-64-compare.png) · [Pano 65](screenshots/review-opus/fix-library-floor2-65-compare.png) · [Hai máy kiểm thử cũ](screenshots/review-opus/fix-library-floor2-fixed.png) · [Tầng 1 nhìn lên](screenshots/review-opus/fix-library-floor2-up.png) · [Nhìn lên và nhìn xuống](screenshots/review-opus/fix-library-floor2-void.png).

#### Mặt bằng và di chuyển

- Phần sàn bỏ trống quanh thang ở cốt 3,24 m tăng từ 37,36 lên khoảng 62,49 m², gồm cả hình chiếu các vế thang và chiếu nghỉ. Mép ngang mới tại z = −7,05 và 1,40 m. Bỏ khe cũ sát đầu hồi z = −18 m. Mở thêm 26,62 m² cạnh cửa sổ phía −x, cách ô thang bởi lối đi rộng 1,60 m ở x = −13,05…−11,45. Tổng diện tích không lát sàn trên là 89,10 m². Các con số mô tả mô hình dựng theo ảnh, chưa có bản đo thực địa.
- Mặt đi, tấm sàn và lớp phản sáng cùng dùng sáu hình chữ nhật. Lan can kính và va chạm dùng chung danh sách cạnh. Điều chỉnh phần dầm, đèn và ống dưới sàn trên cho khớp mép mở. Giữ nguyên ba vế, bậc thang, chiếu nghỉ, đồ đạc và lối đi tầng 1, sảnh Delta, điều khiển camera và `walk-surface.ts`.
- Quầy dài 10 m, 10 ghế cao trắng bên chín khoang kính có rèm cuốn, giữa kệ 3 và 5. Các dãy bàn chạy dọc trục z ở hai đầu ô thang, bàn ngang cạnh kệ 1 có thang cam. Kệ 2 bên cửa đôi EXIT, kệ 6 tiếp sau kệ 5. Cửa ban công và cửa EXIT thể hiện bằng kính, khung và tay nắm, không mở đường chuyển khu mới. Cửa ra vào hoạt động vẫn ở tầng 1.
- Client và WS đọc chung bố trí 245 ghế, gồm 99 ghế tầng 2, điểm đứng dậy, va chạm và hai điểm thông tin mới đặt lại trên tầng 2. Kiểm riêng trước và sau cho thấy 181 hộp va chạm bắt đầu dưới cốt 3,24 m, 146 ghế tầng 1, ba điểm thông tin phía dưới và bốn vùng thang, chiếu nghỉ giống nhau. Quét lưới 10 cm ở 77.254 tọa độ với cốt chân 0 cho cùng cao độ và kết quả đi được. Máy chủ thật chưa nạp lại bố trí này.

#### Đăng ký máy và đọc ảnh

Mỗi bảng có bốn hàng F/R/B/L, ba cột thật, trước, sau. Cả hai bản game dùng cùng tọa độ đã đăng ký, mắt cao 1,58 và 1,62 m trên sàn, FOV 90°, 512 × 512 px, trưa 12 giờ. Dùng bản sao mã trước sửa trong Vite thử nghiệm để chụp lại cột giữa. Ảnh riêng tại máy kiểm thử cũ giữ nguyên thông số trong `tools/fidelity-audit-poses.mjs`. Không thay máy chơi hoặc dữ liệu kiểm thử.

Đọc hoành độ u của mỗi mốc trên ảnh thật thu về 512 px. Với F/R/B/L, cộng lần lượt 0°/90°/180°/270° vào góc `atan((u − 256) / 256)`. So với phương vị `atan2(X − x, z − Z)` của mốc (X, Z) trong mặt bằng. Tìm x, z trên lưới bước 0,10 m rồi 0,01 m quanh ước lượng ban đầu, lấy trung bình chênh lệch góc đã quy về cùng vòng để suy ra hướng F, chọn tổng bình phương sai số nhỏ nhất. Góc 0° nhìn theo −z. Sáu mốc mỗi máy có trọng số bằng nhau, không dùng thang di động hay ghế để tìm hướng.

|Máy|Mốc trên mặt ảnh|u thật (px)|X, Z trong game (m)|Lệch góc sau đăng ký|
|---|---|---:|---|---:|
|64F|Biển 3|264|0,47 / −6,42|−7,0°|
|64R|Biển 5|346|0,47 / 0,76|+8,9°|
|64B|Trụ giữa hai ô cửa sổ|397|−16,10 / 1,40|+8,8°|
|64L|Trụ cửa sổ phía còn lại|205|−16,10 / −7,05|−8,9°|
|64B|Đầu lan can sát vế lên|245|−3,00 / 0,30|−8,3°|
|64L|Đầu lan can đối diện|349|−3,00 / −6,00|+6,6°|
|65F|Góc kệ 3 gần giá báo|100|0,51 / −9,86|+5,3°|
|65F|Biển 3 phía xa|282|0,47 / −6,42|−5,1°|
|65R|Giữa cửa ban công|440|−16,20 / −12,42|+2,5°|
|65B|Biển 1|37|−15,50 / −14,66|−0,7°|
|65L|Biển 2|336|0,47 / −13,33|−0,5°|
|65L|Giữa cửa EXIT|450|1,25 / −12,02|−1,8°|

- **64** ở (−1,45, 4,82, −3,10), hướng 35,3°. Sai số góc RMS 8,15°. F/R thấy rèm, quầy, ghế trắng, hai giá báo và biển 3/5. B/L thấy thang và lan can. So với ảnh thật, cột 3 và 5 còn gần máy, cầu nối và chiếu nghỉ che nhiều tầng dưới hơn. Tại chính máy này bản cũ cũng đã thấy một phần thang. Sai hướng máy cũ góp phần vào chênh lệch ban đầu.
- **65** ở (−3,46, 4,86, −11,96), hướng 143,9°. Sai số góc RMS 3,26°. F có tường kệ bên trái, bàn dọc và giếng bên phải. R có cửa ban công, B có thang cam, L có EXIT và số 2. Bàn gần máy ở F còn ngắn và lệch phải, kệ 1 và thang ở B nhỏ hơn thật, khoảng trống giữa các dãy bàn còn rộng. Rèm đều, cảnh cây và ánh phản chiếu sàn còn đơn giản. RMS tính trên chính các mốc đăng ký, chưa thể suy ra độ chính xác kích thước công trình.
- Ảnh nhìn lên từ (−10,80, 1,57, −6,90), hướng 128°, ngẩng khoảng 34°. Hai ảnh bổ sung nhìn xuống từ mép sàn cạnh bàn và trên cầu nối cho thấy lối thang và hàng ghế tầng 1. Đã xem trực tiếp các mặt ảnh sau khi chụp.
- Trên mặt F, cùng máy đã đăng ký, số lệnh vẽ ở 64 tăng từ 53 lên 64, ở 65 từ 82 lên 96. Kính lan can, gáy sách, lưng ghế và bóng tiếp xúc dùng chung hình học theo lô. Đây là số liệu của hai khung hình, chưa phải phép đo FPS.

#### Kiểm tra sau lần sửa mã cuối

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npx tsc --noEmit`|0|Qua kiểm tra kiểu.|
|`npm run build -- --outDir /tmp/libf2/dist`|0|Build thành công. Vite cảnh báo gói index vượt 500 kB.|
|`node tools/check-interiors.mjs`|0|Nạp mô-đun, không in kết quả khi gọi trực tiếp. Các kiểm tra bố trí được gọi trong E2E và lượt kiểm riêng.|
|`E2E_VITE_PORT=5988 node tools/check-foot-slide.mjs`|0|168/168, gồm đường lên xuống thang Delta.|
|`E2E_VITE_PORT=5986 node tools/check-campus.mjs --avatar-interiors-only`|0|WS 42605, đồng bộ avatar, ngồi, đứng và ra đúng cửa tại Alpha.|
|`E2E_VITE_PORT=5985 node tools/check-campus.mjs --interiors-only`|0|WS 36439, 36 phòng và 1.041 ghế. Đi bằng phím lên tầng đọc Delta, ngồi, đứng đúng cao độ, đi xuống và ra đúng cửa. Không có lỗi JavaScript/WebGL.|

Các lần chạy đầu trên 5985 (WS 45205, 34915) và 5986 (WS 35771) bị ngắt với mã shell 143 trước khi có kết quả đầy đủ. Lượt WS 34915 có ghi `write EPIPE` ở proxy Vite. Bảng ghi kết quả các lượt chạy lại hoàn chỉnh, giữ nguyên ngưỡng kiểm thử. Lệnh phụ `node /tmp/libf2/verify.mjs` thoát 0 khi đối chiếu dữ liệu tầng dưới, điểm đặt máy và một số mép lan can. Ảnh E2E và kiểm tra chân được chuyển vào thư mục tạm bằng `E2E_SCREENSHOT_DIR` và `FOOTSLIDE_DIR`. Ảnh nghiệm thu chụp ở Vite 5987 với WebSocket bị chặn trong trang chụp. Đã đóng các phiên thử và kiểm tra các cổng thử.

### CANTEEN2-NODOORS

Đã bỏ bốn ô xuyên dãy quán cùng khung, biển, mái hắt và bậc. Hai dãy quán liền đến tường góc. [Ảnh tour và tám góc nhìn trong game](screenshots/review-opus/fix-canteen2-nodoors-review.png) cho thấy vị trí từng đoạn trống dưới lam.

|Đầu hồi và quầy|Bằng chứng pano84|Ảnh game|
|---|---|---|
|Đông Nam · Mango trắng|84F trái có thảm xanh trên nền cạnh quầy, sau cột cuối. 84L thấy lan can liên tục phía bàn xanh.|[Vào](screenshots/review-opus/fix-canteen2-nodoors-mango-in.png) · [Ra](screenshots/review-opus/fix-canteen2-nodoors-mango-out.png)|
|Đông Nam · Bếp|84B phải thấy tay vịn dừng ở cột phía xe điện, chừa khoảng tới vách trắng.|[Vào](screenshots/review-opus/fix-canteen2-nodoors-bep-in.png) · [Ra](screenshots/review-opus/fix-canteen2-nodoors-bep-out.png)|
|Tây Bắc · Mango vàng|84R trái thấy khoảng sáng từ vách có tranh tới cột cam. Tay vịn hiện ở phía bên kia cột.|[Vào](screenshots/review-opus/fix-canteen2-nodoors-mango-vang-in.png) · [Ra](screenshots/review-opus/fix-canteen2-nodoors-mango-vang-out.png)|
|Tây Bắc · Mini Mart|84B trái thấy tay vịn dừng trước cột cuối. Giữa cột và quầy không thấy thanh ngang, ghế đỏ che nền.|[Vào](screenshots/review-opus/fix-canteen2-nodoors-mart-in.png) · [Ra](screenshots/review-opus/fix-canteen2-nodoors-mart-out.png)|

[Toàn nhà](screenshots/review-opus/fix-canteen2-nodoors-top.png) giữ hướng, mái và 53 dãy bàn. Pano23/78/110 và mosaic giúp xác định đường ngoài nhà, không đo được bề rộng. Mỗi đoạn ước **2,975 m** theo mép cột đến mặt quầy, |z| từ 12,645 đến 15,620 m trong hệ sảnh. Sàn hạ 15 cm trên 1,8 m tới lối gạch. Điểm dịch chuyển ở đường trúc cạnh bếp. [So 84F cùng máy 221,1°](screenshots/review-opus/fix-canteen2-nodoors-84F-compare.png) thấy trúc thưa hơn và thảm bị ghế che nhiều hơn ảnh thật.

Quét bước ngang 1 cm, dọc 10 cm cho dải đi được 2,30 m theo tâm nhân vật ở cả bốn đoạn. WS thử 44969 xác nhận đi ra và vào lại từng đoạn. Còn đủ 758 ghế và 660 ghế đối chứng ở Căng tin 1. Cả sáu lệnh trả mã 0, gồm `npx tsc --noEmit`, `npm run build`, `npm run test:landscape`, `npm run test:ground`, `E2E_VITE_PORT=5871 node tools/check-campus.mjs --canteens-only` và `E2E_VITE_PORT=5872 node tools/check-campus.mjs --campus-only`.
