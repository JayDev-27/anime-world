/* global window,console */
import process from 'node:process'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 1350, height: 788 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=wind')
  await p.waitForSelector('#spar:visible')
  await p.click('#spar')
  await p.mouse.move(600, 390)
  await p.mouse.down()
  await p.mouse.move(710, 365, { steps: 12 })
  await p.mouse.up()
  await p.waitForFunction(() => window.valleyStats().duel?.done, null, { timeout: 18000 })
  assert.equal(await p.evaluate(() => window.valleyStats().duel.hits), 3)
  await p.keyboard.press('b')
  await p.waitForFunction(() => !window.valleyStats().duel)
  console.log('Loss and cancellation passed')
  await p.click('#storm')
  await p.waitForTimeout(2400)
  for (const [name, x, z, a] of [
    ['rain', 40, 18, 1.28],
    ['cloud', 48, -179, 0.22],
    ['gate', 48, -186, -0.22],
    ['lights', 48, -172, 3.08],
    ['stream', 25.6, 17, -1.08],
  ]) {
    await p.evaluate((a) => window.valleyPose(...a), [x, z, a])
    if (name === 'gate') {
      await p.click('#light')
      await p.waitForTimeout(2700)
    }
    await p.waitForFunction(() => !window.valleyStats().pending)
    await p.waitForTimeout(250)
    await p.screenshot({ path: 'references/demon-slayer/weather-' + name + '.jpg', quality: 94 })
    console.log(name)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
