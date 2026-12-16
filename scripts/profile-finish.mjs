/* global document, sessionStorage, localStorage, requestAnimationFrame, performance */
// 1440p frame times and matched captures for each graphics preset.
// node scripts/profile-finish.mjs [--dist dir] [--label name] [--capture] [--presets low,high]
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import { argv } from 'node:process'

const option = (name, fallback) => {
  const i = argv.indexOf('--' + name)
  return i > 0 ? argv[i + 1] : fallback
}
const label = option('label', 'after')
const presets = option('presets', 'high').split(',')
const steps = option('steps', 'skyline,market,shop,plaza,gate').split(',')
const trips = Number(option('trips', 2))
// Extra stored values, for isolating the cost of one option.
const extra = JSON.parse(option('values', '{}'))
const dir = 'docs/captures/finish/'
const server = await preview({
  preview: { host: '127.0.0.1', port: 0 },
  build: { outDir: option('dist', 'dist') },
})
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--enable-precise-memory-info'],
})
await mkdir(dir, { recursive: true })
const results = []
try {
  for (const quality of presets) {
    const p = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e))
    await p.addInitScript(
      ([quality, extra]) => {
        sessionStorage.setItem('aw:opening', '1')
        localStorage.setItem(
          'aw:preferences:2',
          JSON.stringify({ version: 2, values: { quality, grain: false, ...extra } }),
        )
      },
      [quality, extra],
    )
    for (let trip = 1; trip <= trips; trip++)
      for (const step of steps) {
        await p.goto(url + '?play&clean&view=' + step)
        await p.waitForSelector('#launch', { state: 'detached' })
        await p.waitForTimeout(1600)
        if (step === 'market') await p.keyboard.down('w')
        const sample = await p.evaluate(async () => {
          const c = document.querySelector('body > canvas'),
            gl = c.getContext('webgl2'),
            ext = gl.getExtension('WEBGL_debug_renderer_info')
          const points = []
          for (let i = 0; i < 91; i++) points.push(await new Promise(requestAnimationFrame))
          const a = points
            .slice(1)
            .map((v, i) => v - points[i])
            .sort((a, b) => a - b)
          return {
            medianMs: +a[45].toFixed(1),
            p95Ms: +a[85].toFixed(1),
            maxMs: +a[89].toFixed(1),
            heapMB: +(performance.memory.usedJSHeapSize / 2 ** 20).toFixed(1),
            gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          }
        })
        await p.keyboard.up('w')
        results.push({ label, quality, trip, step, ...sample })
        console.error(label, quality, trip, step, sample.medianMs, sample.p95Ms, sample.heapMB)
        if (trip === 1 && argv.includes('--capture'))
          await p.screenshot({ path: `${dir}${label}-${quality}-${step}.jpg`, quality: 85 })
      }
    if (errors.length) throw errors[0]
    await p.close()
  }
  const data = JSON.stringify({ browser: browser.version(), results }, null, 2)
  await writeFile(`${dir}${label}.json`, data + '\n')
} finally {
  await browser.close()
  await server.close()
}
