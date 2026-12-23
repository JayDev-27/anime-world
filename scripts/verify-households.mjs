/* global document, process, performance, requestAnimationFrame, console */
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const captures = process.env.CAPTURE_DIR
if (captures) await mkdir(captures, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 320))
  })
  await page.goto((process.env.SEA || 'http://localhost:5218/') + '?realm=water-seven')
  await page.locator('#seaway').waitFor({ timeout: 15000 })
  const press = (key) => page.keyboard.press(key)
  async function shot(name) {
    await page.waitForTimeout(520)
    if (captures)
      await page.screenshot({ path: captures + '/' + name + '.jpg', quality: 95, scale: 'css' })
  }
  async function menu(name) {
    await page.click('#route')
    await page.getByRole('button', { name, exact: true }).click()
  }
  const prompt = page.locator('#hail')
  const travel = page.locator('#travel')
  const text = page.locator('#seaway .exchange p')
  console.log(
    browser.version(),
    await page.evaluate(() => {
      const surface = document.querySelector('body>canvas')
      return [
        surface.width,
        surface.height,
        surface.dataset.adapter || surface.dataset.backend,
      ]
    }),
  )
  async function measure(name) {
    console.log(
      name,
      await page.evaluate(async () => {
        const frames = []
        for (let i = 0; i <= 90; i++) frames.push(await new Promise(requestAnimationFrame))
        const a = frames
          .slice(1)
          .map((f, i) => f - frames[i])
          .sort((a, b) => a - b)
        return [
          a[44],
          a[85],
          a.at(-1),
          a.filter((v) => v > 100).length,
          Math.round(performance.memory.usedJSHeapSize / 1048576),
        ]
      }),
    )
  }
  await menu('Canal Café')
  await travel.click()
  await prompt.waitFor()
  await shot('cafe')
  await measure('cafe')
  await prompt.click()
  await press('1')
  await shot('barista')
  await measure('speaking')
  await press('Escape')
  for (const h of ['12', '17', '22']) {
    await menu('Wait until ' + h + ':00')
    await shot('shift' + h)
    assert.match(await page.locator('.port-clock').innerText(), new RegExp(h + ':'))
  }
  await menu('Wait until 08:00')
  // F leaves the building, so a resident indoors answers to T.
  await press('t')
  await text.waitFor({ timeout: 1800 })
  await page.getByRole('button', { name: /Upstairs/ }).click({ timeout: 2300 })
  await shot('keepsake')
  assert.match(await text.innerText(), /mandolin/)
  await press('Escape')
  async function upstairs(name) {
    await page.keyboard.down('d')
    await page.waitForFunction(
      () => Number(document.querySelector('body>canvas').dataset.inside.split(',')[0]) > 2,
    )
    await page.keyboard.up('d')
    await page.keyboard.down('w')
    await page.waitForFunction(() =>
      document.querySelector('#travel').textContent.includes('Go upstairs'),
    )
    await page.keyboard.up('w')
    await press('f')
    await page.waitForFunction(() =>
      document.querySelector('#seaway h1').textContent.includes('Upstairs'),
    )
    await shot(name)
    await press('f')
    await page.keyboard.down('w')
    await page.waitForFunction(() =>
      document.querySelector('#travel').textContent.includes('Leave building'),
    )
    await page.keyboard.up('w')
    await press('f')
    await page.waitForFunction(() => document.querySelector('body>canvas').dataset.room === '')
  }
  await upstairs('mandolin')
  await menu('Dock One')
  await page.keyboard.down('w')
  await page.waitForFunction(
    () =>
      document.querySelector('#travel').textContent.includes('Shipwright') &&
      Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < 80,
  )
  await page.keyboard.up('w')
  await press('f')
  await page.waitForFunction(
    () => document.querySelector('body>canvas').dataset.room === '523',
    null,
    { timeout: 2400 },
  )
  assert.match(await prompt.innerText(), /Nico/)
  await shot('shipyard')
  await press((await prompt.innerText()).startsWith('T') ? 't' : 'f')
  await text.waitFor()
  assert.match(await text.innerText(), /Dock One/)
  await shot('shipwright')
  await press('Escape')
  await upstairs('bunks')
  await menu('Shipwright Street')
  await page.keyboard.down('w')
  await prompt.waitFor({ timeout: 12000 })
  await page.keyboard.up('w')
  await press('f')
  await text.waitFor({ timeout: 2000 })
  await shot('pedestrian')
  await press('2')
  await shot('news')
  await press('Escape')
  await page.waitForTimeout(800)
  await measure('street')
  for (let i = 0; i < 3; i++) {
    await menu('Canal Café')
    await travel.click()
    await prompt.waitFor()
    await press('f')
    await menu('Market Terrace')
    await page.waitForTimeout(320)
  }
  await page.waitForTimeout(800)
  await measure('return')
  await page.setViewportSize({ width: 390, height: 844 })
  await menu('Canal Café')
  await travel.click()
  await prompt.click()
  await shot('phone')
  await page.getByRole('button', { name: /Your work/ }).click()
  await shot('phoneWork')
  await page.getByRole('button', { name: /Goodbye/ }).click()
  await travel.click()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
