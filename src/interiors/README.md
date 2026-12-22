# Nội thất Campus Together

Đến gần cửa tòa nhà và nhấn **E** hoặc chạm **Vào** để mở menu phòng/tầng. Nếu tòa có nhiều phòng, trong phòng có thể mở lại menu ngay tại lối ra. Cách này không buộc tải các phòng lân cận và cho phép thêm phòng từng bước. Tòa chưa có phòng được đăng ký vẫn có nút ở cửa và menu báo chưa mở.

## Đăng ký phòng

- Tạo `rooms/<id>.ts`, export một định nghĩa từ `defineRoom({ … })`, rồi thêm đúng một dòng `import './rooms/<id>.ts'` vào `registry.ts`. ID duy nhất (không trùng `outdoor`); `building` phải là ID trong `buildings` và có lối vào trong `buildingDoors` (dùng `service` cho các cửa hàng trong Căng tin 1). Căng tin 1/2 không còn là phòng: bàn ghế và quầy nằm ngoài trời theo `src/world/canteen-halls.ts`. Phòng chỉ mở từ cửa mặt tiền trong một nhà ăn (Siêu thị, Hair Salon, Phòng thiền) đặt `linkOnly: true`; nó không xuất hiện trong menu cửa tòa nhà, máy chủ chỉ cho vào khi người chơi đứng trong tầm cửa đó.
- Metadata là **dữ liệu thuần** dùng được ở server và browser. Chỉ import Three.js, asset hoặc builder dành cho trình duyệt bên trong `build()`. Import runtime trên đường dẫn server phải có đuôi `.ts` cho Node. `build()` trả về `root`, `walkable`, `colliders`, `floorLevels` (nếu có), `spawn`, `exit`, `seats`, `infoSpots`, `dispose()` và dùng đúng metadata đã đăng ký, không khai báo một bộ va chạm riêng cho client.
- Tọa độ theo mét, tại tâm phòng; `size: [rộng X, sâu Z, cao Y]`, sàn mặc định `y=0`. `floor` là số tầng hiển thị, không phải cao độ. Yaw theo hướng `[sin(yaw), cos(yaw)]` trên XZ, tính bằng radian. Dùng tỉ lệ thực tế; avatar đứng cao khoảng 1,49 m.
- `walkable`: danh sách chữ nhật `[minX, minZ, maxX, maxZ]` trong vỏ phòng. Để đi qua mép nối hai vùng, chúng phải chồng lên nhau ít nhất hai lần bán kính avatar (2 × 0,33 m). `colliders`: footprint + `bottom`/`top` theo Y, dùng cho đồ lớn, vách và camera. Đặt nhiều hộp nhỏ cho đồ có hình phức tạp. `spawn` và `seat.stand` phải nằm trong vùng đi được và không trùng vật cản; server thử giãn các vị trí spawn khi có nhiều người.
- `floorLevels?: readonly FloorLevel[]`: mỗi vùng có `footprint: [minX, minZ, maxX, maxZ]`, `height` là cao độ mặt sàn. Thêm `rise: { axis: 'x' | 'z', to }` để dốc tuyến tính từ `height` tại cạnh min đến `to` tại cạnh max. Vùng chồng nhau lấy mặt cao nhất, vùng không khai báo giữ `y=0`. Người chơi tự bước lên/xuống chênh tối đa 0,45 m; cao hơn là vách, kể cả đang nhảy. `spawn` và `seat.stand` tự dùng cao độ mặt đất; `seat.at[1]` và `colliders.bottom`/`top` luôn là Y tuyệt đối, tính cả cao độ bậc.
- `exit` là tâm và bán kính tương tác bên trong phòng, không phải lỗ xuyên ra ngoài scene. Khi vào, server lưu đúng cửa ngoài trời dùng để trở về, kể cả khi đổi phòng/tầng. Chừa lối đi từ cửa đến chỗ đứng trước mỗi ghế; nút ra ngoài được ưu tiên nếu vùng tương tác chồng nhau.
- `seats`: `stand: [x,z]` là chỗ đứng để kích hoạt/đứng dậy; `at: [x,y,z]` là tâm mặt ghế hoặc nệm, không phải điểm đi bộ. `motion: 'sit'` hướng chân theo yaw; `motion: 'lie'` đặt đầu theo hướng ngược yaw. Với ghế, `pose` tùy chọn chọn kiểu ngồi: `'chair'` (mặc định khi bỏ trống), `'desk'` (bàn học), `'laptop'` (dùng máy tính), `'sofa'` hoặc `'auditorium'` (ghế hội trường). Với giường dùng `motion: 'lie'` và bỏ trống `pose`. `range` tính từ `stand` (mặc định 1,25 m). Tên `name` mô tả vật thể; `id` duy nhất trong phòng. Server độc quyền chỗ ngồi, không chấp nhận client tự gửi pose `sit`/`lie`. Client lấy kiểu ngồi từ metadata ghế ứng với vị trí và hướng server gửi, nên giữ tổ hợp `motion`/`at`/`yaw` riêng cho mỗi chỗ. Nhấn **E** hoặc **Đứng dậy** để rời ghế/giường.
- `reach` tùy chọn cho `'desk'` và `'laptop'`: điểm chạm bàn hoặc bàn phím, tính bằng mét từ `at`. `forward` đo theo yaw ghế, `height` đo lên từ mặt ghế, `lateral` dương về bên phải và mặc định 0. Chỉ đặt khi đã đo đạo cụ và điểm chạm chung không phù hợp. Metadata này chỉ chỉnh tay nhân vật, không đổi va chạm hoặc dữ liệu mạng. Chạy `node --experimental-strip-types tools/check-seat-yaw.mjs` để kiểm tra hướng ghế so với mặt bàn.
- `infoSpots` là `Location[]` theo tọa độ phòng; khi đến gần, thẻ thông tin hiển thị nội dung và biểu tượng `icon`. Mặc định phạm vi 2 m, có thể đặt `range` riêng. Không xuất hiện trong menu dịch chuyển của khuôn viên.

## Dựng hình

Dùng `centered()` cho collider chữ nhật khai báo theo tâm/kích thước và `infoSpot({ … })` cho điểm thông tin. `seeded()` cho chi tiết trang trí có thể tái tạo; giữ nguyên seed và thuật toán khi sửa phòng có sẵn (`'xorshift'` cho các họa tiết Beta/Delta).

Trong `build()`, dùng `canvasTexture(w, h, paint)` cho họa tiết canvas (mặc định sRGB, anisotropy 4). Dùng `instanceRoomBoxes()` cho hộp, hoặc nhóm chi tiết theo loại với `groupPart()` và dùng `instanceBatch()` cho mỗi nhóm có cùng geometry và material. Giữ nguyên cách nhóm, thứ tự và góc xoay khi thay đổi phòng có sẵn để không đổi hình ảnh hoặc số lượt vẽ.

`buildRoom()` dựng sàn, trần, tường, ô cửa/cửa sổ, đèn và các hộp gộp theo loại vật liệu. Tường `north/south` dùng tọa độ X cho `from/to`; `west/east` dùng Z. `bottom/top` theo Y. Kích thước lỗ phải nằm trong tường; lỗ cửa chỉ để hiển thị, `exit`/`walkable` vẫn quyết định hành vi. Có thể gọi `instanceRoomBoxes()` để thêm mẻ chi tiết tĩnh hoặc thêm mesh vào `result.root`. `dispose()` của builder giải phóng geometry, material, texture gắn trực tiếp trên material và bộ đệm instancing thuộc cây phòng; không đưa tài nguyên dùng chung giữa phòng vào cây nếu dùng cơ chế đó. Tài nguyên ngoài cây hoặc texture trong shader uniforms phải giải phóng trong `dispose()` của phòng. Việc tải module/assets có thể bất đồng bộ; nếu người chơi chuyển khu khi đang tải, app tự dispose bản dựng đến muộn.

Để dựng bậc/dốc từ metadata, truyền `floorLevels: {}` vào tùy chọn của `buildRoom()`. Có thể dùng `floorLevels: { material }` với một `THREE.Material` thuộc sở hữu riêng của phòng; builder giải phóng vật liệu đó khi rời phòng. Nếu đã tự dựng mặt sàn, giữ metadata nhưng không bật tùy chọn hình học này. Đừng thêm chính hình khối bậc/dốc vào `colliders`, nếu không người chơi sẽ bị tường giả chặn cả khi lên bậc hợp lệ.

Với phòng có GLB, dùng `models.complete(room, finish)` để gắn mô hình (hoặc dựng hình thay thế nếu tải thất bại) trước khi hoàn thiện phòng. Nếu cần tạo hình học vỏ sau bước này, dùng `roomShell(layout)` rồi truyền phòng đó vào `buildRoom(layout, style, room)` trong `finish`. Nếu một bước thất bại, `complete()` giải phóng cả mô hình đã gắn và cảnh dựng dở.

Ví dụ giảng đường năm bậc, mỗi bậc cao thêm 0,3 m:

```ts
import { defineRoom, type FloorLevel, type RoomLayout } from '../types.ts'

const floorLevels = Array.from({ length: 5 }, (_, i): FloorLevel => ({
  footprint: [-5.5, 2 - (i + 1) * 1.2, 5.5, 2 - i * 1.2],
  height: (i + 1) * .3,
}))

const layout = {
  id: 'beta-b101', name: 'Giảng đường B101', building: 'beta', floor: 1,
  size: [11, 8, 4.7], walkable: [[-5.5, -4, 5.5, 4]],
  floorLevels, colliders: [],
  spawn: { at: [0, 2.8], yaw: Math.PI },
  exit: { at: [0, 3.6], range: 1.4 }, seats: [], infoSpots: [],
} satisfies RoomLayout

export const betaB101 = defineRoom({
  ...layout,
  async build() {
    const { buildRoom } = await import('../builder.ts')
    return buildRoom(layout, {
      floor: 0xb29f87, floorLevels: {},
      openings: [{ wall: 'south', from: -.8, to: .8, bottom: 0, top: 2.5 }],
      lights: [[-2.7, 0], [2.7, 0]],
    })
  },
})
```

Mỗi ID phòng có một khu multiplayer riêng. Server xác thực chuyển khu, phạm vi cửa/ghế, bước di chuyển, va chạm và độ cao; chỉ danh sách/pose/hồ sơ của khu hiện tại được đồng bộ. Chat là kênh chung; bong bóng chat, tên và biểu cảm chỉ hiển thị cho nhân vật trong cùng khu. Trong phòng, bản đồ nhỏ hiển thị sơ đồ phòng; dịch chuyển khuôn viên và góc nhìn từ trên cao chỉ mở ngoài trời. Scene ngoài trời không được render khi ở trong phòng.

Chạy riêng kiểm tra hai tab, không chạy cả suite: `node tools/check-campus.mjs --interiors-only`.

| Ảnh kiểm tra | Đối chiếu |
| --- | --- |
| [Điểm vào Alpha](../../docs/screenshots/interior-alpha-entrance.png) | [Lối có mái che và cột sảnh Penrose](../../reference/panos/alpha-sanh-penrose/right.jpg) |
| [Hai người trong phòng học Alpha](../../docs/screenshots/interior-alpha-room.png) | [Phòng học điển hình trong tour](../../reference/panos/alpha-phong-hoc-dien-hinh/front.jpg). |