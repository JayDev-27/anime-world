/* global window,console */
import process from 'node:process'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 1516, height: 870 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  p.setDefaultTimeout(15000)
  const snap = async (n) =>
    p.screenshot({ path: 'references/demon-slayer/action-' + n + '.jpg', quality: 93 })
  const stats = () => p.evaluate(() => window.valleyStats())
  const stop = async (id) => {
    await p.click('#explorer .map')
    await p.click('[data-stop="' + id + '"]')
    await p.waitForFunction(() => !window.valleyStats().pending)
  }
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=love')
  await p.waitForSelector('#spar:visible')
  await p.keyboard.press('b')
  for (let i = 0; i < 3; i++) {
    await p.waitForFunction(() => window.valleyStats().duel?.age > 1.06)
    await p.keyboard.press('k')
    await p.waitForFunction(() => window.valleyStats().duel?.stun > 0.55)
    await p.waitForTimeout(155)
    if (i === 1) await p.tap('#strike')
    else await p.mouse.click(758, 300)
    if (i === 2) await snap('cut')
    await p.waitForFunction((i) => window.valleyStats().duel?.wins > i, i)
  }
  console.log('duel', (await stats()).duel)
  assert.equal((await stats()).duel.hits, 0)
  await snap('won')
  await stop('shallows')
  assert.ok(!(await stats()).duel)
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.valleyStats().swim > 0.94)
  await snap('crawl')
  await p.keyboard.up('w')
  await p.waitForTimeout(550)
  await snap('float')
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.valleyStats().x > 41)
  assert.equal((await stats()).swim, 0)
  await p.keyboard.up('w')
  await p.keyboard.down('s')
  await p.waitForFunction(() => window.valleyStats().x < 26)
  await p.keyboard.up('s')
  console.log('Swam both ways')
  await p.keyboard.up('Shift')
  await p.evaluate(() => window.valleyPose(48, -120, 0))
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.valleyStats().z < -145)
  assert.ok((await stats()).sprint > 0.97)
  await snap('sprint')
  await p.waitForFunction(() => window.valleyStats().z < -184, null, { timeout: 18000 })
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await p.waitForTimeout(600)
  assert.ok((await stats()).sprint < 0.02)
  console.log('orchard', (await stats()).y)
  for (const [n, x, z, yaw] of [
    ['bark', 45.4, -162, 1.18],
    ['petals', 47, -153, 0.67],
    ['shore', 40, 13, 2.02],
    ['lookout', 48, -183, 3.06],
    ['students', -29, -85, 1.8],
  ]) {
    await p.evaluate((a) => window.valleyPose(...a), [x, z, yaw])
    await p.waitForTimeout(300)
    await snap(n)
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
