/* global document,localStorage,sessionStorage,performance,requestAnimationFrame */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import console from 'node:console'
import { env } from 'node:process'
import { mkdir } from 'node:fs/promises'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--enable-precise-memory-info'],
})
const result = { browser: browser.version(), samples: [] }
try {
  if (env.SHOTS) await mkdir(env.SHOTS, { recursive: true })
  const p = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180))
  })
  const order = (env.STEPS || 'witness,titan-5,request-0,plead,duel').split(',')
  await p.addInitScript((first) => {
    sessionStorage.setItem('aw:opening', '1')
    localStorage.setItem(
      'aw:arrival:male',
      JSON.stringify({ version: 2, step: sessionStorage.getItem('check') || first }),
    )
  }, order[0])
  for (const step of order) {
    await p.goto(url)
    await p.click('#enter')
    await p.waitForSelector('#mission[data-step="' + step + '"]')
    await p.waitForTimeout(step === 'duel' ? 350 : 1200)
    if (!env.SHOTS_ONLY) {
      const stats = await p.evaluate(async () => {
        const gl = document.querySelector('body > canvas').getContext('webgl2')
        const ext = gl.getExtension('WEBGL_debug_renderer_info')
        const times = []
        let since = await new Promise(requestAnimationFrame)
        for (let n = 0; n < 150; n++) {
          const t = await new Promise(requestAnimationFrame)
          times.push(t - since)
          since = t
        }
        times.sort((a, b) => a - b)
        const ms = (q) => +times[Math.ceil(150 * q) - 1].toFixed(2)
        return {
          gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          width: gl.drawingBufferWidth,
          height: gl.drawingBufferHeight,
          median: ms(0.5),
          p95: ms(0.95),
          max: ms(1),
          fps: +(150000 / times.reduce((a, b) => a + b)).toFixed(1),
          heap: performance.memory.usedJSHeapSize,
        }
      })
      result.samples.push({ step, ...stats })
      console.error(step, stats.fps)
    }
    if (env.SHOTS) await p.screenshot({ path: env.SHOTS + '/' + step + '.jpg', quality: 88 })

    await p.evaluate(
      (next) => sessionStorage.setItem('check', next),
      order[order.indexOf(step) + 1] || 'witness',
    )
  }
  if (errors.length) throw new Error(errors.join('\n'))
  console.log(JSON.stringify(result, null, 2))
} finally {
  await browser.close()
  await server?.close()
}
