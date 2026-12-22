import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { launchChrome } from '../chrome.mjs'

const [phase, ...selected] = process.argv.slice(2)
if (!['before', 'after'].includes(phase)) throw new Error('Use before or after')
const dir = 'docs/screenshots'
const omitted = process.env.OMIT_MODEL
const module = `
import * as T from 'three'
import { buildCampus } from '/src/world/campus.ts'
import { buildings, landmarks, groundHeight, world, fromTopview, metaPoint } from '/src/world/campus-layout.ts'
const renderer = new T.WebGLRenderer({ powerPreference: 'high-performance', antialias: true })
renderer.setSize(1920, 1080); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02
Object.assign(document.body.style, { margin: 0, overflow: 'hidden' }); document.body.append(renderer.domElement)
const scene = new T.Scene(), campus = buildCampus(scene), camera = new T.PerspectiveCamera(45, 16/9, .08, 1500)
const alpha = buildings[0], frame = () => new Promise(requestAnimationFrame)
const alphaView = { position: world(7, alpha.size[1]/2 + 21, alpha), target: world(0, 11, alpha), y: 5, height: 6 }
const avenueView = { position: fromTopview([536, 738]), target: fromTopview([515, 951]), y: 2.8, height: 2.1 }
const grove = { position: world(24, 35, alpha), target: world(28, 26, alpha), y: 3.5, height: 3.1 }
const views = {
  alpha: alphaView, avenue: avenueView, trees: grove,
  'avenue-road': { position: [139, 31], target: [228, 33], y: 2.0, height: 2.3 },
  meta: { position: metaPoint(Math.PI * .50), target: metaPoint(Math.PI * .25), y: 1.86, height: 1.34 },
  letters: { position: world(-20, 49, alpha), target: world(-20, 26.1, alpha), y: 3.3, height: 1.6 },
}
for (const [name, x, distance, y, height] of [['thinker', .20, 4.75, 1.75, 1.60], ['monkeys', -.6, 4.2, 1.34, .84], ['self', 1.34, 9, 1.9, 2.69], ['frogs', .36, 4.55, 1.48, 1.14]]) {
  const spot = landmarks.find(p => p.id === name), pose = { ...spot, turn: spot.yaw ?? 0 }
  views[name] = { position: world(x, distance, pose), target: spot.at, y, height }
}
const gl = renderer.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info')
window.capture = async (id, measure) => {
  const { position: [x, z], target: [tx, tz], y, height } = views[id]
  camera.position.set(x, groundHeight(x,z) + y, z); camera.lookAt(tx, groundHeight(tx,tz) + height, tz)
  campus.sky.position.copy(camera.position); campus.setDetail(camera.position, false)
  await campus.models?.ready()
  const draw = now => { campus.time.value = now / 1000; renderer.render(scene, camera) }
  for (let i = 0; i < 16; i++) draw(await frame())
  const start = await frame(); let n = 0, now = start
  if (measure) do { now = await frame(); draw(now); n++ } while (now < start + 1650)
  requestAnimationFrame(() => draw(now))
  return { fps: measure ? +(1000*n/(now-start)).toFixed(1) : null, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) }
}
`
const vite = await createServer({ cacheDir: 'node_modules/.vite/campus-asset-profile', optimizeDeps: { noDiscovery: true }, server: { host: '127.0.0.1', port: 5319, strictPort: true, watch: null, hmr: false }, plugins: [{ name: 'outdoor-capture', configureServer({ middlewares }) {
  middlewares.use((req, res, next) => {
    if (req.url === '/__asset-profile') { res.setHeader('Content-Type', 'text/html'); res.end('<!doctype html><meta charset=utf-8><link rel=icon href=data:,><script type=module src=/__asset-profile.js></script>'); return }
    next()
  })
}, resolveId(id) { if (id === '/__asset-profile.js') return '\0' + id },
load(id) { if (id === '\0/__asset-profile.js') return module } }] })
try {
  await vite.listen()
  const browser = await launchChrome()
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    page.on('pageerror', error => console.error(error))
    page.on('crash', () => console.error('Chromium renderer crashed during outdoor capture.'))
    page.on('console', msg => { if (['warning', 'error'].includes(msg.type())) console.error(msg.text()) })
    if (omitted) await page.route(`**/models/${omitted}.glb`, route => route.fulfill({ status: 404 }))
    await page.goto(vite.resolvedUrls.local[0] + '__asset-profile', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.capture)
    await mkdir(dir, { recursive: true })
    for (const id of selected.length ? selected : ['thinker', 'monkeys', 'self', 'frogs', 'trees', 'avenue', 'avenue-road', 'alpha', 'meta', 'letters']) {
      const samples = await page.evaluate(id => window.capture(id, ['avenue','avenue-road','alpha'].includes(id)), id)
      console.log(phase, id, JSON.stringify(samples))
      await page.screenshot({ path: `${dir}/blender-${id}-${omitted ? 'fallback' : phase}.jpg`, type: 'jpeg', quality: 87 })
    }
  } finally { await browser.close() }
} finally { await vite.close() }
