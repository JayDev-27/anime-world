/* global console */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const cdp = await page.context().newCDPSession(page)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('http://localhost:5194/?realm=sand')
  await page.waitForSelector('body > canvas')
  const key = (code) => page.keyboard.press(code)
  for (let lap = 1; lap <= 12; lap++) {
    for (const stop of ['1', '3', '5', '2']) {
      await key('m')
      await key(stop)
      await page.waitForTimeout(160)
    }
    await page.getByText(/Speak with Sentry/).waitFor()
    if (lap % 3 === 0) {
      const before = await cdp.send('Runtime.getHeapUsage')
      await cdp.send('HeapProfiler.collectGarbage')
      const after = await cdp.send('Runtime.getHeapUsage')
      const dom = await cdp.send('Memory.getDOMCounters')
      console.log(lap, before.usedSize, after.usedSize, dom.nodes, dom.jsEventListeners)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
