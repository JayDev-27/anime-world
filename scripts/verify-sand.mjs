/* global console, document, performance, requestAnimationFrame */
import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1440 },
  })
  page.on('pageerror', (e) => console.error(e))
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await page.goto('http://localhost:5194/?realm=sand')
  await page.waitForSelector('body > canvas', { timeout: 25000 })
  const key = (k) => page.keyboard.press(k)
  for (const [i, name] of [
    'desert',
    'gate',
    'market',
    'plaza',
    'door',
  ].entries()) {
    await key('m')
    await key(String(i + 1))
    await page.waitForTimeout(250)
    if (i === 2) await key('e')
    await page.screenshot({ path: 'docs/captures/sand/' + name + '.jpg' })
  }
  const profile = () =>
    page.evaluate(async () => {
      const gl = document.querySelector('body > canvas').getContext('webgl2')
      const frames = []
      let last = performance.now()
      for (let i = 0; i < 100; i++) {
        await new Promise(requestAnimationFrame)
        const t = performance.now()
        frames.push(t - last)
        last = t
      }
      frames.sort((a, b) => a - b)
      return [
        gl.getParameter(
          gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
        ),
        frames[49],
        frames[94],
        frames[99],
        performance.memory.usedJSHeapSize,
      ]
    })
  console.log(browser.version(), 'door', await profile())
  await page.keyboard.down('w')
  await page
    .getByText('E   Speak with Archivist', { exact: true })
    .waitFor({ timeout: 12000 })
  await page.keyboard.up('w')
  await key('e')
  await page.getByText(/Delivery complete/).waitFor({ timeout: 3000 })
  await page.screenshot({ path: 'docs/captures/sand/office.jpg' })
  for (let i = 0; i < 3; i++) {
    for (const site of ['1', '3', '5', '2']) {
      await key('m')
      await key(site)
      await page.waitForTimeout(180)
    }
    console.log(
      'trip',
      i,
      await page.evaluate(() => performance.memory.usedJSHeapSize),
    )
  }
  await page.keyboard.down('w')
  console.log('moving', await profile())
  await page.keyboard.up('w')
  await page.screenshot({ path: 'docs/captures/sand/walk.jpg' })
  await key('m')
  await key('3')
  await page.keyboard.down('d')
  await page.getByText(/Climb roof/).waitFor({ timeout: 6000 })
  await page.keyboard.up('d')
  await key('r')
  await page.getByText(/Climb roof/).waitFor({ state: 'hidden' })
  await page.screenshot({ path: 'docs/captures/sand/roof.jpg' })
  await page.reload()
  await page.waitForSelector('body > canvas')
  await key('m')
  await key('3')
  await page.getByText(/Speak with Courier/).waitFor()
  await key('e')
  await page.getByText(/caravan is cleared/).waitFor()
} finally {
  await browser.close()
}
