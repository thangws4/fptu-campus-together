import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { launchChrome } from '../chrome.mjs'

const [phase, ...select] = process.argv.slice(2)
if (!['before', 'after', 'fallback'].includes(phase)) throw new Error('Use before, after or fallback')
const omitted = process.env.OMIT_MODELS?.split(',') ?? []
const dir = 'docs/screenshots/room-models'
const rooms = [
  'alpha-khu-trung-bay-linh-vat', 'alpha-phong-dich-vu-sinh-vien', 'alpha-phong-tam-ly', 'alpha-phong-tuyen-sinh', 'alpha-phong-hop-lon', 'alpha-sanh-penrose',
  'alpha-phong-hoc-dien-hinh', 'alpha-phong-hoc-dien-hinh-30-cho', 'alpha-phong-hoc-giat-cap', 'alpha-phong-lab-1',
  'beta-sanh-trong-dong', 'beta-sanh-chinh', 'beta-phong-hoc-dien-hinh', 'delta-sanh-chinh', 'delta-phong-hoc-dien-hinh', 'delta-thu-vien',
  'delta-phong-hoc-nhac-cu-dan-toc', 'delta-trung-tam-khoi-nghiep-nghien-cuu', 'delta-phong-thi-nhiem-doi-moi-sang-tao-sap',
  'epsilon-phong-hoc-dien-hinh', 'gamma-hoi-truong', 'ktx-khu-giat-la', 'dich-vu-phong-y-te',
  ...[...'abcdefgh'].flatMap(building => [4, 6].map(count => `dom-${building}-phong-${count}-giuong`)),
]
const source = `
import * as T from 'three'
import { getRoom } from '/src/interiors/registry.ts'
const viewport = { width: 1600, height: 900 }
const r = new T.WebGLRenderer({ powerPreference: 'high-performance', antialias: true })
r.setSize(viewport.width, viewport.height); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02
Object.assign(document.body.style, { margin: 0, overflow: 'hidden' }); document.body.append(r.domElement)
const camera = new T.PerspectiveCamera(54, viewport.width / viewport.height, .04, 90)
const views = {
  'alpha-khu-trung-bay-linh-vat': [[-.58, 1.39, 1.25], [-2.8, 1.28, .04]],
  'alpha-phong-tuyen-sinh': [[3.05, 1.75, -2], [5.77, 1.12, -4.48]],
  'alpha-phong-hop-lon': [[7.50, 1.73, 1.4], [5.83, 1.04, -.31]],
  'alpha-sanh-penrose': [[-9.05, 1.89, 7.0], [-12.68, .89, 5.37]],
  'beta-sanh-trong-dong': [[1.8, 1.76, 3.87], [0, .99, .22]],
  'beta-sanh-chinh': [[2.55, 1.94, 7.74], [0, 1.2, 10.5]],
  'delta-sanh-chinh': [[9.15, 1.69, 12.55], [12.8, .83, 11.60]],
  'delta-phong-hoc-nhac-cu-dan-toc': [[.61, 1.94, 3.96], [2.42, .93, -1.51]],
  'delta-thu-vien': [[7.30, 1.95, 9.43], [11.27, 1.19, 5.33]],
  'delta-trung-tam-khoi-nghiep-nghien-cuu': [[1.67, 1.73, -1.67], [3.52, .99, -3.53]],
  'delta-phong-thi-nhiem-doi-moi-sang-tao-sap': [[8.95, 1.70, -4.16], [9.42, .74, -6.58]],
  'gamma-hoi-truong': [[-3.8, 2.41, -5.4], [4.25, 1.45, 4.5]],
  'dom-a-phong-4-giuong': [[0, 1.63, 2.30], [.13, 1.12, -.54]],
  'dom-a-phong-6-giuong': [[0, 1.64, .40], [.28, 1.19, -2.15]],
  'ktx-khu-giat-la': [[.21, 1.59, 1.25], [-1.45, 1.22, -3.5]],
  'dich-vu-phong-y-te': [[3.27, 1.86, 2.62], [1.73, 1.29, .91]],
}
let room
const scene = new T.Scene(); scene.background = new T.Color(0xa9bdc2)
const gl = r.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info')
window.roomPhoto = async id => {
  room?.root.removeFromParent(); room?.dispose()
  const def = getRoom(id)
  if (!def) throw new Error('Room not registered: ' + id)
  room = await def.build(); scene.add(room.root)
  const [x, z] = def.spawn.at, yaw = def.spawn.yaw, [w, d, h] = def.size
  const viewId = id.replace(/^dom-[a-h]-phong-/, 'dom-a-phong-')
  const [eye, at] = views[viewId] ?? [[x + Math.cos(yaw) * .25, Math.min(1.8, h * .59), z], [x + Math.sin(yaw) * Math.min(w * .6, 5), Math.min(1.28, h * .48), z + Math.cos(yaw) * Math.min(d * .6, 6)]]
  camera.position.set(...eye); camera.lookAt(...at)
  for (let i=0; i<3; i++) { await new Promise(requestAnimationFrame); r.render(scene, camera) }
  requestAnimationFrame(() => r.render(scene, camera))
  const instances = {}
  room.root.traverse(node => {
    if (node.name && node.isGroup && node.children.length && node.children.every(mesh => mesh.isInstancedMesh)) instances[node.name] = node.children[0].count
  })
  return { calls: r.info.render.calls, tris: r.info.render.triangles, instances, gpu: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) }
}
`
const vite = await createServer({ cacheDir: 'node_modules/.vite/room-asset-profile', optimizeDeps: { noDiscovery: true }, server: { host: '127.0.0.1', port: 5322, strictPort: true, watch: null, hmr: false }, plugins: [{
  name: 'room-model-capture',
  configureServer({ middlewares }) { middlewares.use((req, res, next) => { if (req.url !== '/__room-profile') return next(); res.setHeader('Content-Type', 'text/html'); res.end('<!doctype html><meta charset=utf-8><link rel=icon href=data:,><script type=module src=/__room-profile.js></script>') }) },
  resolveId(id) { if (id === '/__room-profile.js') return '\0' + id },
  load(id) { if (id === '\0/__room-profile.js') return source },
}] })
try {
  await vite.listen(); const browser = await launchChrome()
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
    const errors = []
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', message => {
      if (omitted.includes('all') && /Không tải được mô hình|404/.test(message.text())) return
      if (['warning', 'error'].includes(message.type())) console.warn(message.text())
    })
    if (omitted.length) await page.route('**/models/*.glb', route => {
      const name = new URL(route.request().url()).pathname.split('/').at(-1).slice(0, -4)
      return omitted.includes('all') || omitted.includes(name) ? route.fulfill({ status: 404 }) : route.continue()
    })
    await page.goto(vite.resolvedUrls.local[0] + '__room-profile', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.roomPhoto)
    await mkdir(dir, { recursive: true })
    for (const id of select.length ? select : rooms) {
      const result = await page.evaluate(id => window.roomPhoto(id), id)
      console.log(id, JSON.stringify(result))
      await page.screenshot({ path: `${dir}/${id}-${phase}.jpg`, type: 'jpeg', quality: 83 })
    }
    if (errors.length) throw new Error(errors.join('\n'))
  } finally { await browser.close() }
} finally { await vite.close() }
