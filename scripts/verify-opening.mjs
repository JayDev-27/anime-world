/* global document, sessionStorage */
import { chromium } from './chrome.mjs'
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
  p.setDefaultTimeout(90000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const capture = async (id) => {
    if (argv.includes('--capture'))
      await p.screenshot({ path: 'docs/captures/street/' + id + '.jpg', quality: 91 })
  }
  await p.goto(url)
  const v = p.locator('#opening video')
  await v.waitFor()
  assert.ok(await v.evaluate((v) => v.paused), 'Reduced motion must wait for explicit playback')
  await p.click('#film-read')
  await p.locator('#film-summary').waitFor()
  assert.equal(await p.evaluate(() => document.activeElement.id), 'film-summary')
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'film-read')
  // Captions follow the saved preference. Turn them on for the cue checks.
  if ((await p.getAttribute('#film-captions', 'aria-pressed')) === 'false')
    await p.click('#film-captions')
  await p.click('#film-play')
  await p.waitForFunction(() => document.querySelector('video').currentTime > 0.45)
  const meta = await v.evaluate((v) => [v.videoWidth, v.videoHeight, v.duration, v.muted])
  assert.deepEqual(meta.slice(0, 2), [1920, 1080])
  assert.ok(meta[2] > 44.9 && meta[2] < 45.2 && meta[3])
  await p.waitForFunction(
    () => document.querySelector('video').textTracks[0]?.activeCues?.length > 0,
  )
  const cues = await v.evaluate((v) =>
    [...v.textTracks[0].cues].map((c) => [c.startTime, c.endTime]),
  )
  assert.ok(
    cues.length === 16 &&
      cues.every(([a, b], i) => a < b && b <= meta[2] && (i === 0 || a >= cues[i - 1][1])),
  )
  await p.click('#film-captions')
  assert.equal(await v.evaluate((v) => v.textTracks[0].mode), 'disabled')
  await p.click('#film-captions')
  assert.equal(await v.evaluate((v) => v.textTracks[0].mode), 'showing')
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
