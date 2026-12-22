import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { devices } from 'playwright'
import { WebSocket } from 'ws'
import { launchChrome } from './chrome.mjs'
import { checkInteriors } from './check-interiors.mjs'
import { avatarModels } from '../src/avatar/profile.ts'
import { checkParking } from './check-parking.mjs'

const dir = resolve(process.env.E2E_SCREENSHOT_DIR ?? 'docs/screenshots')
await mkdir(dir, { recursive: true })
const wildlifeOnly = process.argv.includes('--wildlife-only')
const wildlifeNight = wildlifeOnly && process.argv.includes('--wildlife-night')
const game = spawn(process.execPath, ['--experimental-strip-types', '--import', './tools/fixtures/interior-floor-levels.ts',
  ...(wildlifeOnly ? ['--import', './tools/fixtures/wildlife-clock.mjs'] : []), 'server/index.mjs',
  ...(wildlifeNight ? ['wildlife-night'] : [])], {
  env: { ...process.env, PORT: '0', HOST: '127.0.0.1' }, stdio: ['ignore', 'pipe', 'inherit'],
})
const exited = new Promise(resolve => game.once('close', resolve))
let vite, browser
const errors = []
const profilesOnly = process.argv.includes('--profiles-only')
const interiorsOnly = process.argv.includes('--interiors-only')
const avatarInteriorsOnly = process.argv.includes('--avatar-interiors-only')
const penroseOnly = process.argv.includes('--penrose-only')
const dayNightOnly = process.argv.includes('--day-night-only')
const campusOnly = process.argv.includes('--campus-only')
const lakesOnly = process.argv.includes('--lakes-only')

function receive(socket, match) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { socket.off('message', next); reject(new Error('Không nhận được bản tin WebSocket mong đợi')) }, 8000)
    function next(data) {
      const message = JSON.parse(data.toString())
      if (!match(message)) return
      clearTimeout(timer); socket.off('message', next); resolve(message)
    }
    socket.on('message', next)
  })
}

async function checkAvatarProfiles(browser, url, port) {
  const aContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  const bContext = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const a = await aContext.newPage(), b = await bContext.newPage()
  await b.addInitScript(legacy => {
    const key = 'campus-together:profile'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(legacy))
  }, { name: 'Bạn cũ', hair: '#473334', shirt: '#ee894e', pants: '#51587e', outfit: 'fpt', accessory: 'cap' })
  const presets = Object.entries(avatarModels).filter(([, model]) => model.sole === 'robot' || model.sole === 'skeleton')
  assert.deepEqual(presets.map(([body]) => body), ['robot', 'skeleton'])
  const requested = new Set()
  a.on('request', req => {
    for (const [, model] of presets) if (req.url().endsWith('/models/' + model.file)) requested.add(model.file)
  })
  const delayed = Promise.withResolvers()
  const allowKit = Promise.withResolvers()
  let kitRequests = 0, observedRequests = 0
  const retryRequested = a.waitForRequest(req => req.url().endsWith('/models/avatar-campus.glb') && ++observedRequests === 2)
  await a.route('**/models/avatar-campus.glb', async route => {
    if (++kitRequests === 1) await route.abort('failed')
    else { await allowKit.promise; await route.continue() }
  })
  const observers = new Set(), rejected = []
  const errors = []
  for (const page of [a, b]) {
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', msg => {
      if (msg.type() !== 'error') return
      if (page === a && msg.location().url.endsWith('/models/avatar-campus.glb') && msg.text().includes('net::ERR_FAILED')) return
      errors.push(msg.text())
    })
  }
  b.on('websocket', socket => socket.on('framereceived', ({ payload }) => {
    const packet = JSON.parse(payload.toString())
    if (packet.type !== 'profile') return
    if (packet.profile.name.startsWith('Ngoài danh sách')) rejected.push(packet.profile)
    for (const observe of observers) observe(packet)
  }))
  const expectPeerProfile = match => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      observers.delete(observe); reject(new Error('Tab B không nhận được hồ sơ mong đợi'))
    }, 8000)
    function observe(packet) {
      if (!match(packet.profile)) return
      clearTimeout(timer); observers.delete(observe); resolve(packet)
    }
    observers.add(observe)
  })
  const open = page => page.locator('.profile-button').click()
  const save = page => page.getByRole('button', { name: 'Lưu nhân vật' }).click()
  const tab = (page, name) => page.getByRole('button', { name, exact: true }).click()
  let raw
  try {
    await Promise.all([a.goto(url), b.goto(url)])
    for (const page of [a, b]) await page.getByText('Trực tuyến', { exact: true }).waitFor()
    const stored = await b.evaluate(() => JSON.parse(localStorage.getItem('campus-together:profile')))
    assert.equal(stored.body, 'femme')
    assert.equal(stored.top, 'fpt')
    assert.equal(stored.bottom, 'jeans')
    assert.equal(stored.hat, 'cap')
    assert(!('outfit' in stored))
    await retryRequested // The main avatar retries even before the wardrobe is opened.
    await open(a)
    const preview = a.locator('.wardrobe-preview-stage canvas')
    const shirt = a.getByLabel('Màu áo tùy chỉnh', { exact: true })
    const originalShirt = await shirt.inputValue()
    await tab(a, 'Áo')
    await shirt.fill('#22df39')
    const greenPixels = image => a.evaluate(async data => {
      const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode()
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0)
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let count = 0
      for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 1] > 1.4 * Math.max(pixels[i], pixels[i + 2])) count++
      return count
    }, image.toString('base64'))
    let fallback
    const fallbackDeadline = performance.now() + 5000
    do { fallback = await preview.screenshot() } while (await greenPixels(fallback) < 100 && performance.now() < fallbackDeadline)
    assert(await greenPixels(fallback) >= 100, 'Xem trước phải vẽ nhân vật tạm cùng màu áo trong lúc thiếu GLB')

    const response = a.waitForResponse(res => res.url().endsWith('/models/avatar-campus.glb') && res.ok())
    allowKit.resolve(); await response
    let detailed, ready = false
    const kitDeadline = performance.now() + 8000
    do {
      detailed = await preview.screenshot()
      ready = !detailed.equals(fallback) && await greenPixels(detailed) >= 100
      if (!ready) await delay(50)
    } while (!ready && performance.now() < kitDeadline)
    assert(ready, 'Nhân vật 3D phải thay hình tạm sau lần tải lại GLB và giữ màu áo')
    console.log('PASS: avatar-campus.glb lỗi lần đầu; xem trước vẫn có hình tạm đúng màu và tự thay bằng nhân vật 3D khi tải lại')
    await shirt.fill(originalShirt)
    await a.getByRole('button', { name: 'Ngoại hình', exact: true }).click()
    const originalView = await preview.screenshot()
    const bounds = await preview.boundingBox()
    const x = bounds.x + bounds.width * .35, y = bounds.y + bounds.height * .48
    await a.mouse.move(x, y); await a.mouse.down()
    await a.mouse.move(x + 77, y, { steps: 6 }); await a.mouse.up()
    assert(!(await preview.screenshot()).equals(originalView), 'Kéo trên khung xem trước phải xoay nhân vật')
    await a.getByRole('textbox', { name: 'Tên hiển thị' }).fill('Tủ đồ Linh')
    const before = expectPeerProfile(p => p.name === 'Tủ đồ Linh')
    await save(a)
    const original = await before
    assert.equal(original.profile.hairStyle, 'long')
    assert.equal(original.profile.top, 'formal')
    assert.equal(original.profile.body, 'femme')
    await open(a)
    const peerAsset = b.waitForResponse(res => res.url().endsWith('/models/avatar-schoolboy.glb') && res.ok())
    await a.getByRole('radio', { name: 'Nam', exact: true }).check()
    const male = expectPeerProfile(p => p.name === original.profile.name && p.body === 'masc')
    await save(a)
    const switched = await male
    assert.equal(switched.id, original.id)
    assert.deepEqual(switched.profile, { ...original.profile, body: 'masc' })
    await peerAsset
    await a.getByRole('button', { name: 'Vẫy tay', exact: true }).click()
    await b.locator('.avatar-tag[data-local="false"]').getByText(/Xin chào!/).waitFor()
    await open(a)
    await a.locator('#profile-dialog').screenshot({ path: resolve(dir,'schoolboy-editor.png') })
    assert(await a.locator('[data-schoolboy]').isVisible())
    for (const selector of ['.wardrobe-tabs','[data-random]','[data-source]','[data-custom]']) {
      assert(await a.locator(selector).isHidden(), selector)
    }
    await a.getByRole('radio', { name: 'Nữ', exact: true }).check()
    const restored = expectPeerProfile(p => p.name === original.profile.name && p.body === 'femme')
    await save(a)
    assert.deepEqual((await restored).profile,original.profile)

    const newLook = [
      ['Ngoại hình', 'Wolf cut ngang vai', 'hairStyle', 'wolf'],
      ['Áo', 'Sweater gấu', 'top', 'bear'],
      ['Quần & váy', 'Quần trắng rách gối', 'bottom', 'ripped'],
      ['Giày', 'Dép bông thú', 'shoes', 'slippers'],
      ['Mũ & tóc', 'Mũ len', 'hat', 'beanie'],
      ['Kính', 'Kính tim', 'glasses', 'heart'],
      ['Phụ kiện', 'Túi gấu đeo chéo', 'accessory', 'bearBag'],
      ['Đồ liền', 'Pyjama kẻ sọc', 'onePiece', 'pajamas'],
    ]
    const expected = { name: 'Tủ đồ Linh', body: 'femme' }
    for (const [category, item, slot, key] of newLook) {
      await open(a); await tab(a, category)
      await a.getByText(item, { exact: true }).click()
      expected[slot] = key
      if (slot === 'hat') {
        await a.getByLabel('Màu mũ tùy chỉnh', { exact: true }).fill('#9ebbd3')
        expected.hatColor = '#9ebbd3'
      }
      const changed = expectPeerProfile(p => Object.entries(expected).every(([k, v]) => p[k] === v))
      await save(a)
      assert.equal((await changed).id, original.id)
    }
    await b.locator('.avatar-tag[data-local="false"]').getByText('Tủ đồ Linh', { exact: true }).waitFor()
    await a.reload(); await a.getByText('Trực tuyến', { exact: true }).waitFor()
    await open(a)
    for (const [category, item] of newLook) {
      await tab(a, category)
      assert(await a.getByRole('radio', { name: item, exact: true }).isChecked())
    }
    await tab(a, 'Áo')
    await a.getByText('Bomber', { exact: true }).click()
    const separates = expectPeerProfile(p => p.name === expected.name && p.top === 'bomber' && p.bottom === expected.bottom && p.onePiece === 'none')
    await save(a)
    const renewed = await separates
    await open(a); await tab(a, 'Ngoại hình')
    await a.getByRole('radio', { name: 'Nam', exact: true }).check()
    const fixed = expectPeerProfile(p => p.body === 'masc')
    await save(a)
    assert.deepEqual((await fixed).profile, { ...renewed.profile, body: 'masc' })
    await a.reload(); await a.getByText('Trực tuyến', { exact: true }).waitFor()
    await open(a)
    assert(await a.getByRole('radio', { name: 'Nam', exact: true }).isChecked())
    await a.getByRole('radio', { name: 'Nữ', exact: true }).check()
    const female = expectPeerProfile(p => p.name === original.profile.name && p.body === 'femme')
    await save(a)
    assert.deepEqual((await female).profile, renewed.profile)

    assert.equal(requested.size, 0)
    await open(a)
    const first = presets[0][1], second = presets[1][1]
    const select = model => a.getByRole('radio', { name: model.label, exact: true }).check()
    await a.route('**/models/' + first.file, async route => { await delayed.promise; await route.continue() }, { times: 1 })
    const loading = a.waitForRequest(req => req.url().endsWith('/' + first.file))
    await select(first)
    await loading
    assert.deepEqual([...requested], [first.file])
    await select(second)
    await a.waitForFunction(mesh => window.previewMesh() === mesh, second.mesh)
    const completed = a.waitForResponse(res => res.ok() && res.url().endsWith('/' + first.file))
    delayed.resolve()
    await completed
    await a.waitForFunction(id => window.modelReady(id), presets[0][0])
    assert.equal(await a.evaluate(() => window.previewMesh()), second.mesh)
    for (const [body, model] of presets) {
      await select(model)
      await a.waitForFunction(mesh => window.previewMesh() === mesh, model.mesh)
      assert(await a.locator('[data-campus-character]').isVisible())
      for (const selector of ['.wardrobe-tabs','[data-random]','[data-source]','[data-custom]']) {
        assert(await a.locator(selector).isHidden())
      }
      const changed = expectPeerProfile(p => p.body === body)
      await save(a)
      const packet = await changed
      const target = { ...renewed.profile, body }
      assert.deepEqual(packet.profile, target)
      await b.waitForFunction(({id, mesh}) => window.remoteMesh(id) === mesh, { id: packet.id, mesh: model.mesh })
      await b.screenshot({path: resolve(dir, 'avatar-' + body + '-peer.png')})
      await open(a)
      assert(await a.getByRole('radio', {name:model.label,exact:true}).isChecked())
      await a.keyboard.press('Escape')
      await a.reload()
      await a.getByText('Trực tuyến', {exact:true}).waitFor()
      assert.deepEqual(await a.evaluate(() => JSON.parse(localStorage.getItem('campus-together:profile'))), target)
      await open(a)
      await a.waitForFunction(mesh => window.previewMesh() === mesh, model.mesh)
    }
    await a.getByRole('radio', {name:'Nữ',exact:true}).check()
    const wardrobe = expectPeerProfile(p => p.body === 'femme' && p.name === renewed.profile.name)
    await save(a)
    assert.deepEqual((await wardrobe).profile, renewed.profile)
    console.log('PASS: two user avatars, delayed load, peer meshes, reopen, reload and wardrobe restore')

    raw = new WebSocket(`ws://127.0.0.1:${port}/play`)
    const welcome = await receive(raw, msg => msg.type === 'welcome')
    const legacy = { type: 'profile', name: 'Hồ sơ cũ', hair: '#473334', shirt: '#ed8a51', pants: '#4d7780', outfit: 'dress', accessory: 'glasses' }
    for (const invalid of [
      { body: 'unlisted' }, { hairStyle: 'mohawk' }, { outfit: 'unlisted' }, { accessory: ['badge'] }, { top: 'unlisted' }, { bottom: 'unlisted' },
      { onePiece: 'unlisted' }, { shoes: 'unlisted' }, { hat: '__proto__' }, { glasses: 'unlisted' }, { accessoryColor: ['#aaaaaa'] },
    ]) {
      const notice = receive(raw, msg => msg.type === 'notice' && msg.code === 'bad-profile')
      raw.send(JSON.stringify({ ...legacy, name: 'Ngoài danh sách', ...invalid }))
      await notice
    }
    const legacyReceived = expectPeerProfile(p => p.name === legacy.name)
    raw.send(JSON.stringify(legacy))
    const packet = await legacyReceived
    assert.equal(packet.id, welcome.id)
    assert.equal(packet.profile.body, 'femme')
    assert.equal(packet.profile.shirt, legacy.shirt)
    assert.equal(packet.profile.hairStyle, 'short')
    assert.equal(packet.profile.onePiece, 'babydoll')
    assert.equal(packet.profile.onePieceColor, legacy.shirt)
    assert.equal(packet.profile.glasses, 'round')
    assert.equal(packet.profile.accessory, 'none')
    assert(!('outfit' in packet.profile))
    for (const oldBody of ['lion', 'zen', 'gull', 'lynx', 'goku', 'krillin', 'luffy', 'naruto']) {
      const body = 'masc'
      const received = expectPeerProfile(p => p.name === legacy.name && p.body === body)
      raw.send(JSON.stringify({ ...legacy, body: oldBody }))
      const migrated = await received
      assert.equal(migrated.id, welcome.id)
      assert.deepEqual(migrated.profile, { ...packet.profile, body })

      await a.evaluate(profile => localStorage.setItem('campus-together:profile', JSON.stringify(profile)),
        { ...renewed.profile, body: oldBody })
      await a.reload()
      await a.getByText('Trực tuyến', { exact: true }).waitFor()
      assert.deepEqual(await a.evaluate(() => JSON.parse(localStorage.getItem('campus-together:profile'))),
        { ...renewed.profile, body })
    }
    console.log('PASS: all eight legacy body IDs migrated in local storage and peer profiles')
    assert.deepEqual(rejected, [])
    assert.deepEqual(errors, [])
    console.log('PASS: Tab B nhận từng mục tủ đồ từ tab A; màu và lựa chọn giữ qua tải lại; đồ liền trả về đồ rời đúng; nâng cấp hồ sơ cũ trên trình duyệt và máy chủ; từ chối mục ngoài danh sách')
  } finally {
    delayed.resolve(); allowKit.resolve(); raw?.terminate()
    await Promise.all([aContext.close(), bContext.close()])
  }
}

function campusCapture() {
  return {
    name: 'campus-capture',
    enforce: 'pre',
    transform(code, id, options) {
      if (options?.ssr || id !== resolve('src/main.ts')) return
      const hook = 'const view = overhead ? aerialCamera : camera'
      assert(code.includes(hook), 'Camera capture hook no longer matches src/main.ts')
      return code.replace(hook, `${hook}
      window.__campusCapture ??= { ready: () => campus.models.ready(), heading: () => cameraYaw, metaGlow: () =>
        scene.getObjectByName('Meta deck lamp lenses').material.emissiveIntensity, lamps: () => {
        const pools = scene.getObjectByName('Streetlamp pools')
        const bulbs = scene.getObjectByName('Streetlamp bulbs')
        const instance = new T.Matrix4(), world = new T.Matrix4(), point = new T.Vector3()
        const project = (x, y, z) => {
          point.set(x, y, z).applyMatrix4(world).project(camera)
          const sx = Math.round((point.x + 1) * innerWidth / 2), sy = Math.round((1 - point.y) * innerHeight / 2)
          return sx > 12 && sx < innerWidth - 12 && sy > 65 && sy < innerHeight - 12 && point.z > 0 && point.z < .996
            ? [sx, sy] : null
        }
        const samples = []
        let visibleBulbs = 0
        for (let i = 0; i < pools.count; i++) {
          pools.getMatrixAt(i, instance); world.multiplyMatrices(pools.matrixWorld, instance)
          const pool = project(0, 0, 0)
          const outside = [project(0, 0, -.58), project(0, 0, .58)].filter(Boolean)
          if (pool && outside.length === 2) samples.push({ center: pool, outside })
          bulbs.getMatrixAt(i, instance); world.multiplyMatrices(bulbs.matrixWorld, instance)
          if (project(0, 0, 0)) visibleBulbs++
        }
        return { emissive: bulbs.material.emissiveIntensity, samples, visibleBulbs }
      }, plazaUprights: ({ center, eye, direction }) => {
        scene.updateMatrixWorld(true)
        const world = new T.Matrix4(), local = new T.Matrix4(), up = new T.Vector3(), position = new T.Vector3()
        const upright = {}
        const inspect = (name, matrix) => {
          const { x, z } = position.setFromMatrixPosition(matrix)
          if (Math.hypot(x - center[0], z - center[1]) > 58) return
          const tilt = up.set(0, 1, 0).transformDirection(matrix).angleTo(T.Object3D.DEFAULT_UP)
          upright[name] = Math.max(upright[name] ?? 0, tilt * 180 / Math.PI)
        }
        scene.traverse(object => {
          if (!/^(alpha-letters|plaza-|penrose-planter|stone-bench|street-lamp)/.test(object.name)) return
          inspect(object.name, object.matrixWorld)
          for (const mesh of object.children) {
            if (!(mesh instanceof T.InstancedMesh)) continue
            for (let i = 0; i < mesh.count; i++) {
              mesh.getMatrixAt(i, local)
              inspect(object.name, world.multiplyMatrices(mesh.matrixWorld, local))
            }
          }
        })
        // Check the actual stone face too: Blender can bake an unwanted tilt into the vertices.
        const stone = scene.getObjectByName('plaza-marker')
        const base = new T.Vector3(...eye)
        const ray = new T.Raycaster(base, new T.Vector3(...direction), 0, 8)
        const depths = [.49, .99].map(y => {
          base.y = y
          return ray.intersectObject(stone, true)[0]?.distance
        })
        return { upright, depths }
      }, frogUprights: () => {
        scene.updateMatrixWorld(true)
        const world = new T.Matrix4(), instance = new T.Matrix4(), up = new T.Vector3()
        const angles = {}, names = ['Frog plinth', 'Frog trellis posts', 'Frog planter pots', 'Graduate frog model']
        for (const name of names) {
          const item = scene.getObjectByName(name)
          if (!item) continue
          let tilt = 0
          const count = item instanceof T.InstancedMesh ? item.count : 1
          for (let j = 0; j < count; j++) {
            world.copy(item.matrixWorld)
            if (item instanceof T.InstancedMesh) { item.getMatrixAt(j, instance); world.multiply(instance) }
            tilt = Math.max(tilt, up.set(0, 1, 0).transformDirection(world).angleTo(T.Object3D.DEFAULT_UP))
          }
          if (count) angles[name] = tilt * 180 / Math.PI
        }
        const frog = scene.getObjectByName('Graduate frog model')
        const height = frog?.children.length ? new T.Box3().setFromObject(frog).getSize(up).y : 0
        return { angles, height }
      }, hillFoot: () => {
        const feet = myAvatar.root.position
        const ray = new T.Raycaster(new T.Vector3(feet.x, feet.y + 2, feet.z), new T.Vector3(0, -1, 0), 0, 4)
        const ground = ray.intersectObjects(scene.getObjectsByProperty('name', 'Hill terrain'), false)[0]?.point.y
        return { x: feet.x, y: feet.y, z: feet.z, ground }
      } }
      const capture = window.__campusCapture.view
      if (capture && !overhead) {
        camera.position.fromArray(capture.eye); camera.lookAt(...capture.aim); camera.updateMatrixWorld()
      }
      window.__campusCapture.roomReady = Boolean(builtRoom)`)
    },
  }
}

async function checkDayNight({ browser, url, layout }) {
  const viewport = { width: 1920, height: 1080 }
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
  await context.addInitScript(() => localStorage.setItem('campus-together:profile', JSON.stringify({
    name: 'Linh', hair: '#513739', shirt: '#e58154', pants: '#46796f',
  })))
  const second = await browser.newContext({ viewport: { width: 480, height: 350 } })
  // A client with a bad wall clock must still follow the server's clock.
  await second.addInitScript(() => { const now = Date.now; Date.now = () => now() + 7 * 60_000 })
  const a = await context.newPage(), b = await second.newPage()
  const clock = page => page.locator('#campus-clock time')
  const online = page => page.getByText('Trực tuyến', { exact: true }).waitFor()
  for (const page of [a, b]) {
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`${msg.location().url}: ${msg.text()}`) })
  }
  try {
    await Promise.all([a.goto(url), b.goto(url)])
    await Promise.all([online(a), online(b)])
    const readings = () => Promise.all([clock(a).textContent(), clock(b).textContent()])
    let firstShared
    for (let i = 0; i < 18; i++) {
      const [first, second] = await readings()
      if (first === second && /^\d\d:\d\d$/.test(first ?? '')) {
        if (firstShared && firstShared !== first) break
        firstShared ??= first
      }
      assert(i < 17, 'Hai tab phải cùng giờ và giờ phải chạy dù đồng hồ máy khách lệch')
      await delay(110)
    }
    console.log('PASS: Hai tab cùng giờ game (<1 phút game), kể cả khi đồng hồ máy khách lệch 7 phút thật')
  } finally { await second.close() }

  const alpha = layout.buildings.find(f => f.id === 'alpha')
  const xyz = ([x, z], y) => [x, y, z]
  const view = { eye: xyz(layout.world(-66, 49, alpha), 11.4), aim: xyz(layout.world(-32, 2, alpha), 7.3) }
  // Frame the current row of lamps from inside the surveyed square, not the old entry geometry.
  const { outline, lettering } = layout.frontPlaza
  const plazaCenter = outline.reduce(([x, z], [u, v]) => [x + u / outline.length, z + v / outline.length], [0, 0])
  const lampView = { eye: xyz(plazaCenter, 6.5), aim: xyz(lettering.at, 3.4) }
  const capture = async (eye, file) => {
    await a.evaluate(async view => {
      const capture = window.__campusCapture
      capture.view = view
      await capture.ready()
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }, eye)
    return a.screenshot({ path: resolve(dir, `daynight-${file}.png`), timeout: 20_000 })
  }
  const images = new Map(), lighting = new Map()
  try {
    for (const [name, time] of [['dawn', '06:06'], ['noon', '12:00'], ['dusk', '18:06'], ['night', '22:00']]) {
      await a.goto(new URL(`?time=${time}`, url).href)
      await online(a)
      assert.equal(await clock(a).textContent(), time)
      const image = await capture(view, name)
      if (name === 'noon' || name === 'night') {
        const lampImage = await capture(lampView, `plaza-${name}`)
        const lights = await a.evaluate(() => ({
          ...window.__campusCapture.lamps(), meta: window.__campusCapture.metaGlow(),
        }))
        images.set(name, { sky: image, lamps: lampImage })
        lighting.set(name, lights)
      }
      const error = await a.evaluate(() => document.querySelector('#scene canvas').getContext('webgl2').getError())
      assert.equal(error, 0, `WebGL error at ${time}`)
    }
    const { samples, visibleBulbs } = lighting.get('night')
    assert(visibleBulbs > 0 && samples.length > 0, 'Góc nhìn sân trước phải thấy bóng đèn và nền dưới đèn')
    const pixels = async (image, points) => a.evaluate(async ({ png, points }) => {
      const image = new Image(); image.src = `data:image/png;base64,${png}`; await image.decode()
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height
      const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0)
      const sky = ctx.getImageData(730, 46, 450, 50).data
      let brightness = 0
      for (let i = 0; i < sky.length; i += 4) brightness += (.21 * sky[i] + .72 * sky[i + 1] + .07 * sky[i + 2]) / (sky.length / 4)
      const warmth = (x, y) => {
        const data = ctx.getImageData(x - 4, y - 4, 9, 9).data
        let sum = 0
        for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1]) / 2 - data[i + 2]
        return sum / (data.length / 4)
      }
      const lamp = points.map(({ center, outside }) => {
        const background = outside.reduce((sum, p) => sum + warmth(...p), 0) / outside.length
        return Math.round(warmth(...center) - background)
      })
      return { brightness: Math.round(brightness), lamp }
    }, { png: image.toString('base64'), points })
    const [[noonSky, nightSky], [noon, night]] = await Promise.all([
      Promise.all(['noon', 'night'].map(name => pixels(images.get(name).sky, []))),
      Promise.all(['noon', 'night'].map(name => pixels(images.get(name).lamps, samples))),
    ])
    assert(nightSky.brightness < noonSky.brightness * .55,
      `Bầu trời đêm phải tối hơn ban ngày: ${noonSky.brightness} → ${nightSky.brightness}`)
    assert(lighting.get('night').emissive > 1 && lighting.get('noon').emissive === 0, 'Bóng đèn đường chỉ phát sáng khi trời tối')
    assert(night.lamp.some((warm, i) => warm >= 30 && warm > noon.lamp[i] + 20),
      `Đèn đường phải phát ánh sáng vàng vào ban đêm: ${JSON.stringify({ noon: noon.lamp, night: night.lamp, samples })}`)
    assert(lighting.get('night').meta > 1 && lighting.get('noon').meta === 0, 'Đèn âm sàn Meta chỉ phát sáng khi trời tối')
    console.log(`PASS: 12:00 / 22:00 – độ sáng vùng trời ${noonSky.brightness} → ${nightSky.brightness}; đèn đường và đèn sàn Meta phát sáng về đêm`)

    const roomView = { eye: [-5.4, 2.04, -3.45], aim: [.65, 1.56, 3.55] }
    for (const [name, time] of [['night', '22:00'], ['noon', '12:00']]) {
      if (name === 'noon') { await a.goto(new URL(`?time=${time}`, url).href); await online(a) }
      const enter = a.getByRole('button', { name: 'Vào', exact: true })
      await a.getByRole('button', { name: 'Dịch chuyển', exact: true }).click()
      await a.locator('[data-destination="alpha"]').click()
      await a.keyboard.down('KeyW')
      try { await enter.waitFor({ timeout: 10_000 }) } finally { await a.keyboard.up('KeyW') }
      await enter.click()
      await a.getByRole('button', { name: 'Tầng 1 · Phòng tuyển sinh', exact: true }).click()
      await a.locator('#scene[data-area="alpha-phong-tuyen-sinh"]').waitFor()
      await a.waitForFunction(() => window.__campusCapture.roomReady)
      await a.locator('#toast').waitFor({ state: 'hidden' })
      assert.equal(await clock(a).textContent(), time)
      await capture(roomView, `room-${name}`)
    }
  } finally { await context.close() }
}

try {
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('WebSocket server did not start')), 6000)
    game.once('error', err => { clearTimeout(timer); reject(err) })
    game.stdout.on('data', bytes => {
      const line = bytes.toString(); process.stdout.write(line)
      const match = line.match(/:(\d+)\/play/)
      if (match) { clearTimeout(timer); resolve(Number(match[1])) }
    })
  })
  const canteensOnly = process.argv.includes('--canteens-only')
  const doorsOnly = process.argv.includes('--doors-only')
  const full = !(profilesOnly || interiorsOnly || avatarInteriorsOnly || canteensOnly || doorsOnly || penroseOnly || campusOnly || lakesOnly || dayNightOnly || wildlifeOnly)
  const captureDayNight = dayNightOnly || full
  const wildlifeCheck = wildlifeOnly ? await import('./check-wildlife.mjs') : undefined
  const vitePort = Number(process.env.E2E_VITE_PORT ?? (wildlifeOnly ? 5321 : lakesOnly ? 5338 : dayNightOnly ? 5319 : campusOnly ? 5320 : penroseOnly ? 5318 : profilesOnly ? 5267 : 5199))
  const plugins = wildlifeCheck ? [wildlifeCheck.wildlifeCapture()] : captureDayNight || campusOnly || lakesOnly ? [campusCapture()] : []
  if (profilesOnly || full) plugins.push({
    name: 'profile-mesh-observer', enforce: 'pre',
    transform(code, id) {
      if (id === resolve('src/main.ts')) return code + '\nwindow.remoteMesh = id => remotes.get(id)?.entity.fixedMesh?.name'
      if (id === resolve('src/avatar.ts')) return code + "\nwindow.modelReady = id => loaded.has(id)"
      if (id === resolve('src/avatar/editor.ts')) return code.replace('this.stage = form.', 'window.previewMesh = () => this.avatar?.fixedMesh?.name; this.stage = form.')
    },
  })
  vite = await createServer({ cacheDir: `node_modules/.vite/campus-check-${vitePort}`, plugins, server: {
    host: '127.0.0.1', port: vitePort, strictPort: true, watch: null, hmr: false,
    proxy: { '/play': { target: `ws://127.0.0.1:${port}`, ws: true } },
  } })
  await vite.listen()
  const base = vite.resolvedUrls.local[0], url = new URL('?time=12:00', base).href
  browser = await launchChrome()
  if (wildlifeCheck) await wildlifeCheck.checkWildlife({ browser, url: base, dir, errors, night: wildlifeNight })
  if (captureDayNight) {
    const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
    await checkDayNight({ browser, url: base, layout })
  }
  if (lakesOnly) {
    const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
    const context = await browser.newContext({ viewport: { width: 1920, height: 990 } })
    try {
      const page = await context.newPage()
      page.on('pageerror', error => errors.push(String(error)))
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
      const track = watchBridgeWalk(page, layout)
      await page.goto(url); await page.getByText('Trực tuyến', { exact: true }).waitFor()
      await walkLakePromenades(page, visitCampus, layout, track)
    } finally { await context.close() }
  }
  if (profilesOnly || full) await checkAvatarProfiles(browser, url, port)
  if (penroseOnly || campusOnly || full) {
    const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
    await checkOutdoorLayout(layout)
    await checkPenrose(layout, url)
    if (campusOnly || full) await checkOutdoorCampus({ url, port, layout })
  }
  if (doorsOnly || interiorsOnly || avatarInteriorsOnly || canteensOnly || full) {
    const [layout, rooms, physics] = await Promise.all([
      vite.ssrLoadModule('/src/world/campus-layout.ts'),
      vite.ssrLoadModule('/src/interiors/registry.ts'), vite.ssrLoadModule('/src/interiors/physics.ts'),
    ])
    const fixture = { browser, url, layout, rooms, physics, errors }
    if (doorsOnly || interiorsOnly || full) await (await import('./check-building-arrivals.mjs')).checkBuildingArrivals(fixture)
    if (canteensOnly || interiorsOnly || full) await (await import('./check-canteens.mjs')).checkCanteens(fixture)
    if (interiorsOnly || avatarInteriorsOnly || full) await checkInteriors({ ...fixture, port, dir, receive, avatarOnly: avatarInteriorsOnly })
  }
  assert.deepEqual(errors, [])
  console.log(`PASS: Không có lỗi JavaScript/WebGL; ảnh tại ${dir}`)
} catch (error) {
  if (errors.length) console.error(errors.join('\n'))
  throw error
} finally {
  try { await browser?.close() } finally {
    try { await vite?.close() } finally { game.kill('SIGTERM'); await exited }
  }
}

async function checkOutdoorLayout(layout) {
  for (const spot of layout.landmarks) assert(layout.canWalk(...(spot.arrival ?? spot.at)), `Điểm đến bị chặn: ${spot.id}`)
  const guard = layout.buildings.find(f => f.id === 'guardhouse')
  assert(layout.inRing(...guard.at, layout.campusBoundary) && !layout.canWalk(...guard.at), 'Polygon nhà bảo vệ phải chặn người đi')
  const martial = layout.buildings.find(f => f.style === 'martial')
  assert(layout.canWalk(...martial.at), 'Phải đi được vào gian Võ đường mở')
  const column = layout.world(martial.size[0] / 2 - layout.martialPostInset, martial.size[1] / 2 - layout.martialPostInset, martial)
  assert(!layout.canWalk(...column), 'Không được đi xuyên cột Võ đường')
  const [[fax, faz], [fbx, fbz]] = layout.footballDivider.ends
  const fx = (fax + fbx) / 2, fz = (faz + fbz) / 2
  const fw = Math.hypot(fbx - fax, fbz - faz)
  const nx = (fbz - faz) / fw, nz = (fax - fbx) / fw
  assert(!layout.canWalk(fx, fz), 'Không được đi xuyên lưới giữa sân bóng 3–4')
  for (const side of [-1, 1]) assert(layout.canWalk(fx + side * nx, fz + side * nz), 'Phải đi được dọc hai mặt lưới chia sân')
  const sen = layout.lakes[0], arc = layout.metaSample(.55)
  assert(layout.inLake(...arc.p, sen) && layout.canWalk(...arc.p), 'Cầu Meta phải cho đi qua vùng nước')
  // The bend has water on both sides, including the photographed inshore cove.
  for (const [edge, other] of [[arc.inside, arc.outside], [arc.outside, arc.inside]]) {
    const bank = edge.map((n, i) => n + .25 * (n - other[i]))
    assert(layout.inLake(...bank, sen) && !layout.canWalk(...bank), 'Không thể bước từ mép cầu xuống nước')
  }
  for (let i = 1; i < 200; i++) {
    const sample = layout.metaSample(i / 200)
    assert(layout.canWalk(...sample.p), `Đường đi giữa cầu bị đứt ở ${i / 2}%`)
    assert(Math.abs(layout.walkHeight(...sample.p) - sample.y) < .015, 'Cao độ đi bộ phải khớp mặt gỗ')
  }
  assert(layout.inRing(183, -70, sen.holes[0]) && !layout.inLake(183, -70, sen), 'Không được phủ nước lên Đảo Cóc')
  const [alpha] = layout.buildings
  const atAlpha = (u, v) => layout.world(u, v, alpha)
  for (const [u, v] of [...layout.penrose.posts, [-10.74, 0], [10.84, 0], [-15, 0], [15, 0]])
    assert(!layout.canWalk(...atAlpha(u, v)), `Cột, kính hoặc khối Alpha không được cho đi qua: ${u},${v}`)
  assert(layout.canWalk(...atAlpha(0, 0)), 'Tâm sảnh Penrose phải đi được')
  assert.equal(layout.walkHeight(...atAlpha(0, 0)), .159, 'Chân phải ngang mặt gạch Penrose')
  assert.equal(layout.walkHeight(...atAlpha(0, 10)), .155, 'Mép sảnh phải đứng trên phần sàn không lát gạch')
  assert.equal(layout.walkHeight(...atAlpha(0, 12)), 0, 'Bên ngoài phải trở về cao độ mặt đất')
  const { frontPlaza: plaza } = layout
  for (const obstacle of [plaza.marker, plaza.pole, plaza.security, ...plaza.gatePosts, ...plaza.collapsible])
    assert(!layout.canWalk(...obstacle.at), `Không được đi xuyên vật cản sân trước tại ${obstacle.at}`)
  for (const i of [0, 2]) {
    const [a, b] = plaza.gatePosts.slice(i, i + 2).map(post => post.at)
    assert(layout.canWalk((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), 'Khoảng giữa hai trụ cổng mở phải đi qua được')
  }
  for (const { at, label } of layout.buildingDoors.filter(door => door.building === 'alpha'))
    assert(layout.canWalk(...at), `Điểm đứng trước ${label} Alpha bị chặn`)
  assert(!layout.canWalk(...layout.thinkerBed.at), 'Không được đi xuyên bệ tượng The Thinker')
  const { frogGarden } = layout, { court } = frogGarden
  for (const [x, z] of [[0, 0], ...frogGarden.trellises.flat(), ...frogGarden.gatePosts, ...frogGarden.pots]) {
    assert(!layout.canWalk(...layout.world(x, z, court)), `Bệ, cột hoặc chậu vườn Cóc không chặn tại ${x},${z}`)
  }
  for (const [x, z] of frogGarden.gates)
    assert(layout.canWalk(...layout.world(x, z, court)), `Lối giữa cột giàn vườn Cóc bị chặn tại ${x},${z}`)
  for (const { kind, at } of layout.parkedVehicles)
    assert(!layout.canWalk(...at), `Không được đi xuyên xe đỗ: ${kind} tại ${at}`)
  for (const shelter of layout.parkingLayout.canopies) {
    for (const post of shelter.posts)
      assert(!layout.canWalk(...post.at), `Cột nhà xe không chặn tại ${post.at}`)
    for (const fraction of [-.42, -.25, 0, .25, .42]) {
      const path = layout.world(shelter.size[0] * fraction, shelter.aisleOffset, shelter)
      assert(layout.canWalk(...path), `Lối đi trong nhà xe bị chặn tại ${path}`)
    }
  }
  const shed = layout.buildings.find(f => f.style === 'parking')
  assert(layout.canWalk(...shed.at), 'Lối giữa hai dãy xe nhà xe Alpha phải đi được')
  const { campusPaving } = await vite.ssrLoadModule('/src/world/paths.ts')
  const { checkGroundSlivers } = await import('./check-ground-slivers.mjs')
  const { batches } = campusPaving(), paving = [...batches]
  checkParking(layout, paving)
  checkGroundSlivers(layout, paving)
  const solid = [...layout.buildings, ...layout.courts, ...layout.shadedCourts, { id: 'sân sọc cỏ The Thinker', ...layout.thinkerCourt }]
  const [avenueX, avenueZ] = layout.fromTopview([550, 700])
  let hasAvenue = false
  // Test the emitted faces, not the source centerlines that intentionally cross some footprints.
  // Door aprons stop at each footprint; the separately modeled Meta bridge is not part of this mesh.
  for (const { vertices, position: [ox, oz] } of paving) {
    for (let i = 0; i < vertices.length; i += 9) {
      const a = [vertices[i] + ox, vertices[i + 2] + oz]
      const b = [vertices[i + 3] + ox, vertices[i + 5] + oz]
      const c = [vertices[i + 6] + ox, vertices[i + 8] + oz]
      if (!hasAvenue) hasAvenue = [[a, b], [b, c], [c, a]].every(([p, q]) =>
        (q[0] - p[0]) * (avenueZ - p[1]) - (q[1] - p[1]) * (avenueX - p[0]) <= 0)
      for (const [s, t] of [[1 / 3, 1 / 3], [.7, .16], [.16, .7], [.16, .16]]) {
        const x = a[0] * (1 - s - t) + b[0] * s + c[0] * t
        const z = a[1] * (1 - s - t) + b[1] * s + c[1] * t
        const overlap = solid.find(f => layout.inFootprint(x, z, f)) ?? layout.lakes.find(f => layout.inLake(x, z, f))
        if (overlap) assert.fail(`Mặt đường đè lên ${overlap.id ?? 'sân có mái che'} ngay tại ${x},${z}`)
      }
    }
  }
  assert(hasAvenue, 'Phải thấy mặt lát tại tim Đường 30m')
  console.log('PASS: Điểm đến, cột Võ đường, cao độ/cột/kính Penrose, bệ The Thinker, ranh hồ/Đảo Cóc, cầu Meta và cắt mặt lát')
}

async function checkPenrose(layout, url) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const page = await context.newPage(), [alpha] = layout.buildings
  let id, latest
  const observers = new Set()
  page.on('pageerror', error => errors.push(String(error)))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(`${msg.location().url}: ${msg.text()}`) })
  page.on('websocket', socket => socket.on('framereceived', ({ payload }) => {
    const packet = JSON.parse(payload.toString())
    if (packet.type === 'welcome') id = packet.id
    const pose = packet.type === 'snapshot' && packet.area === 'outdoor' && packet.poses.find(p => p.id === id)
    if (!pose) return
    const [u, v] = layout.local(pose.x, pose.z, alpha)
    latest = { u, v, y: pose.y, motion: pose.motion }
    for (const observer of observers) observer(latest)
  }))
  function waitForPose(match) {
    if (latest && match(latest)) return Promise.resolve(latest)
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        observers.delete(observer)
        reject(new Error(`Không nhận được pose Penrose mong đợi: ${JSON.stringify(latest)}`))
      }, 9000)
      function observer(pose) {
        if (!match(pose)) return
        clearTimeout(timer); observers.delete(observer); resolve(pose)
      }
      observers.add(observer)
    })
  }
  async function walk(key, until) {
    await page.keyboard.down(key)
    try { return await waitForPose(until) }
    finally { await page.keyboard.up(key) }
  }
  try {
    await page.goto(url)
    await page.getByText('Trực tuyến', { exact: true }).waitFor()
    await waitForPose(({ v }) => v > 19)
    const center = await walk('KeyW', ({ v }) => v < .42)
    assert(Math.abs(center.v) < 1 && Math.abs(center.y - .16) < .01, 'Server phải xác nhận người chơi đứng trên sàn Penrose')
    await page.keyboard.down('KeyD')
    try {
      await waitForPose(({ u }) => u > 6.8)
      // Keep pushing toward the middle post after reaching its near edge.
      await delay(750)
      assert(latest.u > 7.0 && latest.u < 7.72 && Math.abs(latest.v) < .95,
        `Avatar phải dừng trước cột Penrose khi vẫn giữ D: ${JSON.stringify(latest)}`)
    } finally { await page.keyboard.up('KeyD') }
    await walk('KeyA', ({ u }) => u < .68)
    await waitForPose(({ motion }) => motion === 'idle')
    await page.mouse.move(760, 490); await page.mouse.down()
    await page.mouse.move(760, 444); await page.mouse.up(); await page.mouse.wheel(0, -175)
    await page.locator('#toast').waitFor({ state: 'hidden' })
    await page.screenshot({ path: resolve(dir, 'penrose-walkthrough.png') })
    const back = await walk('KeyW', ({ v }) => v < -11.2)
    assert.equal(back.y, 0, 'Server phải xác nhận đã sang mặt đất bên kia sảnh')
    console.log('PASS: WASD qua Penrose trước → sau; cột chặn khi giữ D; server xác nhận y=0,16 m trong sảnh và y=0 m bên ngoài')

    await page.getByRole('button', { name: 'Dịch chuyển', exact: true }).click()
    await page.locator('[data-destination="alpha"]').click()
    const [arrivalU, arrivalV] = layout.local(...layout.landmarks.find(spot => spot.id === 'alpha').arrival, alpha)
    await waitForPose(({ u, v }) => Math.hypot(u - arrivalU, v - arrivalV) < .03)
    const left = layout.buildingDoors.find(door => door.id === 'alpha-left')
    const right = layout.buildingDoors.find(door => door.id === 'alpha-right')
    const enter = page.getByRole('button', { name: 'Vào', exact: true })
    const shots = []
    const verifyDoor = async door => {
      const [doorU, doorV] = layout.local(...door.at, alpha)
      await walk('KeyW', ({ u, v }) => Math.hypot(u - doorU, v - doorV) < 2.55)
      await waitForPose(({ motion }) => motion === 'idle')
      await page.getByRole('heading', { name: `ALPHA · ${door.label}`, exact: true }).waitFor()
      await enter.waitFor()
      await page.locator('#toast').waitFor({ state: 'hidden' })
      shots.push(await page.screenshot())
      await enter.click()
      await page.getByRole('button', { name: 'Tầng 1 · Sảnh Penrose', exact: true }).click()
      await page.locator('#scene[data-area="alpha-sanh-penrose"]').waitFor()
      const exit = page.getByRole('button', { name: 'Ra ngoài', exact: true })
      await exit.waitFor()
      await delay(425) // The server requires 400 ms between room actions, even when cached.
      await exit.click()
      await page.locator('#scene[data-area="outdoor"]').waitFor({ timeout: 5000 })
      await waitForPose(({ u, v, y }) => Math.hypot(u - doorU, v - doorV) < .08 && Math.abs(y - .159) < .01)
    }
    await verifyDoor(left)
    await walk('KeyS', ({ u }) => u > -.2)
    const [, rightV] = layout.local(...right.at, alpha)
    await walk('KeyD', ({ v }) => v < rightV + .08)
    await waitForPose(({ motion }) => motion === 'idle')
    assert(!await enter.isVisible(), 'Giữa sảnh, ngoài tầm hai cửa, không hiện nút Vào')
    // Turn from the left entrance towards the right one.
    await page.mouse.move(450, 490); await page.mouse.down()
    await page.mouse.move(450 + Math.round(Math.PI / .006), 490); await page.mouse.up()
    await verifyDoor(right)
    const proof = await context.newPage()
    await proof.setViewportSize({ width: 1920, height: 600 })
    await proof.setContent(`<body style="margin:0;display:flex">${shots.map((image, i) => `<img alt="${[left, right][i].label}" width="960" height="600" src="data:image/png;base64,${image.toString('base64')}">`).join('')}</body>`)
    await proof.screenshot({ path: resolve(dir, 'penrose-two-doors.png') })
    await proof.close()
    console.log('PASS: Đi bộ tới từng cửa trái/phải của Penrose, vào cùng một sảnh và ra đúng cửa đã chọn')
  } finally { await context.close() }
}

function watchBridgeWalk(page, layout) {
  let id
  const track = { latest: null, server: null, samples: [], target: null, active: false }
  page.on('websocket', socket => {
    socket.on('framesent', ({ payload }) => {
      if (!track.active) return
      const packet = JSON.parse(payload.toString())
      if (packet.type !== 'pose') return
      track.latest = packet
      track.target?.(packet)
    })
    socket.on('framereceived', ({ payload }) => {
      const packet = JSON.parse(payload.toString())
      if (packet.type === 'welcome') id = packet.id
      if (!track.active || packet.type !== 'snapshot' || packet.area !== 'outdoor') return
      const pose = packet.poses.find(p => p.id === id)
      if (!pose) return
      track.server = pose
      track.confirm?.(pose)
      if (pose.motion === 'walk' && layout.inLake(pose.x, pose.z, layout.lakes[0])) track.samples.push(pose)
    })
  })
  return track
}

async function walkFrontPlaza(page, visits, layout, track) {
  const plaza = layout.frontPlaza, [alpha] = layout.buildings
  const enter = page.getByRole('button', { name: 'Vào', exact: true })
  const nearby = ([x, z], tolerance) => p => Math.hypot(p.x - x, p.z - z) < tolerance
  const waitForServer = async (match, label) => {
    if (track.server && match(track.server)) return track.server
    const result = Promise.withResolvers()
    track.confirm = pose => { if (match(pose)) result.resolve(pose) }
    const timer = setTimeout(() => result.reject(new Error(`${label}: ${JSON.stringify(track.server)}`)), 8000)
    try { return await result.promise } finally { clearTimeout(timer); track.confirm = null }
  }
  const route = [[492, 987], [529, 989], [554.7, 985], [565, 978], [557, 970], [551, 952]].map(layout.fromTopview)
  for (const [u, v] of [[4.5, 17], [4.5, 4.65], [-7.05, 4.65]]) route.push(layout.world(u, v, alpha))
  track.active = true
  try {
    await visits(page, 'gate')
    track.latest = await waitForServer(nearby(plaza.arrival, .15), 'Máy chủ không xác nhận điểm đến cổng chính')
    assert(!await enter.isVisible(), 'Nút Vào không được hiện ngoài sân')
    for (const [x, z] of route) {
      const { x: sx, z: sz } = track.latest, dx = x - sx, dz = z - sz, d = Math.hypot(dx, dz)
      const yaw = Math.atan2(-dx, -dz), cameraYaw = await page.evaluate(() => window.__campusCapture.heading())
      const difference = Math.atan2(Math.sin(yaw - cameraYaw), Math.cos(yaw - cameraYaw))
      await page.mouse.move(940, 440); await page.mouse.down()
      await page.mouse.move(940 - Math.round(difference / .006), 440); await page.mouse.up()
      const result = Promise.withResolvers()
      track.target = p => { if ((p.x - sx) * dx + (p.z - sz) * dz >= (d - .13) * d) result.resolve() }
      const timer = setTimeout(() => result.reject(new Error(`Bị kẹt trên đường cổng → Penrose tại ${x}, ${z}: ${JSON.stringify(track.latest)}`)), 8500)
      try { await page.keyboard.down('KeyW'); await result.promise }
      finally { clearTimeout(timer); track.target = null; await page.keyboard.up('KeyW') }
    }
    const arrived = await waitForServer(nearby(route.at(-1), .62), 'Máy chủ không xác nhận đã tới cửa kính Alpha')
    assert(Math.abs(arrived.y - .159) < .01, 'Đã đi bộ đến cửa Alpha trên mặt gạch trong sảnh')
    await enter.waitFor({ timeout: 2500 })
    await page.evaluate(() => window.__campusCapture.ready())
    const { marker } = plaza
    const [x, z] = layout.world(.7, 5, marker), [ox, oz] = layout.world(.7, 0, marker)
    const { upright, depths } = await page.evaluate(p => window.__campusCapture.plazaUprights(p), {
      center: plaza.lettering.at, eye: [x, 0, z], direction: [(ox - x) / 5, 0, (oz - z) / 5],
    })
    for (const name of ['alpha-letters', 'plaza-marker', 'plaza-flagpole', 'plaza-gate-post',
      'plaza-folded-gate', 'plaza-security-booth', 'plaza-gate-shelter', 'plaza-waste-bin', 'penrose-planter', 'stone-bench', 'street-lamp'])
      assert(upright[name] <= .5, `Đạo cụ sân trước bị thiếu hoặc nghiêng quá 0,5°: ${name} (${upright[name]})`)
    assert(depths.every(Number.isFinite) && Math.abs(depths[1] - depths[0]) <= .5 * Math.tan(Math.PI / 360),
      `Mặt bia đá thật phải thẳng đứng: ${JSON.stringify(depths)}`)
    console.log('PASS: Đi bộ từ cổng N16 qua sân tới cửa kính Alpha; trụ, cổng và chân cột cờ chặn; đạo cụ sân trước thẳng ≤ 0,5°')
  } finally { track.active = false; track.server = null }
}

async function crossMetaBridge(page, visits, layout, track) {
  await visits(page, 'meta')
  const meta = layout.landmarks.find(p => p.id === 'meta')
  track.latest = { x: meta.at[0], z: meta.at[1] }
  track.active = true
  for (const t of [.13, .24, .35, .46, .57, .68, .79, .9, .988]) {
    const [x, z] = layout.metaSample(t).p, { x: sx, z: sz } = track.latest
    const yaw = Math.atan2(sx - x, sz - z), cameraYaw = await page.evaluate(() => window.__campusCapture.heading())
    const difference = Math.atan2(Math.sin(yaw - cameraYaw), Math.cos(yaw - cameraYaw)), pixels = Math.round(difference / .006)
    await page.mouse.move(940, 440)
    await page.mouse.down()
    await page.mouse.move(940 - pixels, 440)
    await page.mouse.up()
    const heading = await page.evaluate(() => window.__campusCapture.heading())
    assert(Math.abs(Math.sin((heading - yaw) / 2)) < .008, `Kéo chuột không quay về điểm giữa cầu tại ${t}: ${cameraYaw} → ${heading} (cần ${yaw})`)
    const dx = x - sx, dz = z - sz, d = Math.hypot(dx, dz)
    const arrived = Promise.withResolvers()
    track.target = p => { if ((p.x - sx) * dx + (p.z - sz) * dz >= (d - .12) * d) arrived.resolve() }
    const timer = setTimeout(() => arrived.reject(new Error(`Không đi tới được ${Math.round(t * 100)}% cầu Meta từ ${sx},${sz}; pose ${JSON.stringify(track.latest)}`)), 4000)
    try { await page.keyboard.down('KeyW'); await arrived.promise }
    finally { clearTimeout(timer); track.target = null; await page.keyboard.up('KeyW') }
  }
  const [x, z] = layout.metaSample(.988).p
  for (let i = 0; i < 15 && (!track.server || Math.hypot(track.server.x - x, track.server.z - z) > .55); i++) await delay(45)
  track.active = false
  const { server, samples: wet } = track
  assert(server && Math.hypot(server.x - x, server.z - z) <= .55, 'Server phải nhận vị trí ở đầu cầu bên kia')
  assert(!layout.inLake(server.x, server.z, layout.lakes[0]), 'Phải đi lên bờ được ở đầu bên kia')
  assert(wet.some(p => p.y < -.33), 'Server phải nhận chân người chơi trên đoạn cầu thấp hơn mặt đường')
  for (const p of wet) {
    assert(layout.onMetaBridge(p.x, p.z), 'Server không được nhận người chơi ở dưới hồ')
    assert(Math.abs(p.y - layout.walkHeight(p.x, p.z)) < .035, 'Cao độ xác nhận của server phải theo mặt cầu')
  }
  console.log(`PASS: Đi bộ hết ${layout.metaBridge.length.toFixed(1)} m cầu Meta, lên bờ bên kia; ${wet.length} snapshot qua nước khớp cao độ sàn`)
}

async function visitCampus(page, id) {
  await page.getByRole('button', { name: 'Dịch chuyển', exact: true }).click()
  await page.locator(`[data-destination="${id}"]`).click()
  await page.locator('#map-dialog').waitFor({ state: 'hidden' })
}

async function walkLakePromenades(page, visits, layout, track) {
  await walkLakePromenade(page, visits, layout, track, layout.pineBank, layout.pineWaterline, layout.pinePromenade[4])
  await walkLakePromenade(page, visits, layout, track, layout.swanBank, layout.swanWaterline, layout.swanPromenade[4])
}

async function walkLakePromenade(page, visits, layout, track, lake, waterline, stopOnPath) {
  const spot = layout.landmarks.find(p => p.id === lake.id)
  const waitPose = async (match, label) => {
    if (track.server && match(track.server)) return track.server
    const result = Promise.withResolvers()
    track.confirm = p => { if (match(p)) result.resolve(p) }
    const timer = setTimeout(() => result.reject(new Error(`${label}: ${JSON.stringify(track.server)}`)), 5000)
    try { return await result.promise } finally { clearTimeout(timer); track.confirm = null }
  }
  const near = ([x, z], r) => p => Math.hypot(x - p.x, z - p.z) < r
  const turnToward = async ([x, z], pose) => {
    const yaw = Math.atan2(pose.x - x, pose.z - z), before = await page.evaluate(() => window.__campusCapture.heading())
    const delta = Math.atan2(Math.sin(yaw - before), Math.cos(yaw - before))
    await page.mouse.move(940, 440); await page.mouse.down()
    await page.mouse.move(940 - Math.round(delta / .006), 440); await page.mouse.up()
  }
  track.active = true
  try {
    await visits(page, spot.id)
    await page.getByRole('heading', { name: spot.name, exact: true }).waitFor()
    const start = await waitPose(near(spot.arrival, .17), `Máy chủ không nhận điểm đến ${spot.name}`)
    await turnToward(stopOnPath, start)
    await page.keyboard.down('KeyW')
    try { await waitPose(near(stopOnPath, .55), 'Không đi được qua đoạn lối gạch ven hồ') }
    finally { await page.keyboard.up('KeyW') }
    await turnToward(lake.at, track.latest ?? track.server)
    const crossedCrest = []
    await page.keyboard.down('KeyW')
    try {
      await waitPose(p => layout.inLake(p.x, p.z, lake, .95), 'Không tới được mép cọc xích')
      track.confirm = p => { if (layout.inLake(p.x, p.z, lake)) crossedCrest.push(p) }
      await delay(900)
      const stop = track.server
      assert(crossedCrest.length === 0 && layout.inLake(stop.x, stop.z, lake, .95) && !layout.inLake(stop.x, stop.z, lake),
        `Giữ W chỉ được trượt dọc phía khô của hàng xích: ${JSON.stringify(crossedCrest[0] ?? stop)}`)
      assert(!layout.inRing(stop.x, stop.z, waterline) && !layout.inRing(track.latest.x, track.latest.z, waterline),
        `Client và server không được nhận người chơi xuống ${spot.name}`)
    } finally { track.confirm = null; await page.keyboard.up('KeyW') }
    console.log(`PASS: Đi bộ ven ${spot.name}; giữ W về phía hồ bị chặn trước mép kè`)
  } finally { track.active = false; track.latest = track.server = null }
}

async function walkPineHill(page, visits, layout, track) {
  const { at: [x, z], height } = layout.pineHill
  const hill = layout.landmarks.find(spot => spot.id === 'doi-thong')
  const [sx, sz] = hill.arrival
  const distance = (pose, a, b) => Math.hypot(pose.x - a, pose.z - b)
  const observed = []
  const waitOnHill = async match => {
    for (let i = 0; i < 160; i++) {
      const pose = track.server
      if (pose && pose !== observed.at(-1)) observed.push(pose)
      if (pose && match(pose)) return pose
      await delay(50)
    }
    assert.fail(`Không nhận được cao độ Đồi Thông mong đợi: ${JSON.stringify(track.server)}`)
  }
  const walk = async (key, match) => {
    await page.keyboard.down(key)
    try { return await waitOnHill(match) } finally { await page.keyboard.up(key) }
  }
  const checkFeet = async () => {
    const foot = await page.evaluate(() => window.__campusCapture.hillFoot())
    assert(Math.abs(foot.y - layout.walkHeight(foot.x, foot.z)) < .01, 'Chân nhân vật phải theo cao độ đi bộ')
    assert(Math.abs(foot.y - foot.ground) < .08, 'Chân nhân vật không được chìm hoặc lơ lửng trên lưới đồi')
  }
  track.active = true
  try {
    await visits(page, 'doi-thong')
    await waitOnHill(p => distance(p, sx, sz) < .4)
    const summit = await walk('KeyW', p => distance(p, x, z) < 2.8 && Math.abs(p.y - height) < .06)
    await checkFeet()
    const base = await walk('KeyS', p => distance(p, sx, sz) < 2 && p.y < .11)
    await checkFeet()
    assert(observed.some(p => p.y > .45 && p.y < height - .45), 'Phải đi qua sườn đồi, không nhảy cao độ ở mép')
    for (const p of observed) {
      if (distance(p, x, z) > 20) continue
      assert(Math.abs(p.y - layout.walkHeight(p.x, p.z)) < .035, `Server nhận sai cao độ Đồi Thông: ${JSON.stringify(p)}`)
    }
    console.log(`PASS: W lên Đồi Thông (${summit.y.toFixed(2)} m), S xuống (${base.y.toFixed(2)} m); chân khớp mặt đất, cao độ server đúng`)
  } finally { track.active = false; track.server = null }
}

async function walkFrogGarden(page, visits, layout, track) {
  const { court, entry, approach, plinth } = layout.frogGarden
  const limit = -plinth.size[1] / 2
  const waitForPose = async (match, label) => {
    if (track.server && match(track.server)) return track.server
    const result = Promise.withResolvers()
    track.confirm = pose => { if (match(pose)) result.resolve(pose) }
    const timer = setTimeout(() => result.reject(new Error(`${label}: ${JSON.stringify(track.server)}`)), 5500)
    try { return await result.promise } finally { clearTimeout(timer); track.confirm = null }
  }
  track.active = true
  try {
    await visits(page, 'frogs')
    const at = ([x, z], p, radius) => Math.hypot(p.x - x, p.z - z) <= radius
    await waitForPose(p => at(entry, p, .18), 'Không đứng ở đầu lối dẫn vào vườn Cóc')
    await page.keyboard.down('KeyW')
    try {
      await waitForPose(p => at(approach, p, .42), 'Không đi bộ từ lối lát tới ô sỏi')
      await waitForPose(p => at([court.at[0], court.at[1] + limit - .3], p, .16), 'Không tới sát bệ Cóc')
      await delay(750)
      for (const pose of [track.server, track.latest]) {
        const [x, z] = layout.local(pose.x, pose.z, court)
        assert(Math.abs(x) < .15 && z < limit && z >= limit - .38,
          `Bệ phải chặn cả máy khách và máy chủ khi vẫn giữ W: (${x},${z})`)
      }
    } finally { await page.keyboard.up('KeyW') }
    await page.evaluate(() => window.__campusCapture.ready())
    const { angles, height } = await page.evaluate(() => window.__campusCapture.frogUprights())
    for (const name of ['Frog plinth', 'Frog trellis posts', 'Frog planter pots', 'Graduate frog model'])
      assert(angles[name] <= .5, `Thiếu đạo cụ hoặc nghiêng quá 0,5°: ${name} (${angles[name]})`)
    assert(height >= 1.55 && height <= 1.9, `Chiều cao tượng không tính bệ: ${height} m`)
    console.log('PASS: Đi bộ từ lối lát vào vườn Cóc; bệ chặn cả máy khách và máy chủ, cột và chậu chặn, đạo cụ thẳng ≤ 0,5°')

    // Walk the actual loop in both L-shaped frames, then exit onto the west footway.
    const { west, east, north, south, southWest, westExit, westRoad } = layout.frogGarden.walk
    const route = [[0, north], [east, north], [east, south], [-2.6, south], [-4.54, southWest],
      [west, southWest], [west, north], [0, north], [west, north], [west, westExit], [westRoad, westExit]]
    for (const [u, v] of route) {
      const target = layout.world(u, v, court)
      const start = track.latest
      const yaw = Math.atan2(start.x - target[0], start.z - target[1])
      const delta = yaw - await page.evaluate(() => window.__campusCapture.heading())
      await page.mouse.move(940, 440)
      await page.mouse.down()
      await page.mouse.move(940 - Math.round(Math.atan2(Math.sin(delta), Math.cos(delta)) / .006), 440)
      await page.mouse.up()
      const arrived = Promise.withResolvers()
      track.target = pose => { if (at(target, pose, .2)) arrived.resolve() }
      const timer = setTimeout(() => arrived.reject(new Error(`Garden walk blocked at ${u},${v}: ${JSON.stringify(track.latest)}`)), 6500)
      try { await page.keyboard.down('KeyW'); await arrived.promise }
      finally { clearTimeout(timer); track.target = null; await page.keyboard.up('KeyW') }
      await waitForPose(pose => at(target, pose, .38) && pose.motion === 'idle', `Server missed garden corner ${u},${v}`)
    }
    console.log('PASS: Client and server walked the garden gates, corners and west exit')
  } finally { track.active = false; track.server = null }
}

async function checkOutdoorCampus({ url, port, layout }) {
  let omittedLeave, ignoredLeave = false, bridgeTrack
  const setup = async (context, name, shirt, observeLeaves = false) => {
    const page = await context.newPage()
    if (observeLeaves) bridgeTrack = watchBridgeWalk(page, layout)
    if (observeLeaves) await page.routeWebSocket('**/play', route => {
      const origin = route.connectToServer()
      origin.onMessage(data => {
        const packet = JSON.parse(data.toString())
        if (packet.type === 'leave' && packet.id === omittedLeave) { ignoredLeave = true; return }
        route.send(data)
      })
    })
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(`${msg.location().url}: ${msg.text()}`) })
    await page.goto(url)
    await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 15_000 })
    await page.locator('.profile-button').click(); await page.getByLabel('Tên hiển thị').fill(name)
    await page.getByRole('button', { name: 'Áo', exact: true }).click()
    await page.locator('input[name=shirt]').fill(shirt)
    await page.getByRole('button', { name: 'Lưu nhân vật' }).click()
    await page.getByText(name, { exact: true }).first().waitFor()
    return page
  }
  const view = { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }
  const a = await setup(await browser.newContext(view), 'Linh', '#ec8a4d', true)
  const visits = visitCampus
  const screenshot = (page, file) => page.screenshot({ path: resolve(dir, file + '.png'), timeout: 15_000 })
  const measure = () => a.evaluate(async () => {
    const gl = document.querySelector('#scene canvas').getContext('webgl2')
    const extension = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = extension ? gl.getParameter(extension.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    const fps = await new Promise(resolve => {
      let start = 0, frames = 0
      const warmUntil = performance.now() + 400
      const sample = now => {
        if (now >= warmUntil) {
          if (!start) start = now
          else {
            frames++
            if (now - start >= 2500) { resolve((1000 * frames / (now - start)).toFixed(1)); return }
          }
        }
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
    return { fps, renderer, resolution: `${gl.drawingBufferWidth}×${gl.drawingBufferHeight}` }
  })

  await walkFrontPlaza(a, visits, layout, bridgeTrack)
  await walkFrogGarden(a, visits, layout, bridgeTrack)
  await walkPineHill(a, visits, layout, bridgeTrack)
  await walkLakePromenades(a, visits, layout, bridgeTrack)
  await visits(a, 'alpha'); await a.getByRole('heading', { name: 'Tòa Alpha' }).waitFor()
  await a.mouse.move(1050, 604); await a.mouse.down(); await a.mouse.move(912, 588); await a.mouse.up(); await a.mouse.wheel(0, 1930)
  await a.locator('#toast').waitFor({ state: 'hidden' }); await screenshot(a, '02-alpha')
  const alphaPerf = await measure()
  console.log(`FPS Alpha: ${alphaPerf.fps} (${alphaPerf.resolution}; ${alphaPerf.renderer})`)
  const overview = a.getByRole('button', { name: 'Góc nhìn trên cao', exact: true })
  await overview.click(); await a.locator('#place').waitFor({ state: 'hidden' })
  await screenshot(a, '01-topview')
  await a.screenshot({ path: resolve(dir, '01-topview-square.png'), clip: { x: 420, y: 0, width: 1080, height: 1080 } })
  const overallPerf = await measure()
  console.log(`FPS Topview: ${overallPerf.fps} (${overallPerf.resolution})`)
  await overview.click(); await visits(a, 'sen'); await a.getByRole('heading', { name: 'Hồ Sen' }).waitFor()
  await a.mouse.move(1020, 600); await a.mouse.down(); await a.mouse.move(1007, 569); await a.mouse.up()
  await a.locator('#toast').waitFor({ state: 'hidden' }); await screenshot(a, '03-ho-sen')
  await a.getByRole('button', { name: /Câu cá/ }).click(); await a.getByRole('button', { name: 'Thả câu' }).click()
  await a.locator('#fish-marker').evaluate(async marker => {
    const animation = marker.getAnimations()[0]
    await animation.ready
    const start = Number(animation.startTime), duration = animation.effect.getComputedTiming().duration
    const zone = document.querySelector('#fish-window').style
    const middle = (parseFloat(zone.left) + parseFloat(zone.width) / 2) / 100
    const tolerance = parseFloat(zone.width) * duration / 240
    await new Promise((resolve, reject) => {
      const expires = performance.now() + 12_000
      const play = () => {
        const now = performance.now(), elapsed = now - start
        const phase = elapsed % duration, offset = duration * middle - phase
        if (Math.abs(offset) < tolerance) {
          document.querySelector('#fish-action').click(); resolve()
        } else if (now >= expires) reject(new Error('Không tới được giữa vùng xanh theo đồng hồ của thanh câu'))
        else setTimeout(play, Math.max(1, offset >= 0 ? offset : duration + offset))
      }
      play()
    })
  })
  await a.getByText('Câu được một con cá! +10 điểm.', { exact: true }).waitFor({ timeout: 5000 })
  assert.equal(await a.locator('#fish-score').textContent(), '10')
  console.log('PASS: Đi tới Hồ Sen, thả câu, giật đúng nhịp và nhận 10 điểm')
  await a.getByRole('button', { name: 'Dừng câu cá' }).click()
  await crossMetaBridge(a, visits, layout, bridgeTrack)
  await visits(a, 'vo-duong'); await a.getByRole('heading', { name: 'Võ đường' }).waitFor()
  await a.mouse.move(1020, 566); await a.mouse.down(); await a.mouse.move(1078, 556); await a.mouse.up(); await a.mouse.wheel(0, 1330)
  await a.locator('#toast').waitFor({ state: 'hidden' }); await screenshot(a, '06-vo-duong')
  console.log('PASS: Mở bản đồ và dịch chuyển tới Võ đường, hiển thị đúng bảng tên')
  await visits(a, 'basket'); await a.getByRole('heading', { name: 'Bóng rổ & bóng chuyền' }).waitFor()
  await a.mouse.move(1020, 570); await a.mouse.down(); await a.mouse.move(1000, 610); await a.mouse.up(); await a.mouse.wheel(0, 1550)
  await a.locator('#toast').waitFor({ state: 'hidden' }); await screenshot(a, '07-bong-ro-bong-chuyen')
 
  // Start by the public spawn: Alpha's map stop now faces the west glass inside Penrose.
  await a.reload({ waitUntil: 'domcontentloaded' })
  await a.getByText('Trực tuyến', { exact: true }).waitFor()
  await a.keyboard.down('KeyS')
  try { await delay(520) } finally { await a.keyboard.up('KeyS') }
  await a.locator('#toast').waitFor({ state: 'hidden' })
  const bContext = await browser.newContext(view), b = await setup(bContext, 'Minh', '#71b8b3')
  const avatar = (page, name) => page.locator('.avatar-tag[data-local="false"]').filter({ has: page.getByText(name, { exact: true }) })
  await avatar(a, 'Minh').waitFor(); await avatar(b, 'Linh').waitFor()
  assert.equal(await a.locator('#player-count').textContent(), '2')
  assert.equal(await b.locator('#player-count').textContent(), '2')
  const other = avatar(a, 'Minh'), original = await other.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)
  await b.bringToFront(); await b.keyboard.down('KeyA')
  try {
    await a.waitForFunction(before => {
      const el = document.querySelector('.avatar-tag[data-local="false"]')
      return new DOMMatrixReadOnly(getComputedStyle(el).transform).m41 < before - 155
    }, original, { timeout: 5000 })
  } finally { await b.keyboard.up('KeyA') }
  await b.getByRole('button', { name: 'Vẫy tay', exact: true }).click()
  await other.getByText(/Xin chào!/).waitFor()
  const post = async (page, message) => {
    const input = page.getByRole('textbox', { name: 'Tin nhắn' }); await input.fill(message); await input.press('Enter')
  }
  const first = 'Chào Minh, gặp nhau ở Alpha nhé!', second = 'Chào Linh! Đến Hồ Sen chơi nào.'
  await post(a, first); await avatar(b, 'Linh').getByText(first, { exact: true }).waitFor(); await b.locator('#chat-log').getByText(first).waitFor()
  await post(b, second); await other.getByText(second, { exact: true }).waitFor(); await a.locator('#chat-log').getByText(second).waitFor()
  await a.bringToFront(); await screenshot(a, '04-gap-nhau'); await screenshot(b, '05-gap-nhau-goc-minh')
  console.log('PASS: 2 tab thấy avatar của nhau, đồng bộ WASD/vẫy tay và nhận chat hai chiều (log + bubble)')
  await bContext.close()
  await a.waitForFunction(() => document.querySelector('#player-count').textContent === '1')

  const raw = new WebSocket(`ws://127.0.0.1:${port}/play`)
  try {
    const welcome = await receive(raw, msg => msg.type === 'welcome')
    const profile = { type: 'profile', name: 'Khách test', hair: '#433329', shirt: '#aaaaff', pants: '#b6a977' }
    const bad = receive(raw, msg => msg.type === 'notice' && msg.code === 'bad-profile')
    raw.send(JSON.stringify({ ...profile, shirt: [profile.shirt] }))
    await bad
    const joined = receive(raw, msg => msg.type === 'profile' && msg.id === welcome.id)
    raw.send(JSON.stringify(profile)); await joined
    await avatar(a, profile.name).waitFor()
    const farTarget = layout.landmarks.find(p => p.id === 'football-3').at
    const pose = receive(raw, msg => msg.type === 'snapshot' && msg.poses.some(p => p.id === welcome.id && p.motion === 'run'))
    raw.send(JSON.stringify({ type: 'pose', area: welcome.area, x: farTarget[0], z: farTarget[1], y: 0, yaw: 0, motion: 'run' }))
    const accepted = (await pose).poses.find(p => p.id === welcome.id)
    const distance = Math.hypot(accepted.x - welcome.pose.x, accepted.z - welcome.pose.z)
    assert(distance > 0 && distance <= 3.17, `Pose bị dịch ${distance} m, ngoài giới hạn`)
    // Start in open pavement, then issue real movement requests aimed past a parked car.
    const avenue = layout.landmarks.find(p => p.id === 'avenue')
    const { footprint: car } = layout.parkedVehicles.reduce((nearest, vehicle) =>
      Math.hypot(vehicle.at[0] - avenue.at[0], vehicle.at[1] - avenue.at[1]) <
      Math.hypot(nearest.at[0] - avenue.at[0], nearest.at[1] - avenue.at[1]) ? vehicle : nearest)
    const edge = car.size[1] / 2, approach = layout.world(0, edge + 1, car), beyond = layout.world(0, -edge - 1, car)
    assert(layout.canWalk(...approach) && layout.canWalk(...beyond), 'Hai đầu chỗ đỗ phải còn lối đi')
    const answer = (match) => receive(raw, packet => packet.type === 'snapshot' && packet.poses.some(p => p.id === welcome.id && match(p)))
      .then(packet => packet.poses.find(p => p.id === welcome.id))
    const arrival = answer(p => Math.hypot(p.x - avenue.at[0], p.z - avenue.at[1]) < .05)
    raw.send(JSON.stringify({ type: 'travel', location: avenue.id })); await arrival
    let yaw = 0
    async function moveToward([x, z]) {
      yaw = yaw === 1 ? 2 : 1
      const next = answer(p => p.yaw === yaw)
      raw.send(JSON.stringify({ type: 'pose', area: welcome.area, x, z, y: 0, yaw, motion: 'walk' }))
      return next
    }
    let moved
    for (let i = 0; i < 24; i++) {
      moved = await moveToward(approach)
      if (Math.hypot(moved.x - approach[0], moved.z - approach[1]) < .05) break
    }
    assert(Math.hypot(moved.x - approach[0], moved.z - approach[1]) < .05, 'Phải đi được đến trước xe đỗ')
    for (let i = 0; i < 12; i++) {
      moved = await moveToward(beyond)
      const [u, v] = layout.local(moved.x, moved.z, car)
      assert(Math.abs(u) < .06 && v > edge, `Máy chủ cho đi xuyên xe: ${u}, ${v}`)
    }
    const [, stoppedAt] = layout.local(moved.x, moved.z, car)
    assert(stoppedAt < edge + .65, 'Người chơi phải tiến tới sát xe trước khi bị chặn')
    console.log('PASS: Xe đỗ chặn canWalk; máy chủ không chấp nhận vị trí xuyên qua xe')
    const chat = receive(raw, msg => msg.type === 'chat' && msg.id === welcome.id)
    const limit = receive(raw, msg => msg.type === 'notice' && msg.code === 'chat-cooldown')
    raw.send(JSON.stringify({ type: 'chat', text: 'Tin hợp lệ đầu tiên' }))
    raw.send(JSON.stringify({ type: 'chat', text: 'Tin quá nhanh' }))
    assert.equal((await chat).text, 'Tin hợp lệ đầu tiên')
    assert.match((await limit).text, /gửi quá nhanh/)
    omittedLeave = welcome.id
    raw.terminate()
    await avatar(a, profile.name).waitFor({ state: 'detached' })
    assert(ignoredLeave, 'Cần bỏ bản tin leave để kiểm chứng snapshot tự dọn avatar')
    console.log('PASS: Snapshot dọn avatar rớt mạng dù mất leave; chặn pose nhảy xa, từ chối màu dạng mảng và trả thông báo chat nhanh')
  } finally {
    if (raw.readyState !== WebSocket.CLOSED) raw.terminate()
  }

  const mobileContext = await browser.newContext(devices['Pixel 7'])
  const mobile = await setup(mobileContext, 'An', '#d6a957')
  const stick = mobile.locator('#joystick')
  await stick.waitFor()
  const rect = await stick.boundingBox(), mobileAvatar = avatar(a, 'An')
  await mobileAvatar.waitFor()
  const touch = await mobileContext.newCDPSession(mobile), before = await mobileAvatar.evaluate(el => el.style.transform)
  const point = { x: Math.round(rect.x + rect.width * .86), y: Math.round(rect.y + rect.height * .51) }
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
  try {
    await a.waitForFunction(({ before }) => [...document.querySelectorAll('.avatar-tag[data-local="false"]')].some(el => el.style.transform && el.style.transform !== before), { before }, { timeout: 5000 })
  } finally {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await mobile.getByRole('button', { name: 'Nhảy', exact: true }).tap()
  await mobileContext.close()
  await a.context().close()
  console.log('PASS: Joystick cảm ứng Pixel 7 làm avatar di chuyển và đồng bộ sang tab desktop')
}
