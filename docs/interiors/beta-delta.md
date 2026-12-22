# Nội thất Beta và Delta

Vào cửa **BETA** hoặc **DELTA**, rồi chọn phòng hoặc tầng. Mỗi mục trong menu mở một khu riêng; có thể đổi phòng cùng tòa ở lối ra. Ba góc 360° của thư viện (`pano63`, `pano64`, `pano65`) nằm cùng một phòng trong game.

## Số liệu

Kích thước là **rộng × sâu × cao**, ước lượng theo ảnh tour. Draw calls và tam giác lấy từ `renderer.info.render` tại góc chụp, có tính avatar. Playwright kiểm tra đủ 10 phòng trong Chrome có cửa sổ với `--use-gl=angle --use-angle=gl`, **Mesa Intel Iris Xe TGL GT2**, 1920 × 1080, DPR 1. Các góc đã chụp lại dùng cùng GPU trên Ozone surfaceless để không chiếm cửa sổ làm việc. Cột FPS là khoảng của ba mẫu HUD liên tiếp **khi GPU dùng chung**, không phải mức tối thiểu đã xác nhận trên toàn phòng.

| Phòng | Kích thước (m) | Đồ vật chính | Chỗ ngồi / Điểm thông tin | Draw calls | Tam giác | FPS |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Sảnh trống đồng Beta | 17,4 × 10,8 × 3,75 | 1 trống trên bục, 2 trụ cam, 4 cột tròn, 2 hốc trần, 1 quầy, 3 thảm | 0 / 2 | 29 | 59.748 | 50–53 |
| Sảnh chính Beta | 29 × 27 × 14,8 | 3 tầng ban công cong, 8 cột, 64 ô bàn cờ, 1 ghế băng 3 chỗ, 1 trống ở trục vào | 3 / 2 | 20 | 66.022 | 31–38 |
| Phòng học Beta | 10,8 × 9,8 × 3,16 | 8 bàn học, 24 ghế học, 1 bàn và ghế giáo viên, 2 bảng kính, 1 màn hình | 25 / 2 | 20 | 59.700 | 50–58 |
| Blackbox Beta | 14,6 × 11,6 × 3,94 | 8 đoạn rèm, 4 tấm gương, 15 đèn rọi, 2 điều hòa cassette, 4 ghế rời | 4 / 2 | 23 | 77.564 | 60 |
| Sảnh chính Delta | 29 × 28 × 15,2 | 3 tầng ban công vát, 8 cột, 1 quầy, 2 màn thông báo, 4 hộp PCCC | 0 / 2 | 20 | 72.970 | 37–49 |
| Thư viện Delta | 34,7 × 25,4 × 6,95 | 8 cụm kệ, 3.592 sách, 10 bàn, 92 ghế đọc, 12 ghế cao, 1 ghế chiếu nghỉ, 1 quầy, 1 cầu thang | 105 / 5 | 34 | 116.470 | 60 |
| Phòng học Delta | 10,8 × 9,8 × 3,38 | 8 bàn học, 24 ghế học, 1 bàn và ghế giáo viên, 2 bảng kính, 1 màn hình | 25 / 2 | 19 | 59.182 | 60 |
| Trung tâm Khởi nghiệp & Nghiên cứu | 15,42 × 9,85 × 3,39 | 3 sofa, 1 bàn trà, 2 bàn làm việc, 9 ghế xoay, 4 máy tính, 6 khoang tủ | 16 / 2 | 38 | 62.054 | 56–60 |
| Phòng thí nghiệm SAP | 20,4 × 14,8 × 3,65 | 6 đảo, 1 bàn họp, 30 ghế, 12 máy tính, 3 bảng hoặc vách di động, 2 kệ | 30 / 2 | 18 | 79.088 | 58–60 |
| Phòng nhạc cụ dân tộc Delta | 10,65 × 10,4 × 3,43 | 6 đàn tranh, 1 đàn bầu, 2 đàn thân tròn/lê, 3 sáo tre, 1 trống, 19 ghế | 19 / 3 | 33 | 73.874 | 60 |

## Đối chiếu với tour 360°

| Góc đối chiếu | Trong game | Ảnh tour |
| --- | --- | --- |
| Sảnh trống đồng: trục lát đá đỏ và cột | <img width="440" alt="Sảnh trống đồng trong game" src="../screenshots/interiors/beta-sanh-trong-dong.png"> | <img width="360" alt="Trống đồng trong tour" src="../../reference/panos/beta-sanh-trong-dong/right.jpg"> |
| Sảnh chính Beta: bàn cờ và ban công cong | <img width="440" alt="Thông tầng Beta trong game" src="../screenshots/interiors/beta-sanh-chinh.png"> | <img width="360" alt="Bàn cờ và ban công Beta trong tour" src="../../reference/panos/beta-sanh-chinh/back.jpg"> |
| Phòng học Beta: nhìn về bảng và bàn học | <img width="440" alt="Phòng học Beta trong game" src="../screenshots/interiors/beta-phong-hoc-dien-hinh.png"> | <img width="360" alt="Bảng và bàn học Beta trong tour" src="../../reference/panos/beta-phong-hoc-dien-hinh/right.jpg"> |
| Blackbox: sàn tập, rèm và gương | <img width="440" alt="Blackbox trong game" src="../screenshots/interiors/beta-blackbox.png"> | <img width="360" alt="Sàn Blackbox trong tour" src="../../reference/panos/beta-blackbox/front.jpg"> |
| Sảnh chính Delta: vạch sàn và ban công gãy góc | <img width="440" alt="Thông tầng Delta trong game" src="../screenshots/interiors/delta-sanh-chinh.png"> | <img width="360" alt="Thông tầng Delta trong tour" src="../../reference/panos/delta-sanh-chinh/front.jpg"> |
| Thư viện: lối giữa bàn đọc và kệ | <img width="440" alt="Khu bàn đọc và kệ trong game" src="../screenshots/interiors/delta-thu-vien.png"> | <img width="360" alt="Khu bàn đọc pano65" src="../../reference/panos/delta-thu-vien-pano65/front.jpg"> |
| Phòng học Delta: bảng kính, màn hình và trần lộ dầm | <img width="440" alt="Phòng học Delta trong game" src="../screenshots/interiors/delta-phong-hoc-dien-hinh.png"> | <img width="360" alt="Bảng và bàn học Delta trong tour" src="../../reference/panos/delta-phong-hoc-dien-hinh/front.jpg"> |
| Trung tâm: hai sofa quay vào bàn trà | <img width="440" alt="Trung tâm Delta trong game" src="../screenshots/interiors/delta-trung-tam-khoi-nghiep-nghien-cuu.png"> | <img width="360" alt="Góc đón khách của trung tâm trong tour" src="../../reference/panos/delta-trung-tam-khoi-nghiep-nghien-cuu/front.jpg"> |
| SAP: các đảo làm việc, ghế đen và dãy cửa sổ | <img width="440" alt="Phòng SAP trong game" src="../screenshots/interiors/delta-phong-thi-nhiem-doi-moi-sang-tao-sap.png"> | <img width="360" alt="Các đảo và cửa sổ SAP trong tour" src="../../reference/panos/delta-phong-thi-nhiem-doi-moi-sang-tao-sap/right.jpg"> |
| Phòng nhạc: đàn dài có ngựa đàn và ghế cam | <img width="440" alt="Đàn tranh và ghế cam trong game" src="../screenshots/interiors/delta-phong-hoc-nhac-cu-dan-toc.png"> | <img width="360" alt="Đàn và ghế cam trong tour" src="../../reference/panos/delta-phong-hoc-nhac-cu-dan-toc/right.jpg"> |

| Góc bổ sung của thư viện | Trong game | Ảnh tour |
| --- | --- | --- |
| Chân thang, ván gỗ dọc và các bàn đọc | <img width="440" alt="Chân thang thư viện trong game" src="../screenshots/interiors/delta-thu-vien-pano63.png"> | <img width="360" alt="Cầu thang trong pano63" src="../../reference/panos/delta-thu-vien/left.jpg"> |
| Chiếu nghỉ nhìn xuống qua lan can kính | <img width="440" alt="Lan can và chiếu nghỉ thư viện trong game" src="../screenshots/interiors/delta-thu-vien-pano64.png"> | <img width="360" alt="Lan can kính trong pano64" src="../../reference/panos/delta-thu-vien-pano64/left.jpg"> |

Cầu thang tối đi lên chiếu nghỉ cao 3,24 m trong cùng khu, không mở phòng riêng cho từng góc.

## Giới hạn đối chiếu

- Hoa văn trên mặt trống dựng bằng ngôi sao 12 cánh, vành chim cách điệu và họa tiết hình học đồng tâm. Ảnh tour ngang tầm mắt không cho thấy đủ mặt trống để xác nhận từng hình chạm. Chi tiết đàn tranh, đàn bầu và sáo tre cũng là mô hình ước lượng; nhạc cụ không phát âm khi bấm vào.
- Ở Blackbox, ảnh không cho thấy hàng ghế hay bục cố định. Sàn diễn giữ mặt phẳng; bốn ghế rời nằm sát mép hậu đài, không chiếm mặt sàn chính. Gương có phản chiếu theo góc nhìn ở độ phân giải thấp hơn khung hình.
- Hành lang cao của hai sảnh được dựng để nhìn từ tầng trệt. Chiếu nghỉ thư viện có thể đi lên, nhưng không dựng phần các tầng ngoài khung hình. Cây và khối nhà nhìn qua kính là phối cảnh minh họa, không dùng ảnh tour làm vật liệu. Không sao chép các tờ thông báo, gáy sách, tài liệu hay nội dung màn hình không đọc được trong ảnh.

Playwright vào cả 10 phòng qua menu cửa Beta và Delta rồi ra lại khuôn viên; lượt đo cuối cũng đi bộ từ chân thang thư viện lên chiếu nghỉ ở cao độ 3,24 m. Kiểm tra lưới đi bộ từ điểm vào từng phòng xác nhận 227 vị trí dùng ghế và 24 điểm thông tin đều tiếp cận được.

## Đồ nội thất Blender — trước và sau

Ảnh cùng camera, Chromium 1600 × 900 trên Intel Iris Xe; số draw call chỉ tính cảnh phòng. Ảnh trước của sảnh chính Delta, thư viện và hai phòng làm việc Delta dùng bản dựng sẵn ở góc cận tương ứng. Giữ nguyên lối đi/va chạm và chỗ ngồi.

| Không gian | Vật thể thay | Ảnh trước / sau | Draw call |
|---|---|---|---:|
| Sảnh trống đồng Beta | 1 trống Đông Sơn, giữ bục đỏ | [Trước](../screenshots/room-models/beta-sanh-trong-dong-before.jpg) · [Sau](../screenshots/room-models/beta-sanh-trong-dong-after.jpg) | 20 → 16 |
| Sảnh chính Beta | 1 trống Đông Sơn, giữ bục đỏ | [Trước](../screenshots/room-models/beta-sanh-chinh-before.jpg) · [Sau](../screenshots/room-models/beta-sanh-chinh-after.jpg) | 18 → 14 |
| Phòng học điển hình Beta | 24 ghế, 8 bàn | [Trước](../screenshots/room-models/beta-phong-hoc-dien-hinh-before.jpg) · [Sau](../screenshots/room-models/beta-phong-hoc-dien-hinh-after.jpg) | 10 → 18 |
| Sảnh chính Delta | 2 chậu cây | [Trước](../screenshots/room-models/delta-sanh-chinh-before.jpg) · [Sau](../screenshots/room-models/delta-sanh-chinh-after.jpg) | 9 → 11 |
| Phòng học điển hình Delta | 24 ghế, 8 bàn | [Trước](../screenshots/room-models/delta-phong-hoc-dien-hinh-before.jpg) · [Sau](../screenshots/room-models/delta-phong-hoc-dien-hinh-after.jpg) | 9 → 17 |
| Thư viện Delta | 92 ghế đọc, 3 chậu cây | [Trước](../screenshots/room-models/delta-thu-vien-before.jpg) · [Sau](../screenshots/room-models/delta-thu-vien-after.jpg) | 14 → 20 |
| Phòng nhạc cụ dân tộc Delta | 6 đàn tranh, 1 đàn bầu, 3 sáo, 1 trống, 18 ghế | [Trước](../screenshots/room-models/delta-phong-hoc-nhac-cu-dan-toc-before.jpg) · [Sau](../screenshots/room-models/delta-phong-hoc-nhac-cu-dan-toc-after.jpg) | 21 → 34 |
| Trung tâm Khởi nghiệp & Nghiên cứu Delta | 2 chậu cây | [Trước](../screenshots/room-models/delta-trung-tam-khoi-nghiep-nghien-cuu-before.jpg) · [Sau](../screenshots/room-models/delta-trung-tam-khoi-nghiep-nghien-cuu-after.jpg) | 11 → 13 |
| Phòng thí nghiệm SAP Delta | 1 chậu cây | [Trước](../screenshots/room-models/delta-phong-thi-nhiem-doi-moi-sang-tao-sap-before.jpg) · [Sau](../screenshots/room-models/delta-phong-thi-nhiem-doi-moi-sang-tao-sap-after.jpg) | 8 → 10 |
