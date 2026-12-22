import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer } from 'vite'
import { launchChrome } from './chrome.mjs'

const [, , output, referenceFile, mode] = process.argv
const volumes = mode === '--volumes' || mode === '--iou'
assert(output && referenceFile, 'Usage: node tools/capture-avatar-hair.mjs DIR BLENDER-HAIR-PROFILES.json [--volumes]')
const out = resolve(output), reference = JSON.parse(await readFile(referenceFile, 'utf8'))
const path = '/models/avatar-campus.glb'
const hash = data => createHash('sha256').update(data).digest('hex')
const model = await readFile(process.env.AVATAR_HAIR_BASELINE ?? `public${path}`)
const disk = hash(model)
await mkdir(out, { recursive: true })
const server = await createServer({ server: {
  host: '127.0.0.1', port: Number(process.env.AVATAR_HAIR_PORT ?? 5391), strictPort: true, watch: null, hmr: false,
}, cacheDir: `node_modules/.vite/avatar-hair-check-${process.env.AVATAR_HAIR_PORT ?? 5391}`, plugins: [{
  name: 'wardrobe-hair-photo', enforce: 'pre',
  configureServer(vite) {
    if (!process.env.AVATAR_HAIR_BASELINE) return
    vite.middlewares.use((req, res, next) => {
      if (req.url !== path) return next()
      res.setHeader('Content-Type', 'model/gltf-binary')
      res.end(model)
    })
  },
  transform(code, id) {
    if (!id.endsWith('/src/avatar/editor.ts')) return
    const anchor = 'this.renderer!.render(this.scene!, this.camera!)'
    assert(code.includes(anchor), 'Wardrobe render hook moved')
    // Read the same camera and skinned meshes that painted the screenshot.
    // This hook is served only by the standalone capture server.
    return code.replace(anchor, `${anchor}
    Reflect.get(globalThis, '__wardrobePhoto')?.(avatar.model, this.camera!)`)
  },
}] })
let browser
try {
  await server.listen()
  browser = await launchChrome()
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const requested = page.waitForResponse(res => new URL(res.url()).pathname === path && res.status() === 200)
  await page.goto(server.resolvedUrls.local[0] + '?time=12:00')
  const response = await requested
  assert.equal(hash(await response.body()), disk, 'Editor did not load the on-disk production GLB')
  const results = []
  const rotate = 'Xoay sang phải'
  const twoFrames = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const volumeFrame = style => page.evaluate(({ style, earUV, shellTag }) => {
    const { model, camera } = globalThis.__wardrobeFrame
    const points = [], exemptions = [], shell = []
    let total = 0, wrong = 0, basis = 0
    const project = p => {
      p.project(camera)
      return [(p.x + 1) / 2, (1 - p.y) / 2]
    }
    const center = project(model.position.clone().set(.012*1.08,.804+(1.251-1.015)*.8,.049*.99).applyMatrix4(model.matrixWorld))
    const lower = project(model.position.clone().set(.012*1.08,.897,.049*.99).applyMatrix4(model.matrixWorld))
    model.traverseVisible(mesh => {
      if (!mesh.isSkinnedMesh) return
      const { position, uv, avatarStyle, skinIndex, skinWeight } = mesh.geometry.attributes
      if (!position || !avatarStyle || !uv || !mesh.geometry.index) return
      const q=model.position.clone()
      const {width,height}=mesh.material.map.image
      const headU=516/width, headV=1-516/height
      const scalp = [], hair = []
      for (let i=0; i<position.count; i++) {
        const u=uv.getX(i), v=uv.getY(i), tag=Math.round(avatarStyle.getX(i)*16)
        if (u<headU && v>headV && tag===11 &&
            (Math.abs(u-earUV[0])>.0001 || Math.abs(v-(1-earUV[1]))>.0001))
          scalp.push(project(mesh.localToWorld(mesh.getVertexPosition(i,q))))
        if (tag===12) hair.push(i)
      }
      if (scalp.length>60) points.push(...scalp)
      if (hair.length<20 || scalp.length>0) return
      const axes = mesh.matrix.elements
      basis = Math.max(Math.abs(axes[1]),Math.abs(axes[2]),Math.abs(axes[4]),Math.abs(axes[6]),Math.abs(axes[8]),Math.abs(axes[9]))
      const frontVertices = new Map(), baseVertices = new Map()
      for (let i=0; i<position.count; i++) {
        total++
        for (let k=0; k<4; k++) {
          const w=skinWeight.getComponent(i,k)
          if (w>.00001 && mesh.skeleton.bones[skinIndex.getComponent(i,k)].name!=='Head') wrong++
        }
        const p=mesh.localToWorld(mesh.getVertexPosition(i,q))
        if (shellTag!=null) {
          if (Math.round(avatarStyle.getX(i)*16)===12 && Math.abs(avatarStyle.getY(i)-(1-shellTag))<.001)
            baseVertices.set(i,project(p))
        } else {
          const local=model.worldToLocal(p.clone())
          if ((local.z>.104 && local.y>1.08) || (style==='spiky' && local.z>.020 && local.y>1.221))
            frontVertices.set(i,project(p))
        }
      }
      const index=mesh.geometry.index
      for (let j=0; j<index.count; j+=3) {
        const front=[0,1,2].map(i=>frontVertices.get(index.getX(j+i)))
        if (front.every(Boolean)) exemptions.push(front)
        const base=[0,1,2].map(i=>baseVertices.get(index.getX(j+i)))
        if (base.every(Boolean)) shell.push(base)
      }
    })
    if (!points.length || !total || (shellTag!=null && !shell.length))
      throw Error('Missing skinned head, hair or base shell for the silhouette capture')
    return { points, shell, exemptions, center, lower, total, wrong, basis }
  }, { style, earUV:reference.earUV, shellTag:reference.shellTag })
  for (const body of ['femme']) {
    await page.locator('.profile-button').click()
    await page.getByRole('radio', { name: 'Nữ', exact: true }).check()
    const stage = page.locator('.wardrobe-preview-stage'), preview = page.locator('.wardrobe-preview'), canvas = stage.locator('canvas')
    await canvas.waitFor()
    const box = await canvas.boundingBox()
    const x = box.x + box.width / 2, y = box.y + box.height / 2
    // The editor starts 0.26 rad off center. Center with its real drag control,
    // then use two ordinary 45-degree button presses for either profile.
    {
      await page.mouse.move(x, y); await page.mouse.down()
      await page.mouse.move(x + .26 / .014, y); await page.mouse.up()
    }
    await page.evaluate(() => {
      globalThis.__wardrobePhoto = (model, camera) => { globalThis.__wardrobeFrame = { model, camera } }
    })
    let turn=0
    const button=page.getByRole('button',{name:rotate})
    const reverse=page.getByRole('button',{name:'Xoay sang trái'})
    for (const angle of mode==='--iou' ? [0,90,180] : volumes ? [0,90,135,180,225,270] : [90,270]) {
      const side=angle<=180 ? 'right' : 'left'
      if (volumes) {
        for (let i=turn; i<angle; i+=45) await button.click()
        turn=angle
      } else {
        const control=side==='right' ? button : reverse
        await control.click(); await control.click()
      }
      await twoFrames()
      const landmarks = volumes ? null : await page.evaluate(({ marks, earUV, side }) => {
        const { model, camera } = globalThis.__wardrobeFrame
        const projected = p => {
          p.project(camera)
          return [(p.x + 1) / 2, (1 - p.y) / 2]
        }
        const result = Object.fromEntries(Object.entries(marks).map(([id, p]) =>
          [id, projected(model.position.clone().set(...p).applyMatrix4(model.matrixWorld))]))
        const ear = []
        model.traverseVisible(mesh => {
          if (!mesh.isSkinnedMesh) return
          const { position, uv } = mesh.geometry.attributes
          if (!position || !uv) return
          const point = model.position.clone()
          for (let i=0; i<position.count; i++) {
            if ((side === 'right' ? position.getX(i)>=0 : position.getX(i)<=0) ||
                Math.abs(uv.getX(i)-earUV[0])>.0001 || Math.abs(uv.getY(i)-(1-earUV[1]))>.0001) continue
            ear.push(projected(mesh.localToWorld(mesh.getVertexPosition(i, point))))
          }
        })
        if (!ear.length) throw Error('Could not locate the drawn ear in the exported mesh')
        result.earTop = ear.reduce((a,b)=>a[1]<b[1] ? a : b)
        return result
      }, {marks: reference.world[side], earUV: reference.earUV, side})
      const color = page.locator('input[name="hair"]')
      const neutral='#583b36'
      if (!volumes) {
        await page.locator('label.wardrobe-choice:has(input[name="hairStyle"][value="short"])').click()
        await color.fill(neutral); await twoFrames()
        await preview.screenshot({ path: resolve(out, `editor-${body}-${side}.png`) })
      }
      for (const style of reference.styles) {
        await page.locator(`label.wardrobe-choice:has(input[name="hairStyle"][value="${style}"])`).click()
        const stem=`editor-${body}-${style}-${volumes ? angle : side}`
        if (mode==='--volumes') {
          await color.fill(neutral); await twoFrames()
          await canvas.screenshot({path:resolve(out,stem+'.png')})
        }
        await color.fill('#1586ae'); await twoFrames()
        const file=stem+'-mask.png'
        await canvas.screenshot({ path: resolve(out, file) })
        if (volumes) results.push({path:file,photo:stem+'.png',body,angle,style,...await volumeFrame(style)})
        else results.push({path:file,body,side,style,landmarks})
      }
      if (!volumes) {
        const undo=side==='right' ? reverse : button
        await undo.click(); await undo.click()
      }
    }
    if (volumes)
      for (let i=turn; i<360; i+=45) await button.click()
    await page.keyboard.press('Escape')
  }
  await writeFile(resolve(out,volumes ? 'editor-hair-volumes.json' : 'editor-hair-profiles.json'), JSON.stringify({ hash: disk, url: response.url(), results }))
  console.log(`${response.url()} · SHA-256 ${disk} · ${results.length} screenshots`)
} finally {
  await browser?.close()
  await server.close()
}
