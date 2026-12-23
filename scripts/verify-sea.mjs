/* global console, document, performance, requestAnimationFrame, process */
import { mkdir } from 'node:fs/promises'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
const captures = process.env.CAPTURE_DIR
if (captures) await mkdir(captures, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 230))
  })
  console.log(browser.version())
  await p.goto((process.env.SEA || 'http://localhost:5173/') + '?realm=water-seven')
  const canvas = p.locator('body>canvas')
  await p.locator('#seaway').waitFor({ timeout: 30000 })
  async function shot(id) {
    await p.waitForTimeout(420)
    if (captures)
      await p.screenshot({ path: captures + '/' + id + '.jpg', quality: 90, scale: 'css' })
  }
  const time = async (id) =>
    console.log(
      id,
      await p.evaluate(async () => {
        const ts = []
        for (let i = 0; i < 91; i++) ts.push(await new Promise(requestAnimationFrame))
        const a = ts
          .slice(1)
          .map((x, i) => x - ts[i])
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
  await shot('start')
  await p.click('#vista')
  await shot('panorama')
  await p.click('#travel')
  await time('canal')
  await p.keyboard.down('Shift')
  for (const [code, axis, n] of [
    ['d', 0, 12],
    ['s', 1, 87],
    ['d', 0, 36],
  ]) {
    await p.keyboard.down(code)
    await p.waitForFunction(
      ([axis, n]) => +document.querySelector('body>canvas').dataset.position.split(',')[axis] >= n,
      [axis, n],
      { timeout: 14000 },
    )
    await p.keyboard.up(code)
  }
  await p.keyboard.up('Shift')
  console.log('station', await canvas.getAttribute('data-position'))
  await shot('platform')
  for (const stop of [1, 0]) {
    await p.click('#travel', { timeout: 5000 })
    await p.waitForTimeout(11500)
    await shot('ride' + stop)
    await time('ride')
    await p.waitForFunction(
      (n) => +document.querySelector('body>canvas').dataset.stop === n,
      stop,
      { timeout: 65000 },
    )
    await shot('arrival' + stop)
    if (stop) {
      await p.reload()
      await p.waitForSelector('body>canvas[data-stop]')
      assert.equal(await canvas.getAttribute('data-stop'), '1')
      await p.keyboard.down('w')
      await p.waitForTimeout(2200)
      await p.keyboard.up('w')
      await shot('gate')
      await p.click('#route')
      await p.getByRole('button', { name: 'Judicial Pier' }).click()
    }
  }
  async function destination(name) {
    await p.click('#route')
    await p.getByRole('button', { name, exact: true }).click()
  }
  await destination('Canal Café')
  await p.waitForFunction(() => document.querySelector('#travel').textContent.includes('Enter'))
  const onStreet = await canvas.getAttribute('data-position')
  await p.keyboard.press('f')
  await p.waitForFunction(() => document.querySelector('body>canvas').dataset.room !== '')
  await shot('cafe')
  const line = p.locator('#seaway .exchange p')
  // At the door F leaves, so talking is on T.
  const talk = (await p.locator('#hail').innerText()).startsWith('T') ? 't' : 'f'
  await p.keyboard.press(talk)
  const greeting = await line.innerText()
  await p.keyboard.press('1')
  assert.notEqual(await line.innerText(), greeting)
  await shot('conversation')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('dialog[open]').count(), 0)
  assert.equal(await line.isVisible(), false)
  await p.keyboard.press(talk)
  assert.match(await line.innerText(), /Back again/)
  await p.getByRole('button', { name: /Goodbye/ }).click()
  await p.keyboard.down('d')
  await p.waitForFunction(
    () => Number(document.querySelector('body>canvas').dataset.inside.split(',')[0]) >= 2,
  )
  await p.keyboard.up('d')
  await p.keyboard.down('w')
  await p.waitForFunction(() =>
    document.querySelector('#travel').textContent.includes('Go upstairs'),
  )
  await p.keyboard.up('w')
  await p.keyboard.press('f')
  await p.waitForFunction(() =>
    document.querySelector('#seaway h1').textContent.includes('Upstairs'),
  )
  await shot('apartment')
  await p.keyboard.press('f')
  await p.keyboard.down('w')
  await p.waitForFunction(() =>
    document.querySelector('#travel').textContent.includes('Leave building'),
  )
  await p.keyboard.up('w')
  await p.keyboard.press('f')
  await p.waitForFunction(() => document.querySelector('body>canvas').dataset.room === '')
  // Leaving walks out through the door instead of snapping back.
  const here = (await canvas.getAttribute('data-position')).split(',').map(Number)
  const there = onStreet.split(',').map(Number)
  assert.ok(Math.hypot(here[0] - there[0], here[1] - there[1]) < 5)
  await destination('Harbour Launch')
  await p.keyboard.press('f')
  await p.keyboard.down('w')
  await p.waitForFunction(
    () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) > 132,
  )
  await p.keyboard.up('w')
  await shot('sea')
  // Out at sea F slips into the water beside the bull, and F again climbs back on.
  const view = (name) =>
    p.waitForFunction((v) => document.querySelector('body>canvas').dataset.view === v, name)
  const out = (await canvas.getAttribute('data-position')).split(',').map(Number)
  await p.keyboard.press('f')
  await view('swimming')
  const afloat = (await canvas.getAttribute('data-position')).split(',').map(Number)
  assert.ok(Math.hypot(out[0] - afloat[0], out[1] - afloat[1]) < 6)
  await p.waitForTimeout(500)
  await p.keyboard.press('f')
  await view('boat')
  await destination('East Canal')
  await p.keyboard.press('f')
  await p.waitForFunction(() => document.querySelector('#seaway h1').textContent === 'Yagara Bull')
  await shot('launch')
  await p.keyboard.down('w')
  await p.waitForFunction(
    () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < 29,
  )
  await p.keyboard.up('w')
  await p.keyboard.press('f')
  await p.waitForFunction(
    () => document.querySelector('#seaway h1').textContent === 'Canal Quarter',
  )
  // The rider leaps to the bank beside the bull and stands on the paving.
  await view('street')
  const bank = (await canvas.getAttribute('data-position')).split(',').map(Number)
  console.log('bank', bank)
  assert.ok(Math.abs(bank[0] - 60) > 7 && Math.abs(bank[0] - 60) < 13)
  assert.ok(Math.abs(bank[1] - 29) < 8)
  await destination('Shipwright Street')
  await shot('shipwright')
  await destination('Engine View')
  await shot('engine')
  await destination('Spillway Steps')
  await shot('steps')
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForFunction(() => Number(document.querySelector('body>canvas').dataset.height) > 36)
  await time('climb')
  await p.waitForFunction(() => Number(document.querySelector('body>canvas').dataset.height) > 95)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  console.log('climbed', await canvas.getAttribute('data-position'))
  await destination('Crown Walk')
  await shot('crown')
  await destination('Market Terrace')
  await shot('market')
  await time('market')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('#route')
  await p.getByRole('button', { name: 'Grand Canal' }).click()
  await shot('mobile')
  console.log(errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
