import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { WebSocket } from 'ws'

const floorTestRoom = 'test-floor-levels'

async function checkFloorLevels(port, alpha, destination, entrances, receive) {
  const raw = new WebSocket(`ws://127.0.0.1:${port}/play`)
  const send = packet => raw.send(JSON.stringify(packet))
  try {
    const welcome = await receive(raw, packet => packet.type === 'welcome')
    const onPose = (area, matches) => receive(raw, packet => packet.type === 'snapshot' && packet.area === area &&
      packet.poses.some(p => p.id === welcome.id && matches(p))).then(packet => packet.poses.find(p => p.id === welcome.id))
    let pose = welcome.pose
    assert(entrances.every(door => gapTo(pose, door.at) > 3))
    const ready = receive(raw, packet => packet.type === 'profile' && packet.id === welcome.id)
    send({ type: 'profile', name: 'Khách xa cửa', hair: '#433329', shirt: '#aaaaff', pants: '#b6a977' })
    await ready
    const denied = receive(raw, packet => packet.type === 'notice' && packet.code === 'room-door')
    send({ type: 'enter', area: 'outdoor', room: floorTestRoom })
    await denied
    const arrived = onPose('outdoor', p => gapTo(p, destination.arrival) < .025)
    send({ type: 'travel', location: destination.id })
    pose = await arrived
    assert(entrances.every(door => gapTo(pose, door.at) > 3), 'Điểm dịch chuyển phải ở ngoài tầm cả hai cửa Alpha')
    const deniedNear = receive(raw, packet => packet.type === 'notice' && packet.code === 'room-door')
    send({ type: 'enter', area: 'outdoor', room: floorTestRoom })
    await deniedNear
    const [x, z] = alpha.at, gap = gapTo(pose, alpha.at)
    const steps = Math.ceil(gap - 2.6), stride = (gap - 2.6) / steps
    for (let i = 0; i < steps; i++) {
      const distance = gapTo(pose, alpha.at)
      const at = [pose.x + (x - pose.x) * stride / distance, pose.z + (z - pose.z) * stride / distance]
      const next = onPose('outdoor', p => p.motion === 'walk' && gapTo(p, at) < .025)
      send({ type: 'pose', area: 'outdoor', x: at[0], z: at[1], y: pose.y, yaw: pose.yaw, motion: 'walk' })
      pose = await next
    }
    assert(gapTo(pose, alpha.at) < 2.7, 'Không tới được cửa Alpha bằng các bước hợp lệ')
    const entered = receive(raw, packet => packet.type === 'area' && packet.area === floorTestRoom)
    send({ type: 'enter', area: 'outdoor', room: floorTestRoom })
    pose = (await entered).pose
    assert.equal(pose.y, 0)
    const onStep = onPose(floorTestRoom, p => p.motion === 'walk' && p.x > 0)
    send({ type: 'pose', area: floorTestRoom, x: .12, z: 0, y: .3, yaw: 0, motion: 'walk' })
    const step = await onStep
    assert(Math.abs(step.x - .12) < .02 && Math.abs(step.y - .3) < .01, 'Người chơi phải lên bậc 0,3 m')

    const correction = receive(raw, packet => packet.type === 'position' && packet.area === floorTestRoom)
    const atWall = onPose(floorTestRoom, p => p.x > step.x + .1)
    send({ type: 'pose', area: floorTestRoom, x: 1.35, z: 0, y: .9, yaw: 0, motion: 'walk' })
    const blocked = await atWall
    assert(blocked.x < .7 && Math.abs(blocked.y - .3) < .01, 'Không được đi qua vách cao hơn mặt đang đứng 0,6 m')
    assert.equal((await correction).x, blocked.x)

    const badHeight = receive(raw, packet => packet.type === 'position' && packet.area === floorTestRoom)
    send({ type: 'pose', area: floorTestRoom, x: .1, z: 0, y: .77, yaw: 0, motion: 'idle' })
    assert.equal((await badHeight).x, blocked.x, 'Pose đứng y sai phải bị từ chối, không chỉ đổi độ cao')
    const jumped = onPose(floorTestRoom, p => p.motion === 'jump')
    send({ type: 'pose', area: floorTestRoom, x: blocked.x, z: 0, y: .75, yaw: 0, motion: 'jump' })
    assert(Math.abs((await jumped).y - .75) < .01, 'Vẫn nhảy được từ mặt bậc hiện tại')
    console.log('PASS: từ chối vào từ xa; đi lên bậc 0,30 m; bậc tiếp theo cao hơn 0,60 m chặn di chuyển; từ chối pose y sai; vẫn nhảy được')
  } finally { raw.terminate() }
}

const gapTo = (pose, [x, z]) => Math.hypot(pose.x - x, pose.z - z)
const shortestTurn = angle => Math.atan2(Math.sin(angle), Math.cos(angle))

async function turnCamera(actor, yaw, dy = 0) {
  const dx = Math.round(shortestTurn(actor.yaw - yaw) / .006)
  await actor.page.bringToFront()
  if (!dx && !dy) {
    await actor.page.locator('#scene canvas').click({ position: { x: 1000, y: 530 } })
    return
  }
  await actor.page.mouse.move(1000, 530); await actor.page.mouse.down()
  await actor.page.mouse.move(1000 + dx, 530 + dy, { steps: 5 }); await actor.page.mouse.up()
  actor.yaw -= dx * .006
}

function routeThroughRoom(room, physics, from, yaw, there) {
  const spacing = .3, c = Math.cos(yaw), s = Math.sin(yaw)
  const moves = [[-1, 0, 'KeyA'], [1, 0, 'KeyD'], [0, -1, 'KeyW'], [0, 1, 'KeyS']]
  const first = { i: 0, j: 0, x: from.x, z: from.z, floor: physics.floorHeight(room, from.x, from.z, from.y) }
  const queue = [first], seen = new Set([`0,0,${first.floor}`])
  for (let index = 0; index < queue.length; index++) {
    const here = queue[index]
    if (there(here)) {
      const path = []
      for (let node = here; node.before; node = node.before) {
        if (!path.length || path.at(-1).key !== node.key) path.push(node)
      }
      return path.reverse()
    }
    for (const [di, dj, key] of moves) {
      const i = here.i + di, j = here.j + dj, id = `${i},${j}`
      const x = from.x + spacing * (c * i + s * j), z = from.z + spacing * (-s * i + c * j)
      const floor = physics.stepFloor(room, here.x, here.z, here.floor, x, z)
      if (floor === undefined) continue
      if (seen.has(`${id},${floor}`)) continue
      seen.add(`${id},${floor}`); queue.push({ i, j, x, z, floor, key, before: here })
    }
  }
  throw new Error(`Không tìm được đường đi hợp lệ trong ${room.id} từ ${from.x}, ${from.z}`)
}

export async function walkTo(actor, room, physics, there) {
  await actor.page.bringToFront()
  // Replan from actual poses at turns; keyboard/key-up and the render loop are asynchronous.
  for (let turn = 0; turn < 25 && !there(actor.pose); turn++) {
    const waypoint = routeThroughRoom(room, physics, actor.pose, actor.yaw, there)[0]
    const dx = waypoint.x - actor.pose.x, dz = waypoint.z - actor.pose.z
    await actor.page.keyboard.down(waypoint.key)
    try {
      await actor.waitForPose(pose => there(pose) || (waypoint.x - pose.x) * dx + (waypoint.z - pose.z) * dz < .07 * Math.hypot(dx, dz))
    } finally { await actor.page.keyboard.up(waypoint.key) }
    await actor.waitForPose(pose => pose.motion === 'idle')
  }
  assert(there(actor.pose), `Không đi tới điểm tương tác bằng bàn phím trong ${room.id}: ${actor.pose.x}, ${actor.pose.z}`)
}

const view = { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }

function actorTools(url, errors) {
  const setup = async (context, name, body) => {
    const page = await context.newPage(), packets = [], listeners = new Set()
    const actor = { page, packets, pose: undefined, yaw: 0, id: '' }
    const track = pose => {
      actor.pose = pose
      for (const update of listeners) update(pose)
    }
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`${msg.location().url}: ${msg.text()}`) })
    page.on('websocket', socket => {
      socket.on('framereceived', ({ payload }) => {
        const packet = JSON.parse(payload.toString()); packets.push(packet)
        if (packet.type === 'welcome') actor.id = packet.id
        if (packet.type === 'welcome' || packet.type === 'area') {
          actor.area = packet.area; actor.yaw = packet.pose.yaw + (actor.area === 'outdoor' ? 0 : Math.PI); track(packet.pose)
        } else if (packet.type === 'seat') track(packet.pose)
      })
      socket.on('framesent', ({ payload }) => {
        const packet = JSON.parse(payload.toString())
        if (packet.type === 'pose' && packet.area === actor.area) track(packet)
      })
    })
    actor.waitForPose = predicate => {
      if (predicate(actor.pose)) return Promise.resolve()
      return new Promise((resolvePose, reject) => {
        const timer = setTimeout(() => { listeners.delete(update); reject(new Error(`Đã quá thời gian đi bộ từ ${JSON.stringify(actor.pose)}`)) }, 3200)
        function update(pose) {
          if (!predicate(pose)) return
          clearTimeout(timer); listeners.delete(update); resolvePose()
        }
        listeners.add(update)
      })
    }
    await page.goto(url)
    await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 12_000 })
    await page.locator('.profile-button').click()
    if (body) await page.locator(`input[name="body"][value="${body}"]`).check()
    await page.getByLabel('Tên hiển thị').fill(name)
    await page.getByRole('button', { name: 'Lưu nhân vật' }).click()
    return actor
  }
  const button = (page, name) => page.getByRole('button', { name, exact: true })
  const avatar = (page, name) => page.locator('.avatar-tag[data-local="false"]').filter({ has: page.getByText(name, { exact: true }) })
  const goToDoor = async (page, building = 'alpha') => {
    await page.bringToFront()
    await button(page, 'Dịch chuyển').click()
    await page.locator(`[data-destination="${building}"]`).click()
    await page.locator('#map-dialog').waitFor({ state: 'hidden' })
    await page.locator('#toast').filter({ hasText: 'Đã đến' }).waitFor()
    await page.keyboard.down('KeyW')
    try { await button(page, 'Vào').waitFor({ timeout: 20_000 }) }
    finally { await page.keyboard.up('KeyW') }
  }
  const inArea = (page, area) => page.locator(`#scene[data-area="${area}"]`).waitFor()
  return { setup, button, avatar, goToDoor, inArea }
}

export function checkReviewedRoomLayouts(rooms, physics) {
  const reviewed = [
    'delta-thu-vien', 'alpha-bao-tang-phong-truyen-thong', 'alpha-khu-trung-bay-linh-vat', 'alpha-phong-tuyen-sinh', 'khu-dich-vu',
    'dich-vu-sieu-thi', 'dich-vu-hair-salon-nails', 'dich-vu-phong-y-te',
    'alpha-phong-dich-vu-sinh-vien', 'alpha-phong-tam-ly', 'alpha-phong-hop-lon', 'alpha-phong-hoc-giat-cap',
    'alpha-phong-hoc-dien-hinh-30-cho', 'alpha-phong-studio', 'alpha-phong-hoc-thiet-ke-do-hoa', 'alpha-phong-lab-1',
    'beta-sanh-trong-dong', 'beta-phong-hoc-dien-hinh', 'delta-sanh-chinh', 'delta-trung-tam-khoi-nghiep-nghien-cuu',
    'delta-phong-thi-nhiem-doi-moi-sang-tao-sap', 'delta-phong-hoc-nhac-cu-dan-toc', 'epsilon-phong-dien-an-bo-mon-luat',
    'gamma-sanh-chinh', 'gamma-hoi-truong', 'vo-duong-1', 'vo-duong-2', 'vo-duong-3',
    ...[...'abcdefgh'].map(id => `dom-${id}-phong-6-giuong`),
  ]
  // These are review camera positions, independent of spawn and gameplay yaw.
  const viewpoints = {
    'delta-thu-vien': [[63, -.74, -2.5], [64, -3.3, -10.35], [65, -14.7, 3.4]],
    'delta-phong-hoc-nhac-cu-dan-toc': [[60, -.36, -1.86]],
    'delta-trung-tam-khoi-nghiep-nghien-cuu': [[67, 2.22, -2.03]],
    'alpha-khu-trung-bay-linh-vat': [[33, -.56, .9]],
    'alpha-phong-dich-vu-sinh-vien': [[34, 2.1, .48]],
    'alpha-bao-tang-phong-truyen-thong': [[45, 4.65, .01], [46, -4.9, 1.34]],
    'alpha-phong-tuyen-sinh': [[47, 2.24, 3.41]],
    'alpha-phong-hoc-dien-hinh-30-cho': [[36, 1.06, -4.44]],
    'alpha-phong-hoc-giat-cap': [[37, .05, -5.04]],
    'alpha-phong-hop-lon': [[38, 0, 7.1]],
    'alpha-phong-lab-1': [[40, 1.56, -3.62]],
    'beta-phong-hoc-dien-hinh': [[53, 2.91, -3.62]],
    'beta-sanh-trong-dong': [[54, .65, 15.4]],
    'epsilon-phong-dien-an-bo-mon-luat': [[70, -.65, .03]],
    'gamma-hoi-truong': [[75, -.8, -8.5], [229, 0, 9.2]],
    'dom-e-phong-6-giuong': [[113, .1, 1.95]],
    'khu-dich-vu': [[92, -.58, 1.86]],
    'gamma-sanh-chinh': [[77, -.52, 1.65]],
    'dich-vu-phong-y-te': [[89, -.49, 5.44], [90, -4.08, -1.49]],
    'dich-vu-hair-salon-nails': [[85, -1.33, 1.88]],
    'dich-vu-sieu-thi': [[91, -2.83, 5.55]],
    'vo-duong-3': [[104, -.4, -2.57]],
  }
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const spacing = .15
  let seatCount = 0
  for (const id of reviewed) {
    const room = rooms.getRoom(id)
    assert(room, `Missing reviewed room ${id}`)
    const [x, z] = room.spawn.at
    assert(physics.canWalkRoom(room, x, z), `Blocked spawn in ${id}`)
    const route = [{ i: 0, j: 0, x, z, floor: physics.floorHeight(room, x, z) }]
    const visited = new Set([`0,0,${route[0].floor}`])
    for (let k = 0; k < route.length; k++) {
      const step = route[k]
      for (const [di, dj] of moves) {
        const i = step.i + di, j = step.j + dj, key = `${i},${j}`
        const u = x + i * spacing, v = z + j * spacing
        const floor = physics.stepFloor(room, step.x, step.z, step.floor, u, v)
        if (floor === undefined) continue
        if (visited.has(`${key},${floor}`)) continue
        visited.add(`${key},${floor}`); route.push({ i, j, x: u, z: v, floor })
      }
    }
    assert(route.some(p => gapTo(p, room.exit.at) < room.exit.range), `Unreachable exit in ${id}`)
    for (const [pano, u, v] of viewpoints[id] ?? []) {
      const floor = physics.floorHeight(room, u, v)
      assert(physics.canWalkRoom(room, u, v) &&
        route.some(p => gapTo(p, [u, v]) < .23 && Math.abs(p.floor - floor) < .1),
        `Blocked or unreachable review position for pano ${pano}`)
    }
    for (const item of room.seats) {
      const floor = physics.floorHeight(room, ...item.stand, item.height)
      assert(physics.canWalkRoom(room, ...item.stand, floor), `Blocked stand in ${id}: ${item.id}`)
      assert(route.some(p => gapTo(p, item.stand) < Math.min(.23, item.range ?? physics.seatRange) && Math.abs(p.floor - floor) < .3),
        `Unreachable seat in ${id}: ${item.id}`)
      seatCount++
    }
    if (id === 'delta-sanh-chinh') {
      const door = room.links.find(link => link.room === 'delta-thu-vien')
      assert(door && route.some(p => gapTo(p, door.at) < .23), 'Library door unreachable from the lobby')
    }
    if (id === 'delta-thu-vien') {
      for (const y of [0, 3.24]) {
        assert(route.some(p => gapTo(p, [-3.3, -10.35]) < .23 && p.floor === y), 'Disconnected stacked reading floor')
        assert(!physics.onLevel(room, -3.3, -10.35, y, 3.24 - y), 'Interaction across the slab')
      }
      for (const item of room.seats) {
        const [x, y, z] = item.at
        const floor = physics.floorHeight(room, x, z, item.height)
        assert.equal(floor, item.height)
        assert.equal(physics.floorHeight(room, ...item.stand, item.height), floor, `Seat and stand on different levels for ${item.id}`)
        assert(!route.some(p => Math.abs(p.floor - floor) > .45 && gapTo(p, item.stand) < (item.range ?? physics.seatRange) && physics.onLevel(room, p.x, p.z, p.floor, item.height)),
          `Seat usable from another level: ${item.id}`)
        const workX = x + Math.sin(item.yaw) * .45
        const workZ = z + Math.cos(item.yaw) * .45
        assert(room.colliders.some(({ footprint: [x1, z1, x2, z2], bottom, top }) =>
          bottom === floor && top - y > .1 && top - y < .35 &&
          workX >= x1 + .14 && workX <= x2 - .14 && workZ >= z1 && workZ <= z2),
          `No adjacent reading surface in front of ${item.id}`)
      }
      for (const [x, z, y] of [[-9, -2.85, 1.62], [-3.9, -5, 3.24], [-3.9, -.7, 3.24], [-12, -3, 3.24]]) {
        assert.equal(physics.floorHeight(room, x, z), y)
        assert(route.some(p => gapTo(p, [x, z]) < .23 && p.floor === y), 'Disconnected stair landing or reading aisle')
      }
      assert.equal(physics.stepFloor(room, -3.47, -5, 3.24, -3.28, -5), undefined, 'The upper rail must block the avatar')
      assert.equal(physics.stepFloor(room, -6, -3.6, physics.floorHeight(room, -6, -3.6), -6, -3.76), undefined, 'Stair divider')
      // Full 1.20 m strip in front of the north window bar.
      for (const { bottom, top, footprint: [x1, z1, x2, z2] } of room.colliders) {
        if (bottom >= 3.24 + physics.avatarHeight || top <= 3.24 || x2 <= -8.9 || x1 >= -1.9) continue
        assert(z2 <= -14.6 || z1 >= -13.4, 'Obstruction in the upper reading aisle')
      }
      assert.equal(room.seats.length, 245)
      assert.equal(room.seats.filter(item => item.at[1] > 3.24).length, 99)
      for (const spot of room.infoSpots) assert(route.some(p => gapTo(p, spot.at) < .23 && physics.onLevel(room, p.x, p.z, p.floor, spot.height)), spot.id)
    }
  }
  console.log(`PASS: ${reviewed.length} reviewed interior layouts, ${seatCount} reachable seats, exits and Delta stairs/guardrail.`)
}

export async function checkInteriors({ browser, url, port, layout, rooms, physics, dir, errors, receive, avatarOnly = false }) {
  const alphaArrival = layout.landmarks.find(spot => spot.id === 'alpha')
  const alphaEntrances = layout.buildingDoors.filter(door => door.building === 'alpha')
  const alpha = alphaEntrances.find(door => physics.near(...door.at, alphaArrival.at, .025))
  if (!avatarOnly) {
    checkReviewedRoomLayouts(rooms, physics)
    const targets = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'service', 'service-west', 'vo-duong', ...'abcdefgh'.split('').map(id => `dom-${id}`)]
    for (const id of targets) {
      const doors = layout.buildingDoors.filter(item => item.building === id)
      assert(doors.length && doors.every(door => layout.canWalk(...door.at)), `Không đi được đến cửa ${id}`)
    }
    await checkFloorLevels(port, alpha, alphaArrival, alphaEntrances, receive)
  }
  const withSeats = rooms.roomsIn('alpha').filter(room => room.seats.length > 0)
  const room = withSeats.find(room => room.id === 'alpha-phong-hoc-dien-hinh') ??
    withSeats.find(room => room.id.startsWith('alpha-phong-hoc')) ?? withSeats[0]
  assert(room, 'Cần ít nhất một phòng có ghế đã đăng ký ở Alpha')
  const seat = room.seats[0], roomButton = `Tầng ${room.floor} · ${room.name}`
  const { setup, button, avatar, goToDoor, inArea } = actorTools(url, errors)
  const enterFromMenu = async (page, keyboard = false) => {
    await page.bringToFront()
    if (keyboard) await page.keyboard.press('KeyE')
    else await button(page, 'Vào').click()
    await page.locator('#rooms-dialog').getByRole('button', { name: roomButton, exact: true }).click({ timeout: 20_000 })
    await inArea(page, room.id)
  }
  const cooldownContext = avatarOnly ? undefined : await browser.newContext({ viewport: { width: 1280, height: 800 } })
  if (cooldownContext) try {
    const page = await cooldownContext.newPage()
    let browserSocket, retriedAt, cooldownNotice
    await page.routeWebSocket('**/play', client => {
      browserSocket = client
      const server = client.connectToServer()
      client.onMessage(payload => {
        const packet = JSON.parse(payload.toString())
        // Hold the UI's first real exit until we have checked its pending state.
        if (packet.type === 'exit' && cooldownNotice) return
        server.send(payload)
        if (packet.type === 'enter') {
          retriedAt = performance.now()
          server.send(JSON.stringify({ type: 'exit', area: packet.room }))
        }
      })
      server.onMessage(payload => {
        const packet = JSON.parse(payload.toString())
        if (packet.type === 'notice' && packet.code === 'room-cooldown') cooldownNotice = payload
        else client.send(payload)
      })
    })
    await page.goto(url)
    await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 12_000 })
    await goToDoor(page)
    await enterFromMenu(page)
    const exit = button(page, 'Ra ngoài')
    await exit.click()
    await page.locator('#room-action:disabled').waitFor({ timeout: 4000 })
    assert(cooldownNotice, 'Enter và exit liền nhau phải trả về room-cooldown cho lần thứ hai')
    const notice = JSON.parse(cooldownNotice.toString())
    browserSocket.send(cooldownNotice); cooldownNotice = undefined
    await page.locator('#toast').filter({ hasText: notice.text }).waitFor()
    await page.locator('#room-action:enabled').waitFor()
    await inArea(page, room.id)
    await delay(Math.max(0, 450 - (performance.now() - retriedAt)))
    await exit.click()
    await inArea(page, 'outdoor')
    console.log('PASS: enter/exit liên tiếp bị room-cooldown; nút Ra ngoài hết chờ và thử lại được')
  } finally { await cooldownContext.close() }
  const fps = page => page.locator('#fps').evaluate(el => {
    const gl = document.querySelector('#scene canvas').getContext('webgl2'), debug = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      fps: Number.parseFloat(el.textContent), calls: Number(el.dataset.drawCalls), triangles: Number(el.dataset.triangles),
      gpu: gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    }
  })
  const screenshot = (page, name) => page.screenshot({ path: resolve(dir, `${name}.png`), timeout: 15_000 })
  const aContext = await browser.newContext(view), bContext = await browser.newContext(view)
  try {
    const a = await setup(aContext, 'Linh · Sảnh', avatarOnly ? 'masc' : undefined), b = await setup(bContext, 'Minh · Sảnh')
    await goToDoor(a.page); await goToDoor(b.page)
    await avatar(b.page, 'Linh · Sảnh').waitFor({ state: 'attached' })
    await a.page.bringToFront(); await a.page.locator('#fps[data-area="outdoor"]').waitFor()
    const outdoor = await fps(a.page)
    await screenshot(a.page, 'interior-alpha-entrance')

    const outsideStart = b.packets.length
    await enterFromMenu(a.page, true)
    await avatar(b.page, 'Linh · Sảnh').waitFor({ state: 'detached' })
    await b.page.waitForFunction(() => document.querySelector('#player-count').textContent === '1')
    assert(b.packets.slice(outsideStart).some(p => p.type === 'snapshot' && p.area === 'outdoor' && !p.ids.includes(a.id)))
    assert(!b.packets.slice(outsideStart).some(p => p.type === 'area' || p.type === 'snapshot' && p.area !== 'outdoor'))
    assert(await button(a.page, 'Dịch chuyển').isDisabled(), 'Không dịch chuyển bằng bản đồ khi ở trong nhà')

    const text = 'Kênh chung nghe được từ phòng ở Alpha.'
    const input = a.page.getByRole('textbox', { name: 'Tin nhắn' })
    await input.fill(text); await input.press('Enter')
    await b.page.locator('#chat-log').getByText(text).waitFor()
    await enterFromMenu(b.page)
    await avatar(a.page, 'Minh · Sảnh').waitFor({ state: 'attached' })
    await avatar(b.page, 'Linh · Sảnh').waitFor({ state: 'attached' })
    assert(b.packets.some(p => p.type === 'snapshot' && p.area === room.id && p.ids.includes(a.id) && p.ids.includes(b.id)))

    await turnCamera(a, 0)
    await walkTo(a, room, physics, p => gapTo(p, seat.stand) < Math.min(.4, (seat.range ?? 1.25) * .65))
    await button(a.page, seat.motion === 'sit' ? 'Ngồi' : 'Nằm').click()
    await button(a.page, 'Đứng dậy').waitFor()
    const resting = avatar(b.page, 'Linh · Sảnh').and(b.page.locator(`[data-motion="${seat.motion}"]`))
    await resting.waitFor({ state: 'attached' })
    assert(b.packets.some(p => p.type === 'snapshot' && p.area === room.id && p.poses.some(pose =>
      pose.id === a.id && pose.motion === seat.motion && [pose.x, pose.y, pose.z].every((value, axis) => value === seat.at[axis]))))
    const seatPoint = [seat.at[0], seat.at[2]]
    await turnCamera(b, 0)
    await walkTo(b, room, physics, p => gapTo(p, seatPoint) < 2.4 && gapTo(p, seatPoint) > 1.4)
    await turnCamera(b, Math.atan2(b.pose.x - seatPoint[0], b.pose.z - seatPoint[1]) + .38, 22)
    await resting.waitFor({ timeout: 8000 })
    await b.page.locator(`#fps[data-area="${room.id}"]`).waitFor()
    const indoor = await fps(b.page)
    await screenshot(b.page, 'interior-alpha-room')

    await button(a.page, 'Đứng dậy').click()
    await a.waitForPose(pose => pose.motion === 'idle' && gapTo(pose, seat.stand) < .025)
    await walkTo(a, room, physics, p => gapTo(p, room.exit.at) < room.exit.range * .75)
    await button(a.page, 'Ra ngoài').click(); await inArea(a.page, 'outdoor')
    const arrived = a.packets.findLast(p => p.type === 'area' && p.area === 'outdoor').pose
    assert(Math.hypot(arrived.x - alpha.at[0], arrived.z - alpha.at[1]) < .025, 'Ra ngoài phải về đúng cửa Alpha')
    await button(a.page, 'Vào').waitFor()
    await avatar(b.page, 'Linh · Sảnh').waitFor({ state: 'detached' })
    console.log(`PASS: ${room.name}: menu, tách snapshot, tên và avatar, chat chung, ngồi đồng bộ, ra đúng cửa.`)
    console.log(`1080p: ngoài ${outdoor.calls} draw calls / ${outdoor.triangles} tam giác → trong ${indoor.calls} draw calls / ${indoor.triangles} tam giác.`)
    console.log(`FPS ngoài/trong: ${outdoor.fps}/${indoor.fps}, đo khi GPU dùng chung (${indoor.gpu}).`)
  } finally { await aContext.close(); await bContext.close() }
  if (!avatarOnly) {
    const context = await browser.newContext(view)
    try {
      const library = rooms.getRoom('delta-thu-vien')
      const upperSeat = library.seats.find(item => item.at[1] === 3.96 && Math.abs(item.at[0] + 3.4) < .01)
      assert(upperSeat, 'The upper reading desk needs a seat near the stair')
      const a = await setup(context, 'An · Thư viện Delta')
      const { page } = a
      await goToDoor(page, 'delta')
      await button(page, 'Vào').click()
      await page.locator('#rooms-dialog').getByRole('button', { name: `Tầng ${library.floor} · ${library.name}`, exact: true }).click()
      await inArea(page, library.id)
      await turnCamera(a, 0)
      const walkStairsTo = ([x, z]) => walkTo(a, library, physics, p => gapTo(p, [x, z]) < .34)
      const lower = [[-3.8, -2.85], [-6, -2.85], [-8.7, -2.85]]
      for (const at of [...lower, [-8.7, -5], [-6, -5], [-3.85, -5]]) await walkStairsTo(at)
      await walkTo(a, library, physics, p => gapTo(p, upperSeat.stand) < .26 && Math.abs((p.floor ?? p.y) - 3.24) < .01)
      await button(page, 'Ngồi').click()
      await a.waitForPose(p => p.motion === 'sit' && Math.abs(p.y - upperSeat.at[1]) < .01 && gapTo(p, [upperSeat.at[0], upperSeat.at[2]]) < .025)
      await delay(420)
      await button(page, 'Đứng dậy').click()
      await a.waitForPose(p => p.motion === 'idle' && Math.abs(p.y - 3.24) < .01)
      for (const at of [[-3.85, -.7], [-6, -.7], [-8.7, -.7], ...lower.reverse()]) await walkStairsTo(at)
      await walkTo(a, library, physics, p => gapTo(p, library.exit.at) < library.exit.range * .75 && Math.abs(p.floor ?? p.y) < .01)
      await button(page, 'Ra ngoài').click()
      await inArea(page, 'outdoor')
      const door = layout.buildingDoors.find(item => item.building === 'delta' && gapTo(a.pose, item.at) < .025)
      assert(door, 'The library must exit through the Delta entrance')
      console.log('PASS: Thư viện Delta — đi lên tầng đọc, ngồi và đứng dậy đúng cao độ, xuống cầu thang và ra đúng cửa.')
    } finally { await context.close() }
    await checkCafe({ browser, url, layout, rooms, physics, errors })
  }
}

export async function checkCafe({ browser, url, layout, rooms, physics, errors }) {
  const { setup, button, goToDoor, inArea } = actorTools(url, errors)
  const cafeContext = await browser.newContext(view)
  try {
    const cafe = rooms.roomsIn('dom-cafe')[0], building = layout.buildings.find(b => b.id === 'dom-cafe')
    const outside = layout.domCafe.seats
    assert.equal(rooms.roomsIn(building.id).length, 1, 'Menu quán chỉ có phòng cà phê, không có phòng ký túc xá')
    assert(!layout.canWalk(...building.at), 'Không đi xuyên khối kính quán cà phê')
    for (const [x, z] of layout.domCafe.tables) {
      assert(!layout.canWalk(...layout.world(x, z, building)), 'Không đi xuyên bàn hiên')
    }
    for (const item of outside) assert(layout.canWalk(...item.stand), `Lối đứng cạnh ghế hiên ${item.id} bị chặn`)

    const a = await setup(cafeContext, 'Linh · Quán cà phê')
    const { page } = a
    await goToDoor(page, building.id)
    await button(page, 'Vào').click()
    await page.locator('#rooms-dialog').getByRole('button', { name: `Tầng ${cafe.floor} · ${cafe.name}`, exact: true }).click()
    await inArea(page, cafe.id)
    const indoorSeat = cafe.seats.find(item => item.id === 'communal-4-1')
    await turnCamera(a, 0)
    await walkTo(a, cafe, physics, pose => gapTo(pose, indoorSeat.stand) < .35)
    await button(page, 'Ngồi').click()
    await button(page, 'Đứng dậy').waitFor()
    await a.waitForPose(pose => pose.motion === 'sit' && gapTo(pose, [indoorSeat.at[0], indoorSeat.at[2]]) < .025)
    await delay(420)
    await button(page, 'Đứng dậy').click()
    await a.waitForPose(pose => pose.motion === 'idle' && gapTo(pose, indoorSeat.stand) < .025)
    await walkTo(a, cafe, physics, pose => gapTo(pose, cafe.exit.at) < cafe.exit.range * .72)
    await delay(420)
    await button(page, 'Ra ngoài').click()
    await inArea(page, 'outdoor')
    const cafeDoor = layout.buildingDoors.find(door => door.building === building.id)
    assert(gapTo(a.pose, cafeDoor.at) < .025, 'Rời quán phải ra đúng cửa đối diện DOM A')

    const terraceSeat = outside.find(seat => seat.id === 'dom-cafe-patio-2--1')
    const outdoorWalk = { floorHeight: (_, x, z) => layout.walkHeight(x, z),
      stepFloor: (_, x, z, height, u, v) => layout.canWalk(u, v) ? layout.walkHeight(u, v) : undefined }
    await turnCamera(a, 0)
    await walkTo(a, { id: 'hiên quán' }, outdoorWalk, pose => gapTo(pose, terraceSeat.stand) < .31)
    await button(page, 'Ngồi').click()
    await button(page, 'Đứng dậy').waitFor()
    await a.waitForPose(pose => pose.motion === 'sit' &&
      [pose.x, pose.y, pose.z].every((value, axis) => value === terraceSeat.at[axis]))
    await delay(420)
    await button(page, 'Đứng dậy').click()
    await a.waitForPose(pose => pose.motion === 'idle' && gapTo(pose, terraceSeat.stand) < .025)
    console.log('PASS: Twitter Bean Coffee — chặn khối kính và bàn hiên, vào/ra đúng cửa, ngồi trong quán và ngoài hiên.')
  } finally { await cafeContext.close() }
}
