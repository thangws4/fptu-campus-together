# Hiệu năng ngoài trời

## Cách đo

```sh
node tools/perf-outdoor.mjs after
# Chẩn đoán tùy chọn: --trace, --breakdown, --single, --no-images
BENCH_SCALE=.75 node tools/perf-outdoor.mjs fill --single --no-images
```

Playwright chạy Chrome headed với `--use-gl=angle --use-angle=gl`. WebGL báo **ANGLE Intel Mesa Iris Xe (TGL GT2)**, Three.js r183. Canvas 1920×1080, DPR 1, màn hình 60 Hz. Script chạy Vite riêng ở cổng 5279 và mở WebSocket cổng ngẫu nhiên. Lượt hai tab chạy hai cửa sổ Chrome riêng trên hai màn hình để cả hai tiếp tục vẽ. Mỗi góc làm nóng và đo ~2 giây; FPS là số frame chia cho thời gian lấy mẫu, còn draw calls và tam giác là trung bình theo frame. Không hạ độ phân giải trong các lượt chính.

Cả hai lượt trước và sau đều ghi nhận `pgrep -a chrome` có phiên Chrome của người dùng (`299983 /opt/google/chrome/chrome`). Phiên này không bị đóng hay điều khiển. Kết quả là so sánh liền nhau trong cùng điều kiện, **không phải phép đo cô lập Chrome**. Baseline ở các góc cố định này không tái hiện mức 35 FPS đã báo trước đó. Dữ liệu gốc: [trước](perf-outdoor/before.json), [sau](perf-outdoor/after.json).

Trace và `EXT_disjoint_timer_query_webgl2` cho thấy cả khâu gửi lệnh CPU lẫn khối lượng vẽ GPU đều đáng kể: callback `requestAnimationFrame` trong trace chẩn đoán trung bình 3,43 ms, GPU p95 cao hơn CPU p95 ở cả năm góc trong lượt một tab trước thay đổi. Giảm xuống 75% chiều rộng/cao làm GPU p95 ở Đường 30m giảm từ 8,75 xuống 5,47 ms trong lượt chẩn đoán, nhưng các góc khác không giảm nhất quán. Không có lượt vẽ shadow map để cắt: cảnh dùng bóng tiếp xúc phẳng, nay chỉ vẽ gần. Vì vậy ưu tiên giảm tam giác/draw calls, giữ độ phân giải tối đa khi chạy ổn định và chỉ hạ khi FPS thấp kéo dài.

## Trước → sau: một tab

| Góc | FPS | p95 frame (ms) | Draw calls | Tam giác | p95 CPU (ms) | p95 GPU (ms) | Programs |
|---|---:|---:|---:|---:|---:|---:|---:|
| Alpha | 60 → 60 | 16.8 → 16.7 | 121 → 110 | 343,396 → 269,396 | 3.4 → 2.9 | 10.87 → 10.84 | 21 → 22 |
| Đường 30m | 60 → 60 | 16.7 → 16.8 | 172 → 156 | 479,362 → 417,228 | 4.4 → 3.8 | 10.04 → 10.76 | 21 → 22 |
| Hồ Sen | 60 → 60 | 16.7 → 16.8 | 46 → 57 | 209,560 → 187,031 | 2.2 → 2.5 | 4.22 → 5.61 | 21 → 22 |
| KTX | 60 → 60 | 16.8 → 16.7 | 188 → 165 | 440,617 → 362,596 | 3.5 → 3.1 | 9.86 → 7.51 | 21 → 22 |
| Topview | 60 → 60 | 16.7 → 16.8 | 304 → 227 | 589,195 → 452,603 | 4.9 → 3.5 | 13.31 → 13.20 | 21 → 22 |

## Trước → sau: hai tab

| Góc | Tab | FPS | p95 frame (ms) | Draw calls | Tam giác | p95 CPU (ms) | p95 GPU (ms) | Programs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Alpha | 1 | 58.55 → 58.13 | 18.6 → 18.7 | 123 → 112 | 345,322 → 271,322 | 3.9 → 3.0 | 7.25 → 6.87 | 21 → 22 |
| Alpha | 2 | 60 → 60 | 16.7 → 16.7 | 130 → 112 | 393,290 → 271,322 | 4.0 → 3.1 | 7.62 → 8.78 | 21 → 22 |
| Đường 30m | 1 | 57.06 → 56.43 | 19.1 → 19.1 | 172 → 156 | 479,362 → 417,228 | 4.4 → 4.1 | 6.39 → 6.36 | 21 → 22 |
| Đường 30m | 2 | 60 → 60 | 16.7 → 16.8 | 172 → 156 | 479,362 → 417,228 | 4.5 → 3.9 | 6.16 → 7.95 | 21 → 22 |
| Hồ Sen | 1 | 56.84 → 57.22 | 18.8 → 18.8 | 46 → 57 | 209,560 → 187,031 | 2.6 → 2.3 | 4.95 → 4.71 | 21 → 22 |
| Hồ Sen | 2 | 59.5 → 60 | 16.8 → 16.7 | 46 → 57 | 209,560 → 187,031 | 2.3 → 2.3 | 6.10 → 6.32 | 21 → 22 |
| KTX | 1 | 56.77 → 56.94 | 18.8 → 19.0 | 188 → 165 | 440,617 → 362,596 | 4.2 → 3.9 | 5.53 → 7.71 | 21 → 22 |
| KTX | 2 | 60 → 60 | 16.7 → 16.7 | 188 → 165 | 440,617 → 362,596 | 3.4 → 3.8 | 7.88 → 5.44 | 21 → 22 |
| Topview | 1 | 57.12 → 58.70 | 19.2 → 19.3 | 304 → 227 | 589,195 → 452,603 | 4.7 → 5.0 | 6.53 → 7.01 | 21 → 22 |
| Topview | 2 | 59.50 → 56.47 | 16.8 → 33.3 | 304 → 227 | 589,195 → 452,603 | 4.8 → 4.9 | 6.53 → 6.43 | 21 → 22 |

Lượt sau đạt 60 FPS một tab và tối thiểu 56,43 FPS mỗi tab trong lượt hai tab. Trung bình năm góc ở một tab giảm **14,0% draw calls**, **18,1% tam giác**, và **14,1% p95 CPU**. Ở Hồ Sen, các ô culling thêm draw calls nhưng giảm lượng tam giác. Program tăng một do shader dùng chung cho các kiểu mặt lát. FPS gần trần 60 Hz nên không tăng đồng đều; p95 của tab 2 tại Topview có lúc rớt một nhịp (33,3 ms).

## So ảnh

Hai ảnh cùng camera và thời điểm mặt nước, chụp trực tiếp canvas 1920×1080 ở tỷ lệ 1, không có UI/avatar. SSIM tổng dùng FFmpeg ở `yuv444p` (1 = giống hệt), phần trăm tính trên pixel có ít nhất một kênh RGB lệch hơn 16/255. Sai khác chủ yếu ở tán cây, chi tiết mặt đứng và gợn nước xa. Mặt lát, Đảo Cóc, cầu Meta và họa tiết gần vẫn đọc được như trước.

| Góc | Trước | Sau | SSIM | Pixel lệch >16/255 |
|---|---|---|---:|---:|
| Alpha | ![Alpha trước](perf-outdoor/before-alpha.png) | ![Alpha sau](perf-outdoor/after-alpha.png) | 0.999860 | 0.009% |
| Đường 30m | ![Đường 30m trước](perf-outdoor/before-avenue.png) | ![Đường 30m sau](perf-outdoor/after-avenue.png) | 0.993999 | 0.840% |
| Hồ Sen | ![Hồ Sen trước](perf-outdoor/before-sen.png) | ![Hồ Sen sau](perf-outdoor/after-sen.png) | 0.995294 | 0.667% |
| KTX | ![KTX trước](perf-outdoor/before-dorm.png) | ![KTX sau](perf-outdoor/after-dorm.png) | 0.999069 | 0.132% |
| Topview | ![Topview trước](perf-outdoor/before-topview.png) | ![Topview sau](perf-outdoor/after-topview.png) | 0.998006 | 0.101% |

Để so lại bằng SSIM:

```sh
ffmpeg -i docs/perf-outdoor/before-alpha.png -i docs/perf-outdoor/after-alpha.png \
  -filter_complex '[0:v]format=yuv444p[a];[1:v]format=yuv444p[b];[a][b]ssim' \
  -frames:v 1 -f null -
```

`npx tsc --noEmit` và riêng `checkOutdoorCampus` đều đạt. Script e2e chưa có cờ chỉ chạy ngoài trời; phép kiểm gọi phần này riêng, không chạy phần avatar profiles hay các phòng trong.
