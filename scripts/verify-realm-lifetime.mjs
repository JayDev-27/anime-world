/* global console, process, window */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

// Check actual collectability on the dev build. Avoid CDP handles to canvas
// nodes, which can themselves retain the renderer during a leak test.
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 600 },
    reducedMotion: 'reduce',
  })
  await page.routeWebSocket('**/*', () => {})
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/src/shared/realm-life.js*', async (route) => {
    const response = await route.fetch()
    const source = await response.text()
    const body = source.replace(
      'renderer.setAnimationLoop(null)',
      `
    window.abandoned??=[]
    window.abandoned.push(new WeakRef(renderer))
    renderer.setAnimationLoop(null)`,
    )
    await route.fulfill({ response, body })
  })
  const cdp = await page.context().newCDPSession(page)
  await page.goto(
    (process.env.VALLEY || 'http://localhost:5247/') + '?play=1&gate=leaf&traveler=male',
  )
  const lap = ['leaf', 'water', 'sand', 'swordsmith', 'clover', 'enies']
  const stops = [...lap, ...lap, 'leaf']
  const first = new Map()
  for (const [i, key] of stops.entries()) {
    await page.waitForURL((u) => u.searchParams.get('gate') === key, { waitUntil: 'commit' })
    await page.locator('#companion-toggle').waitFor()
    await page.waitForSelector('#crossing-veil', { state: 'detached' })
    // The portal is behind the traveler, so walk back to it.
    await page.waitForTimeout(900)
    await page.keyboard.down('s')
    await page.waitForSelector('#waygate[data-gate="' + key + '"]:visible')
    await page.keyboard.up('s')
    if (key === 'leaf') await page.keyboard.press('BracketRight')
    await page.waitForTimeout(450)
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = await cdp.send('Runtime.getHeapUsage')
    const retained = await page.evaluate(() => window.abandoned?.map((r) => !!r.deref()) ?? [])
    console.log(
      key,
      Math.round(heap.usedSize / 1e6),
      'MB heap',
      Math.round(heap.backingStorageSize / 1e6),
      'MB backing',
      retained.filter(Boolean).length,
      'retained',
    )
    assert.equal(retained.length, i)
    // The renderer can be freed while a forgotten list still holds the scene.
    const backing = heap.backingStorageSize / 1e6
    if (first.has(key))
      assert.ok(backing < first.get(key) + 200, key + ' keeps ' + Math.round(backing) + ' MB')
    else first.set(key, backing)
    if (i === stops.length - 1)
      assert.ok(!retained.some(Boolean), 'Renderer retained after repeated trips')
    else await page.keyboard.press('Enter')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
