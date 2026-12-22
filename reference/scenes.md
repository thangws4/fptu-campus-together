# Tham chiếu dựng 3D — tour Đại học FPT Hà Nội

Nguồn: [tour chính thức](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/) và các mặt JPG trong `panos/<slug>/` ([chỉ mục](index.json)). Tour XML có **79 cảnh**; đã chụp đủ **79**, **426 JPG**, trong đó **47 cảnh dưới mái/ở trong nhà** có đủ `front/right/back/left/up/down`. Các góc trùng tên vẫn là cảnh riêng; đừng dựng thêm một phòng thứ hai chỉ vì có thêm vị trí chụp. Các sảnh mở, căng tin và võ đường dưới mái được tính là nội thất bán mở. Tour đứng ngoài đối với ATM, góc đầu tiên của khu y tế và khu giặt là; ba cảnh vẫn có sáu mặt và được mô tả để dựng phần nhìn thấy.

**Cách đọc:** F/R/B/L là `front/right/back/left` của từng cảnh, không phải hướng địa lý hay mặt tiền tòa nhà; U/D là `up/down`. Kích thước ghi theo **rộng × sâu; H = cao từ sàn tới trần/mái**, hoặc ghi rõ trục nếu theo dải hành lang. Khoảng kích thước là ước lượng từ ảnh, dựa trên tỷ lệ cửa người đi (~2,1 m), bàn làm việc (~0,75 m), ghế (~0,45 m mặt ngồi), giường (~2 × 0,9 m), nhịp cột, viên gạch nhìn được; không phải bản vẽ hiện trạng. Với không gian bị khuất chỉ ghi kích thước vùng nhìn thấy hoặc bề rộng nhịp; đếm vật nhìn thấy hay ghi khoảng khi bị che. Hex là **mẫu sRGB trên JPG** (có bóng đổ, ám sáng, phản xạ), để chọn bảng màu chứ không phải albedo đã khử sáng. Trong mỗi mục, tên `slug` chỉ đúng thư mục ảnh.

**Mốc quy đổi có thể kiểm tra:** Với mặt cube ngang 90° thu nhỏ còn 512 px, một vật thẳng đứng cao 2,1 m chiếm `Δy` pixel có độ sâu so với camera theo trục nhìn `d = 256 × 2,1 / Δy`. Ví dụ cửa gỗ ở B của pano112 chạy từ y≈149 đến y≈420, nên mặt tường sau cách máy khoảng 2 m và máy cao khoảng 1,27 m so với nền. Giao tường–trần ở y≈11 trên cùng đường thẳng cho H≈3,2 m; đáy cửa ban công ở F tại y≈425 cho thêm khoảng 1,9 m tới vách đối diện. Mặt ngang không nhìn rõ đủ góc được đối chiếu với kích thước giường và lối đi, không ngoại suy một con số chính xác từ một ảnh duy nhất.

## Alpha

### `alpha-sanh-penrose` — Sảnh Penrose (pano48)
- **Khối:** sảnh có mái nhưng mở ba phía, phần mái hiện rõ khoảng 19–25 × 13–17 m; H khoảng 4,5–5,8 m theo cửa kính và nhịp cột. F là cổng hiên nhô ra, khoảng bốn cột vuông cao và thềm rộng, vách trắng thấp chắn giữa hai luồng đi, bồn/chậu hoa san sát chân vách. L là mặt kính hai tầng với lưới khung đen và cửa chính dưới cùng; R thông ra sân lớn, hàng cọ và các thùng trồng cây thấp màu xanh/cam. Giữ chính giữa trống, không thêm bàn ghế.
- **Mặt:** thảm đá Penrose ghép hình thoi cạnh sắc, hai kiểu thoi, đốm sáng `#777671`/xám đậm `#343233`, hoa lát mở rộng liên tục qua nhịp cột; cột/vách ngà `#DAC0A8` dưới nắng; mặt dưới mái nhiều nan mảnh song song `#675D54`. Điểm nhấn là nắng thấp phản vàng trên đá bóng và cửa kính, không có mảng tường kín phía công viên.

### `alpha-phong-tuyen-sinh` — Phòng tuyển sinh (pano47)
- **Khối:** vùng tư vấn/đợi khoảng 11–14 × 8–11 m; H khoảng 3–3,5 m. F gồm đảo quầy trắng gấp góc, mặt dài chia thành nhiều vị trí laptop/màn hình và vách nhỏ; khoảng 6–8 ghế xoay vỏ trắng chân sao phía khách nhìn thấy. Vách treo logo đen phía sau ghi **TRƯỜNG ĐẠI HỌC FPT / DREAM OF INNOVATION**. R là sofa dài xám ghép đệm cam có hai bàn tròn nhỏ chân trụ trắng; B băng ghế cam uốn góc sát mặt kính lớn hai nhịp khung đen; L một hốc sofa xám/cam nữa dưới TV phẳng. Hành lang tiếp tục ở R, không đặt bàn chắn lối.
- **Mặt:** sàn gạch vuông xám bóng `#959595`; vách xám/trắng, kính tới gần trần và mảng đệm cam `#E7871B`; trần lưới màu xanh than `#242630`, dải LED trắng kẻ cong cắt chéo, đảo trần thạch cao bo tròn hình đám mây và đèn chấm, xen miệng điều hòa cassette vuông.

### `alpha-phong-dich-vu-sinh-vien` — Phòng dịch vụ sinh viên (pano34)
- **Khối:** khoảng 13–17 × 9–12 m; H khoảng 3–3,4 m. Cụm quầy F/L là quầy dài lượn gấp, mặt trắng, khoảng 5 hộc cam đánh số với ghế văn phòng đen phía sau; phía khách là đôn trắng vuông rời. R/B là vách/cụm cửa kính mờ viền trắng, hai đầu nối băng chờ thấp uốn góc; phía B có máy kiosk đứng, đồng hồ tròn treo cao và các ngăn giá trắng. Gắn bảng sơ đồ/cảnh khuôn viên trên trụ, vách ảnh cam nhiều ô phía L, khoảng hai màn hình đen treo cao, chậu cây ở mép quầy. Không thấy cửa sổ nhìn ra ngoài ở trạm máy.
- **Mặt:** sàn lát ô vuông bóng xám nâu `#75706D`; vách/trụ trắng ngà trong bóng `#A9A393`, quầy cam sẫm `#9A3E00`; trần xám sáng `#888579`, nhiều đèn âm chấm và ba tấm đèn trắng lớn dạng chữ nhật góc tròn viền vàng, thêm LED hắt mép.

### `alpha-phong-tam-ly` — Phòng tâm lý (pano42)
- **Khối:** vùng tư vấn khoảng 4–5,5 × 4–5,5 m; H khoảng 2,65–3 m. Góc F/R kê 1 sofa xám hai chỗ, 1 ghế bành cùng màu quay chéo, bàn trà thấp trong/sáng, xe/kệ nhỏ và 1 ghế xoay đen. Tủ trắng cao cạnh vách B; cửa kính đôi/tay nắm đứng có decal mờ ở giữa hướng sang không gian kế, không phải tường đặc. F và L có kính chạm sàn, cửa mở ra ban công với chậu cây; ở góc kính tập trung giỏ vải, cây nhỏ và kệ thấp. Vách sau sofa có hình/giấy nhắn pastel, không thấy màn trình chiếu.
- **Mặt:** gạch vuông xám mờ `#747476`, vách trắng xám `#AFAFA5`, trần phẳng `#86877F` có đèn chấm đôi/cassette; phía bên kia vách kính có ô trần vuông lõm hắt vàng, không sao chép sang toàn trần phòng.

### `alpha-khu-trung-bay-linh-vat` — Khu trưng bày linh vật (pano33)
- **Khối:** đoạn trưng bày quan sát khoảng 10–15 m theo trục F–B, hành lang khoảng 3–4,5 m ngang giữa các tủ; H khoảng 2,8–3,2 m. F/R có dãy tủ hộp gắn luân phiên theo mô-đun, khoảng 7–10 ô thấy rõ, khung kim loại, kính mặt và nền cam/đỏ/xám; mỗi ô gắn 1–3 đợt có dãy linh vật nhỏ nhiều dáng. L là tủ kính góc lớn trên chân tủ gỗ, cao gần trần, ba tầng kính, nhiều tượng cóc/nhân vật và hiện vật nhỏ. Giữ trục giữa thông suốt, không có chỗ ngồi; ánh sáng tự nhiên tới từ hai đầu hành lang, không mở cửa sổ sau cả dãy hộp.
- **Mặt:** gạch nâu xám `#836A56`, dầm/cột sáng xám `#B8B7AA`, trần bê tông lộ bố cục dầm và ống `#7A7066`, đèn chữ nhật ở giữa lối; tủ gỗ mật ong `#A36414`, LED dải trắng ấm lắp ở đầu các ô.

### `alpha-bao-tang-phong-truyen-thong` — Bảo tàng, dãy hiện vật (pano46)
- **Khối:** khoang trưng bày thuộc sảnh thông tầng khoảng 12–16 × 8–12 m; H khoang trung tâm khoảng 5,5–7 m, mép dưới tầng lửng khoảng 2,7–3 m. F có quầy kính nổi chân gỗ cạnh thang máy; R/B là ít nhất hai cụm pa-nô đứng có khung thép đen hình hộp, treo bảng trắng/cam/xanh (**GẶP GỠ**, **MỞ RỘNG**) không chắn cửa kính; L có tủ cúp cao mặt kính, giấy chứng nhận đóng khung trên trụ. Khung áp theo hai bên, để đường giữa khoảng 1,3–2 m. Ô kính cao nhiều hàng, vách kính lửng nhìn xuống và cây ngoài cửa; không có bàn ghế.
- **Mặt:** gạch lớn nâu xám bóng `#81736A` chuyển terrazzo xám ở lõi thang, trụ trắng xám `#9B9AA0`, trần sáng `#B3B5B2`; quạt ba cánh đen treo cao, đèn ray đen thả bóng vàng chiếu vào bảng và hiện vật.

### `alpha-bao-tang-phong-truyen-thong-pano45` — Bảo tàng, dãy thành tích (pano45)
- **Khối:** góc khác cùng bảo tàng; nhịp kính/chân tủ cho vùng sàn thấy khoảng 9–13 × 7–10 m, H thông tầng khoảng 5,5–7 m. F có ba bảng cỡ người treo trong khung chữ U, chữ **HÒA LẠC CAMPUS**; R/B là khoảng ba tủ bàn dài có kính nghiêng, chân gỗ tối, xếp chữ L sát vách kính với chứng nhận và cúp vàng bên trong, hình công trình to treo phía trên; L có pa-nô **THÀNH TÍCH** ở lối thông tiếp với pano46. Giữ đường vòng quanh cụm tủ, không xếp ghế. Cửa kính đen nhiều ô hai tầng ở R/B; U nhìn rõ hai quạt ba cánh và lan can tầng trên.
- **Mặt:** gạch lớn xám bóng `#777776`, vách ngà xám `#B9BAB3`, trần `#8D8E88`, tủ `#362C24` và ray/bóng vàng rọi xiên.

### `alpha-phong-hop-lon` — Phòng họp lớn (pano38)
- **Khối:** khoảng 15–19 × 7–9 m; H khoảng 2,8–3,2 m. Bàn trắng chân thép ghép **vòng chữ nhật có khoảng rỗng dài ở giữa**, chừa vòng đi sát tường; khoảng 20–26 ghế lưng cam, chủ yếu hai dãy dọc và vài ghế ở đầu xa, không có ghế ở giữa. Một vách kính lớn khung đen dạng lưới ở R, cửa kính góc F, hốc cửa viền xanh và tủ trưng bày trắng/cam rải hai bên. B/L có mảng xám tối dọc đứng phía trên dãy tủ cam thấp (không đọc được mặt hiển thị), điểm kết thúc F là vách họa tiết. Không thấy cửa sổ ngoài trực tiếp.
- **Mặt:** thảm ô dệt xám/lam ngẫu nhiên, lam `#5A6683`; vách trắng/xám sọc `#6E6E6D`, tủ cam `#CA5301`, điểm xanh non ở hốc; trần `#A0A09E`, nhiều đảo thạch cao mềm góc viền LED vàng và đèn âm, cassette vuông gần đầu.

### `alpha-phong-hoc-giat-cap` — Phòng học giật cấp (pano37)
- **Khối:** khoảng 13–17 × 7–9 m; H khoảng 2,8–3,4 m phía bảng và thấp dần tương đối so với mặt bậc về cuối. Bảng kính xanh bạc B đặt vát hai đầu, đồng hồ tròn trên đỉnh; bàn giáo viên nhỏ và ghế xoay đỏ ở giao R/B, cửa gỗ đôi có ô kính ở L. F chia khoảng 5–6 hàng bàn trắng dài thành hai dãy hai bên lối giữa hẹp, mỗi đoạn bàn khoảng 4 ghế xám (khoảng 40–48 chỗ); ít nhất ba gờ bậc gỗ thấp nhìn rõ, lùi lên về phía xa, không dựng như ghế rạp. R có ô kính cao khung đen và nhìn ra hành lang/lan can.
- **Mặt:** ván sàn ngả mật `#AB9C88` liên tục trên bậc; tường kem xám `#B3B4B1`, bảng `#A7AFB2`; trần ô sáng `#93938B` trong bóng, đèn panel lưới chữ nhật, cassette, quạt nhỏ và máy chiếu hướng vào bảng.

### `alpha-phong-hoc-dien-hinh-30-cho` — Phòng học 30 chỗ (pano36)
- **Khối:** khoảng 7–9 × 7–9 m; H khoảng 2,8–3,2 m. Bàn đôi mặt trắng rời có tấm chắn chân kim loại đục lỗ; mỗi bàn hai ghế nhựa cam chân ống, thấy khoảng 5 hàng và 3 dãy (xấp xỉ 15 bàn/30 chỗ, một số ở rìa bị cắt). Lối dọc giữa các dãy, có vài ghế đỏ dự phòng sát vách. B là bảng kính lớn có khay phấn; màn kéo treo liền cạnh ở R, đồng hồ, loa và máy chiếu; bàn giáo viên nhỏ có ghế xoay đỏ. L có cửa gỗ ô kính đứng hẹp, F/R có dải cửa sổ chia ô cao nhìn ra cây; chừa khoảng trống trước bảng.
- **Mặt:** sàn gạch ghi bóng `#6B6C67`, tường trắng ngà `#C6C3BC`, cửa vân gỗ `#926E55`; trần ô thạch cao `#ADA597`, đèn LED panel chữ nhật, cassette và quạt nhỏ.

### `alpha-phong-hoc-dien-hinh` — Phòng học điển hình (pano35)
- **Khối:** khoảng 9–12 × 7–9 m; H khoảng 2,8–3,2 m. Hai cụm bàn chân hộp trắng kéo dài từ F về B, mặt ghi đậm, ghế cam và vài ghế đen đặt đối nhau dọc hai cạnh bàn, khoảng 16–24 vị trí đọc được, lối thẳng rộng ở giữa. Cuối B/R: bảng kính trắng dài, màn hình đen lớn trên giá đứng có bánh đặt trước bảng, đồng hồ phía trên, bàn giáo viên trắng mảnh và ghế xoay. Cửa đôi nâu ở L, F và R có kính lớn đón sáng, R là góc kính xuống sát sàn với rèm cuốn xám.
- **Mặt:** gạch vuông bóng xám `#7E7E7C`, mặt bàn `#74736E`, tường `#AAAAA9`, rèm xám tối `#525250`; trần ô `#8D8D8B`, đèn panel chữ nhật, cassette, các quạt gắn nổi nhỏ.

### `alpha-phong-studio` — Studio (pano41)
- **Khối:** khoảng 10–14 × 8–10 m; H khoảng 2,8–3,2 m. F có phông xanh phủ góc tường và bàn dẫn hình hộp trắng in **FPT Edu**, một ghế sau bàn; vách rèm xếp đen R tách trường quay khỏi bàn dựng B. Khu dựng: 1 bàn lớn trắng chân đen có màn máy tính và loa kiểm âm hai đầu, 1 ghế xoay, thêm màn trên giá đứng và cửa sổ quan sát nhỏ có logo **FPT Edu HÒA LẠC CAMPUS** bên trên. L có sofa đen, cửa gỗ, bình chữa cháy, giá thiết bị và ít nhất hai chân đèn studio rọi về phông; không thấy cửa sổ ngoài.
- **Mặt:** sàn tấm xám be `#AAA198` có ổ điện âm, vách ô tiêu âm trắng xám `#C6C6C6`, phông `#3CB600`; trần ô `#A4A3A0`, ray treo đèn đen, đèn panel, cassette và dây nguồn lộ.

### `alpha-sanh-thiet-ke-do-hoa` — Sảnh/hành lang thiết kế đồ họa (pano49)
- **Khối:** hai nhánh hành lang mở thấy từ góc, ngang khoảng 2,5–3,2 m, nhánh R nhìn sâu ít nhất 13–19 m; H khoảng 2,65–3 m theo cửa gỗ L. Trên vách xanh F có hai bảng truyện tranh lớn đứng; vách B treo ba hình phác nhân thể lớn ngang tầm mắt, một hàng tranh màu nhỏ bên dưới (ít nhất 5 khung); R tiếp tục các cặp tranh và cụm khung nhỏ hai phía. Cửa gỗ ô kính và các hốc trưng bày rải phía L/R. Không đặt bàn ghế giữa lối; ánh sáng ban ngày chủ yếu từ các đầu hành lang, không có cửa sổ ở ngay chỗ máy đứng.
- **Mặt:** gạch phẳng bóng xám `#7E7E7C`, vách xanh ngọc trầm `#608D86`, nẹp chân tường tối; trần sáng kem có vùng bóng `#918D7F`, panel huỳnh quang và hai ray đen mang đèn điểm rọi tranh.

### `alpha-phong-hoc-thiet-ke-do-hoa` — Phòng học thiết kế đồ họa (pano43)
- **Khối:** khoảng 9–13 × 8–11 m; H khoảng 2,9–3,3 m. Phòng rộng, bố trí xưởng vẽ mở: ở vách kính R/B thấy khoảng 8–12 giá vẽ gỗ, một số xếp dựa vách, một số mở thành nhóm, vài ghế/đôn và khung tranh dựng ngang trên nền. Tủ kính trưng bày góc cao ở F/R, mặt phẳng chiếu và bảng/đồng hồ đối diện ở F, máy chiếu trên trần; cửa gỗ gần góc L và nhiều tranh nhỏ đóng khung trên các vách trắng. Cửa kính dài tới gần sàn ở R, giữa phòng để trống thay vì xếp bàn học đồng loạt.
- **Mặt:** gạch xám vuông `#757470` có hộp ổ cắm âm và các vệt nắng rõ nét; tường `#C1C0BC`, trần ô `#9B9891`, đèn panel, cassette và quạt lồng nhỏ; gỗ giá vẽ màu mật và kính trong.

### `alpha-phong-lab-1` — Lab 1 (pano40)
- **Khối:** khoảng 13–17 × 8–10 m; H khoảng 2,9–3,4 m. F có các dãy bàn dài hai bên lối giữa, màn hình đen và ghế cam nhịp đều (hơn 20 trạm nhìn thấy, cuối dãy chồng hình); sát R là vách kính/cửa kính về hành lang. Ở B là bảng kính khổ lớn cắt góc, máng dài, đồng hồ tròn trên cao và TV treo lệch sang phải; L là hốc bàn giáo viên đơn với ghế đỏ, quạt tường và ổ điện. F/L có dải kính ngoài có rèm cuốn.
- **Mặt:** sàn vuông xám nâu bóng `#817C76`; tường trắng ấm `#BAB6AF`, bảng xanh ghi `#A9AAA5`; trần phẳng `#A3A29D` có dải đèn âm trắng ấm gãy chéo nhau, điểm đèn nhỏ và đường gió kín.

## Beta

### `beta-sanh-trong-dong` — Sảnh trống đồng (pano54)
- **Khối:** khoang cửa vào khoảng 14–19 × 8–12 m; H khoảng 3,3–4 m theo cửa kính và trụ cam. F: một trống đồng chân loe, thân nâu xỉn có gờ ngang, mặt rộng khoảng 0,9–1,2 m; cao khoảng 0,8–1 m, đặt trên bục vuông đá đỏ hồng H khoảng 0,2–0,3 m. Hai trụ hộp cam bóng hai bên trục; sau trống là hàng cột tròn trắng và khoảng mở sang sảnh lớn pano55. R/B có cửa kính không khung cao, cửa mở đôi và thảm đỏ, nối thẳng ra sân; một quầy thấp màu gỗ/cam ở bên, không có hàng ghế chiếm lối.
- **Mặt:** dải đá đỏ bóng `#7C422E` từ cửa tới trống, viền hạt xám chuyển sang gạch xám sáng `#878681`; cột cam trong bóng `#803B01`, kính trong. Trần `#929491` khoét các hõm bo tròn lớn hắt vàng, điểm đèn tròn nhỏ khắp chỗ chờ.

### `beta-sanh-chinh` — Thông tầng Beta (pano55)
- **Khối:** lõi khoảng 25–32 × 24–30 m theo nhịp cột/cửa; khoảng 13–17 m tới mái lấy sáng; hành lang dưới ban công khoảng 3–3,6 m. F nhìn ngược về trống đồng; B là hoa bàn cờ đen-trắng hình thoi ở giữa sân rộng, các nét sân mảnh chạy qua gạch; hầu như trống, chỉ vài khối băng ghế xanh/ki-ốt xa. R/B/L có ba tầng hành lang nối liên tục trên tầng sảnh, lan can má trắng, mép gỗ mảnh; khoảng giữa mỗi mặt uốn vồng/vát, trụ tròn trắng nhịp đều. Tầng dưới gồm cửa kính xanh ghi và cầu thang ở các khoang; U là mái kính lớn kẻ ô chữ nhật, các thanh ngang ngả vàng.
- **Mặt:** gạch đá bóng màu `#988E84`, dải cửa vào đỏ gạch `#AC5A2A`, cột và thành tầng sáng `#E2E2E0`; đá bậc viền hơi vàng. Ánh sáng từ giếng trời chiếm chủ đạo, dưới ban công dùng đèn âm ô/tròn.

### `beta-phong-hoc-dien-hinh` — Phòng học Beta (pano53)
- **Khối:** khoảng 8,5–11 × 7–9 m; H khoảng 2,8–3,2 m. Cửa kính dài F/R, chia thành các nhịp lớn có rèm cuốn xám và cây xanh ngoài cửa. Dãy bàn chữ nhật trắng chân thép, lưng ghế cam, khoảng 4–5 hàng thấy rõ, mỗi hàng chia cụm để có lối dọc. R có màn hình đen rộng và bàn giáo viên với ghế xoay đỏ; B là kính viết với máng chạy qua phần vát, đồng hồ góc cao; L có cửa đôi xám đậm ô kính đứng và thùng rác nhỏ.
- **Mặt:** gạch vuông kem ghi `#958B82`, tường trắng ghi `#A3A4A6`; trần ô vàng ghi `#87867C` có panel chữ nhật, cassette/quạt lồng và hộp loa đen.

### `beta-blackbox` — Phòng Blackbox (pano52)
- **Khối:** sàn diễn/phòng tập khoảng 12–16 × 9–13 m, H khoảng 3,2–4 m. Lòng phòng trống, không thấy dãy ghế, bục sân khấu hay bàn cố định. R/B/L rèm đen xếp ly rủ sát nền theo ray gần trần; góc tường đen có cột hộp nổi, chừa khe rèm thấp ở vài điểm. F có mảng phản chiếu toàn thân lớn ở cuối xa (sàn sáng phản vào mặt đứng), viền khung tối. Không thấy mặt kính ra ngoài; tránh bố trí cửa sổ giả trong phối cảnh.
- **Mặt:** sàn gỗ bóng xương cá `#C47728`, rèm tối `#363732`, trần lưới đen trong ánh ấm `#4C3F36` với dây/ống lộ rõ. Đèn chấm rọi theo dãy, vài cassette/gió hồi vuông ngả cam, một dải xanh mảnh trên đầu rèm.

## Delta

### `delta-sanh-chinh` — Thông tầng Delta (pano62)
- **Khối:** khoảng 25–32 × 24–32 m ở lòng sảnh, H khoảng 13–17 m tới mái kính; dưới sàn tầng khoảng 3–3,7 m. B là cửa kính chính với hai hộp chữa cháy đỏ ở trụ và khối quầy vàng thấp bên trái, B đối xứng gần hết sảnh; F/R/L tỏa thành hành lang có các cửa gỗ/kính và bảng thông tin. Sàn không có dãy bàn ghế, chỉ kẻ vạch sân xanh đậm. Khoảng ba lớp lan can thẳng, bẻ góc, bản trắng dày chạy quanh khoảng rỗng; ở đáy mép tầng còn thấy ống tuyến đỏ, ray đèn. U là giếng kính ô vuông, khung chữ nhật lồng nhau và dải cây xanh sát mép cao.
- **Mặt:** đá vân lớn bóng, đá hạt ngà-nâu `#BFB3AB`/`#C9B9A8`, cột/tường `#CED0D4`, dầm lan can sáng `#CBCBCB`, ánh sáng lọc qua mái và các điểm đèn nhỏ dưới hành lang.

### `delta-thu-vien` — Thư viện, tầng dưới chân thang (pano63)
- **Khối:** vùng sàn nhìn thấy khoảng 24–34 × 19–26 m; H theo nhịp trần khoảng 3,1–3,8 m ngoài vùng thang. L có thang tối đi thẳng lên với lan can kính và sàn mở ở đỉnh; lối F chạy qua các dãy bàn xa. R có hai đảo bàn dài với khoảng 4–6 ghế nhẹ mỗi đảo ở nhịp gần trụ trắng; B là bàn đọc/tra cứu nhóm có ghế trắng xen cam, hàng kệ/kiosk thấp và tủ kính cao phía sau. Giữ một lối rộng trước thang, không dựng vách chia phòng ở mép thang; ngoài rìa có cửa rộng lọc ánh sáng.
- **Mặt:** ván giả gỗ bản hẹp bóng `#AD7340`, cột tường trắng ghi `#989A97`, trần lộ dầm/ống xám nâu `#746656`, ống chữa cháy đỏ, khay cáp kim loại, cassette trắng và lưới đèn chữ nhật treo sát dầm.

### `delta-thu-vien-pano64` — Thư viện, cạnh khoảng thông tầng (pano64)
- **Khối:** nhịp sàn quanh khoảng rỗng thấy khoảng 22–30 × 17–23 m; H tới dầm khoảng 3,1–3,8 m. F/R là cụm hai mặt kệ cao trắng chân cam bao góc, xen một dải bàn bar quay vào vách kính, khoảng 10–15 ghế cao trắng xếp liền nhau; kệ có biển khu số **3**, **5**. L là khoảng rỗng nhiều cạnh, lan can kính trong tay vịn thép, thấp hơn là tầng khác và một dải xanh sát cửa ngoài; qua B còn thấy các bàn đọc rời. Cửa kính chạy dài ở L/B, nhiều ô ngang và màn cuốn.
- **Mặt:** ván hẹp nâu ấm bóng `#8C5323`, vách kính ngả xanh `#ABBDAD`, trần lộ dầm xám bóng đổ `#5A5044`/`#625D50`; đèn panel lưới, ống đỏ và cassette nối ống trắng uốn nổi.

### `delta-thu-vien-pano65` — Thư viện, vùng bàn đọc (pano65)
- **Khối:** khu đọc nhìn thấy khoảng 21–30 × 13–19 m, H khoảng 3,1–3,8 m. B là cửa kính đôi dẫn ra chỗ có cây; tường R/L đặt kệ sách cao nhiều ngăn, chân và mép kệ điểm cam, có cụm thang gỗ/cam áp kệ. Bàn dài mặt nâu xám khung hộp trắng ở 3–4 dãy, mỗi bàn khoảng 4–6 ghế nhựa trắng mỗi mép dài; chừa lối dọc rộng ở F và đường ngang trước cửa B. Cửa sổ ngang nhiều nhịp sát bàn đọc, có rèm cuốn.
- **Mặt:** ván nâu `#7A4722`, vách/cột xám sáng và kính `#8F9797`, dầm & ống gió `#62594F`/`#7A7A72`. Đèn chữ nhật lưới trắng, dẫn ống đỏ thẳng qua các ô dầm và trần xám để lộ đường điện.

### `delta-phong-hoc-dien-hinh` — Phòng học Delta (pano59)
- **Khối:** khoảng 9–11 × 7,5–9,5 m; H khoảng 3–3,4 m. F là bảng kính đôi hai bên màn hình đen cố định, đồng hồ ở giữa, bàn giáo viên và ghế xoay thấp bên trái; R cửa gỗ có ô kính dài; B tường trống; kính ngoài nhìn ra tòa khác ở L/F, rèm cuốn hạ một phần. Thấy khoảng 4–5 dãy bàn dài mặt trắng, chân xám, ghế cam và ít ghế đen; giữ lối dọc xuyên hai cụm, khoảng giảng trống trước bảng.
- **Mặt:** gạch vuông be ghi `#A09289`, vách `#ABACA7`, chân tường nẹp nâu, trần dầm/ống để lộ `#66665C` trong bóng. Panel treo dưới dầm, quạt nhỏ và cassette trung tâm với ống luồn nổi.

### `delta-trung-tam-khoi-nghiep-nghien-cuu` — Trung tâm khởi nghiệp & nghiên cứu (pano67)
- **Khối:** góc chờ thấy khoảng 7–9 × 5–7 m, H khoảng 3–3,4 m; phòng làm việc nhìn xuyên kính nhưng không đo được toàn bộ. F là hai sofa đen dài đối diện quanh một bàn thấp trắng có đồ trang trí, thêm một sofa/ghế tương tự ở L. B dựng mặt kính góc có họa tiết sọc mờ, cửa kính toàn chiều cao, phía trong có quầy/bàn đảo và cụm ghế làm việc. L có tủ thấp dài gỗ-trắng, hàng cửa sổ ngoài sát bàn làm việc; R là vách trắng lớn trống, thùng đỏ nhỏ áp chân.
- **Mặt:** sàn gạch be `#AA9E90`, vách `#AAAAA2`, ghế da than `#616362`; trần lộ dầm `#7E7F77`, ống cứu hỏa đỏ, hai loại đèn panel và gió cassette.

### `delta-phong-thi-nhiem-doi-moi-sang-tao-sap` — Phòng thí nghiệm SAP (pano61)
- **Khối:** phòng mở khoảng 17–23 × 12–16 m; H khoảng 3,1–3,7 m. F có dãy bàn họp dài trắng, ít nhất 6 ghế lưng lưới đen; R/B có khoảng 4–6 cụm bench/đảo mặt trắng với ghế xoay đen, máy tính rải trên mặt; L thêm cụm bàn nhỏ và kệ nhiều tầng. Xa ở B thấy bảng trắng đứng và tấm ngăn cam; cụm cột vuông và kính ngoài liên tục hai hướng, hạ rèm cuốn xám trên phần kính cao. Không xếp thành lớp học cố định, giữ đường xuyên giữa các đảo.
- **Mặt:** sàn ô vuông be `#9A8D84`, vách/kính lạnh `#C0C7CD`, trần xám `#A19D99` với dầm, khay cáp và ống đỏ chạy xuyên khu, cassette dày nhô dưới dầm và panel chữ nhật.

### `delta-phong-hoc-nhac-cu-dan-toc` — Phòng nhạc cụ dân tộc (pano60)
- **Khối:** khoảng 8–11 × 7–9 m; H khoảng 2,9–3,4 m. F/R ghế cam và vài ghế đỏ (khoảng 16–22 chỗ), xếp ba đến bốn dải lỏng, vài cụm quay chéo thay vì dãy bàn học. Khoảng 5–8 đàn tranh/đàn dáng dài bằng gỗ sáng, hàng ngựa đàn nổi, đặt trên chân chữ X hướng về phía B; gần cửa sổ còn thấy 1–2 nhạc cụ thân tròn dựng đứng. B/L có màn hình đen lớn và bảng trắng ghi khuông/nhạc, đồng hồ bên trên; cửa gỗ F, góc kính R chia nhiều ô với rèm xám.
- **Mặt:** gạch be vuông `#99897A`, vách `#A89C8F` trong bóng, nẹp gỗ `#965536`, trần dầm `#74746A`, đèn panel, ống nổi, quạt tròn nhỏ và cassette.

## Epsilon

### `epsilon-sanh-chinh` — Sảnh chính Epsilon (pano72)
- **Khối:** dải sảnh khoảng 10–14 × 20–28 m; H khoảng 3–3,6 m. R là cửa kính hai cánh mở ra sân trên thảm đỏ, hai bên kính gãy góc khung xám, nhìn rõ xe điện cam ngoài cửa. B/L là trục đi dài có tường/trụ trắng và quầy vàng nhỏ áp một bên, cửa kính sáng ở đầu đối diện; F/L là hai pa-nô lớn cam-trắng (cảnh F ghi **CÔNG NGHỆ Ô TÔ SỐ**). Không có cụm ghế. Trần có nhiều thanh treo song song, xếp theo đường đi, không làm thành một hốc trần kín.
- **Mặt:** gạch đá anthracite `#6C7172` xen khối vuông ghi sáng, thảm đỏ `#D95442`, tường trắng lạnh `#C5CACB`; trần bê tông/ống lộ `#68615B` có các thanh cam, ghi, trắng và nhiều đèn ống thẳng.

### `epsilon-phong-hoc-dien-hinh` — Phòng học Epsilon (pano71)
- **Khối:** khoảng 9–12 × 7–9 m; H khoảng 3–3,4 m. F có bộ ba bảng kính–TV đen–bảng kính trên trục, đồng hồ tròn, bàn và ghế xoay giáo viên; R cửa gỗ đơn có tay nắm dài; L có một dải cửa sổ ba ô với rèm cuốn. Khoảng 5–6 dãy bàn dài mặt trắng, chân thép ghi, vách lửng đen; ghế cam xen đen. Lối dọc chia hai cụm, chừa đường ngang tới bảng, B để trắng không có tủ lớn.
- **Mặt:** gạch sáng ghi `#8D8C8A`, vách `#9C9B99` dưới bóng; trần dầm/đường ống hơi lục `#545548` với panel trắng treo thấp, cassette giữa ô dầm và quạt nhỏ.

### `epsilon-phong-dien-an-bo-mon-luat` — Phòng diễn án Luật (pano70)
- **Khối:** khoảng 10–12 × 8–10 m, H khoảng 3–3,5 m. Đảo trục chức năng: R là vách gỗ dựng cao gắn quốc huy đỏ-vàng, trước là bàn xử án gỗ dài có khoảng ba ghế, bảng tên nền đỏ — không đặt ở trước TV. Bàn đôi trắng và ghế cam chia hai khối F/B, một số bàn có biển tên vai diễn xanh/đỏ. Một bục/bàn gỗ thấp rời gần L ghi **BỤC KHAI BÁO**; L còn có TV đen giữa hai mảng bảng kính, đồng hồ và cửa gỗ đôi. B có cụm cửa sổ ngang với rèm cuốn.
- **Mặt:** sàn gạch `#8F8F8F`, tường trắng lạnh ngả xám, vách chủ tọa `#7A4325`, quốc huy vàng nhạt `#C1BA89` ở vùng phản sáng; trần lộ dầm `#70716D`, panel lưới trắng và cassette gần trung tâm.

## Gamma

### `gamma-sanh-chinh` — Thông tầng Gamma (pano77)
- **Khối:** khoảng 23–31 × 22–30 m lòng sảnh, H khoảng 12–16 m tới mái và 3–3,7 m dưới hành lang. Tầng trệt mở thành nhiều nhịp kính sau cột tròn trắng; L có cửa ra ánh sáng sân, R có cụm standee xanh **TEACHERVERSE** tại thời điểm chụp, không phải vách cố định. Trên là khoảng ba tầng ban công chạy vòng; mỗi cạnh sảnh chia góc bẻ cong vào giếng trời, mép tay vịn nâu mảnh, logo **TRƯỜNG PHỔ THÔNG FPT** trên mép tầng. U là mái chữ nhật kẻ lưới, khoảng rìa quanh mái có các nhịp bo cong tương ứng bên dưới; không có dãy bàn ghế cố định.
- **Mặt:** đặc trưng nhất là hoa lát gạch bóng nhiều vòng lục giác/sao, nền vàng be `#B39368`, mảng hình thoi gạch đỏ `#904316`, vạch sân tối mảnh chạy qua họa tiết; cột/thành tầng `#AFB1B0`, khung tối `#454748`. Ánh sáng mái và đèn âm dưới mép sàn.

### `gamma-hoi-truong` — Hội trường, phía trước (pano75)
- **Khối:** cùng phòng với pano229; toàn vùng nhìn thấy khoảng 24–30 × 29–39 m, mép trần khoảng 3,6–4,4 m và lòng trần giật cấp khoảng 4,2–5 m theo chiều cao cửa/bục. F là sân khấu thấp H khoảng 0,35–0,6 m, cạnh trước gỗ vát/nhiều bậc rộng, màn đen chữ nhật lớn viền hai pa-nô đứng trắng/cam; loa đen treo hai bên. Phía trước có nhiều hàng ghế rời lưng oval bọc cam chân inox ở hai khối lớn, khoảng 7–10 hàng thấy được, lối giữa chạy thẳng; ghế học dạng băng vàng/đen bắt đầu sâu phía B/L. R có các ô cửa kính ngang khung đen và cửa đôi, F/L có hàng cửa sổ với rèm.
- **Mặt:** gạch vuông bóng be xám `#93887C`, tường ghi sáng `#9EA4A0`; trần hốc chữ nhật nhiều viền, hắt cam ấm `#BF9072`, đèn vuông trắng, chấm nhỏ theo hàng và cassette vuông.

### `gamma-hoi-truong-pano229` — Hội trường, phía khán giả (pano229)
- **Khối:** vùng ghế băng quan sát sâu khoảng 13–18 m trong cùng phòng, H khoảng 3,6–5 m theo lớp giật cấp. F nhìn qua ghế màu vàng/xám tới dãy ghế cam và sân khấu phía xa, nên không nhân đôi sân khấu. Hậu khu băng học gồm khoảng 8–12 hàng nhiều đoạn, chân khung thép đen bắt thành cụm, dựa lưng vàng mù tạt, giỏ lưới và mặt bàn/giá chạy ngang; để ít nhất hai lối dọc và một lối cắt ngang, không phủ kín mặt sàn. R có các ô kính trong cao trên vách và cửa đôi, B là cụm cửa gỗ nhạt cuối phòng, L có kính dài bên hông và loa gắn cao.
- **Mặt:** gạch vuông sáng ngả `#837F73` trong bóng, panel gỗ sáng `#DAB288`, lưng ghế vàng ánh `#9B6E34`; trần lòng phẳng `#9E9A8F`, đèn vuông theo cặp, viền LED hắt, cassette ở hai phía.

## Khu dịch vụ

### `khu-dich-vu` — Twitter Bean Coffee (pano92)
- **Khối:** khoảng 13–17 × 9–12 m; H khoảng 3,1–3,7 m. F có bàn bar trắng chạy dọc mặt kính và dãy ghế cao; gần máy là một sofa nâu da uốn dài quanh trục giữa, hai bàn tròn gỗ nhỏ trên chân trụ đen. R/B là quầy gỗ góc chữ L, máy pha, menu đỏ-cam treo cao, một tủ bánh kính và một dãy ô kệ gỗ sáng; sau quầy là cửa/tường màu mật ong. L là bộ cửa kính đôi khung/ốp cam mở sang căng tin, kề tủ trắng và quạt đứng; giữ kính nhìn xuyên ra hàng cột và cây.
- **Mặt:** gạch sáng vuông `#A29F96`, gỗ/quầy cam từng khoang `#CD6903`, trần tối dập kết cấu `#595A5C` có ray spot đen và ít nhất hai chụp/đảo đèn treo lớn hình oval không đều, tâm nâu đậm và viền vàng sáng.

### `dich-vu-atm` — ATM TPBank, góc từ sân (pano81)
- **Khối:** ki-ốt độc lập nhìn từ F, khoảng 4,8–6 × 3–4 m ngoài bì theo cửa kính; H trong khoảng 2,5–2,9 m, đỉnh biển khoảng 3–3,4 m. Mặt đứng kính liền chia ô, hai cánh giữa với tay nắm đứng; trụ ốp trắng, bậc/đế gạch đen, mái phẳng và biển **TPBank / Vì chúng tôi hiểu bạn** nền tím có dải tam giác cam. Qua kính thấy một đôn tím, ghế/đôn trắng, chân máy và bảng đứng, bình đỏ; một ghế đá dài nằm ngoài, bên trái ki-ốt. Không có camera bên trong để đếm máy, đo chiều sâu chính xác hoặc đọc đầy đủ thiết bị phía sau.
- **Mặt:** lát gạch xám vàng ngoài ki-ốt `#706452`, nền trong nhìn qua kính `#868A82`, tím biển dưới nắng `#8E7888`, vách trắng xám `#96978B`. Kính có dải decal tím-cam và thấy đèn ống trắng trong ki-ốt; xung quanh là đường nhựa, bó vỉa và bồn cây.

### `can-tin-1` — Căn tin 1 (pano82)
- **Khối:** nhà ăn bán mở nhiều nhịp, phần thấy khoảng 30–40 × 36–48 m; H mép 4–5 m, đỉnh mái khoảng 6–8 m theo nhịp cột và quầy. F có sạp **An Việt** đỏ, B/L các cụm biển hàng ăn cam/nhiều màu; khu giữa là lưới bàn mặt trắng chữ nhật dài, ghế nhựa có khe, chân thép. Dải gần F/B chủ yếu ghế vàng, R là nhiều dãy xanh dương và xa L nhiều dãy cam. Có ít nhất ba cụm lớn, khoảng 4–8 dãy/cụm trong vùng thấy, nhiều dãy cắt khỏi ảnh; ghế xếp đối nhau hai cạnh dài, chừa trục chính lát sọc tối. Tường bên mở thấp nhìn ra cây, phía trên có nan chớp xám.
- **Mặt:** gạch trắng ghi bóng `#A0A1A3`, nẹp sàn tối, cột thép hộp ốp cam dọc nhịp, vách lam bóng `#645849`; mái tôn bạc `#9B9A96` lộ vì kèo tối `#3A3934`, nhiều đèn rọi trắng nhỏ và quạt cánh dài.

### `dich-vu-sieu-thi` — Siêu thị (pano91)
- **Khối:** khoảng 15–20 × 17–25 m trong phần nhìn thấy; phần trần ô thấp H khoảng 2,8–3,3 m, giữa có nhịp mở nhìn lên mái giàn cao hơn (~5–6 m). Khoảng 5–8 đường gondola chủ yếu song song, kệ 4–6 tầng, chồng kín gói hàng đủ màu, mép nẹp xanh; góc F là kệ đầu dãy nhiều tầng, B là kệ dài hai mặt phủ hàng vàng/đỏ, L có chồng giỏ nhựa xanh và lối song song. R ở xa là quầy nhỏ/trạm thanh toán và màn hình cao gần cửa, không có chỗ ngồi. Giữ lối 1,1–1,7 m để thấy các đường dẫn xuyên.
- **Mặt:** gạch ghi sáng lát chéo `#9D9E99`, tường trắng `#A9AAA7`, trần ô xám `#8D8E88` xen phần kết cấu mái; đèn LED vuông bố trí đều và quạt ba cánh xanh bạc hà.

### `dich-vu-hair-salon-nails` — Hair Salon & Nails (pano85)
- **Khối:** khoảng 6–8 × 8–11 m; H khoảng 2,8–3,2 m. Vừa cửa là ghế đen và bàn bên tròn có lọ hoa; kệ gỗ hai mặt khoảng 4–5 tầng nằm dọc gần giữa, nhiều chai tím/trắng và hộp nhỏ. R là dãy bàn gỗ thấp dài có gương ngang lớn viền vàng, 4–6 ghế/đôn, sau đó thêm một gương đứng và ghế làm tóc da đen; F có thêm vài ghế đen kiểu salon sát vách kính. B/L là cửa kính khung đen có tấm dán mờ phần dưới, kính trong trên nhìn ra dãy cột cam và chỗ ăn, không phải cửa sổ trực tiếp ra vườn.
- **Mặt:** sàn vân gỗ nâu `#8B674E`, tường/trần trắng trong bóng `#AEAFA9`/`#BABBBA`, gỗ quầy `#875013`; một số đèn chao nhỏ thả vàng, LED hắt viền, đèn ống trắng trên trần phẳng.

### `highlands` — Highlands Coffee, quầy mở (pano86)
- **Khối:** mặt quầy rộng khoảng 4,5–6 m, hốc sâu khoảng 2,5–4 m nhìn từ lối ăn; không thấy hết phần pha chế. H hốc quầy khoảng 2,6–3,2 m, dưới mái chung H mép khoảng 4,5–5,5 m. F/L cùng một quầy hướng ra lối, mặt gỗ vàng in hình/chữ cà phê, tủ cốc và menu sáng hình chữ nhật, logo **HIGHLANDS COFFEE** tròn đỏ ở mảng ốp than phía trên. R là khoảng ngồi chung theo dãy cột cam, bàn trắng nhiều cụm ghế đỏ, ít nhất 4–6 dãy thấy được; B có cửa mở nhìn ra cây, thảm xanh trước mép quầy, cụm máy bán hàng/tủ đứng ngoài.
- **Mặt:** gạch sàn sáng `#B0B1AC` có vạch tối to chạy gấp khúc, nan chớp xám `#9FA199`, cột cam cháy `#B85509`, mái tôn/kèo sáng `#A4A5A0`, đèn treo và quạt nhiều cánh cỡ lớn. Vách quầy ở L/F không bít sảnh hoặc dãy nhìn ra cây.

### `dich-vu-phong-y-te` — Khu y tế, góc ngoài (pano88)
- **Khối:** camera ở ngoài; mặt chính nhìn ở R cho dãy một tầng khoảng 14–20 m ngang trong ảnh, cửa khoảng 2,1 m và đỉnh đầu hồi khoảng 3,8–4,8 m. Hiên gạch xám đậm dẫn thẳng qua hai bồn cây tới cửa kính khung đen, cửa sổ cao ở hai bên. Mái đầu hồi tôn xám, đua qua mặt đứng; chân mái khuất bớt bởi cây. Vạch sơn trắng trên đường gạch đan, khoảng sân rộng và đèn trụ ngoài trời; không thể thấy giường, bố cục bên trong hay trần phòng từ góc này (xem pano89 và pano90).
- **Mặt:** gạch sân nâu vàng `#B3956D`, hiên `#515252`, vách dưới ghi ngà `#5E6157` trong bóng, mảng ốp dọc đỏ gạch tối `#542D1C`; chân tường trơn, khung kính đen.

### `dich-vu-phong-y-te-pano89` — Khu y tế, sảnh tiếp nhận (pano89)
- **Khối:** vùng chờ khoảng 7–10 × 6–8 m; H khoảng 2,8–3,2 m. F có quầy gỗ thấp góc vát trước kính quây in logo và chữ **PHÒNG Y TẾ**, một máy lọc nước cạnh trái, cửa phòng gỗ ở lối bên trái và một băng cáng/giường inox sát vách. R/B có hàng 6–8 ghế gỗ lưng vuông/đệm nâu sát tường, bên trên treo bảng sơ đồ đỏ trắng; cạnh đó có cửa sổ và cân nhỏ sát chân. L là các cánh cửa kính cao khung xám đậm nhìn ra sân cây, thêm thùng xanh cạnh bước vào.
- **Mặt:** gạch vuông bóng `#9A9BA0`, vách trắng trong bóng `#9A8E8B`, quầy vân gỗ vàng `#BD9A73`; trần trắng trong vùng `#878787`, bậc trần nhẹ có viền sáng và đèn âm chữ lưới, cassette vuông.

### `dich-vu-phong-y-te-pano90` — Khu y tế, phòng chăm sóc (pano90)
- **Khối:** khoảng 6–8 × 5–7 m; H khoảng 2,7–3,1 m. L là hai giường bệnh khung trắng xanh có bánh xe, đệm trắng, mỗi giường cạnh rèm xanh nhạt treo ray cong chữ U; có thanh inox và một xe/giá truyền dịch. F/R quanh quầy kính mờ có khoảng ba ghế chờ lưng đỏ, một xe dụng cụ inox, tủ thuốc kính, bình oxy xanh; B có cửa gỗ và thêm tủ kính cạnh chậu rửa trắng chân đứng. Có hai bàn làm việc nhỏ rìa trái/phải, màn hình/ghế và đôn tròn; cửa kính liền với khu tiếp nhận cho mượn sáng, không thấy mặt kính ngoài trực tiếp từ phía hai giường.
- **Mặt:** gạch ghi trắng bóng `#97989C`, tường `#B2B3B7`, rèm xanh `#7F99A8`, trần `#949599` có đèn chấm đều, cassette và ray rèm mảnh trắng uốn quanh giường.

### `dich-vu-phong-thien` — Phòng thiền (pano87)
- **Khối:** khoảng 14–19 × 8–11 m; H khoảng 2,8–3,2 m. F: vách lưới mắt vuông giấy/kính mờ khung gỗ kiểu shoji, bình phong gấp ba cánh đứng ở góc và một phản gỗ mặt đen dài thấp. R là hốc cửa/vách caro khung nâu và kệ âm; B có băng ghế gỗ thấp tựa sát mảng tường trơn, L có tủ gỗ thấp, cửa kính dọc mở ra cây và các cửa sổ có rèm sáo gỗ. Chừa giữa phòng trống hoàn toàn; không thêm bàn học, màn hình hoặc ghế rời. Thấy mảng vách dựng nếp nhẹ phát sáng theo từng trụ ở B.
- **Mặt:** sàn gỗ/vân gỗ rõ bản hẹp `#968476`, vách xám trắng `#9FA5A7`, lưới gỗ `#99703C`; trần `#8E8D88` với hốc lệch hình chữ nhật, viền LED lạnh, đèn điểm tròn và cassette.

### `can-tin-2` — Căn tin 2 (pano84)
- **Khối:** vùng nhà ăn bán mở thấy khoảng 30–42 × 36–50 m; H mép khoảng 4–5,5 m, đỉnh khoảng 6–8 m. F/R nhìn về cụm quầy cam và bảng nền đen viền vàng (cụm quầy lùi khỏi hàng cột); chính giữa là đảo bàn trắng ghế vàng, L hai dãy dài ghế xanh dương song song sát mép mở nhìn ra cây. Các dãy cam nằm xa hơn một nhịp, nhiều dãy liên tục khoảng 6–12 ghế mỗi cạnh ở phần gần, cuối khu không đếm được. Trục dài tối rõ rệt chạy thẳng về đầu xa ở B, các nhịp cột cam chia lối ngang và kề vách louver.
- **Mặt:** gạch ghi bóng và sọc tối `#63625F`, vách/kèo xám bạc `#9E9994`/`#3C3B39`, cột cam trong bóng `#8C4B09`, mái tôn hai dốc lộ vì kèo tam giác và đèn chấm treo, quạt cánh lớn ở vùng trống trần.

## Ký túc xá

### `ktx-khu-giat-la` — Khu giặt là, góc ở sân (pano111)

- **Trong game:** kiểm tra được hiên giặt từ ngoài DOM E, ngoài bản dựng phòng riêng sẵn có. Hốc máy ở phía trái cửa đầu hồi tây, rộng khoảng 3,6 m; tầng dưới mở theo ảnh. Độ chính xác vị trí phụ thuộc đối chiếu đầu hồi do XML không có GPS. [Ảnh FOV 90°](../docs/screenshots/audit/ktx-khu-giat-la.png).
- **Khối:** F thấy hốc giặt mở về sân, ngang khoảng 6–8 m, độ sâu hiên thấy khoảng 2–3 m, H đáy dầm khoảng 2,5–3 m. Chính giữa là **ba cột máy cửa tròn, mỗi cột hai máy xếp chồng** (6 cửa tròn inox), lắp phẳng giữa các tấm trắng, cạnh trái dán hướng dẫn xanh. Phía trên có biển dài **K·LAUNDRO / GIẶT SẤY TỰ ĐỘNG** nền đỏ kem. Ba bậc đá ghi thấp chạy cả ngang mặt, phía phải chừa hốc trắng không bày máy; cạnh là khung kính chớp xám và ốp tường cam cao. Không thấy đồ hay phòng kỹ thuật phía sau máy; không dựng thêm.
- **Mặt:** nền sân gạch interlock nâu xám `#615044`, bậc/hiên ghi `#5F5C51`, tường tầng trên cam `#D17037`, khung kính tối, mặt máy inox phản mờ. Đèn chấm nhỏ dưới hiên; hai hướng R/B là bãi cỏ, tòa ký túc và lối giao nhau.

### `ktx-phong-4-giuong` — Phòng 4 giường (pano112)
- **Khối:** khoảng **3–3,6 × 3,8–4,3 m**; H khoảng **3–3,3 m**, căn theo cửa gỗ B và cửa kính F. Hai bên lối giữa, mỗi vách có **hai giường gác đơn trắng** (~2 × 0,9 m) chạy theo trục cửa–ban công; đủ bốn chỗ ngủ, **không có giường dưới**. Dưới mỗi gác là một bàn gỗ nâu với ghế cam, hai đợt kệ gỗ dài, tủ thép/trắng đứng hông, đèn bàn nhỏ; thang bậc trắng thẳng ở mặt lối và lan can thấp bo góc trên giường. Đáy gác khoảng 1,55–1,75 m trên nền theo bàn. B là cửa gỗ vàng đơn và thảm nhỏ; F là cửa kính cao ra ban công, ô kính chết trên, rèm vải vàng kéo sang hai mép và máy lạnh trên đỉnh.
- **Mặt:** gạch ô vuông sáng `#A3A49F`, tường trắng ghi `#CACCC8`, trần phẳng `#97989A` trong bóng, hai đèn tuýp đôi chạy dọc và quạt lồng tròn giữa lối, các thanh treo mảnh sát tường. Cửa mật ong `#A55603`, ván bàn/kệ `#7E6C5A`, ghế cam đỏ.

### `ktx-phong-6-giuong` — Phòng 6 giường (pano113)
- **Khối:** buồng ngủ thấy khoảng **3–3,7 × 4,4–5,7 m**; H khoảng 2,85–3,2 m. L là buồng ngủ dài: **ba giường tầng đôi trắng**, 2 khung nằm nối tiếp ở vách phải khi nhìn vào, 1 khung ở sau cụm tủ trái; đệm caro xanh và đệm sáng, thang thẳng cạnh lối, ô chứa chìm có khóa dưới giường thấp, hốc/vách rèm vàng nhạt ở đầu giường. Bên trái cửa vào là cụm tủ sắt trắng **3 cột × 2 tầng ngăn**, có khe gió và khóa; lối giữa thoáng tới cửa kính ban công khung than, rèm sọc be hai bên và máy lạnh trên. Camera đứng ở vùng đệm vệ sinh (khoảng 2,6–3,5 × 2,2–3 m trong phần thấy): R có hai bệ rửa tối tách nhau, gương chữ nhật, hai cửa khác nhau; cửa gỗ B trên cùng có lá chớp, bên khuất không nhìn thấy. Không thấy bàn học trong buồng này.
- **Mặt:** sàn khu ngủ ghi hơi lam `#7A7982`, tiền phòng gạch nhạt, tường `#ABACAC`, cửa gỗ mật ong `#8D5B06`. Trần `#777669` trong bóng, khu ngủ có đèn tuýp dài và quạt trần lồng, vùng rửa có đèn vuông nhỏ.

## Khu thể thao — không gian dưới mái

Tên và slug võ đường bị đảo 1↔3 trong bộ ảnh ban đầu; dùng **scene ID/tên XML** để nhận diện, không đổi các đường dẫn cũ.

### `vo-duong-3` — Võ đường 1 (pano104)
- **Khối:** sàn tập bán ngoài trời khoảng 19–26 × 22–32 m trong phần thấy, H mép mái 3,5–4,5 m, đỉnh 4,5–5,5 m theo cửa/nhịp cột. Hai thảm lớn hồng đỏ hai bên lối thẳng lát đá/gạch, gần giữa từng thảm có vài ô lam-lục, thảm ráp răng cưa. Cột thép tối đứng hai bên lối dọc; lối F/B thông thoáng ra đầu hồi. Trên tấm lam ngang ở R có logo môn võ tròn trên nền vàng, các biển người biểu diễn động tác chạy dọc mép; F có băng-rôn dài hình nền xanh. Không có bàn ghế trên sân; lam xám phần trên, phía dưới mở nhìn ra cây.
- **Mặt:** gạch lối đi `#856E61`, thảm `#AE3F60`, khung tối/lam `#878A82`; mái hai dốc tấm vuông xám `#7F6B64` nhìn ánh hồng từ sàn, xà ngang thẳng, các đèn trắng sáng treo trên nhịp.

### `vo-duong-2` — Võ đường 2 (pano103)
- **Khối:** một khoang thảm thấy khoảng 15–21 × 17–25 m, H mép tầm 3,2–4,1 m, phần chóp cao thêm khoảng 0,8–1,2 m. F ngay giữa có khe sân/cụm khung mở nối một mái xanh và mặt thảm xanh khác phía sau, tách bởi dải cỏ và lối mảnh. R/B/L là các cạnh thoáng, lan can thép đứng mảnh, cột hộp tối nhịp đều, lam kim loại ngang chỉ ở dải trên; băng ghế thanh dài chạy gần hết mép. Khoảng tập xanh để trống, chỉ thấy vài thiết bị/chỗ ngồi nhỏ ở vành ngoài, không đặt bàn vào thảm.
- **Mặt:** thảm ráp xanh dương `#014278`, dầm và lan can xám trong ánh xanh `#4D6A84`, mái tấm dải gấp xanh `#017430`, các gân hội tụ về đỉnh mái. Ánh sáng tự nhiên từ bốn cạnh, phía dưới lam giữ trong suốt.

### `vo-duong-1` — Võ đường 3 (pano102)
- **Khối:** thêm điểm nhìn lệch góc tại cụm võ đường mái xanh, khoang thấy khoảng 16–22 × 18–26 m, H mép khoảng 3,2–4,2 m, đỉnh khoảng 4,3–5,3 m. F/R nhìn xiên thấy cạnh của khung mái bên kia và dải phân cách cỏ/lát, không làm vách kín giữa hai khoang. B/L rõ bố cục băng ghế dài liên tục sát lan can, cứ mỗi nhịp có cột thép xám mảnh; thảm xanh lớn hầu như liền, chỉ có một ít vật nhỏ ở mép. Dãy cây ngoài lan can hiện suốt khoang trống dưới lam.
- **Mặt:** thảm ghép dương đậm `#044A7A`, lam/khung xám `#A8B1B8`, trần sóng xanh lá `#015F28`; hướng gân mái đổi theo mỗi dốc, bóng chạy theo nhịp, không có tường sơn xanh.

## Các sân ngoài trời

- **`pano96` / `pano94`, sân bóng 1/2:** lề xám quanh thảm sọc, vòng giữa và hai cung trước vùng cấm, khung trắng và lưới nghiêng có giằng. Sân 1 sát bãi xà; sân 2 nhìn sang phía DOM. Cụm hình trụ sáng gần sân 1 chưa rõ chức năng.
- **`pano97`, sân bóng 3–4:** hai thảm kề nhau, vùng cấm chữ nhật và cung ngoài; hai cầu môn quay lưng về đường lưới phân sân. Mặt xuống và Topview cùng thấy hai đầu lưới; lối qua không nằm dưới lưới. Công trường, cẩu và mặt đất trống ở các mặt trước/trái ghi lại một thời điểm, không phải bằng chứng hiện trạng.
- **`pano98`, bóng rổ/bóng chuyền:** ba sân xanh, hai hình thang và vòng giữa đỏ trên mỗi sân rổ, cột đỡ có giằng; sân bóng chuyền có vùng tấn công và lưới giữa hai cột.
- **`pano100`, Street Work Out:** mặt trái thấy lốp đặt nằm cạnh xà vàng thấp. Mặt sau sang sân 1 qua rìa cỏ, không dưới mái; mặt lên bị tán cây che một phần và mặt xuống có dải cỏ xanh đậm/sáng. Vị trí từng xà và bóng tán chưa đo chắc. [Tọa độ, mốc, sai số](layout.md#đăng-ký-360-khu-thể-thao).

## Tượng và cảnh quan đặt tượng

### `the-thinker` — The Thinker (pano30, L)
- Tượng nam ngồi khom trên tảng gồ, đầu cúi, một khuỷu bắt chéo xuống gối và nắm tay nâng dưới cằm, tay kia thõng trên đùi. Mặt người và khối ghế cùng một vật liệu nhìn như đồng đúc đen, bóng ở vai/đầu, đen `#111110` trong bóng kẽ. Thân tượng từ đỉnh đá cỡ **1,55–2 m**, khối đế đá xám `#808079` hình hộp cao cỡ **1–1,4 m** (chân đế khuất sau cây); bảng chữ đen bắt trên mặt trước. Bồn bụi xanh thấp ôm chân đế, quanh là đường bê tông dài chia sọc cỏ thẳng, không đặt trên bãi cỏ trơn.

### `four-wise-monkeys` — Four Wise Monkeys (pano18, L)
- **Chỉ thấy ba tượng trên ghế**, dù tên cảnh là Four Wise Monkeys. Từ trái sang phải khi đối diện: con ngồi vắt/khép chân, hai tay bịt tai; con giữa một chân thõng, cả hai tay che mắt; con phải nhỏ hơn, hai tay che miệng và hai chân gập trên ghế. Có khoảng trống ở đầu ghế phải và các miếng dấu chân trên cỏ trước ghế; không có tượng thứ tư trong các góc chụp. Đúc màu đồng xỉn `#2E281E` với điểm sáng nâu `#4C4023`; lưng/đệm ghế là thanh song ngang và chân thanh mảnh; ghế dài khoảng **1,7–2 m**, cao mặt ngồi **~0,45 m**, tổng cao tới đầu giữa **~0,85–1,1 m**. Bệ thực là ghế đặt trực tiếp trên cỏ, bia kim loại gắn trên đá thô màu `#6C655D` phía trái; sau là luống cây vàng và khung pergola trắng.

### `self-made-man` — Self Made Man (pano29, F)
- Nam cơ bắp đang trồi ra từ trụ đá vuông gồ ghề; thân trên và một chân gập nhô khỏi mặt đá. Tay phải (bên trái ảnh nhìn thẳng) giơ cao búa đầu chữ nhật, tay trái hạ thấp sát khối đá, người xoay/gập nhẹ. Kim loại bóng đồng nâu xám `#6F645A`/`#756E66`, đá xù cùng tông tối có rãnh đục dọc; phần tích hợp tượng + đá cỡ **2,7–3,6 m**, trên bệ đá trắng xám `#B7B4AE` cao khoảng **1,3–1,8 m**, mặt có bảng kim loại vàng ngang. Tổng cao khoảng **4–5,4 m** theo tỷ lệ bệ/biển và ảnh chụp từ sườn cỏ; không dùng khoảng cách mặt đất phẳng để đo qua dốc. Xếp đá bước chân rời lên dốc, hàng cây tháp sát đường, cây thấp leo một bên bệ.

### `vuon-coc-tien-si` — Vườn Cóc Tiến sĩ (pano31, L)
- Một cóc trắng ngà kiểu linh vật, đầu lớn dẹt nhô hai mắt đen bóng `#20201D`, nụ cười là nét cong mảnh, mũ tốt nghiệp phiến vuông màu kem cùng thân. Áo choàng dài, cà vạt đen, một tay xuôi hông và tay kia gập ôm vật trắng nhỏ có dải đen (hình giống văn bằng cuộn). Bề mặt nhẵn nhìn như đá/composite sơn trắng kem, vùng bóng `#7C7563`/`#777670`; không có căn cứ nhận diện vật liệu thật. Tượng cao khoảng **1,55–1,9 m**, đứng trên bệ vuông hai tầng thấp tổng **0,2–0,3 m**. Bệ giữa thảm sỏi xám vuông viền bê tông, có đèn rọi nhỏ ở rìa, chậu thấp và luống lá đỏ/vàng tiếp giáp khung trồng cây trắng.
