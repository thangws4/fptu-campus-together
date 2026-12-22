import assert from 'node:assert/strict'

export async function checkBuildingArrivals({ browser, url, layout, rooms, physics, errors }) {
  const approaches = []
  const alphaDoors = layout.buildingDoors.filter(door => door.building === 'alpha')
  assert.deepEqual(alphaDoors.map(door => door.id).sort(), ['alpha-left', 'alpha-right'])
  for (const door of layout.buildingDoors) {
    const { building, at: [x, z], yaw } = door
    const destination = layout.landmarks.find(item => item.id === building)
    const spot = destination && physics.near(x, z, destination.at, .025) ? destination : undefined
    if (building === 'guardhouse') {
      assert(!destination, 'Nhà bảo vệ không cần một mục dịch chuyển riêng')
    } else {
      assert(destination?.arrival && Number.isFinite(destination.yaw), `Thiếu điểm đến hoặc hướng nhìn cho ${building}`)
    }
    // Entrances without their own map pin still need a short, unobstructed approach.
    const [ax, az] = spot?.arrival ?? [x + 2.8 * Math.sin(yaw), z + 2.8 * Math.cos(yaw)]
    const fromDoorX = ax - x, fromDoorZ = az - z, distance = Math.hypot(fromDoorX, fromDoorZ)
    const forwardX = Math.sin(spot?.yaw ?? yaw), forwardZ = Math.cos(spot?.yaw ?? yaw)
    assert(distance <= 6, `Điểm đến ${building} cách cửa quá 6 m: ${distance.toFixed(2)} m`)
    assert(forwardX * fromDoorX + forwardZ * fromDoorZ > 0 && Math.abs(forwardZ * fromDoorX - forwardX * fromDoorZ) < .1,
      `Hướng đi thẳng từ điểm đến phải trỏ vào cửa ${building}`)
    for (let offset = 0; offset < distance; offset += .1) {
      assert(layout.canWalk(ax - offset * forwardX, az - offset * forwardZ), `Lối đi từ điểm đến ${building} bị chặn sau ${offset.toFixed(1)} m`)
    }
    assert(layout.canWalk(x, z), `Điểm trước cửa ${building} phải đi bộ tới được`)
    if (building === 'alpha') {
      const alpha = layout.buildings.find(f => f.id === building)
      const [u, v] = layout.local(x, z, alpha)
      const correctWall = door.id === 'alpha-left' ? u > layout.penrose.left && u < -7 : u < layout.penrose.right && u > 7
      assert(correctWall && v > layout.penrose.tileBack && v < layout.penrose.tileFront, `Cửa kính ${door.id} phải nằm đúng vách sảnh Penrose`)
      assert.equal(layout.walkHeight(ax, az), .159, 'Dịch chuyển Alpha phải đặt người chơi trên gạch sảnh, không ở sân trước')
    }
    if (spot) approaches.push({ door, spot, opensRooms: rooms.roomsIn(building).length > 0 })
  }

  const context = await browser.newContext({ viewport: { width: 1100, height: 720 }, deviceScaleFactor: 1 })
  try {
    const page = await context.newPage()
    let id, pose, onPose
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`${message.location().url}: ${message.text()}`)
    })
    page.on('websocket', socket => socket.on('framereceived', ({ payload }) => {
      const packet = JSON.parse(payload.toString())
      if (packet.type === 'welcome') id = packet.id
      const updated = packet.type === 'snapshot' && packet.poses.find(item => item.id === id)
      if (updated) { pose = updated; onPose?.(updated) }
    }))
    function waitForPose(accept, where) {
      if (pose && accept(pose)) return Promise.resolve()
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          onPose = undefined
          reject(new Error(`Máy chủ không xác nhận vị trí ${where}: ${JSON.stringify(pose)}`))
        }, 8000)
        onPose = next => {
          if (!accept(next)) return
          clearTimeout(timer); onPose = undefined; resolve()
        }
      })
    }
    const enter = page.getByRole('button', { name: 'Vào', exact: true })
    await page.goto(url)
    await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 15_000 })
    for (const { door, spot, opensRooms } of approaches) {
      await page.getByRole('button', { name: 'Dịch chuyển', exact: true }).click()
      await page.locator(`[data-destination="${spot.id}"]`).click()
      await waitForPose(({ x, z }) => physics.near(x, z, spot.arrival, .02), `dịch chuyển tới ${spot.name}`)
      assert(!await enter.isVisible(), `Chưa đi bộ tới cửa ${spot.name} thì chưa hiện Vào`)
      await page.keyboard.down('KeyW')
      try {
        if (opensRooms) await enter.waitFor({ timeout: 8000 })
        await waitForPose(({ x, z }) => physics.near(x, z, door.at, opensRooms ? physics.doorRange + .02 : .9), `đi bộ tới cửa ${spot.name}`)
        if (!opensRooms) assert(!await enter.isVisible(), `${spot.name} có lối đi mở nhưng không có phòng để chọn`)
      } catch (error) {
        throw new Error(`Không thể đi thẳng từ bản đồ tới cửa ${spot.name}`, { cause: error })
      } finally { await page.keyboard.up('KeyW') }
      console.log(`PASS: ${spot.name} — dịch chuyển rồi đi thẳng tới ${opensRooms ? 'nút Vào' : 'lối vào mở, không cần bấm Vào'}`)
    }
    console.log(`PASS: ${approaches.length} điểm đến sát cửa; lối đi nhà bảo vệ thông thoáng, không thêm pin`)
  } finally { await context.close() }
}
