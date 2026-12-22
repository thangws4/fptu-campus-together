# Định hướng hai nhà ăn từ tour

Góc đo từ Bắc địa lý, tăng theo chiều kim đồng hồ. Đỉnh [mosaic](../../../reference/topview/mosaic-4608.jpg) là 286,52° theo [phép nắn OSM](../../../reference/osm/topview-fit.json), RMS 4,54 m. Trên ảnh, Đông Bắc là phía trên bên phải. Trong game, Bắc là −Z.

|Nguồn|Quan sát và góc|Ý nghĩa|
|---|---|---|
|[XML chính thức](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/Tour360.xml)|79/79 scene có heading 0. Không có north, không có GPS cho 82, 84, 86. panoview.h lần lượt −144,956°, 12,2625°, −54,3375°. Cube FRBLUD.|Không có số đo Bắc riêng cho máy. panoview.h là góc mở tour so với F. Ví dụ 28 cũng ghi 0 dù phương vị F đo trên bản đồ là 286,52°.|
|28 → 84 / 82|ath −23,047° / −89,031°. 23 → 84 / 78 là −3,434° / 96,439°. 78 → 84 là 113,606°. 110 → 84 là −120,839°.|Nhận diện nhà hai ô mái sát đường trúc, Gamma và sân xe trên 110L. Phân biệt với mái có giếng cây của 82.|
|84 → 23 và 110|spotpoint35790 / 35792, ath −39,7917° / −18,6414°. Từ máy ước tính (−215,98, 72,46) đến [23 tại UV 324,211](../../../tools/fidelity-audit-poses.mjs) và GPS 110 (~−164,6, 105) được 103,7° / 122,3°. Trừ ath được F 143,5° / 141,0°.|Hai tia chọn hướng dọc nhà về Đông Nam trong bốn khả năng. Sai số 12,4° / 9,9° so với F đã khóa. 23 nằm trên lối dài, vị trí máy chỉ ước lượng.|
|84 → 78|spotpoint35791, ath −159,6855°, chiếu lên kính gần mép phải 84B. GPS máy Gamma (~−104,5, 19) cho 64,4°, suy ra F 224,1°, lệch 93°.|Mâu thuẫn nếu coi là tia thẳng. Trên tour mũi tên dẫn về đầu có lối ra sân. Không nhìn thấy chính Gamma sau kính. Nếu chọn 224° thì sai cả hai hướng 23, 110 và đặt xe ra phía rừng.|
|[84B chi tiết](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/cangtin2_84/2/3/5_7.jpg), [110L](../../../reference/panos/ktx-efgh/left.jpg), mosaic|B phải có xe điện và xe buýt sau lan can. 110L thấy xe buýt ở sân cạnh góc trên phải mái. Xe tại (1695,505) trên mosaic cho 338,1° từ máy, tức 27° bên phải B. Sau vách kính thấy bốn cửa sổ. Bên trái kính là biển Mini Mart và dãy cửa cuốn cam.|B nhìn về hồi Tây Bắc (322,4°). Kính là mặt phòng bên trong. Lối bộ mở bên hông hướng 52,4°, gần xe. Mái nhỏ nhô ra và nền lát nhận diện được, mép cửa khuất nên phải ước lượng.|
|[84L](../../../reference/panos/can-tin-2/left.jpg), [84R](../../../reference/panos/can-tin-2/right.jpg), 23R|L là hai hàng cây và trúc, sau có đường song song, tương ứng cạnh dài Đông Bắc hướng Gamma. R nhìn qua vàng, đỏ rồi cam tới cây bụi thấp, ngoài xa có dây, hợp dải cây mép trường Tây Nam. 23R thấy Gamma qua ngã rẽ.|Hai cạnh dài có lan can. Đầu hồi Đông Nam cũng giáp trúc, bên trong có quầy. Không có căn cứ đặt quầy dọc phía đồi hoặc kính chắn cả cạnh dài.|
|[84F](../../../reference/panos/can-tin-2/front.jpg), 84U/D|F trái có khoảng mở cạnh Mango. Điểm tụ cạnh bàn quanh u=614/1024, lệch +11,3° khỏi tâm F. U thấy giàn, D thấy gạch cắt ngang bàn xanh, không cung cấp hướng Bắc.|Trục mái về quầy 142,4° trừ 11,3° cho **F 131,1°**, R 221,1°, B 311,1°, L 41,1°. Chốt trước khi dựng. Từ trúc về phía rìa trường là xanh, vàng, đỏ, cam. Bàn dài theo trục 142,4°/322,4°, bàn ngắn xanh vuông góc ở lan can.|
|82 → 91,16,86,108,87,85|ath +34,241°, +63,220°, −15,150°, −169,965°, −27,094°, −7,806°. F −74,8° cho AnViet −40,56°, lối Đường 30 m −11,58°. 82R có ô tô và cây phía đường, 82F thấy giếng cây đúng vị trí trên mái và 82L thấy mái nâng phía quầy.|Đúng chiều từ hồ qua giếng ra đường. Cột và giếng cây là mốc cứng hơn các mũi tên điều hướng.|
|86 → 82,21|ath +31,825° / −138,755°. F +17,7° cho hướng dọc hiên 49,5° và phía hồ 238,9°. 86L/B thấy trực tiếp nước, bờ kè, thông và lối lát. Mặt dài phía hồ trên bản đồ hướng 230,7°, đối diện Đường 30 m 50,7°.|Dư 1,2° dọc hiên và 8,2° so với pháp tuyến phía hồ. Giữ Highlands ở góc hồ, tiếp đến phòng thiền, salon, AnViet phía đường. Giữ 82/86 và cả hai cửa.|

## Kiểm chéo bốn hướng

Mỗi dòng là một giả thuyết đặt **cả sảnh và máy** theo vỏ. Dòng 221,1° dùng máy của lượt axis, 131,1° dùng điểm trên dãy xanh gần nhịp cột −5,9 m và cách hàng cột biên 5,7 m. Hai dòng còn lại đối xứng tâm 180° với hai dòng này. Không dùng các hướng thử để chụp cặp cũ/mới.

|Phương vị F|Máy X, Z (m)|Sai lệch tới 23|Tới 110|Tới 78|Xe điện|
|---|---|---:|---:|---:|---:|
|41,1°|−242,70 / 57,17|−110,4°|−99,0°|+166,9°|−139,1°|
|**131,1°**|**−215,98 / 72,46**|**−12,4°**|**−9,9°**|−93,0°|**+0,5°**|
|221,1°|−216,30 / 92,63|+113,7°|+99,0°|+4,8°|+83,0°|
|311,1°|−243,02 / 77,34|+178,8°|−177,0°|+84,3°|+142,8°|

Sai lệch là F + ath − atan2(X đích − X máy, Z máy − Z đích), quy về ±180°. Tia xe lấy từ tâm gần đúng ở u≈1370/1800 trên dải 84B, ath = 180° + atan((1370−900)/900). Dấu xe đối chiếu trên ảnh 28D là (1695,505) px. Sai lệch +0,5° là kết quả đọc hai dấu, không thể hiện độ chính xác trắc địa. Xe có thể di chuyển giữa hai lần chụp. Đối chứng thứ hai là trúc với đường song song phía L và dải cây giáp ranh ở R. Đọc đúng thứ tự FRBL của XML và chữ đọc xuôi, không phản chiếu ảnh.
