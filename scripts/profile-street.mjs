/* global document, sessionStorage, requestAnimationFrame, performance */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import console from 'node:console'
import { writeFile } from 'node:fs/promises'
import { argv } from 'node:process'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
const dir = 'docs/captures/street/'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--enable-precise-memory-info'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 2560, height: 1440 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e))
  await p.addInitScript(() => sessionStorage.setItem('aw:opening', '1'))
  const samples = []
  for (let trip = 1; trip <= 2; trip++)
    for (const step of ['skyline', 'market', 'shop', 'gate', 'wake']) {
      await p.goto(url + (step === 'wake' ? '' : '?play&view=' + step))
      if (step === 'wake') await p.click('#enter')
      await p.waitForSelector('#launch', { state: 'detached' })
      await p.waitForTimeout(1350)
      if (step === 'market') await p.keyboard.down('w')
      const sample = await p.evaluate(async () => {
        const c = document.querySelector('body > canvas'),
          gl = c.getContext('webgl2'),
          ext = gl.getExtension('WEBGL_debug_renderer_info')
        const points = []
        for (let i = 0; i < 46; i++) points.push(await new Promise(requestAnimationFrame))
        const a = points
          .slice(1)
          .map((v, i) => v - points[i])
          .sort((a, b) => a - b)
        return {
          medianMs: +a[22].toFixed(1),
          p95Ms: +a[42].toFixed(1),
          maxMs: +a[44].toFixed(1),
          heap: performance.memory.usedJSHeapSize,
          gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        }
      })
      samples.push({ trip, step, ...sample })
      console.error(step, sample.medianMs, sample.p95Ms)
      await p.keyboard.up('w')
      if (trip === 1 && argv.includes('--capture'))
        await p.screenshot({ path: dir + 'after-' + step + '.jpg', quality: 83 })
    }
  if (errors.length) throw errors[0]
  const data = JSON.stringify({ browser: browser.version(), samples }, null, 2)
  if (argv.includes('--capture')) await writeFile(dir + 'after.json', data + '\n')
  else console.log(data)
} finally {
  await browser.close()
  await server.close()
}
