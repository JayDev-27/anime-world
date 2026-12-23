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
  // A jump toward the water becomes a dive.
  async function leap() {
    await page.keyboard.down('w')
    await press(' ')
    await page.waitForTimeout(120)
    await page.keyboard.up('w')
  }
  async function shot(name) {
    await page.waitForTimeout(520)
    if (captures)
      await page.screenshot({ path: captures + '/' + name + '.jpg', quality: 95, scale: 'css' })
  }
  async function menu(name) {
    await page.click('#route')
    await page.getByRole('button', { name, exact: true }).click()
  }
  const travel = page.locator('#travel')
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
  const player = page.locator('body>canvas')
  const wet = () => player.getAttribute('data-swimming')
  // Climbing out is animated. Wait for the traveler to stand up again.
  async function climbOut() {
    await press(' ')
    await page.waitForFunction(
      () => document.querySelector('body>canvas').dataset.view === 'street',
      {},
      { timeout: 6000 },
    )
    assert.equal(await wet(), 'false')
  }
  const position = async () => (await player.getAttribute('data-position')).split(',').map(Number)
  await shot('canal')
  await leap()
  await page.waitForTimeout(1200)
  assert.equal(await wet(), 'true')
  await shot('waterline')
  await page.keyboard.down('s')
  await measure('swimming')
  await page.keyboard.up('s')
  async function go(key, index, sign, end) {
    await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    try {
      await page.waitForFunction(
        ([i, s, v]) =>
          s * Number(document.querySelector('body>canvas').dataset.position.split(',')[i]) >= s * v,
        [index, sign, end],
        { timeout: 13000 },
      )
    } finally {
      await page.keyboard.up(key)
      await page.keyboard.up('Shift')
      console.log(await position())
    }
  }
  await go('s', 1, 1, 85)
  await shot('vault')
  await go('s', 1, 1, 104)
  await shot('harbour')
  // Pass behind the traffic turning circle to avoid timing a swim through a boat.
  await go('w', 1, -1, 73.43)
  await go('a', 0, -1, -8.18)
  assert.match(await page.locator('.guides').innerText(), /Climb out/i)
  await climbOut()
  // The nearest bank is taken, just past the stone lip.
  assert.ok((await position())[0] <= -8.8)
  await menu('Harbour Launch')
  await travel.click()
  // Boarding is a leap onto the saddle. Sit down before jumping off.
  await page.waitForFunction(() => document.querySelector('body>canvas').dataset.view === 'boat')
  await leap()
  await page.waitForTimeout(640)
  assert.equal(await wet(), 'true')
  await shot('ocean')
  await menu('Outer Jetty')
  await shot('jetty')
  // The stop is set back from the end of the pier. Walk up to the edge first.
  await page.keyboard.down('w')
  await page.waitForTimeout(1600)
  await page.keyboard.up('w')
  await leap()
  await page.waitForTimeout(1150)
  assert.equal(await wet(), 'true')
  await shot('swell')
  await climbOut()
  assert.ok((await position())[1] < -504)
  await menu('Grand Canal')
  await page.waitForTimeout(290)
  assert.equal(await wet(), 'false')
  await page.setViewportSize({ width: 390, height: 844 })
  await leap()
  await page.waitForTimeout(950)
  assert.equal(await wet(), 'true')
  await shot('phone-water')
  await page.keyboard.down('a')
  await page.waitForFunction(
    () => /Climb out/.test(document.querySelector('.guides').textContent),
    {},
    { timeout: 9000 },
  )
  await page.keyboard.up('a')
  await climbOut()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
