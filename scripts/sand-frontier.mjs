/* global document, requestAnimationFrame, performance */
import { chromium } from 'playwright-core'
import process from 'node:process'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.argv[2] || 'http://127.0.0.1:5218/'
const folder = process.argv[3] || 'references/sand-profile'
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1440 },
    deviceScaleFactor: 1,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-500))
  })
  await page.goto(base + '?realm=sand&stats')
  await page.locator('.sand-status').waitFor()
  const wait = (ms) => page.waitForTimeout(ms)
  const key = async (k, ms = 450) => {
    await page.keyboard.press(k)
    await wait(ms)
  }
  const snap = (name) =>
    page.screenshot({ path: folder + '/' + name + '.jpg', quality: 89 })
  const samples = []
  async function profile(name, count = 240) {
    const result = await page.evaluate(async (frames) => {
      const canvas = document.querySelector('body > canvas')
      const gl = canvas.getContext('webgl2')
      const gpu = gl.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
      )
      const values = []
      let last = await new Promise(requestAnimationFrame)
      for (let i = 0; i < frames; i++) {
        const now = await new Promise(requestAnimationFrame)
        values.push(now - last)
        last = now
      }
      values.sort((a, b) => a - b)
      const ms = (f) =>
        Math.round(100 * values[Math.ceil(frames * f) - 1]) / 100
      return {
        gpu,
        width: canvas.width,
        height: canvas.height,
        frames,
        median: ms(0.5),
        p95: ms(0.95),
        max: ms(1),
        over25: values.filter((n) => n > 25).length,
        heap: performance.memory.usedJSHeapSize,
        stats: JSON.parse(canvas.dataset.street),
      }
    }, count)
    samples.push({ name, ...result })
    process.stdout.write(JSON.stringify(samples.at(-1)) + '\n')
  }
  await wait(2000)
  await snap('arrival')
  await profile('arrival')
  await key('m')
  await key('3', 1600)
  await snap('market')
  await profile('market')
  await page.keyboard.down('w')
  await profile('walking')
  await page.keyboard.up('w')
  await snap('walk')
  await key('t')
  await key('t', 2000)
  await snap('storm')
  await profile('storm')
  await key('t', 2200)
  await key('k', 1000)
  await page.keyboard.down('b')
  await Promise.all([
    profile('duel'),
    (async () => {
      for (const k of ['1', '2', '3', '4']) await key(k, 850)
    })(),
  ])
  await page.keyboard.up('b')
  await snap('impact')
  await key('k')
  await profile('return', 90)
  await key('o', 1200)
  await snap('residence')
  await key('f', 850)
  await key('1', 900)
  await snap('approach')
  await key('2')
  await snap('pass')
  await key('0')
  await snap('skyline')
  await key('f')
  for (const n of ['2', '3', '1', '3']) {
    await key('m')
    await key(n)
  }
  await profile('backtracking')
  await writeFile(
    folder + '/profile.json',
    JSON.stringify({ browser: browser.version(), samples, errors }, null, 2) +
      '\n',
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
