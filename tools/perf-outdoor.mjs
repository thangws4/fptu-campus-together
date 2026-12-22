import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { mkdir, open, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const env = process.env
const label = process.argv[2] ?? 'after'
assert(/^[a-z0-9-]+$/.test(label), 'Use a lowercase label, for example: before')
const profile = process.argv.includes('--trace'), screenshots = !process.argv.includes('--no-images')
const breakdown = process.argv.includes('--breakdown')
const tabCounts = process.argv.includes('--single') ? [1] : [1, 2]
const viewport = { width: 1920, height: 1080 }
const output = resolve('docs/perf-outdoor')
await mkdir(output, { recursive: true })
let chromeProcesses = ''
try { chromeProcesses = execFileSync('pgrep', ['-a', 'chrome'], { encoding: 'utf8' }).trim() } catch (error) {
  if (error.status !== 1) throw error
}
const chromeRoots = chromeProcesses.split('\n').filter(line => /(?:^|\/)chrome(?: |$)/.test(line) && !/ --type=/.test(line))
console.log('pgrep -a chrome before launch:', chromeRoots.length ? chromeRoots.join('\n') : 'no running Chrome browser')

// Instrument the real loop in the benchmark's private Vite server, never in the shipped bundle.
const benchmark = {
  name: 'bench-outdoor', enforce: 'pre',
  transform(code, id, options) {
    if (options?.ssr || id !== resolve('src/main.ts')) return
    function inject(marker, replacement) {
      assert(code.includes(marker), `Benchmark hook no longer matches src/main.ts: ${marker}`)
      code = code.replace(marker, replacement)
    }
    inject('function frame(now: number) {', `
const perf = window.__outdoorPerf = {
  shot: false, view: null, samples: null, scale: ${Number(env.BENCH_SCALE ?? 0)},
  ready: () => campus.models.ready(),
  version: T.REVISION,
}
const gl = renderer.getContext()
const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
const queries = []
const debug = gl.getExtension('WEBGL_debug_renderer_info')
perf.gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
perf.timer = !!timer
let originalScale = 0
function frame(now: number) {
  const cpuStart = performance.now()
  const capture = perf.samples
  if (perf.view) overhead = perf.view.overhead`)
    inject('const view = overhead ? aerialCamera : camera', `const view = overhead ? aerialCamera : camera
  if (perf.view && !overhead) { camera.position.fromArray(perf.view.eye); camera.lookAt(...perf.view.aim); camera.updateMatrixWorld() }`)
    code = code.replace('  updateRenderResolution(now)', '  if (!perf.shot && !perf.scale) updateRenderResolution(now)')
    inject('renderer.render(scene, view)', `
    let query = null
    if (timer && capture) {
      while (queries.length && gl.getQueryParameter(queries[0].query, gl.QUERY_RESULT_AVAILABLE)) {
        const entry = queries.shift()
        if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) entry.capture.gpu.push(gl.getQueryParameter(entry.query, gl.QUERY_RESULT) / 1e6)
        gl.deleteQuery(entry.query)
      }
      if (queries.length < 4) { query = gl.createQuery(); gl.beginQuery(timer.TIME_ELAPSED_EXT, query) }
    }
    if (perf.shot) {
      campus.time.value = 12
      myAvatar.root.visible = false
      for (const p of remotes.values()) p.entity.root.visible = false
    } else myAvatar.root.visible = !overhead
    const requested = perf.shot ? 1 : perf.scale
    if (requested) {
      if (!originalScale) originalScale = renderer.getPixelRatio()
      if (renderer.getPixelRatio() !== requested) renderer.setPixelRatio(requested)
    } else if (originalScale) { renderer.setPixelRatio(originalScale); originalScale = 0 }
    const drawStart = performance.now()
    const inspect = perf.inspect
    if (inspect) {
      const totals = {}, hooks = []
      let calls = 0, triangles = 0
      scene.traverseVisible(node => {
        if (!node.isMesh) return
        const original = node.onAfterRender
        const name = (node.parent.name && node.parent.name !== 'Scene' ? node.parent.name : node.name) || node.geometry.type
        hooks.push([node, original])
        node.onAfterRender = function (...args) {
          original.apply(this, args)
          const render = renderer.info.render, entry = totals[name] ??= [0, 0]
          entry[0] += render.calls - calls; entry[1] += render.triangles - triangles
          calls = render.calls; triangles = render.triangles
        }
      })
      renderer.render(scene, view)
      for (const [node, original] of hooks) node.onAfterRender = original
      perf.inspect = null; inspect(totals)
    } else renderer.render(scene, view)
    const cpuEnd = performance.now()
    if (query) { gl.endQuery(timer.TIME_ELAPSED_EXT); queries.push({ query, capture }) }
    if (perf.image) {
      const image = perf.image
      perf.image = null
      image(renderer.domElement.toDataURL('image/png'))
    }
    if (capture && now > capture.start) {
      if (capture.previous) {
        const { calls, triangles } = renderer.info.render
        capture.frames.push([now - capture.previous, cpuEnd - cpuStart, cpuEnd - drawStart, calls, triangles, renderer.info.programs.length, renderer.getPixelRatio()])
      }
      capture.previous = now
    }`)
    return code
  },
}

const game = spawn(process.execPath, ['--experimental-strip-types', 'server/index.mjs'], {
  env: { ...env, HOST: '127.0.0.1', PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'],
})
const errors = []
const exited = new Promise(resolve => game.once('close', resolve))
let vite, browser
try {
  const gamePort = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('WebSocket server did not start')), 6000)
    game.once('error', err => { clearTimeout(timer); reject(err) })
    game.stdout.on('data', bytes => {
      const match = bytes.toString().match(/:(\d+)\/play/)
      if (match) { clearTimeout(timer); resolve(Number(match[1])) }
    })
  })
  vite = await createServer({ plugins: [benchmark], server: {
    host: '127.0.0.1', port: 5279, strictPort: true, watch: null, hmr: false,
    proxy: { '/play': { target: `ws://127.0.0.1:${gamePort}`, ws: true } },
  } })
  await vite.listen()
  const url = new URL(vite.resolvedUrls.local[0])
  url.searchParams.set('time', env.BENCH_TIME ?? '12:00')
  const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
  const xyz = ([x, z], y) => [x, y, z]
  const point = id => layout.landmarks.find(l => l.id === id).at
  const building = id => layout.buildings.find(f => f.id === id)
  const alpha = building('alpha')
  const requestedViews = env.BENCH_VIEW?.split(',')
  const views = [
    { id: 'alpha', name: 'Alpha', eye: xyz(layout.world(-23, alpha.size[1] / 2 + 36, alpha), 9), aim: xyz(alpha.at, 9) },
    { id: 'avenue', name: 'Đường 30m', eye: xyz(point('avenue'), 4.4), aim: [112, 4.7, 24] },
    { id: 'sen', name: 'Hồ Sen', eye: [157, 6, 12], aim: [186, 1.5, -49] },
    { id: 'dorm', name: 'KTX', eye: [126, 14, 145], aim: [64, 6, 135] },
    { id: 'topview', name: 'Topview', overhead: true },
  ].filter(view => !requestedViews || requestedViews.includes(view.id))
  assert(!requestedViews || views.length === requestedViews.length, `Unknown or duplicate outdoor view: ${env.BENCH_VIEW}`)
  browser = await chromium.launch({
    executablePath: env.CHROME_PATH || '/usr/bin/google-chrome', headless: false,
    args: ['--use-gl=angle', '--use-angle=gl', '--ignore-gpu-blocklist', '--window-size=1920,1080', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'],
  })
  const cdp = await browser.newBrowserCDPSession()
  let traceEnd
  if (profile) {
    traceEnd = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve))
    await cdp.send('Tracing.start', { transferMode: 'ReturnAsStream', traceConfig: { includedCategories: ['devtools.timeline', 'gpu', 'viz', 'toplevel', 'disabled-by-default-devtools.timeline.frame'] } })
  }
  const system = await cdp.send('SystemInfo.getInfo')
  const contexts = [], pages = [], rows = []
  for (const tabs of tabCounts) {
    while (pages.length < tabs) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 })
      await context.addInitScript(tab => {
        localStorage.setItem('campus-together:profile', JSON.stringify({
          name: `Perf ${tab}`, hair: '#513739', shirt: '#e58154', pants: '#46796f',
        }))
      }, pages.length + 1)
      contexts.push(context)
      const page = await context.newPage(); pages.push(page)
      const windowSession = await context.newCDPSession(page)
      const { windowId } = await windowSession.send('Browser.getWindowForTarget')
      const left = (pages.length - 1) * Number(env.BENCH_WINDOW_STEP ?? viewport.width)
      await windowSession.send('Browser.setWindowBounds', { windowId, bounds: { left, top: 0, ...viewport } })
      await windowSession.detach()
      page.on('pageerror', error => errors.push(String(error)))
      page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
      await page.goto(url.href)
      await page.getByText('Trực tuyến', { exact: true }).waitFor({ timeout: 15000 })
      await page.evaluate(async views => {
        const perf = window.__outdoorPerf
        for (const view of views) {
          perf.view = view
          await new Promise(resolve => setTimeout(resolve, 160))
          await perf.ready()
        }
      }, views)
    }
    await Promise.all(pages.map(page => page.waitForFunction(n => Number(document.querySelector('#player-count').textContent) === n, tabs)))
    for (const view of views) {
      await Promise.all(pages.map(page => page.evaluate(view => { window.__outdoorPerf.view = view }, view)))
      await Promise.all(pages.map(page => page.evaluate(async () => {
        await new Promise(resolve => setTimeout(resolve, 350)); await window.__outdoorPerf.ready()
      })))
      if (screenshots && tabs === 1) {
        const page = pages[0]
        const image = await page.evaluate(() => new Promise(resolve => {
          const perf = window.__outdoorPerf
          perf.shot = true
          perf.image = image => { perf.shot = false; resolve(image) }
        }))
        await writeFile(resolve(output, `${label}-${view.id}.png`), Buffer.from(image.split(',', 2)[1], 'base64'))
      }
      const results = await Promise.all(pages.map(page => page.evaluate(async () => {
        const perf = window.__outdoorPerf, start = performance.now() + 350
        const sample = perf.samples = { start, previous: 0, frames: [], gpu: [] }
        await new Promise(resolve => setTimeout(resolve, 2350))
        perf.samples = null
        const gl = document.querySelector('canvas').getContext('webgl2')
        return { frames: sample.frames, gpuTimes: sample.gpu, gpu: perf.gpu, timer: perf.timer, three: perf.version,
          visible: document.visibilityState, resolution: [gl.drawingBufferWidth, gl.drawingBufferHeight] }
      })))
      for (const [index, result] of results.entries()) {
        const { frames, gpuTimes, ...details } = result
        assert(frames.length > 0, `No frames for ${view.name}, page ${index + 1}`)
        const mean = values => values.reduce((a, b) => a + b, 0) / values.length
        const p95 = values => values.sort((a, b) => a - b)[Math.ceil(.95 * values.length) - 1]
        const metric = column => frames.map(frame => frame[column])
        const round = n => Number(n.toFixed(2))
        rows.push({ tabs, tab: index + 1, view: view.name, fps: round(1000 / mean(metric(0))), p95: round(p95(metric(0))),
          cpuP95: round(p95(metric(1))), submitP95: round(p95(metric(2))), gpuP95: gpuTimes.length ? round(p95(gpuTimes)) : null,
          calls: Math.round(mean(metric(3))), triangles: Math.round(mean(metric(4))), programs: Math.round(mean(metric(5))),
          scale: round(mean(metric(6))), ...details })
      }
      console.log(`${tabs} tab(s), ${view.name}:`, results.map((_, index) => `${rows.at(index - results.length).fps} FPS`).join(' / '))
      if (breakdown) {
        const totals = await pages[0].evaluate(() => new Promise(resolve => { window.__outdoorPerf.inspect = resolve }))
        console.log(Object.entries(totals).sort((a, b) => b[1][0] - a[1][0]).slice(0, 15))
      }
    }
  }
  if (profile) {
    await cdp.send('Tracing.end')
    const { stream } = await traceEnd
    const tracePath = resolve(tmpdir(), `campus-${label}-trace.json`)
    const file = await open(tracePath, 'w')
    try {
      let chunk
      do {
        chunk = await cdp.send('IO.read', { handle: stream })
        await file.write(chunk.base64Encoded ? Buffer.from(chunk.data, 'base64') : chunk.data)
      } while (!chunk.eof)
    } finally {
      await file.close(); await cdp.send('IO.close', { handle: stream })
    }
    console.log(`Chrome trace: ${tracePath}`)
  }
  const { gpu, timer, three } = rows[0]
  console.log({ gpu, timer, three, features: system.gpu.featureStatus })
  console.table(rows.map(({ gpu, timer, three, ...row }) => row))
  await writeFile(resolve(output, `${label}.json`), JSON.stringify({ chromeRoots, rows, views, errors }, null, 2))
  assert.deepEqual(errors, [])
  await Promise.all(contexts.map(context => context.close()))
} catch (error) {
  if (errors.length) console.error(errors.join('\n'))
  throw error
} finally {
  try { await browser?.close() } finally {
    try { await vite?.close() } finally { game.kill('SIGTERM'); await exited }
  }
}
