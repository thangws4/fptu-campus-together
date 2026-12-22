import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { devices } from 'playwright'
import * as layout from '../src/world/campus-layout.ts'
import { gameMinuteAt } from '../src/world/game-time.ts'
import { feedCooldown, gooseFlockSizes, gooseStride, inSwanWater, koiCount, shoreTarget, swanCount, swanNursery, wildlifeActivity } from '../src/world/wildlife-layout.ts'
import { createWildlife } from '../server/wildlife.ts'

export function wildlifeCapture() {
  return {
    name: 'campus-wildlife-capture', enforce: 'pre',
    transform(code, id, options) {
      if (options?.ssr || id !== resolve('src/main.ts')) return
      const anchor = 'const view = overhead ? aerialCamera : camera'
      assert(code.includes(anchor), 'Wildlife capture requires the exterior camera')
      const resolution = '  updateRenderResolution(now)'
      assert(code.includes(resolution), 'Wildlife capture requires the frame resolution hook')
      return code.replace(resolution, `  if (window.__wildlifeCapture?.native) {
        if (renderer.getPixelRatio() !== nativePixelRatio) renderer.setPixelRatio(nativePixelRatio)
      } else updateRenderResolution(now)`).replace(anchor, `${anchor}
        if (!window.__wildlifeCapture) {
          const matrix = new T.Matrix4(), point = new T.Vector3()
          const animals = scene.getObjectByName('Campus wildlife')
          window.__wildlifeCapture = {
            ready: () => campus.models.ready(), at: () => [state.x, state.z], splashSeen: false,
            requestFood: () => network.feedWildlife(),
            face: (x, z) => { cameraYaw = Math.atan2(state.x - x, state.z - z); cameraSnap = true },
            dimensions: name => {
              const mesh = animals.getObjectByName(name)
              mesh.geometry.computeBoundingBox()
              const { min, max } = mesh.geometry.boundingBox
              return Array.from({ length: mesh.count }, (_, i) => {
                mesh.getMatrixAt(i, matrix)
                const y = point.setFromMatrixColumn(matrix, 1).length(), z = point.setFromMatrixColumn(matrix, 2).length()
                return [max.y * y, (max.z - min.z) * z]
              })
            },
            sample: () => {
              const positions = name => animals.children.filter(mesh => mesh.name.startsWith(name)).flatMap(mesh => {
                const points = []
                for (let i = 0; i < mesh.count; i++) {
                  mesh.getMatrixAt(i, matrix); point.setFromMatrixPosition(matrix); points.push([point.x,point.z])
                }
                return points
              })
              let calls = 0, triangles = 0
              for (const mesh of animals.children) if (mesh.count) {
                calls++; triangles += mesh.count * (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3
              }
              return { geese: positions('Geese'), swans: positions('Swans'), koi: positions('Koi'),
                drops: animals.getObjectByName('Koi splashes').count, calls, triangles }
            },
          }
        }
        const capture = window.__wildlifeCapture
        if (!capture.splashSeen) capture.splashSeen = scene.getObjectByName('Koi splashes').count > 0
        const shot = capture.view
        if (shot && !overhead && !room) {
          camera.position.fromArray(shot.eye); camera.lookAt(...shot.aim); camera.updateMatrixWorld()
        }`)
    },
  }
}

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const average = (points, target) => points.reduce((sum, point) => sum + distance(point, target), 0) / points.length
const dry = ([x, z]) => layout.canWalk(x, z) && !layout.lakes.some(lake => layout.inLake(x, z, lake)) &&
  !layout.parkedVehicles.some(v => layout.inFootprint(x, z, v.footprint)) && !layout.buildings.some(b => layout.inFootprint(x, z, b))
const visit = async (page, id) => {
  await page.getByRole('button', { name: 'Dịch chuyển', exact: true }).click()
  await page.locator(`[data-destination="${id}"]`).click()
  await page.locator('#map-dialog').waitFor({ state: 'hidden' })
}
const xyz = ([x, z], y) => [x, y, z]
const frame = async (page, eye, aim) => {
  const view = { eye, aim }
  await page.evaluate(async view => {
    const capture = window.__wildlifeCapture
    capture.view = view
    await capture.ready()
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }, view)
}
const snapshot = page => page.evaluate(() => window.__wildlifeCapture.sample())
const at = page => page.evaluate(() => window.__wildlifeCapture.at())
const shoot = (page, dir, name) => page.screenshot({ path: resolve(dir, `wildlife-${name}.png`), timeout: 20_000 })

function inspectCourses() {
  const flock = createWildlife(), night = createWildlife(), approaching = createWildlife(), empty = createWildlife()
  const start = 12 * 60 * 1000, roost = 22 * 60 * 1000
  assert.equal(gameMinuteAt(start), 12 * 60)
  const first = flock.step(start, []).geese.map(g => g.slice(0, 2))
  const seen = new Set()
  const lead = first[0], player = { positionX: lead[0] + .3, positionZ: lead[1] + .7 }
  const day = approaching.step(start, []).geese[0]
  empty.step(start, [])
  const phases = new Set()
  for (let elapsed = 125; elapsed <= 1000; elapsed += 125) {
    approaching.step(start + elapsed, [player]); empty.step(start + elapsed, [])
    phases.add(day[3])
  }
  const baseline = empty.step(start + 1000, []).geese[0]
  const observer = [player.positionX, player.positionZ]
  assert(phases.has(wildlifeActivity.flap) && distance(day, observer) > distance(baseline, observer) + .52,
    'Ngỗng phải vỗ cánh và né người lại gần')
  let traveled = 0
  let previous = flock.step(start, []).geese[0].slice()
  for (let elapsed = 0; elapsed < 160_000; elapsed += 125) {
    const viewers = elapsed > 11000 && elapsed < 14300 ? [{ positionX: first[0][0] + 12, positionZ: first[0][1] }] : []
    const { geese, swans } = flock.step(start + elapsed, viewers)
    for (const bird of geese) { assert(dry(bird), `Ngỗng đi vào vật cản: ${bird}`); seen.add(bird[3]) }
    for (const bird of swans) { assert(inSwanWater(bird[0], bird[1], .65), `Thiên nga rời nước: ${bird}`); seen.add(bird[3]) }
    const lead = geese[0]
    const step = lead[4] - previous[4] + Number(lead[4] < previous[4])
    assert(Math.abs(step * gooseStride - distance(lead, previous)) < .002, 'Nhịp chân ngỗng phải bám theo quãng đường thật')
    previous = lead.slice()
    traveled = Math.max(traveled, distance(lead, first[0]))
  }
  assert(traveled > 23 && seen.has(wildlifeActivity.graze), 'Ngỗng phải đi một quãng rõ ràng và dừng mổ cỏ')
  assert(seen.has(wildlifeActivity.preen) && seen.has(wildlifeActivity.heart), 'Thiên nga phải rỉa lông và chụm đầu')
  const roosts = night.step(roost, []).geese.map(g => g.slice(0, 2))
  for (const [i, goose] of night.step(roost + 125, []).geese.entries()) {
    assert(dry(goose) && goose[3] === wildlifeActivity.sleep && distance(goose, roosts[i]) < .02, 'Ngỗng phải nằm yên trong chỗ ngủ an toàn')
  }
  console.log(`PASS: Tuyến ngỗng đi ${traveled.toFixed(1)} m, nhịp chân khớp quãng đường, không xuyên xe/tòa nhà/hồ; hai thiên nga luôn trong nước; đàn ngủ đúng giờ`)
}

async function setup(context, url, errors) {
  const page = await context.newPage(), packets = []
  page.on('pageerror', error => errors.push(String(error)))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(`${msg.location().url}: ${msg.text()}`) })
  page.on('websocket', socket => socket.on('framereceived', ({ payload }) => {
    const msg = JSON.parse(payload.toString())
    if (msg.type === 'wildlife' || msg.type === 'wildlife-feed' || msg.type === 'notice') {
      packets.push(msg)
      if (packets.length > 220) packets.shift()
    }
  }))
  await page.goto(url)
  await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 15_000 })
  await page.waitForFunction(() => window.__wildlifeCapture)
  await page.evaluate(() => window.__wildlifeCapture.ready())
  return { page, packets }
}

async function waitForPacket(packets, predicate) {
  const deadline = performance.now() + 6000
  do {
    const packet = packets.find(predicate)
    if (packet) return packet
    await delay(40)
  } while (performance.now() < deadline)
  assert.fail('Không nhận được bản tin thú hoang mong đợi')
}

export async function checkWildlife({ browser, url, dir, errors, night }) {
  if (!night) inspectCourses()
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  await context.addInitScript(() => localStorage.setItem('campus-together:profile', JSON.stringify({ name: 'Linh', hair: '#513739', shirt: '#e58154', pants: '#46796f' })))
  let second
  try {
    const { page: a, packets: ap } = await setup(context, url, errors)
    await visit(a, 'doi-thong')
    if (night) {
      const message = await waitForPacket(ap, msg => msg.type === 'wildlife' && msg.geese.every(g => g[3] === wildlifeActivity.sleep))
      const size = gooseFlockSizes[0]
      const center = message.geese.slice(0, size).reduce(([x, z], g) => [x + g[0] / size, z + g[1] / size], [0, 0])
      await frame(a, [center[0] + 4, layout.walkHeight(...center) + 3.15, center[1] + 5], xyz(center, .44))
      await shoot(a, dir, 'night')
      console.log('PASS: Ảnh đàn ngỗng ngủ (đồng hồ máy chủ 22:00)')
      return
    }
    await waitForPacket(ap, msg => msg.type === 'wildlife')
    const pineGeese = () => ap.findLast(msg => msg.type === 'wildlife').geese.slice(0, gooseFlockSizes[0])
    const avatar = await at(a)
    const nearby = pineGeese().reduce((closest, bird) => distance(bird, avatar) < distance(closest, avatar) ? bird : closest)
    if (distance(nearby, avatar) > 3.6) {
      await a.evaluate(([x,z]) => window.__wildlifeCapture.face(x,z), nearby)
      await a.keyboard.down('w')
      try {
        await a.waitForFunction(([x,z]) => {
          const [px,pz] = window.__wildlifeCapture.at()
          return Math.hypot(x-px,z-pz) < 2.9
        }, nearby, { timeout: 6000 })
      } finally { await a.keyboard.up('w') }
    }
    const birds = pineGeese(), goose = birds[3], present = await at(a), gooseY = layout.walkHeight(goose[0], goose[1])
    assert(birds.some(bird => distance(bird, present) < 5.2), 'Góc chụp phải cho thấy nhân vật đứng cạnh ngỗng')
    const nx = Math.cos(goose[2]), nz = -Math.sin(goose[2])
    const across = [...birds, present].map(([x,z]) => -nz * (x - goose[0]) + nx * (z - goose[1]))
    const shift = .5 * (Math.min(...across) + Math.max(...across)), tx = goose[0] - nz * shift, tz = goose[1] + nx * shift
    const distanceEye = Math.max(6.4, .80 * (Math.max(...across) - Math.min(...across)))
    await frame(a, [tx - nx * distanceEye - nz * 1.2, gooseY + 2.65, tz - nz * distanceEye + nx * 1.2], [tx, gooseY + .54, tz])
    const geeseDimensions = await a.evaluate(() => window.__wildlifeCapture.dimensions('Geese near'))
    assert(geeseDimensions.length >= gooseFlockSizes[0] && geeseDimensions.every(([h,l]) => h >= .65 && h <= .75 && l >= .75 && l <= .85))
    await shoot(a, dir, 'geese')

    second = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: 'chromium' })
    const { page: b, packets: bp } = await setup(second, url, errors)
    const [lakeX, lakeZ] = swanNursery
    const eye = [lakeX + 15, 8, lakeZ + 7], aim = xyz(swanNursery, .03)
    await Promise.all([frame(a, eye, aim), frame(b, eye, aim)])
    const [av, bv] = await Promise.all([snapshot(a), snapshot(b)])
    let maxError = 0
    for (const species of ['geese', 'swans']) {
      assert(av[species].length === bv[species].length && av[species].length >= swanCount)
      for (const bird of av[species]) maxError = Math.max(maxError, Math.min(...bv[species].map(other => distance(bird, other))))
    }
    assert(maxError < .9, `Hai tab lệch vị trí động vật: ${maxError.toFixed(2)} m`)
    const shared = bp.findLast(msg => msg.type === 'wildlife' && ap.some(other => other.type === msg.type && other.at === msg.at))
    assert(shared && shared.geese.length === gooseFlockSizes.reduce((sum, n) => sum + n, 0) && shared.swans.length === swanCount)
    assert.deepEqual(shared, ap.find(msg => msg.type === 'wildlife' && msg.at === shared.at))
    console.log(`PASS: Cả hai tab thấy vị trí ngỗng / thiên nga lệch tối đa ${maxError.toFixed(2)} m; chung snapshot (${shared.geese.length} ngỗng + ${shared.swans.length} thiên nga)`)

    await b.evaluate(() => window.__wildlifeCapture.requestFood())
    await waitForPacket(bp, msg => msg.type === 'notice' && msg.code === 'feed-shore')
    const desired = shoreTarget(...layout.swanFeed)
    assert(desired)
    const aimFeed = [desired.x, layout.swanWaterY, desired.z]
    const before = await snapshot(a)
    assert.equal(before.koi.length, koiCount)
    await visit(a, 'thien-nga')
    const spot = shoreTarget(...await at(a)), target = [spot.x, spot.z]
    const button = page => page.getByRole('button', { name: 'Cho cá ăn', exact: true })
    await button(a).waitFor()
    await a.waitForFunction(({ target, before }) => {
      const fish = window.__wildlifeCapture.sample().koi
      return fish.length === 20 && fish.filter(([x,z]) => Math.hypot(x-target[0],z-target[1]) < 3.4).length >= 14 &&
        fish.reduce((sum, [x,z]) => sum + Math.hypot(x-target[0],z-target[1]), 0) / fish.length < before * .65
    }, { target, before: average(before.koi, target) }, { timeout: 9000 })
    const gathered = await snapshot(a)
    assert(gathered.koi.every(([x, z]) => inSwanWater(x, z)))
    console.log(`PASS: Cá tụ trước người ở bờ, khoảng cách trung bình ${average(before.koi, target).toFixed(1)} → ${average(gathered.koi, target).toFixed(1)} m`)

    const latest = ap.findLast(msg => msg.type === 'wildlife')
    const awakePair = latest.swans.every(bird => bird[3] === wildlifeActivity.swim) ? latest : await waitForPacket(ap,
      msg => msg.type === 'wildlife' && msg.at > latest.at && msg.swans.every(bird => bird[3] === wildlifeActivity.swim))
    const { swans } = awakePair
    const sx = (swans[0][0] + swans[1][0]) * .5, sz = (swans[0][1] + swans[1][1]) * .5
    const normalX = Math.cos(swans[0][2]), normalZ = -Math.sin(swans[0][2])
    await frame(a, [sx + 5.2 * normalX, 1.84, sz + 5.2 * normalZ], [sx, -.27, sz])
    const swanDimensions = await a.evaluate(() => window.__wildlifeCapture.dimensions('Swans near'))
    assert(swanDimensions.length === swanCount && swanDimensions.every(([h,l]) => h + .025 >= .5 && h + .025 <= .6 && l >= 1.3 && l <= 1.5))
    console.log(`PASS: Kích thước mô hình trong cảnh: ngỗng ${geeseDimensions.map(([h,l]) => `${h.toFixed(2)}×${l.toFixed(2)}`).join(', ')} m; thiên nga ${swanDimensions.map(([h,l]) => `${(h+.025).toFixed(2)}×${l.toFixed(2)}`).join(', ')} m (cao × dài)`)
    await shoot(a, dir, 'swans')

    const [px, pz] = await at(a)
    await a.bringToFront()
    await frame(a, [px + 2.6, 3, pz + 3.4], aimFeed)
    await a.keyboard.press('f')
    const event = await waitForPacket(ap, msg => msg.type === 'wildlife-feed')
    assert(inSwanWater(...event.to) && distance(event.to, target) < .75)
    assert(await button(a).isDisabled(), 'Nút cho cá ăn phải tạm khóa sau khi ném')
    await a.waitForFunction(() => window.__wildlifeCapture.splashSeen, undefined, { timeout: 6500 })
    const effects = await snapshot(a)
    await shoot(a, dir, 'koi-feeding')
    assert.deepEqual(event, await waitForPacket(bp, msg => msg.type === event.type && msg.at === event.at))
    assert.equal(ap.filter(msg => msg.type === 'wildlife-feed').length, 1)
    await button(a).waitFor()
    await a.waitForFunction(() => !document.querySelector('#koi-feed').disabled, undefined, { timeout: feedCooldown + 2000 })
    await b.bringToFront()
    await visit(b, 'thien-nga')
    const mobileFeed = button(b)
    await mobileFeed.tap()
    const mobile = await waitForPacket(bp, msg => msg.type === 'wildlife-feed' && msg.id !== event.id)
    assert.deepEqual(mobile, await waitForPacket(ap, msg => msg.type === mobile.type && msg.at === mobile.at))
    await b.evaluate(() => window.__wildlifeCapture.requestFood())
    await waitForPacket(bp, msg => msg.type === 'notice' && msg.code === 'feed-cooldown')
    console.log(`PASS: F và nút cảm ứng phát cùng sự kiện; từ xa bị từ chối; cooldown ${feedCooldown / 1000} giây`)

    await second.close(); second = undefined
    const perf = await a.evaluate(async () => {
      const capture = window.__wildlifeCapture
      capture.native = true
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const canvas = document.querySelector('#scene canvas'), gl = canvas.getContext('webgl2')
      const debug = gl.getExtension('WEBGL_debug_renderer_info')
      const gpu = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
      const fps = await new Promise(resolve => {
        let start = 0, frames = 0
        function sample(now) {
          if (!start) start = now
          else if (++frames && now - start > 1500) { resolve(1000 * frames / (now - start)); return }
          requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      })
      capture.native = false
      return { gpu, fps: fps.toFixed(1), resolution: [canvas.width, canvas.height].join('×'), ...capture.sample() }
    })
    console.log(`Wildlife: ${perf.fps} FPS @ ${perf.resolution} (${perf.gpu}); +${perf.calls} draw / +${perf.triangles} tris tại bờ, +${effects.calls} draw / +${effects.triangles} tris lúc bắn nước`)
    await visit(a, 'alpha')
    await a.waitForFunction(({ target, gathered }) => {
      const fish = window.__wildlifeCapture.sample().koi
      const distances = fish.map(([x,z]) => Math.hypot(x-target[0],z-target[1]))
      return fish.length === 20 && distances.filter(d => d < 3.4).length <= 7 &&
        distances.reduce((sum, d) => sum + d, 0) / fish.length > gathered + 1.8
    }, { target, gathered: average(gathered.koi, target) }, { timeout: 10_000 })
    console.log('PASS: Cá lại tản ra sau khi người chơi rời bờ')
  } finally {
    await second?.close()
    await context.close()
  }
}
