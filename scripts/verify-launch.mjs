/* global document, location, requestAnimationFrame, MutationObserver */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { argv, env } from 'node:process'
import console from 'node:console'
import { preview } from 'vite'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const errors = []
// Sample the rendered world before the browser discards the drawing buffer.
// Reading the game canvas directly prevents a working HUD hiding a blank frame.
async function verifyFrame(page) {
  const { colors, renderer } = await page.locator('body > canvas').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown renderer'
    return new Promise((resolve) =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const pixels = new Uint8Array(64 * 64 * 4)
          gl.readPixels(
            (canvas.width - 64) / 2,
            (canvas.height - 64) / 2,
            64,
            64,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            pixels,
          )
          resolve({ colors: new Set(new Uint32Array(pixels.buffer)).size, renderer })
        }),
      ),
    )
  })
  console.log('Chrome', browser.version(), renderer, page.viewportSize(), colors, 'distinct colors')
  assert.ok(colors > 16, 'Expected a detailed WebGL frame')
}
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: env.CI ? ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] : ['--enable-gpu'],
  })
  // Inspect the first paint without allowing the entry module to fix it.
  const shell = await browser.newPage({ javaScriptEnabled: false })
  try {
    await shell.goto(url)
    for (const viewport of [{ width: 909, height: 711 }, { width: 390, height: 844 }]) {
      await shell.setViewportSize(viewport)
      assert.deepEqual(await shell.locator('#launch').boundingBox(), { x: 0, y: 0, ...viewport })
      assert.equal(await shell.locator('#brand img').isVisible(), false)
      assert.equal(await shell.locator('#hud').isVisible(), false)
      assert.ok(await shell.locator('#loading').isVisible())
    }
  } finally {
    await shell.close()
  }
  for (const touch of [false, true]) {
    const viewport = touch
      ? { width: 390, height: 844 }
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
    await page.locator('#film-skip').click()
    await page.locator('#enter').waitFor()
    assert.ok(await page.locator('#brand img').isVisible())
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
    await page.locator('#launch').waitFor({ state: 'detached' })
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
    await page.locator('#film-skip').click()
    await page.locator('#enter').waitFor()
    console.log('Interrupted load recovered')
    await page.goto('about:blank')
    await page.setContent('<canvas width="160" height="120"></canvas>')
    await assert.rejects(verifyFrame(page), /Expected a detailed WebGL frame/)
  }
} finally {
  await browser?.close()
  await server?.close()
}
