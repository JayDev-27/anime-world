/* global window,URL,console */
import process from 'node:process'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
import { emerge } from '../src/shared/emerge.js'
import { shrine } from '../src/world/demon-slayer/maps/shrine.js'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  p.setDefaultTimeout(15000)
  const errors = []
  p.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  p.on('framenavigated', (f) => console.log(f.url()))
  await p.route(/gate=clover/, (r) => r.fulfill({ body: 'destination', contentType: 'text/html' }))
  for (const time of ['day', 'night']) {
    await p.goto(
      (process.env.VALLEY || 'http://localhost:5247/') +
        '?realm=demon-slayer&gate=swordsmith&traveler=female&time=' +
        time,
    )
    // The traveler walks out of the portal, so go back to it first.
    await p.waitForFunction(() => !!window.valleyStats)
    const bar = p.locator('#waygate[data-gate=swordsmith][data-target=clover]')
    const { x, z, yaw } = await p.evaluate(() => window.valleyStats())
    console.log(time, x, z, yaw)
    const out = emerge(shrine)
    assert.ok(Math.hypot(x - out.x, z - out.z) < 0.05 && Math.abs(yaw - out.yaw) < 0.01)
    await p.waitForTimeout(1500)
    await p.keyboard.down('s')
    await bar.waitFor()
    await p.keyboard.up('s')
    await p.keyboard.press('BracketRight')
    await p.locator('#waygate[data-target=enies]').waitFor()
    await p.keyboard.press('BracketLeft')
    await p.keyboard.press('m')
    await bar.waitFor({ state: 'hidden' })
    await p.keyboard.press('Escape')
    await bar.waitFor()
    await p.waitForTimeout(1350)
    if (time === 'day') {
      await p.keyboard.down('w')
      await p.waitForFunction(() => window.valleyStats().x > -28)
      await p.keyboard.up('w')
      await bar.waitFor({ state: 'hidden' })
      await p.keyboard.down('s')
      await p.waitForSelector('#crossing-veil', { state: 'attached' })
      await p.keyboard.up('s')
    } else await p.keyboard.press('Enter')
    await p.waitForURL(/gate=clover/)
    assert.equal(new URL(p.url()).searchParams.get('traveler'), 'female')
    console.log(p.url())
  }
  await p.goto(
    (process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=village',
  )
  await p.waitForFunction(() => window.valleyStats?.().z === 38)
  await p.keyboard.press('m')
  const map = p.locator('#ridge-atlas')
  await map.waitFor()
  assert.equal(await p.locator('[data-pin]').count(), 24)
  assert.match(await p.innerText('.here'), /Swordsmith Village/)
  await p.locator('[data-pin=shrine]').click()
  assert.equal(await p.innerText('.backtrack'), 'Show my location')
  await p.locator('.backtrack').click()
  assert.equal(await p.locator('[data-pin=village]').getAttribute('aria-pressed'), 'true')
  await p.locator('[data-pin=shrine]').click()
  await p.locator('.go').click()
  await p.waitForFunction(() => window.valleyStats().z === 148)
  await p.locator('#explorer .map').click()
  await p.locator('.backtrack').click()
  await p.waitForFunction(() => window.valleyStats().z === 38)
  await p.keyboard.press('m')
  await p.keyboard.press('Escape')
  await map.waitFor({ state: 'hidden' })
  assert.equal(await p.locator('#preferences[open]').count(), 0)
  await p.keyboard.press('Escape')
  await p.locator('#preferences[open]').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('#preferences[open]').waitFor({ state: 'hidden' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('#explorer .map').click()
  await map.waitFor()
  assert.ok(
    await p
      .locator('.folio')
      .evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1),
  )
  await p.locator('[data-stop=summit]').click()
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.valleyStats().z >= 147.9)
  await p.keyboard.up('w')
  await p.keyboard.down('d')
  await p.keyboard.down('Shift')
  await p.locator('#waygate').waitFor({ timeout: 30000 })
  await p.keyboard.up('d')
  await p.keyboard.up('Shift')
  console.log('Hiked from summit', await p.evaluate(() => window.valleyStats().x))
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
