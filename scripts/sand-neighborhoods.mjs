/* global console */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { annexes } from '../src/world/naruto/maps/sand/route.js'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 810 } })
const key = (k) => p.keyboard.press(k)
const errors = []
const shot = (name) =>
  p.screenshot({ path: 'docs/captures/sand/' + name + '.jpg' })
try {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto('http://localhost:5194/?realm=sand')
  await p.waitForSelector('body > canvas')
  for (const [index, a] of annexes.entries()) {
    const name = a.venue.name
    await key('m')
    await key('d')
    const row = p.locator('#destinations button').filter({ hasText: name })
    await row.click()
    await p.locator('#atlas').waitFor({ state: 'hidden' })
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    const inside = p.getByText(new RegExp('^' + name + ' +·'))
    await inside.waitFor({ timeout: 6500 })
    await p.waitForTimeout(55)
    await p.keyboard.up('w')
    await p.keyboard.up('Shift')
    if ([0, 4, 9, 12, 13, 19].includes(index)) await shot('house-' + index)
    if (index === annexes.length - 1) await key('c')
    await p.keyboard.down('s')
    await inside.waitFor({ state: 'hidden', timeout: 6000 })
    await p.keyboard.up('s')
    console.log(name)
  }
  await p.reload()
  await p.waitForSelector('body > canvas')
  await key('m')
  await key('d')
  await p
    .locator('#destinations')
    .getByText(/◆.*Briefing Hall/)
    .waitFor({ timeout: 3000 })
  await key('m')
  await key('j')
  await p.getByText(/^Afternoon/).waitFor()
  await key('m')
  await key('d')
  await p
    .locator('#destinations button')
    .filter({ hasText: 'Water Merchant' })
    .click()
  await p.keyboard.down('w')
  await p.getByText(/Buy dates/).waitFor({ timeout: 5000 })
  await p.keyboard.up('w')
  await shot('merchant')
  await key('e')
  await p.getByText(/Two coins/).waitFor()
  await key('j')
  await key('j')
  await p.getByText(/^Water Merchant +· +Night/).waitFor({ timeout: 4000 })
  assert.equal(await p.getByText(/Buy dates/).count(), 0)
  await shot('after-hours')
  assert.deepEqual(errors, [])
  console.log('34 doors, checkpoint, sale and closing passed')
} catch (e) {
  await shot('neighborhood-debug')
  throw e
} finally {
  await browser.close()
}
