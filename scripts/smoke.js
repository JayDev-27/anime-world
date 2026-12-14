import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 640, height: 360 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(60000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto(server.resolvedUrls.local[0] + '?view=1')
  const canvas = page.locator('canvas')
  await canvas.waitFor()
  const gpu = await canvas.evaluate(element => {
    const gl = element.getContext('webgl2')
    if (!gl) throw new Error('WebGL 2 unavailable')
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'renderer unavailable'
  })
  console.log('Chrome', browser.version(), gpu)

  const label = page.locator('#view')
  await page.getByRole('button', { name: 'Previous view' }).click()
  assert.match(await label.innerText(), /Valley skyline/)
  await page.getByRole('button', { name: 'Next view' }).click()
  assert.match(await label.innerText(), /River approach/)
  await page.getByRole('button', { name: 'Play tour' }).click()
  await page.getByRole('button', { name: 'Pause tour' }).click()
  await page.getByRole('link', { name: 'Ridge trail' }).click()
  await page.getByRole('button', { name: 'Previous view' }).click()
  assert.equal(await page.locator('h1').innerText(), 'Windcrest')
  await page.getByRole('slider').press('Home')
  assert.equal(await page.locator('h1').innerText(), 'Market')
  await page.getByRole('slider').press('End')
  assert.equal(await page.locator('h1').innerText(), 'Windcrest')
  await page.getByRole('button', { name: 'Next view' }).click()
  assert.equal(await page.locator('h1').innerText(), 'Market')
  await page.getByRole('link', { name: 'Village tour' }).click()
  assert.match(await label.innerText(), /River approach/)

  await page.getByRole('link', { name: 'Explore' }).click()
  const place = page.locator('#district')
  assert.equal(await place.innerText(), 'Market lane')
  const light = page.getByRole('button', { name: 'Dusk lighting' })
  await light.click()
  assert.equal(await light.getAttribute('aria-pressed'), 'true')
  const places = page.getByRole('combobox', { name: 'Visit a place' })
  await places.selectOption('tea')
  await page.getByText('Tea house', { exact: true }).filter({ visible: true }).first().waitFor({ state: 'visible' })
  await page.keyboard.down('s')
  await page.waitForFunction(() => document.querySelector('#district').textContent === 'Market lane')
  await page.keyboard.up('s')
  await places.selectOption('roofs')
  await page.waitForFunction(() => document.querySelector('#district').textContent === 'Roof walk')
  await page.getByRole('link', { name: 'Village tour' }).click()
  assert.match(await label.innerText(), /River approach/)

  // Hide overlays so a heading alone cannot satisfy the colour check.
  await page.addStyleTag({ content: 'body > :not(canvas) { visibility: hidden !important }' })
  for (const [width, height] of [[960, 540], [480, 640]]) {
    await page.setViewportSize({ width, height })
    await page.waitForFunction(() => {
      const c = document.querySelector('canvas')
      return c.width === innerWidth && c.height === innerHeight
    }, null, { timeout: 10000 })

    // Read a compositor capture. WebGL may have discarded the drawing buffer.
    const png = await canvas.screenshot()
    const colours = await page.evaluate(async bytes => {
      const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const ctx = new OffscreenCanvas(32, 32).getContext('2d')
      ctx.drawImage(image, 0, 0, 32, 32)
      image.close()
      return new Set(new Uint32Array(ctx.getImageData(0, 0, 32, 32).data.buffer)).size
    }, new Uint8Array(png))
    assert.ok(colours > 16, `Expected visible terrain at ${width} × ${height}, found ${colours} colours`)
    console.log(`Rendered ${width} × ${height}`)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
