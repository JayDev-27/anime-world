/* global document, location */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { argv, env } from 'node:process'
import console from 'node:console'
import { preview } from 'vite'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const errors = []
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: env.CI ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--enable-gpu'],
  })
  for (const touch of [false, true]) {
    const viewport = touch ? { width: 390, height: 844 } : { width: 1600, height: 900 }
    const page = await browser.newPage({
      viewport,
      hasTouch: touch,
      reducedMotion: touch ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(90000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    const shot = async (name) => {
      if (argv.includes('--capture'))
        await page.screenshot({ path: 'docs/captures/launch/' + name + '.jpg', quality: 93 })
    }
    if (!touch) {
      // Hold the world request so fast connections can still exercise the loading UI.
      let release
      const gate = new Promise((resolve) => {
        release = resolve
      })
      await page.route('**/assets/main-*.js', async (route) => {
        await gate
        await route.continue()
      })
      await page.goto(url, { waitUntil: 'domcontentloaded' })
      await page.locator('#loading').waitFor()
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(960)
      await shot('loading')
      release()
    } else await page.goto(url)
    await page.locator('#enter').waitFor()
    const selected = page.locator('[role=radio][aria-checked=true]')
    assert.equal(await selected.innerText().then((s) => s.toLowerCase()), 'male')
    await page.keyboard.press('m')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    if (touch) {
      await page.locator('.female').tap()
      await shot('mobile')
      await page.setViewportSize({ width: 844, height: 390 })
      await page.waitForTimeout(150)
      await shot('landscape')
      await page.locator('#enter').tap()
    } else {
      await page.waitForTimeout(900)
      await shot('selection')
      await page.keyboard.press('ArrowRight')
      assert.match(await selected.getAttribute('class'), /female/)
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('Enter')
    }
    await page.locator('#launch').waitFor({ state: 'detached' })
    const slot = touch ? 'female' : 'male'
    assert.equal(await page.getAttribute('body', 'data-traveler'), slot)
    assert.equal(await page.locator('#hud').evaluate((el) => el.inert), false)
    await page.locator('body > canvas').waitFor()
    await page.keyboard.press('m')
    await page.locator('#atlas[open]').waitFor()
    if (touch && !env.CI) {
      await page.reload()
      await page.locator('#enter').waitFor()
      assert.match(await selected.getAttribute('class'), /female/)
    }
    console.log(slot, 'passed', await page.evaluate(() => location.href))
    await page.close()
  }
  assert.deepEqual(errors, [])
  if (!env.LAUNCH_URL) {
    const page = await browser.newPage({ reducedMotion: 'reduce' })
    await page.route('**/assets/main-*.js', (route) => route.abort(), { times: 1 })
    await page.goto(url)
    await page.locator('#retry').click()
    await page.locator('#enter').waitFor()
    console.log('Interrupted load recovered')
  }
} finally {
  await browser?.close()
  await server?.close()
}
