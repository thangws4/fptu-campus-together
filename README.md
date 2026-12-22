# Campus Together · FPT Hòa Lạc

Game 3D xã hội tiếng Việt trên web: dạo quanh khuôn viên Đại học FPT, gặp bạn bè, trò chuyện và câu cá ở Hồ Sen. Khuôn viên dựng bằng mã; ảnh VR chỉ nằm trong tư liệu tham chiếu.

Avatar nam dùng nguyên mẫu [Chibi Anime Schoolboy của Mint](https://mint.gg/free-3d-models/chibi-anime-schoolboy) (CC0) với bộ xương và chuyển động trong game. Avatar nữ chuyển thể từ [Malfoid Chibi (Draco Malfoy)](https://sketchfab.com/3d-models/malfoid-chibi-draco-malfoy-25dce601e17945a89fac8381fab5f7cc) của **0x00001337**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Bản game đã chỉnh lưới, tư thế, rig, biểu cảm và tủ đồ; không dùng đũa, áo choàng hay cà vạt của mẫu. Xem [ghi công mô hình](public/models/ASSETS.md).

Chín mẫu xe trong khuôn viên do **Campus Together** dựng trong Blender, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), dựa trên tỷ lệ xe phổ thông và ảnh tour FPT Hòa Lạc. Xem [ghi công xe](public/models/ASSETS.md#xe-trong-khuôn-viên) và [bản đồ đối chiếu bãi đỗ](docs/screenshots/parking-vs-ref.png).

## Chạy local

Yêu cầu Node.js ≥22.12, npm và trình duyệt có WebGL 2.

```sh
npm ci
npm run server  # terminal 1: Node WebSocket, mặc định cổng 8787
npm run dev     # terminal 2: Vite, mặc định http://localhost:5173
```

Mở URL trong hai tab để chơi cùng nhau; các thiết bị cùng mạng có thể mở địa chỉ LAN của Vite. Bấm tên ở góc trên phải rồi mở **Ngoại hình → Dáng người** để chọn Nam hoặc Nữ. Nam có một diện mạo cố định. Tủ đồ và kiểu tóc của nữ được giữ khi đổi qua lại. Bấm **Lưu nhân vật** để người chơi khác thấy thay đổi. WASD để đi, giữ Shift để chạy, Space để nhảy, kéo/cuộn chuột để xoay/thu phóng. Trên điện thoại dùng cần ảo, rê trên cảnh để xoay và nút mũi tên để nhảy. `Enter` mở chat, `F` vẫy tay, `M` ngắm từ trên cao. Bấm bản đồ để dịch chuyển; tới Hồ Sen và bấm **Câu cá** (hoặc `E`). Giật cần khi vạch nằm trong vùng xanh để được 10 điểm. Tùy chỉnh và điểm câu cá lưu trong trình duyệt, không có tài khoản hay bảng xếp hạng. Mỗi máy chủ phục vụ một phòng chung.

`HOST` và `PORT` đổi địa chỉ lắng nghe của máy chủ Node; nếu đổi cổng khi chạy Vite local, chỉnh proxy trong `vite.config.ts` cho khớp.

## Triển khai lên Cloudflare

Bản chạy thật ở <https://fptu-campus-together.pages.dev>. Cloudflare Pages phục vụ `dist/`; `functions/play.js` chuyển `/play` vào một Durable Object của Worker `fptu-campus-game` (`worker/`). Worker này không có link công khai, chạy cùng luật chơi với máy chủ Node (`server/game.mjs`), nên mọi người chơi chung một phòng. Đăng nhập một lần bằng `npx wrangler login`, rồi:

```sh
npm run deploy   # vite build, deploy Worker trò chơi rồi deploy trang Pages
```

Mất kết nối ngắn thì trình duyệt tự nối lại đúng chỗ đang đứng. Tab không thao tác 10 phút sẽ bị ngắt; bấm phím hoặc chạm màn hình để vào lại.

## Tư liệu và kiểm tra

```sh
python3 -m pip install Pillow  # hoặc cài python-pillow của hệ điều hành
npm run capture               # thêm -- --force để tải lại cả ảnh đã có
python3 tools/osm-extract.py --offline   # bỏ --offline để lấy dữ liệu OSM mới
python3 tools/register-topview.py        # nắn ảnh Topview theo các mốc OSM
npm run build
npx tsc --noEmit
npx playwright install chromium   # chỉ cần khi không có Google Chrome
npm run test:e2e                  # tự bật/tắt Vite và server trên cổng tạm
```

Bài kiểm tra ghi FPS ở 1920×1080 và lưu ảnh vào `docs/screenshots/`. Trên Linux có X11/Wayland, script tự thử WebGL phần cứng trước; có thể dùng `CHROME_PATH`, `HEADED=1` hoặc `CHROME_FLAGS` để đổi trình duyệt/cấu hình. Đo riêng draw call của 2 và 20 avatar bằng `node tools/profile-avatars.mjs`. Xem [so sánh ảnh](docs/comparison.md) và [nguồn và sai số bố cục](reference/layout.md).

```text
src/                 Vite/TypeScript/Three.js: avatar, camera, HUD và gameplay
  world/             Dữ liệu tọa độ, va chạm và cảnh quan procedural
server/              Luật chơi chung (game.mjs) và máy chủ WebSocket Node.js
worker/              Worker và Durable Object chạy phòng chơi trên Cloudflare
functions/           Pages Function nối /play vào phòng chơi
tools/               Script chụp tư liệu và kiểm tra Playwright
reference/           Ảnh tour, polygon OSM, phép nắn ảnh và kích thước
docs/                Ảnh game và đối chiếu với tour
```
