import assert from 'node:assert/strict'
import { argv } from 'node:process'
import console from 'node:console'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { buildings } from '../src/world/naruto/maps/city.js'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const key = k => page.keyboard.press(k)
  const shot = async name => {
    if (argv.includes('--capture')) {
      await page.waitForTimeout(950)
      await page.screenshot({ path: 'docs/captures/roof-clearance/' + name + '.jpg', quality: 90 })
    }
  }
  await page.goto(server.resolvedUrls.local[0] + '?view=market')
  await page.waitForSelector('body > canvas')
  const settings = page.getByRole('button', { name: 'Settings', exact: true })
  await settings.click()
  await page.locator('#preferences[open]').waitFor()
  await key('Escape')
  await page.locator('#preferences').waitFor({ state: 'hidden' })
  await shot('street')
  await key('v')
  for (const id of ['hospital', 'ichiraku', 'tower', 'exam-tower']) {
    const name = buildings.find(a => a.id === id).name
    await key('m')
    await page.locator('#atlas [data-door="' + id + '"]').click()
    await page.waitForSelector('#leap:not([hidden])', { state: 'attached' })
    await key('q')
    await page.waitForSelector('#drop:not([hidden])', { state: 'attached', timeout: 8000 })
    assert.equal(await page.locator('#place').textContent(), name + ' · Roof')
    assert.equal(await page.locator('#mode').inputValue(), '0')
    await shot(id)
    await key('y')
    assert.equal(await page.locator('#mode').inputValue(), '1')
    await shot(id + '-active')
    await key('x')
    await page.locator('#action').getByText('Enter ' + name).waitFor({ timeout: 8000 })
    await key('0')
    await key('v')
    console.log(name, 'base, active form and return passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
