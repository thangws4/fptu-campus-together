import { createServer } from 'vite'
import { writeFile } from 'node:fs/promises'
import { launchChrome } from './chrome.mjs'

const before = process.argv.includes('--before')
const dir = (process.env.AVATAR_SHOT_DIR ?? 'docs/screenshots/review-opus') + '/fix-avatar-schoolboy-'
const app = await createServer({
  server: { host: '127.0.0.1', port: Number(process.env.E2E_VITE_PORT ?? 5841), strictPort: true, hmr: false, watch: null },
  plugins: [
    {
      name: 'mint-preview',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url !== '/mint-preview') return next()
          res.setHeader('Content-Type', 'text/html')
          res.end(
            '<!doctype html><link rel="icon" href="data:,"><script type="module" src="/mint-preview.js"></script>',
          )
        })
      },
      resolveId(id) {
        if (id === '/mint-preview.js') return '\0preview'
      },
      load(id) {
        if (id === '\0preview')
          return `
        import * as T from 'three'
        import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
        import { Avatar } from '/src/avatar.ts'
        import { sourceOutfit } from '/src/avatar/profile.ts'
        window.preview = { T, GLTFLoader, Avatar, sourceOutfit }
      `
      },
    },
  ],
})
let browser
try {
  await app.listen()
  browser = await launchChrome()
  const page = await browser.newPage()
  page.on('pageerror', console.error)
  page.on('console', (m) => console.log(m.text()))
  await page.goto(app.resolvedUrls.local[0] + 'mint-preview')
  await page.waitForFunction(() => window.preview)
  let requests = 0
  page.on('request', (req) => {
    if (req.url().endsWith('/avatar-schoolboy.glb')) requests++
  })
  const shots = await page.evaluate(async (before) => {
    const { T, GLTFLoader, Avatar, sourceOutfit } = window.preview
    const profile = {
      ...sourceOutfit,
      name: 'Nam',
      body: 'masc',
      hairStyle: 'short',
      top: 'fpt',
      shoes: 'campusSneakers',
      bottom: 'chinos',
      pants: '#464859',
      shoesColor: '#584b48',
      accessory: 'badge',
      accessoryColor: '#31476b',
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(32, 480 / 621, 0.1, 100)
    camera.position.set(0, 1.29 * 0.74, 1.29 * 2.2)
    camera.lookAt(0, 0.645, 0)
    const key = new T.DirectionalLight(0xffe8d3, 1.7),
      rim = new T.DirectionalLight(0xbccfff, 1.15)
    key.position.set(-4, 6, 4)
    rim.position.set(2, 4, -4)
    scene.add(new T.HemisphereLight(0xfff4ec, 0xc3a9aa, 1.9), key, rim)
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(480, 621)
    r.setClearColor(0xf1e9de)
    r.toneMapping = T.ACESFilmicToneMapping
    r.toneMappingExposure = 1.06
    const ref = (await new GLTFLoader().loadAsync('/tools/blender/source/mint/chibi-anime-schoolboy.glb')).scene
    const scale = 1.29 / (0.9517688751220703 + 0.9608491659164429)
    ref.scale.setScalar(scale)
    ref.position.set(0, 0.9608491659164429 * scale + 0.001, -0.064)
    const original = new T.Group()
    original.add(ref)
    const male = new Avatar(profile, true),
      female = new Avatar({ ...sourceOutfit, name: 'Linh' }, true)
    while (!male.model.getObjectByName('Head') || !female.model.getObjectByName('Head'))
      await new Promise(requestAnimationFrame)
    const shots = {}
    function pixels(object, angle) {
      scene.add(object)
      object.rotation.y = (angle * Math.PI) / 180
      r.render(scene, camera)
      const gl = r.getContext(),
        array = new Uint8Array(480 * 621 * 4)
      gl.readPixels(0, 0, 480, 621, gl.RGBA, gl.UNSIGNED_BYTE, array)
      scene.remove(object)
      return array
    }
    function sheet(name, frames) {
      const canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d')
      canvas.width = 1920
      canvas.height = 621 * Math.ceil(frames.length / 4)
      frames.forEach(([object, angle, label], i) => {
        scene.add(object)
        object.rotation.y = (angle * Math.PI) / 180
        r.render(scene, camera)
        if (!i) console.log(name, r.info.render.calls, r.info.render.triangles)
        const x = (i % 4) * 480,
          y = Math.floor(i / 4) * 621
        ctx.drawImage(r.domElement, x, y)
        ctx.font = 'bold 17px sans-serif'
        ctx.fillStyle = '#3b4657'
        ctx.fillText(label, x + 14, y + 26)
        scene.remove(object)
      })
      shots[name] = canvas.toDataURL().split(',')[1]
    }
    const row = (obj, name) => [0, 45, 90, 180].map((a) => [obj, a, name + ' · ' + a + '°'])
    male.seed = female.seed = 0.6
    for (const avatar of [male, female]) avatar.animate(1, 0, 'idle', 0, 0)
    sheet(before ? 'before' : 'after', row(male.root, before ? 'Campus' : 'Mint'))
    sheet(before ? 'female-before' : 'female-after', row(female.root, 'Nữ'))
    camera.position.z = 50
    scene.add(male.root)
    r.render(scene, camera)
    scene.remove(male.root)
    console.log('far', r.info.render.calls, r.info.render.triangles)
    camera.position.z = 1.29 * 2.2
    if (!before) {
      const peer = new Avatar({ ...profile, hat: 'cap', hair: '#ffffff', onePiece: 'aodai', skin: 'tan' })
      peer.animate(1, 0, 'idle', 0, 0)
      const mesh = male.fixedMesh,
        other = peer.fixedMesh
      if (
        mesh.geometry !== other.geometry ||
        mesh.skeleton === other.skeleton ||
        ['map', 'normalMap', 'roughnessMap'].some((key) => mesh.material[key] !== other.material[key])
      )
        throw Error('Rig or texture sharing')
      const peerPixels = pixels(peer.root, 0)
      if (pixels(male.root, 0).some((x, i) => x !== peerPixels[i])) throw Error('Wardrobe affected Schoolboy')
      peer.dispose()
      male.root.getObjectByName('Avatar contact').visible = false
      for (const angle of [0, 45, 90, 180]) {
        const a = pixels(original, angle),
          b = pixels(male.root, angle)
        let sum = 0,
          changed = 0,
          peak = 0
        for (let i = 0; i < a.length; i += 4) {
          const diff = [0, 1, 2].map((j) => Math.abs(a[i + j] - b[i + j]))
          sum += diff[0] + diff[1] + diff[2]
          peak = Math.max(peak, ...diff)
          if (diff.some((d) => d)) changed++
        }
        const mae = sum / (480 * 621 * 3)
        console.log('RGB', angle, changed, peak, mae)
        if (mae > 0.01) throw Error('Source and bind renders diverged')
      }
      sheet('source-game', [...row(original, 'Mint GLB'), ...row(male.root, 'Campus Together')])
      const frames = []
      for (const clip of ['wave', 'dance', 'heart', 'surprise', 'jump', 'chair', 'desk', 'laptop']) {
        const a = new Avatar(profile)
        if (frames.length < 4) a.emoteNow(clip, 0)
        for (let i = 0; i < 40; i++)
          a.animate(i / 60, 1 / 60, frames.length < 4 ? 'idle' : clip === 'jump' ? 'jump' : 'sit', 0, 0, clip)
        if (frames.length > 4) a.root.position.y = 0.245
        frames.push([a.root, frames.length > 4 ? 65 : 20, clip])
      }
      sheet('poses', frames)
    }
    return shots
  }, before)
  if (!before && requests !== 1) throw Error('Expected one shared GLB request, saw ' + requests)
  for (const [name, data] of Object.entries(shots)) await writeFile(dir + name + '.png', Buffer.from(data, 'base64'))
} finally {
  await browser?.close()
  await app.close()
}
