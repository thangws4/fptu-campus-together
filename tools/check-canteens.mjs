import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { walkTo } from './check-interiors.mjs'
import { westHall } from '../src/world/canteen-halls.ts'
import { inside } from './fidelity-audit-poses.mjs'

// Buildings that still open a room menu at their outdoor door.
const roomBuildings = [
  ['clinic', ['dich-vu-phong-y-te']],
  ['dom-cafe', ['khu-dich-vu']],
]
const shops = ['dich-vu-sieu-thi', 'dich-vu-hair-salon-nails', 'dich-vu-phong-thien']

function checkHallLayout(layout, rooms, hall) {
  const { building, plan: frame, hall: data } = hall, at = (x, z) => layout.world(x, z, frame)
  const edge = building.size[0] / 2
  for (const side of [-1, 1]) for (const z of [-4, 4]) {
    assert(layout.canWalk(...layout.world(side * (edge + .58), z, building)), `${data.id}: đi sát lan can bên hông`)
    assert(!layout.canWalk(...layout.world(side * (edge - .18), z, building)), `${data.id}: không đi xuyên lan can`)
  }
  assert(!rooms.exteriorDoors.some(door => door.building === building.id) && !rooms.roomsIn(building.id).length,
    `${data.id}: căng tin mở, cửa không còn menu "Vào"`)
  for (const row of data.rows) assert(!layout.canWalk(...at(row.x, row.z)), `${data.id}: không đi xuyên bàn tại ${row.x}, ${row.z}`)
  for (const stall of [...data.stalls, ...data.backStalls]) {
    const z = data.stalls.includes(stall) ? data.counterZ ?? -data.size[1] / 2 + 1.42 : data.west ? -data.counterZ : data.size[1] / 2 - 1.33
    assert(!layout.canWalk(...at(stall.x, z)), `${data.id}: không đi xuyên quầy ${stall.name}`)
  }
  for (const [x, z] of data.columns) assert(!layout.canWalk(...at(x, z)), `${data.id}: cột tại ${x}, ${z} phải chặn`)
  for (const { x, z } of data.equipment) assert(!layout.canWalk(...at(x, z)), `Equipment at ${x}, ${z}`)
  for (const [x, z] of data.cafeTables) assert(!layout.canWalk(...at(x, z)), `Round table at ${x}, ${z}`)
  for (const id of data.west ? ['pano84'] : ['pano82', 'pano86']) {
    const [x, z] = inside[id]
    assert(layout.canWalk(...layout.world(x, z, hall.frame)), `Blocked registered camera ${id} at ${x}, ${z}`)
  }
  for (const { footprint: [x1, z1, x2, z2] } of hall.colliders) {
    for (const x of [x1, x2]) for (const z of [z1, z2]) {
      assert(layout.inFootprint(...at(x, z), building), `Fixture outside the shell at ${x}, ${z}`)
    }
  }
  const tableSeats = data.rows.reduce((sum, row) => sum + 2 * Math.floor(row.length / .69), 0)
  assert.equal(data.seats.length, tableSeats + data.cafeTables.length * 4 + data.stools.length, 'Unusable chair')
  if (data.west) {
    assert.deepEqual(data.size, [58.3, 36.4])
    assert.deepEqual(data.size, building.size)
    const half = data.size[1] / 2
    const access = layout.buildingDoors.filter(item => item.building === building.id)
    assert.equal(data.openings.length, 4, 'Pano84 shows a gap beside each end of both shop rows')
    assert.equal(access.length, data.openings.length)
    const main = access.find(item => item.id === building.id)
    const spot = layout.landmarks.find(item => item.id === building.id)
    assert.deepEqual(spot.at, main.at)
    const [px, pz] = layout.local(...spot.arrival, frame)
    assert(px < -edge && pz > 0, 'Arrival must be on the bamboo walk beside the kitchen')
    assert.equal(building.entrance.side, 1)
    assert(Math.abs(building.entrance.offset + pz) < .001, 'Map pin must align with the gap')
    const distance = Math.hypot(spot.arrival[0] - main.at[0], spot.arrival[1] - main.at[1])
    for (let t = 0; t <= distance; t += .1) {
      assert(layout.canWalk(spot.arrival[0] - t * Math.sin(spot.yaw), spot.arrival[1] - t * Math.cos(spot.yaw)),
        'Blocked approach from map arrival')
    }
    const [u, v, , azimuth] = inside.pano84
    const eye = layout.local(...layout.world(u, v, hall.frame), frame)
    assert(Math.abs(eye[0] + edge - 7.05) < .01 && Math.abs(eye[1] - data.counterZ - 16) < .05, 'Pano84 rail and counter distances')
    assert(Math.abs(Math.cos(azimuth * Math.PI / 180 - hall.frame.turn - 221.1 * Math.PI / 180) - 1) < .0001, 'Pano84 must face Mango')
    assert(layout.canWalk(-225.07766079756612, 90.20077301570426), 'Original Astra camera must stay clear')
    assert.equal(data.infoSpots.length, 4)
    assert(data.stalls.length >= 3 && data.backStalls.length >= 2, 'Both long sides need continuous shop rows')
    for (const end of [-1, 1]) {
      const stalls = end < 0 ? data.stalls : data.backStalls
      const limit = edge - westHall.sideWall
      let next = -limit
      for (const stall of stalls) {
        assert(Math.abs(stall.x - stall.width / 2 - next) < .001, 'Gap between stalls')
        next += stall.width
      }
      assert(Math.abs(next - limit) < .001, 'Shop row must meet both side walls')
      for (let x = -edge; x <= edge; x += .1) {
        for (const depth of [-data.counterZ, westHall.wallZ, half]) {
          assert(!layout.canWalk(...at(x, end * depth)), `Walkable shop row at ${x}, ${end * depth}`)
        }
      }
      for (const side of [-1, 1]) {
        const gap = data.openings.find(o => o.side === side && end * (o.from + o.to) > 0)
        assert(gap, 'Missing opening between end post and shop')
        const { from, to } = gap, mid = (from + to) / 2
        const [x, z] = at(side * (edge + layout.buildingDoorStandOff), mid)
        assert(access.some(d => Math.hypot(x - d.at[0], z - d.at[1]) < .001), 'Map marker missing at opening')
        for (const v of [from + .4, mid, to - .4]) {
          let lastHeight
          for (let u = edge - 3; u <= edge + 4.2; u += .1) {
            const point = at(side * u, v)
            assert(layout.canWalk(...point), `Blocked passage at ${side * u}, ${v}`)
            const height = layout.walkHeight(...point)
            if (lastHeight !== undefined) assert(Math.abs(height - lastHeight) < .02, 'Step across opening')
            lastHeight = height
            if (u > edge) assert(layout.paths.some(path => path.points.slice(1).some((b, i) =>
              layout.lineDistanceSq(...point, path.points[i], b) < (path.width / 2) ** 2)), 'Missing paved approach')
          }
        }
        for (let depth = 0; depth < Math.min(Math.abs(from), Math.abs(to)); depth += .1) {
          assert(!layout.canWalk(...at(side * (edge - .1), end * depth)), 'Walkable gable rail')
        }
      }
    }
    assert(data.rows.some(row => row.transverse && row.x < -25), 'Missing rail-side tables')
    assert(data.rows.every(row => !row.transverse || row.length < 3), 'Long tables must run across the hall')
  } else {
    for (const { footprint: [left, near, right, far] } of data.holes) {
      for (const { x, z, length } of data.rows) {
        assert(x + .915 <= left || x - .915 >= right || z + length / 2 <= near || z - length / 2 >= far,
          `Table crosses an open court at ${x}, ${z}`)
      }
    }
    assert.equal(data.equipment.filter(item => item.kind === 'cooler').length, 2)
    assert.equal(data.seats.filter(item => item.id.includes('-cafe-')).length, 4 * data.cafeTables.length)
  }
  const seats = layout.canteenSeats.filter(seat => seat.id.startsWith(`${data.id}-`))
  assert.equal(seats.length, data.seats.length)
  for (const seat of seats) assert(layout.canWalk(...seat.stand), `${data.id}: chỗ đứng trước ${seat.id} bị chặn`)
  for (const spot of data.infoSpots) assert(layout.canWalk(...at(...spot.at)), `${data.id}: không đứng được trước ${spot.name}`)
  if (!data.west) for (const { side, from, to } of data.openings) {
    const mid = (from + to) / 2, edge = data.size[0] / 2
    for (const x of [edge - 1.5, edge - .4, edge + .2]) {
      assert(layout.canWalk(...at(side * x, mid)), `${data.id}: lối mở ${side > 0 ? 'phía đường' : 'phía hồ'} phải đi qua được tại ${side * x}, ${mid}`)
    }
    if (side > 0) for (const z of [from - .6, to + .6]) {
      assert(!layout.canWalk(...at(edge - .1, z)), `${data.id}: ngoài lối mở phía đường phải có lan can tại z ${z}`)
    }
    // Pano86L/B: the lake opening steps onto a paved landing that reaches the lakeside walk.
    if (side < 0) for (const z of [from + .3, mid, to - .3]) for (const x of [20.2, 21.5, 22.8, 23.9, 24.6]) {
      const [px, pz] = at(-x, z)
      const paved = layout.pavedAreas.some(area => layout.inRing(px, pz, area.ring)) ||
        layout.paths.some(path => path.points.slice(1).some((b, i) => layout.lineDistanceSq(px, pz, path.points[i], b) < (path.width / 2) ** 2))
      assert(paved && layout.canWalk(px, pz), `${data.id}: chiếu nghỉ phía hồ phải lát và đi được tại ${-x}, ${z}`)
    }
  }
  console.log(`PASS: ${data.name} — lan can, cột, ${data.rows.length} dãy bàn và ${data.stalls.length + data.backStalls.length} quầy chặn đúng; ${seats.length} ghế có chỗ đứng`)
}

export async function checkCanteens({ browser, url, layout, rooms, physics, errors }) {
  for (const hall of layout.canteenPlacements) checkHallLayout(layout, rooms, hall)
  assert.deepEqual(layout.canteenShopLinks.map(link => link.room).sort(), [...shops].sort())
  for (const id of shops) assert(rooms.getRoom(id).linkOnly, `${id} chỉ vào từ cửa trong căng tin`)

  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  try {
    const page = await context.newPage(), actor = { page, yaw: 0 }, listeners = new Set(), denied = []
    let area, lastAction = -Infinity, areaPose, seatedPose, serverSocket
    await page.routeWebSocket('**/play', client => { serverSocket = client.connectToServer() })
    function track(pose) {
      actor.pose = pose
      for (const listener of listeners) listener(pose)
    }
    page.on('websocket', socket => {
      socket.on('framesent', ({ payload }) => {
        const packet = JSON.parse(payload.toString())
        if (packet.type === 'pose' && packet.area === area) track(packet)
      })
      socket.on('framereceived', ({ payload }) => {
        const packet = JSON.parse(payload.toString())
        if (packet.type === 'welcome' || packet.type === 'area') {
          area = packet.area; areaPose = packet.pose
          actor.yaw = packet.pose.yaw + (area === 'outdoor' ? 0 : Math.PI)
          track(areaPose)
        } else if (packet.type === 'seat') {
          seatedPose = packet.pose; track(seatedPose)
        } else if (packet.type === 'notice' && packet.code.startsWith('room-')) denied.push(packet.code)
      })
    })
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`${message.location().url}: ${message.text()}`)
    })
    actor.waitForPose = predicate => {
      if (actor.pose && predicate(actor.pose)) return Promise.resolve()
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          listeners.delete(update)
          reject(new Error(`Không đi tới vị trí yêu cầu từ ${JSON.stringify(actor.pose)}`))
        }, 24_000)
        function update(pose) {
          if (!predicate(pose)) return
          clearTimeout(timeout); listeners.delete(update); resolve()
        }
        listeners.add(update)
      })
    }
    const button = name => page.getByRole('button', { name, exact: true })
    const enter = button('Vào'), exit = button('Ra ngoài'), list = page.locator('#room-list')
    const inArea = id => page.locator(`#scene[data-area="${id}"]`).waitFor({ timeout: 8_000 })
    async function roomCooldown() {
      // The game intentionally rate-limits consecutive room actions to 400 ms.
      const remaining = 420 - (performance.now() - lastAction)
      if (remaining > 0) await delay(remaining)
    }
    async function interact(control) {
      await roomCooldown()
      await control.click(); lastAction = performance.now()
    }
    async function travel(id) {
      const spot = layout.landmarks.find(item => item.id === id)
      await button('Dịch chuyển').click()
      await page.locator(`[data-destination="${id}"]`).click()
      await actor.waitForPose(({ x, z }) => physics.near(x, z, spot.arrival ?? spot.at, .05))
      actor.yaw = spot.yaw ?? layout.spawn.yaw
      return spot
    }
    /** Holds the key whose screen direction best matches each axis-aligned leg, server-confirmed pose by pose. */
    async function walkPath(frame, points, tolerance = .35) {
      await page.bringToFront()
      for (const point of points) {
        const [tx, tz] = layout.world(point[0], point[1], frame)
        for (let leg = 0; leg < 4 && !physics.near(actor.pose.x, actor.pose.z, [tx, tz], tolerance); leg++) {
          const dx = tx - actor.pose.x, dz = tz - actor.pose.z, c = Math.cos(actor.yaw), s = Math.sin(actor.yaw)
          const keys = [['KeyW', -s, -c], ['KeyS', s, c], ['KeyA', -c, s], ['KeyD', c, -s]]
          const [key, kx, kz] = keys.reduce((best, item) => item[1] * dx + item[2] * dz > best[1] * dx + best[2] * dz ? item : best)
          const goal = kx * dx + kz * dz, startX = actor.pose.x, startZ = actor.pose.z
          if (goal < tolerance * .5) continue
          // Outdoor walking is 5.25 m/s: release early and let a short correction leg finish.
          const stop = goal - Math.min(.3, goal * .5)
          await page.keyboard.down(key)
          try {
            await actor.waitForPose(pose => (pose.x - startX) * kx + (pose.z - startZ) * kz >= stop)
          } finally { await page.keyboard.up(key) }
          await actor.waitForPose(pose => pose.motion === 'idle')
        }
        assert(physics.near(actor.pose.x, actor.pose.z, [tx, tz], tolerance + .25), `Đi bộ tới ${point} lệch: ${actor.pose.x}, ${actor.pose.z}`)
      }
    }
    async function measure(label) {
      await page.locator('#scene canvas[data-canteens="ready"]').waitFor()
      await delay(1300)
      const perf = await page.evaluate(async () => {
        const canvas = document.querySelector('#scene canvas'), gl = canvas.getContext('webgl2')
        const extension = gl.getExtension('WEBGL_debug_renderer_info')
        const first = await new Promise(requestAnimationFrame)
        let now = first, frames = 0
        while (now - first < 1800) { now = await new Promise(requestAnimationFrame); frames++ }
        const label = document.querySelector('#fps')
        return { fps: (1000 * frames / (now - first)).toFixed(1), drawCalls: Number(label.dataset.drawCalls), triangles: Number(label.dataset.triangles),
          width: canvas.width, height: canvas.height, gpu: gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER) }
      })
      console.log(`${label} · ${perf.fps} FPS @ ${perf.width}×${perf.height} · ${perf.drawCalls} draw calls, ${perf.triangles} tam giác · ${perf.gpu}`)
    }

    await page.goto(url)
    await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 15_000 })
    await page.bringToFront()
    const atm = await travel('tpbank-atm')
    await page.locator('#place-name').filter({ hasText: /^ATM TPBank · LiveBank$/ }).waitFor()
    assert.equal(area, 'outdoor')
    assert(!await enter.isVisible(), 'ATM là kiosk ngoài trời, không mở menu phòng')
    assert(atm)
    console.log('PASS: ATM TPBank — đúng điểm đến và thẻ thông tin; không có phòng để vào')

    for (const hall of layout.canteenPlacements) {
      const { building, plan: frame, hall: data } = hall
      await travel(building.id)
      await measure(`${data.name} · ngoài lối vào`)
      // Walk straight in through the real opening: no prompt, no scene switch. Hall 1 enters at the arcade's road end.
      const entry = data.openings[0]
      const inside = [data.west ? entry.side * (data.size[0] / 2 - 3.5) : 16.33, (entry.from + entry.to) / 2]
      await walkPath(frame, [inside])
      assert.equal(area, 'outdoor', `${data.name} không chuyển cảnh khi đi vào`)
      assert(layout.inFootprint(actor.pose.x, actor.pose.z, building), `${data.name}: máy chủ xác nhận người chơi đã ở trong nhà ăn`)
      assert(!await enter.isVisible(), `${data.name}: đi vào không cần bấm "Vào"`)
      assert(Math.abs(actor.pose.y - layout.walkHeight(actor.pose.x, actor.pose.z)) < .02, 'Chân đứng trên sàn nhà ăn')
      console.log(`PASS: ${data.name} — đi thẳng từ lối vào thật vào trong, không hiện "Vào", không đổi cảnh`)

      // Hall 1: up the aisle between the yellow and blue rows to the entrance cross-aisle, then the first yellow chair.
      const local = seat => layout.local(...seat.stand, frame)
      const aisle = data.west ? [data.infoSpots.find(spot => spot.id === 'blue-aisle').at[0], inside[1]] : [13.54, 8]
      const distance = seat => Math.hypot(local(seat)[0] - aisle[0], local(seat)[1] - aisle[1])
      const seat = layout.canteenSeats.filter(item => item.id.startsWith(`${data.id}-table`) &&
        (data.west ? Math.abs(local(item)[0] - aisle[0]) < .75 : local(item)[0] < 14 && Math.abs(local(item)[1] - aisle[1]) < .45))
        .reduce((best, item) => distance(item) < distance(best) ? item : best)
      const [sx, sz] = local(seat)
      // Hall 1 returns to the cross-aisle past the blue rows, then approaches the chair as before.
      if (!data.west) await walkPath(frame, [[aisle[0], inside[1]], aisle, [16.33, aisle[1]]], .35)
      await walkPath(frame, data.west ? [aisle, [aisle[0], sz], [sx, sz]] : [[sx, sz]], .15)
      await button('Ngồi').waitFor()
      seatedPose = undefined
      await interact(button('Ngồi'))
      await button('Đứng dậy').waitFor()
      assert.equal(seatedPose?.motion, 'sit')
      assert.deepEqual([seatedPose.x, seatedPose.y, seatedPose.z], seat.at, 'Phải ngồi vào đúng ghế vừa tiếp cận')
      await measure(`${data.name} · ngồi trong nhà ăn`)
      await interact(button('Đứng dậy'))
      await actor.waitForPose(p => p.motion === 'idle' && physics.near(p.x, p.z, seat.stand, .02))
      console.log(`PASS: ${data.name} — ngồi ghế ${seat.id} ngay trong thế giới ngoài trời rồi đứng dậy`)

      if (!data.fronts.length) continue
      const front = -12.4
      const coffee = data.fronts.find(item => item.kind === 'coffee')
      const stool = layout.canteenSeats.find(item => item.id === `${data.id}-highlands-3`)
      await walkPath(frame, [[13.54, 8], [13.54, front], [local(stool)[0], front], local(stool)], .15)
      await interact(button('Ngồi'))
      await button('Đứng dậy').waitFor()
      assert.deepEqual([seatedPose.x, seatedPose.y, seatedPose.z], stool.at, 'Ngồi đúng ghế quầy Highlands')
      await interact(button('Đứng dậy'))
      await actor.waitForPose(p => p.motion === 'idle')
      assert(coffee && !coffee.room, 'Highlands là quầy mở, không có phòng riêng')
      console.log('PASS: Highlands Coffee — quầy mở, ngồi ghế quầy ngay trong căng tin')

      await roomCooldown()
      serverSocket.send(JSON.stringify({ type: 'enter', area: 'outdoor', room: shops[0] }))
      await page.locator('#toast').getByText('Không thể vào phòng này.', { exact: true }).waitFor()
      assert.equal(denied.shift(), 'room-invalid')
      serverSocket.send(JSON.stringify({ type: 'enter', area: 'outdoor', room: shops[0], viaLink: true }))
      await page.locator('#toast').getByText('Hãy đứng gần mặt tiền để vào.', { exact: true }).waitFor()
      assert.equal(denied.shift(), 'room-link')
      assert.equal(area, 'outdoor', 'Gửi link từ xa hoặc không qua cửa không được vào cửa hàng')
      console.log('PASS: Máy chủ từ chối vào cửa hàng từ xa hoặc không qua cửa')

      await walkPath(frame, [[local(stool)[0], front]])
      for (const target of shops) {
        const link = layout.canteenShopLinks.find(item => item.room === target), shop = rooms.getRoom(target)
        const [lx, lz] = layout.local(...link.at, frame)
        await walkPath(frame, [[lx, front], [lx, lz]])
        await button(link.label).waitFor({ timeout: 4000 })
        await interact(button(link.label))
        await inArea(target)
        assert.equal(area, target, 'Máy chủ phải xác nhận cửa hàng đã chọn')
        await walkTo(actor, shop, physics, p => physics.near(p.x, p.z, shop.exit.at, shop.exit.range * .77))
        await interact(exit)
        await inArea('outdoor')
        assert(physics.near(areaPose.x, areaPose.z, link.at, .015), `Ra ${shop.name} phải về ngay trước cửa trong căng tin`)
        console.log(`PASS: Đi bộ trong căng tin tới cửa ${shop.name}, bấm "${link.label}", vào rồi ra đúng trước cửa`)
        await walkPath(frame, [[lx, front]])
      }
    }

    for (const [building, ids] of roomBuildings) {
      const door = layout.buildingDoors.find(item => item.building === building)
      await button('Dịch chuyển').click()
      await page.locator(`[data-destination="${building}"]`).click()
      // Start outside the interaction radius: the landmark must land in the signed approach.
      await actor.waitForPose(({ x, z }) => physics.near(x, z, door.at, 6) && !physics.near(x, z, door.at, physics.doorRange))
      assert(!await enter.isVisible(), `Phải đi bộ từ điểm đến tới cửa ${building}`)
      await page.keyboard.down('KeyW')
      try { await enter.waitFor({ timeout: 8_000 }) } finally { await page.keyboard.up('KeyW') }
      for (const id of ids) {
        await enter.click()
        const room = rooms.getRoom(id)
        assert.deepEqual(await list.getByRole('button').allTextContents(), ids.map(item => `Tầng ${rooms.getRoom(item).floor} · ${rooms.getRoom(item).name}`))
        await interact(list.getByRole('button', { name: `Tầng ${room.floor} · ${room.name}`, exact: true }))
        await inArea(id)
        assert.equal(area, id, 'Máy chủ phải xác nhận đúng phòng đã chọn')
        await walkTo(actor, room, physics, p => physics.near(p.x, p.z, room.exit.at, room.exit.range * .77))
        await interact(exit)
        await inArea('outdoor')
        assert(physics.near(areaPose.x, areaPose.z, door.at, .015), `Ra ngoài ${id} phải tới đúng cửa ${building}`)
      }
      console.log(`PASS: ${building} — dịch chuyển, đi bộ tới cửa, vào và ra đủ ${ids.length} phòng đúng cửa`)
    }
    assert.deepEqual(denied, [], 'Cửa và ghế không được trả lỗi khoảng cách hoặc trạng thái')
  } finally { await context.close() }
}
