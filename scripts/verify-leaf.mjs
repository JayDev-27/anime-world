/* global document, requestAnimationFrame, performance */
import console from 'node:console'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { platform } from 'node:os'
import { argv } from 'node:process'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { views } from '../src/world/naruto/maps/route.js'

const output = argv.includes('--movement')
  ? 'docs/captures/motion'
  : argv.includes('--expansion')
    ? 'docs/captures/forest'
    : 'docs/captures/districts'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--enable-gpu',
      '--enable-precise-memory-info',
      ...(platform() === 'darwin' ? ['--use-angle=metal'] : []),
    ],
  })
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await page.goto(server.resolvedUrls.local[0] + '?view=skyline')
  await page.waitForSelector('body > canvas')
  await page.waitForTimeout(2200)
  const display = await page.evaluate(() => {
    const gl = document.querySelector('body > canvas').getContext('webgl2')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      width: gl.drawingBufferWidth,
      height: gl.drawingBufferHeight,
      gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'not exposed',
    }
  })
  assert.equal(display.width, 2560)
  assert.equal(display.height, 1440)
  const press = (k) => page.keyboard.press(k)
  const place = () => page.locator('#place').textContent()
  await mkdir(output, { recursive: true })
  if (argv.includes('--profile')) {
    const hero = argv.includes('--movement') ? 'Naruto' : 'first person'
    if (hero === 'Naruto') await press('v')
    await press('r')
    await page.waitForTimeout(500)
    const result = await page.evaluate(async () => {
      const frame = () => new Promise(requestAnimationFrame)
      const memory = () => performance.memory?.usedJSHeapSize
      const timings = [],
        heaps = [memory()]
      let start = await frame(),
        last = start
      for (let i = 1; i <= 3; i++) {
        while (last - start < 39000 * i) {
          const t = await frame()
          timings.push(t - last)
          last = t
        }
        heaps.push(memory())
      }
      timings.sort((a, b) => a - b)
      const at = (q) => Number(timings[Math.ceil(q * timings.length) - 1].toFixed(2))
      return {
        frames: timings.length,
        medianMs: at(0.5),
        p95Ms: at(0.95),
        worstMs: at(1),
        over33ms: timings.filter((t) => t > 33.34).length,
        jsHeapBytes: heaps,
      }
    })
    const record = { hero, browser: browser.version(), platform: platform(), ...display, ...result }
    console.log(record)
    await writeFile(
      output + '/profile-' + platform() + '.json',
      JSON.stringify(record, null, 2) + '\n',
    )
    await press('r')
    if (hero === 'Naruto') await press('0')
  }
  const shot = async (name) => {
    await page.waitForTimeout(420)
    await page.screenshot({ path: output + '/' + name + '.jpg', quality: 90 })
  }
  // Compare downsampled world pixels without text overlays. A changed
  // location label alone should never pass a frozen-camera check.
  const frames = new Map()
  const sample = () =>
    page.locator('body > canvas').evaluate(async (world) => {
      const probe = document.createElement('canvas')
      probe.width = 24
      probe.height = 14
      const ctx = probe.getContext('2d')
      ctx.imageSmoothingQuality = 'high'
      return new Promise((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            ctx.drawImage(world, 0, 0, 24, 14)
            resolve(Array.from(ctx.getImageData(0, 0, 24, 14).data))
          }),
        ),
      )
    })
  for (const [i, v] of views.entries()) {
    if (i < 8) await press(String(i + 1))
    else await page.locator('#next').click()
    assert.equal(await place(), v.name)
    const pixels = await sample()
    for (const [name, previous] of frames) {
      const delta = pixels.reduce((sum, value, j) => sum + Math.abs(value - previous[j]), 0)
      assert.ok(delta / pixels.length > 4, 'Indistinguishable cameras: ' + name + ' and ' + v.id)
    }
    frames.set(v.id, pixels)
    if (argv.includes('--capture')) await shot(v.id)
  }
  console.log('Distinct WebGL camera views', frames.size)
  await page.locator('#next').click()
  assert.equal(await place(), views[0].name)
  await page.keyboard.down('w')
  await page.waitForTimeout(600)
  await page.keyboard.up('w')
  assert.equal(await place(), views[2].name)
  const marker = () => page.locator('#marker').getAttribute('transform')
  const before = await marker()
  await page.mouse.move(600, 360)
  await page.mouse.down()
  await page.mouse.move(730, 372)
  await page.mouse.up()
  await page.waitForTimeout(160)
  assert.notEqual(await marker(), before)
  await press('3')
  await press('t')
  assert.equal(await page.locator('body').getAttribute('data-light'), 'dusk')
  if (argv.includes('--capture')) await shot('dusk')
  await press('t')
  await press('h')
  await press('r')
  if (argv.includes('--capture')) {
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(3400)
      await shot('walk-' + (i + 1))
    }
  }
  await press('r')
  await press('h')
  if ((argv.includes('--expansion') || argv.includes('--movement')) && argv.includes('--capture')) {
    await page.setViewportSize({ width: 2172, height: 724 })
    await page.waitForFunction(() => document.querySelector('body > canvas').width === 2172)
    await press('7')
    await press('h')
    await shot('panorama')
    await press('h')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => document.querySelector('body > canvas').width === 390)
  assert.deepEqual(errors, [])
  console.log('Verified camera selection, input, lighting and resize')
} finally {
  await browser?.close()
  await server.close()
}
