/* global document,sessionStorage,localStorage,requestAnimationFrame,performance */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import console from 'node:console'
import { env } from 'node:process'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--enable-precise-memory-info'],
})
try {
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } })
  p.on('pageerror', (e) => console.error(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 360))
  })
  await p.addInitScript(() => {
    localStorage.setItem('aw:arrival:male', JSON.stringify({ version: 1, step: 'plead' }))
    sessionStorage.setItem('aw:opening', '1')
  })
  const out = { browser: b.version(), samples: [] }
  for (let i = 0; i < 2; i++) {
    await p.goto(url)
    await p.click('#enter')
    await p.waitForSelector('#mission[data-step=plead]')
    await p.waitForTimeout(1000)
    await p.keyboard.press('e')
    await p.waitForSelector('#mission[data-step=leap]')
    await p.waitForTimeout(1100)
    await p.keyboard.press('Space')
    out.samples.push(
      await p.evaluate(async () => {
        const gl = document.querySelector('body > canvas').getContext('webgl2'),
          ext = gl.getExtension('WEBGL_debug_renderer_info')
        const a = []
        let t0 = await new Promise(requestAnimationFrame)
        while (document.getElementById('mission').classList.contains('impact') && a.length < 500) {
          const t = await new Promise(requestAnimationFrame)
          a.push(t - t0)
          t0 = t
        }
        if (!a.length) throw new Error('Missed the impact window')
        a.sort((x, y) => x - y)
        const ms = (q) => +a[Math.ceil(a.length * q) - 1].toFixed(2)
        return {
          gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          frames: a.length,
          median: ms(0.5),
          p95: ms(0.95),
          max: ms(1),
          heap: performance.memory.usedJSHeapSize,
          width: gl.drawingBufferWidth,
          height: gl.drawingBufferHeight,
        }
      }),
    )
    await p.waitForSelector('#mission[data-step=approach]')
  }
  console.log(JSON.stringify(out, null, 2))
} finally {
  await b.close()
  await server?.close()
}
