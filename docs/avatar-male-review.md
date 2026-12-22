# Avatar nam Campus Together — review hình ảnh và spec sửa

**Kết luận: chưa duyệt preset nam.** Ở cỡ chơi, tôi thấy một mũ nâu chẻ tới đỉnh, một khoảng trán sáng, mắt nhìn thẳng nhưng miệng gần như biến mất, áo cam và hai ống quần dài. Tôi không thấy nét tinh nghịch của một bạn sinh viên. Nữ cũng ít polygon, nhưng có mái ôm má, mắt–má–miệng cùng biểu đạt, cổ trắng nổi trên áo xám và nhịp váy–chân–tất–giày. **Duyệt lại đầu, mặt và đường bao ở cỡ nhỏ trước khi làm thêm bất kỳ kiểu tóc hay bộ đồ nào.**

![Cùng khung editor, nam trên, nữ dưới; mỗi cột cùng góc](screenshots/review-male/editor.png)

![Thu nhỏ từ editor, nhân vật cao xấp xỉ 100 pixel, không phải LOD xa](screenshots/review-male/small.png)

## 1. Xếp hạng theo tác động đến người chơi

`blocker` = chưa nên duyệt diện mạo mặc định; `major` = nhìn thấy ở một góc chơi phổ biến hoặc làm sai nhận diện; `minor` = chủ yếu thấy khi soi gần. Trái/phải trong mô tả chính diện tính theo người xem, trừ khi ghi rõ bên người mặc. Các ngưỡng sửa bên dưới là **đề xuất art direction**, không phải thông số bắt buộc của Play Together hay đồng phục thật.

| # | Mức | Vị trí, triệu chứng và ảnh kiểm chứng | Quyết định |
|---|---|---|---|
| 1 | blocker | [Mái 0°/45°, đỉnh 270°, gáy 180°](screenshots/review-male/face.png): trán mở gần tới nóc; một bên tóc là dải mỏng, bên kia là cả tấm. Gáy cắt ngang như mũ bảo hiểm. | Thay đường bao và cách chia khối, không chỉ đổi vệt sáng. |
| 2 | blocker | [Chính diện và 3/4](screenshots/review-male/face.png): vẫn là đầu và mắt mẫu; bỏ nhiều tín hiệu cảm xúc, thu miệng thành vạch xám đứt. Hai đầu mày chạm tóc. | Tạo mặt nam riêng, giữ ngôn ngữ mắt Malfoid, có nụ cười lúc nghỉ. |
| 3 | blocker | [Tai hai bên](screenshots/review-male/ear.png): tóc cắt **vào giữa vành**, thành hai múi như trái tim; nhìn thẳng gần như chỉ còn hai mẩu da. | Khoét đường tóc theo vành tai thật; không tăng độ phủ tóc đồng loạt. |
| 4 | major | [Toàn thân](screenshots/review-male/scale.png): đầu nhỏ hơn nữ, vai áo ngang gần bằng tóc, cằm chạm cổ áo, dưới gấu là một dải chân dài liền màu. | Tăng phần đầu có tóc; làm rõ cổ, hạ vai và ngắt khối dưới. |
| 5 | major | [Ngực và lưng](screenshots/review-male/polo.png): logo đa sắc thành cam, cổ và nẹp gần chìm, tay thiếu viền tối; nhìn xa như áo thun. | Sửa cờ màu cố định trước, sau đó cắt và vẽ lại polo theo ảnh trường. |
| 6 | major | [Cổ tay 0°/90°](screenshots/review-male/body.png): cẳng tay phình rồi vát nhọn, bàn tay sẫm, mỏng, giống miếng rời. | Nối vòng cổ tay, cùng dải màu da, tạo khối ngón cái. |
| 7 | major | [Cận tóc và atlas](screenshots/review-male/hair.png), [cỡ chơi](screenshots/review-male/small.png): tóc sẫm như nhựa, áo quá sáng, quần đục, đế trắng chói. Không cùng cách vẽ với nữ. | Vẽ mảng sáng–tối theo form, kiểm tra màu sau shader chứ không chọn màu từ Blender. |
| 8 | major | [Quần trước/sau và đang đi](screenshots/review-male/body.png): nếp ngang mờ, sau trơn, gấu sát giày; khi bước, mặt ngoài hai ống gần như một khối. | Dựng form đùi–gối–gấu, tách mép ống khỏi cổ giày. |
| 9 | major | [Đi không Shift](screenshots/review-male/walk.png), [ngồi](screenshots/review-male/sit.png): sải và vung tay như chạy, đầu giữ cứng; ngồi thẳng đơ, chân treo cao. Có phần dùng chung với nữ. | Sửa ánh xạ tốc độ–clip, nhịp chân và đường tác động của thân; không kéo dài chân để chạm sàn. |
| 10 | major | [Giày 0°/45°/90°](screenshots/review-male/body.png): mũi hẹp, ba vệt sáng, đế trắng có khấc gót kiểu giày tây. | Dựng đế liền, mũi tròn và phân cấp tương phản dây–đế. |

## 2. Vì sao hai lần dựng lại vẫn cho cảm giác “y chang”?

![Hai phương án trong tài liệu cũ, nam nữ vừa chụp và mẫu gốc; đã chuẩn hóa gần cùng chiều cao](screenshots/review-male/scale.png)

- **Có thay đổi thật.** Bản jeans cũ trong `avatar-male-ingame-strip.png` có tay áo nâu, lọn đắp nổi và logo nhiều màu. Bản hiện tại đã liền vai, gấu sạch hơn, giảm lọn vụn, đổi jeans thành kaki, dây và cổ áo chuyển lên atlas. Không phải trình duyệt đang dùng một GLB khác: nội dung tải từ `localhost:5173/models/avatar-campus.glb` trùng SHA-256 với file trên đĩa. Ảnh A lưu trong [tài liệu trước](avatar-nam.md) và ảnh mới cũng khớp về tạo hình. A và B trong bảng trên là **hai lựa chọn**, không phải hai mốc commit. Hai ảnh `avatar-male-ingame-strip.png` và `avatar-male-before-vs-female.png` đã được xem đầu phiên nhưng không còn trong thư mục khi ghép bảng; không dùng chúng để suy ra số đo lưới lịch sử.
- **Cái người chơi nhận ra đầu tiên không đổi:** đỉnh nâu kín, rẽ cao, mai vuông, mặt nhạt, hai mắt lớn, miệng ngang, vai hơi nhô, tay rủ sát sườn, khối cam trên hai chân thẳng. Ở 100 px, đường may và nếp quần mất trước; chính các khối này còn lại. Chọn B thay được mái và quần, không thay ánh nhìn, nét cười, tai, tay, cổ, tư thế.
- **Lần trước giải đúng bài toán kỹ thuật nhưng thiếu tiêu chí thị giác.** Từ 8.964 xuống 5.322 tam giác gần là số liệu của báo cáo cũ; 5.322 khớp tổng lưới lần này. Kiểm tra phủ trên tai, dốc gáy, giữ đầu thẳng và chạm bàn không hề đo tai có bị khoét, trán rộng đến đâu, miệng còn đọc được hay áo có còn logo. Giả định cũ “mặt không phải nguồn gây lệch” đúng về nguồn lưới, sai về biểu cảm.
- **Tóc nữ làm được hai công việc mà tóc nam bỏ trống:** che đường tiếp giáp hàm–tai và tạo đường cong từ đầu tới hông. Tay dài che luôn cổ tay. Cắt tóc và tay áo ngắn làm lộ những phần trước kia không cần đọc rõ. Chỉ tái sử dụng lưới gốc không giải quyết được việc này.

### Chuẩn nên mượn, không sao chép

![Bốn crop Play Together, tư liệu nội bộ](screenshots/review-male/ref-pt.png)

**Nữ/Malfoid là chuẩn chính:** khớp độ tròn má, độ rõ nụ cười, khoảng sáng trong mắt, chuyển sắc vẽ tay và cảm giác đầu nặng hơn thân. [Gốc so với game](screenshots/avatar-ingame-vs-sketchfab.png) cho thấy cả tư thế nghiêng đầu, chân co và tay có hành động cũng góp phần làm mẫu sống động; không bê góc nghiêng cố định vào idle. **PT4** cho thấy cổ ngắn vẫn có thể tách đầu khỏi áo, gấu quần ngắt trước giày; **PT5** cho thấy chỉ cần tai đơn giản, mái có ngọn, hai mắt tối và miệng cong là đủ vui. **PT12/16** minh họa biểu cảm đọc được từ xa và viền cổ/nẹp rõ; không lấy cỡ mắt kính, mũ hoặc tóc búi làm mốc giải phẫu. Bốn ảnh không phải bộ turnaround nam, nên không suy ra một “tỉ lệ nam Play Together” duy nhất.

## 3. Mốc đo có thể dựng lại

Đo GLB **sau giải nén Meshopt, giải lượng tử bằng ma trận thế giới joint × inverse bind**, không lấy min/max accessor thô. Bind pose, trục Y lên trong glTF. `H` = đỉnh tóc mặc định đến điểm thấp nhất phần da đầu/cằm, **không tính cổ, mũ hoặc tóc dài thả sau lưng**. Lọc `Skin[_masc]` theo joint trội `Head` và UV ô `Head`; lấy đỉnh của `Hair_short_masc` hoặc `Hair_long`, đáy đế ≈ 0. Mốc dọc `d` đo **từ đỉnh tóc xuống**. Số trong cột đích tính theo **H mới**, không nhân đồng loạt lên rig.

| Đại lượng | Hiện tại, nam | Đích cho `short` |
|---|---:|---:|
| Cằm / đỉnh sọ / đỉnh tóc, m | 0,791 / 1,192 / 1,217 | Cằm 0,785–0,795; đỉnh tóc 1,26–1,28; chọn H ≈ 0,475 m |
| Chiều cao / H | 2,86 (H = 0,426 m); nữ 2,59 (H = 0,499 m) | 2,65–2,70; đầu chiếm 37–38% chiều cao |
| Rộng tóc lớn nhất / H | 0,99 (0,421 m) | 0,96–1,02; ưu tiên tăng khối **trên** thái dương |
| Đỉnh tóc cao hơn đỉnh sọ | 0,059 H | 0,11–0,15 H; phần còn lại tăng nhẹ độ đầy sọ, không kéo dài mặt |
| Điểm cao nhất của đường mái trước / d | ≈ 0,06 H ở chỗ rẽ | 0,23–0,28 H; ngọn mái chính 0,40–0,48 H |
| Tâm iris / d; ngang × cao một iris | 0,62 H; 0,154 × 0,192 H | 0,64–0,68 H; 0,145–0,16 × 0,16–0,18 H |
| Tâm miệng / d; ngang × cao toàn nét | 0,83 H; 0,151 × 0,007 H | 0,83–0,86 H; 0,15–0,18 × 0,025–0,035 H |
| Tai: cao × sâu; tâm / d | 0,152 × 0,163 H; 0,64 H | 0,13–0,15 × 0,10–0,12 H; 0,65–0,69 H |
| Bề ngang ngoài hai tay áo / H; ngang gấu | 0,95; 0,64 | 0,83–0,88; 0,58–0,63 |
| Cổ: dải da lộ giữa cằm và áo, chính diện | gần 0 trên ảnh | 0,025–0,045 H lộ, rộng 0,15–0,18 H |
| Gấu áo / d; gấu áo xuống sàn | 1,73 H; 1,12 H | 1,64–1,69 H; 0,98–1,04 H |
| Bàn tay phải theo đỉnh joint trội: dài × ngang mặt trước | 0,24 × 0,115 H | 0,20–0,23 × 0,13–0,15 H |
| Rộng một ống tại gấu; độ cao gấu từ đất | ≈ 0,195 H; 0,172 H | 0,19–0,21 H; 0,19–0,22 H |
| Một giày: dài × rộng × cao | 0,411 × 0,211 × 0,175 H | 0,40–0,44 × 0,23–0,25 × 0,17–0,19 H |

**Ví dụ khóa tỉ lệ:** cằm 0,791, sọ 1,205, tóc 1,266 m → H = 0,475 m, cao 2,67 H. Giữ mốc hông, chân, bàn và camera vật lý; `avatarHeight = 1,29` là hằng game, **không phải** chiều cao phần nam nhìn thấy. Rà lại mũ, kính, tai nghe, thẻ tên và cửa theo đỉnh tóc mới. Không scale cả avatar hoặc zoom riêng preview để đạt số.

## 4. Spec theo thứ tự triển khai

### P0.1 — Dựng lại đầu và mái mặc định trước khi vẽ texture

![Chính diện, ba phần tư, hai bên và sau đầu trong Twitter Bean Coffee](screenshots/review-male/face.png)

**Đầu, mặt, mắt — #2, #4.** 1.382 đỉnh đầu đã lọc của `Skin_masc` và `Skin` trùng nhau tới dưới 0,01 mm khi đối chiếu cùng thứ tự. `masc_fit` bỏ qua `Head`/`HairSwing`, chủ yếu đẩy ngang thân và tay; `make_face` giữ iris, đồng tử, glint và chấm mũi. Cùng preset da/mắt nên dù mi ngoài đã ngắn hơn, người xem vẫn thấy gương mặt quen. Nhìn nghiêng, mũi chĩa nhẹ, cằm có đoạn đáy phẳng, hốc mắt trắng không thấy iris. Nữ cũng có hiện tượng trắng mắt ở nghiêng nhưng tóc che bớt. Ở 3/4 nam, iris gần dồn sát khóe ngoài từ rất sớm.

1. Tạo biến thể đầu nam **trước** khi dựng BVH da, gắn nét mặt, tai và tóc. Giữ nửa dưới tròn, nới mỗi bên hàm khoảng 0,01–0,02 H ở d = 0,79–0,88 H, chuyển liên tục xuống cằm; bo đoạn gãy dưới má và thu đầu mũi 0,008–0,012 H ở nghiêng. Không làm cằm vuông, không thêm râu hoặc mày cau để báo giới tính. Ngắm hàng trên [ảnh mặt](screenshots/review-male/face.png), so nửa dưới với nữ, không dùng mái để che lỗi hàm.
2. Giữ mắt to và catchlight gốc. Dựng iris thành mảng **cong theo lòng mắt**, thay vì lớp có chênh sâu chỉ khoảng 0,00014 m. Thu nhẹ độ mở dọc, làm mi trên mảnh dần về đuôi. Đặt hai tâm cách nhau 0,39–0,42 H; mày dài 0,15–0,17 H, dày 0,015–0,022 H, cung thoải, đầu trong không chúc xuống. Giữ 0,025–0,04 H sáng giữa mi và mày. Ở 45° phải thấy đồng tử mắt gần và một phần mắt xa; ở 70° vẫn thấy dải iris ≥ 15% bề ngang khe mắt gần; ở đúng 90° có thể khuất iris nhưng không để một bầu trắng tròn lộ giữa mặt. Kiểm tra cả hai phía, không xoay mắt theo camera.
3. `avatar_head.py` giảm chiều cao miệng còn `×0.42`, bỏ nếp mí và tàn nhang; shader lại dịu má nam. Chiều cao nét nghỉ chỉ **3,1 mm**, nữ **7,4 mm**. Ô miệng editor `(236,212)–(257,231)` có G tối nhất **176**, nữ **114**. Vẽ lại nụ cười chữ U nông, một khóe cao hơn 0,004 H, tâm thấp hơn hai khóe 0,018–0,025 H, nét nâu đỏ dày 0,008–0,012 H. Tô má hồng đào loang mềm, không dán hai đĩa đỏ. Giữ chấm mũi nhỏ. Đích: với đầu cao 170 px, có một nét liền ≥ 20 px, võng ≥ 3 px, chênh G với da cạnh miệng ≥ 65/255. Khi thu toàn thân về 100 px vẫn đọc được nụ cười như PT5. Làm lại delta `Blink`, `Smile`, `Heart`, `Sad`, `Surprise` theo mặt mới; không để mi trượt khỏi hốc hoặc giữ `Smile` liên tục vì morph này cũng nhắm mắt.

**Mái, bóng và gáy — #1, #7.** `avatar_masc.hair` dùng một vỏ bám sọ 40 × 9 cho `short`, gập mép vào; `LOCKS` làm biến dạng và tô sáng trên vỏ. Vì vậy mái trái dày, mái phải mỏng sát sọ; 270° lộ một móc nhỏ trên trán. Gáy dưới phẳng, nhìn từ sau như quả hạt dẻ. Tóc không thiếu gradient; các vạch mềm đều nhau không giải thích được lọn nào đè lọn nào. Vệt sáng mờ trên nâu khiến tóc giống nhựa đúc hơn tóc nữ.

![Tiếp giáp mái–mày, hai tai, gáy và crop atlas](screenshots/review-male/hair.png)

- Chốt kiểu **mái ngắn lệch 6:4**, rẽ bên phải ảnh chính diện, tâm rẽ cách trục mặt 0,09–0,13 H. Giữ lõi sọ kín nhưng hạ đường rẽ theo bảng. Dựng 3 khối chính: mái quét qua trán, cụm ngắn đối diện, khối chẩm ôm gáy; tách 2–3 ngọn phụ **chung chân**, bề rộng ngọn không bằng nhau. Một lọn dày ở gốc, mỏng dần ở 1/3 cuối; để mép nhô khỏi lõi 0,02–0,045 H ở 45° rồi nhập vào mai. Không quay lại dãy ống nổi hoặc một vỏ có mỗi viền răng cưa.
- Nâng và thu gáy vào giữa; phá đường ngang bằng ba nhịp cao thấp 0,025–0,045 H. 180° không có đoạn chân tóc thẳng dài hơn 0,25 H. Mai kết thúc trước tai, cách đuôi mắt ≥ 0,025 H. **Minor:** hạt màu da rời ngay đầu mày trái và khe trắng sát đuôi mi trong [crop mái ×3](screenshots/review-male/hair.png); chỉnh lại mép, không che bằng màu. Ở 0/30/45° không có đảo da tách biệt trong tóc lớn hơn 1 px ở DPR 1,5.
- UV chạy từ chân tới ngọn từng cụm. Vẽ một vùng sáng lớn đứt nhịp, 2–3 nét cọ thuôn lệch trục trên mái, bóng tiếp xúc dưới mép; giảm vạch dọc đều. Bắt đầu bằng ba bậc **màu sau render** `#39282A / #5A3E35 / #805743`, giữ màu nhuộm tùy chọn. So dải sáng cạnh đỉnh và ngọn trong crop atlas nữ, không bê màu vàng. Khi thu đầu còn 38 px vẫn phân biệt được mái chính, mái phụ và bóng mai, không cần kẻ sợi.

### P0.2 — Sửa tai bằng khoảng hở thật, không bằng một chấm hồng

![Chẩn đoán hình học: cam là tai, nâu là tóc; không phải ảnh beauty render](screenshots/review-male/ear.png)

**#3.** Chiếu trực giao riêng da và tóc theo ±X, cửa sổ 244 × 244 px, 1.840 px/m, depth test từng tam giác. Tai ban đầu gần tròn, có 70 tam giác mỗi bên, không hề thiếu mesh. Khi thêm tóc, diện tích tai thấy được từ **11.367 px** còn **9.041 / 8.799 px** (mất 20,5 / 22,6%). Quan trọng nhất là *mất ở giữa vành trên*, không phải sau tai. Kiểm tra cạnh–tam giác cũng cho giao giữa tóc và tai ở Y ≈ 0,918–0,970 m. Bốn vòng vành và hõm của `avatar_source.ears` lấy một UV da; tương phản nhẹ không cứu được đường bao bị cắt.

- Sửa riêng bản nam: thu bề sâu trước–sau, giữ chiều cao gần hiện tại, hơi nghiêng đỉnh ra sau, nối dái tai liền má. Cho tai lộ mỗi bên 0,025–0,04 H ở chính diện. Vẽ một dấu C ấm trong hõm, tối hơn da 12–20 đơn vị G, viền sáng mỏng; xem tai PT5 và hình tai không tóc phía trên.
- Dùng `ear_surface` làm vùng loại trừ ở mép tóc: đẩy mép qua **sau** vành, chừa 0,006–0,012 H ở phần vành lộ; chỉ cho chân tai chìm vào da. Với `short`, chiếu lại như trên phải giữ ≥ 90% diện tích tai trần mỗi bên, không có khía giữa sâu quá 0,008 H, không hở sọ trên tai. Tai có thể bị che có chủ ý bởi kiểu dài, nhưng chỉ che từ một phía, không để hai múi. Duyệt 0/45/70/90/135/180/225/270/315° và khi đội mũ.

### P1.1 — Cổ, vai, polo và lỗi màu cố định

![So áo thật campus Hà Nội, ảnh atlas, kết quả runtime và ba góc thân áo](screenshots/review-male/polo.png)

**#4, #5, #7.** Ở 0° đầu như nằm trực tiếp trên áo; 90° còn một tam giác da xám. Vai đi ngang rồi bẻ gấp xuống tay, eo thắt và gấu xòe, sườn trước nhô. Áo thật trong [ảnh của FPTU Hà Nội](https://daihoc.fpt.edu.vn/wp-content/uploads/2025/12/Hero-banner-webFPTU-2026-2-trainghiemsinhvien.png) có cổ cam bẻ với chỉ sẫm, nẹp trong tối, viền tối mảnh ở tay, huy hiệu trường và chữ nhỏ bên **ngực trái người mặc**. Mẫu game đúng họ màu cam, ngắn tay, đặt logo đúng bên, nhưng atlas vẽ ba ô FPT thay vì huy hiệu ở mẫu ảnh; trong game ba ô còn mất cả màu. Đây là đối chiếu **một mẫu áo được trường sử dụng**, không khẳng định mọi khóa giống nhau.

**Lỗi xác định được, sửa trước khi chỉnh bảng màu:** `avatar_mesh.py` ghi `FIXED_PAINT = .94` vào V của UV `Palette`; khi xuất glTF, `TEXCOORD_1.y` thực tế là **0,06**. Cả **161/161** đỉnh `Top_fpt_masc` mang `(region 14, 0,06)`, 66 đỉnh sneaker cũng mang `(16, 0,06)`. `src/avatar.ts` dùng `uv1` nguyên trạng làm `avatarStyle` nhưng kiểm tra `abs(avatarStyle.y - .94)`. Màu cam khác màu donor nên shader lấy độ sáng rồi nhuộm lại toàn bộ, kể cả logo. Đây không chỉ là thiếu độ phân giải: trong crop ngực thật của game, ô logo `(416,510)–(442,528)` có B tối đa **64**, không thể ra ô xanh dương. Mảng ngực giữa editor `(210,294)–(270,337)` có R **255 trên toàn ô**, G 142–153. Màu đế mẫu `(212,548)` là trắng tuyệt đối.

1. Thống nhất cờ cố định theo **giá trị sau xuất**, kiểm tra 0,06 với dung sai lượng tử thích hợp cho phần được đánh dấu; không đảo toàn bộ `uv1` vì các tag da, mí và che phủ đang dùng hệ sau xuất. Không đổi `map.flipY`. Kiểm tra riêng vùng chuyển tag ở viền đế và `FarUniform_masc`. Dùng atlas hiện tại làm phép thử trước khi vẽ huy hiệu mới: ở ảnh ngực cận phải có một vùng B > R + 25, một vùng G > R + 15 và mực sáng; đổi màu phần tùy chỉnh không đổi các pixel cố định quá 3/255 trong cùng điều kiện.
2. `MeshBasicMaterial`, `toneMapped:false`, atlas sRGB, vertex color và `avatarLight` là đường hiển thị thật. Độ nhám 0,91 của `Campus Tint` trong GLB **không điều khiển độ bóng runtime**. Không thay toàn bộ bằng PBR, thêm đèn hay bật smooth normals để chữa logo/tóc. Tạo ánh sáng bằng mảng màu và bóng tiếp xúc như nữ. Giữ cam thương hiệu; nhắm vùng ngực giữa ở studio gần `#F58025` ± 12 mỗi kênh, dưới 5% pixel có R = 255 trong ô phẳng. Nẹp/viền xanh than `#353443`, sáng đế `#EDE2D2`, không để cả đế cháy trắng. Khởi điểm quần xanh xám `#53657A` hoặc kaki ít đỏ `#96816B`; duyệt bằng render, không thay màu quần để thay thế sửa form.
3. Hạ vòng cổ trước để lộ dải cổ theo bảng, tô bóng dưới cằm. Dốc vai ngoài thêm 0,025–0,04 H từ chân cổ; đưa eo ra mỗi bên khoảng 0,015 H để polo suông. Giữ nách liền, bỏ góc nhọn ở gấu sườn. Dựng chân cổ và hai lá có độ dày, cao 0,07–0,09 H, tổng ngang 0,33–0,38 H, nhô 0,01–0,018 H. Lưng là một dải cổ cong, không phải hai tam giác nâu. Nẹp dài 0,14–0,17 H, rộng 0,045–0,055 H, 2 nút sáng tách nhau; viền cổ và bo tay tối 0,009–0,013 H. Không quay lại tay nâu nguyên mảng. UV riêng cho mặt trước, tránh đường nối chạy qua nẹp.
4. Dùng huy hiệu chuẩn được dự án cho phép, giản lược thành khối rõ ở cỡ nhỏ; không lấy pixel từ ảnh chụp. Tâm cách giữa ngực 0,135–0,16 H về trái người mặc và dưới vai 0,13–0,17 H. Rộng 0,10–0,12 H, dành ≥ 32 texel ngang logo thay vì khoảng 12 hiện nay. Đầu cao 170 px: logo rộng ≥ 16 px, thấy mép nẹp và viền hai tay, nhận ra cổ gập ở cả 45° và 90°. Ở 100 px toàn thân chỉ yêu cầu thấy V tối, bo và dấu hiệu ngực; không ép đọc dòng chữ siêu nhỏ.

### P1.2 — Cánh tay, bàn tay, quần và giày

![Các biên tiếp giáp ở cận cảnh và khi di chuyển](screenshots/review-male/body.png)

- **#6, cổ tay:** màu trung vị cẳng tay editor xấp xỉ `#E8D6CF`, bàn tay `#CEBDB7` (ô x=165–178/y=321–341 và x=174–181/y=361–385). `limbs` cho cẳng tay một UV cố định, tay lấy UV `Arms`; bên dưới tay ngắn hiện ra đường cắt chéo. Tạo chung vòng cổ tay, nới đoạn thắt, thu bề ngang khuỷu từ ≈ 0,22 xuống 0,17–0,19 H, cổ tay 0,105–0,12 H. Chuyển màu qua ít nhất hai vòng, khoảng 0,035 H. Tạo bàn tay chibi như găng có một ngón cái nhô 0,025–0,04 H, nghiêng lòng tay vào đùi, không tách năm ngón. Đích: chênh G trung vị hai phía mối nối ≤ 10, không khe nền/cắt xiên tại 0/45/90°; thấy ngón cái khi vung tay như PT4/5. Không thay tay nữ hay làm lệch điểm chạm bàn.
- **#8, quần:** trước có nếp mờ đối xứng như vệt bẩn, sau gần như không túi/nếp. Đáy gấu Y = 0,0735 m và đỉnh giày 0,0745 m, nên hai khối nhập nhau. Tạo vòng định hình ở đùi, trên/dưới gối, bắp và gấu; rộng mỗi đùi 0,24–0,27 H, gối 0,205–0,225 H. Giữ khe âm giữa hai chân ở thế đứng. Dựng gấu dày 0,025–0,035 H, cho lộ mép tất 0,012–0,025 H, **không hở nền** khi chân gập. Vẽ một nếp chéo chịu lực ở gối, một nếp nén ở gấu, bóng dưới áo, túi sau ngắn; thay góc và độ đậm hai bên. Jeans rõ đường chỉ, kaki ít nếp hơn. **Minor:** dãy chấm sáng bên đùi sau ở bước A/C có thể là chỉ vẽ; chưa đủ bằng chứng gọi là thủng mesh. Kiểm tra với texture trơn trước khi chỉnh topology. Đích: không còn chuỗi chấm tương phản cao ở cỡ chơi; gấu khác giày cả trước/sau và khi ngồi.
- **#10, sneaker:** vỏ giày nguồn vẫn có gót tách, mũi nhọn và dây là ba đốm dài trong atlas. Tạo một vòng đế liên tục cao 0,035–0,045 H, lòng đế lõm không quá 0,008 H, tăng bề rộng nửa trước, bo mũi và thêm lưỡi gà thấp. Hai dải dây ngắn sáng hơn thân nhưng tối hơn đế, thêm mảng cạnh gót. 90° không còn khấc trắng kiểu giày tây; 45° đọc được mặt trên, mép đế và đầu mũi thay vì một vạch trắng. Kiểm tra cả gót sau khi sửa cờ màu.

### P2 — Cử động và các biến thể, trước khi phát hành

![Đi bằng D và S, không Shift; A/B/C là các khung chọn theo thứ tự thời gian, không đồng bộ pha nam nữ](screenshots/review-male/walk.png)

**#9, đi.** Ở bước B, thân chúi, chân sau văng, tay co như chạy nhưng mặt thẳng và tóc gần như đóng đinh. Không phải mọi ảnh đều sai pose; A và C có đối pha tay–chân. Lỗi rõ hơn khi đối chiếu điều khiển: `src/main.ts` đi ngoài trời 5,25 m/s, trong nhà 3,8; `Avatar.blend` lấy `smoothstep(speed,2.4,5.3)`. Ở tốc độ ổn định, không va chạm, ngoài trời **≈ 99,91% run**, trong nhà ≈ 47%. Với chu kỳ `.44–.73` m, ngoài trời ra **≈ 7,2 chu kỳ/s** theo công thức, không phải FPS đo bằng mắt. Đo riêng đế GLB ở 16 pha đều: min Y của `walk` xuống −18 mm, `run` xuống −11 mm và có pha cả hai chân cao 47 mm. Đây là clip độc lập, không phải phép đo trực tiếp sau blend.

- Tách ý định `walk/run` khỏi tốc độ tuyệt đối, điều chỉnh chu kỳ theo độ dài bước đo từ clip. Ở tốc độ ổn định không Shift, trọng số run ≤ 0,10; Shift ≥ 0,90. Dùng mốc ban đầu 1,6–2,2 chu kỳ/s đi, 2,6–3,4 chạy. **Không chỉ giảm timeScale**: 5,25 m/s ở 2 chu kỳ/s đòi 2,625 m/chu kỳ, không phù hợp chân này. Nếu cần giữ vận tốc di chuyển hiện tại, phải chốt lại quan hệ vận tốc thế giới–bước với thiết kế gameplay; không tuyên bố hết trượt chân chỉ bằng đổi blend. Đo 32 pha trên đất phẳng: khi đi luôn có một đế trong ±0,01 H mặt đất; trượt trong pha trụ ≤ 0,05 H. Chạy được có pha bay.
- Idle bớt đối xứng: lệch hông 0,015–0,025 H, một khuỷu co 6–10°, một mũi chân mở thêm 5–8°. Giữ đầu ổn định nhưng thêm gật nhỏ 1–2° và xoay theo hướng đi tối đa 3°, không lắc ngang liên tục. Cho mái phụ trễ 1–2 frame ở 30 FPS, không để cả da đầu nảy. `steady_head` bù xoay thân, tóc `short` gắn `Head` trong khi tóc dài có `HairSwing`; sửa có chọn lọc, không làm nghiêng đầu nữ hoặc phá pose laptop.

![Cùng ghế hiên, góc nghiêng và chéo](screenshots/review-male/sit.png)

**Ngồi:** hông có tiếp xúc ghế, tay gần đùi, không có căn cứ nói nhân vật nổi cả người. Nhưng hai tay thả như thanh kẹp và giày ở sát mặt ghế. `sitChair` ở hiên có mặt ghế cao 0,46 m; mẫu 16 pha cho điểm thấp nhất giày nam cách sàn khoảng **0,304–0,311 m**. Nữ cũng thõng chân. Đó là hệ quả ghế cao với chân chibi, không phải lỗi riêng nam. Đặt mông ổn định, hai gối lệch trước–sau 0,03–0,05 H, bàn tay xoay úp theo đùi, khuỷu không dính thân; thêm đung đưa bàn chân lệch pha 4–7° để chân treo có chủ ý. Nếu cần chân tựa, dùng thanh gác đúng cao độ, không scale ống chân. Duyệt hai phía: bàn tay cách mặt đùi 0–0,015 H, không lọt tay vịn, không hở cạp/gấu, chuyển ngồi–đứng không bật gốc. Kiểm tra lại `sitDesk`, `sitLaptop`, `sitSofa`, `sitAuditorium`, `lie` và cầm tay chạm bàn sau khi đổi lưới.

![Tám kiểu tóc từ bảng cũ, theo hàng 0/90/180/270°](screenshots/review-male/cuts.png)

**Biến thể liên quan #1/#3/#7 (major):** `korean` và `middle` trông như mũ có mép khác nhau; tách ngọn thành nhịp dài–ngắn, để khe rẽ thực ở `middle`. `spiky` là vương miện tam giác, `undercut` như một chiếc sừng; thay bằng 3 nhóm xiên có chân rộng, riêng undercut có chuyển tông và mặt bên sát hơn. `shortCurls` phình ngang hai tai; gom thành cụm cong lệch nhau. `buzz` cần ôm sọ và mờ dần ở mai thay vì viền đen dày. `wolf` sau gáy thành một đuôi nhọn; chia 2–3 đuôi khác độ dài. Không gọt tám kiểu về một khối. Duyệt lại từng kiểu không mũ và `Tucked_*`, kiểm tra LOD 40 m vì `FarUniform_masc` đang gộp `short` tucked và kaki kể cả khi chọn kiểu khác/jeans. Đây là rủi ro từ cấu hình, chưa có ảnh chuyển LOD để kết luận thấy giật.

## 5. Thứ tự bàn giao và điều kiện duyệt

1. **Khóa dáng trước:** dựng đầu–tai–mái không chi tiết, xuất 5 góc như [editor](screenshots/review-male/editor.png), thêm 70° và ảnh 100 px. So chồng đỉnh–cằm–vai–gấu theo bảng. Nếu vẫn có trán tam giác tới nóc, tai hai múi hoặc gáy phẳng thì dừng, chưa vẽ atlas.
2. **Khóa nét mặt và màu:** chụp lại [cận mặt](screenshots/review-male/face.png), [polo](screenshots/review-male/polo.png), [tay chân](screenshots/review-male/body.png). Chạy cả preset từ hồ sơ mới lẫn da `peach`/`cocoa`, mắt `espresso`, tóc nâu và đen; thử đổi màu giày. So trên cùng nền và ở ngoài trời 12:00, trong nhà, ban tối. Cờ màu cố định không chặn nhuộm phần còn lại. Giữ UV/atlas gốc và preset nữ; không thay shader toàn cảnh.
3. **Khóa cử động:** so ảnh đi, ghế hiên và tư thế nội thất ở cùng góc, đo tiếp xúc như trên. Kiểm tra 8 tóc × 2 bên cùng mũ/kính, cả near/far. Không mất 16 clip, 5 morph, khả năng đổi đồ, nhận diện multiplayer. Giữ chung atlas và số vật liệu nếu có thể; không lấy giảm tam giác làm tiêu chí thay cho ảnh.
4. **Thử mù trước khi duyệt cuối:** đặt ảnh cũ/mới ngẫu nhiên cùng chiều cao 100 và 300 px, không ghi phiên bản, không đổi nền. Hỏi 5 người “bạn thấy gì khác đầu tiên?” và “bạn muốn chọn ai?”. Đề xuất đạt khi ≥ 4/5 chỉ ra thay đổi ở **đầu hoặc biểu cảm**, không chỉ màu quần, và ≥ 4/5 chọn bản mới ở cỡ nhỏ. Đây là phép thử cần làm cho bản sửa, chưa phải kết quả khảo sát.

## Kết quả sửa

Đã đối chiếu với GLB SHA-256 `db36e50949f5b871237319fff5a6a2d9758a6c67e1cc9d9eb88c244fbcb8fa23` của bài review. Số hình học lấy từ mesh đã giải lượng tử ở bind pose. Ảnh studio dùng cùng camera và ánh sáng. Ảnh đi và ngồi dùng phím di chuyển, ghế và WebSocket của phiên kiểm tra riêng.

| # | Trạng thái | Kết quả đo và ảnh |
|---|---|---|
| 1 | Đã sửa dáng mặc định, còn chỉ số viền tai | Rộng tóc 0,972 H, độ nâng trên sọ 0,127 H. Đường rẽ ở 0,270 H từ đỉnh và lệch ngang 0,091 H. Tóc mai xuống quá giữa tai 8,6 / 7,1 px. Dốc gáy 11,4° / 1,9° ở hai bên. Phép quét vùng trên tai đếm 0 px da, đường quét sát vành còn 5 / 7 px thiếu màu tóc. Tám kiểu giữ các dáng riêng. Tóc và quần nam giữ lựa chọn qua LOD 40 m, kể cả tóc ép dưới mũ. [Mái và gáy](screenshots/review-male/after-hair.png) · [Tám kiểu](screenshots/review-male/after-cuts.png) · [Mũ, kính, tai nghe và LOD](screenshots/review-male/after-fit.png) |
| 2 | Đã sửa | Hàm nới khoảng 8 mm mỗi bên, độ nhô mũi giảm khoảng 4,8 mm. Iris có độ sâu 16 mm, tâm ở 0,658 H, cỡ 0,148 × 0,169 H và cách nhau 0,392 H. Ở 70° còn dải iris rộng 21 px trên ảnh cận 340 px. Mày dài 0,157 H, bề dày nét giữa khoảng 0,019 H. Miệng U rộng 0,168 H, ở 0,833 H. Tại đầu cao 170 px, nét rộng 28,7 px, võng 3,05 px, chênh G với da 136/255. Có đủ 5 morph. [Mặt 11 góc](screenshots/review-male/after-face.png) · [Cỡ chơi](screenshots/review-male/after-small.png) |
| 3 | Đã sửa | Tai cao × sâu 0,137 × 0,107 H, tâm 0,658 H. Hai bên giữ 100% diện tích tai thấy được ở 90° và 270° trong phép chiếu 1.840 px/m. Vành có hõm ấm và nối xuống má. [Chiếu tai trước và sau](screenshots/review-male/after-ear.png) |
| 4 | Đã sửa | Cằm 0,7910 m, đỉnh sọ 1,2048 m và tóc 1,2651 m. H = 0,4742 m, tỷ lệ cao/H = 2,668. Vai ngoài 0,835 H. Gấu áo cao 0,474 m, tương ứng d = 1,67 H. Cổ lộ trên nẹp trước. [Editor 5 góc](screenshots/review-male/after-editor.png) |
| 5 | Đã sửa | Blender ghi 0,94, glTF xuất 0,06, shader dùng `fixedPaint`. Đã tạo lá cổ, nẹp xanh than, hai nút, bo tay có viền và huy hiệu đa sắc. Crop ngực có 275 px xanh dương đạt B > R + 25 và 301 px xanh lục đạt G > R + 15. Khi đổi trực tiếp uniform màu áo, ảnh polo chênh 0 px. [Polo](screenshots/review-male/after-polo.png) |
| 6 | Đã sửa | Cẳng tay và bàn tay dùng vòng cổ tay chung và cùng mẫu màu da, có ngón cái liền khối. G trung vị ở hai ô liền mối nối là 213 và 213 ở chính diện. [Tay, quần và giày](screenshots/review-male/after-body.png) |
| 7 | Đã sửa bảng màu | Tóc có ba dải nâu ấm, vùng sáng theo mảng mái. Đã duyệt da hồng đào/ca cao, mắt nâu đậm, tóc nâu/đen trong studio, ngoài trời và ban tối. Trung vị vùng ngực là RGB (242, 129, 37), với 0% pixel R = 255 trong ô đo. Đổi màu thân giày cho sai khác 0/255 ở 858 pixel thuộc phần sáng của đế. |
| 8 | Đã sửa | Có vòng đùi, gối và gấu, nếp chéo và túi sau vẽ mờ. Mép gấu cao 0,091 m, rộng xấp xỉ 0,095 m. Phần tất nhìn thấy cao 9 mm. Kiểm tra đứng, bước và ngồi trên ghế hiên. [Thân](screenshots/review-male/after-body.png) · [Đi](screenshots/review-male/after-walk.png) |
| 9 | Một phần | Đi và chạy dùng ý định từ phím, trọng số ổn định 0% / 100% run. Nhịp ngoài trời 1,785 / 3,18 chu kỳ/s. Trong 32 pha clip đi, đế thấp nhất luôn cách mặt đất +0,51 đến +1,84 mm. Ở vận tốc ngoài trời giữ nguyên 5,25 m/s, một pha trụ trượt tới khoảng 1,46 m trong phép đo ghép chuyển động clip với vận tốc thế giới. Ghế hiên có đùi lệch trước–sau 18 mm, hai bàn chân đung đưa khoảng 5°, tay đặt theo đùi bằng IK. [Đi bằng D và S](screenshots/review-male/after-walk.png) · [Ghế hiên hai góc](screenshots/review-male/after-sit.png) |
| 10 | Đã sửa | Một giày khoảng 0,204 × 0,112 × 0,081 m, tương ứng 0,430 × 0,236 × 0,171 H. Đế liền, mặt đế dày khoảng 0,021 m, hai dải dây sáng. [Giày các góc](screenshots/review-male/after-body.png) |

Giữ schema, ID tủ đồ, rig, 16 clip, một vật liệu, camera và va chạm. Preset nam mặc định gần tăng từ 5.322 lên 5.784 tam giác (+8,7%). Toàn bộ lưới tủ đồ tăng từ 190.308 lên 194.890 tam giác (+2,4%). GLB tăng từ 2.056.880 lên 2.100.392 byte (+2,1%). Sáu lớp lưới preset nữ có tọa độ đỉnh trùng đối chứng, sai khác trung bình trong ảnh editor dưới 0,53/255 ở năm góc. [So cùng khung editor](screenshots/review-male/after-scale.png)

`npx tsc --noEmit` và `npm run build` đạt. Chrome đã qua `--campus-only` sau khi đổi tên biến shader và qua `--profiles-only` trên GLB cuối. Kiểm tra ngồi đồng bộ trong phòng Alpha đạt trên bản cuối ở viewport 1280 × 800, với thời gian chờ khởi tạo dài hơn để tránh timeout trong lúc kiểm tra song song. Ảnh ghế hiên dùng thao tác ngồi và đứng dậy trên bản cuối. Đã chụp thêm bàn giảng viên, laptop, giường và hội trường. Sai số cổ tay với đích IK là 1 / 1 mm ở bàn giảng viên và 1 / 6 mm ở laptop. Kiểm tra bổ sung `check-seat-yaw.mjs` còn báo tám ghế thư viện Delta thiếu mặt bàn lân cận trong cấu hình phòng.

Chưa thực hiện thử mù với năm người.

### Phạm vi, nguồn và cách tái chụp

- Chỉ review. Chrome/Playwright, server đang chạy `/?time=12:00`, viewport 960 × 750, DPR 1,5. Hồ sơ chỉ có `name` không qua `readProfile` vì thiếu `hair/shirt/pants`; game khởi tạo `sourceOutfit`, sau đó nhập Minh bằng UI. Chuyển sang Nam giữ `skin:source`, `eyes:source`; `maleOutfit` nằm ở `src/avatar/profile.ts`, không tự đặt hai trường này. Editor bật reduced motion, kéo phải `0,26/0,014` CSS px để bù yaw khởi tạo rồi bấm nút +45°; stage thu được 481 × 621 px trước crop. Các tọa độ pixel trong bài tính từ trái trên, **trước khi ghép bảng**; khung cận trong quán lấy từ vùng CSS `(220,110,520,630)` với ảnh 780 × 945. Ảnh đi và ngồi dùng điều khiển thật, không đặt pose bằng script. Bảng có ký hiệu × dùng phóng pixel; bảng tai riêng là phép chiếu chẩn đoán, bảng nhỏ là thu ảnh editor.
- Asset `public/models/avatar-campus.glb`, 2.056.880 byte, SHA-256 `db36e50949f5b871237319fff5a6a2d9758a6c67e1cc9d9eb88c244fbcb8fa23`. Một material `Campus Tint`, PNG 1296 × 1280. Tam giác `Skin_masc` 2.934, `Face_masc` 996, `Hair_short_masc` 760, `Top_fpt_masc` 206, `Bottom_chinos_masc` 194, `Shoes_campusSneakers_masc` 232. Runtime là [src/avatar.ts](../src/avatar.ts), không có `src/avatar/skinned.ts` ở bản khảo sát. Code dựng: [avatar_source](../tools/blender/avatar_source.py), [avatar_head](../tools/blender/avatar_head.py), [avatar_masc](../tools/blender/avatar_masc.py), [avatar_wardrobe](../tools/blender/avatar_wardrobe.py), [avatar_mesh](../tools/blender/avatar_mesh.py), [avatar_campus](../tools/blender/avatar_campus.py). Không suy ra chất lượng chuyển động từ ảnh tĩnh đơn lẻ; số clip đo riêng, góc nhìn và đánh giá dễ thương là nhận xét của reviewer.
- [Malfoid Chibi](https://sketchfab.com/3d-models/malfoid-chibi-draco-malfoy-25dce601e17945a89fac8381fab5f7cc) — 0x00001337, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ảnh game chứa bản chuyển thể, chỉnh tư thế, trang phục, tóc và rig; báo cáo cắt và ghép để so sánh. [Ảnh tham chiếu Play Together](../reference/style/README.md) © Haegin, nguồn FPT Shop, `pt4/5/12/16`; [ảnh polo FPTU Hà Nội](https://daihoc.fpt.edu.vn/hn/trai-nghiem-sinh-vien/) crop từ banner trường. Các crop bên thứ ba chỉ để đối chiếu nội bộ, không dùng làm texture hay đưa vào `public/`.
