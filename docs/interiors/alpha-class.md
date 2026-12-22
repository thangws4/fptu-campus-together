# Phòng học, studio và Lab 1 · Alpha

Đến cửa tòa **Alpha**, nhấn **E** hoặc **Vào**, rồi chọn phòng. Mọi ghế, đôn và vị trí sofa đã được gắn tương tác **Ngồi**; sảnh trưng bày không đặt ghế trong lối đi. Trong giảng đường, có thể bước lên xuống bậc gỗ theo lối giữa. Dùng **Ra ngoài** để về đúng cửa tòa.

## So sánh cùng hướng nhìn

| Góc | Campus Together | Tour 360° FPT Hà Nội |
| --- | --- | --- |
| Giảng đường → hai dãy bàn từ đầu lớp | ![Hai dãy bàn và bậc gỗ](../screenshots/interiors/alpha-phong-hoc-giat-cap.png) | ![Pano37, front](../../reference/panos/alpha-phong-hoc-giat-cap/front.jpg) |
| Phòng 30 chỗ → bàn đôi và góc cửa sổ | ![Bàn đôi, ghế cam và vách kính](../screenshots/interiors/alpha-phong-hoc-dien-hinh-30-cho.png) | ![Pano36, front](../../reference/panos/alpha-phong-hoc-dien-hinh-30-cho/front.jpg) |
| Phòng điển hình → bàn nhóm và cửa kính cuối phòng | ![Hai cụm bàn mặt ghi](../screenshots/interiors/alpha-phong-hoc-dien-hinh.png) | ![Pano35, front](../../reference/panos/alpha-phong-hoc-dien-hinh/front.jpg) |
| Studio → phông xanh và bàn dẫn | ![Trường quay, bàn dẫn và chân đèn](../screenshots/interiors/alpha-phong-studio.png) | ![Pano41, front](../../reference/panos/alpha-phong-studio/front.jpg) |
| Sảnh Thiết kế đồ họa → dọc hành lang | ![Hành lang xanh, bảng truyện và ký họa](../screenshots/interiors/alpha-sanh-thiet-ke-do-hoa.png) | ![Pano49, right](../../reference/panos/alpha-sanh-thiet-ke-do-hoa/right.jpg) |
| Phòng học Thiết kế đồ họa → tủ kính và giá vẽ | ![Tủ kính, cửa sổ và cụm giá vẽ](../screenshots/interiors/alpha-phong-hoc-thiet-ke-do-hoa.png) | ![Pano43, right](../../reference/panos/alpha-phong-hoc-thiet-ke-do-hoa/right.jpg) |
| Lab 1 → lối giữa các dãy máy | ![Các trạm máy, bàn song song và dải đèn gãy](../screenshots/interiors/alpha-phong-lab-1.png) | ![Pano40, front](../../reference/panos/alpha-phong-lab-1/front.jpg) |

## Bố trí, tương tác và tốc độ

Kích thước là **rộng × sâu × cao**, ước lượng từ sáu mặt của mỗi pano, không phải số đo thi công. FPS là ba mẫu liên tiếp từ HUD sau khi vào phòng và chỉnh góc, **đo khi GPU dùng chung**. Cột draw calls và tam giác lấy trực tiếp từ `renderer.info.render` ở một lượt đo riêng, gồm avatar; các số này có thể thay đổi theo hướng nhìn. Không dùng số FPS khi dùng chung GPU để kết luận đạt 55 FPS ổn định.

| Phòng | Kích thước (m) | Đồ vật chính | Chỗ ngồi / điểm thông tin | Draw calls | Tam giác | FPS dùng chung GPU |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Giật cấp | 9,60 × 15,40 × 3,65 | 6 bậc 14,5 cm, 12 bàn dài, 48 ghế xám; bàn giảng viên, bảng vát, máy chiếu | 49 / 2 | 25 | 81.494 | 31 / 31 / 41 |
| Điển hình 30 chỗ | 9,05 × 11,85 × 3,16 | 15 bàn đôi đục lỗ, 30 ghế cam, 2 ghế dự phòng; bàn giảng viên, bảng kính, màn kéo, máy chiếu | 33 / 2 | 22 | 71.326 | 55 / 54 / 58 |
| Điển hình | 10,40 × 11,60 × 3,14 | 2 dãy × 3 bàn nhóm, 24 ghế; bàn giảng viên, bảng kính, màn hình đẩy | 25 / 2 | 22 | 69.540 | 60 / 60 / 60 |
| Studio | 11,85 × 9,15 × 3,13 | Bàn dẫn, bàn dựng, sofa 3 chỗ, phông xanh, rèm đen, 6 đèn studio, máy quay, 2 loa kiểm âm | 5 / 2 | 24 | 59.624 | 60 / 60 / 60 |
| Sảnh Thiết kế đồ họa | 22,20 × 9,80 × 2,93 (khung bao; hành lang chính rộng 3,16) | 2 bảng truyện, 23 tranh hình họa, 5 tranh màu, 2 hốc trưng bày; ray đèn và 7 cửa gỗ | 0 / 2 | 22 | 54.360 | 58 / 46 / 33 |
| Phòng học Thiết kế đồ họa | 12,00 × 10,25 × 3,19 | 10 giá vẽ, 3 đôn, 1 tủ kính 4 tầng, 14 tranh hoặc tờ mẫu; bàn giảng viên, bảng và màn chiếu | 4 / 2 | 26 | 58.578 | 25 / 21 / 24 |
| Lab 1 | 10,15 × 15,25 × 3,22 | 30 trạm máy với màn hình sáng, 30 ghế cam; bàn giảng viên, bảng kính, TV, dải đèn âm gãy khúc | 31 / 2 | 22 | 79.838 | 16 / 17 / 15 |

## Kiểm tra và giới hạn

- `npx tsc --noEmit` thành công. Playwright mở Chrome có cửa sổ với `--use-gl=angle --use-angle=gl`, xác nhận **Mesa Intel Iris Xe (TGL GT2)** ở 1920 × 1080, DPR 1; vào đủ bảy phòng qua menu cửa Alpha, không có lỗi JavaScript/WebGL.
- Duyệt đường đi bằng hàm va chạm của game, bước 3,5 cm: đến được mọi điểm đứng cạnh ghế, vùng tương tác lối ra và 14 điểm thông tin. Riêng giảng đường, Playwright đã đi qua cả 6 bậc; máy chủ xác nhận ngồi ở Y = 1,34 m, đứng dậy ở Y = 0,87 m trên bậc cao nhất.
- Tranh sinh viên và cảnh ngoài cửa kính được minh họa lại, không phải ảnh gốc hay các khu nối tiếp có thể đi xuyên qua kính. Các đường viền phản chiếu và vệt nắng là hiệu ứng tĩnh, không mô phỏng phản xạ động. Màn hình trạm máy sáng theo yêu cầu của game dù nhiều màn trong tour tắt. Số chỗ của giảng đường, phòng nhóm và Lab 1 ước lượng từ ảnh do các hàng phía xa bị che; phòng 30 chỗ có đúng 30 ghế học.

## Bàn ghế Blender — trước và sau

Ảnh khung hình 1600 × 900, cùng camera, Chromium có cửa sổ trên Intel Iris Xe. Số ở cột cuối lấy từ `renderer.info.render.calls`, chỉ tính cảnh phòng. Không thay đổi va chạm, đường đi hay vị trí/tư thế ngồi.

| Phòng | Vật thể thay | Ảnh trước / sau | Draw call |
|---|---|---|---:|
| Phòng học điển hình | 24 ghế | [Trước](../screenshots/room-models/alpha-phong-hoc-dien-hinh-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-hoc-dien-hinh-after.jpg) | 13 → 18 |
| Phòng học 30 chỗ | 30 ghế học, 2 ghế dự phòng, 15 bàn | [Trước](../screenshots/room-models/alpha-phong-hoc-dien-hinh-30-cho-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-hoc-dien-hinh-30-cho-after.jpg) | 13 → 19 |
| Phòng học giật cấp | 48 ghế, 12 bàn | [Trước](../screenshots/room-models/alpha-phong-hoc-giat-cap-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-hoc-giat-cap-after.jpg) | 15 → 23 |
| Phòng Lab 1 | 30 ghế, giữ bàn máy | [Trước](../screenshots/room-models/alpha-phong-lab-1-before.jpg) · [Sau](../screenshots/room-models/alpha-phong-lab-1-after.jpg) | 13 → 18 |

Thử trả HTTP 404 riêng cho mẫu bàn lớp 30 chỗ: [bàn dựng sẵn hiện cạnh ghế Blender](../screenshots/room-models/alpha-phong-hoc-dien-hinh-30-cho-fallback.jpg), phòng vẫn vẽ.
