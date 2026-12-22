// Screenshots and frame statistics for the walk-in canteen halls.
// Usage: node tools/capture-canteens.mjs [--perf-only]
// Writes docs/screenshots/canteen-seamless.png and prints FPS / draw calls / triangles per view.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChrome } from './chrome.mjs'
import { inside } from './fidelity-audit-poses.mjs'

const port = Number(process.env.E2E_VITE_PORT ?? 5393)
const perfOnly = process.argv.includes('--perf-only')
const radians = Math.PI / 180

// Private Vite instance: presentation/camera hooks only, no game server connection.
const plugin = {
  name: 'canteen-capture', enforce: 'pre',
  transform(code, id, options) {
    if (options?.ssr || id !== resolve('src/main.ts')) return
    function inject(marker, replacement) {
      assert(code.includes(marker), `Hook chụp ảnh không còn khớp: ${marker}`)
      code = code.replace(marker, replacement)
    }
    inject('function frame(now: number) {', `
const hallCapture = window.__halls = {
  view: null, pending: null, samples: null, previous: 0,
  ready: () => Promise.all([campus.models.ready(), campus.halls]),
  open: (id) => {
    if (id === area) return
    const def = id === 'outdoor' ? undefined : getRoom(id)
    const {at: [x, z], yaw} = def?.spawn ?? spawn
    changeArea(id, { x, z, y: def ? floorHeight(def, x, z) : walkHeight(x, z), yaw, motion: 'idle' })
  },
  roomReady: (id) => area === id && !roomLoading && (id === 'outdoor' || !!builtRoom),
  floor: (id, x, z) => id === 'outdoor' ? walkHeight(x, z) : floorHeight(getRoom(id), x, z),
  halls: (visible) => { for (const hall of ['Căng tin 1', 'Căng tin 2']) { const group = scene.getObjectByName(hall); if (group) group.userData.hidden = !visible } },
  // eye: world xyz; yaw in radians, (sin, -cos) is forward; pitch in radians.
  set: (eye, yaw, pitch, fov) => { hallCapture.view = { eye, yaw, pitch, fov } },
  shot: () => new Promise(resolve => { hallCapture.pending = { resolve, frames: 3 } }),
  gpu: () => {
    const gl = renderer.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info')
    return gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  },
}
const hallDir = new T.Vector3()
function frame(now: number) {`)
    inject('const view = overhead ? aerialCamera : camera', `const view = overhead ? aerialCamera : camera
  const shot = hallCapture.view
  if (shot) {
    camera.fov = shot.fov; camera.near = .05; camera.updateProjectionMatrix()
    camera.position.fromArray(shot.eye); camera.up.set(0, 1, 0)
    const c = Math.cos(shot.pitch)
    hallDir.set(Math.sin(shot.yaw) * c, Math.sin(shot.pitch), -Math.cos(shot.yaw) * c).add(camera.position)
    camera.lookAt(hallDir); camera.updateMatrixWorld()
    myAvatar.root.visible = false
    if (!room) campus.setDetail(camera.position, false)
  }`)
    // Distance culling re-shows the halls every 100 ms; the A/B toggle must win right before drawing.
    inject('    renderer.render(scene, view)', `    for (const name of ['Căng tin 1', 'Căng tin 2']) {
      const group = scene.getObjectByName(name)
      if (group?.userData.hidden) group.visible = false
    }
    renderer.render(scene, view)`)
    inject('  updateRenderResolution(now)', '  if (!hallCapture.view) updateRenderResolution(now)')
    inject('  frames++\n  if (now - fpsStart', `  if (hallCapture.pending && --hallCapture.pending.frames === 0) {
    const { calls, triangles } = renderer.info.render
    hallCapture.pending.resolve({ image: renderer.domElement.toDataURL('image/jpeg', .9), calls, triangles }); hallCapture.pending = null
  }
  if (hallCapture.samples) {
    if (hallCapture.previous) hallCapture.samples.push({ dt: now - hallCapture.previous, ...renderer.info.render })
    hallCapture.previous = now
  }
  frames++
  if (now - fpsStart`)
    return code
  },
}

const vite = await createServer({ configFile: false, cacheDir: `node_modules/.vite/canteen-capture-${port}`, plugins: [plugin], server: {
  host: '127.0.0.1', port, strictPort: true, watch: null, hmr: false,
} })
let browser
try {
  await vite.listen()
  const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
  const hall = id => layout.canteenPlacements.find(item => item.hall.id === id)
  const one = hall('can-tin-1'), two = hall('can-tin-2')
  /** Hall-local eye/aim → world eye, yaw, pitch. */
  function look(placement, [u, v], height, [au, av], aimHeight = height) {
    const [x, z] = layout.world(u, v, placement.frame), [ax, az] = layout.world(au, av, placement.frame)
    const y = layout.walkHeight(x, z) + height, ay = placement.base + .15 + aimHeight
    return { eye: [x, y, z], yaw: Math.atan2(ax - x, -(az - z)), pitch: Math.atan2(ay - y, Math.hypot(ax - x, az - z)) }
  }
  const pano = (scene, fallback) => {
    const [u, v, h, azimuth, room = fallback] = inside[scene]
    const placement = layout.canteenPlacements.find(item => item.hall.id === room)
    if (!placement) return { room, local: [u, v], h, yaw: azimuth * radians }
    const [x, z] = layout.world(u, v, placement.frame)
    return { room: 'outdoor', local: [x, z], h, yaw: azimuth * radians - placement.frame.turn }
  }
  const front = (hallId, depthOut) => {
    const p = hall(hallId), d = p.hall.size[1] / 2
    if (p.hall.west) {
      const z = -p.building.entrance.offset
      return look(p, [p.hall.size[0] / 2 + depthOut, z], 1.6, [0, z], 1.0)
    }
    return look(p, [0, d + depthOut], 1.6, [0, 0], 1.0)
  }
  // Eye-level views: from the approach, at the opening, and the long side seen through the rails.
  const outdoorViews = [
    { id: 'c1-outside', title: 'Căng tin 1 · từ lối đi, nhìn qua lan can', ...look(one, [-one.hall.size[0] / 2 - 9, 8], 1.6, [0, -10], 1.2), fov: 62 },
    { id: 'c1-approach', title: 'Căng tin 1 · đi tới lối vào', ...front('can-tin-1', 8), fov: 62 },
    { id: 'c1-doorway', title: 'Căng tin 1 · bước qua lối vào', ...look(one, [0, one.hall.size[1] / 2 - 1], 1.6, [0, -6], 1.1), fov: 62 },
    { id: 'c2-outside', title: 'Căng tin 2 · từ lối đi, nhìn qua lan can', ...look(two, [-two.hall.size[0] / 2 - 9, 6], 1.6, [0, -8], 1.2), fov: 62 },
    { id: 'c2-approach', title: 'Căng tin 2 · đi tới lối vào', ...front('can-tin-2', 8), fov: 62 },
  ]
  const tourViews = [
    { id: 'pano82', slug: 'can-tin-1', title: 'Căng tin 1 · pano82', ...pano('pano82', 'can-tin-1') },
    { id: 'pano86', slug: 'highlands', title: 'Highlands (quầy mở) · pano86', ...pano('pano86') },
    { id: 'pano91', slug: 'dich-vu-sieu-thi', title: 'AnViet Mart · pano91', ...pano('pano91', 'dich-vu-sieu-thi') },
    { id: 'pano85', slug: 'dich-vu-hair-salon-nails', title: 'Hair Salon · pano85', ...pano('pano85', 'dich-vu-hair-salon-nails') },
    { id: 'pano87', slug: 'dich-vu-phong-thien', title: 'Phòng thiền · pano87', ...pano('pano87', 'dich-vu-phong-thien') },
    { id: 'pano84', slug: 'can-tin-2', title: 'Căng tin 2 · pano84', ...pano('pano84', 'can-tin-2') },
  ]
  const alpha = layout.landmarks.find(item => item.id === 'alpha')

  browser = await launchChrome()
  async function page(time, size) {
    const tab = await browser.newPage({ viewport: size, deviceScaleFactor: 1 })
    const failures = []
    tab.on('pageerror', error => failures.push(error))
    await tab.routeWebSocket('**/play', () => { /* Offline capture. */ })
    await tab.goto(`${vite.resolvedUrls.local[0]}?time=${time}`, { waitUntil: 'domcontentloaded' })
    await tab.waitForFunction(() => window.__halls, undefined, { timeout: 20_000 })
    await tab.evaluate(() => window.__halls.ready())
    return { tab, failures }
  }
  async function shoot(tab, view) {
    const room = view.room ?? 'outdoor'
    await tab.evaluate(id => window.__halls.open(id), room)
    await tab.waitForFunction(id => window.__halls.roomReady(id), room, { timeout: 15_000 })
    const eye = view.eye ?? [view.local[0], await tab.evaluate(({ room, local: [x, z] }) => window.__halls.floor(room, x, z), { room, local: view.local }) + view.h, view.local[1]]
    await tab.evaluate(args => window.__halls.set(...args), [eye, view.yaw, view.pitch ?? 0, view.fov ?? 90])
    return tab.evaluate(() => window.__halls.shot())
  }

  // Frame statistics at 1920×1080, fixed resolution; halls on, and off at the same camera for the delta.
  const { tab: perfTab, failures: perfFailures } = await page('12:00', { width: 1920, height: 1080 })
  const perfViews = [
    ...outdoorViews.filter(view => view.id.endsWith('outside') || view.id.endsWith('approach')),
    { id: 'c1-inside', title: 'Căng tin 1 · trong nhà ăn (pano82)', ...pano('pano82', 'can-tin-1'), fov: 48 },
    { id: 'c2-inside', title: 'Căng tin 2 · trong nhà ăn (pano84)', ...pano('pano84', 'can-tin-2'), fov: 48 },
    { id: 'alpha', title: 'Alpha · điểm đến', eye: [alpha.arrival[0], 1.6 + layout.walkHeight(...alpha.arrival), alpha.arrival[1]],
      yaw: Math.atan2(alpha.at[0] - alpha.arrival[0], -(alpha.at[1] - alpha.arrival[1])), pitch: 0, fov: 48 },
  ]
  const rows = []
  for (const view of perfViews) {
    for (const halls of [true, false]) {
      await perfTab.evaluate(on => window.__halls.halls(on), halls)
      await shoot(perfTab, view)
      const metrics = await perfTab.evaluate(async () => {
        const capture = window.__halls, frame = () => new Promise(requestAnimationFrame)
        capture.samples = []; capture.previous = 0
        const start = await frame()
        while (await frame() < start + 800) { /* settle shaders and culling */ }
        capture.samples.length = 0
        const until = performance.now() + 2500
        while (await frame() < until) { /* sample real frames */ }
        const data = capture.samples; capture.samples = null
        const dts = data.map(s => s.dt).sort((a, b) => a - b), last = data.at(-1)
        const canvas = document.querySelector('#scene canvas')
        return { fps: +(1000 * dts.length / dts.reduce((a, b) => a + b, 0)).toFixed(1), p95: +dts[Math.ceil(dts.length * .95) - 1].toFixed(1),
          calls: last.calls, triangles: last.triangles, size: `${canvas.width}×${canvas.height}`, gpu: capture.gpu() }
      })
      rows.push({ view: view.title, halls: halls ? 'có' : 'tắt', ...metrics })
    }
  }
  await perfTab.evaluate(() => window.__halls.halls(true))
  console.table(rows.map(({ gpu, ...row }) => row))
  console.log('GPU:', rows[0].gpu)
  await writeFile(resolve('docs/screenshots/canteen-seamless-perf.json'), JSON.stringify(rows, null, 2) + '\n')
  assert.equal(perfFailures.length, 0, `Lỗi JavaScript: ${perfFailures.join('\n')}`)
  await perfTab.close()
  if (perfOnly) process.exit(0)

  // Screenshots: outdoor/opening views day and night, then tour-matched interior views beside the pano face.
  const shotSize = { width: 640, height: 400 }, panoSize = 400
  const tiles = []
  for (const time of ['12:00', '20:30']) {
    const { tab, failures } = await page(time, shotSize)
    for (const view of outdoorViews) {
      const { image, calls, triangles } = await shoot(tab, view)
      tiles.push({ image, title: `${view.title} · ${time === '12:00' ? 'ban ngày' : 'ban đêm'}`, note: `${calls} draw · ${(triangles / 1000).toFixed(0)}k tam giác`, time })
    }
    assert.equal(failures.length, 0, `Lỗi JavaScript: ${failures.join('\n')}`)
    await tab.close()
  }
  const { tab: panoTab, failures: panoFailures } = await page('12:00', { width: panoSize, height: panoSize })
  const pairs = []
  for (const view of tourViews) {
    const { image } = await shoot(panoTab, view)
    const reference = `data:image/jpeg;base64,${(await readFile(`reference/panos/${view.slug}/front.jpg`)).toString('base64')}`
    pairs.push({ image, reference, title: view.title })
  }
  assert.equal(panoFailures.length, 0, `Lỗi JavaScript: ${panoFailures.join('\n')}`)
  await panoTab.close()

  // Compose in a canvas: 5 outdoor views × day/night, then 6 game/tour pairs.
  const composer = await browser.newPage()
  const png = await composer.evaluate(async ({ tiles, pairs, shot, pano }) => {
    const load = src => new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = reject; image.src = src })
    const gap = 8, header = 26, columns = 5, pairWidth = pano * 2 + gap
    const width = columns * shot.width + (columns + 1) * gap
    const pairColumns = Math.floor((width - gap) / (pairWidth + gap))
    const height = 52 + 2 * (shot.height + header + gap) + Math.ceil(pairs.length / pairColumns) * (pano + header + gap) + 34 + gap
    const canvas = Object.assign(document.createElement('canvas'), { width, height }), ctx = canvas.getContext('2d')
    ctx.fillStyle = '#1d2221'; ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#f3efe2'; ctx.font = 'bold 24px sans-serif'
    ctx.fillText('Căng tin 1 & 2 đi thẳng vào từ ngoài trời — nhìn thấy quầy qua lan can, không còn bước "Vào"', gap * 2, 34)
    const label = (text, x, y, size = 15, color = '#f3efe2') => { ctx.font = `${size}px sans-serif`; ctx.fillStyle = color; ctx.fillText(text, x, y) }
    let y = 52
    for (let row = 0; row < 2; row++) {
      for (let column = 0; column < columns; column++) {
        const tile = tiles[row * columns + column], x = gap + column * (shot.width + gap)
        label(tile.title, x, y + 18)
        ctx.drawImage(await load(tile.image), x, y + header, shot.width, shot.height)
        label(tile.note, x + 8, y + header + shot.height - 10, 13, '#fffbe9')
      }
      y += shot.height + header + gap
    }
    label('Trong nhà ăn và cửa hàng: game (trái) · ảnh tour cùng hướng (phải)', gap, y + 18, 17)
    y += 34
    for (const [i, pair] of pairs.entries()) {
      const x = gap + (i % pairColumns) * (pairWidth + gap), top = y + Math.floor(i / pairColumns) * (pano + header + gap)
      label(pair.title, x, top + 18)
      ctx.drawImage(await load(pair.image), x, top + header, pano, pano)
      ctx.drawImage(await load(pair.reference), x + pano + gap, top + header, pano, pano)
    }
    return canvas.toDataURL('image/png')
  }, { tiles, pairs, shot: shotSize, pano: panoSize })
  await writeFile(resolve('docs/screenshots/canteen-seamless.png'), Buffer.from(png.slice(png.indexOf(',') + 1), 'base64'))
  console.log('Đã ghi docs/screenshots/canteen-seamless.png')
} finally {
  await browser?.close()
  await vite.close()
}
