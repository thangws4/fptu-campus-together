import { access } from 'node:fs/promises'
import { chromium } from 'playwright'

export async function launchChrome() {
  let executablePath = process.env.CHROME_PATH
  if (!executablePath) {
    try { await access('/usr/bin/google-chrome'); executablePath = '/usr/bin/google-chrome' } catch { /* Use the installed Playwright browser. */ }
  }
  const common = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows']
  const override = process.env.CHROME_FLAGS?.match(/\S+/g)
  const accelerated = process.platform === 'linux' && (process.env.DISPLAY || process.env.WAYLAND_DISPLAY)
    ? ['--use-angle=gl', `--ozone-platform=${process.env.DISPLAY ? 'x11' : 'wayland'}`] : []
  for (const extra of override ? [override] : accelerated.length ? [accelerated, ['--use-angle=swiftshader']] : [[], ['--use-angle=swiftshader']]) {
    const browser = await chromium.launch({ executablePath, headless: !process.env.HEADED, args: [...common, ...extra] })
    const probe = await browser.newPage()
    const gpu = await probe.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      const api = gl?.getExtension('WEBGL_debug_renderer_info')
      return gl && (api ? gl.getParameter(api.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    })
    await probe.close()
    if (gpu) return browser
    await browser.close()
  }
  throw new Error('Chromium không khởi tạo được WebGL 2')
}
