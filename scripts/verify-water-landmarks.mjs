/* global document, console, process, requestAnimationFrame, performance */
import { chromium } from './chrome.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const before = process.argv.includes('--before')
const dir = 'references/sea/landmarks/' + (before ? 'before' : 'after')
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-gpu'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  const report = { browser: browser.version(), errors, shots: [] }
  if (before)
    await p.route('**/one-piece/maps/route.js*', async (route) => {
      const response = await route.fetch()
      const body = (await response.text())
        .replace(
          /\{ name: 'East Canal',.*?\}/,
          "{name:'East Canal',x:80,z:-12,yaw:-Math.PI/2,pitch:0.23}",
        )
        .replace(
          /\{ name: 'Shipwright Street',.*?\}/,
          "{name:'Shipwright Street',x:-80,z:-12,yaw:Math.PI/2,pitch:0.23}",
        )
      await route.fulfill({ response, body })
    })
  // Ignore Vite live reloads from other active realm editors during the walk.
  await p.routeWebSocket(/.*/, () => {})
  await p.goto((process.env.SEA || 'http://127.0.0.1:5174/') + '?realm=water-seven')
  const c = p.locator('body>canvas[data-position]')
  await c.waitFor({ timeout: 45000 })
  async function shot(name) {
    await p.waitForTimeout(350)
    const r = await c.evaluate(async (canvas) => {
      const ts = []
      for (let i = 0; i < 31; i++) ts.push(await new Promise(requestAnimationFrame))
      const a = ts
        .slice(1)
        .map((t, i) => t - ts[i])
        .sort((a, b) => a - b)
      const { adapter, backend, position, inside, room } = canvas.dataset
      return {
        gpu: adapter || backend,
        position,
        inside,
        room,
        width: canvas.width,
        height: canvas.height,
        median: a[14],
        p95: a[28],
        max: a[29],
        stalls: a.filter((t) => t > 100).length,
        heap: performance.memory.usedJSHeapSize,
      }
    })
    console.log(name, r)
    report.shots.push({ name, ...r })
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 91, scale: 'css' })
    await writeFile(dir + '/report.json', JSON.stringify(report, null, 2))
  }
  for (const [name, id] of [
    [before ? 'East Canal' : 'Franky House', 526],
    ['Dock One', 523],
    [before ? 'Shipwright Street' : 'Iceburg’s Office', 525],
  ]) {
    await p.click('#route')
    await p.locator('#seaway aside').getByText(name, { exact: true }).click()
    await p.waitForFunction(
      (n) =>
        Math.abs(+document.querySelector('body>canvas').dataset.position.split(',')[0] - n) < 1,
      id === 523 ? -45 : id === 526 ? 80 : -80,
      { timeout: 4500 },
    )
    await shot(id + '-front')
    if (before && id !== 523) continue
    await p.keyboard.down('w')
    await p.waitForFunction(
      () => document.querySelector('#travel').textContent.includes('Enter'),
      null,
      { timeout: 12000 },
    )
    await p.keyboard.up('w')
    await shot(id + '-door')
    await p.click('#travel')
    await p.waitForFunction(
      (n) => document.querySelector('body>canvas').dataset.room === String(n),
      id,
      { timeout: 10000 },
    )
    await p.waitForTimeout(1350)
    await shot(id + '-room')
    if (!before) {
      await p.keyboard.press('t')
      await p.locator('.exchange').waitFor({ timeout: 2500 })
      await p.keyboard.press('1')
      await shot(id + '-work')
      await p.keyboard.press('Escape')
      await p.keyboard.down('d')
      await p.waitForFunction(
        () => +document.querySelector('body>canvas').dataset.inside.split(',')[0] > 2,
      )
      await p.keyboard.up('d')
      await p.keyboard.down('w')
      await p.waitForFunction(() =>
        document.querySelector('#travel').textContent.includes('Go upstairs'),
      )
      await p.keyboard.up('w')
      await p.keyboard.press('f')
      await p.waitForFunction(() =>
        document.querySelector('#seaway h1').textContent.includes('Upstairs'),
      )
      await shot(id + '-loft')
      await p.keyboard.press('f')
      await p.keyboard.down('w')
      await p.waitForFunction(() =>
        document.querySelector('#travel').textContent.includes('Leave building'),
      )
      await p.keyboard.up('w')
    }
    await p.click('#travel')
    await p.waitForFunction(() => document.querySelector('body>canvas').dataset.room === '')
    await shot(id + '-return')
    await p.waitForTimeout(900)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
