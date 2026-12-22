# Tòa Alpha — Sảnh và các phòng công cộng

Bảy phòng mở từ **Vào → Phòng và tầng** ở cửa tòa Alpha. Kích thước theo thứ tự **rộng X × sâu Z × cao Y**, tính bằng mét, ước lượng từ [sáu mặt ảnh mỗi cảnh và bản mô tả](../../reference/scenes.md#alpha). Hai vị trí pano46 và pano45 dùng chung một phòng bảo tàng có thể đi bộ xuyên suốt.

| Phòng | Kích thước (m) | Đồ vật chính | Chỗ ngồi / điểm thông tin | Draw call / tam giác | FPS |
| --- | ---: | --- | ---: | ---: | ---: |
| `alpha-sanh-penrose` | 23,60 × 15,40 × 5,35 | 4 cột vuông, 1 vách trắng, 2 dải hoa, 5 bồn màu và 1 quầy đón phía trong kính | 0 / 3 | 18 / 85.742 | 27–49 |
| `alpha-phong-tuyen-sinh` | 13,00 × 10,00 × 3,35 | 1 đảo tư vấn gấp góc, 8 ghế khách và 8 ghế nhân viên, 3 cụm sofa, 2 bàn tròn, 1 TV | 18 / 3 | 20 / 70.452 | 23–30 |
| `alpha-phong-dich-vu-sinh-vien` | 15,40 × 10,40 × 3,28 | 5 quầy, 5 ghế nhân viên, 5 đôn, 3 dãy ghế, 1 kiosk, 2 màn hình | 14 / 3 | 19 / 63.592 | 19–24 |
| `alpha-phong-tam-ly` | 5,45 × 5,20 × 2,95 | Sofa hai chỗ, ghế bành, ghế xoay, bàn trà, tủ trắng, kệ gỗ, máy nước và chậu cây | 4 / 2 | 19 / 70.198 | 16–22 |
| `alpha-khu-trung-bay-linh-vat` | 4,56 × 13,80 × 3,19 | 11 ô tủ treo, 1 tủ gỗ ba tầng, 140 tượng Cóc, tượng nhân vật và hiện vật nhỏ | 0 / 3 | 19 / 216.918 | 16–22 |
| `alpha-bao-tang-phong-truyen-thong` | 18,80 × 10,80 × 6,35 | 7 bảng lịch sử, 1 trụ ảnh, 2 tủ cao, 3 tủ bàn, 1 mô hình công trình và 31 cúp/kỷ niệm chương | 0 / 6 | 19 / 71.458 | 21–23 |
| `alpha-phong-hop-lon` | 8,76 × 17,40 × 3,19 | 14 mô-đun bàn ghép vòng chữ nhật, 23 ghế lưng cam, 3 cụm tủ/hốc | 23 / 3 | 18 / 66.138 | 12–19 |

**Cách đo.** Chromium có cửa sổ, ANGLE/OpenGL trên Mesa Intel Iris Xe (TGL GT2), framebuffer 1920 × 1080; vào từng phòng qua cửa Alpha rồi đi tới góc đối chiếu. Draw call lấy từ HUD của game; tam giác đếm từ các lệnh WebGL2 trong cùng khung hình. Cả hai số gồm avatar bản đang dùng lúc chụp. Dải FPS là ba mẫu liên tiếp ở mỗi góc **khi GPU đang dùng chung** với các lượt Chromium và Blender khác; chưa xác nhận mốc 55 FPS khi đo riêng. Ảnh Tuyển sinh và Linh vật được chụp trước khi đưa mảng cam về sát tường và bổ sung hai cờ trong tủ gỗ, tương ứng; các lượt chụp lại dừng giữa chừng vì phiên Chromium đóng.

## Ảnh đối chiếu

| Cảnh | Game | Tour |
| --- | --- | --- |
| Penrose — cột, vách hoa và hoa đá dưới mái | ![Penrose trong game](../screenshots/interiors/alpha-sanh-penrose.png) | ![Penrose, pano48 mặt phải](../../reference/panos/alpha-sanh-penrose/right.jpg) |
| Tuyển sinh — dãy ghế trước đảo quầy và bảng nhận diện | ![Phòng tuyển sinh trong game](../screenshots/interiors/alpha-phong-tuyen-sinh.png) | ![Phòng tuyển sinh, pano47 mặt trước](../../reference/panos/alpha-phong-tuyen-sinh/front.jpg) |
| Dịch vụ sinh viên — dãy quầy trắng/cam có số | ![Phòng dịch vụ sinh viên trong game](../screenshots/interiors/alpha-phong-dich-vu-sinh-vien.png) | ![Phòng dịch vụ sinh viên, pano34 mặt trước](../../reference/panos/alpha-phong-dich-vu-sinh-vien/front.jpg) |
| Tâm lý — sofa xám, tranh cảm xúc và tủ trắng | ![Phòng tâm lý trong game](../screenshots/interiors/alpha-phong-tam-ly.png) | ![Phòng tâm lý, pano42 mặt phải](../../reference/panos/alpha-phong-tam-ly/right.jpg) |
| Linh vật — hành lang và tủ hộp treo xen kẽ | ![Khu trưng bày linh vật trong game](../screenshots/interiors/alpha-khu-trung-bay-linh-vat.png) | ![Khu trưng bày linh vật, pano33 mặt phải](../../reference/panos/alpha-khu-trung-bay-linh-vat/right.jpg) |
| Bảo tàng — tủ mô hình và pa-nô lịch sử | ![Tủ mô hình và bảng lịch sử trong game](../screenshots/interiors/alpha-bao-tang-phong-truyen-thong.png) | ![Tủ mô hình, pano46 mặt trước](../../reference/panos/alpha-bao-tang-phong-truyen-thong/front.jpg) |
| Bảo tàng — Hòa Lạc Campus, chung phòng với dãy hiện vật | ![Dãy thành tích và Hòa Lạc Campus trong game](../screenshots/interiors/alpha-bao-tang-phong-truyen-thong-pano45.png) | ![Dãy Hòa Lạc Campus, pano45 mặt phải](../../reference/panos/alpha-bao-tang-phong-truyen-thong-pano45/right.jpg) |
| Họp lớn — vòng bàn, ghế cam và thảm ô xám lam | ![Phòng họp lớn trong game](../screenshots/interiors/alpha-phong-hop-lon.png) | ![Phòng họp lớn, pano38 mặt phải](../../reference/panos/alpha-phong-hop-lon/right.jpg) |

## Phạm vi tái dựng

- Mái đón Penrose mở ra sân; không thêm giếng trời không thấy trong ảnh. Gạch dùng hai hình thoi Penrose và bề mặt đá vân hạt; vị trí từng viên không sao lại nguyên trạng. Quầy đón và cầu thang được thể hiện phía sau kính, không mở lối vào vùng chưa có ảnh chi tiết. Sân và cây sau các mặt kính chỉ dựng đoạn làm nền nhìn.
- Bảng **Gặp gỡ**, **Mở rộng**, **Thành tích**, **Tương lai** và ba bảng **Hòa Lạc Campus** dùng ảnh cắt, nắn phối cảnh từ [tour chính thức](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/). Một số chữ nhỏ và vùng lóa kính không thể khôi phục; thẻ thông tin tóm tắt chủ đề để đọc trong game. Tượng, cúp, mô hình và giấy chứng nhận dựng theo dáng nhìn thấy, không gán tên hay cơ quan cấp cho hiện vật không đọc được.
- Kiosk, máy tính và TV là đồ nội thất, không mô phỏng phần mềm hoặc thủ tục của trường. Hình bảng phụ ở các văn phòng, ngoài atlas của bảo tàng, là minh họa dựng lại. Ánh nắng và phản sáng đá/kính mang tính minh họa tĩnh; không mô phỏng phản xạ và khúc xạ vật lý trên mọi mặt kính.

**Chỗ ngồi:** Tuyển sinh: `tu-van-1…8`, `cho-phai-1…3`, `cho-kinh-1…4`, `cho-tv-1…3`. Dịch vụ sinh viên: `don-quay-1…5`, `bang-trai-1…3`, `bang-phai-1…3`, `bang-sau-1…3`. Tâm lý: `sofa-kinh`, `sofa-giua`, `ghe-banh`, `ghe-xoay`. Họp lớn: `hop-tay-1…10`, `hop-dong-1…10`, `hop-dau-1…3`. Kiểm tra liên thông bằng lưới bước 0,10 m từ điểm vào đã đến được cửa ra, vị trí đứng cho mọi ghế và tâm mọi điểm thông tin.

## Linh vật và chậu cây Blender — trước và sau

Ảnh cùng camera, Chromium 1600 × 900 trên Intel Iris Xe; số chỉ tính draw call của cảnh phòng. Ảnh trước của phòng Tuyển sinh, phòng Họp lớn và sảnh Penrose dùng bản dựng sẵn ở góc cận tương ứng.

| Không gian | Vật thể thay | Ảnh trước / sau | Draw call |
|---|---|---|---:|
| Khu trưng bày linh vật | 17 linh vật cóc | [Trước](../screenshots/room-models/alpha-khu-trung-bay-linh-vat-before.jpg) · [Sau](../screenshots/room-models/alpha-khu-trung-bay-linh-vat-after.jpg) | 10 → 13 |
| Phòng Dịch vụ sinh viên | 6 chậu cây | [Trước](../screenshots/room-models/alpha-phong-dich-vu-sinh-vien-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-dich-vu-sinh-vien-after.jpg) | 10 → 11 |
| Phòng Tâm lý | 9 chậu cây | [Trước](../screenshots/room-models/alpha-phong-tam-ly-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-tam-ly-after.jpg) | 10 → 12 |
| Phòng Tuyển sinh | 2 chậu cây | [Trước](../screenshots/room-models/alpha-phong-tuyen-sinh-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-tuyen-sinh-after.jpg) | 11 → 12 |
| Phòng Họp lớn | 1 chậu cây | [Trước](../screenshots/room-models/alpha-phong-hop-lon-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-hop-lon-after.jpg) | 9 → 11 |
| Sảnh Penrose | 1 chậu ở quầy | [Trước](../screenshots/room-models/alpha-sanh-penrose-before.jpg) · [Sau](../screenshots/room-models/alpha-sanh-penrose-after.jpg) | 10 → 11 |
