// Colour calibration against the 360° tour, using the ORIGINAL sample boxes of
// docs/campus-review-astra.md ("Bảng màu") and the "Quy tắc nghiệm thu đề xuất" method:
//   sRGB → linear → XYZ D65 2° → CIELAB, mean of L*, a*, b* inside the box, ΔE76 of the means;
//   per-pano brightness = mean over the six faces (each thumbnailed to 112²) of L* and HSV S.
//
// Capture (private Vite + headless Chrome, WebSocket blocked, FOV 90°, near .16 m out / .075 m in,
// faces 512², pano28 also as the 1024² orthographic topview frame):
//   E2E_VITE_PORT=5721 node tools/measure-colors.mjs capture /tmp/colors/now [--time 12:00] [sceneId|slug ...]
// Report (game folder from `capture`; `--before` adds the columns of an earlier report):
//   node tools/measure-colors.mjs report /tmp/colors/now [--before /tmp/colors/base/colors.json]
// Real faces come from reference/panos/<slug>; the U/D faces missing there are looked up in
// MEASURE_REFERENCE_EXTRA (default /tmp/review-opus/ref, the Opus review download).
import assert from 'node:assert/strict'
import { existsSync, statSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'

const [mode, folder, ...rest] = process.argv.slice(2)
assert(['capture', 'report'].includes(mode) && folder, 'Dùng: measure-colors.mjs capture|report <thư mục> …')
const dir = resolve(folder)
const option = name => {
  const i = rest.indexOf(name)
  if (i < 0) return undefined
  const [, value] = rest.splice(i, 2)
  return value
}
const tour = JSON.parse(await readFile('reference/index.json', 'utf8')).scenes
const faces = ['front', 'right', 'back', 'left', 'up', 'down']

async function capture(time, selection) {
  const { createServer } = await import('vite')
  const { launchChrome } = await import('./chrome.mjs')
  const { inside, outside } = await import('./fidelity-audit-poses.mjs')
  const origin = JSON.parse(await readFile('reference/osm/campus.json', 'utf8')).origin
  const port = Number(process.env.E2E_VITE_PORT ?? 5721)
  const side = Number(process.env.MEASURE_FACE_SIZE ?? 512)
  const selected = tour.filter(s => !selection.size || selection.has(s.sceneId) || selection.has(s.slug))
  assert(selected.length, 'Không có cảnh tour tương ứng.')

  // Same WGS84 local tangent scales as tools/osm-extract.py and tools/capture-fidelity.mjs.
  const radians = Math.PI / 180
  const e2 = 6.6943799901413165e-3, a = 6378137, phi = origin.lat * radians
  const k = 1 - e2 * Math.sin(phi) ** 2
  const sx = radians * a * Math.cos(phi) / Math.sqrt(k), sz = radians * a * (1 - e2) / k ** 1.5
  const project = ({ latitude, longitude }) => [(longitude - origin.lon) * sx, (origin.lat - latitude) * sz]
  const headings = { front: 0, right: 90, back: 180, left: -90, up: 0, down: 0 }

  const plugin = {
    name: 'measure-colors', enforce: 'pre',
    transform(code, id, options) {
      if (options?.ssr || id !== resolve('src/main.ts')) return
      const inject = (marker, replacement) => {
        assert(code.includes(marker), `Hook chụp ảnh không còn khớp: ${marker}`)
        code = code.replace(marker, replacement)
      }
      inject('function frame(now: number) {', `
type Shot = { url: string; calls: number; triangles: number }
const audit = (window as any).__colors = {
  view: null as null | { eye: number[]; yaw: number; vertical: number }, pending: null as null | { resolve: (shot: Shot) => void; frames: number },
  ready: () => Promise.all([campus.models.ready(), campus.halls]),
  open: (id: string) => {
    if (id === area) return
    const def = id === 'outdoor' ? undefined : getRoom(id)
    if (id !== 'outdoor' && !def) throw new Error('Không có phòng đăng ký: ' + id)
    const { at: [x, z], yaw } = def?.spawn ?? spawn
    changeArea(id, { x, z, y: def ? floorHeight(def, x, z) : walkHeight(x, z), yaw, motion: 'idle' })
  },
  roomReady: (id: string) => area === id && !roomLoading && (id === 'outdoor' || !!builtRoom),
  point: (place: string, x: number, z: number, height: number) => height + (place === 'outdoor' ? walkHeight(x, z) : floorHeight(getRoom(place)!, x, z)),
  shot: (eye: number[], yaw: number, vertical: number) => new Promise<Shot>(resolve => {
    audit.view = { eye, yaw, vertical }; audit.pending = { resolve, frames: 2 }
  }),
}
const auditDir = new T.Vector3()
function frame(now: number) {`)
      inject('const view = overhead ? aerialCamera : camera', `const shot = audit.view
  const auditOverhead = shot?.vertical === -2
  const view = overhead || auditOverhead ? aerialCamera : camera
  if (shot) {
    camera.fov = 90; camera.near = room ? .075 : .16; camera.updateProjectionMatrix()
    camera.position.fromArray(shot.eye)
    const dx = Math.sin(shot.yaw), dz = -Math.cos(shot.yaw), v = shot.vertical
    camera.up.set(v ? -v * dx : 0, v ? 0 : 1, v ? -v * dz : 0)
    auditDir.set(v ? 0 : dx, v, v ? 0 : dz).add(camera.position)
    camera.lookAt(auditDir); camera.updateMatrixWorld()
    myAvatar.root.visible = false
    if (!room && audit.pending?.frames === 2) campus.setDetail(camera.position, auditOverhead)
  }`)
      inject('campus.light(minute, view.position, overhead, !!room)', 'campus.light(minute, view.position, overhead || auditOverhead, !!room)')
      inject('campus.setDetail(view.position, overhead)', 'campus.setDetail(view.position, overhead || auditOverhead)')
      // Freeze water ripples and swaying so repeated captures are comparable.
      inject('campus.time.value = t', 'campus.time.value = audit.view ? 21.5 : t')
      inject('  updateRenderResolution(now)', '  if (!audit.view) updateRenderResolution(now)')
      inject('  frames++\n  if (now - fpsStart', `  if (audit.pending && --audit.pending.frames === 0) {
    const { calls, triangles } = renderer.info.render
    audit.pending.resolve({ url: renderer.domElement.toDataURL('image/png'), calls, triangles }); audit.pending = null
  }
  frames++
  if (now - fpsStart`)
      return code
    },
  }
  const vite = await createServer({ configFile: false, cacheDir: `node_modules/.vite/colors-${port}`, plugins: [plugin], server: {
    host: '127.0.0.1', port, strictPort: true, watch: null, hmr: false,
  } })
  let browser
  try {
    await vite.listen()
    const layout = await vite.ssrLoadModule('/src/world/campus-layout.ts')
    const { fromTopview, landmarks, buildings, courts, parkingGate } = layout
    const anchors = new Map([...landmarks, ...buildings, ...courts, { id: 'ticket-gate', at: parkingGate.at }].map(f => [f.id, f.at]))
    // Use the original world poses from the Opus capture log for registrations
    // changed since Astra, including the unrounded perspective topview pose.
    const original = {
      pano12: [278.8011588192817, 1.62, 1.3067074758876345, -10.89678152759003],
      pano28: [9.930299082371619, 292.4987182636207, 25.832661102107522, -73.47813158836088],
      pano82: [-2.997795993696369, 1.73, 80.42758878977574, -129.3],
      pano86: [-2.0762667518626756, 1.77, 98.4627345850402, -115.3],
    }
    const camera = s => {
      if (original[s.sceneId]) {
        const [x, y, z, yaw] = original[s.sceneId]
        return { x, y, z, yaw, room: 'outdoor' }
      }
      if (s.interior) {
        const [u, v, h, azimuth, room = s.slug] = inside[s.sceneId]
        const hall = layout.canteenPlacements.find(item => item.hall.id === room)
        if (!hall) return { x: u, z: v, h, yaw: azimuth, room }
        const [x, z] = layout.world(u, v, hall.frame)
        return { x, z, h, yaw: azimuth - hall.frame.turn / radians, room: 'outdoor' }
      }
      const { uv, xz, height, y, target } = outside[s.sceneId]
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
    const failures = []
    const open = async size => {
      const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
      page.on('pageerror', error => { failures.push(error); console.error(error) })
      page.on('console', m => { if (m.type() === 'error' && /^Không tải được /.test(m.text())) console.error(m.text()) })
      await page.routeWebSocket('**/play', () => { /* Offline capture: no game server, no other clients. */ })
      await page.goto(`${vite.resolvedUrls.local[0]}?time=${time}`, { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => window.__colors, undefined, { timeout: 65_000 })
      await page.evaluate(() => window.__colors.ready())
      return page
    }
    const renders = []
    const save = async (file, { url, calls, triangles }, pose) => {
      await writeFile(file, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'))
      renders.push({ ...pose, calls, triangles })
    }
    const page = await open(side)
    for (const s of selected) {
      const pose = camera(s)
      await page.evaluate(room => window.__colors.open(room), pose.room)
      await page.waitForFunction(id => window.__colors.roomReady(id), pose.room, { timeout: 40_000 })
      const y = pose.y ?? await page.evaluate(({ room, x, z, h }) => window.__colors.point(room, x, z, h), pose)
      const eye = [pose.x, y, pose.z], out = resolve(dir, s.slug)
      await mkdir(out, { recursive: true })
      for (const face of faces) {
        const vertical = face === 'up' ? 1 : face === 'down' ? -1 : 0
        await save(resolve(out, `${face}.png`), await page.evaluate(args => window.__colors.shot(...args), [eye, (pose.yaw + headings[face]) * radians, vertical]),
          { sceneId: s.sceneId, face, eye, yaw: pose.yaw, size: side })
      }
      console.log(s.sceneId, s.slug, JSON.stringify({ eye: eye.map(n => +n.toFixed(2)), yaw: +pose.yaw.toFixed(2), area: pose.room }))
    }
    await page.close()
    if (selected.some(s => s.sceneId === 'pano28')) {
      // The orthographic topview frame (layout.topviewFrame) of the astra/Opus "28O" samples.
      const aerial = await open(1024)
      await aerial.evaluate(() => window.__colors.open('outdoor'))
      const { at: [x, z] } = layout.topviewFrame
      await save(resolve(dir, 'topview', 'ortho.png'), await aerial.evaluate(eye => window.__colors.shot(eye, 0, -2), [x, 420, z]),
        { sceneId: 'pano28', face: 'ortho', size: 1024 })
      await aerial.close()
      console.log('pano28 topview ortho')
    }
    await writeFile(resolve(dir, 'renders.json'), JSON.stringify({ time, renders }, null, 2) + '\n')
    assert.equal(failures.length, 0, 'Có lỗi JavaScript khi chụp ảnh.')
  } finally {
    await browser?.close()
    await vite.close()
  }
}

// --- Measurement ---------------------------------------------------------------------------
const linear = Float64Array.from({ length: 256 }, (_, i) => {
  const c = i / 255
  return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4
})
const f = t => t > (6 / 29) ** 3 ? Math.cbrt(t) : t / (3 * (6 / 29) ** 2) + 4 / 29
function lab(r, g, b) {
  const R = linear[r], G = linear[g], B = linear[b]
  const x = f((.4124564 * R + .3575761 * G + .1804375 * B) / .95047)
  const y = f(.2126729 * R + .7151522 * G + .0721750 * B)
  const z = f((.0193339 * R + .1191920 * G + .9503041 * B) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}
async function pixels(file, size) {
  let image = sharp(file).removeAlpha()
  if (size) image = image.resize(size, size, { kernel: 'lanczos3' })
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height, channels: info.channels }
}
/** Mean Lab, mean sRGB (for HEX) and mean HSV saturation (%) of a box [u, v, w, h] on a grid. */
function stats({ data, width, height, channels }, box, grid = width) {
  const s = width / grid
  const [u, v, w, h] = box ?? [0, 0, grid, grid]
  const x0 = Math.round(u * s), x1 = Math.round((u + w) * s), y0 = Math.round(v * s), y1 = Math.round((v + h) * s)
  assert(x1 > x0 && y1 > y0 && x1 <= width && y1 <= height, `hộp ${box} ngoài ảnh ${width}×${height}`)
  const sum = [0, 0, 0], rgb = [0, 0, 0]
  let sat = 0, n = 0
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * width + x) * channels, r = data[i], g = data[i + 1], b = data[i + 2]
    const c = lab(r, g, b)
    sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]
    rgb[0] += r; rgb[1] += g; rgb[2] += b
    const max = Math.max(r, g, b)
    sat += max ? (max - Math.min(r, g, b)) / max : 0
    n++
  }
  return { lab: sum.map(c => c / n), hex: '#' + rgb.map(c => Math.round(c / n).toString(16).padStart(2, '0')).join('').toUpperCase(), s: 100 * sat / n }
}
const extra = process.env.MEASURE_REFERENCE_EXTRA ?? '/tmp/review-opus/ref'
function realFace(slug, face) {
  for (const base of ['reference/panos', extra]) {
    const file = resolve(base, slug, `${face}.jpg`)
    if (existsSync(file) && statSync(file).size > 5000) return file
  }
}
const median = values => {
  const v = [...values].sort((a, b) => a - b), m = v.length >> 1
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2
}

/** The 57 samples of docs/campus-review-astra.md, with their original real → game boxes. */
async function samples() {
  const text = await readFile('docs/campus-review-astra.md', 'utf8')
  const list = []
  for (const line of text.split('\n')) {
    const m = line.match(/^\|\[(\d+) · (\d+)([FRBLUDO]) · ([^\]]+)\]\([^)]*\)\|([^|]+)\|`(#\w+)`/)
    if (!m) continue
    const [, n, pano, face, name, boxes, target] = m
    const [real, game = real] = boxes.split('→').map(b => b.split(',').map(Number))
    list.push({ n, code: pano + face, pano: 'pano' + pano, face, name, real, game, target })
  }
  assert.equal(list.length, 57, 'Bảng màu astra phải có đủ 57 mẫu.')
  return list
}

async function report(beforeFile) {
  const before = beforeFile ? JSON.parse(await readFile(beforeFile, 'utf8')) : undefined
  const bySlug = Object.fromEntries(tour.map(s => [s.sceneId, s.slug]))
  const faceName = { F: 'front', R: 'right', B: 'back', L: 'left', U: 'up', D: 'down' }
  const cache = new Map()
  const load = (file, size) => {
    const key = `${file}@${size ?? 0}`
    if (!cache.has(key)) cache.set(key, pixels(file, size))
    return cache.get(key)
  }
  const rows = []
  for (const s of await samples()) {
    const slug = bySlug[s.pano], ortho = s.face === 'O'
    const grid = ortho ? 1024 : 256
    const real = await load(ortho ? realFace('topview', 'down') : realFace(slug, faceName[s.face]), ortho ? 1024 : undefined)
    const gameFile = ortho ? resolve(dir, 'topview', 'ortho.png') : resolve(dir, slug, `${faceName[s.face]}.png`)
    if (!existsSync(gameFile)) { rows.push({ ...s, missing: true }); continue }
    const game = await load(gameFile)
    const r = stats(real, s.real, grid), g = stats(game, s.game, grid)
    const dE = Math.hypot(g.lab[0] - r.lab[0], g.lab[1] - r.lab[1], g.lab[2] - r.lab[2])
    rows.push({ n: s.n, code: s.code, name: s.name, grid, realBox: s.real, gameBox: s.game, target: r.hex, game: g.hex, realLab: r.lab, gameLab: g.lab, dE, dL: g.lab[0] - r.lab[0] })
  }
  const scenes = []
  for (const s of tour) {
    if (!existsSync(resolve(dir, s.slug, 'front.png'))) continue
    let dL = 0, dS = 0, n = 0
    for (const face of faces) {
      const file = realFace(s.slug, face)
      if (!file) continue
      const r = stats(await load(file, 112)), g = stats(await load(resolve(dir, s.slug, `${face}.png`), 112))
      dL += g.lab[0] - r.lab[0]; dS += g.s - r.s; n++
    }
    scenes.push({ sceneId: s.sceneId, slug: s.slug, interior: !!s.interior, faces: n, dL: dL / n, dS: dS / n })
  }
  const measured = rows.filter(r => !r.missing)
  const group = interior => {
    const list = scenes.filter(s => s.interior === interior)
    return list.length ? { panos: list.length, dL: median(list.map(s => s.dL)), dS: median(list.map(s => s.dS)) } : undefined
  }
  const summary = {
    samples: measured.length, median: median(measured.map(r => r.dE)),
    within8: measured.filter(r => r.dE <= 8).length, within12: measured.filter(r => r.dE <= 12).length,
    outdoor: group(false), indoor: group(true),
  }
  await writeFile(resolve(dir, 'colors.json'), JSON.stringify({ summary, rows, scenes }, null, 1) + '\n')
  const old = new Map(before?.rows.map(r => [r.n, r]))
  const fmt = (v, d = 1) => v == null ? '—' : (v > 0 && d === 1 ? '+' : '') + v.toFixed(d)
  for (const r of rows) {
    if (r.missing) { console.log(`${r.n} ${r.code.padEnd(4)} ${r.name} — chưa chụp`); continue }
    const b = old.get(r.n)
    console.log(`${r.n} ${r.code.padEnd(4)} ${r.name.slice(0, 28).padEnd(28)} thật ${r.target} game ${r.game} ΔE ${r.dE.toFixed(1).padStart(5)} ΔL ${fmt(r.dL).padStart(6)}` +
      (b && !b.missing ? `   | trước ${b.game} ΔE ${b.dE.toFixed(1)} ΔL ${fmt(b.dL)}` : ''))
  }
  const oldScenes = new Map(before?.scenes.map(s => [s.sceneId, s]))
  for (const s of scenes) {
    const b = oldScenes.get(s.sceneId)
    console.log(`${s.interior ? 'trong' : 'ngoài'} ${s.sceneId.padEnd(8)} ${s.slug.slice(0, 36).padEnd(36)} ΔL ${fmt(s.dL).padStart(6)} ΔS ${fmt(s.dS).padStart(6)}` +
      (b ? `   | trước ΔL ${fmt(b.dL)} ΔS ${fmt(b.dS)}` : '') + (s.faces < 6 ? ` (${s.faces} mặt)` : ''))
  }
  console.log('TỔNG', JSON.stringify(summary))
  if (before) console.log('TRƯỚC', JSON.stringify(before.summary))
}

if (mode === 'capture') await capture(option('--time') ?? '12:00', new Set(rest))
else await report(option('--before'))
