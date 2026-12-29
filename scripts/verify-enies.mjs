/* global process, console */
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from './chrome.mjs'

const dir = 'references/sea/enies-night-train'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.setDefaultTimeout(150000)
  await page.goto((process.env.SEA || 'http://localhost:5220/') + '?realm=water-seven&time=night')
  await page.locator('#launch').waitFor({ state: 'detached' })
  await page.click('#route')
  await page.getByRole('button', { name: 'Blue Station', exact: true }).click()
  for (const [name, stop, phase] of [
    ['departure', 0, 'night'],
    ['judicial-pier', 1, 'day'],
    ['return', 0, 'night'],
  ]) {
    if (name !== 'departure') {
      await page.keyboard.press('f')
      await page.waitForSelector('body>canvas[data-view="train"]')
    }
    await page.waitForSelector(
      'body>canvas[data-view="street"][data-stop="' + stop + '"][data-light="' + phase + '"]',
    )
    await page.waitForTimeout(700)
    await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })
    console.log(name, phase)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
