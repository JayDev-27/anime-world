/* global document, location, requestAnimationFrame, MutationObserver */
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
import { argv, env } from 'node:process'
import console from 'node:console'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const dir = env.CAPTURE_DIR || 'docs/captures/launch'
if (argv.includes('--capture')) await mkdir(dir, { recursive: true })
const errors = []
// The film opens once the village is built. CI has no graphics card and compiles
// every shader in software, one after another, which can take over 90 seconds.
const filmWait = env.CI ? 180000 : 90000
// Sample the rendered world before the browser discards the drawing buffer.
// Reading the game canvas directly prevents a working HUD hiding a blank frame.
async function verifyFrame(page) {
  const { colors, renderer } = await page.locator('body > canvas').evaluate((canvas) => {
    const renderer = canvas.dataset.backend || 'uninitialized'
    const sample = document.createElement('canvas')
    sample.width = sample.height = 64
    const context = sample.getContext('2d', { willReadFrequently: true })
    return new Promise((resolve) => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          // drawImage works with both WebGPU canvases and WebGL 2.
          context.drawImage(canvas, 0, 0, 64, 64)
          const pixels = context.getImageData(0, 0, 64, 64).data
          resolve({ colors: new Set(new Uint32Array(pixels.buffer)).size, renderer })
        }),
      )
    })
  })
  console.log('Chrome', browser.version(), renderer, page.viewportSize(), colors, 'distinct colors')
  assert.ok(colors > 16, 'Expected a detailed 3D frame')
}
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    executablePath: env.TEST_BROWSER,
    args: env.CI ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--enable-gpu'],
  })
  // Inspect the first paint without allowing the entry module to fix it.
  const shell = await browser.newPage({ javaScriptEnabled: false })
  try {
    await shell.goto(url)
    for (const viewport of [
      { width: 909, height: 711 },
      { width: 390, height: 844 },
    ]) {
      await shell.setViewportSize(viewport)
      assert.deepEqual(await shell.locator('#launch').boundingBox(), { x: 0, y: 0, ...viewport })
      assert.equal(await shell.title(), 'Uncanon')
      assert.ok(await shell.locator('#brand img').isVisible())
      assert.equal(await shell.locator('#brand h1').textContent(), 'Uncanon')
      assert.equal(
        await shell.locator('#brand .tagline').textContent(),
        'This wasn’t supposed to happen.',
      )
      const name = await shell.locator('#brand').boundingBox()
      const loading = await shell.locator('#loading').boundingBox()
      assert.ok(name.x >= 0 && name.x + name.width <= viewport.width)
      assert.ok(name.y + name.height < loading.y)
      assert.equal(await shell.locator('#hud').isVisible(), false)
      assert.ok(await shell.locator('#loading').isVisible())
      if (argv.includes('--capture'))
        await shell.screenshot({ path: dir + '/boot-' + viewport.width + '.jpg', quality: 93 })
    }
  } finally {
    await shell.close()
  }
  for (const touch of [false, true]) {
    const viewport = touch
      ? { width: 844, height: 390 }
      : env.CI
        ? { width: 800, height: 450 }
        : { width: 1600, height: 900 }
    const page = await browser.newPage({
      viewport,
      hasTouch: touch,
      reducedMotion: touch ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(90000)
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    const shot = async (name) => {
      if (argv.includes('--capture'))
        await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 93 })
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
    await page.locator('#film-skip').waitFor({ timeout: filmWait })
    const opening = page.locator('#opening video')
    if (touch) {
      assert.ok(await opening.evaluate((v) => v.paused))
      await shot('film-options')
      await page.locator('#film-read').click()
      await shot('film-summary')
      await page.keyboard.press('Escape')
    } else {
      const silent = await opening.evaluate((v) => v.muted)
      if (silent) assert.ok(await page.locator('#film-sound span').isVisible())
      if ((await page.getAttribute('#film-captions', 'aria-pressed')) === 'false')
        await page.click('#film-captions')
      await page.waitForFunction(() => document.querySelector('#opening video').currentTime > 0.3)
      assert.ok(await opening.evaluate((v) => v.textTracks[0].mode === 'showing' && v.volume > 0))
      await shot('film-caption')
    }
    await page.locator('#film-skip').click()
    await page.locator('#enter').waitFor()
    assert.ok(await page.locator('#brand img').isVisible())
    const brand = await page.locator('#brand').boundingBox()
    const travelers = await page.locator('.traveler-row').boundingBox()
    assert.ok(brand.y + brand.height <= travelers.y)
    assert.ok((await page.locator('#replay').boundingBox()).y < viewport.height)
    const selected = page.locator('[role=radio][aria-checked=true]')
    assert.equal(await selected.innerText().then((s) => s.toLowerCase()), 'alex')
    await page.keyboard.press('m')
    assert.equal(await page.locator('dialog[open]').count(), 0)
    // Observe the start of the fade, including the reduced-motion path.
    // Checking only after #launch disappears misses a flash of the full roster.
    await page.locator('#launch').evaluate((stage) => {
      const observer = new MutationObserver(() => {
        if (!stage.classList.contains('leaving')) return
        observer.disconnect()
        const hud = document.querySelector('#hud')
        hud.dataset.transition = document.querySelector('#mission')?.dataset.step + '/' + hud.hidden
      })
      observer.observe(stage, { attributes: true, attributeFilter: ['class'] })
    })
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
    await page.locator('#launch').waitFor({ state: 'detached', timeout: filmWait })
    assert.equal(await page.locator('#hud').getAttribute('data-transition'), 'wake/true')
    assert.equal(await page.locator('#party').isVisible(), false)
    const slot = touch ? 'female' : 'male'
    assert.equal(await page.getAttribute('body', 'data-traveler'), slot)
    assert.equal(await page.locator('#hud').evaluate((el) => el.inert), false)
    assert.equal(await page.locator('#mission strong').textContent(), touch ? 'Anya' : 'Alex')
    await verifyFrame(page)
    if (touch) {
      await page.setViewportSize(viewport)
      await verifyFrame(page)
    }
    await page.locator('#mission[data-step="wake"]').waitFor()
    await page.keyboard.press('m')
    assert.equal(await page.locator('#atlas[open]').count(), 0)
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
    // Chromium can retry a failed module preload during the actual import.
    // Simulate an outage through the error state, then restore connectivity.
    const worldChunk = '**/assets/main-*.js'
    await page.route(worldChunk, (route) => route.abort())
    await page.goto(url)
    await page.locator('#retry').waitFor({ state: 'visible', timeout: 90000 })
    await page.unroute(worldChunk)
    await page.locator('#retry').click()
    await page.locator('#film-skip').waitFor({ timeout: filmWait })
    assert.ok(await page.locator('#opening video').evaluate((video) => video.paused))
    await page.locator('#film-skip').click()
    await page.locator('#enter').waitFor()
    console.log('Interrupted load recovered')
    await page.goto('about:blank')
    await page.setContent('<canvas width="160" height="120"></canvas>')
    await assert.rejects(verifyFrame(page), /Expected a detailed 3D frame/)
  }
} finally {
  await browser?.close()
  await server?.close()
}
