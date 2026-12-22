import { createServer } from 'vite'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { launchChrome } from './chrome.mjs'
import { avatarModels } from '../src/avatar/profile.ts'
import sharp from 'sharp'

const out = process.env.AVATAR_SHOT_DIR ?? 'docs/screenshots/review-opus'
const prefix = resolve(out, 'fix-avatar-user-')
const port = Number(process.env.E2E_VITE_PORT ?? 5891)
const app = await createServer({
  cacheDir: 'node_modules/.vite/user-avatar-capture',
  server: { port, strictPort: true, host: '127.0.0.1', hmr: false, watch: null },
  plugins: [
    {
      name: 'user-avatar-camera',
      enforce: 'pre',
      transform(code, id) {
        if (id === resolve('src/avatar/editor.ts'))
          return code.replace('this.stage = form.', 'window.editor = this; this.stage = form.')
        if (id === resolve('src/main.ts'))
          return code + '\nwindow.game = {myAvatar,scene,camera,renderer,state,spawn,campus};'
      },
    },
  ],
})
let browser
async function sheet(name, images, columns = 4) {
  const { width, height } = await sharp(images[0]).metadata()
  await sharp({
    create: {
      width: columns * width,
      height: Math.ceil(images.length / columns) * height,
      channels: 3,
      background: '#f5e4ca',
    },
  })
    .composite(
      images.map((input, i) => ({ input, left: (i % columns) * width, top: Math.floor(i / columns) * height })),
    )
    .png()
    .toFile(prefix + name + '.png')
}
try {
  await app.listen()
  browser = await launchChrome()
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    deviceScaleFactor: 1.5,
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  await page.addInitScript(() =>
    localStorage.setItem(
      'campus-together:profile',
      JSON.stringify({
        name: 'Campus Together',
        body: 'masc',
        hair: '#583833',
        shirt: '#ed804c',
        pants: '#486275',
      }),
    ),
  )
  await page.routeWebSocket('**/play', () => {})
  await page.goto(app.resolvedUrls.local[0] + '?time=12:00')
  const editor = [],
    ref = [],
    seated = [],
    game = [],
    poses = []
  const rows = Object.entries(avatarModels).filter(([, m]) => m.sole !== 'wardrobe')
  const dialogModel = rows.find(([, m]) => m.sole === 'robot')[1]
  for (const [body, model] of rows) {
    await page.locator('.profile-button').click()
    await page.getByRole('radio', { name: model.label, exact: true }).check()
    await page.waitForFunction((mesh) => window.editor.avatar.fixedMesh?.name === mesh, model.mesh)
    for (const deg of [0, 45, 90, 180]) {
      const stats = await page.evaluate(async (deg) => {
        const e = window.editor
        e.avatar.seed = 0.6
        e.goal = (deg * Math.PI) / 180
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
        return e.renderer.info.render
      }, deg)
      if (!deg) console.log(body, stats.calls, stats.triangles)
      if (model === dialogModel && deg === 45)
        await page.locator('#profile-dialog').screenshot({ path: prefix + 'dialog.png' })
      editor.push(await page.locator('.wardrobe-preview-stage').screenshot())
    }
    if (body !== 'masc') {
      const source = await page.evaluate(async (body) => {
        const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
        const { Group, Box3 } = await import('/node_modules/three/build/three.module.js')
        const { scene, camera, renderer, avatar } = editor
        const model = body === 'robot' ? 'tiny_planet_friends_3d-chibi3d-2886' : 'pixellabs-skeleton-archer-4240'
        const { scene: raw } = await new GLTFLoader().loadAsync('/tools/blender/source/user/' + model + '.glb')
        const box = new Box3().setFromObject(raw, true)
        raw.scale.setScalar(1.29 / (box.max.y - box.min.y))
        raw.position.set(0, 0.002, body === 'robot' ? 0.065 : -0.045)
        const pivot = new Group()
        pivot.add(raw)
        scene.add(pivot)
        avatar.fixedMesh.visible = false
        const frames = [0, 45, 90, 180].map((angle) => {
          pivot.rotation.y = (angle * Math.PI) / 180
          renderer.render(scene, camera)
          return {
            data: renderer.domElement.toDataURL().split(',')[1],
            calls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
          }
        })
        avatar.fixedMesh.visible = true
        scene.remove(pivot)
        raw.traverse((o) => {
          if (o.isMesh) {
            o.geometry.dispose()
            o.material.dispose()
          }
        })
        return frames
      }, body)
      console.log(body, 'source', source[0].calls, source[0].triangles)
      ref.push(...source.map((s) => Buffer.from(s.data, 'base64')))
    }
    await page.getByRole('button', { name: 'Lưu nhân vật' }).click()
    await page.waitForFunction((mesh) => game.myAvatar.fixedMesh?.name === mesh, model.mesh)
    const shots = await page.evaluate(() => {
      const { myAvatar: a, renderer: r, camera, scene, state, spawn } = game
      const cam = camera.clone(),
        yaw = spawn.yaw
      cam.aspect = 1
      cam.fov = 36
      cam.updateProjectionMatrix()
      cam.position.set(state.x + Math.sin(yaw) * 2.62, state.y + 1.04, state.z + Math.cos(yaw) * 2.62)
      cam.lookAt(state.x, state.y + 0.65, state.z)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 480
      const ctx = canvas.getContext('2d')
      a.setFade(1)
      return [0, 45, 90, 180].map((deg) => {
        a.animate(1, 0, 'idle', 0, yaw + (deg * Math.PI) / 180)
        a.animate(1, 0, 'idle', 0, yaw + (deg * Math.PI) / 180)
        r.render(scene, cam)
        ctx.drawImage(r.domElement, 0, 0, 480, 480)
        return {
          data: canvas.toDataURL().split(',')[1],
          calls: r.info.render.calls,
          triangles: r.info.render.triangles,
        }
      })
    })
    console.log(
      'Alpha',
      body,
      shots.map((s) => [s.calls, s.triangles]),
    )
    game.push(...shots.map((s) => Buffer.from(s.data, 'base64')))
    if (body === 'masc') {
      await sheet('schoolboy', editor.splice(0))
      await sheet('schoolboy-game', game.splice(0))
      continue
    }
    const classroom = await page.evaluate(async (body) => {
      const { Avatar } = await import('/src/avatar.ts')
      const { sourceOutfit } = await import('/src/avatar/profile.ts')
      const { registeredRooms } = await import('/src/interiors/types.ts')
      await import('/src/interiors/rooms/alpha-phong-hoc-dien-hinh-30-cho.ts')
      const def = registeredRooms.get('alpha-phong-hoc-dien-hinh-30-cho')
      const room = await def.build()
      const { scene, renderer: r, camera } = game
      const cam = camera.clone()
      cam.aspect = 16 / 9
      cam.fov = 45
      cam.updateProjectionMatrix()
      const stage = new scene.constructor()
      stage.add(room.root)
      const a = new Avatar({ ...sourceOutfit, name: body, body })
      const seat = def.seats.find((s) => s.id === 'giang-vien')
      const [x, y, z] = seat.at
      stage.add(a.root)
      a.root.position.set(x, y, z)
      for (let i = 0; i < 40; i++) a.animate(i / 60, 1 / 60, 'sit', 0, seat.yaw, seat.pose, seat.reach)
      cam.position.set(x + 1.85, 1.2, z + 0.1)
      cam.lookAt(x + 0.04, 0.77, z + 0.21)
      const old = r.toneMappingExposure
      r.toneMappingExposure = 1.02
      r.render(stage, cam)
      const canvas = document.createElement('canvas')
      canvas.width = 960
      canvas.height = 540
      canvas.getContext('2d').drawImage(r.domElement, 0, 0, 960, 540)
      r.toneMappingExposure = old
      a.dispose()
      room.dispose()
      return canvas.toDataURL().split(',')[1]
    }, body)
    seated.push(Buffer.from(classroom, 'base64'))
    const actions = await page.evaluate(async (body) => {
      const { Avatar } = await import('/src/avatar.ts')
      const { sourceOutfit } = await import('/src/avatar/profile.ts')
      const { renderer: r, scene, camera, avatar } = editor
      scene.remove(avatar.root)
      const shots = []
      for (const action of ['wave', 'chair', 'desk', 'laptop']) {
        const a = new Avatar({ ...sourceOutfit, name: body, body }, true)
        scene.add(a.root)
        if (action === 'wave') a.emoteNow('wave', 0)
        else a.root.position.y = 0.245
        for (let i = 0; i < 40; i++)
          a.animate(i / 60, 1 / 60, action === 'wave' ? 'idle' : 'sit', 0, action === 'wave' ? 0.33 : 1.1, action)
        if (a.poseKey !== (action === 'wave' ? 'wave' : 'sit' + action[0].toUpperCase() + action.slice(1)))
          throw Error(action)
        r.render(scene, camera)
        shots.push(r.domElement.toDataURL().split(',')[1])
        a.dispose()
      }
      scene.add(avatar.root)
      return shots
    }, body)
    poses.push(...actions.map((s) => Buffer.from(s, 'base64')))
  }
  await sheet('editor', editor)
  await sheet('game', game)
  await sheet('poses', poses)
  await sheet('source', ref)
  await sheet('seated', seated, 2)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await app.close()
}
