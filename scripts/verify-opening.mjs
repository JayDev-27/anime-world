/* global document, sessionStorage, localStorage, HTMLMediaElement, DOMException */
import { chromium } from './chrome.mjs'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { env, argv } from 'node:process'
import console from 'node:console'
import { mkdir } from 'node:fs/promises'
const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const dir = env.CAPTURE_DIR || 'docs/captures/street'
if (argv.includes('--capture')) await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  executablePath: env.TEST_BROWSER,
  args: ['--enable-gpu'],
})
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
      await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 91 })
  }
  await p.goto(url)
  const v = p.locator('#opening video')
  await v.waitFor()
  assert.ok(await v.evaluate((v) => v.paused), 'Reduced motion must wait for explicit playback')
  assert.match(await p.locator('#film-summary').textContent(), /Uncanon/)
  assert.equal(
    await v.evaluate((v) => v.ownerDocument.defaultView.getComputedStyle(v).objectFit),
    'contain',
  )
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
  assert.ok(Math.abs(meta[2] - 50) < 0.05)
  assert.equal(meta[3], false, 'Explicit play should honor the master volume')
  assert.equal(await v.evaluate((v) => v.volume), 0.7)
  await p.waitForFunction(
    () => document.querySelector('video').textTracks[0]?.activeCues?.length > 0,
  )
  const cues = await v.evaluate((v) =>
    [...v.textTracks[0].cues].map((c) => [c.startTime, c.endTime]),
  )
  assert.ok(
    cues.length === 18 &&
      cues.every(([a, b], i) => a < b && b <= meta[2] && (i === 0 || a >= cues[i - 1][1])),
  )
  assert.equal(cues.at(-1)[0], 46.417)
  await p.click('#film-captions')
  assert.equal(await v.evaluate((v) => v.textTracks[0].mode), 'disabled')
  await p.click('#film-captions')
  assert.equal(await v.evaluate((v) => v.textTracks[0].mode), 'showing')
  await p.click('#film-play')
  assert.equal(await v.evaluate((v) => v.paused), true)
  await p.click('#film-sound')
  assert.equal(await v.evaluate((v) => v.muted), true)
  await p.click('#film-sound')
  assert.equal(await v.evaluate((v) => v.muted), false)
  await p.click('#film-sound')
  await p.click('#film-play')
  await v.evaluate((v) => (v.currentTime = 36.05))
  await p.waitForFunction(() => document.querySelector('video').currentTime > 36.22)
  await capture('opening')
  await v.evaluate((v) => (v.currentTime = 46.2))
  await p.locator('#enter').waitFor()
  await capture('selection')
  await p.click('#replay')
  await v.waitFor()
  assert.ok(await v.evaluate((v) => v.paused && v.muted && v.textTracks[0].mode === 'showing'))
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
  await p.route('**/media/arrival.mp4*', (r) => r.abort())
  await p.reload()
  await p.locator('#enter').waitFor()
  await p.close()
  // Exercise the browser policy denial deterministically, even on machines
  // where prior interaction already enables playback with sound.
  const portrait = { width: 390, height: 844 }
  const landscape = { width: 844, height: 390 }
  const auto = await browser.newPage({ viewport: portrait, hasTouch: true })
  auto.on('pageerror', (e) => errors.push(e.message))
  await auto.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play
    let denied = false
    HTMLMediaElement.prototype.play = function () {
      if (this.tagName === 'VIDEO' && !this.muted && !denied) {
        denied = true
        return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
      }
      return original.call(this)
    }
  })
  await auto.goto(url)
  const movie = auto.locator('#opening video')
  await auto.locator('#rotate[open]').waitFor()
  await auto.locator('#opening[open]').waitFor()
  assert.ok(await movie.evaluate((v) => v.paused && v.currentTime === 0))
  await auto.setViewportSize(landscape)
  await auto.waitForFunction(() => document.querySelector('video').currentTime > 0.15)
  assert.ok(await movie.evaluate((v) => v.muted))
  assert.ok(await auto.locator('#film-sound span').isVisible())
  await auto.locator('#opening.idle.offer-sound').waitFor()
  await auto.waitForFunction(() => {
    const sound = document.getElementById('film-sound')
    const r = sound.getBoundingClientRect()
    return sound.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
  })
  await auto.tap('#film-sound')
  assert.ok(await movie.evaluate((v) => !v.muted && !v.paused))
  await auto.setViewportSize(portrait)
  await auto.locator('#rotate[open]').waitFor()
  await auto.waitForFunction(() => document.querySelector('video').paused)
  const held = await movie.evaluate((v) => v.currentTime)
  await auto.waitForTimeout(300)
  assert.equal(await movie.evaluate((v) => v.currentTime), held)
  await auto.setViewportSize(landscape)
  await auto.waitForFunction((t) => document.querySelector('video').currentTime > t, held)
  await auto.tap('#film-play')
  assert.ok(await movie.evaluate((v) => v.paused))
  await auto.setViewportSize(portrait)
  await auto.locator('#rotate[open]').waitFor()
  await auto.setViewportSize(landscape)
  await auto.locator('#rotate').waitFor({ state: 'hidden' })
  assert.ok(await movie.evaluate((v) => v.paused), 'Rotating must preserve a deliberate pause')
  await auto.tap('#film-skip')
  await auto.tap('#replay')
  await auto.waitForFunction(() => document.querySelector('video').currentTime > 0.15)
  assert.ok(await movie.evaluate((v) => !v.muted && !v.paused))
  await auto.tap('#film-skip')
  await auto.evaluate(() => {
    localStorage.setItem('aw:preferences:2', JSON.stringify({ version: 2, values: { volume: 0 } }))
    sessionStorage.removeItem('aw:opening')
  })
  await auto.reload()
  await auto.waitForFunction(() => document.querySelector('video').currentTime > 0.1)
  assert.ok(await movie.evaluate((v) => v.muted && v.volume === 0))
  assert.ok(await auto.locator('#film-sound').isDisabled())
  await auto.tap('#film-skip')
  await auto.locator('#enter').waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'Verified opening, controls, end, replay, settings, reload, missing media, rotation and autoplay policy',
    meta,
  )
} finally {
  await browser.close()
  await server?.close()
}
