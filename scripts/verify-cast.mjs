/* global document,performance */
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import console from 'node:console'
import { argv } from 'node:process'
import { become, chromium, unlockParty } from './chrome.mjs'
import { preview } from 'vite'
import { cast } from '../src/world/naruto/character/shinobi.js'
import { duration } from '../src/world/naruto/character/roster.js'

const save = argv.includes('--capture')
const dir = 'docs/captures/motion'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
let browser
try {
  if (save) await mkdir(dir, { recursive: true })
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const errors = []
  const track = (p) => {
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
  }
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  track(page)
  await unlockParty(page)
  const key = (k) => page.keyboard.press(k)
  const wait = (t) => page.waitForTimeout(t)
  const shot = async (name, p = page) => {
    if (save) await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 91 })
  }
  const mode = page.locator('#mode')
  const slot = page.locator('#model-slot')
  const traveler = '-1'
  const tested = []
  await page.goto(url + '?play')
  await page.waitForSelector('body > canvas')
  await page.waitForFunction(() => document.querySelectorAll('#party img').length === 4)
  // Free roam starts as the traveler. Allies wait in the rail.
  assert.equal(await slot.inputValue(), traveler)
  await shot('arrival')
  for (const [i, hero] of cast.entries()) {
    await become(page, hero.id)
    assert.equal(await slot.inputValue(), String(i))
    assert.equal(await mode.inputValue(), '0')
    await key('n')
    await wait(400)
    await shot(hero.id + '-portrait')
    await key('b')
    await wait(360)
    await shot(hero.id)
    for (const [k, form] of hero.forms.entries()) {
      await key('y')
      await wait(930)
      assert.equal(await mode.inputValue(), String(k + 1))
      assert.equal(await page.locator('#power-button em').innerText(), form)
      assert.match(await page.locator('#power-button').getAttribute('class'), /charged/)
      await shot(hero.id + '-' + (k + 1))
      tested.push([hero.name, form])
    }
    await key('b')
  }
  console.log('Switched between all five models and all eight forms')
  await key('Space')
  await page.waitForSelector('#jump:disabled', { state: 'attached', timeout: 2200 })
  await become(page, 'naruto')
  assert.equal(await slot.inputValue(), '0')
  assert.equal(await mode.inputValue(), '0')
  await page.waitForSelector('#jump:enabled', { state: 'attached', timeout: 2800 })
  await key('q')
  await page.locator('#drop:not([hidden])').waitFor({ state: 'attached', timeout: 5200 })
  await become(page, 'sasuke')
  await key('y')
  await key('y')
  assert.equal(await mode.inputValue(), '2')
  // Simulate a background tab resuming on the roof during a free jump.
  await key('Space')
  await page.waitForSelector('#jump:disabled', { state: 'attached', timeout: 2000 })
  await page.evaluate((ms) => {
    const now = performance.now.bind(performance)
    performance.now = () => now() + ms
  }, duration + 1)
  await page.waitForFunction(() => document.querySelector('#mode').value === '0')
  assert.equal(await slot.inputValue(), '1')
  await page.locator('#drop:not([hidden])').waitFor({ state: 'attached', timeout: 3500 })
  await key('x')
  await page.locator('#jump:not([hidden])').waitFor({ state: 'attached', timeout: 5100 })
  await key('y')
  await page.reload()
  await page.locator('#party button').first().waitFor()
  assert.equal(await mode.inputValue(), '0')
  // A reload keeps whoever was playing.
  assert.equal(await slot.inputValue(), '1')
  await page.close()
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  track(phone)
  await unlockParty(phone)
  await phone.goto(url + '?hero=sakura&site=ichiraku&door')
  await phone.locator('#power-button').tap()
  assert.equal(await phone.locator('#mode').inputValue(), '1')
  await phone.locator('#action').tap()
  await phone.locator('#action').getByText('Leave Ichiraku Ramen').waitFor({ timeout: 5000 })
  await phone.locator('#party [data-slot=kakashi]').tap()
  await phone.waitForFunction(() => document.querySelector('#model-slot').value === '2')
  assert.equal(await phone.locator('#mode').inputValue(), '0')
  await phone.locator('#action').tap()
  await phone.locator('#action').getByText('Enter Ichiraku Ramen').waitFor({ timeout: 5500 })
  await phone.locator('#power-button').tap()
  await phone.waitForTimeout(1130)
  await shot('mobile', phone)
  await phone.setViewportSize({ width: 844, height: 390 })
  await phone.locator('#party [data-slot=sasuke]').tap()
  await phone.waitForFunction(() => document.querySelector('#model-slot').value === '1')
  await phone.locator('#power-button').tap()
  await phone.waitForTimeout(1030)
  await shot('handheld', phone)
  assert.deepEqual(errors, [])
  if (save)
    await writeFile(
      dir + '/cast.json',
      JSON.stringify(
        {
          browser: browser.version(),
          tested,
          airSwitch: true,
          roofExpiry: true,
          reload: true,
          touch: true,
          errors,
        },
        null,
        2,
      ) + '\n',
    )
  console.log('Passed midair switch, roof expiry, reload, touch forms and entering and exiting a room')
} finally {
  await browser?.close()
  await server.close()
}
