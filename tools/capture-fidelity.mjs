import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChrome } from './chrome.mjs'
import { inside, outside } from './fidelity-audit-poses.mjs'

const tour = JSON.parse(await readFile('reference/index.json', 'utf8')).scenes
const origin = JSON.parse(await readFile('reference/osm/campus.json', 'utf8')).origin
const dir = resolve(process.env.AUDIT_CAPTURE_DIR ?? 'docs/screenshots/audit/game')
const port = Number(process.env.E2E_VITE_PORT ?? 5391)
const selection = new Set(process.argv.slice(2))
const measure = selection.delete('--fps')
const statistics = selection.delete('--stats')
const selected = tour.filter(s => selection.has(s.sceneId) || selection.has(s.slug) || (!selection.size && !measure))
assert(selected.length || measure, 'Không có cảnh tour tương ứng.')
assert.equal(tour.length, new Set([...Object.keys(inside), ...Object.keys(outside)]).size)
for (const s of tour) assert((s.interior ? inside : outside)[s.sceneId], `Thiếu camera ${s.sceneId}`)

// Same WGS84 local tangent scales as tools/osm-extract.py. XML altitude is absent.
const radians = Math.PI / 180
const e2 = 6.6943799901413165e-3, a = 6378137, phi = origin.lat * radians
const k = 1 - e2 * Math.sin(phi) ** 2
const sx = radians * a * Math.cos(phi) / Math.sqrt(k), sz = radians * a * (1 - e2) / k ** 1.5
const project = ({ latitude, longitude }) => [(longitude - origin.lon) * sx, (origin.lat - latitude) * sz]
const headings = { front: 0, right: 90, back: 180, left: -90, up: 0, down: 0 }

// The private Vite instance changes only presentation/camera state. There is no
// connection to the user's game server and this does not exercise door access.
const plugin = {
  name: 'fidelity-capture', enforce: 'pre',
  transform(code, id, options) {
    if (options?.ssr || id !== resolve('src/main.ts')) return
    function inject(marker, replacement) {
      assert(code.includes(marker), `Hook chụp ảnh không còn khớp: ${marker}`)
      code = code.replace(marker, replacement)
    }
    inject('function frame(now: number) {', `
// Tally texture allocations (bytes per mip level) so the audit can report GPU texture memory.
const auditGl = renderer.getContext() as WebGL2RenderingContext, auditTextures = new Map<WebGLTexture, number>()
const auditBytes: Record<number, number> = {
  [auditGl.RGBA8]: 4, [auditGl.SRGB8_ALPHA8]: 4, [auditGl.RGB8]: 4, [auditGl.RGBA16F]: 8, [auditGl.RGB16F]: 8, [auditGl.RGBA32F]: 16,
  [auditGl.R8]: 1, [auditGl.RG8]: 2, [auditGl.R16F]: 2, [auditGl.R32F]: 4, [auditGl.DEPTH_COMPONENT16]: 2,
  [auditGl.DEPTH_COMPONENT24]: 4, [auditGl.DEPTH_COMPONENT32F]: 4, [auditGl.DEPTH24_STENCIL8]: 4, [auditGl.RGBA]: 4, [auditGl.RGB]: 4,
}
const auditBound = (target: number) => auditGl.getParameter(target === auditGl.TEXTURE_2D_ARRAY ? auditGl.TEXTURE_BINDING_2D_ARRAY
  : target === auditGl.TEXTURE_3D ? auditGl.TEXTURE_BINDING_3D : target === auditGl.TEXTURE_2D ? auditGl.TEXTURE_BINDING_2D : auditGl.TEXTURE_BINDING_CUBE_MAP)
const auditAdd = (target: number, bytes: number) => {
  const texture = auditBound(target)
  if (texture) auditTextures.set(texture, (auditTextures.get(texture) ?? 0) + bytes)
}
const auditLevels = (levels: number, w: number, h: number, d: number) => {
  let texels = 0
  for (let i = 0; i < levels; i++) texels += Math.max(1, w >> i) * Math.max(1, h >> i) * d
  return texels
}
const auditFaces = (target: number) => target === auditGl.TEXTURE_CUBE_MAP ? 6 : 1
const storage2D = auditGl.texStorage2D.bind(auditGl), storage3D = auditGl.texStorage3D.bind(auditGl)
const image2D = auditGl.texImage2D.bind(auditGl) as (...args: unknown[]) => void, image3D = auditGl.texImage3D.bind(auditGl) as (...args: unknown[]) => void
const removeTexture = auditGl.deleteTexture.bind(auditGl)
auditGl.texStorage2D = (target, levels, format, w, h) => {
  auditAdd(target, auditLevels(levels, w, h, auditFaces(target)) * (auditBytes[format] ?? 4)); storage2D(target, levels, format, w, h)
}
auditGl.texStorage3D = (target, levels, format, w, h, d) => {
  auditAdd(target, auditLevels(levels, w, h, d) * (auditBytes[format] ?? 4)); storage3D(target, levels, format, w, h, d)
}
;(auditGl as unknown as { texImage2D: (...args: unknown[]) => void }).texImage2D = (...args: unknown[]) => {
  const [target, , format] = args as number[]
  const source = args[5] as { width?: number; height?: number } | number
  const [w, h] = typeof source === 'number' ? [args[3] as number, args[4] as number] : [source?.width ?? 0, source?.height ?? 0]
  auditAdd(target >= auditGl.TEXTURE_CUBE_MAP_POSITIVE_X && target <= auditGl.TEXTURE_CUBE_MAP_NEGATIVE_Z ? auditGl.TEXTURE_CUBE_MAP : target, w * h * (auditBytes[format] ?? 4))
  image2D(...args)
}
;(auditGl as unknown as { texImage3D: (...args: unknown[]) => void }).texImage3D = (...args: unknown[]) => {
  const [target, , format, w, h, d] = args as number[]
  auditAdd(target, w * h * d * (auditBytes[format] ?? 4)); image3D(...args)
}
auditGl.deleteTexture = texture => { if (texture) auditTextures.delete(texture); removeTexture(texture) }
const audit = window.__fidelity = {
  view: null, pending: null, samples: null, previous: 0, stats: null,
  ready: () => Promise.all([campus.models.ready(), campus.halls]),
  open: (id) => {
    if (id === area) return
    const def = id === 'outdoor' ? undefined : getRoom(id)
    if (id !== 'outdoor' && !def) throw new Error('Không có phòng đăng ký: ' + id)
    const {at: [x, z], yaw} = def?.spawn ?? spawn
    changeArea(id, { x, z, y: def ? floorHeight(def, x, z) : walkHeight(x, z), yaw, motion: 'idle' })
  },
  roomReady: (id) => area === id && !roomLoading && (id === 'outdoor' || !!builtRoom),
  pose: (x, z) => { state.x = x; state.z = z; cameraSnap = true; mapTime = -1 },
  point: (area, x, z, height) => height + (area === 'outdoor' ? walkHeight(x, z) : floorHeight(getRoom(area), x, z)),
  shot: (eye, yaw, vertical) => new Promise(resolve => {
    audit.view = { eye, yaw, vertical }; audit.pending = { resolve, frames: 2 }
  }),
  gpu: () => {
    const gl = renderer.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info')
    return gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  },
}
const auditDir = new T.Vector3()
function frame(now: number) {`)
    inject('const view = overhead ? aerialCamera : camera', `const view = overhead ? aerialCamera : camera
  const shot = audit.view
  if (shot) {
    camera.fov = 90; camera.near = .025; camera.updateProjectionMatrix()
    camera.position.fromArray(shot.eye)
    const dx = Math.sin(shot.yaw), dz = -Math.cos(shot.yaw)
    const v = shot.vertical
    camera.up.set(v ? -v * dx : 0, v ? 0 : 1, v ? -v * dz : 0)
    auditDir.set(v ? 0 : dx, v, v ? 0 : dz).add(camera.position)
    camera.lookAt(auditDir); camera.updateMatrixWorld()
    myAvatar.root.visible = false
    if (!room && audit.pending?.frames === 2) campus.setDetail(camera.position, false)
  }`)
    inject('  updateRenderResolution(now)', '  if (!audit.view && !audit.samples) updateRenderResolution(now)')
    inject('  frames++\n  if (now - fpsStart', `  if (audit.pending && --audit.pending.frames === 0) {
    const { calls, triangles } = renderer.info.render
    let textureBytes = 0
    for (const bytes of auditTextures.values()) textureBytes += bytes
    audit.stats = { calls, triangles, programs: renderer.info.programs.length, textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries, textureMiB: +(textureBytes / 2 ** 20).toFixed(1) }
    audit.pending.resolve(renderer.domElement.toDataURL('image/png')); audit.pending = null
  }
  if (audit.samples) {
    if (audit.previous) audit.samples.push(now - audit.previous)
    audit.previous = now
  }
  frames++
  if (now - fpsStart`)
    return code
  },
}
const vite = await createServer({ configFile: false, cacheDir: `node_modules/.vite/fidelity-${port}`, plugins: [plugin], server: {
  host: '127.0.0.1', port, strictPort: true, watch: null, hmr: false,
} })
let browser
try {
  await vite.listen()
  const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
  const { fromTopview, landmarks, buildings, courts, parkingGate } = layout
  const anchors = new Map([...landmarks, ...buildings, ...courts, { id: 'ticket-gate', at: parkingGate.at }].map(f => [f.id, f.at]))
  function camera(s) {
    const { sceneId, slug } = s
    if (s.interior) {
      const [u, v, h, azimuth, room = slug] = inside[sceneId]
      const hall = layout.canteenPlacements.find(item => item.hall.id === room)
      if (!hall) return { x: u, z: v, h, yaw: azimuth, room }
      const [x, z] = layout.world(u, v, hall.frame)
      return { x, z, h, yaw: azimuth - hall.frame.turn / radians, room: 'outdoor' }
    }
    const { uv, xz, height, y, target } = outside[sceneId]
    const [x, z] = uv ? fromTopview(uv) : xz ?? project(s.location)
    let yaw = target
    if (Array.isArray(target)) {
      const [id, face, u] = target
      const [ax, az] = anchors.get(id)
      yaw = Math.atan2(ax - x, z - az) / radians - headings[face] - Math.atan(2 * u - 1) / radians
    }
    return { x, y, z, h: height, yaw, room: 'outdoor' }
  }
  browser = await launchChrome()
  const side = Number(process.env.AUDIT_FACE_SIZE ?? 320)
  const newPage = viewport => browser.newPage({ viewport, deviceScaleFactor: 1 })
  const prepare = async page => {
    const failures = []
    page.on('pageerror', error => { failures.push(error); console.error(error) })
    page.on('console', m => { if (m.type() === 'error' && /^Không tải được /.test(m.text())) console.error(m.text()) })
    await page.routeWebSocket('**/play', () => { /* Offline capture: no external or user-visible clients. */ })
    await page.goto(vite.resolvedUrls.local[0] + '?time=12:00', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.__fidelity, undefined, { timeout: 20_000 })
    await page.evaluate(() => window.__fidelity.ready())
    return failures
  }
  if (selected.length) {
    const page = await newPage({ width: side, height: side })
    const failures = await prepare(page)
    for (const s of selected) {
      const pose = camera(s)
      // Select the actual registered room, then replace the gameplay camera with the panorama eye.
      await page.evaluate(({ room }) => window.__fidelity.open(room), pose)
      await page.waitForFunction(id => window.__fidelity.roomReady(id), pose.room, { timeout: 15_000 })
      const y = pose.y ?? await page.evaluate(({ room, x, z, h }) => window.__fidelity.point(room, x, z, h), pose)
      const eye = [pose.x, y, pose.z]
      const folder = resolve(dir, s.slug)
      await mkdir(folder, { recursive: true })
      for (const [face, angle] of Object.entries(headings)) {
        const vertical = face === 'up' ? 1 : face === 'down' ? -1 : 0
        const bytes = await page.evaluate(args => window.__fidelity.shot(...args), [eye, (pose.yaw + angle) * radians, vertical])
        await writeFile(resolve(folder, `${face}.png`), Buffer.from(bytes.slice(bytes.indexOf(',') + 1), 'base64'))
        if (statistics && face === 'front') console.log('STATS', s.sceneId, s.slug, JSON.stringify(await page.evaluate(() => window.__fidelity.stats)))
      }
      await writeFile(resolve(folder, 'pose.json'), JSON.stringify({ eye: eye.map(n => +n.toFixed(2)), yaw: +pose.yaw.toFixed(2), area: pose.room }, null, 2) + '\n')
      console.log(s.sceneId, s.slug, JSON.stringify({ eye, yaw: pose.yaw, area: pose.room }))
    }
    assert.equal(failures.length, 0, 'Có lỗi JavaScript khi chụp ảnh.')
    await page.close()
  }
  if (measure) {
    const page = await newPage({ width: 1920, height: 1080 })
    await prepare(page)
    for (const [place, x, z] of [['outdoor', 12, 35], ['delta-thu-vien'], ['gamma-hoi-truong']]) {
      const metrics = await page.evaluate(async ({ place, x, z }) => {
        const audit = window.__fidelity
        audit.open(place)
        if (place === 'outdoor') audit.pose(x, z)
        const frame = () => new Promise(requestAnimationFrame)
        while (!audit.roomReady(place)) await frame()
        audit.samples = []; audit.previous = 0
        const start = await frame()
        while (await frame() < start + 700) { /* settle LOD/shaders */ }
        audit.samples.length = 0
        const until = performance.now() + 2000
        while (await frame() < until) { /* sample actual game frames */ }
        const data = audit.samples.sort((a, b) => a - b)
        audit.samples = null
        const canvas = document.querySelector('#scene canvas')
        return { gpu: audit.gpu(), width: canvas.width, height: canvas.height,
          fps: +(1000 * data.length / data.reduce((a, b) => a + b, 0)).toFixed(1), p95: +data[Math.ceil(data.length * .95) - 1].toFixed(1) }
      }, { place, x, z })
      console.log('FPS', place, JSON.stringify(metrics))
    }
    await page.close()
  }
} finally {
  await browser?.close()
  await vite.close()
}
