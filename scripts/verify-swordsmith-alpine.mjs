/* global window,console,requestAnimationFrame */
import process from 'node:process'
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { blocked } from '../src/world/demon-slayer/maps/route.js'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await page.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=orchard')
  await page.waitForFunction(() => window.valleyStats)
  for (const [name, x, z, yaw, drag] of [
    ['watershed', 48, -199.5, 1.19, -52],
    ['return', 47.8, -203.6, 3.02, 18],
    ['cedars', -112, -26, -1.34, -31],
    ['rapids', 35.8, 8.5, 2.79, 28],
    ['instructor', -8, -108, -1.43, 0],
    ['duel', -32, -132.77, 1.21, 14],
  ]) {
    assert.ok(!blocked(x, z), name)
    await page.evaluate((a) => window.valleyPose(...a), [x, z, yaw])
    await page.waitForFunction(() => !window.valleyStats().pending)
    if (drag) {
      await page.mouse.move(1260, 680)
      await page.mouse.down()
      await page.mouse.move(1260, 680 + drag, { steps: 6 })
      await page.mouse.up()
    }
    if (name === 'instructor') {
      await page.waitForSelector('#talk:visible', { timeout: 3000 })
      await page.keyboard.press('f')
      await page.waitForFunction(() => window.valleyStats().conversation)
    }
    if (name === 'duel') {
      await page.waitForSelector('#spar:visible')
      await page.keyboard.press('b')
    }
    await page.waitForTimeout(400)
    const stats = await page.evaluate(async () => {
      const frames = []
      let last = await new Promise(requestAnimationFrame)
      for (let i = 0; i < 90; i++) {
        const t = await new Promise(requestAnimationFrame)
        frames.push(t - last)
        last = t
      }
      frames.sort((a, b) => a - b)
      const { triangles, draws, swim, duel, conversation } = window.valleyStats()
      return {
        median: frames[45],
        p95: frames[85],
        max: frames[89],
        triangles,
        draws,
        swim,
        combat: duel?.phase,
        conversation,
      }
    })
    console.log(JSON.stringify({ name, ...stats }))
    await page.screenshot({ path: 'references/demon-slayer/alpine-' + name + '.jpg', quality: 94 })
    if (name === 'instructor') {
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => !window.valleyStats().conversation)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
