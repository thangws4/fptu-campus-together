# Nhân vật nam · Chibi Anime Schoolboy của Mint

Nam dùng một mẫu cố định. Chọn **Nam** trong [editor](screenshots/review-opus/fix-avatar-schoolboy-editor.png) để dùng nguyên đầu, mắt, tóc, blazer, cà vạt, quần, giày và ba lô. Tên và emote vẫn hoạt động. Khi chuyển sang nam, các lựa chọn tủ đồ được giữ trong hồ sơ để khôi phục khi chọn **Nữ**. Hồ sơ nam cũ dùng ngay mẫu mới, không cần chuyển đổi dữ liệu. Không có bản nam thay áo, đội mũ hay đổi màu.

[Trước](screenshots/review-opus/fix-avatar-schoolboy-before.png) · [Sau](screenshots/review-opus/fix-avatar-schoolboy-after.png) · [So nguồn với game](screenshots/review-opus/fix-avatar-schoolboy-source-game.png)

## Đối chiếu mẫu gốc

Đọc [nguồn, giấy phép và cách xuất lại](../public/models/ASSETS.md#avatar). Tệp Mint gốc chỉ dùng khi dựng hoặc kiểm tra. Trang chơi nạp GLB đã skin từ cùng máy chủ. Trình duyệt dùng chung geometry, texture và clip theo mẫu. Mỗi avatar có skeleton, mixer, trạng thái IK và fade riêng. Không gắn bộ phận Campus vào lưới Mint. Nhánh ghép cũ đã được bỏ khỏi mã chạy và trình dựng. Giữ các texel ngoài vùng tủ đồ để quá trình lọc mipmap của atlas nữ cho ra cùng ảnh.

Tỷ lệ ba trục 0,6744681752032182. Ở tư thế gốc, mẫu cao 1.290 mm, đế thấp nhất tại y = 1 mm, dịch z −64 mm để đưa cổ chân về z = 0. Kiểm đủ 14.332 đỉnh sau biến đổi, sai số lớn nhất 6,14 × 10⁻⁸ m khi làm tròn lên. Thứ tự 18.628 tam giác, normal, UV và byte của ba ảnh JPEG trùng nguồn. Dùng nguyên base color, metallic/roughness từ ORM và normal map theo GLB. Nguồn không cung cấp tangent nên Three.js tính trong shader. Trình kiểm glTF cảnh báo khả năng khác biệt giữa các bộ dựng hình.

Hai hàng dùng cùng Chrome WebGL, camera editor 32°, 480 × 621, ACES 1,06, cùng đèn và góc xoay quanh gốc đã đặt sàn. Hàng trên là GLB tĩnh, dưới là lớp Avatar trong game ở idle. Tắt riêng bóng tiếp xúc khi so với nguồn. Đọc pixel trước khi ghi chú vào ảnh. Sai khác RGB theo thang 0–255, tính toàn khung.

|Góc|Pixel có kênh khác / 298.080|Sai khác trung bình mỗi kênh|Đỉnh một kênh|Ảnh Alpha 12h|
|---|---:|---:|---:|---|
|0°|28|0,000034|1|[Trước mặt](screenshots/review-opus/fix-avatar-schoolboy-alpha-front.png)|
|45°|28|0,000031|1|[Chéo](screenshots/review-opus/fix-avatar-schoolboy-alpha-three.png)|
|90°|22|0,000030|2|[Ngang](screenshots/review-opus/fix-avatar-schoolboy-alpha-side.png)|
|180°|13|0,000115|33|[Sau lưng](screenshots/review-opus/fix-avatar-schoolboy-alpha-back.png)|

Ảnh ngoài sân minh họa ánh sáng của cảnh, không dùng tính sai khác. Nữ mặc định ở cùng bốn góc có hai tệp PNG trùng SHA-256 [trước](screenshots/review-opus/fix-avatar-schoolboy-female-before.png) và [sau](screenshots/review-opus/fix-avatar-schoolboy-female-after.png).

## Chuyển động và tiếp đất

- Rig 18 xương, 16 clip. Idle trùng tư thế gốc. 16 xương trực tiếp mang trọng số. Root điều khiển toàn khối và HairSwing được giữ để tương thích với bộ clip. Tóc đi cùng đầu. Các emote dùng cử chỉ thân, đầu và tay. Không thêm chớp mắt hay morph miệng vì nét mặt nằm trên texture. [Tư thế](screenshots/review-opus/fix-avatar-schoolboy-poses.png) · [Chạy nhẹ](screenshots/review-opus/fix-avatar-schoolboy-jog.png) · [Chạy nhanh](screenshots/review-opus/fix-avatar-schoolboy-sprint.png).
- Khớp hông, gối, cổ chân tại y = 286, 169, 62 mm. Hai cổ chân x = ±78 mm. Đỉnh đế dưới 25 mm cho khoảng x trái −143,95…−35,11 mm, phải 33,03…144,62 mm. Phạm vi z chung −55,23…121,55 mm. Bộ lấy mẫu tính thêm phần gót và ống quần khi gập gối. Đo trượt tại hai điểm vật liệu đầu và cuối mỗi đế. Kiểm xuyên nền bằng toàn bộ vùng giày và cẳng chân dưới 190 mm trên lưới liền.
- Bài chân 144/144 qua, riêng nam 48/48. Trượt tối đa nam 3,58 mm khi xuống dốc, 0 mm lên bậc, 0,92 mm xuống bậc và dừng. Gói dừng muộn 120/250 ms không giật lùi. Giữ tốc độ, ngưỡng tiếp xúc 12,9 mm và giới hạn trượt 64,5 mm. [Cầu thang](screenshots/review-opus/fix-avatar-schoolboy-stair.png) có hai hàng trên theo sàn va chạm, hai hàng dưới theo mặt bậc hiển thị. Cùng pose và khung trực giao vuông, xuất ảnh ô vuông để tránh ép ngang.
- Bổ sung sáu ca nhảy tại chỗ ở 44% chiều dài các tuyến gạch, cỏ, hai hướng dốc và hai hướng bậc Delta. Bám quỹ đạo 5,4 m/s, gia tốc −13,1 m/s². Tính riêng độ hở trên tam giác mặt đi. Thấp nhất +0,34 mm, đỉnh 1,16–1,18 m, tiếp đất hai chân. Chưa kiểm mọi vị trí bật nhảy hoặc tình huống mất gói thực.
- Sai số cổ tay trái/phải khi [ngồi lớp](screenshots/review-opus/fix-avatar-schoolboy-classroom.png) là 1/1 mm, khi [dùng laptop](screenshots/review-opus/fix-avatar-schoolboy-laptop.png) là 0/6 mm. Ngưỡng 30 mm. Góc gốc 45° cắt một phần tóc nên có thêm ảnh cùng vị trí với FOV 70° ở [lớp](screenshots/review-opus/fix-avatar-schoolboy-classroom-wide.png) và [laptop](screenshots/review-opus/fix-avatar-schoolboy-laptop-wide.png). Bàn che chân ở góc laptop. Vùng nách và quai ba lô có thể kéo giãn khi đưa tay xa vì các mặt nối liền. [Hai tab](screenshots/review-opus/fix-avatar-schoolboy-remote.png) · [Giường ký túc xá](screenshots/review-opus/fix-avatar-schoolboy-dorm.png).

## Chi phí

|Mẫu|Trước, draw calls / tam giác|Sau, draw calls / tam giác|
|---|---:|---:|
|Nam editor|8 / 6.862|2 / 18.630|
|Nam ở 50 m|3 / 3.698|2 / 18.630|
|Nữ editor|7 / 5.460|7 / 5.460|

Giữ đủ chi tiết ở xa, gồm 1 draw call cho mẫu và 1 cho bóng tiếp xúc. Chi phí tam giác tăng khi có nhiều nam. GLB cũ 2.462.260 byte. Nay nam 1.931.968 byte, nữ 1.906.796 byte, tổng 3.838.764 byte khi gặp cả hai. Xem [kết quả kiểm tra](fix-review-opus.md#avatar--mint-nguyên-mẫu-toàn-thân).

---

## Lịch sử các bản trước

Các phương án đồng phục, số đo và lệnh dựng dưới đây được giữ làm nhật ký. Bản nguyên mẫu phía trên thay thế những phương án nam cũ.


## Vì sao bản cũ trông chắp vá?

Bản nam cũ được so với nữ ở 0°, 45°, 90°, 180° và 270° trong khung xem trước của game, cùng máy ảnh và ánh sáng (ảnh bản cũ đã xoá). Cả hai dùng cùng một shader; vẻ «mịn» của bản nữ đến từ chuyển sắc vẽ trên texture, không phải từ một chế độ smooth shading khác.

| Bộ phận | Nam cũ | Nữ mẫu |
| --- | --- | --- |
| Mặt, cổ và tay | Lưới và texture da Malfoid, mảng chuyển sắc mềm; mật độ cạnh tương đương mẫu nữ. Mặt không phải nguồn gây lệch phong cách. | Texture sRGB vẽ tay trên lưới Malfoid; bóng ở má, cổ và khớp theo cùng một bảng màu. |
| Tóc | Vỏ tóc và nhiều lọn nổi nhỏ (1.848 tam giác); có dùng atlas gốc nhưng mảng tối làm mất nét cọ. Ở 45° và hai góc nghiêng, lọn xếp tầng lộ như đồ đắp lên vỏ; 180° thấy viền sau giống mũ cứng. | 558 tam giác, chia ít mảng lớn. Chuyển sắc và các vệt sáng đi theo lọn; ít cạnh ngắt và đường bao thuôn về ngọn. |
| Áo và tay áo | 1.406 tam giác, màu theo đỉnh và bóng phẳng nhẹ theo mặt. Thân, cổ, logo, tay và bo có đường biên không cùng nhịp. 0° thấy hai mảng bo sẫm tách khỏi áo; 90°/270° thấy tay chồng lên thân; 180° lộ gấu áo lượn. | 550 tam giác, thân và tay theo lưới gốc. Bóng vải, dải viền và nếp gấp chủ yếu nằm trên texture; đường bao dưới gọn. |
| Quần/váy | 692 tam giác, hai ống tô màu gần như đồng nhất và đường chỉ dựng nổi. Ở góc nghiêng và sau lưng, không thấy nếp gối hay đường thu ống chuyển tiếp xuống giày. | Váy 120 tam giác, ít mặt lớn, mảng nếp và bóng vẽ sẵn theo silhouette xòe. |
| Giày | 1.088 tam giác, nhiều cạnh dồn vào đế, dây và các dải nổi có độ tương phản cao. | 284 tam giác, vỏ giày và tất Malfoid; bóng và các dải viền nằm trên texture. |

## Hai phương án

- **A — mặc định:** polo FPT, kaki nâu và tóc ngắn rẽ ngôi. Đường rẽ lệch mở trán, còn kaki ấm dịu bớt sắc cam; nhìn rõ mặt và nhận ra đồng phục ở góc 45°.
- **B — tùy chọn:** cùng polo FPT và sneaker cổ thấp, nhưng mái Hàn Quốc và jeans xanh. Chọn **Mái Hàn Quốc** + **Jean** trong tủ đồ; màu quần trong ảnh là `#536b89` (ô tùy chỉnh).

Thân polo và tay áo nối liền trên lưới áo Malfoid. Gấu được làm thẳng; cổ, bo, nút và logo nằm trên atlas, không còn chi tiết nổi. Hai mẫu quần dùng vỏ chân gốc nối ở đũng và cạp; hai dáng ống khác nhau, nếp vải đi theo đầu gối. Giày cổ thấp dùng vỏ giày gốc với đế và dây vẽ trên texture. Các phần mới dùng cùng vật liệu với nữ (atlas sRGB, độ nhám `0,91`, không xuất normal nội suy). Không sửa lưới hay các pixel atlas của nhân vật nữ.

Tám mẫu tóc giữ ID cũ và cùng cách dựng vỏ liền có viền gập vào, nhưng khác đường bao: rẽ ngôi chéo, mái Hàn Quốc ôm má, tóc dựng sáu chóp so le, undercut có lớp cạo sẫm dưới mái hất, xoăn ngắn có múi tròn, đầu đinh ôm sọ, wolf cut có đuôi sau gáy, và mái bổ luống cong hai bên. Bớt độ phồng ở thái dương và phần trên gáy, giữ thể tích cho tóc xoăn và đuôi wolf. Vệt sáng vẽ theo chiều lọn và chuyển sắc tối dần về ngọn.

**Ảnh:** [Hai phương án trong game](screenshots/avatar-male-vs-female.png) · [Hai phương án trong Blender](screenshots/avatar-male-vs-female-blender.png) · [8 kiểu tóc × 4 góc trong game](screenshots/avatar-male-hair-8.png).

| Tư thế | A · Kaki | B · Jeans |
| --- | --- | --- |
| Lớp học | [Ảnh](screenshots/avatar-classroom-male.png) | [Ảnh](screenshots/avatar-classroom-male-alt.png) |
| Laptop | [Ảnh](screenshots/avatar-laptop-male.png) | [Ảnh](screenshots/avatar-laptop-male-alt.png) |
| Giường ký túc xá | [Ảnh](screenshots/avatar-dorm-male.png) | [Ảnh](screenshots/avatar-dorm-male-alt.png) |

## Kết quả đo

- **Tóc:** [32/32 ảnh kiểm tra nghiêng](screenshots/avatar-male-coverage.csv) đạt (8 kiểu × 2 phía × Blender/game). Tóc xuống tới giữa tai, không hở da trên tai; dốc gáy lớn nhất **10,7°** (ngưỡng 15°). Hai hàng bóng đen ở 0° và 90° tách trực tiếp từ khung xem trước với tóc nhuộm xanh, không vẽ lại hình.
- **Góc đầu nam ở thế nghỉ:** độ lệch lớn nhất **0,009°**. Nghiêng ngang trong 16 clip không quá **0,573°**. Cả hai bộ có sai số cổ tay **1 mm** ở bàn lớp và tối đa **6 mm** ở laptop; độ hở bo tay tối đa **0,013 mm** trong mẫu chạy, đi, vẫy và ngồi.
- **GLB:** 1.734.832 → 2.056.880 byte (**+18,56%**); 174.338 → 190.308 tam giác toàn tủ đồ (**+9,16%**). Lưới nam mặc định ở gần từ 8.964 → 5.322 tam giác (**−40,63%**); lưới xa 4.638 tam giác. Vẫn đủ 16 clip.
- **Kiểm thử:** `npx tsc --noEmit`, `npm run build`, `node tools/check-campus.mjs --profiles-only --avatar-interiors-only` và kiểm tra góc đầu, bo tay, tư thế bàn/laptop/giường bằng `tools/profile-avatars.mjs` đều đạt.

## Làm lại theo tỷ lệ nữ

- Đã lưu GLB đối chứng ngoài repo. Bản trước sửa hàm, vòm sọ, tai, tay và bàn tay riêng, còn tư thế nghỉ nam dịch hông và xoay khuỷu tay. Sẽ dùng chung lưới gốc và tư thế nghỉ để so ở cùng góc máy.
- Thân Malfoid không có lớp da kín dưới áo. Khi đo sẽ tách lớp da và các mốc xương, dùng cùng vỏ thân gốc cho phần bị khuyết và đế giày gốc ở cả hai bên.
- Đã bỏ các hàm nắn riêng đầu và tay nam. Da dùng cùng tọa độ và trọng số với nữ. Mặt dùng cờ giảm má hồng. Bàn tay lấy mẫu màu của cẳng tay để tránh đổi màu ở cổ tay khi mặc áo ngắn. Mắt và miệng lấy thẳng từ mẫu, mày và mí trên vẽ lại. Tủ đồ dùng chung lưới trừ polo, hai kiểu quần dài và tóc ngắn. Giày nam lấy trực tiếp từ lưới giày nữ. Thẻ sinh viên dùng ô phụ kiện hiện có.
- Kiểm tra lần đầu phát hiện dây thẻ rời thân áo, khe trên giày và phần tất dài xuyên quần trong Blender. Đã chiếu dây theo mặt polo, thêm tất thấp ở cổ chân và đồng bộ cách ẩn tất dài của Blender với shader game. Chỉnh phần trên của tóc rẽ ngôi để đỉnh tóc cùng cao độ 1,29 m với tóc dài nữ, giữ nguyên sọ.

### So trên GLB đã nén

Đọc lại GLB bằng GLTFLoader và MeshoptDecoder, giải lượng tử hóa về mét theo ma trận bind. Cả 1.781 đỉnh da và 220 đỉnh giày trùng tọa độ, chỉ số tam giác và trọng số xương giữa hai mẫu. Bề rộng hai khớp vai là 261,94 mm ở cả hai. Hai đỉnh tóc mặc định chênh 0,003 mm do lượng tử hóa. Các kiểu tóc khác có đường bao riêng.

| Mốc | Nữ (mm) | Nam (mm) | Lệch theo chiều cao |
|---|---:|---:|---:|
| Đỉnh sọ | 1.192,00 | 1.192,00 | 0% |
| Cằm | 790,96 | 790,96 | 0% |
| Vai | 762,73 | 762,73 | 0% |
| Hông | 455,00 | 455,00 | 0% |
| Gối | 211,00 | 211,00 | 0% |
| Đế giày | 0,00 | 0,00 | 0% |

[Chồng bóng](screenshots/avatar-male-silhouette.png) dùng phép chiếu trực giao ở 0°, 45°, 90°, 180° và 270°. Lấy đỉnh và đáy các đỉnh da gắn hoàn toàn vào Head, gốc UpperArm, Thigh, Shin và điểm thấp nhất của giày. Bỏ tóc, phụ kiện, quần áo và tất cao khỏi mặt nạ. Màu xám thể hiện áo gốc cho dễ đọc vị trí thân. Khoảng trống ở hông là phần lưới dưới váy mà bản gốc không có. Mặt nạ da và giày trùng nhau ở cả năm góc.

Bản mới có 1.943.088 byte và 162.956 tam giác toàn bộ tủ đồ. Nam mặc định có 5.870 tam giác ở gần, gồm 62 tam giác của thẻ, và 4.924 ở xa. Giữ 18 xương và 16 clip với cùng tên và thời lượng. Màu quần mặc định chuyển sang xanh than, giày nâu sẫm. Hồ sơ đã lưu tiếp tục dùng màu và phụ kiện đã chọn.

### Ảnh và kiểm tra

- [Editor nữ và nam](screenshots/avatar-male-vs-female.png) · [Blender nữ và nam](screenshots/avatar-male-vs-female-blender.png) · [Tám kiểu tóc](screenshots/avatar-male-hair-8.png) · [Nam trong editor](screenshots/avatar-male-ingame-strip.png). Mỗi cặp dùng cùng góc máy. Editor ghép hai lần chụp cùng khung, giảm chuyển động và cố định pha đứng. Blender dùng một camera trực giao và hai mẫu trong cùng cảnh.
- Đối chiếu ảnh nữ cũ và mới ở 480 × 621 px mỗi góc. Có 5, 5, 0, 0 và 4 pixel khác nhau theo thứ tự năm góc, tổng cộng 14/1.490.400 pixel. Sai khác tuyệt đối trung bình từng kênh dưới 0,00005/255.
- Đã kiểm tra toàn bộ lựa chọn tủ đồ, năm biểu cảm và chỗ nối tay áo ở bốn clip đi, chạy, vẫy và ngồi. Khoảng hở lớn nhất ở polo FPT là 0,014 mm. Sai số cổ tay trái/phải ở bàn học là 1/1 mm và ở laptop là 1/6 mm. Giường ký túc xá dùng tư thế nằm theo cấu hình phòng. Đã xem lại cả ba cảnh với mẫu nam mới.
- Có thể tái tạo cảnh so sánh bằng `blender -b -P tools/blender/avatar_campus.py -- --preview-only --compare --preview-dir /tmp/avatar-preview`. Ảnh Blender dùng màu vật liệu trực tiếp. Hiệu ứng giảm hồng của má được áp dụng trong shader game.
- Khi đổi giày, lượt xuất đầu làm thay đổi độ nâng của Root trong walk và run. Đã cố định biên tiếp xúc cũ độc lập với tủ đồ. So lại giá trị từng track từ hai GLB bằng GLTFLoader cho thấy cả 16 clip trùng bản trước. Lưới, trọng số và mốc đo giữ nguyên sau lần xuất này.
- Đạt `npx tsc --noEmit`, `npm run build` với thư mục đích tạm, `--profiles-only`, `--interiors-only` và `--avatar-interiors-only`. Lần đầu bộ nội thất hết thời gian ở đường đi trong căng tin. Lần chạy lại qua cả hai căng tin, lớp học Alpha, thư viện Delta và quán cà phê. Đã kiểm tra riêng ngồi đồng bộ với hồ sơ nam. Vite cảnh báo gói JS chính trên 500 kB và ghi nhận ngắt kết nối proxy khi đóng phiên. Không có lỗi JavaScript/WebGL trong các lượt đạt.

## FOOTSLIDE · chạy nhẹ và chạy nhanh

Bản bàn giao ban đầu trùng GLB đối chứng `/tmp/avatar-before.glb` theo SHA-256. Giữ nguyên lưới nam theo tỷ lệ nữ, 16 clip, ghế và IK tay. Thay đổi nằm ở runtime.

- Bàn phím mặc định chạy nhẹ 4,5 m/s ngoài trời và 3,3 m/s trong nhà. Shift chạy nhanh 7,42 và 5,4 m/s. Giao thức giữ hai giá trị `walk` và `run` để tương thích với máy chủ. Cả hai tốc độ đầy đủ dùng clip chạy cho thân trên. Chuyển động chậm dưới 1,6 m/s dùng clip đi.
- Pha chân lấy từ quãng đường thực sau va chạm hoặc sau nội suy vị trí người chơi từ xa. Trong khoảng trụ danh định 28 cm, khóa XZ và hướng bàn chân trong thế giới. Dùng chiều dài hai đoạn xương gốc để giải vị trí đầu gối, chỉ xoay khớp và điều chỉnh độ cao hông. Có pha bay giữa các bước chạy. Dừng giữa nhịp thì thu từng chân, bù độ nâng cả người do nhịp thở khi đã dừng. Chạy lại ngay sẽ tiếp tục từ chân đỡ người. Tắt giải chân khi ngồi, nằm, biểu cảm, nhảy hoặc tiếp đất.
- Đo bằng `E2E_VITE_PORT=5711 node tools/check-foot-slide.mjs`. So cả gót và mũi trên lưới giày sau skinning. Cộng quãng đường ngang giữa hai mẫu liên tiếp cùng chạm đất, lấy lớn nhất từng điểm trong từng pha trụ. Chạm khi đỉnh thấp nhất cách sàn ≤ 0,01H. Ngưỡng trượt 0,05H = 64,5 mm. Đo 32 pha cách đều theo thời gian clip thực, kiểm thêm 128 pha, lấy hai chu kỳ liên tiếp để không cắt mất khoảng trụ qua pha 0.
- Đo lại trước sửa ở 32 pha với tốc độ cũ. Ngoài trời, nữ đi 5,25 m/s trượt tới 1.650,42 mm và chạy Shift trượt 641,28 mm. Nam đi trượt 466,86 mm, còn khi chạy Shift đế thấp nhất cách sàn 20,24 mm nên không có pha trụ hợp lệ.

### Số đo cuối

`npx tsc --noEmit` qua. Checker qua **90/90** trường hợp với nữ sneaker, nam sneaker cổ thấp và nữ mặc bộ gốc đi bốt. Chiều dài từng đoạn xương đùi và cẳng chân giữ trong sai số 0,1 mm. Kiểm tra riêng ngồi, nằm, nhảy và năm biểu cảm đều không kích hoạt IK chân.

| Kịch bản | Số trường hợp | Trượt tối đa trái / phải (mm) |
|---|---:|---:|
| Chạy nhẹ và Shift ngoài trời | 12 | 0,00 / 0,00 |
| Chạy nhẹ và Shift trong nhà | 12 | 0,00 / 0,00 |
| Chuyển động chậm 0,45 / 1,1 / 1,5 m/s | 18 | 0,00 / 0,00 |
| Chuyển tiếp tại máy người chơi | 24 | 1,59 / 1,49 |
| Chuyển tiếp qua nội suy mạng | 24 | 1,70 / 1,59 |

- Làm tròn đến 0,01 mm. Đế thấp nhất cao hơn sàn 0,99 mm với nam và nữ đi bốt, 2,38 mm với nữ sneaker. Cả hai chân đều có pha trụ khi chạy. Trong 64 mẫu của hai chu kỳ, chạy nhẹ có 36–37 mẫu bay, Shift có 40–44 mẫu bay. Khi đi chậm không có mẫu nào cả hai chân cùng rời sàn.
- Các bài chuyển tiếp chạy ở 24, 30, 60 và 120 Hz, gồm bắt đầu, đổi tốc độ, rẽ, đảo chiều, va vào tường qua `stepFloor`, ngắt 50–80 ms rồi chạy lại và dừng hẳn. Dùng hàm nội suy của game với gói mô phỏng 20 Hz, dao động thời gian nhận ±8 ms. Kiểm tra hai chân đều chạm đất trong 180 ms cuối. Bảng trên đo trên sàn phẳng; phần mặt đi thật ở mục sau.
- Camera ngang trực giao theo nhân vật, 16 hình mỗi mẫu lấy từ 32 pha. Chạy mặc định [trước](screenshots/review-opus/fix-footslide-jog-before.png) và [sau](screenshots/review-opus/fix-footslide-jog-after.png). Shift [trước](screenshots/review-opus/fix-footslide-sprint-before.png) và [sau](screenshots/review-opus/fix-footslide-sprint-after.png). Cùng cảnh đo một avatar ở gần, nữ **7 draw calls / 8.024 tam giác** và nam **7 / 5.810**, giữ nguyên trước và sau ở cả hai chế độ. Mẫu nam trong strip không đeo thẻ.

### Mặt đi thật và gói mạng dừng muộn

Hai lỗi review: chân đặt theo cao độ va chạm tại tâm người, và người chơi từ xa bị ngoại suy rồi kéo lùi khi gói dừng đến muộn.

- **Đo bề mặt trong trình duyệt.** Dựng `buildCampus` và phòng Thư viện Delta thật, bắn tia xuống tại 1.628 điểm đi được. So với `walkHeight`, gạch đại lộ cao hơn +29…+57 mm (trung bình +41 mm), cỏ thấp hơn −26 mm, đồi −17,5…−32 mm, bó vỉa và sân lát +57…+124 mm. Sàn Võ Đường cao +120/+151 mm, Căng tin và Alpha 0 mm. Bậc cầu thang Delta là khối instanced vẽ trên dốc va chạm, chênh −81…+84 mm.
- **Chỉ mục bề mặt** (`src/world/walk-surface.ts`). Mặt hướng lên của lưới tĩnh, kể cả instance tĩnh, được xếp vào lưới 1 m, mặt lớn vào lưới 32 m. Chỉ giữ mặt trong dải −0,4…+0,26 m quanh cao độ va chạm. Bỏ qua lá sen, hoa, lá súng, tán cây, mặt nước, lưới khung thành, lưới chia sân và mọi nhân vật. Lập chỉ mục 2 ms mỗi khung, ưu tiên lưới gần người chơi, quét lại mỗi giây để nhận GLB nạp sau. Ngoài trời mất 594 ms tổng, khoảng 26 MB heap, 0,29 triệu tam giác, 1,6–3 µs mỗi điểm truy vấn. Không raycast. Lưới chưa có trong chỉ mục thì dùng cao độ va chạm. Trong phòng, chỉ mục tạo sau khi phòng tải xong.
- **Chân** (`src/avatar/legs.ts`). Mỗi giày lấy 16 điểm dọc hai mép từ gót tới mũi, cách nhau 35 mm, nhỏ hơn mũi bậc 39 mm. Chân trụ giữ XZ, Y là cao độ cổ chân thấp nhất để mọi điểm nằm trên mặt. Trên dốc đều, bàn chân nghiêng theo dốc trong 40 ms. Mặt gãy (mũi bậc) giữ bàn chân phẳng trên bậc cao hơn. Khi vung, tìm điểm đặt dịch trong khoảng −60…+90 mm để cả bàn chân nằm trên một bậc. Hông hạ theo chân thấp hơn. Chân đang vung chỉ kéo hông khi sắp chạm. Đứng yên trên mặt không bằng vẫn khớp từng chân. Nếu mặt bằng, giữ nguyên tư thế idle gốc. Cao độ chỉ đi vào xương và `model.position.y` để hiển thị. `state`, gói gửi máy chủ, va chạm và `walkHeight` không đổi. Ngồi, nằm, nhảy và biểu cảm không dùng giải chân.
- **Mạng** (`RemotePlayback` trong `src/avatar/motion.ts`). Bỏ ngoại suy. Đồng hồ phát lại không vượt quá gói di chuyển mới nhất; gần hết dữ liệu thì chậm dần trong 20 ms. Sau khi nghẽn, tua nhanh tối đa +25%. Lệch quá 0,6 s thì nhảy tới. Các gói đến dồn được giãn cách ít nhất 50 ms. Pha chân chỉ lấy từ vị trí đã hiển thị, nên không còn bước lùi do hiệu chỉnh mạng.

`E2E_VITE_PORT=5751 node tools/check-foot-slide.mjs` qua **144/144**: 108 trường hợp sàn phẳng và mạng, cùng 36 trường hợp mặt đi thật. Cả ba bộ đồ chạy nhẹ và Shift trên 16 m gạch đại lộ, 16 m cỏ, dốc đồi cao 2,85 m (lên và xuống), cầu thang Delta đi lên, và đi xuống rồi dừng trên bậc. Đường đo lấy từ cảnh thật. Phép đo dựng lưới riêng gồm mọi tam giác đục quanh đường, kể cả instance. Độ cao đế giày so với mặt thật ngay dưới từng đỉnh, không trừ root.

| Kịch bản (nữ / nam, mm) | Trượt chân trụ lớn nhất | Đế thấp nhất trên mặt |
|---|---:|---:|
| Gạch đại lộ, cỏ (jog 4,5 · Shift 7,42) | 0 / 0 | 2,38 / 0,99 |
| Dốc đồi 2,85 m lên | 7,91 / 8,85 | 2,38 / 0,99 |
| Dốc đồi xuống | 4,63 / 6,66 | 2,38 / 0,96 |
| Cầu thang Delta lên (3,3 · 5,4) | 0 / 0 | 2,38 / 0,99 |
| Cầu thang Delta xuống, dừng trên bậc | 0,88 / 0,73 | 2,38 / 0,99 |
| Dừng muộn 120/250 ms, 30/60/120 Hz | 0,12 / 0,12; lùi 0 µm | 2,38 / 0,99 |

Ngưỡng vẫn là 0,05H = 64,5 mm. Cả 36 trường hợp mặt đi thật đều chạm đủ hai chân trong 180 ms cuối. Chuyển tiếp trên sàn phẳng giữ đúng số cũ: 1,59 mm tại máy, 1,68 mm qua mạng.

Đối chứng trên cùng đường, chân đặt theo cao độ va chạm (`FOOTSLIDE_BASELINE=collision`): chỉ 108/144 đạt. Trên gạch, đế ngập −44,6/−46,0 mm, trượt 363–389 mm. Trên cỏ và khi xuống dốc, chân lơ lửng 23–28 mm, không có pha chạm. Lên cầu thang, đế ngập −209…−232 mm. Logic mạng cũ với gói dừng muộn kéo hình người lùi **341 mm** ở cả 12 trường hợp.

[Cầu thang Delta](screenshots/review-opus/fix-footslide-surface-stair.png) và [gạch đại lộ](screenshots/review-opus/fix-footslide-surface-brick.png): nam Shift, hai hàng trên theo cao độ va chạm, hai hàng dưới theo mặt đi thật, máy ảnh nhìn xuống 22°. Chân và bàn chân trong strip sàn phẳng không đổi theo từng pixel. Đầu nam khác vì pha gật đầu lấy hạt giống ngẫu nhiên.

Mặt nước, lá, hoa, tán cây và khung lưới không đỡ chân kể cả khi đổi tên mô hình. Phép kiểm mép hồ xác nhận nền lát vẫn đỡ chân và bỏ qua khóm trang trí phía trên nó.

`walkHeight` chưa tính sàn Võ Đường (+120/+151 mm) và đường gạch (+47 mm). Phần hiển thị bù chênh lệch; va chạm không đổi.

### E2E sau sửa chuyển động

- Lượt ghép `--profiles-only --interiors-only` qua hồ sơ, sau đó hết hạn chờ 24 giây trên đường vào Căng tin 1. Trước cửa đo được 4,3 FPS. Chạy lại `E2E_VITE_PORT=5712 node tools/check-campus.mjs --interiors-only` với preload tạm gán WS 9012, timeout 900 giây, không sửa kịch bản. Lượt này tới dòng PASS cuối, không có lỗi JavaScript/WebGL. Shell bọc nhận 143 trong lúc chạy, không thu được mã thoát riêng của tiến trình Node. Vite có cảnh báo đóng kết nối proxy EPIPE và ECONNRESET.
- Qua 19 điểm đến, hai căng tin, kiểm tra 36 bố cục và 936 chỗ ngồi, bậc sàn, ngồi đồng bộ tại Alpha, cầu thang và ghế tầng đọc ở Delta, ghế trong quán và ngoài hiên Twitter Bean. Lượt chạy lại đo Căng tin 1 ngoài cửa 37,4 FPS, 243 draw calls / 568.446 tam giác. Ngồi trong nhà ăn 38 FPS, 217 / 561.981, cùng 1.440 × 810. Chỉ dùng strip tách avatar để so trước và sau vì các nhóm khác đang sửa cảnh.
- Chạy riêng `E2E_VITE_PORT=5713 node tools/check-campus.mjs --profiles-only` với preload tạm gán WS 9013, mã thoát 0. Qua tải lại GLB sau lỗi, đồng bộ trang phục giữa hai tab, lưu và nâng cấp hồ sơ. Đã đóng các phiên thử.

## Nam ra dáng nam (vai rộng, thân dày)

Bản «theo tỷ lệ nữ» dùng nguyên lưới da và giày của nữ. Vì vậy nam mang luôn thân nữ: vai hẹp và dốc, ngực mỏng khi nhìn ngang, chân mảnh khép vào nhau, giày nhỏ và mắt có mi cong. Bản này giữ chung khung xương, chiều cao và các mốc khớp, nhưng đổi hình khối của nam.

**Cách làm.** Không thêm lưới nam cho từng món đồ, vì GLB sẽ vượt ngân sách. Khi game nạp kit, `src/avatar/masc.ts` biến dạng mọi lớp của dáng nam trong không gian bind, theo nhóm xương skin đỉnh đó: thân (Hips, Spine, BagSwing), mỗi tay, mỗi chân và đầu. Mỗi nhóm chỉ có một hàm biến dạng, nên da, áo, quần, giày, balo hay tóc ở cùng một vị trí đều dịch như nhau. Thứ tự các lớp vì thế được giữ nguyên, đường may giữa da và bo tay vẫn liền. Lưới đã fit được cache theo từng geometry và dùng chung mọi buffer khác.

- **Thân:** vai đẩy ra 21 mm mỗi bên và nhô cao 11 mm ở đỉnh vai. Ngực trước sâu thêm tới 46%, lưng 30%. Eo rộng thêm 5% để không thắt, hông thu 6%. Cổ dày thêm 7–12%.
- **Tay:** bắp tay và cẳng tay dày thêm 10% quanh trục xương, bàn tay to thêm 10% quanh cổ tay. Tay thả xa thân hơn 23–33 mm, nên không cần tư thế đứng riêng; 16 clip vẫn dùng chung.
- **Chân:** đùi và bắp chân đầy thêm tới 25% về phía ngoài, phía trong chỉ 9% để hai đùi không chạm nhau. Nhìn ngang dày thêm 6%. Từ gối xuống, hai chân dạt ra 11 mm thành thế đứng song song. Giày lớn thêm 13% quanh tâm đế, đáy đế vẫn ở sàn bind.
- **Đầu:** hàm hai bên dưới má rộng thêm tối đa 7,5%, dải mặt trước chỉ dịch dưới 1 mm. Trong Blender (`avatar_head.py`), mặt nam bỏ mảng mi của nữ, thay bằng một nét mí trên đều nét, không đuôi. Mày đậm và gần như thẳng. Mảng da nhỏ ở khoé ngoài che chỗ hở của hốc mắt gốc, chỗ mà nữ được mi che. Má hồng giữ mức nhạt.
- **Đồ riêng của nam** (`avatar_masc.py`, `avatar_source.py`): quần kaki/jean ống đứng với 12 cạnh, ống dưới gối rộng hơn để gấu rơi xuống giày. Sneaker cổ thấp là giày gốc đặt trong đế cao su màu kem dày 24 mm. Lưới đế cắt phẳng từ đế gốc nên mặt tiếp đất không đổi.
- **IK chân** (`src/avatar/legs.ts`): dáng nam lấy mẫu bề mặt theo đường bao giày lớn, gồm 9 điểm từ −105 đến +155 mm cách nhau 32,5 mm (vẫn nhỏ hơn mũi bậc 39 mm), cạnh trong −45 mm và cạnh ngoài +75 mm tính từ cổ chân. Mẫu của nữ giữ nguyên. Độ cao cổ chân so với đế không đổi.

### Số đo (mm, tư thế gốc, sau khi fit)

Đo trên GLB đã nén, giải lượng tử như trong game và áp dụng đúng hàm fit. Cột «cùng đồ» là nữ và nam cùng mặc polo FPT, jean và sneaker.

| Số đo | Nữ mặc định | Nam cũ | Nam mới | Nữ / nam cùng đồ |
|---|---:|---:|---:|---:|
| Bề rộng vai ngoài (vùng khớp vai) | 347,0 | 351,9 | **406,6** (+17,2%) | 347,0 / 401,2 (+15,6%) |
| Độ dày ngực nhìn ngang | 217,7 | 205,3 | **272,6** | 196,4 / 264,8 |
| Eo áo (hẹp nhất) | 246,1 | 240,1 | 253,0 | 217,7 / 220,7 |
| Rộng hông (quần/váy) | 349,5 (váy xòe) | 270,8 | 277,5 | 283,4 / 288,5 |
| Chu vi đùi (da, cao 0,36 m) | 428,7 | 428,7 | **530,1** (+23,7%) | — |
| Chu vi ống quần ở đùi | — | 365,1 | 469,4 | 504,4 / 616,7 |
| Giày dài × rộng | 168,3 × 90,0 | 168,3 × 90,0 | **190,6 × 101,7** (+13,3% / +13,0%) | 186,6 × 98,4 / 210,9 × 111,2 |
| Tâm hai bàn chân / khe trong | 160,1 / 70,1 | 160,1 / 70,1 | **182,0 / 80,3** | 132,8 / 34,4 → 151,2 / 40,0 |
| Đáy đế thấp nhất | 0 | 0 | 0 | 1,4 / 1,4 |

Vai nam rộng hơn hông 1,47 lần (nữ cùng đồ 1,22 lần).

### Ảnh

[Nữ và nam ở 0/45/90/180/270°](screenshots/avatar-male-vs-female.png) · [Nam trong editor](screenshots/avatar-male-ingame-strip.png) · [Tám kiểu tóc](screenshots/avatar-male-hair-8.png) · [Chồng bóng nữ/nam](screenshots/avatar-male-silhouette.png) · [Chạy nhẹ 4,5 m/s](screenshots/avatar-male-jog.png) · [Chạy nhanh 7,42 m/s](screenshots/avatar-male-sprint.png) · [Bo tay khi đi, chạy, vẫy, ngồi](screenshots/avatar-sleeve-motion.png) · lớp học, laptop, giường: [A](screenshots/avatar-classroom-male.png), [B](screenshots/avatar-laptop-male-alt.png), [C](screenshots/avatar-dorm-male.png). Ảnh Blender cũ (`avatar-male-vs-female-blender.png`) chỉ cho thấy lưới bind trước khi fit; dáng nam chỉ xuất hiện trong game.

### Kiểm tra

- **Nữ không đổi:** 120 lưới không có hậu tố `_masc` trùng tọa độ, chỉ số và trọng số với GLB trước. Ảnh nữ trong editor ở năm góc trùng từng pixel (0 pixel khác). 18 xương trùng vị trí. 16 clip trùng tên, thời lượng và cả 864 track.
- **Ngân sách:** GLB 1.943.088 → 1.944.500 byte (+0,07%). Toàn tủ đồ 162.956 → 162.304 tam giác. Nam mặc định có 5.880 tam giác ở gần (kể cả thẻ) và 4.934 ở xa.
- `npx tsc --noEmit` và `npm run build -- --outDir /tmp/male-masc-dist` đều đạt.
- `E2E_VITE_PORT=5781 node tools/check-foot-slide.mjs` đạt **144/144** với ngưỡng cũ. Nam trượt chân trụ lớn nhất 6,64 mm, đáy đế thấp nhất cách mặt 0,97 mm.
- `tools/profile-avatars.mjs --screenshots --sleeves` (chọn sáu ảnh tư thế nam; script nhận `E2E_VITE_PORT`) đạt. Khe bo tay lớn nhất ở nam 0,016 mm khi đi, chạy, vẫy và ngồi, với cả bảy áo. Sai số cổ tay là 1/1 mm ở bàn học và 1/6 mm ở laptop.
- Đã xem 8 kiểu tóc ở bốn góc. Các bộ hoodie, sơ mi cà vạt, áo khoác FPT với quần short, áo thể thao với váy xếp ly, áo dài và babydoll đều vừa dáng nam, không xuyên.
- `E2E_VITE_PORT=5783 node tools/check-campus.mjs --profiles-only --avatar-interiors-only` (WS tự chọn) đạt, mã thoát 0. Các bước đạt: tải lại GLB sau lỗi, đồng bộ tủ đồ giữa hai tab, ngồi đồng bộ trong phòng học, không có lỗi JavaScript/WebGL. Vite vẫn ghi cảnh báo EPIPE/ECONNRESET của proxy khi đóng phiên.

### Sửa chân vòng kiềng và cạp quần

Mốc trước sửa là bộ quần và hàm fit ngay sau lượt sửa vai, mắt và thân ở trên. Ở cùng tư thế gốc, khe kaki tại đùi, gối và cổ chân lần lượt là 46,6 / 71,1 / 68,7 mm. Gấu polo chỉ cách đũng 39,5 mm. Ảnh thử còn cho thấy đỉa quần sáng trắng, da đùi lộ qua short và tất chồng lên da khi mang sneaker trường.

- `src/avatar/masc.ts` nới đều 5% quanh tâm chân và chuyển dần độ mở từ hông xuống chân. Đùi nam ở cao độ 360 mm có chu vi 486,7 mm, nữ 428,7 mm. Vai 406,6 mm, ngực sâu 272,6 mm và hai tâm giày cách nhau 182,0 mm như trước.
- `avatar_masc.py` nâng gấu polo 13,7 mm và hạ giữa đũng 18 mm trên kaki và jean. Đoạn nhìn thấy tăng **39,5 → 71,2 mm**. Cạp, đỉa và khuy lấy màu từ vải quần, giữ nguyên atlas. Short có ống ôm ngoài đùi cả ở LOD xa, jogger có bo riêng. Khi nam đi sneaker trường, game ẩn phần da trùng mặt tất.
- Đo khe theo hình chiếu trước trên GLB đã giải nén và áp dụng hàm fit. Cắt ngang ở cùng cao độ 340 / 211 / 100 mm trên sàn, lấy khoảng trống giữa hai mép trong. Mốc cuối nằm trên gấu quần ngay phía trên giày. Short chỉ có vải ở mốc đùi.

|Khe (mm)|Đùi trước → sau|Gối trước → sau|Cổ chân trước → sau|
|---|---:|---:|---:|
|Kaki|46,6 → 51,9|71,1 → 53,9|68,7 → 56,3|
|Jean|48,4 → 53,6|72,7 → 55,6|70,3 → 57,9|
|Jogger|0 → 51,9|27,9 → 53,9|18,4 → 60,2|
|Short|4,9 → 31,8|—|—|
|Da chân|47,2 → 53,3|77,7 → 77,3|97,5 → 97,0|

[Ảnh trước và sau, cận và toàn thân](screenshots/review-opus/fix-avatar-male-legs.png) · [Bốn kiểu quần](screenshots/review-opus/fix-avatar-male-pants.png) · [Đứng, đi, chạy, vẫy và ngồi](screenshots/review-opus/fix-avatar-male-motion.png). Ảnh gốc editor 480 × 621, cùng camera và khung đầu `idle`, hàng 339 / 413 / 476, ngưỡng alpha 128. Khe kaki **28 / 40 / 38 → 30 / 30 / 32 px**, jean **30 / 42 / 39 → 32 / 32 / 32 px**. Ở cột 240, gấu polo đến đũng kaki và jean **25 → 46 px**. Short và jogger cũ có đũng thấp hơn, khoảng này lần lượt 76 và 86 px, nay cùng 46 px.

**Bản chốt.** GLB 1.944.500 → 1.959.736 byte. Toàn tủ 162.304 → 162.768 tam giác. Cùng khung editor, gồm thẻ và bóng, cả bốn bộ giữ 8 draw calls. Kaki và jean 5.882 → 5.898 tam giác, short 6.092 → 5.666, jogger 6.212 → 5.896. Atlas, các lưới dùng cho nữ và 18 xương trùng bản trước. Cả 864 track của 16 clip trùng thời điểm và giá trị. Ảnh nữ 5 góc editor và 7 khung đối chứng đều lệch 0 pixel.

- Blender xuất GLB, `npx tsc --noEmit`, `npm run build -- --outDir /tmp/male-legs-dist`, `npm run test:landscape` và `npm run test:ground` đều mã 0. Build còn cảnh báo chunk >500 kB và import tĩnh lẫn động.
- `E2E_VITE_PORT=5785 node tools/check-foot-slide.mjs` mã 0, **144/144**, trượt tối đa 8,85 mm toàn bộ và 6,64 mm riêng nam. Đế nam cách sàn ít nhất 0,97 mm.
- `E2E_VITE_PORT=5786 timeout 900s node tools/check-campus.mjs --profiles-only --avatar-interiors-only` lượt đầu bản chốt dừng mã 143 sau phần hồ sơ. Lượt chạy lại **mã 0**, qua tải lại GLB, đồng bộ tủ đồ hai tab, nâng cấp hồ sơ, vào lớp, ngồi đồng bộ và ra cửa. Không lỗi JavaScript/WebGL. Proxy Vite ghi EPIPE khi đóng kết nối.
- `E2E_VITE_PORT=5788 node tools/profile-avatars.mjs --screenshots --sleeves` mã 0. Khe bo tay nam tối đa 0,016 mm trên 7 áo. [Bàn học, laptop và giường](screenshots/review-opus/fix-avatar-male-rooms.png) với hai bộ, sai số hai cổ tay 1/1 mm ở bàn, 1/6 mm ở laptop. Đã xem 8 tóc ở 4 góc. Không thấy da xuyên short hay tất nhấp nháy ở các khung đã xem. Giới hạn của kiểm tra ảnh là chỉ lấy mẫu từng tư thế.
- [Ngoài Alpha trước và sau ở 0°, 45° và 90°](screenshots/review-opus/fix-avatar-male-campus.png) dùng tư thế gốc, cùng camera. Ảnh tĩnh đặt chân ở cao độ va chạm nên lát sân che một phần đế cả hai lượt. Phép đo trượt ở trên dùng mặt sàn hiển thị.
- Khi đo 20 avatar tách cảnh, gần **155 / 166.934 → 155 / 166.398**, xa **37 / 96.462 → 37 / 96.510** (draw calls / tam giác, so với log trước sửa chân). Lần chạy riêng `tools/profile-avatars.mjs` mã 0, 60 FPS khi tách cảnh. Cảnh Alpha 20 người trả về NaN ở lượt chụp và 1,1 FPS ở lượt đo riêng trong cửa sổ 1,5 giây. Chưa xác định nguyên nhân hoặc FPS ổn định của cảnh này.

### Chỉnh mặt nam, chiều cao cạp và dáng nghiêng

Mốc trước là hàng **Sau** của [lượt sửa chân](screenshots/review-opus/fix-avatar-male-legs.png). Ảnh kaki chụp lại bằng Chrome trùng từng pixel với khung cận 0° và ba khung toàn thân gốc. Giữ nguyên khung đầu `idle`, kích thước 480 × 621, góc quay, tỷ lệ và ánh sáng editor. Cột cuối của [bảng toàn thân](screenshots/review-opus/fix-avatar-male-profile.png) bổ sung camera trực giao 90° cùng kích thước, tâm cao 645 mm, trường nhìn dọc 1,44 m. Các ảnh trước/sau trong từng cột dùng cùng camera.

#### Mặt

- [Cận mặt trước/sau ở 0°, 45°, 90°](screenshots/review-opus/fix-avatar-male-face.png) dùng máy (0 · 1 · 1,25) nhìn về (0 · 0,97 · 0). Mắt nam có bề mặt cong riêng khép vào 20 điểm biên mỗi hốc, gồm cả trung điểm các cạnh đã chia. Lòng trắng, tròng, đồng tử và mí ghép theo từng dải. Giảm độ mở dọc, đưa hướng nhìn hơi vào giữa, giảm đốm sáng, hạ và làm thẳng chân mày. Bớt độ nhô má, định hình lại cằm và dùng nét cười nhẹ. Giữ nguyên tóc và chiều cao đỉnh đầu.
- [Biểu cảm gần và xa](screenshots/review-opus/fix-avatar-male-expressions.png) gồm mắt mở, chớp nửa chừng, Blink, Smile, Surprise, Sad và Heart. Mỗi hàng có ba góc cho từng LOD. Ép hiện LOD xa ở cùng máy cận để kiểm tra đường mí. Khi nhắm, các dải tròng và lòng trắng khép theo cùng đường với mí. Giới hạn tổng trọng số khi chớp trùng biểu cảm. Không thấy lộ tròng lúc khép kín ở các khung này.
- [Sáu màu da và tròng](screenshots/review-opus/fix-avatar-male-skin.png) · [Tám tóc ở bốn góc](screenshots/avatar-male-hair-8.png) · [Nam trong editor](screenshots/avatar-male-ingame-strip.png) · [Nữ và nam cùng máy](screenshots/avatar-male-vs-female.png).

#### Từ cạp đến háng

[Ảnh đánh dấu hai mốc](screenshots/review-opus/fix-avatar-male-rise.png) phóng cùng crop lên 2 lần. Cột trái giữ nguyên trang phục, cột phải chỉ ẩn áo và thẻ để thấy mép trên của cạp. Số pixel dưới đây tính trên ảnh gốc. Đo trên GLB sau giải nén và fit, cắt tam giác quần tại x = 0. Lấy cao độ lớn nhất của cạp và thấp nhất của mặt nối hai ống. Chiếu hai đỉnh giữa phía trước sau skinning qua cùng camera cận chân (0 · 0,40 · 1,90) nhìn về (0 · 0,39 · 0).

|Mốc|Trước|Sau|
|---|---:|---:|
|Mép trên cạp / háng, mm|526 / 416|556 / 416|
|Cạp → háng, mm|110|**140** (+27,3%)|
|Hàng ảnh tại cạp / háng|225,05 / 290,55|206,55 / 290,55|
|Khoảng chiếu, px|65,5|**84,0**|
|Số hàng có quần ở cột 240, ẩn áo, alpha ≥128|67|86|
|Gấu polo → háng, mm / px khi mặc áo|71,2 / 46|113,1 / 70|

Mép sau của đáy quần chiếu thấp hơn mép trước khoảng 1 px. Vì vậy đếm hàng phủ kín ở cột 240 hơi khác khoảng cách chiếu hai đỉnh trước. Khi mặc, áo vẫn phủ 26,9 mm ở trên, thấy đường cạp mảnh và đỉa bên dưới. Bốn kiểu quần dùng chung mốc cạp và háng. Dựng thêm vòng vải trên hông, chia trọng số giữa hông và cột sống, thu dần tới eo và sửa các tấm dưới của polo. Chừa chỗ cho hông ở các áo phủ dài. Không hạ đũng.

#### Chiều sâu và chuyển động

|Lát cắt ngang sau fit, mm|Trước|Sau|
|---|---:|---:|
|Ngực áo ở y = 675|272,6|**236,7**|
|Eo áo ở y = 550|248,9|**202,7**|
|Hông kaki ở y = 480|148,8|159,3|
|Đùi kaki ở y = 360|148,4|148,4|
|Ngực / đùi kaki|1,837|**1,596**|
|Đùi da ở y = 360|169,1|169,1|
|Rộng vai ngoài|406,6|406,6|

Đo trước–sau theo trục z. Giữ lát có ngực lớn nhất của lượt trước, lấy giao điểm trong |x| < 90 mm và loại tam giác có trọng số tay. Đùi lấy ống bên x > 5 mm. Chiều sâu giảm ở cả ngực và lưng, vai giữ độ vuông. Khe kaki tại 340 / 211 / 100 mm vẫn là 51,9 / 53,9 / 56,3 mm, ảnh ở hàng 339 / 413 / 476 vẫn 30 / 30 / 32 px. Giày 190,6 × 101,7 mm, hai tâm cách nhau 182 mm, đáy đế ở 0 mm.

[Đứng, chạy và ngồi](screenshots/review-opus/fix-avatar-male-hip-motion.png) · [Bốn quần, áo dài, balo, thẻ và áo khoác](screenshots/review-opus/fix-avatar-male-layers.png) · [Bo tay](screenshots/avatar-sleeve-motion.png) · [Bàn, laptop, giường](screenshots/review-opus/fix-avatar-male-rise-rooms.png). Đã sửa phần quần xuyên hai sườn ở bản thử. Kiểm tra ảnh lấy mẫu theo tư thế, không bao quát mọi pha chuyển động và tổ hợp phụ kiện. Khi ngồi nghiêng, phần vải sau hông còn hơi góc cạnh.

#### Ngân sách và đối chứng

- GLB 1.959.736 → **1.966.920 byte** (+0,37%). Toàn tủ 162.768 → 160.084 tam giác. Atlas trùng SHA-256. Đối chiếu trực tiếp cả 85 mesh không có hậu tố `_masc` trong cặp GLB lần này, gồm chỉ số, thuộc tính và morph. Không có khác biệt. Ma trận 18 xương trùng nhau, 16 clip giữ nguyên, sai lệch thời gian và giá trị lớn nhất của 864 track bằng 0. Năm góc nữ trong editor và 14 khung kiểm tra bổ sung đều khác **0 pixel**.
- Draw calls / tam giác trong khung editor 480 × 621, cùng camera, cùng bóng và phụ kiện. Kaki và jean **8 / 5.898 → 8 / 5.362**, jogger **8 / 5.896 → 8 / 5.356**, short **8 / 5.666 → 8 / 5.130**. Ở máy cận mặt với LOD xa, kaki **3 / 4.950 → 3 / 4.414**.
- Kiểm tra trong Chrome với hai LOD, năm emote wave, dance, surprise, sad, heart, mỗi emote 29 mẫu trong 140 ms của một lần chớp. Đạt 290/290 mẫu về tổng trọng số và các mốc mở, khép. Lần thử script đầu đọc avatar trước khi editor áp dụng lựa chọn nam. Đã đợi hai khung hình và xác nhận `body === 'masc'` trước khi đo lại.

#### Lệnh chốt

Các thư mục chụp và build thử nằm trong `$HOME/.cache/av-rise`. Ảnh nghiệm thu đã lưu dưới `docs/screenshots`.

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npm_config_offline=true blender -b --python-exit-code 1 --python tools/blender/avatar_campus.py`|0|Xuất GLB, meshopt với glTF Transform 4.4.0 đã có trong cache|
|`node tools/check-avatar-male.mjs`|0|Bốn quần cùng cạp 556 mm, háng 416 mm. Lượt đối chứng dùng chính GLB và hàm fit đã lưu trước sửa, mốc cạp cũ 526 mm.|
|`npx tsc --noEmit`|0|Qua|
|`npm run build -- --outDir "$HOME/.cache/av-rise/dist"`|0|GLB trong build trùng nguồn. Vite cảnh báo thư mục ngoài dự án, chunk trên 500 kB và import tĩnh lẫn động.|
|`npm run test:landscape`|0|Qua|
|`npm run test:ground`|0|Lượt đầu mã 1 tại (98,50 · 58,25). Nhóm ALIGN kiểm tra lại luống cạnh ghế và cập nhật phép kiểm. Chạy lại qua.|
|`E2E_VITE_PORT=5812 timeout 900s node tools/check-foot-slide.mjs`|0|144/144, trượt tối đa 8,85 mm toàn bộ, 6,64 mm riêng nam. Đế nam cách sàn ít nhất 0,97 mm.|
|`E2E_VITE_PORT=5813 timeout 900s node tools/check-campus.mjs --profiles-only --avatar-interiors-only`|0|Tải lại GLB, đồng bộ hồ sơ hai tab, nâng cấp hồ sơ, đồng bộ khi ngồi trong lớp và ra cửa. Không lỗi JS/WebGL. Bản thử trước đó in PASS nhưng phiên shell thoát 143. Lượt chốt có EPIPE của proxy khi đóng kết nối.|
|`E2E_VITE_PORT=5814 AVATAR_SHOTS=classroom-male,laptop-male,dorm-male,classroom-male-alt,laptop-male-alt,dorm-male-alt timeout 900s node tools/profile-avatars.mjs --screenshots --screenshots-only --sleeves`|0|Khe bo tay nam tối đa 0,016 mm trên 7 mẫu. Sai số cổ tay trái/phải là 1/1 mm với bàn và 1/6 mm với laptop cho cả hai bộ.|
|Các script chụp editor, đo và đối chiếu tại thư mục thử trên cổng 5811–5812|0|Đã kiểm tra ảnh và các bảng trên.|

Không chạy suite chung hoặc benchmark Alpha đông người. Đã đóng các máy chủ và trình duyệt thử. Giữ nguyên game 5173/8787.

## Mũ và tóc sau bàn giao mặt nam

[Trước](screenshots/review-opus/fix-avatar-hats-before.png) · [Sau](screenshots/review-opus/fix-avatar-hats-after.png) · [180 tổ hợp mũ và tóc](screenshots/review-opus/fix-avatar-hats-matrix.png) · [Sáu hồ sơ trong game](screenshots/review-opus/fix-avatar-hats-game.png)

Dùng editor Chrome thật, chế độ giảm chuyển động, pha đứng cố định. Máy cận kế thừa FOV 32°, đặt tại (0, 1,06, 1,73), nhìn (0, 1,035, 0). Tóc `#714335`, mũ `#5195a9`. Bốn cột nam rồi bốn cột nữ theo thứ tự 0°, 45°, 90°, 180°. Ma trận dùng 32°, sáu cột nam trước sáu cột nữ. Ảnh chơi dùng máy cận riêng ở sân Alpha sau khi lưu và tải lại trang.

### Mũ

Bỏ hệ số nới toàn khối. Dựng quanh tâm sọ, nghiêng mép lên ở trán. Chỉ bốn mũ kín dùng tóc ép theo mặt cắt vòm. Đo chiều rộng toàn mesh đã giải mã trong tư thế nghỉ, gồm cả vành. Cột cuối tính tam giác cả avatar nam tóc mẫu trong khung editor cận, đều 8 draw calls.

|Mẫu|Điểm sửa|Rộng trước → sau (mm)|Tam giác trước → sau|
|---|---|---:|---:|
|beanie|Viền gập có gân ôm đầu, hạ chóp và quả bông|581 → 456|5.864 → 6.376|
|bucket|Đỉnh phẳng, đai và vành rủ gợn nhẹ, có mặt dưới|793 → 583|5.800 → 6.428|
|beret|Đai ôm, thân đổ lệch một bên, khép khe sau|632 → 497|5.660 → 6.046|
|cap|Chia múi vòm, nối lưỡi cong hai mặt dày 10,4 mm theo trục đứng|567 → 432|5.872 → 6.434|
|ears|Băng đô men theo tóc, chân tai ở trên cung|Theo tóc|6.180 → 6.046|
|bow|Gắn nút, cánh và đuôi nơ cùng hệ trục, tìm lọn gần thái dương|Theo tóc|6.172 → 5.644|

### Tóc

[15 kiểu trên hai dáng](screenshots/review-opus/fix-avatar-hair-all.png) · [Crop các kiểu sửa](screenshots/review-opus/fix-avatar-hair-changes.png) · [Chạy, nhảy, ngạc nhiên và vẫy ở hai LOD](screenshots/review-opus/fix-avatar-hats-motion.png)

- Giữ nguyên khi bỏ mũ ở gần trên cả hai dáng với `long` Malfoid và `spiky`. Nam còn giữ `short` mẫu, `korean`, `undercut`, `shortCurls`, `buzz`, `middle`. Mái và đường bao của các mẫu này đã rõ. 40/40 góc đối chứng trùng từng pixel.
- Riêng nữ, đóng mặt dưới mái `short` bị hở, lấp khe giữa mái và trán `korean`, thu ngọn vểnh của `undercut`, nâng lọn `shortCurls` khỏi mi, làm mỏng `buzz` và cong đường chân tóc, khép khe dưới hai cánh `middle`.
- `wolf` nam kéo lớp gáy xuống vai, nữ nối các lọn rời hai bên. Cả hai dáng dùng chung các kiểu còn lại. `fringe` và `bob` thu lọn góc mắt, riêng bob bám hai kẹp vào lọn. `pony` thu ngọn, phân biệt phần buộc với đuôi đung đưa. `bun` nâng búi bị chìm, `puffs` làm rõ hai búi khi nhìn nghiêng, `curls` thêm các hàng lọn quanh hai bên và sau gáy. Búi hạ thấp khi đội mũ kín. Crop dùng góc 0°/−45°/−90° ở khoảng cách 1,25 m hoặc 0°/90°/180° ở 1,73 m, giữ cùng máy trong mỗi cặp.
- Ở xa, tách bob gắn cứng khỏi thân nữ để dùng đúng kiểu. Giữ bề mặt tóc gần cho nơ và băng đô. Nam tóc mẫu đội cap ở xa giữ 4 draw calls, 4.926 → 5.488 tam giác. Nữ tóc dài đội cap ở xa tăng 2 → 3 draw calls, 5.480 → 6.336 tam giác. Ở gần không đội mũ, nam mẫu giữ 7 / 5.360, nữ tóc dài 6 / 5.458. Máy cận cắt bóng sàn. GLB tăng 1.966.920 → 2.360.772 byte (+20,0%), toàn tủ 160.084 → 209.325 tam giác.

### Kiểm tra

Lệnh chốt chạy từ gốc dự án, script thử và ảnh trung gian ở `$HOME/.cache/av-hats` (59 MB). Không chạy suite campus.

|Lệnh|Mã thoát|Kết quả|
|---|---:|---|
|`npm_config_offline=true blender -b --python-exit-code 1 --python tools/blender/avatar_campus.py`|0|GLB mới, không còn cảnh báo lưới bob và UV ở lượt giảm mặt thử.|
|`npx tsc --noEmit` và `npm run build -- --outDir "$HOME/.cache/av-hats/dist"`|0 từng lệnh|GLB build trùng nguồn. Vite cảnh báo thư mục ngoài dự án, chunk lớn và import tĩnh lẫn động.|
|`node tools/check-avatar-male.mjs`, `node verify.mjs`, `node clips.mjs`|0 từng lệnh|Cạp 556, háng 416, ngực 236,7 mm. 75 mesh đối chứng trùng thuộc tính, chỉ số và morph. Atlas SHA-256 trùng. 18 xương, 16 clip, 864 track chênh tối đa 0.|
|`node sheet.mjs done`, `node test.mjs done`, `node motion.mjs done`, `node game.mjs done`|0 từng lệnh|420/420 cấu hình, 48 khung chuyển động, sáu lượt lưu và tải lại đúng màu, tóc và mũ.|
|`E2E_VITE_PORT=5824 setsid --wait timeout 900s node tools/check-campus.mjs --profiles-only`|0|Hồ sơ hai tab, nâng cấp dữ liệu cũ, thử lỗi GLB và tải lại qua. Một phiên trước báo PASS rồi thoát 143. Bản chốt dùng WS 38219.|

Đo trên ảnh chính diện 204² với hai màu tròng tương phản, đếm pixel đổi tổng RGB trên 30 so với cùng mặt khi ẩn tóc và mũ. Đủ 15 tóc × 7 lựa chọn × 2 dáng × 2 LOD, nam 188/188, nữ gần 519/519, nữ xa 518/518. Đổi màu mũ làm đổi ít nhất 633 pixel có đội, 0 pixel khi bỏ mũ. Kết quả này chỉ đo chính diện. Ở góc xiên tóc xù có thể khuất một phần đuôi nơ và băng đô. Chưa kiểm mọi pha của mọi clip.
