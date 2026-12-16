/* global document, sessionStorage */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { env, argv } from 'node:process'
import console from 'node:console'
const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 810 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const capture = async (id) => {
    if (argv.includes('--capture'))
      await p.screenshot({ path: 'docs/captures/street/' + id + '.jpg', quality: 91 })
  }
  await p.goto(url)
  const v = p.locator('#opening video')
  await v.waitFor()
  await p.waitForFunction(() => document.querySelector('video').currentTime > 0.45)
  const meta = await v.evaluate((v) => [v.videoWidth, v.videoHeight, v.duration, v.muted])
  assert.deepEqual(meta.slice(0, 2), [1920, 1080])
  assert.ok(meta[2] > 44.9 && meta[2] < 45.2 && meta[3])
  await p.click('#film-play')
  assert.equal(await v.evaluate((v) => v.paused), true)
  await p.click('#film-sound')
  assert.equal(await v.evaluate((v) => v.muted), false)
  await p.click('#film-sound')
  await p.click('#film-play')
  await v.evaluate((v) => (v.currentTime = 36.05))
  await p.waitForFunction(() => document.querySelector('video').currentTime > 36.22)
  await capture('opening')
  await v.evaluate((v) => (v.currentTime = 44.2))
  await p.locator('#enter').waitFor()
  await capture('selection')
  await p.click('#replay')
  await v.waitFor()
  await p.keyboard.press('Escape')
  await p.click('#enter')
  await p.waitForSelector('#mission')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#preferences[open]')
  await p.click('#preferences [data-tab=controls]')
  await p.locator('[name=invert]').check()
  await capture('settings')
  await p.keyboard.press('Escape')
  await p.reload()
  await p.click('#enter')
  await p.click('#preferences-toggle')
  assert.ok(await p.locator('[name=invert]').isChecked())
  await p.click('.done')
  await p.locator('#preferences').waitFor({ state: 'hidden' })
  await p.evaluate(() => sessionStorage.removeItem('aw:opening'))
  await p.route('**/media/arrival.mp4', (r) => r.abort())
  await p.reload()
  await p.locator('#enter').waitFor()
  assert.deepEqual(errors, [])
  console.log('Verified opening, controls, end, replay, settings, reload and missing media', meta)
} finally {
  await browser.close()
  await server?.close()
}
