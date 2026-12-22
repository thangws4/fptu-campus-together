# Kiểm kê độ giống Campus Together — FPT Hòa Lạc

## Đọc bảng

- **79 cảnh** theo thứ tự [chỉ mục](../reference/index.json) và [XML của tour Đại học FPT](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/Tour360.xml): 32 điểm máy ở ngoài, 47 điểm dưới mái/trong nhà. Đếm theo ID XML, không đếm các hướng như cảnh riêng. Ba góc thư viện, hai góc hội trường, hai góc bảo tàng và hai góc y tế trong nhà dùng chung không gian tương ứng của game, không phải nhiều tòa/phòng độc lập.
- Điểm theo thứ tự **bố cục/vị trí · hình khối/kích thước · vật liệu/màu · đồ vật/chi tiết · cây cỏ**. `0` không dựng hoặc sai hoàn toàn; `1` mới thấy dấu hiệu; `2` còn khác lớn; `3` nhận ra với một số khác biệt rõ; `4` gần ở các mốc chính; `5` khớp ở mốc và tỷ lệ nhìn thấy. `–` không áp dụng (thí dụ phòng kín). Điểm là nhận xét qua ảnh, không phải đo địa chính hoặc độ chính xác pixel.
- **Trước → sau** so sánh khi mở audit và lần chụp lại; nơi không thấy thay đổi đáng kể giữ nguyên điểm. Ở năm cảnh thể thao, hàng giữa được chụp cùng máy đã hiệu chỉnh sau lượt sửa vạch/lưới cầu môn, trước lượt nắn nền và lưới phân sân; đánh giá lượt đầu còn dùng ảnh lưu trước khi dựng vạch/đạo cụ mới. Hiệu chỉnh camera chỉ là hiệu chỉnh phép đo. Ảnh ghép ba hàng có game trước/mới; hai hàng chỉ có pano và game hiện tại. Topview chỉ ghép bản sau vì camera trước khác bản nắn cuối.
- Mỗi ảnh ghép dùng **đủ sáu mặt** tại cùng tâm: bốn mặt ngang cách nhau 90°, một mặt thẳng lên và một mặt thẳng xuống; FOV ngang/dọc **90°**. Chụp game ở **12:00** bằng trình dựng thực tế, không HUD/nhân vật cho ảnh tĩnh. 19 mặt xuống và 29 mặt lên chưa có trong bản tải cũ lấy bổ sung từ đúng ô cube trong XML, không lấy ảnh từ một cảnh khác. Hàng trên là ảnh FPT, hàng dưới là game; hàng giữa nếu có là game trước. Ảnh trước được chụp trước khi yêu cầu sáu mặt, nên mặt thiếu có ghi rõ. `so cũ` = đã có ảnh ghép trước audit; `game cũ` = đã có ảnh game riêng, không tính là ảnh ghép. Cột chủ dùng để phân luồng khi kiểm kê; một số chủ đã kết thúc đợt sửa.
- XML cung cấp GPS cho **18 cảnh**; chiếu về [hệ mét OSM](../reference/layout.md#hệ-tọa-độ-và-nắn-ảnh) trước khi kiểm tra mốc. Hướng 0 của XML không phải bắc địa lý. Topview và một số góc flycam dùng nghiệm mốc thay GPS nếu nghiệm phù hợp hơn. Trong nhà căn bảng, kệ, giường, cột và cửa theo **trục cục bộ của phòng**. Mỗi tấm ghi XYZ (m), hướng mặt trước, phòng và ID. [Bảng giao hội thể thao](../reference/layout.md#đăng-ký-360-khu-thể-thao) ghi mốc, phương vị, vị trí cũ/mới và sai số. Các tư thế còn lại ở [`fidelity-audit-poses.mjs`](../tools/fidelity-audit-poses.mjs); chưa phải tất cả là nghiệm kiểm chứng ±3°.

## 79 cảnh và sai khác còn lại

| ID | Tour → nơi tương ứng trong game | Chủ khu | 5 điểm trước → sau | Ảnh audit / ảnh đã có | Sai khác còn thấy |
|---|---|---|---|---|---|
| 24 | Toàn cảnh ngoài → vành đường N16, Alpha, toàn campus | FrontPlaza / GroundAudit | 3·2·2·1·1 → 3·2·2·1·1 | [Audit](screenshots/audit/toan-canh-ben-ngoai.png) | Ngoài ranh chưa có khối đô thị xa và địa hình thi công; mảng trống rộng hơn ảnh. |
| 27 | Toàn cảnh phía trong → trục chính, Beta/Delta/Epsilon | GroundAudit | 4·3·2·2·1 → 4·3·2·2·1 | [Audit](screenshots/audit/toan-canh-ben-trong.png) | Khớp thứ tự khối, còn thiếu tán liên tục, mái xa và làng ở chân trời. |
| 28 | Topview → cả khuôn viên | GroundAudit và các chủ khu | 4·4·2·2·2 → 4·4·2·3·2 | [Audit](screenshots/audit/topview.png) · [so cũ nền](screenshots/ground-audit.png) | Đúng phần lớn footprint; mép mái nhỏ, cụm công trường và cây dày ngoài ranh vẫn khác. |
| 30 | The Thinker → sau cánh tây Alpha | — | 4·3·2·3·2 → 4·3·2·3·2 | [Audit](screenshots/audit/the-thinker.png) · [so cũ vị trí](screenshots/thinker-topview.png) | Sọc bê tông quá đều và ít ố; nhà kính và hàng cây nền còn ít lớp. Vẫn đặt tượng sau cánh tây. |
| 15 | Đường 30m cao → trục và các nhánh Delta–Epsilon | GroundAudit | 4·3·2·2·2 → 4·3·2·2·2 | [Audit](screenshots/audit/duong-30m-tren-cao.png) | Các gờ, vách đường và độ rộng nhìn từ cao còn sai khác; thiếu tán phủ liền trên vỉa. |
| 16 | Đường 30m thấp → dải lát, lề đỗ và hàng đèn | GroundAudit | 3·3·2·3·2 → 3·3·2·3·2 | [Audit](screenshots/audit/duong-30m.png) · [so cũ nền](screenshots/ground-audit.png) | Độ đậm gạch/nếp lề và bóng tán khác rõ; chưa xác nhận đúng điểm máy trên trục. |
| 12 | Cổng soát vé xe → cổng nhà xe phía Alpha, **khác cổng chính N16** | FrontPlaza / GroundAudit | 3·3·2·2·2 → 3·3·2·2·2 | [Audit](screenshots/audit/cong-chinh.png) · [bãi xe hiện tại](screenshots/parking-vs-ref.png) | Góc mái/chòi và nền xám dưới tán còn khác, biển xanh/cây khuất một phần. |
| 19 | Hồ Sen → hồ có Đảo Cóc, nhìn qua Meta đến Alpha | LotusMeta | 4·4·2·3·2 → 4·4·2·3·2 | [Audit](screenshots/audit/ho-sen.png) · [so cũ](screenshots/meta-vs-pano.png) | Lá/vệt phản chiếu và tán đảo còn thưa hơn ảnh; không đổi ranh hồ theo góc nhìn đơn. |
| 11 | Cầu Meta → sàn gỗ cong trên vụng Hồ Sen | LotusMeta | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/cau-meta.png) · [so cũ](screenshots/meta-vs-pano.png) | Tán ở bờ trong, mép kè và độ sẫm mặt gỗ/xích chưa trùng ảnh. |
| 18 | Four Wise Monkeys → ghế và bia cạnh DOM A | FrogGarden | 3·3·2·3·2 → 3·3·2·3·2 | [Audit](screenshots/audit/four-wise-monkeys.png) · [so cũ](screenshots/frog-garden-vs-pano.png) | Mốc đầu hồi và ghế nhỏ dễ bị chắn ở góc đo; tán, lề lát và cây sau ghế khác. |
| 31 | Vườn Cóc Tiến sĩ → ô sỏi và giàn hoa cạnh DOM A | FrogGarden | 4·4·3·4·3 → 4·4·3·4·3 | [Audit](screenshots/audit/vuon-coc-tien-si.png) · [so cũ](screenshots/frog-garden-vs-pano.png) | Chậu, bậc thấp và tán gần máy chưa có đúng mật độ/độ sẫm. |
| 29 | Self Made Man → đồi Delta/Đồi Tùng | — | 4·3·2·3·3 → 4·3·2·3·3 | [Audit](screenshots/audit/self-made-man.png) | Phiến đá còn cạnh quá đều, sườn và tùng thiếu mảng cỏ khô, hình tượng/bệ chưa trùng. |
| 22 | **Hồ Thiên Nga** → hồ cạnh Đồi Tùng, khu Epsilon–Delta | LotusMeta / Wildlife | 3·3·2·1·2 → 3·3·3·4·2 | [Audit](screenshots/audit/ho-thien-nga.png) · [so cũ](screenshots/ho-thien-nga-vs-pano.png) | Đã có đài phun, bồn tròn và dải hoa; chữ FPTU đọc xuôi từ quảng trường. Cây ven kè, mái ươm và bãi xe chưa đủ dày. |
| 14 | Đồi Tùng → lối phiến đá/tùng gần tượng | — | 4·3·2·3·3 → 4·3·2·3·3 | [Audit](screenshots/audit/doi-tung.png) · [so cũ](screenshots/doi-tung-vs-pano.png) | Cỡ phiến và vệt cỏ giữa đá còn đều; chân tùng, chân trời và rìa hồ thiếu chiều sâu. |
| 13 | Đồi Thông → đầu hồ cạnh ký túc xá | LotusMeta | 4·4·3·3·3 → 4·4·3·3·3 | [Audit](screenshots/audit/doi-thong.png) · [so cũ](screenshots/doi-thong-vs-pano.png) | Nhận ra dốc và lối gạch; mật độ/cấu trúc tầng tán, cỏ và phản chiếu hồ vẫn khác. |
| 21 | **Hồ Súng** → hồ cạnh Đồi Thông và ký túc xá | LotusMeta | 4·3·2·3·2 → 4·3·2·3·3 | [Audit](screenshots/audit/ho-sung.png) · [so cũ](screenshots/ho-sung-vs-pano.png) | Hai hướng ven bờ và mái thấp nhận ra; vệt lá súng, kè nghiêng và vùng phản chiếu vẫn nhẹ. |
| 23 | Rừng Trúc → lối Gamma–Căng tin 2 | GroundAudit (nền) | 3·3·2·2·2 → 3·3·2·2·2 | [Audit](screenshots/audit/rung-truc.png) · [so cũ](screenshots/rung-truc-vs-pano.png) | Thiếu độ khép tán thành đường hầm, bóng kẻ và tương phản gạch cũ; nút rẽ chỉ ước lượng. |
| 50 | Ngoại thất Alpha → mái bậc và quảng trường | FrontPlaza (sân) | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/alpha.png) · [so cũ](screenshots/front-plaza-vs-pano.png) | Dải mặt xanh và hốc Alpha đã nhận được; ảnh có tán gần và địa vật xa chứa nhiều lớp hơn. |
| 48 | Sảnh Penrose → sảnh Alpha, hai cửa trái/phải | FrontPlaza | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/alpha-sanh-penrose.png) · [so cũ](screenshots/lobby-alpha-sanh-penrose-vs-pano.png) | Hoa lát gần hình thật; phản kính/sàn, độ rậm chậu và ánh vàng chụp tour còn khác. |
| 47 | Phòng tuyển sinh → quầy và chỗ đợi Alpha | — | 3·3·3·3·2 → 3·3·3·3·2 | [Audit](screenshots/audit/alpha-phong-tuyen-sinh.png) · [game cũ](screenshots/interiors/alpha-phong-tuyen-sinh.png) | Đảo quầy và logo có, còn khác góc kính, quy mô sofa và phản sáng các đảo trần. |
| 34 | Phòng dịch vụ sinh viên → quầy Student Service Alpha | — | 4·3·3·3·2 → 4·3·3·3·2 | [Audit](screenshots/audit/alpha-phong-dich-vu-sinh-vien.png) · [game cũ](screenshots/interiors/alpha-phong-dich-vu-sinh-vien.png) | Quầy cam và kính dễ thấy nhưng quầy cong, kiosk, hắt trần và thông tin góc trụ giản lược. |
| 42 | Phòng tâm lý → góc sofa và kính Alpha | — | 3·3·3·3·2 → 3·3·3·3·2 | [Audit](screenshots/audit/alpha-phong-tam-ly.png) · [game cũ](screenshots/interiors/alpha-phong-tam-ly.png) | Bố cục hai vùng kính gần đúng; trong ảnh có nhiều lớp kính, ghế/chậu và giấy nhắn hơn. |
| 33 | Khu trưng bày linh vật → hành lang tủ cóc Alpha | — | 4·3·3·3·– → 4·3·3·3·– | [Audit](screenshots/audit/alpha-khu-trung-bay-linh-vat.png) · [game cũ](screenshots/interiors/alpha-khu-trung-bay-linh-vat.png) | Sáng trong tủ, chiều sâu hành lang và số vật bày chưa bằng ảnh. |
| 46 | Bảo tàng, dãy hiện vật → Alpha, phía thang | — | 3·3·3·4·2 → 3·3·3·4·2 | [Audit](screenshots/audit/alpha-bao-tang-phong-truyen-thong.png) · [game cũ](screenshots/interiors/alpha-bao-tang-phong-truyen-thong.png) | Pa-nô nhận ra rõ; một mặt còn nhiều tường trống, vách kính/thang máy và trần không khớp hết. |
| 45 | Bảo tàng, dãy thành tích → cùng phòng với 46 | — | 3·3·3·4·2 → 3·3·3·4·2 | [Audit](screenshots/audit/alpha-bao-tang-phong-truyen-thong-pano45.png) · [game cũ](screenshots/interiors/alpha-bao-tang-phong-truyen-thong-pano45.png) | Tủ thấp, vệt đá bóng và mảng kính dưới quạt có tỷ lệ/chiều sâu chưa giống. |
| 38 | Phòng họp lớn → phòng bàn vòng Alpha | — | 3·4·3·4·– → 3·4·3·4·– | [Audit](screenshots/audit/alpha-phong-hop-lon.png) · [game cũ](screenshots/interiors/alpha-phong-hop-lon.png) | Bàn có lõi rỗng đúng; hốc cửa, xanh vách, LED cong và phản kính còn lệch. |
| 37 | Phòng học giật cấp → hai dãy bàn bậc Alpha | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/alpha-phong-hoc-giat-cap.png) · [game cũ](screenshots/interiors/alpha-phong-hoc-giat-cap.png) | Bậc đúng dạng; cạnh bảng vát, kính hành lang, trần ô và các ghế xám còn thiếu lớp. |
| 36 | Phòng học 30 chỗ → lớp bảng kính Alpha | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/alpha-phong-hoc-dien-hinh-30-cho.png) · [game cũ](screenshots/interiors/alpha-phong-hoc-dien-hinh-30-cho.png) | Bàn đôi và ghế cam nhận được; góc cửa/hộp ổ cắm, phản bóng mặt sàn và rèm còn đơn giản. |
| 35 | Phòng học điển hình Alpha → bàn nhóm/TV di động | — | 3·4·3·4·2 → 3·4·3·4·2 | [Audit](screenshots/audit/alpha-phong-hoc-dien-hinh.png) · [game cũ](screenshots/interiors/alpha-phong-hoc-dien-hinh.png) | Cạnh bàn ghế, góc cửa sổ lớn và khoảng trống phía TV không trùng hẳn. |
| 41 | Studio Alpha → phông xanh và bàn dựng | — | 4·4·3·4·– → 4·4·3·4·– | [Audit](screenshots/audit/alpha-phong-studio.png) · [game cũ](screenshots/interiors/alpha-phong-studio.png) | Phông, bàn, chân đèn đúng trục; vách tiêu âm, rèm và số thiết bị xử lý hình còn thiếu. |
| 49 | Sảnh thiết kế đồ họa → hành lang xanh Alpha | — | 5·4·4·4·– → 5·4·4·4·– | [Audit](screenshots/audit/alpha-sanh-thiet-ke-do-hoa.png) · [so cũ](screenshots/lobby-alpha-sanh-thiet-ke-do-hoa-vs-pano.png) | Trục và nhóm tranh gần ảnh; bề mặt bóng, niêm nẹp và phần cuối hành lang giản lược. |
| 43 | Lớp thiết kế đồ họa → xưởng giá vẽ Alpha | — | 3·3·3·3·2 → 3·3·3·3·2 | [Audit](screenshots/audit/alpha-phong-hoc-thiet-ke-do-hoa.png) · [game cũ](screenshots/interiors/alpha-phong-hoc-thiet-ke-do-hoa.png) | Cần thêm tranh nhỏ và đồ đặt sát giá; mặt kính/tủ và nhịp sàn chưa trùng. |
| 40 | Lab 1 → phòng máy Alpha | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/alpha-phong-lab-1.png) · [game cũ](screenshots/interiors/alpha-phong-lab-1.png) | Máy/ghế và đèn chéo đúng dấu hiệu; tầm nhìn qua vách kính và mật độ nhịp màn khác. |
| 56 | Ngoại thất Beta → mặt đứng dây leo | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/beta.png) · [game cũ](screenshots/exterior-beta.jpg) | Mặt dây leo quá đều và mép dưới lộ; thiếu tán cây bao sân như ảnh. |
| 54 | Sảnh trống đồng → tiền sảnh Beta | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/beta-sanh-trong-dong.png) · [so cũ](screenshots/lobby-beta-sanh-trong-dong-vs-pano.png) | Trống/cột cam thuyết phục; phản xạ sàn, khoảng kính nhìn sân và tỷ lệ lối vào khác. |
| 55 | Sảnh chính → thông tầng Beta, bàn cờ | — | 5·4·4·4·– → 5·4·4·4·– | [Audit](screenshots/audit/beta-sanh-chinh.png) · [so cũ](screenshots/lobby-beta-sanh-chinh-vs-pano.png) | Chính trục nhận ra; tay vịn/màu gỗ và khúc vồng thành tầng còn cứng hơn ảnh. |
| 53 | Lớp học Beta → bàn ghế cam/tổ hợp bảng | — | 4·4·3·4·3 → 4·4·3·4·3 | [Audit](screenshots/audit/beta-phong-hoc-dien-hinh.png) · [game cũ](screenshots/interiors/beta-phong-hoc-dien-hinh.png) | Sàn/be ghi và phản kính còn nhạt; nhịp tường sau và rèm chưa khớp. |
| 52 | Blackbox → phòng tập Beta có gương | — | 4·4·2·4·– → 4·4·4·4·– | [Audit](screenshots/audit/beta-blackbox.png) · [game cũ](screenshots/interiors/beta-blackbox.png) | Rèm, ván sàn và mặt đèn gần hơn; bóng phản gương, độ bóng của ván và ánh loang vẫn khác. |
| 66 | Ngoại thất Delta → mặt đứng nhìn từ Đồi Tùng | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/delta.png) · [game cũ](screenshots/exterior-delta.jpg) | Tán tùng thiếu độ dày, mặt đứng xa còn ít lưới chi tiết và dải dây leo. |
| 62 | Sảnh chính Delta → thông tầng và vạch sân | — | 4·4·4·3·– → 4·4·4·3·– | [Audit](screenshots/audit/delta-sanh-chinh.png) · [so cũ](screenshots/lobby-delta-sanh-chinh-vs-pano.png) | Màu đá/ô lấy sáng gần; trục giá quầy và độ sâu hành lang mỗi tầng còn khác. |
| 63 | Thư viện chân thang → tầng dưới Delta | — | 3·3·2·3·2 → 3·3·3·3·2 | [Audit](screenshots/audit/delta-thu-vien.png) · [game cũ](screenshots/interiors/delta-thu-vien-pano63.png) | Sàn và đèn đã nắn; sàn đọc còn vắng, dãy bàn và thang chưa trùng theo ảnh. |
| 64 | Thư viện cạnh thông tầng → chiếu nghỉ của cùng thư viện | — | 2·2·2·2·2 → 2·2·3·2·2 | [Audit](screenshots/audit/delta-thu-vien-pano64.png) · [game cũ](screenshots/interiors/delta-thu-vien-pano64.png) | **Game chỉ có chiếu nghỉ hẹp**, thiếu sàn tầng trên rộng, lan can đa giác, cụm bàn bar và kệ 3/5 ở đúng tầng. |
| 65 | Thư viện vùng bàn đọc → lối dọc kệ trong cùng thư viện | — | 3·3·2·3·2 → 3·3·4·3·2 | [Audit](screenshots/audit/delta-thu-vien-pano65.png) · [game cũ](screenshots/interiors/delta-thu-vien.png) | Ván hẹp và đèn kỹ thuật gần hơn; mật độ giá sách, bản kê và độ bóng còn khác. |
| 59 | Lớp học Delta → phòng có trần kỹ thuật | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/delta-phong-hoc-dien-hinh.png) · [game cũ](screenshots/interiors/delta-phong-hoc-dien-hinh.png) | Bảng/TV nhận ra; cửa lùi, hướng rèm và bản trần ống còn giản lược. |
| 67 | Trung tâm nghiên cứu → khu chờ Delta | — | 3·3·3·3·2 → 3·3·3·3·2 | [Audit](screenshots/audit/delta-trung-tam-khoi-nghiep-nghien-cuu.png) · [game cũ](screenshots/interiors/delta-trung-tam-khoi-nghiep-nghien-cuu.png) | Thiếu chiều sâu lớp làm việc sau kính và các ô decal vân mờ. |
| 61 | Lab SAP → khu bàn họp và đảo làm việc Delta | — | 3·4·3·3·2 → 3·4·3·3·2 | [Audit](screenshots/audit/delta-phong-thi-nhiem-doi-moi-sang-tao-sap.png) · [game cũ](screenshots/interiors/delta-phong-thi-nhiem-doi-moi-sang-tao-sap.png) | Bàn đảo và ghế lưới còn thưa; lớp kính ngoài có ít thiết bị, tương phản thấp. |
| 60 | Lớp nhạc cụ dân tộc → đàn tranh Delta | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/delta-phong-hoc-nhac-cu-dan-toc.png) · [game cũ](screenshots/interiors/delta-phong-hoc-nhac-cu-dan-toc.png) | Đàn có dáng/giá đỡ đúng; góc kê đàn và độ dày nhóm ghế/đàn rìa chưa khớp. |
| 73 | Ngoại thất Epsilon → mặt trước cạnh hồ nhỏ | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/epsilon.png) · [game cũ](screenshots/exterior-epsilon.jpg) | Khối sáng đúng; mặt nước/kè gần máy, vạch tiểu cảnh và tuyến cây còn thiếu ở vài hướng. |
| 72 | Sảnh chính Epsilon → cửa kính/pa-nô Ô tô số | — | 4·4·4·4·2 → 4·4·4·4·2 | [Audit](screenshots/audit/epsilon-sanh-chinh.png) · [so cũ](screenshots/lobby-epsilon-sanh-chinh-vs-pano.png) | Nhịp nan trần và bóng nền chưa trùng; xe điện ngoài cửa và cây qua kính mờ. |
| 71 | Phòng học Epsilon → lớp bảng kính đôi | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/epsilon-phong-hoc-dien-hinh.png) · [game cũ](screenshots/interiors/epsilon-phong-hoc-dien-hinh.png) | Cửa, rèm và trần ống có nhưng bề rộng nhịp và ánh bóng khác. |
| 70 | Phòng diễn án → bàn xử, bục khai báo Epsilon | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/epsilon-phong-dien-an-bo-mon-luat.png) · [game cũ](screenshots/interiors/epsilon-phong-dien-an-bo-mon-luat.png) | Đúng hai trục bảng và chủ tọa; trên bàn và gần cửa sổ thiếu biển/tài liệu nhỏ. |
| 78 | Ngoại thất Gamma → đoạn cuối Đường 30m | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/gamma.png) · [game cũ](screenshots/exterior-gamma.jpg) | Mặt kính và tầng ngang gần; lòng đường/hàng cây, vệt công trường cuối trục còn khác. |
| 77 | Gamma thông tầng → sảnh hoa lát, biển Phổ thông FPT | — | 4·4·4·4·– → 4·4·4·4·– | [Audit](screenshots/audit/gamma-sanh-chinh.png) · [so cũ](screenshots/lobby-gamma-sanh-chinh-vs-pano.png) | Hoa lát và standee đúng đặc điểm; lan can, vòm mép tầng và lưới trần còn đều. |
| 75 | Hội trường trước → hàng cam và sân khấu Gamma | — | 4·4·3·4·– → 4·4·3·4·– | [Audit](screenshots/audit/gamma-hoi-truong.png) · [game cũ](screenshots/interiors/gamma-hoi-truong-front.png) | Cơ bản đúng khối ghế; sàn, nền sân khấu và độ ấm hắt trần chưa bằng ảnh. |
| 229 | Hội trường từ khán giả → cùng phòng 75, hàng vàng | — | 4·4·3·4·– → 4·4·3·4·– | [Audit](screenshots/audit/gamma-hoi-truong-pano229.png) · [game cũ](screenshots/interiors/gamma-hoi-truong.png) | Hàng vàng và lối giữa hơi rộng; cửa hậu và hội trường qua kính ít chi tiết. |
| 92 | Twitter Bean Coffee → quán kính **cạnh DOM A** | DomCafe | 4·3·3·3·2 → 4·3·3·3·2 | [Audit](screenshots/audit/khu-dich-vu.png) · [game cũ](screenshots/interiors/khu-dich-vu.png) | Quầy L/sofa/kính đúng; thiếu chiều sâu spot, đèn oval và nhóm vật nhỏ mặt quầy. |
| 81 | ATM → TPBank LiveBank cạnh đường | Canteen | 3·3·3·3·2 → 3·3·3·3·2 | [Audit](screenshots/audit/dich-vu-atm.png) · [so cũ](screenshots/canteen-exterior-vs-pano.png) | Mặt kính/biển nhận ra, nhưng hậu cảnh và tâm máy đứng góc khúc cua chưa xác định hết. |
| 82 | Căn tin 1 → nhà ăn mở và dãy quầy | Canteen | 4·4·3·3·2 → 4·4·3·3·2 | [Mặt bằng](screenshots/review-opus/fix-canteen4-plan.png) · [đối chiếu](screenshots/review-opus/fix-canteen4-can-tin-1.png) | CANTEEN4: máy đăng ký lại ở mặt bằng (10,30; 4,66), F −35,5°. Biển AnViet, Bà Nội Phở, TPT · Món Mới, SIMDO và góc giếng lệch ≤1,6°; 24/24 đường cột trong 5°. Dãy vàng–xanh lá–xanh dương dọc nhà, bàn tròn cam ở gian giữa. Lối vào là hai đầu hàng hiên xuyên nhà, phía đường và phía hồ cạnh Highlands. Đoạn z 7,6–12 phía đường là vách lam trắng kín như ảnh 82B. |
| 91 | Siêu thị → dãy gondola AnViet Mart | Canteen | 3·3·3·3·– → 3·3·3·3·– | [Audit](screenshots/audit/dich-vu-sieu-thi.png) · [game cũ](screenshots/interiors/dich-vu-sieu-thi.png) | Vào bằng cửa kính giữa mặt tiền đỏ trong Căng tin 1 (nút **Vào Siêu thị AnViet Mart**), ra đứng lại trước cửa. Hàng hóa nhiều màu nhưng không sao chép mẫu thật; đỉnh mái, biển và phản sáng sàn còn khác. |
| 85 | Hair Salon & Nails → tiệm khu dịch vụ | Canteen | 3·3·3·3·– → 3·3·3·3·– | [Audit](screenshots/audit/dich-vu-hair-salon-nails.png) · [game cũ](screenshots/interiors/dich-vu-hair-salon-nails.png) | Vào bằng cửa khung đen trên dãy mặt tiền Căng tin 1. Gương, ghế, kệ phân vùng đúng; độ dài nhịp quầy gương chưa trùng. |
| 86 | Highlands → quầy mở cạnh hàng ghế đỏ | Canteen | 4·4·3·4·2 → 3·4·3·3·2 | [Đối chiếu](screenshots/review-opus/fix-canteen4-highlands.png) | CANTEEN4: máy đăng ký lại ở (−16,52; −12,98), F +57°. Mặt tiền và logo Highlands, cửa phòng thiền, máy MSS, cột hồ và dãy đỏ lệch ≤2,7°; 17/17 đường cột trong 5°. Bốn ghế quầy là đồ thêm cho lối chơi. |
| 88 | Y tế góc ngoài → nhà mái dốc ven Đường 30m | Canteen | 3·3·3·2·2 → 3·3·3·2·2 | [Audit](screenshots/audit/dich-vu-phong-y-te.png) · [so cũ](screenshots/canteen-exterior-vs-pano.png) | Đầu hồi nhận ra; khác góc nhìn, dãy bồn và vạch chéo trên sân xe. |
| 89 | Y tế, sảnh tiếp nhận → quầy và hàng ghế trong nhà | Canteen | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/dich-vu-phong-y-te-pano89.png) · [game cũ](screenshots/interiors/dich-vu-phong-y-te.png) | Hàng ghế, cáng và bảng sơ đồ còn nhỏ, kính/logo và sàn sáng phẳng hơn ảnh. |
| 90 | Y tế, phòng chăm sóc → buồng giường cùng khu | Canteen | 3·3·3·3·– → 3·3·3·3·– | [Audit](screenshots/audit/dich-vu-phong-y-te-pano90.png) · [game cũ](screenshots/interiors/dich-vu-phong-y-te-cham-soc.png) | Khoảng cách tủ và giường khác; thiếu nhiều chi tiết ray/rèm và dụng cụ inox. |
| 87 | Phòng thiền → phòng vách shoji tại khu dịch vụ | Canteen | 4·3·3·3·2 → 4·3·3·3·2 | [Audit](screenshots/audit/dich-vu-phong-thien.png) · [game cũ](screenshots/interiors/dich-vu-phong-thien.png) | Vào qua cửa lùi cạnh Highlands, vị trí ước lượng. Giữ khoảng giữa thoáng; ảnh thật có phản dài, cụm đèn lạnh/viền và nhịp vách chia nhỏ hơn. |
| 84 | Căn tin 2 → nhà ăn phía Gamma | Canteen | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/can-tin-2.png) · [đi thẳng vào](screenshots/canteen-seamless.png) | Nay nằm trong khuôn viên, đi thẳng vào. Trục dài, ba cụm ghế và quầy Mango đúng; nhà ăn rút còn sâu 37 m cho vừa polygon OSM (bản phòng cũ 44 m), mỗi dãy bàn ngắn lại khoảng 1,3 m. |
| 108 | KTX A–D → bốn DOM phía Alpha | — | 4·4·2·2·2 → 4·4·2·2·2 | [Audit](screenshots/audit/ktx-abcd.png) · [game cũ](screenshots/exterior-dom-a.jpg) | Cụm mái đúng thứ tự; ảnh cây chen giữa DOM nhiều hơn, lam đầu hồi và đường mái còn khác. |
| 110 | KTX E–H → bốn DOM phía tây | — | 4·4·2·2·2 → 4·4·2·2·2 | [Audit](screenshots/audit/ktx-efgh.png) · [game cũ](screenshots/exterior-dom-f.jpg) | Thiếu chiều dày hiên/hàng cây/lối giữa; cụm giặt mới quá nhỏ để phân biệt từ góc flycam. |
| 111 | Khu giặt góc sân → hốc máy ngoài DOM E, phòng giặt sẵn có | — | 2·2·2·1·2 → 3·3·3·4·2 | [Audit](screenshots/audit/ktx-khu-giat-la.png) · [so cũ phòng](screenshots/interiors/ktx-khu-giat-la-doi-chieu.png) | Đã thấy biển, ba cặp máy và bậc; sân, xe điện, tem máy và góc nhà hàng xóm chưa trùng ảnh. |
| 112 | Phòng 4 giường → mẫu phòng 4 chỗ đang dùng ở DOM | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/ktx-phong-4-giuong.png) · [so cũ](screenshots/interiors/ktx-phong-4-giuong-doi-chieu.png) | Bốn giường gác không có nệm dưới đúng mẫu; độ dày rèm/mặt bàn và sân nhìn qua loggia còn khác. |
| 113 | Phòng 6 giường → mẫu 6 chỗ, nhìn từ tiền phòng | — | 4·4·3·4·2 → 4·4·3·4·2 | [Audit](screenshots/audit/ktx-phong-6-giuong.png) · [so cũ](screenshots/interiors/ktx-phong-6-giuong-tien-phong-doi-chieu.png) | Cụm bệ rửa và giường tầng nhận ra; nền phòng tắm, tủ khóa và gương hơi khác. |
| 100 | Street Work Out → cạnh sân bóng 1 | — | 3·2·2·2·2 → 4·3·3·3·2 | [Audit](screenshots/audit/street-workout.png) | Đã tách sân xà khỏi dấu mái; có xà thấp/cao, lan can đen và lốp. Hướng từng xà, lối mép và bóng cây chưa trùng. |
| 96 | Sân bóng 1 → sân sát đường ngoài | — | 4·3·2·2·2 → 4·4·3·4·2 | [Audit](screenshots/audit/san-bong-1.png) | Cung, biên bê tông, vân cỏ và lưới rõ hơn; hàng rào cao, mốc mép và cụm bồn phía góc ảnh còn thiếu. |
| 94 | Sân bóng 2 → sân phía DOM, bên trong | — | 4·3·2·2·2 → 4·4·3·4·2 | [Audit](screenshots/audit/san-bong-2.png) | Cung chữ D và viền đã tách; ảnh pano vẫn rợp cây, thấy đèn cao và vạch vàng trên đường. |
| 98 | Bóng rổ & bóng chuyền → ba sân xanh gần đầu đông Alpha | — | 4·3·2·2·2 → 4·4·4·4·2 | [Audit](screenshots/audit/bong-ro-bong-chuyen.png) | Mặt xuống đọc đúng hình ô và cung mới; màu sắc chưa bằng ảnh, thiếu tán dày và một số bóng đèn/khung quanh sân. |
| 104 | Võ đường 1 → gian thảm đỏ (`vo-duong-3`) | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/vo-duong-3.png) · [game cũ](screenshots/interiors/vo-duong-3.png) | Hai dải thảm và lối giữa đúng; ánh của mái bạc và số bóng/biển động tác còn khác. |
| 103 | Võ đường 2 → gian thảm xanh (`vo-duong-2`) | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/vo-duong-2.png) · [game cũ](screenshots/interiors/vo-duong-2.png) | Kèo/mái xanh đúng nhận dạng; ảnh có đường gân dày, cảnh nền sau lan can và chỗ ngồi đậm hơn. |
| 102 | Võ đường 3 → góc lệch gian xanh (`vo-duong-1`) | — | 4·4·3·3·2 → 4·4·3·3·2 | [Audit](screenshots/audit/vo-duong-1.png) · [game cũ](screenshots/interiors/vo-duong-1.png) | Tỷ lệ dải mở giữa hai gian, băng ghế, tán/lam cạnh còn lệch. |
| 97 | Sân bóng 3 & 4 → hai sân liền ở cuối Đường 30m | — / GroundAudit (nền lối) | 4·3·2·2·2 → 4·4·3·4·2 | [Audit](screenshots/audit/san-bong-3-va-4.png) | Đã bổ sung lưới chia sân, nắn mép bê tông và vùng cấm; cụm đèn, cây và công trường phía sau vẫn khác. |

## Checklist theo từng điểm máy (79/79)
 
**CÓ** = dấu hiệu thấy rõ và đúng loại/vai trò; **SAI** = có hạng mục tương ứng nhưng sai vị trí, hình, màu hoặc mật độ đến mức nhận ra khi đối chiếu; **THIẾU** = không có dấu hiệu đó trong bản game đã xem. Một trạng thái duy nhất nghĩa là trước/sau giống nhau; trạng thái có `→` là kết quả thay đổi. Cột ảnh dẫn đến đủ sáu mặt, kể cả khi dấu hiệu chỉ đọc được trên một mặt. Những chi tiết không phân biệt được trong tour (biển nhỏ, chủng loại cây, mặt tường khuất) không được mặc định đánh dấu THIẾU.
 
| Pano · ảnh | Các đặc điểm phải đối chiếu (trước → sau) |
|---|---|
| [24](screenshots/audit/toan-canh-ben-ngoai.png) | **CÓ** trục N16 và khối Alpha; **SAI** dải cây/bãi đất cạnh trục tiếp cận; **THIẾU** mảng đô thị xa phía ngoài trường. |
| [27](screenshots/audit/toan-canh-ben-trong.png) | **CÓ** chuỗi Epsilon–Delta và hồ; **CÓ** trục lát dọc campus; **SAI** tán giữa DOM và mái nhìn xiên; **THIẾU** khối nền chân trời nhìn từ sân trong. |
| [28](screenshots/audit/topview.png) | **CÓ** footprint Alpha, Beta, Delta, Epsilon, Gamma; **CÓ** hai cụm DOM và các hồ chính; **CÓ** trục đỏ lớn; **SAI** chi tiết vạch/thảm sân → **CÓ**; **THIẾU** mảng xây dựng và địa vật xung quanh khung. |
| [30](screenshots/audit/the-thinker.png) | **CÓ** tượng đồng ngồi trên bệ sau Alpha; **CÓ** nhà kính phía sau; **SAI** sọc cỏ xen bê tông và độ cũ; **SAI** độ dày dây/tán cạnh cánh Alpha. |
| [15](screenshots/audit/duong-30m-tren-cao.png) | **CÓ** trục gạch đỏ với dải ngắt ngang; **CÓ** mái Căng tin 1 và các giảng đường làm mốc; **SAI** khoảng hở dưới dải cây hai bên; **SAI** độ phủ bãi xe nhìn xiên. |
| [16](screenshots/audit/duong-30m.png) | **CÓ** trục đi bộ, đèn và bồn cây; **SAI** nét ranh gạch xám–đỏ trong vùng giao; **SAI** dải bóng tán và khoảng xe bên lề. |
| [12](screenshots/audit/cong-chinh.png) | **CÓ** mái cổng soát riêng với biển khu để xe; **CÓ** làn xe, barie và chòi; **SAI** gạch xám quanh chân mái; **SAI** đai chống đỡ cây/lớp tán ven sân. |
| [19](screenshots/audit/ho-sen.png) | **CÓ** Đảo Cóc và bờ thấp; **CÓ** cầu Meta nhìn sang Alpha; **SAI** mảng lá đan xen và mặt phản chiếu; **SAI** tầng tán ở mép đảo. |
| [11](screenshots/audit/cau-meta.png) | **CÓ** đường gỗ cong có vụng ở giữa; **CÓ** trụ gỗ và dây xích; **CÓ** hai đầu về cùng bờ; **SAI** độ cũ ván và dải cây trên kè. |
| [18](screenshots/audit/four-wise-monkeys.png) | **CÓ** ba khỉ/ghế và bia; **CÓ** DOM A ở nền; **SAI** góc từ cửa vườn tới hàng giàn/vệt gạch; **SAI** lớp cây che đầu hồi và nền. |
| [31](screenshots/audit/vuon-coc-tien-si.png) | **CÓ** Cóc trắng giữa ô sỏi; **CÓ** giàn trắng và lối phiến; **CÓ** luống nhiều màu; **SAI** mật độ chậu, bậc thấp và bụi sát camera. |
| [29](screenshots/audit/self-made-man.png) | **CÓ** tượng người cầm búa/đục; **CÓ** Delta/Epsilon làm nền; **CÓ** tùng quanh lối phiến; **SAI** độ mòn đá và bãi cỏ khô quanh chân tùng. |
| [22](screenshots/audit/ho-thien-nga.png) | **CÓ** hồ bầu dục và Epsilon/Delta phía sau; **THIẾU → CÓ** đài phun; **THIẾU → CÓ** chữ FPTU đỏ đọc xuôi trên bệ trắng; **SAI → CÓ** quảng trường gạch đỏ với bồn tròn; **THIẾU → CÓ** dải bồn hoa; **SAI** cụm mái lưới và mật độ thông con; **SAI** bãi xe phía sau máy. Cải thiện của LotusMeta. |
| [14](screenshots/audit/doi-tung.png) | **CÓ** bậc phiến thưa lên dốc; **CÓ** tùng dáng tháp và bờ hồ; **SAI** cỡ tán và thứ tự cây dọc dốc; **SAI** sắc cỏ/nước ở chân đồi. |
| [13](screenshots/audit/doi-thong.png) | **CÓ** lối gạch uốn, thông cao và sống dốc; **CÓ** Hồ Súng/DOM bên kia; **CÓ** mép thấp quanh bờ; **SAI** tầng tán và bóng xiên dưới tán. |
| [21](screenshots/audit/ho-sung.png) | **CÓ** hồ dài, mái chòi và bậc xuống; **CÓ** đầu hồi DOM cam; **SAI → CÓ** dải cây che bờ đối diện; **SAI** phản chiếu và cụm lá sát bờ. |
| [23](screenshots/audit/rung-truc.png) | **CÓ** lối gạch phẳng thẳng; **CÓ** Gamma sau nhánh rẽ; **SAI** độ khép của hai hàng trúc; **SAI** vệt gạch và độ tối dưới vòm lá. |
| [50](screenshots/audit/alpha.png) | **CÓ** mặt ô bàn cờ giật cấp Alpha; **CÓ** sân đón và hàng cọ; **CÓ** khu sân xanh ở đầu hồi đông; **SAI** mật độ cây/địa vật sát đường và ngoài ranh. |
| [48](screenshots/audit/alpha-sanh-penrose.png) | **CÓ** lối xuyên, mái hiên và cột vuông; **CÓ** hai mặt kính và hai cửa Alpha; **CÓ** hoa lát Penrose; **SAI** độ bóng gạch và hình/độ dày bồn hoa. |
| [47](screenshots/audit/alpha-phong-tuyen-sinh.png) | **CÓ** đảo quầy nhiều vị trí; **CÓ** chữ Dream of Innovation; **CÓ** sofa cam và kính rộng; **SAI** đảo đèn cong, phản kính và tỷ lệ chỗ đợi. |
| [34](screenshots/audit/alpha-phong-dich-vu-sinh-vien.png) | **CÓ** quầy cam đánh số; **CÓ** hàng đôn phía khách; **CÓ** kính mờ/kiosk; **SAI** độ cong quầy, dải bảng và đèn hắt. |
| [42](screenshots/audit/alpha-phong-tam-ly.png) | **CÓ** sofa xám và ghế bành góc tư vấn; **CÓ** cửa kính ra ban công; **CÓ** vách kính ngăn phòng; **SAI** lớp phản sáng, chậu và giấy nhắn nhỏ. |
| [33](screenshots/audit/alpha-khu-trung-bay-linh-vat.png) | **CÓ** ô tủ triển lãm cam xen tối; **CÓ** tủ kính gỗ và dãy linh vật; **CÓ** hành lang trống giữa; **SAI** mật độ vật trưng bày và đèn trong hộc. |
| [46](screenshots/audit/alpha-bao-tang-phong-truyen-thong.png) | **CÓ** pa-nô Gặp gỡ/Mở rộng; **CÓ** tủ cúp/case kính; **CÓ** khoang có phần trần cao; **SAI** cảnh thang máy và quan hệ lớp kính với dãy hiện vật. |
| [45](screenshots/audit/alpha-bao-tang-phong-truyen-thong-pano45.png) | **CÓ** cụm Thành tích/Hòa Lạc Campus; **CÓ** tủ bàn kính xếp dọc vách; **CÓ** nối cùng bảo tàng; **SAI** phản sàn và chiều sâu kính/lửng. |
| [38](screenshots/audit/alpha-phong-hop-lon.png) | **CÓ** bàn trắng vòng chữ nhật rỗng; **CÓ** ghế cam và vách kính khung đen; **SAI** bố trí hốc xanh; **SAI** độ ấm đèn âm trần. |
| [37](screenshots/audit/alpha-phong-hoc-giat-cap.png) | **CÓ** lớp có bậc gỗ và hai dãy bàn; **CÓ** bảng lớn, đồng hồ; **CÓ** cửa gỗ ô kính; **SAI** dải trần và góc lan can hành lang. |
| [36](screenshots/audit/alpha-phong-hoc-dien-hinh-30-cho.png) | **CÓ** 15 bàn đôi và ghế cam; **CÓ** bảng kính cạnh màn kéo; **CÓ** cửa sổ giá rèm; **SAI** nền bóng/ổ âm và góc đặt cửa. |
| [35](screenshots/audit/alpha-phong-hoc-dien-hinh.png) | **CÓ** hai cụm bàn nhóm mặt tối; **CÓ** TV di động trước bảng; **CÓ** cửa đôi và góc kính; **SAI** khoảng TV tới bàn và phản xạ sàn. |
| [41](screenshots/audit/alpha-phong-studio.png) | **CÓ** phông xanh và bàn dẫn; **CÓ** rèm chia khu và bàn dựng; **CÓ** ray/đèn, ghế đợi; **SAI** số thiết bị nhỏ và nhịp panel tiêu âm. |
| [49](screenshots/audit/alpha-sanh-thiet-ke-do-hoa.png) | **CÓ** vách xanh và hai truyện tranh đầu nhánh; **CÓ** hàng hình họa đối diện; **CÓ** hành lang dài tiếp diễn; **SAI** độ bóng nền và chi tiết cửa cuối nhánh. |
| [43](screenshots/audit/alpha-phong-hoc-thiet-ke-do-hoa.png) | **CÓ** giữa phòng trống và nhiều giá vẽ; **CÓ** kính dài, màn chiếu và tủ góc; **SAI** số tranh, ghế và khung tranh sát nền. |
| [40](screenshots/audit/alpha-phong-lab-1.png) | **CÓ** hai dãy máy/ghế cam; **CÓ** bảng, TV và đồng hồ; **CÓ** đèn chéo; **SAI** cảnh qua kính, mật độ thiết bị và rèm. |
| [56](screenshots/audit/beta.png) | **CÓ** Beta năm tầng và mặt phủ dây leo; **CÓ** cửa mở dưới mảng dây leo; **SAI** độ rủ mảng leo/tán sát đất; **SAI** độ kín tán nhìn qua sân. |
| [54](screenshots/audit/beta-sanh-trong-dong.png) | **CÓ** trống đồng trên bục đỏ; **CÓ** hai cột cam và cửa kính; **CÓ** đường nối thông tầng; **SAI** độ sâu cửa và ánh trên đá đỏ. |
| [55](screenshots/audit/beta-sanh-chinh.png) | **CÓ** ô bàn cờ hình thoi; **CÓ** ba dải hành lang và cột tròn; **CÓ** mái lấy sáng và hướng trống đồng; **SAI** viền cong/tay vịn và độ rọi dưới mái. |
| [53](screenshots/audit/beta-phong-hoc-dien-hinh.png) | **CÓ** ghế cam/bàn dài và khoảng giảng; **CÓ** màn hình, bảng kính và đồng hồ; **CÓ** dải cửa sổ/rèm; **SAI** vệt phản kính và cỡ ô trần. |
| [52](screenshots/audit/beta-blackbox.png) | **CÓ** mặt bằng tập thoáng; **CÓ** gương phẳng cuối phòng; **SAI → CÓ** rèm sẫm đọc được nếp; **SAI → CÓ** ván xương cá mật và mắt đèn trắng; **SAI** ghế phụ/cửa hiện rõ hơn pano. |
| [66](screenshots/audit/delta.png) | **CÓ** mặt Delta năm tầng và tuyến sân từ Đồi Tùng; **CÓ** Epsilon xa làm mốc; **SAI** cụm tùng/dây leo, sắc nét lam; **SAI** vùng chuyển mặt lát–cỏ. |
| [62](screenshots/audit/delta-sanh-chinh.png) | **CÓ** sân rộng có vạch; **CÓ** ba viền lan can trắng và mái kính; **CÓ** cửa chính với quầy vàng/hộp đỏ; **SAI** chiều sâu hành lang và mảng trần kỹ thuật. |
| [63](screenshots/audit/delta-thu-vien.png) | **CÓ** thang tối có kính; **CÓ** các đảo bàn; **SAI → CÓ** ván nâu hẹp chạy dọc; **SAI** khoảng mở chân thang và mật độ chỗ đọc. |
| [64](screenshots/audit/delta-thu-vien-pano64.png) | **CÓ** chiếu nghỉ và lan can kính nhìn xuống; **SAI → CÓ** ván ấm bản hẹp; **THIẾU** sàn đọc rộng ôm giếng; **THIẾU** tủ 3/5 và ghế bar trên đúng cao độ. |
| [65](screenshots/audit/delta-thu-vien-pano65.png) | **CÓ** kệ trắng chân cam, thang cam; **CÓ** nhiều dãy bàn ghế trắng; **SAI → CÓ** ván nâu bản hẹp và đèn lưới to; **SAI** cửa kính sân và độ dày vật trên giá. |
| [59](screenshots/audit/delta-phong-hoc-dien-hinh.png) | **CÓ** TV kẹp giữa hai bảng kính; **CÓ** bàn dài ghế cam; **CÓ** trần dầm/ống; **SAI** độ sâu dải rèm và nhịp ô kính. |
| [67](screenshots/audit/delta-trung-tam-khoi-nghiep-nghien-cuu.png) | **CÓ** hai sofa đen quanh bàn trắng; **CÓ** kính sọc và khu làm việc; **SAI** độ sâu sau kính và vị trí đảo tiếp nhận. |
| [61](screenshots/audit/delta-phong-thi-nhiem-doi-moi-sang-tao-sap.png) | **CÓ** bàn họp dài và ghế lưới; **CÓ** các cụm bench dự án; **CÓ** trần kỹ thuật chạy thành nhịp; **SAI** mật độ thiết bị/kệ và lớp nhìn qua rèm. |
| [60](screenshots/audit/delta-phong-hoc-nhac-cu-dan-toc.png) | **CÓ** đàn tranh trên giá chữ X; **CÓ** ghế cam xếp thoáng; **CÓ** bảng khuông, TV và đồng hồ; **SAI** vị trí các nhạc cụ tròn/đàn vùng cửa kính. |
| [73](screenshots/audit/epsilon.png) | **CÓ** năm tầng mặt trắng và tum; **CÓ** hồ ở trước, Delta bên hông; **SAI** vệt kè/đài phun trong khung; **SAI** lớp cây cảnh và mảng lề. |
| [72](screenshots/audit/epsilon-sanh-chinh.png) | **CÓ** cửa kính góc, thảm đỏ; **CÓ** pa-nô Ô tô số và quầy; **CÓ** nan trần màu; **SAI** xe điện trong góc đối chiếu và phản sáng sàn. |
| [71](screenshots/audit/epsilon-phong-hoc-dien-hinh.png) | **CÓ** cụm bảng–TV–bảng; **CÓ** bàn dài và ghế cam xen đen; **CÓ** dầm hở/cassette; **SAI** rèm, ô kính và mặt sàn bóng. |
| [70](screenshots/audit/epsilon-phong-dien-an-bo-mon-luat.png) | **CÓ** quốc huy và bàn chủ tọa; **CÓ** bục khai báo riêng đối diện; **CÓ** dãy bàn hai khối và màn/bảng; **SAI** biển vai diễn và đồ mặt bàn. |
| [78](screenshots/audit/gamma.png) | **CÓ** khối Gamma năm tầng; **CÓ** sân đỏ ở trước và hướng 30m; **SAI** độ phủ cây mặt đứng/lề; **THIẾU** bối cảnh công trường phía xa. |
| [77](screenshots/audit/gamma-sanh-chinh.png) | **CÓ** gạch sao/hình thoi trung tâm; **CÓ** ba lớp hành lang bo góc; **CÓ** standee và biển phổ thông; **SAI** tỷ lệ vòm/khung giếng trời và vệt bóng. |
| [75](screenshots/audit/gamma-hoi-truong.png) | **CÓ** sân khấu thấp, màn đen và loa; **CÓ** ghế cam lưng oval; **CÓ** lối dọc và trần lòng; **SAI** chi tiết hắt viền, tường kính và màn. |
| [229](screenshots/audit/gamma-hoi-truong-pano229.png) | **CÓ** băng ghế vàng/xám và giá bàn; **CÓ** cùng sân khấu và dãy cam ở xa; **CÓ** cửa hậu và lối cắt; **SAI** mật độ ghế và ánh từ cửa/hộc trần. |
| [92](screenshots/audit/khu-dich-vu.png) | **CÓ** cửa kính/bar nhìn ra ngoài; **CÓ** sofa uốn và quầy L; **CÓ** đèn oval; **SAI** độ dày đèn ray, biển menu và thiết bị cạnh tủ bánh. |
| [81](screenshots/audit/dich-vu-atm.png) | **CÓ** kiểu kiosk TPBank và biển tím/cam; **CÓ** kính vào và ghế/đôn; **SAI** góc đường/bồn cây; **SAI** số lớp thông tin decal và phản kính. |
| [82](screenshots/audit/can-tin-1.png) | **CÓ** quầy An Việt và bàn ghế vàng/xanh/cam; **CÓ** cột cam, vì kèo; **CÓ** lối giữa; **SAI** độ bóng vạch nền và mật độ đèn/quạt. |
| [91](screenshots/audit/dich-vu-sieu-thi.png) | **CÓ** nhiều gondola nhiều màu; **CÓ** thanh toán/tủ mát; **CÓ** ray trần và ô sáng; **SAI** độ kín hàng hóa, nẹp xanh và độ bóng mặt lát chéo. |
| [85](screenshots/audit/dich-vu-hair-salon-nails.png) | **CÓ** kệ gỗ chai lọ; **CÓ** gương, bàn làm móng và ghế tóc; **CÓ** cửa kính sang nhà ăn; **SAI** nhịp gương và số ghế/đèn chao sát vách. |
| [86](screenshots/audit/highlands.png) | **CÓ** biển Highlands tròn đỏ, menu sáng và quầy gỗ; **CÓ** ghế đỏ dưới mái chung; **CÓ** cột cam và thảm; **SAI** cỡ menu và tỷ lệ vệt gạch tối. |
| [88](screenshots/audit/dich-vu-phong-y-te.png) | **CÓ** mái tam giác thấp, cửa kính và cửa sổ; **CÓ** bồn trước lối; **SAI** vạch sơn sân; **SAI** lớp cây/nền nhuốm bóng. |
| [89](screenshots/audit/dich-vu-phong-y-te-pano89.png) | **CÓ** quầy gỗ/biển y tế và dãy ghế; **CÓ** cửa kính nối sân; **CÓ** khu tiếp nhận nối buồng; **SAI** chi tiết cáng, bảng đỏ và hình vách kính. |
| [90](screenshots/audit/dich-vu-phong-y-te-pano90.png) | **CÓ** hai giường trắng-xanh và rèm cong; **CÓ** tủ thuốc và vùng thao tác; **SAI** ray, kích thước đồ inox và vị trí cửa quanh quầy. |
| [87](screenshots/audit/dich-vu-phong-thien.png) | **CÓ** vách shoji và bình phong; **CÓ** vùng trống giữa, tủ ghế thấp; **CÓ** sàn gỗ và đèn hắt; **SAI** tỷ lệ phản gỗ/mật độ vách ô và cửa sổ. |
| [84](screenshots/audit/can-tin-2.png) | **CÓ** hai dãy ghế lam và vùng ghế vàng; **CÓ** quầy cam nhiều bảng; **CÓ** lối tối dưới mái dốc; **SAI** độ sáng giàn mái, vệt bóng gạch và bàn rìa. |
| [108](screenshots/audit/ktx-abcd.png) | **CÓ** bốn mái DOM và sân bóng sát trục; **CÓ** Võ đường giữa sân và Alpha; **SAI** tán che vùng lối đi/sân cỏ và bụi theo khối nhà; **SAI** lá chắn đầu hồi/nhịp ô mái. |
| [110](screenshots/audit/ktx-efgh.png) | **CÓ** bốn DOM phía tây và Căng tin 2; **CÓ** mạng đường bộ giữa các nhà; **SAI** hình và tán bồn cỏ/chỗ đổi hướng lối; **SAI** độ đọc lớp lam và mái xa. |
| [111](screenshots/audit/ktx-khu-giat-la.png) | **CÓ** đầu hồi cam ký túc; **THIẾU → CÓ** ba cặp máy nhìn từ sân; **THIẾU → CÓ** biển K·LAUNDRO và hốc riêng; **SAI** lối gạch xám cũ và bãi cỏ; **THIẾU** xe điện đỗ tại thời điểm chụp. |
| [112](screenshots/audit/ktx-phong-4-giuong.png) | **CÓ** bốn giường gác đơn; **CÓ** bàn/kệ bên dưới, ghế cam; **CÓ** cửa gỗ và kính ban công; **SAI** tông rèm, tấm chăn và cây xa qua kính. |
| [113](screenshots/audit/ktx-phong-6-giuong.png) | **CÓ** ba bộ giường tầng đôi; **CÓ** sáu ngăn tủ và dãy rửa đôi; **CÓ** hành lang ra ban công; **SAI** độ hẹp tầm nhìn vùng đệm và nẹp/sàn quanh cửa. |
| [100](screenshots/audit/street-workout.png) | **SAI → CÓ** sân kế sân bóng 1 nhưng tách khỏi mái che; **SAI → CÓ** dải cỏ sáng–sẫm; **SAI → CÓ** phối xà vàng khác cao độ và lan can đen; **THIẾU → CÓ** lốp đặt nằm; **SAI** bóng tán và hướng từng xà. |
| [96](screenshots/audit/san-bong-1.png) | **CÓ** sân sát đường và cạnh Street Work Out; **SAI → CÓ** vạch bán nguyệt với lề bê tông; **SAI → CÓ** khung có lưới nghiêng; **THIẾU** hàng lưới viền đủ cao; **THIẾU** cụm bồn kỹ thuật ở góc sân. |
| [94](screenshots/audit/san-bong-2.png) | **CÓ** sân phía trong phía các DOM; **SAI → CÓ** bán nguyệt và lề bê tông; **SAI → CÓ** lưới cầu môn; **SAI** hàng cây/cau; **THIẾU** nhóm vạch vàng và trụ đèn đúng bên lối. |
| [98](screenshots/audit/bong-ro-bong-chuyen.png) | **CÓ** bố cục ba sân xanh gần đầu Alpha; **SAI → CÓ** hai ô hình thang đỏ và tròn đỏ giữa sân; **THIẾU → CÓ** cung ném và vành rổ/lưới; **SAI → CÓ** vạch tấn công và lưới bóng chuyền; **SAI** tán/rào dày ở cạnh máy. |
| [104](screenshots/audit/vo-duong-3.png) | **CÓ** hai thảm đỏ với khoảng xanh; **CÓ** lối dọc giữa, mái kèo và cột; **CÓ** đặc trưng biển võ; **SAI** số bảng phụ, độ phản sàn và ánh mái. |
| [103](screenshots/audit/vo-duong-2.png) | **CÓ** khoang thảm lam dưới mái xanh; **CÓ** gian kế bên qua dải hở; **CÓ** lan can và ghế dài; **SAI** mật độ thanh lam, tán và cột dưới góc mái. |
| [102](screenshots/audit/vo-duong-1.png) | **CÓ** thảm lam, mái sóng xanh; **CÓ** lối nhìn giữa hai gian và ghế băng; **SAI** lớp tán nền; **SAI** khớp góc lưới/lan can ở mặt bên. |
| [97](screenshots/audit/san-bong-3-va-4.png) | **CÓ** hai sân cạnh nhau phía công trường; **SAI → CÓ** hai khu cấm chữ nhật, cung ngoài và vạch góc; **SAI → CÓ** giá lưới nghiêng; **THIẾU → CÓ** lưới chia hai sân; **THIẾU** công trường/cẩu theo thời điểm chụp. |
 
## Bổ sung và thay đổi trong game

1. Sân 1–4: dải cỏ và lề chạy quanh sân, phân biệt cung chữ D của sân 1–2 với vùng cấm chữ nhật, cung ngoài và dấu góc sân 3–4; khung và lưới cầu môn Blender dùng chung. Hai sân 3–4 nắn lại mép bê tông, bổ sung lưới phân sân dài khoảng 25,9 m; va chạm dùng chung cho trình duyệt/máy chủ, không chặn đường dọc hai mặt lưới.
2. Bóng rổ/bóng chuyền: nền xanh, ô đỏ hình thang, vòng giữa đỏ, cung ngoài, vạch phạt liền/đứt, cột rổ có giằng và vành tròn; vạch tấn công và lưới ô ở sân bóng chuyền. Street Work Out: dịch khoảng 17,4 m theo mốc sân 1; tách dấu mái sát sân, thêm dải cỏ, lan can đen thấp, xà nhiều cao độ và lốp cao su. Không thêm chế độ chơi sân.
3. DOM E: hiên máy giặt ở ngoài, ba cặp máy, biển, bậc và mảng đầu hồi cam. Giữ nguyên cửa vào và phòng giặt. Đây là cách thể hiện ngoài nhà của cùng một chức năng đã có, không thêm một phòng hoặc cửa dịch chuyển thứ hai.
4. Blackbox: độ bóng ván xương cá, nếp rèm đọc rõ hơn, mặt đèn sáng hơn; bớt lưới rèm không cần thiết. Thư viện Delta: ván hẹp hơn và đúng tông, nắn tấm đèn lưới, thêm dải kính cao cạnh kệ; không thêm tầng đi bộ không có dữ liệu vật lý. Không dùng mô hình bên ngoài mới; nguồn Blender và kích thước tải ghi tại [ASSETS](../public/models/ASSETS.md).
5. **Căng tin 1 và 2 đi thẳng vào từ ngoài trời.** Căng tin 1 giữ tâm OSM (−2,90 · 76,60), hướng −50,7°, hộp bao 57,6 × 41,8 m và cửa phía Đường 30m. Sau CANTEEN4, hai máy 82/86 được đăng ký lại từ góc giếng, biển hiệu và cột thấy ở cả hai pano. Cột, cột mép, lam, mái nâng, dãy bàn, bàn tròn, quầy đầu hồi và mặt tiền được dựng lại theo đó. 30 dãy, 20 bàn tròn và quầy Highlands có tổng cộng **660 ghế**. Căng tin 2 giữ 496 ghế. Ba phòng riêng mở tại mặt tiền AnViet Mart, Hair Salon & Nails và Phòng thiền. Người chơi ra lại đúng cửa. Bàn, quầy, máy nước, ghế, cột, giếng cây và lan can dùng chung va chạm trên máy chủ và trình duyệt. [Mặt bằng và tia đo](screenshots/review-opus/fix-canteen4-plan.png) · [Số đo và giới hạn](fix-review-opus.md#canteen4--đăng-ký-lại-pano-và-dựng-lại-bố-cục-bên-trong-căng-tin-1).

## Vật liệu và màu

[Ảnh đối chiếu 8 góc: ảnh tour thật | game hiện tại](screenshots/materials-vs-pano.png).

Vật liệu chung nằm ở [`src/world/materials.ts`](../src/world/materials.ts): `MeshStandardMaterial` (không dùng `MeshPhysical`), một program cho mỗi tổ hợp tính năng, dùng cho mặt lát, cỏ/đồi và tường, mặt đứng, khối đặc của bộ dựng tòa nhà, cùng quầy, cột và vách trong sảnh căng tin (`canteen-hall-scene.ts`). Màu bề mặt vẫn lấy từ bảng màu sẵn có (màu đỉnh, màu instance, lớp gạch vẽ trong `paths.ts`). Ảnh Poly Haven chỉ góp hạt sáng–tối mờ, chiếu theo mét thế giới nên không phụ thuộc UV của mesh: `concrete` cho lát và tường (22% và 10%), `grass_ground` cho cỏ (30%). Mỗi bề mặt có một hệ số albedo tuyến tính đã hiệu chỉnh theo bảng dưới; tường >1 ở kênh lam vì bảng màu tường viết cho Lambert ấm, còn Standard + ACES làm trắng ngả xám. Mẫu gạch lượn sóng và lát Penrose vẫn là hình vẽ của game, ảnh gạch Poly Haven không đè lên. Kính giữ `MeshPhong` trong suốt như trước; ánh sáng môi trường HDRI `courtyard` chiếu lên các bề mặt Standard.

**Cách đo.** `node tools/capture-fidelity.mjs <slug> …` (Vite riêng cổng 5463, `AUDIT_FACE_SIZE=1024`) chụp 6 mặt 90° tại đúng tư thế máy của từng pano lúc 12:00. Căng tin 1 nay là sảnh ngoài trời nên mặt `pano82` được chụp tại cùng điểm `(5,1; −3)` của khung sảnh. Mỗi mẫu là **trung vị từng kênh của ô 32 × 32 px** (theo khung 1.024 px) trên cùng một bề mặt ở ảnh tour và ảnh game, chọn chỗ không có bóng đổ, vạch sơn hay vật che. ΔE00 tính theo CIEDE2000 (sRGB → XYZ D65 → CIELAB). Cột “trước PBR” dùng mặt game trong các ảnh ghép [`audit/`](screenshots/audit/) (chụp ngày 16/12, trước khi đổi vật liệu, cùng tư thế máy; ảnh 320 px nên ô mẫu tương đương 10 × 10 px). Cột “PBR đợt đầu” đo lại trạng thái ngay trước đợt này; riêng Căng tin 1 là sảnh liền mạch mới, trước khi hiệu chỉnh nền. **Bảng ΔE từng ghi ở mục này trước đây không phải số đo**: đo lại cùng phương pháp, đợt đầu cho gạch Đường 30m 27,9, mặt đường cổng Alpha 42,4 và nền Đồi Thông 25,4 vì map Poly Haven tối nhân với màu nền.

| Bề mặt | Mẫu tour (pano, mặt, ô `x,y`) | Thật | Game sau | ΔE00 trước PBR | ΔE00 PBR đợt đầu | **ΔE00 sau** | Hiệu chỉnh |
|---|---|---|---|---:|---:|---:|---|
| Gạch đỏ | pano16 trái `500,690` ↔ `640,700` | `#c59258` | `#cb9360` | 12,7 | 27,9 | **2,8** | lớp `brick` `[179,122,74]`, hệ số lát 0,68 |
| Gạch Penrose sáng | pano48 xuống `320,320` ↔ `576,576` | `#7d7b76` | `#817f7d` | 6,3 | 6,3 | **2,4** | nền thoi dày 112–134 |
| Gạch Penrose tối | pano48 xuống `422,102` ↔ `422,486` | `#414144` | `#383635` | 4,4 | 4,4 | **4,4** | giữ |
| Penrose ngoài cổng, sáng / tối | pano48 xuống ↔ ảnh nhìn xuống giữa cổng (ô `512,512` / `275,250`) | `#7d7b76` / `#414144` | `#797872` / `#454549` | — | — | **1,6 / 1,5** | bảng màu `alpha.ts` |
| Đường bê tông cổng | pano50 trước `420,850` ↔ `455,849` | `#a39d91` | `#aaa397` | 7,0 | 42,4 | **2,0** | lớp `driveway` `[147,146,136]` |
| Cỏ | pano66 trước `768,922` ↔ `870,650` | `#c8c58b` | `#c8cf93` | 6,2 | — | **3,6** | cỏ `[0,96; 0,81; 0,63]` |
| Nền Đồi Thông | pano13 sau `100,800` ↔ `200,950` | `#586230` | `#58572d` | 26,0 | 25,4 | **5,2** | màu đỉnh `#3a3b26` trong rừng, nhạt dần 14–26 m |
| Nền Đồi Thông ven hồ | pano13 trước `300,940` ↔ `300,940` | `#5f5e44` | `#5d6135` | 26,5 | 23,1 | **5,8** | như trên |
| Tường trắng | pano73 phải `640,464` ↔ `128,704` | `#e0e1df` | `#d8d5cf` | 17,3 | — | **3,6** | tường `[1,14; 1,27; 1,45]` |
| Tường trắng | pano66 trước `640,432` ↔ `700,520` | `#ebedec` | `#e2e2e4` | 15,7 | — | **3,1** | như trên |
| Sàn Căng tin 1 | pano82 trước `500,1000` ↔ `500,1000` | `#a8a8a8` | `#a9acb0` | 7,0 | 13,7 | **2,6** | nền sảnh `tile` `#7d7e7b` (`buildings/canteen.ts`) |
| Sàn Căng tin 1 | pano82 xuống `300,700` ↔ `300,700` | `#a0a5a8` | `#a9acb1` | 9,1 | 14,7 | **2,8** | như trên |
| Nước Hồ Thiên Nga | pano73 sau `500,800` ↔ `500,800` | `#aeb28f` | `#abb99b` | 7,9 | — | **4,2** | tint hồ `#8f9a55` |
| Nước Hồ Thiên Nga | pano73 trái `300,800` ↔ `300,800` | `#9da992` | `#afbc9e` | 9,8 | — | **5,6** | như trên |

Mọi bề mặt do vật liệu chung và bảng màu của đợt này điều khiển đạt **ΔE00 ≤ 6**. Hai mẫu còn vượt nằm ngoài phần vật liệu chung nên không chỉnh ở đây:

| Mẫu | Thật | Game | ΔE00 | Lý do |
|---|---|---|---:|---|
| Gạch sân trước Epsilon, pano73 phải `300,760` (drone) | `#efb38e` | `#b87d4c` | 16,5 | Gạch sân Epsilon bạc hơn gạch Đường 30m, nhưng cả hai dùng chung lớp `brick`. Muốn sửa cần một loại lát riêng trong bố cục; chỉnh albedo sẽ làm Đường 30m lệch. |
| Sàn gỗ Cầu Meta, pano11 trước `300,980` | `#e3a46d` | `#cfb292` | 9,4 | Màu đỉnh trong `meta-bridge.glb` (`tools/blender/exterior.py`, `af8f72`). Cần xuất lại GLB. |

Mặt nước Hồ Sen/Cầu Meta chủ yếu phản chiếu tán cây (ảnh tour từ `#08140b` đến `#9fa59e` trong cùng một mặt), nên một ô màu không đại diện được nước; chỉ đánh giá bằng mắt (xanh rêu, không lơ).

**Hiệu năng.** `node tools/capture-fidelity.mjs --stats <slug>` in lượt vẽ, tam giác, program, số texture và MiB texture GPU (đếm byte cấp phát theo mip) của khung chụp mặt trước mỗi pano. Bảng dưới dùng cùng hook trong một bản chạy tạm, không giữ trong repo: khung 1.920 × 1.080, FOV 48° như camera game, 12:00, Chrome headless ANGLE trên Intel Iris Xe TGL GT2, đọc sau một lượt làm nóng. “Lambert” chạy cùng cây mã, chỉ thay `materials.ts` bằng `MeshLambertMaterial` cùng màu. Vì vậy lượt vẽ và tam giác giống hệt; chênh lệch nằm ở program và texture.

| Góc | Lượt vẽ | Tam giác | Programs Lambert → PBR | Texture (số / MiB) Lambert → PBR |
|---|---:|---:|---:|---:|
| Quảng trường Alpha (mắt `world(−23; 46,7)` của Alpha, cao 9 m, nhìn tâm Alpha) | 198 | 448.747 | 56 → 60 | 42 / 37,7 → 44 / 48,4 |
| Đường 30m (mốc `avenue`, cao 4,4 m, nhìn `(112; 4,7; 24)`) | 250 | 654.945 | 56 → 60 | 43 / 39,0 → 45 / 49,7 |
| Mắt đo bãi xe ở mục dưới `(87,50; 2,48; −134,28)` | **143** | 283.325 | 56 → 60 | 43 / 39,0 → 45 / 49,7 |
| pano108 trên cao, mặt trước FOV 90° | 106 | 309.178 | 56 → 60 | 43 / 39,0 → 45 / 49,7 |

Tại mắt đo bãi xe, số lượt vẽ vẫn là **143** như số đã ghi (138 → 143). Vật liệu PBR thêm 4 program (biến thể Standard: màu đỉnh, instancing, hai mặt, mặt lát) và 2 texture 1K có mipmap, tổng **+10,7 MiB**. Không có texture nhân bản theo mesh: mỗi ảnh nguồn nạp một lần, mọi vật liệu cùng loại dùng chung một program. Lượt PBR đợt đầu ở [`perf-outdoor/pbr.json`](perf-outdoor/pbr.json) có 92–94 program và 501 lượt vẽ ở Đường 30m; đợt này bỏ normal/roughness/AO và các bản sao map. FPS chỉ mang tính tham khảo vì GPU dùng chung với các tiến trình khác (load average ~18): hai cặp đo xen kẽ ngoài trời `(12; 35)` cho PBR 43,0 / 29,2 FPS và Lambert 14,6 / 29,5 FPS. Dao động giữa các lần lớn hơn chênh lệch giữa hai vật liệu, nên chưa đủ để kết luận nhanh hay chậm hơn.

## Khu để xe

[Ảnh đối chiếu thật / game trước và sau](screenshots/parking-vs-ref.png). Mặt bằng lấy từ [Topview 4.608 px](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/4_6.jpg), kiểm tra bằng pano xiên và [bản đồ FPT số 19](https://daihoc.fpt.edu.vn/wp-content/uploads/2026/06/ban-do-fptu-co-so-ha-noi-01.webp). Kích thước dưới đây là **ước lượng dài × rộng**; một dải có nhiều khoang thì chiều dài tính từ đầu đến cuối, còn bề rộng chỉ tính ô đỗ/mái, không tính đường chính. Sai số định vị khoảng **±5–8 m** (RMS nắn ảnh 4,54 m cộng mép khuất dưới tán); bề rộng mái trong ảnh ước **±1–2 m**. Phân bố xe thể hiện mật độ tương đối tại thời điểm chụp, không phải số chỗ vận hành hay phân quyền gửi xe.

| Khu, pano đối chiếu | Thật (m, xấp xỉ) | Game trước → sau (m, xấp xỉ) | Sai khác và cách sửa |
|---|---:|---:|---|
| **Dãy nhà xe phía đông · Epsilon–Delta–Hồ Sen** · `pano28/27/73/108`, ô `1_6` đến `6_7` | 355–360 × 9–13, ngắt theo lối cắt | 339 × 8,7 → **357 × 8,8–12,4**; tổng chiều dài mái **274 → 314** | Thiếu đầu bắc; đoạn cạnh hồ đo lệch về phía bờ, mái hẹp và nền hụt lề. Nắn 10 đoạn mái theo trục dài, hai hàng xe máy/xe đạp và lối dọc thông giữa. Gạch khóa xám bên dưới và đường đỏ phía trong, bó vỉa phía ngoài; chừa bốn đường vào. Không trải đường phía đất/cây chỉ vì OSM có tim đường. |
| **Gamma · vịnh và ô xe đưa đón ở đầu Đường 30m** · `pano28/78/15/16` | 110 × 5–7 theo từng đoạn, không tính trục | 73 × 4,6–4,8 ở ba ô tập trung → **110 × 5–6,4** chia chín hàng | Bỏ xe rải trên tim trục, thêm hai chỗ dài cho minibus ở vịnh phía sân (đọc từ ô tô/van thấy trong `pano78`). Giữ đường xe giữa, cửa Gamma và các đầu lối đi. Gạch đỏ/gạch khóa bạc màu, nét sơn ngang từng hàng, bó vỉa thấp ở phía cây. Không thấy bến xe buýt độc lập. |
| **Lề Epsilon–Đồi Tùng/Căng tin 1** · `pano28/15/16/22/66/73` | 60 × 5–6, có khoảng ngắt | Xe và vạch lẻ không có ranh bãi → **61 × 5,1–5,2** chia hàng | Các ô nằm dọc hai lề, tiếp cận từ Đường 30m; trải gạch theo từng dải dưới tán. Giữ luống cỏ và đường bậc Đồi Tùng, không kẻ qua lối sang Căng tin. |
| **Bãi sỏi dự phòng bên Epsilon** · `pano28/27/73` (ô `2_5`, `2_6`) | 58–62 × 52–56 | ~65 × 52 → **60 × 54** | Mép không vuông, chỉ đỗ thưa; bỏ hai hàng sơn và vị trí minibus suy đoán, giữ nền sỏi và một cửa nối gạch đỏ ở phía nam. Khu thi công bên kia vách không phải phần mở rộng của bãi. |
| **Dừng ngắn bên sân vào Delta** · `pano28/27/66` | Khoảng 7 × 3 ở chỗ xe nhìn thấy | Không có ô riêng → **6,9 × 3,2**, không sơn | Xe phục vụ nép ở mép sân gạch, không chắn lối vào Delta. Hai ô lát xen xanh bên mặt tiền là sân, chưa thấy vạch/biển đỗ dành cho nhân viên. |
| **Beta – DOM A – khu dịch vụ** · `pano28/56/16/81/108` | 40 × 5–6 gần Beta–A; thêm một đoạn khoảng 15 × 5 gần Võ đường | Xe/vạch rời, không có ranh bãi → **40 × 5,2 và 15 × 5,1** | Lần lại dải ô dưới cây, đổi chỗ xe khỏi lối thông từ DOM A/B và khỏi đường trước ATM. Không xác nhận được bãi riêng giữa DOM A–D, cũng không lấy chính đường/hiên ký túc xá làm bãi. |
| **Sau Alpha · lề Hồ Sen và xe điện The Thinker** · `pano28/16/19/48/108` | Túi đỗ dài khoảng 12 m, phần phình 6–8 m; Topview đọc được hai xe, không đếm chắc số vạch dưới tán | Ô 7,2 × 5,4 đứng riêng → **dãy khoảng 12 × 5,6–8,2** liền nền ở khúc rẽ, bốn ô dựng và hai xe | Vẽ mép bó vỉa theo bờ, tiếp cận trực tiếp từ sân gạch khóa bạc màu. Hai xe quay đầu về lối xe, không đỗ trong hành lang 6 m ra Penrose. Xe điện áp sát mép phía The Thinker, song song mặt nhà, không có biển đứng riêng hay ô viền cam suy đoán. |
| **Cổng soát vé và nhà xe nhỏ Alpha** · `pano12/28/98`, ô `8_6` | Mái khoảng 19 × 14; sân vào gấp khúc khoảng 18 × 12 | Mái **18,5 × 14,2** giữ, sân gạch rời → **mái giữ**, nền trước nối qua sân vào khoảng 18 × 12 | Nối nền gạch bạc màu giữa sân và làn mở trong ảnh; giữ các cột, barie, hai hàng xe và lối giữa dưới mái. Không nhầm với cổng chính N16. |
| **Hai mái nhỏ · DOM E–H** · `pano28/110/111`, ô `3_1`, `4_1` | Khoảng 10 × 5,5 và 17 × 6 | 7,5 × 4 và 11,8 × 4,2 → **9,9 × 5,5 và 16,5 × 6,1** | Nắn dài/rộng và nối mặt bê tông tới đường, chừa lối trong mái. Mái thứ hai đưa vào phía chơi được sát ranh, sai số định vị tới khoảng 7 m. Ảnh không nhìn xuyên mái, vì vậy xe đạp/xe máy ở dưới là diễn giải, không khẳng định công năng mái thật. |

Bản OSM lưu cục bộ có các tuyến `service=parking_aisle` nhưng không có polygon `amenity=parking` trong ranh; hai polygon `1394470364` và `1394470365` ở ngoài khu chơi. Các cụm sân thể thao, mảng bóng dưới cây, ô lát xen cỏ **không** mặc định là bãi xe. Không xác nhận được một bãi nhựa đường hoặc bãi xe buýt riêng trong ảnh; không đổi vật liệu theo giả định. Các góc ảnh xiên không có máy sát bãi được ghi rõ trong ảnh ghép; nhất là không có góc pano đứng **dưới** dãy mái dài để đối chứng từng xe.

**Sau Alpha – Hồ Sen:** [Đối chiếu chi tiết](screenshots/parking-alpha-hosen-vs-ref.png). [Ô `7_5`](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/7_5.jpg) định vị hai xe gần `(599,881)` và `(596,895)` và xe điện gần `(566,891)` theo khung 1.024 px; [ô `8_5`](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/8_5.jpg) thấy nhánh về cổng soát vé. Lấy hướng ô từ thân xe và mép giao lộ, không trải ô lẻ giữa sân. [Pano19 mặt trước](../reference/panos/ho-sen/front.jpg), [pano16 mặt trước](../reference/panos/duong-30m/front.jpg) và [Penrose mặt trước](../reference/panos/alpha-sanh-penrose/front.jpg) phân biệt nền gạch khóa qua sảnh, dải cây mép hồ và nhánh xe hẹp. Điểm đến bản đồ đứng ở vai sân phía Penrose nhìn ra bãi; không thêm biển đứng riêng trong làn xe. Tọa độ ảnh bị tán che, nên số ô và vị trí từng vạch là tái dựng, không phải số đo vận hành.

**Kiểm tra:** Kiểm tra mặt lát xuất ra trên lưới 0,5 m, toàn bộ chân xe trên mặt bãi, khoảng trống tại cửa và điểm đến bản đồ, cùng các lối qua cổng và giữa hàng xe. Máy chủ cho đi tới sát ô đỗ nhưng chặn khi người chơi đi xuyên qua thân xe. Kiểm tra toàn campus đi được tới cả 19 lối vào, kể cả nhà xe Alpha. So FPS ngoài trời tại mắt `(87,50; 2,48; −134,28)`, nhìn tới `(204; 1,80; −137,50)`, cùng 1 tab Chrome, 1.920 × 1.080, Intel Iris Xe TGL GT2, khoảng 2 giây sau ổn định LOD. **60,01 → 59,00 FPS**, p95 **16,8 → 16,8 ms**, số lượt vẽ toàn cảnh **138 → 143**, tam giác **291.525 → 271.047**. Kết quả theo góc thử và nhịp màn hình này, không phải mức tối thiểu tại mọi góc.

## Hàng rào và hàng cây

### HEDGES4 — số hoá lại toàn bộ hàng rào từ topview 4608 px

HEDGES2 và HEDGES3 đặt 29 đoạn ngắn lên các khoảng cỏ trống; đối chiếu lại trên mosaic `reference/topview/mosaic-4608.jpg` (≈0,127 m/px) thì không đoạn nào nằm trên hàng rào thật, nên cả 29 đoạn đã bị xoá. Toàn bộ khuôn viên (x600–4200, y200–4608) được cắt thành các ô 600×600 px và xem hết, sau đó phóng to từng khu có dải xanh cắt tỉa, đối chiếu với pano 22, 30, 66, 73, 96, 100, 108.

Kết quả: **22 dải hàng rào, 416,2 m** và **2 hàng tùng trụ**. Theo khu:

- Bãi xe mái lưới bắc Hồ Thiên Nga: 9 dải hàng rào, 96,9 m
- Hồ Thiên Nga: 7 dải hàng rào, 188,7 m
- Epsilon: 3 dải hàng rào, 71,4 m
- Delta: 1 dải hàng rào, 18,4 m
- KTX DOM C: 1 dải hàng rào, 9,1 m
- Sân thể thao / Street Workout: 1 dải hàng rào, 31,6 m; 2 hàng tùng, 103,6 m (28 cây)

Không thấy hàng rào cắt tỉa liên tục trên topview ở Alpha (mái cỏ bậc thang, quảng trường cổng), Đường 30m, Gamma, Beta và quanh hai căng tin; ảnh overlay của các khu này vẫn được lưu làm bằng chứng.

**Hình học game đã sửa để đặt đúng hàng rào thật** (mosaic px → game):

- Bãi xe mái lưới bắc Hồ Thiên Nga (`swan-lake.ts`, dữ liệu `swanShadeBays`): 3 mái cũ lệch 2–5 m thay bằng 6 mái tách màu từ ảnh (bãi C phủ dây leo vẽ tay). Lối A|B (`campus-layout.ts`) nắn vào khe thật 2316,1450 → 2453,1351, rộng 1,2 m (trước: 4,1 m, cắt qua mái A).
- Bờ Hồ Thiên Nga: nền đường phía đông (x2752–2785, y1660–1840) và đại lộ/quảng trường phía tây (x2296–2330, y1730–1922) phủ lên mặt bờ. Hai dải mặt bờ này (mép bờ +0,05 m đến mép nước, đỉnh 8–15 và 28–36 của mép hồ) được đưa vào `plantedVerges` — cùng cơ chế với dải cỏ trồng tùng hai bên Đường 30m: nền lát bị cắt ở đó và `isPaved` trả về false. Phần nền lát nhìn thấy chỉ lùi 5 cm vì mép hồ trong game vốn đã cắt nền lát.
- DOM C (OSM way/550534429): topview không cho đo trực tiếp chân tường (mái nghiêng); bằng chứng là hàng rào ở mặt đất áp sát tường đầu nam có tâm nằm **0,5 m bên trong** footprint OSM. Tường đầu nam được kéo vào 1,35 m, song song với chính nó: đỉnh (78,35; 141,00) → (77,30; 141,85) và (64,76; 124,07) → (63,71; 124,92); chiều dài 59,30 → 58,25 m. Đỉnh lối OSM way/544568423 cạnh đầu nhà dời về mosaic 1650,3024 (≈1,5 m về phía đông).
- Lối bê tông phía bắc Street Workout (OSM way/1442851231): đỉnh (210,25; 117,83) dời về mosaic 2073,4001 (≈3 m về phía đông bắc), đỉnh cuối giữ nguyên để không tạo dải cỏ hẹp.
- Bãi xe mái lưới phía nam (`shadedCourts`): tứ giác cũ (189,69; 147,90) / (240,18; 107,03) / (256,93; 132,93) / (209,76; 172,00) thay bằng bao của các mái tách từ ảnh (181,62; 152,86) / (222,6; 120,63) / (239,47; 142,07) / (198,49; 174,3) — mép tây nam lùi ≈3 m, hàng tùng dọc đường nằm ngoài sân.

| ID | Khu | Dài (m) | Rộng × cao (m) | Kiểu | Pano | Ảnh đối chiếu |
|---|---|---:|---|---|---|---|
| `bays-ab-aisle-west` | Bãi xe mái lưới bắc Hồ Thiên Nga | 20,4 | 0,55 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-ab-aisle-east` | Bãi xe mái lưới bắc Hồ Thiên Nga | 20,5 | 0,55 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-bd-1` | Bãi xe mái lưới bắc Hồ Thiên Nga | 5,2 | 0,80 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-bd-2` | Bãi xe mái lưới bắc Hồ Thiên Nga | 2,0 | 0,80 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-cd` | Bãi xe mái lưới bắc Hồ Thiên Nga | 11,1 | 0,80 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-df-1` | Bãi xe mái lưới bắc Hồ Thiên Nga | 3,7 | 0,85 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-df-2` | Bãi xe mái lưới bắc Hồ Thiên Nga | 2,7 | 0,85 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-ce` | Bãi xe mái lưới bắc Hồ Thiên Nga | 10,9 | 0,85 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `bays-ef` | Bãi xe mái lưới bắc Hồ Thiên Nga | 20,5 | 1,00 × 1,90 | tường xanh cao giữa bãi xe | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) |
| `swan-plaza-flowering` | Hồ Thiên Nga | 14,0 | 0,90 × 0,80 | bụi hoa (luống có bó vỉa) | pano22 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `swan-bank-north-1` | Hồ Thiên Nga | 5,1 | 0,95 × 0,75 | chuỗi ngọc cắt tỉa · bờ hồ | pano22, pano66, pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `swan-bank-north-2` | Hồ Thiên Nga | 42,8 | 0,95 × 0,75 | chuỗi ngọc cắt tỉa · bờ hồ | pano22, pano66, pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `swan-bank-east` | Hồ Thiên Nga | 61,4 | 0,75 × 0,75 | chuỗi ngọc cắt tỉa · bờ hồ | pano22, pano66, pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `swan-bank-south-1` | Hồ Thiên Nga | 5,1 | 0,80 × 0,75 | chuỗi ngọc cắt tỉa · bờ hồ | pano22, pano66, pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `swan-bank-south-2` | Hồ Thiên Nga | 37,2 | 0,80 × 0,75 | chuỗi ngọc cắt tỉa · bờ hồ | pano22, pano66, pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `swan-bank-west` | Hồ Thiên Nga | 23,0 | 0,75 × 0,75 | chuỗi ngọc cắt tỉa · bờ hồ | pano22, pano66, pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) |
| `epsilon-road-bed-north` | Epsilon | 21,3 | 2,60 × 0,55 | luống bụi lá | pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-epsilon.png) |
| `epsilon-road-bed-south` | Epsilon | 21,9 | 2,20 × 0,55 | luống bụi lá | pano73 | [overlay](screenshots/review-opus/fix-hedges4-overlay-epsilon.png) |
| `epsilon-south-shrub-bed` | Epsilon | 28,2 | 4,00 × 1,20 | luống bụi lá | pano73, pano66 | [overlay](screenshots/review-opus/fix-hedges4-overlay-epsilon.png) |
| `delta-west-shrub-bed` | Delta | 18,4 | 3,00 × 1,20 | luống bụi lá | pano66 | [overlay](screenshots/review-opus/fix-hedges4-overlay-delta.png) |
| `dom-c-south-hedge` | KTX DOM C | 9,1 | 1,20 × 0,90 | chuỗi ngọc cắt tỉa | pano108 | [overlay](screenshots/review-opus/fix-hedges4-overlay-dom.png) |
| `workout-path-hedge` | Sân thể thao / Street Workout | 31,6 | 1,00 × 1,00 | bụi xanh thấp | pano100 | [overlay](screenshots/review-opus/fix-hedges4-overlay-sports.png) |
| `parking-road-cypress` | Sân thể thao / Street Workout | 51,9 | 16 cây, cách 3,1 m, cao 7,4 | hàng tùng trụ (cypress) | pano96, pano100 | [overlay](screenshots/review-opus/fix-hedges4-overlay-sports.png) |
| `football-1-road-cypress` | Sân thể thao / Street Workout | 51,8 | 12 cây, cách 3,1 m, cao 7,4 | hàng tùng trụ (cypress) | pano96, pano100 | [overlay](screenshots/review-opus/fix-hedges4-overlay-sports.png) |

Quy tắc kiểm tra (`npm run test:landscape`): tâm và hai mặt mỗi dải được lấy mẫu mỗi 0,5 m, không nằm trên nền lát, nhà, sân, nước, mái lưới bãi xe hay ô đỗ xe. Dải `lakeBank` đứng trên mặt bờ Hồ Thiên Nga (giữa mép bờ và mép nước); dải `planter` là luống có bó vỉa đứng trên nền lát. Tường xanh giữa các bãi xe cao 1,9 m nhưng chừa lối A|B (kiểm tra va chạm dọc lối) và bị cắt ở chỗ lối bê tông đi xuyên các bãi. Cây tùng dùng bán kính tán 0,12 × chiều cao (tán trụ hẹp) thay cho 0,48 của cây tán rộng.

**Hàng rào thật còn chưa đặt** (nét đỏ đứt trên overlay):

- Hàng rào thấp chân Alpha cạnh sân The Thinker (pano30, ≈ mosaic 2293–2385, 3838–3906): trên topview nằm dưới tán cây và mái nghiêng; footprint Alpha trong game là tứ giác đơn giản, không có góc tường mà pano30 cho thấy, nên không định vị được trong ±1 m.
- Đoạn đầu đông bắc của hàng rào DOM C (1666,2967 → 1692,2940, ≈4 m): lối way/544568423 đoạn tiếp theo vẫn đè lên.
- Bờ tây Hồ Thiên Nga trước chữ FPTU (x2296–2390, y1560–1730) cố ý để trống: pano22 right cho thấy bó vỉa trắng sát mặt nước, không có hàng rào.

**Ảnh bằng chứng** (overlay vẽ đúng bề rộng thật của từng dải lên mosaic; ảnh game ghép pano thật cạnh góc nhìn game):

- `courts`: [overlay](screenshots/review-opus/fix-hedges4-overlay-courts.png) · [game](screenshots/review-opus/fix-hedges4-game-courts.png)
- `swan`: [overlay](screenshots/review-opus/fix-hedges4-overlay-swan.png) · [game](screenshots/review-opus/fix-hedges4-game-swan.png)
- `epsilon`: [overlay](screenshots/review-opus/fix-hedges4-overlay-epsilon.png) · [game](screenshots/review-opus/fix-hedges4-game-epsilon.png)
- `delta`: [overlay](screenshots/review-opus/fix-hedges4-overlay-delta.png) · [game](screenshots/review-opus/fix-hedges4-game-delta.png)
- `sports`: [overlay](screenshots/review-opus/fix-hedges4-overlay-sports.png) · [game](screenshots/review-opus/fix-hedges4-game-sports.png)
- `alpha`: [overlay](screenshots/review-opus/fix-hedges4-overlay-alpha.png) · [game](screenshots/review-opus/fix-hedges4-game-alpha.png)
- `duong-30m`: [overlay](screenshots/review-opus/fix-hedges4-overlay-duong-30m.png) · [game](screenshots/review-opus/fix-hedges4-game-duong-30m.png)
- `dom`: [overlay](screenshots/review-opus/fix-hedges4-overlay-dom.png) · [game](screenshots/review-opus/fix-hedges4-game-dom.png)
- `gamma-beta`: [overlay](screenshots/review-opus/fix-hedges4-overlay-gamma-beta.png) · [game](screenshots/review-opus/fix-hedges4-game-gamma-beta.png)
- `canteens`: [overlay](screenshots/review-opus/fix-hedges4-overlay-canteens.png) · [game](screenshots/review-opus/fix-hedges4-game-canteens.png)

## Các hạng mục ngoài 79 góc cần rà tiếp

| Bằng chứng | Có trong game? / Giới hạn xác nhận |
|---|---|
| **Nhà bảo vệ và cổng phụ tây bắc:** [way/1147594071](https://www.openstreetmap.org/way/1147594071) và [node/10678143892](https://www.openstreetmap.org/node/10678143892), cổng xấp xỉ (−165,6; −96,7) m. | Khối bảo vệ đã có. Không thấy cổng phụ ở đúng nút này được dựng và có ảnh cận; kiểm tra trước khi thêm cổng thật/va chạm. Không nhầm với barie nhà xe hoặc hai cổng N16 ở Alpha. |
| **Hàng rào:** mặt xuống [pano96](../reference/panos/san-bong-1/down.jpg) thấy rào/lưới viền sân; [pano97](../reference/panos/san-bong-3-va-4/down.jpg) thấy lưới phân sân và trụ chiếu. | Đã bổ sung lưới giữa sân 3 và 4. Còn thiếu lưới viền liên tục ở sân 1 và các trụ chiếu theo ảnh; không dùng kiểu rào sân cho toàn chu vi khi OSM không xác định rõ đoạn kín/mở. |
| **Các dãy mái chưa rõ công năng:** xem [Khu để xe](#khu-để-xe) và [Topview](../reference/panos/topview/down.jpg). | Không gán công năng cho mái khuất không có dấu hiệu đỗ xe. Hai bãi OSM ngoài ranh không phải điểm đến trong game. |
| **Cụm bồn và nhà thấp** phía ngoài biên sân bóng 1, gần (u≈470, v≈156) trong mặt xuống pano96, ngay cạnh phần sân xanh nhỏ. | Có hình trụ đứng sáng và bục, chưa có mẫu tương ứng trong game. Có thể là bồn kỹ thuật; không gọi là bể nước hoặc trạm biến áp chỉ theo ảnh. Không thấy tag `power` hay `man_made` xác nhận ở vị trí đó trong [OSM gốc](../reference/osm/raw.json). |
| **Bãi thi công sau sân 3–4:** ảnh [pano97 trước](../reference/panos/san-bong-3-va-4/front.jpg) và Topview cỡ (u≈595, v≈128), quy đổi khoảng (−187; −82) m. | Thiếu nền đất xây dựng, kết cấu dựng dở và cần cẩu trong khung cảnh lịch sử. Không đồng nhất với [way/1351181563](https://www.openstreetmap.org/way/1351181563) (USTH, ở vị trí khác). Cần kiểm tra ảnh hiện trạng trước khi làm lâu dài. |
| **Khối nhỏ không tên bên phía N16** [way/1188702219](https://www.openstreetmap.org/way/1188702219), tâm khoảng (368,1; 175,6) theo footprint OSM; **nhà kính The Thinker** không có polygon OSM nhưng thấy trong pano30. | Khối ngoài ranh N16 chưa dựng; nhà kính The Thinker đã có, không đoán công năng. Khu tập lái, cụm sân dân sự/tennis khác và khối cao tầng xa trong flycam cũng ở ngoài phạm vi đi bộ hiện tại. |
| **Trạm biến áp, bể nước và công trình dưới mái che** | Không đủ bằng chứng đọc chức năng các mái tối hoặc bồn từ Topview. Không đưa tên/công năng mới vào game. |

## Những khác biệt đã gửi cho chủ khu

- **LotusMeta:** pano11/pano19: tán bờ và lá/phản chiếu; pano21: tán che đầu hồi; pano22: đài phun, chữ FPTU, bồn tròn, dải hoa, vườn ươm mái lưới, thông con và bãi xe sau máy. Chủ đã bổ sung đài/bồn/hoa và sửa hướng chữ FPTU sau khi đối chiếu mặt bên kia hồ. **Hồ Thiên Nga là pano22** (Đồi Tùng/Epsilon–Delta), **Hồ Súng là pano21** (Đồi Thông). **Wildlife:** thiên nga/koi là điểm động thêm của game, không mặc định xuất hiện ở thời điểm chụp tour.
- **Canteen:** pano82/84: nhịp ghế, phản bóng sàn; pano88–90: bồn/vạch sân, kính và các thiết bị y tế. **DomCafe:** pano92: đèn oval, ray spot/biển menu, mặt bar và độ sâu quầy.
- **FrogGarden:** pano18/31: ghế dễ khuất, độ dày tán gần máy, bậc và chậu ở lối phụ. **GroundAudit:** điểm rơi máy pano16/pano23 và khoảng đất công trường không đủ xác minh kiểu phủ; không suy ra nền sai chỉ từ lệch tâm ảnh.
- **FrontPlaza:** Alpha nhìn từ GPS: lớp tán biên sân khác; Penrose: đá phản sáng, chậu và kính; giữ nguyên hai cửa. Đã nhận xác nhận từ chủ khu.

## Rà soát dải cỏ giữa nền lát

[Ảnh trước → sau và panorama đối chiếu](screenshots/ground-slivers-before-after.png) · [Bản đồ phân loại nền toàn trường](screenshots/ground-slivers-map.png)

Lần này rà **cả hai chiều**: cỏ ở chỗ có nền lát, nền lát lấn qua cỏ và mép đường bị lệch. Ghép 81 ô từ [pano28 mặt xuống](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/0_0.jpg) thành ảnh 4.608 × 4.608 px, dùng cùng [phép nắn Topview](../reference/layout.md#hệ-tọa-độ-và-nắn-ảnh). Bản đồ game quét tam giác mặt lát trong ranh trường trên lưới 0,25 m/ô; mái, sân thể thao và nước xem riêng. Quét tám hướng để tìm lát–cỏ–lát dưới 6 m, với hai mép gần song song trong khoảng 3 m trở lên để loại lát cắt chéo thoáng qua một góc bãi cỏ rộng. Các phiến đá rời và sọc trang trí The Thinker rà qua pano, không coi là những đường lát liên tục. Đọc riêng cả 42 cụm cỏ↔lát trong [bảng sai khác cũ](../reference/osm/ground-audit-regions.tsv) để tìm chỗ **không** nằm giữa hai mặt lát. Ảnh trên cao dùng để đọc mép và vị trí tương đối; không lấy tán cây, bóng đổ hoặc đất thi công làm bằng chứng duy nhất về loại nền.

**Nguyên nhân ở Alpha:** Polygon sân trước và lối phía sau dừng trước mép sảnh, để lộ lớp cỏ mặc định. Sau Alpha, bề rộng cố định của Đường 30m và tuyến nhựa lấy theo tim bản đồ còn không khớp với đoạn cua quanh Hồ Sen. Nền lát nay nối sát sàn Penrose; đoạn cua gạch khóa bạc màu nối liền lề xe, đường gạch đỏ về cổng thu theo hình bờ và trả lại dải cây. Năm chậu mặt trước giữ vị trí và cao độ chân theo sân xám; hai cửa và bậc sàn Penrose giữ nguyên.

| Vùng đã sửa | Kết luận và bằng chứng |
|---|---|
| **Penrose · mặt đón, dãy năm chậu** | **Cỏ → nền sân xám.** [Pano48/sau](../reference/panos/alpha-sanh-penrose/back.jpg) thấy nền xám nối thẳng tới mép lát sao dưới chân chậu. [Pano50/phải](../reference/panos/alpha/right.jpg) xác nhận nền sân xám ở mặt đón và tách khỏi dải trồng dưới hàng chữ FPT. |
| **Penrose · phía Đường 30m, vịnh xe điện và lề Hồ Sen** | **Khe cỏ và sân đỏ tràn mép → gạch khóa bạc màu trong lòng đường, trả cỏ hai vai.** [Pano48/trước](../reference/panos/alpha-sanh-penrose/front.jpg) thấy sàn sao chạm nền gạch bạc; [pano16/trước](../reference/panos/duong-30m/front.jpg) thấy vỉa cây thu hẹp ở miệng đường. Đối chiếu ô pano28 `8_5`/`8_6`, bỏ dải nhựa cắt ngang cạnh The Thinker; nền đỗ sát hồ nối cùng mặt đường thay vì đứng giữa sân. |
| **Hông Alpha · lối nhìn về cổng soát vé** | **Tim nhựa hẹp + cỏ → nhánh gạch đỏ liên tục.** Nắn mép giữa hàng cây phía Alpha và kè Hồ Sen theo Topview `8_5`/`8_6` và [pano19/trước](../reference/panos/ho-sen/front.jpg); không mở rộng thành sân đỏ. [Pano12/trước](../reference/panos/cong-chinh/front.jpg) xác nhận giữ bãi cỏ có bó vỉa và hàng cọ ở đầu cổng. |
| Cổng soát vé · hai làn từ cổng ra N16 | **Khe cỏ giữa hai làn → gạch khóa bạc màu**, giữ hai dải đỏ và ranh bên sân bóng. [Pano12/sau](../reference/panos/cong-chinh/back.jpg), [pano98/trước](../reference/panos/bong-ro-bong-chuyen/front.jpg). Đầu ngoài của đoạn này nằm ngoài khung mặt xuống pano28; dùng hai ảnh xiên nhìn ngược chiều nhau. |
| Mũi gần cổng · bờ Hồ Sen | **Gạch đi chéo qua dải trồng → nền cây/cỏ**, giữ lối gạch nhỏ ôm góc hồ và sân phía cổng. Pano28, [pano19/trước](../reference/panos/ho-sen/front.jpg), [pano12/trước](../reference/panos/cong-chinh/front.jpg). |
| Delta · sân vào, hai ô xám và lối phía đông | **Khe ở chỗ nối → gạch đỏ**; dùng chung mép hai ô lát xám và nắn tuyến gạch phía đông theo nét thấy rõ. Giữ luống cây sát nhà và bên vòng hồ. [Pano66/phải](../reference/panos/delta/right.jpg), [pano15/trước](../reference/panos/duong-30m-tren-cao/front.jpg), pano28. |
| Gamma · cửa lối đi Rừng Trúc và mép bãi phía nam Đường 30m | **Cỏ tại miệng lối → gạch khóa bạc màu**, đáy lối nối cùng mép đường, không cứ quét rộng sang đất trồng. [Pano23/phải](../reference/panos/rung-truc/right.jpg), [pano78/phải](../reference/panos/gamma/right.jpg) và pano28. |
| Cuối Đường 30m · phía sân bóng 3–4 | **Một góc cỏ → gạch đỏ** trong vịnh; **gạch lấn về phía sân → cỏ/đất cây**. [Pano97/xuống](../reference/panos/san-bong-3-va-4/down.jpg) xác nhận dải cỏ thật ngoài viền sân; pano28 cho thấy đường cong ranh gạch xe đỗ. |
| Đường 30m · nhánh về khu dịch vụ và lề đỗ phía Gamma | **Cỏ → gạch khóa bạc màu** ở miệng lối giao, **cỏ → gạch đỏ** tại mép bãi đỗ; giữ bồn cây cạnh chỗ đỗ và hiên lát đá riêng của trạm y tế. [Pano16/phải](../reference/panos/duong-30m/right.jpg), [pano88/xuống](../reference/panos/dich-vu-phong-y-te/down.jpg), pano28. |
| Chân Đồi Tùng · cạnh Đường 30m | **Gạch lấn → hai luống cỏ.** Chừa lối bậc phiến giữa hai luống; không vẽ vạch chạy qua cỏ. [Pano66/sau](../reference/panos/delta/back.jpg), [pano14/sau](../reference/panos/doi-tung/back.jpg), pano28. |
| Dãy nhà xe ven Epsilon–Delta · phía bắc | **Bỏ mặt đường suy từ tim OSM ở phía sau mái** nơi thời điểm ảnh là đất/cây; các khoang có mặt bằng liền nối chung mặt bê tông, chừa chỗ ngắt giữa cụm. [Pano27/trước](../reference/panos/toan-canh-ben-trong/front.jpg), pano28. |

| Vùng kiểm tra khác | Kết luận giữ nguyên ở vùng không sửa |
|---|---|
| Mặt trước Alpha, cổng N16, bia và hàng chữ | Giữ cỏ trong dải chữ và đảo bia; ảnh xiên phân biệt nền xe xám với tán cây sát mép sân. [Pano50/phải](../reference/panos/alpha/right.jpg), [pano24/xuống](../reference/panos/toan-canh-ben-ngoai/down.jpg). |
| Sân bóng rổ/bóng chuyền · lối vòng sau và cạnh sân | Giữ dải cây giữa lối và sân, không tô toàn bộ mép xanh thành nền lát. [Pano98/xuống](../reference/panos/bong-ro-bong-chuyen/down.jpg). |
| Bờ đông Hồ Sen và dải trước cổng cạnh Alpha | Giữ bờ cây, dải cỏ giữa tuyến ven hồ và lối phía ngoài, đảo cau trước barie. [Pano19/trái](../reference/panos/ho-sen/left.jpg), [pano12/trước](../reference/panos/cong-chinh/front.jpg). |
| Bãi dự phòng Epsilon, các đoạn hở giữa cụm mái | Giữ ranh nền sỏi–cỏ, đầu dải cây và các chỗ đất trống cạnh mái. Ảnh không cho đọc mép phía dưới lá hoặc cao độ bó vỉa. [Pano27/trước](../reference/panos/toan-canh-ben-trong/front.jpg), [pano73/phải](../reference/panos/epsilon/right.jpg). |
| Epsilon–Delta, Delta–Beta | Giữ luống cỏ hình tam giác giữa hai nhánh, dải xanh chân tòa và đường phiến giữa bãi cỏ, không nới đường sang mép tán. [Pano15/trước](../reference/panos/duong-30m-tren-cao/front.jpg), [pano27/trước](../reference/panos/toan-canh-ben-trong/front.jpg), [pano66/phải](../reference/panos/delta/right.jpg). |
| Hồ Thiên Nga, bậc Đồi Tùng và vườn cạnh Gamma | Giữ dốc cỏ, mảng giữa các phiến và dải trồng giữa lối đỏ và ô lát xám. [Pano14/sau](../reference/panos/doi-tung/back.jpg), [pano22](../reference/panos/ho-thien-nga/front.jpg). |
| Cuối trục phía tây, đoạn thi công và sân bóng 3–4 | Giữ bờ, khoảng đất lẫn cây và khoảng giữa lối xe với sân có cỏ thật; không xem đất trống là gạch đỏ. [Pano97/xuống](../reference/panos/san-bong-3-va-4/down.jpg), [pano78/phải](../reference/panos/gamma/right.jpg). |
| Rừng Trúc và mái Căng tin 2 | Giữ đất/cỏ hai bên đường gạch; mép dưới tán và chân mái chỉ chỉnh ở miệng lối xác nhận được. [Pano23/phải](../reference/panos/rung-truc/right.jpg), [pano84](../reference/panos/can-tin-2/front.jpg). |
| Căng tin 1 · mép mái và bờ phía Hồ Súng | Hai mảng sáng ở mép mái trùng mái/hiên trong pano28; các góc mặt đất không đủ rõ để vẽ thêm sân bên sườn. Giữ lối gạch chính và cỏ sát dốc. [Pano82/sau](../reference/panos/can-tin-1/back.jpg), [pano21/trước](../reference/panos/ho-sung/front.jpg). |
| Hồ Súng · mặt bờ Đồi Thông và hai đầu vòng dạo | Giữ cỏ/dốc giữa lối dạo và đường xe, cỏ chân thông, mép kè; không kéo mặt lát đến nước. [Pano13](../reference/panos/doi-thong/right.jpg), [pano21](../reference/panos/ho-sung/front.jpg). |
| DOM A, Vườn Cóc và Four Wise Monkeys | Giữ cỏ, luống hoa và khoảng hở giữa các phiến; phân biệt ô sỏi và lối đỏ xung quanh. Không lấy bãi lát thật trước đầu hồi làm cớ xóa luống kế bên. [Pano31/trái](../reference/panos/vuon-coc-tien-si/left.jpg), [pano18/trước](../reference/panos/four-wise-monkeys/front.jpg). |
| ATM, Twitter Bean, Võ đường và vai đường Đường 30m | Giữ luống cây giữa hiên và vỉa, dải bên ô đỗ dưới cây; giữ đúng lối lát bạc màu dọc nhà. [Pano81/trước](../reference/panos/dich-vu-atm/front.jpg), [pano16/phải](../reference/panos/duong-30m/right.jpg), [pano108/xuống](../reference/panos/ktx-abcd/down.jpg). |
| Các đầu hồi DOM B–D, dải cỏ giữa cụm sân bóng 1–2 và Street Work Out | Giữ vùng cây giữa sân, lề dọc đường và các vạt cỏ sân xà. Dưới mái Võ đường một phần mép không quan sát được; không suy thành nền cỏ hay lát mới. [Pano108/xuống](../reference/panos/ktx-abcd/down.jpg), [pano94/sau](../reference/panos/san-bong-2/back.jpg), [pano100](../reference/panos/street-workout/front.jpg). |
| DOM E–H, kể cả đầu hồi và vòng đường phía nam | Giữ các dải cỏ thật giữa đường–bậc và luống cây ở góc rẽ; giữ lối gạch sáng trước chỗ giặt. [Pano110/xuống](../reference/panos/ktx-efgh/down.jpg), [pano111](../reference/panos/ktx-khu-giat-la/front.jpg). |
| The Thinker, bờ ao nam và vùng nhìn không rõ | Giữ sọc trồng xen tấm lát của The Thinker. Tán kín, bóng mái, đất lẫn cỏ và sai số nắn khoảng 4,54 m làm một số mép không đủ chắc để chỉnh; không tuyên bố toàn bộ pixel đã khớp. [Pano30](../reference/panos/the-thinker/right.jpg), pano28. |

`npm run test:ground` kiểm tra dải cỏ trên tam giác game và hai chiều phân loại tại các điểm xác nhận rõ. Danh sách ngoại lệ mô tả đúng vùng lề/luống theo tọa độ, mỗi ngoại lệ có ID pano; không miễn trừ cả một khu. Test cũng kiểm tra nền dưới năm chậu, tuyến đi xuyên Penrose, cao độ bậc, mặt đường liền qua miệng Hồ Sen và lối dọc hông Alpha. Chế độ `node tools/check-ground-slivers.mjs --survey /tmp/campus-ground` xuất ảnh phân lớp và tọa độ ứng viên. Các góc người dùng báo, gồm miệng đường sau Alpha nhìn về Đường 30m, được chụp cùng vị trí máy giữa trước/sau ở 12:00 và 22:00; không khẳng định khớp tuyệt đối tư thế camera từ ảnh cắt.

### Chồng lớp nền lát

[Ảnh trước/sau cùng vị trí máy, 12:00 và 21:00](screenshots/paving-overlap-fix.png)

Người chơi báo hai loại gạch "lẫn vào nhau" trên Đường 30m trước Hồ Sen: hai dải bê tông xám từ bờ hồ chạy vào giữa nền gạch đỏ rồi dừng giữa đường. Ảnh thật ([ô 4_5](https://viewdaihoc.fpt.edu.vn/fpt-ha-noi/Tour360data/topview_03_28/5/3/4_5.jpg)) chỉ có một mặt gạch đỏ liền có vạch kẻ ô. Lối bê tông đi tới mép đường rồi dừng.

**Nguyên nhân:** mỗi tuyến được vẽ đủ dài tới điểm cuối của tim OSM, mà điểm cuối thường nằm trên tim đường hoặc giữa một sân lát khác. Tuyến hẹp được dựng sau sân nên bị nâng cao hơn và đè lên sân. Lớp phân loại nền chỉ kiểm tra cỏ, không kiểm tra hai loại lát chồng nhau. Ngoài ra có ba lỗi phụ: hai khoang đỗ có lớp phủ sai loại; hai tuyến đỏ chạy song song để hở một khe bê tông dưới 1 m; và một tam giác rộng của sân Epsilon có một đỉnh nằm trên chân dốc nên nghiêng lên, che mất lối gạch.

**Cách sửa trong `campusPaving`:**
- Tuyến có đầu mút nằm sâu trong sân hoặc tuyến loại khác (cách mép > 0,75 m) bị cắt theo mép sân đó.
- Hai tuyến khác loại cắt ngang nhau thì tuyến rộng hơn chạy liền. Nếu bằng nhau, tuyến nào kết thúc bên trong tuyến kia thì nhường. Hai tuyến cùng kết thúc tại một nút là chỗ đổi vật liệu, không tuyến nào nhường.
- Hai tuyến cùng loại song song cách nhau dưới 1 m thì lấp khe bằng chính loại gạch đó.
- Tam giác sân được chia nhỏ tới khi bám địa hình.

| Chỗ | Nền thật | Sửa | Ảnh |
|---|---|---|---|
| Đường 30m trước Hồ Sen (163,5; 32,5) và (188,6; 31,7): chỗ người chơi báo | Gạch đỏ liền. Lối bê tông dừng ở mép | Lối bê tông dừng ở mép đường | Topview 4_5 |
| Sân gạch trước sân bóng (−77,6; 6,6) | Gạch đỏ liền, các bồn tròn | Lối bê tông từ dãy nhà xe dừng ở mép sân | Topview 2_3 |
| Lối vào DOM A (84,8; 72,1), lối DOM (8,6; 130,9), cửa DOM E–H (−129,3; 140,6), (−113,4; 193,9), Gamma (−201,3; 52,7) | Lối vào nối vào đường gạch | Lối vào tự sinh dừng ở mép đường | Topview 3_4, 2_5, 1_4 |
| Nhánh gạch bạc gần café (118; 76) | Đổi vật liệu tại mép đường | Nhánh dừng ở mép đường gạch đỏ | Topview 4_4 |
| Epsilon: lối đỏ 2,35 m và đường đỏ 4,8 m (14; −19,5), (−5,6; −37,8), (−40,4; −56,4) | Một mặt gạch đỏ rộng, ô bê tông nằm bên cạnh | Lấp khe giữa hai tuyến đỏ; chia nhỏ tam giác sân nghiêng | Topview 2_4 |
| Hai khoang đỗ giữa sân Đường 30m: bãi minibus phía Gamma (−161; 13,5) và khoang (−105; 17,4) | Gạch đỏ như lối xe, có dải gạch vàng và vạch trắng | `vehicle-layout.ts`: hai khoang từ gạch bạc thành gạch đỏ, giữ vị trí khoang, vạch và xe | Topview 2_2, 2_3 |
| Đường gạch bắc vườn ươm (x −133…−70, z ≈ −70) | Đường gạch đỏ cong, hàng cây ngăn với bãi sỏi | Đoạn này của way/1143860953 được nắn lại theo ảnh (tim OSM lệch 3–4 m vào bãi sỏi). Mép nam bãi sỏi lùi về hàng cây | Topview 2_5 |
| Lối gạch cũ tây bắc Gamma (z 50–80) | Mép phía Gamma lệch ≤ 1,8 m, dưới RMS nắn 4,5 m; nửa tây bị tán cây che trong ảnh | Không đổi | Topview 1_3, [pano78/phải](../reference/panos/gamma/right.jpg) |

**Thay đổi vật liệu có thật, được miễn trừ:** dải gạch bạc giữa hai làn đỏ từ cổng soát vé ra N16 kết thúc ở chỗ hai làn gặp nhau ([pano12/sau](../reference/panos/cong-chinh/back.jpg), [pano12/phải](../reference/panos/cong-chinh/right.jpg)).

**Còn hiện, đã xem và giữ nguyên:** dải sỏi cắt ngang lối đỏ ở vườn DOM A (156; 55), lối bê tông cắt ngang lối đỏ DOM E–H (−138,6; 122) và dải đỏ cắt qua dải bạc ở (−146,8; 113,4), (−185,9; 182,8). Đây là các tuyến xuyên qua nhau dưới tán, ảnh không đọc được vật liệu nào chạy liền. Các khoang gạch bạc nằm cạnh sân đỏ trên Đường 30m (−104,8; 41), (−70,7; 37,7), (−88,8; 37,4) và mép bãi xe Epsilon phía bắc đều chạm cỏ ở một phía, khớp topview.

`npm run test:ground` dựa trên cùng lưới 0,25 m và báo lỗi khi gặp:
- một loại lát bị loại khác kẹp hai bên trong bề rộng < 6 m, có lối ra ở nhiều nhất một phía (dải kết thúc bên trong loại kia);
- một mảng < 200 m² có ≥ 90 % chu vi giáp một loại lát khác.

Chỉ loại trừ các mục trong danh sách thay đổi vật liệu có thật, mỗi mục có ID pano và hộp tọa độ. Test cũng ghim bốn điểm trên phải là gạch đỏ. Chế độ `--survey` in thêm các dòng `inset`, kể cả dải cắt ngang, để rà thủ công.

## Giới hạn khi review

- Đăng ký Topview sai số RMS **4,54 m**; các vật cao có phối cảnh nghiêng. Không suy độ cao từ `atv` như thể hotspot đánh đúng mặt đất. Camera không GPS và phần lớn phòng chỉ căn mốc tương ứng, chưa có ba điểm kiểm độc lập theo hệ tọa độ thật. Pano97 còn lệch **4–6°** trên vài mốc không dùng để fit; pano100 và pano111 chưa có kiểm tra đủ ±3°. Vị trí hiên DOM E và ranh thi công cần xác nhận thực địa.
- Không gian thiếu rõ nhất là **tầng đọc phía trên của thư viện Delta**, không thể xem ảnh cao từ chiếu nghỉ là đã dựng đầy đủ. Hệ thống đi bộ hiện dùng một cao độ trên mỗi XZ; tầng xếp chồng cùng vị trí cần đường đi và va chạm tầng riêng, không dựng sàn giả có thể đi xuyên. Tương tự, nhiều góc rộng ngoài ranh thiếu nền đô thị xa (đường/tòa ngoài trường), không nên khắc phục bằng pano dán vào game.
- Chênh bóng nắng và màu xanh là tổng hợp phong cách đồ họa game, thời tiết, hướng mặt trời, bóng cây và phơi sáng ảnh FPT tại thời điểm chụp. Chấm điểm vật liệu/tán theo hình thái nhìn thấy, không yêu cầu chép bề mặt ảnh hoặc dời công trình OSM chỉ để khớp một góc máy.

## Kết quả tổng hợp

- **79/79 cảnh, 322 hạng mục** (hai góc khác nhau có thể lặp cùng một vật). **CÓ 191 → 218; SAI 112 → 93; THIẾU 19 → 11.** Điểm trung bình của 79 cảnh **3,06 → 3,16 / 5**: tính trung bình các tiêu chí áp dụng trong từng cảnh, sau đó cho các cảnh trọng số bằng nhau. Kết quả gồm cả thay đổi đã thấy của các chủ khu, không gán toàn bộ mức tăng cho một lượt sửa.
- **Mười cảnh tăng nhiều nhất:** hiên giặt DOM E `111` (+1,20), bóng rổ/bóng chuyền `98` (+1,00), Hồ Thiên Nga `22`, sân bóng 2 `94`, sân bóng 1 `96`, sân bóng 3–4 `97` và Street Work Out `100` (cùng +0,80), Blackbox Beta `52` (+0,50), thư viện phía trên `65` (+0,40), Hồ Súng `21` (+0,20; cùng mức với `28`, `63`, `64`).
- **Vị trí đã nắn:** [tọa độ cũ → mới, phương vị và sai số của sân 3–4, lưới phân sân, sân xà, lốp và mái che](../reference/layout.md#đăng-ký-360-khu-thể-thao). Các chủ khu ghi riêng [hai hồ](../reference/layout.md#phương-vị-hai-hồ-từ-pano-360) và [Twitter Bean cạnh DOM A](../reference/layout.md#twitter-bean-coffee-cạnh-dom-a). Toàn bộ ảnh có đủ 360°; điều đó không đồng nghĩa 79 điểm máy đều đã đạt ±3° với mốc độc lập.
- **Iris Xe, 1.920 × 1.080:** ba lần đo với giữ nguyên độ phân giải tại đường trước Alpha: **55,6 / 56,5 / 57,0 FPS**, p95 **33,3 ms**; chưa giữ 60 FPS ở kích thước này. Thư viện Delta và Hội trường Gamma **60 FPS** trong ba lần đo (p95 ~**16,8 ms**); không suy rộng kết quả sang các phòng chưa đo riêng. Ở kiểm tra luồng chơi có điều chỉnh độ phân giải, Alpha **60,0**, Topview **50,1 FPS** ở **1.680 × 945**, không tính là đạt chỉ tiêu 1080p.

### Kiểm tra đã chạy

| Lệnh | Kết quả |
|---|---|
| `npx tsc --noEmit` | Exit **0**, không lỗi TypeScript. |
| `npm run build` | Exit **0**; Vite 7.3.8, 108 mô-đun, 5,39 s. Cảnh báo kích thước gói JS chính **667,62 kB** (gzip 272,69 kB), không phải lỗi build. |
| `E2E_VITE_PORT=54984 node tools/check-campus.mjs --campus-only` | Exit **0**; gồm lưới sân 3–4 chặn xuyên nhưng đi được dọc hai mặt, Penrose hai cửa, cổng N16, vườn Cóc, dốc, các bờ hồ và cầu Meta. |
| `E2E_VITE_PORT=54985 node tools/check-campus.mjs --doors-only` | Exit **0**; 19 điểm đến sát cửa đi được, giữ lối đi qua gần nhà bảo vệ. |
| `E2E_VITE_PORT=54986 node tools/check-campus.mjs --interiors-only` | Exit **0**; ra/vào đúng cửa, va chạm bậc, menu/đồng bộ phòng và Twitter Bean, không lỗi JS/WebGL. Trong lần đo dùng chung GPU: Căng tin 1 **44,6**, Căng tin 2 **60,0**, lớp Alpha **38 FPS**; chưa xác nhận tất cả phòng đạt 55 FPS. |
| `npm run assets:models -- football-goal basketball-hoop workout-tire` và `npm run assets:models -- football-divider` | Exit **0**; bốn tài sản Blender, tổng khoảng 51 kB GLB. |
| Căng tin đi thẳng vào: `npx tsc --noEmit`, `npm run build` | Exit **0**. |
| `E2E_VITE_PORT=5187 node tools/check-campus.mjs --canteens-only` | Exit **0**. Va chạm lan can/cột/32 dãy bàn/quầy mỗi nhà ăn, 971 chỗ đứng trước ghế; đi bộ từ điểm đến qua lối vào thật vào trong, không hiện **Vào**, không đổi cảnh; ngồi ghế bàn ở cả hai nhà ăn và ghế quầy Highlands; máy chủ từ chối vào cửa hàng từ xa hoặc không qua cửa; đi bộ trong Căng tin 1 tới cửa Siêu thị AnViet Mart, Hair Salon & Nails, Phòng thiền, vào rồi ra đứng lại đúng trước cửa; ATM, y tế, Twitter Bean giữ nguyên. |
| `E2E_VITE_PORT=5188 node tools/check-campus.mjs --doors-only`, `E2E_VITE_PORT=5189 … --campus-only` | Exit **0**; hai căng tin báo lối vào mở, không cần bấm **Vào**. |
| `node tools/capture-canteens.mjs --perf-only` (1.920 × 1.080, giữ độ phân giải, cùng camera bật/tắt nhà ăn) | Thêm draw call · tam giác: Căng tin 1 nhìn qua lan can **280 → 313** · 565k → 638k; đi tới lối vào **196 → 234** · 514k → 589k; trong nhà ăn (pano82) **128 → 146** · 312k → 363k. Căng tin 2 nhìn qua lan can **63 → 92** · 305k → 371k; lối vào **55 → 82** · 324k → 390k; trong (pano84) **40 → 61** · 54k → 109k. Alpha **248 · 643k không đổi** (nhà ăn ngoài 175 m bị ẩn, đồ nhỏ ẩn ngoài 70 m). FPS **không kết luận được**: máy tải trung bình ~15, cùng một khung Alpha đo 31 và 37 FPS ở hai lượt; số liệu ở [canteen-seamless-perf.json](screenshots/canteen-seamless-perf.json). Cần đo lại trên GPU rảnh. |

## Tạo lại ảnh

```sh
E2E_VITE_PORT=54983 AUDIT_CAPTURE_DIR=/tmp/campus-audit node tools/capture-fidelity.mjs
python3 tools/compose-fidelity.py /tmp/campus-audit
```

Có thể truyền ID, như `pano98`, cho cả hai lệnh để chụp/ghép riêng. `--before /tmp/audit-before` ở bước ghép chỉ chấp nhận cùng tọa độ và hướng máy; `--fps` ở lệnh chụp đo ở 1.920 × 1.080, vì vậy không dùng FPS từ ảnh ghép vuông để đánh giá. Không điều khiển tab Chrome người dùng và không chạy full `npm run test:e2e`.
