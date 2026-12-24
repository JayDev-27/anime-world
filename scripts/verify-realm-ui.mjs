/* global console,process,document,URL,innerWidth,innerHeight */
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
import { passageURL } from '../src/shared/realm-path.js'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const errors = []
const origin = process.env.VALLEY || 'http://localhost:5247/'
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
  page.setDefaultTimeout(15000)
  await page.routeWebSocket('**/*', () => {})
  page.on('pageerror', (e) => {
    console.log(e.stack.slice(0, 320))
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(0, 150))
    }
  })
  for (const [i, id] of [
    'leaf',
    'water',
    'swordsmith',
    'sand',
    'clover',
    'enies',
    'ocean',
    'castle',
  ].entries()) {
    const slot = i % 2 ? 'female' : 'male'
    await page.goto(new URL(passageURL(id, slot), origin).href)
    await page.waitForSelector('body > canvas:visible')
    await page.waitForSelector('#crossing-veil', { state: 'detached' })
    await page.waitForSelector(
      id === 'ocean' ? 'canvas[data-view=rescue]' : ':is(#hud, #explorer) .map:visible',
    )
    assert.equal(await page.evaluate(() => document.body.dataset.travelerModel), slot + '-v2')
    if (id === 'ocean')
      assert.equal(await page.evaluate(() => document.body.dataset.castawayModel), 'sailor-v2')
    const map = page.locator('dialog[open]:not(#preferences), #ridge-atlas:not([hidden])')
    await page.keyboard.press('m')
    await map.waitFor({ state: 'visible' })
    console.log(id, slot, await map.getAttribute('id'))
    if (process.env.CAPTURE === '1') {
      await page.waitForTimeout(350)
      await page.screenshot({ path: 'references/map-' + id + '.jpg', quality: 87 })
    }
    await page.keyboard.press('Escape')
    await map.waitFor({ state: 'hidden' })
    assert.equal(await page.locator('#preferences').isVisible(), false)
    await page.locator('#preferences-toggle').click()
    await page.waitForSelector('#preferences[open]')
    await page.waitForTimeout(320)
    const checkPanel = async () => {
      const dimensions = await page.evaluate(() => {
        const rect = (selector) =>
          document.querySelector('#preferences ' + selector).getBoundingClientRect()
        const panel = rect('.rows'),
          header = rect('header'),
          footer = rect('footer'),
          tabs = rect('.tabs')
        return [
          panel.top >= header.bottom - 1,
          panel.bottom <= footer.top + 1,
          panel.height > 30,
          panel.left >= tabs.right - 1 || panel.top >= tabs.bottom - 1,
          footer.bottom <= innerHeight,
          header.right <= innerWidth,
        ]
      })
      assert.deepEqual(dimensions, [true, true, true, true, true, true])
    }
    await checkPanel()
    if (process.env.CAPTURE === '1' && i === 0)
      await page.screenshot({ path: 'references/field-settings.jpg', quality: 87 })
    for (const tab of ['graphics', 'display', 'interface', 'controls', 'audio']) {
      await page.click('#tab-' + tab)
      await page.waitForSelector('#preferences .row[data-group="' + tab + '"]:visible')
      await checkPanel()
    }
    await page.keyboard.press('e')
    assert.equal(await page.getAttribute('#tab-graphics', 'aria-selected'), 'true')
    if (i === 0 || id === 'swordsmith') {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.waitForTimeout(250)
      await checkPanel()
      await page.setViewportSize({ width: 1200, height: 800 })
    }
    await page.click('#preferences .done')
    await page.waitForSelector('#preferences', { state: 'hidden' })
    await page.keyboard.press('Escape')
    await page.waitForSelector('#preferences[open]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#preferences', { state: 'hidden' })
    console.log('settings passed', id)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
