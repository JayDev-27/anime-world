/* global process,console,document */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { courtStops } from '../src/world/one-piece/maps/precinct.js'
const dir = 'references/sea/' + (process.env.DIR || 'tidal-review')
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const errors = []
  const p = await browser.newPage({ viewport: { width: 1180, height: 784 } })
  p.on('pageerror', (e) => {
    console.error(e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(-550))
    }
  })
  await p.goto(process.env.SEA || 'http://localhost:5220/?realm=water-seven&stop=enies-lobby')
  await p.waitForSelector('#seaway', { timeout: 90000 })
  const canvas = p.locator('body>canvas')
  const wait = (view) =>
    p.waitForFunction((v) => document.querySelector('body>canvas').dataset.view === v, view, {
      timeout: 5000,
    })
  const position = async () => (await canvas.getAttribute('data-position')).split(',').map(Number)
  const go = async (name) => {
    await p.click('#route')
    await p.getByRole('button', { name, exact: true }).click()
    await wait('street')
    await p.waitForTimeout(230)
  }
  const check = async (name, view = 'street', save = true) => {
    await wait(view)
    assert.equal(await canvas.getAttribute('data-third-person'), 'true', name)
    console.log(name, await position(), view)
    if (save)
      await p.screenshot({ path: dir + '/' + name.replaceAll(' ', '-') + '.jpg', quality: 95 })
  }
  const hold = async (code, ms) => {
    await p.keyboard.down(code)
    await p.waitForTimeout(ms)
    await p.keyboard.up(code)
  }
  for (const name of ['Sunrise Pier', 'Sunset Pier', 'Keep Shore']) {
    await go(name)
    await check(name)
    assert.ok(await p.locator('#dive').isVisible(), name)
    if (name === 'Sunset Pier') await p.keyboard.press('r')
    else {
      await p.keyboard.down('w')
      await p.keyboard.press('Space')
      await p.waitForFunction(() => +document.querySelector('body>canvas').dataset.altitude > 0.28)
      await wait('swimming')
      await p.keyboard.up('w')
    }
    await p.waitForTimeout(930)
    await check(name + ' splash', 'swimming')
    const from = await position()
    await hold('w', 980)
    const to = await position()
    assert.ok(Math.hypot(from[0] - to[0], from[1] - to[1]) > 1.8)
    if (name === 'Sunrise Pier') {
      await hold('a', 3100)
      await p.keyboard.down('s')
      await p.waitForFunction(
        () => +document.querySelector('body>canvas').dataset.position.split(',')[0] < 794,
        {},
        { timeout: 12000 },
      )
      await p.keyboard.up('s')
      await check('Second landing', 'swimming')
      assert.match(await p.locator('#travel').innerText(), /Climb out/)
    }
    await p.keyboard.press('e')
    if (name === 'Sunrise Pier') {
      await wait('climbing')
      assert.equal(await canvas.getAttribute('data-third-person'), 'true')
    }
    await check(name + ' return')
    if (name === 'Sunrise Pier') assert.ok((await position())[1] < 52)
  }
  if (!process.env.QUICK) {
    for (const name of ['Judicial Pier', ...courtStops.map((v) => v.name)]) {
      if (['Sunrise Pier', 'Sunset Pier', 'Keep Shore'].includes(name)) continue
      await go(name)
      const start = await position()
      await check(name)
      if (
        /^E · Enter/.test(await p.locator('#travel').innerText()) &&
        (await p.locator('#travel').isVisible())
      ) {
        await p.keyboard.press('e')
        await check(name + ' inside', 'room', false)
        await hold('w', 185)
        await p.keyboard.press('e')
        await wait('street')
        assert.deepEqual(await position(), start)
      } else {
        await hold('w', 240)
        await hold('s', 240)
        await check(name + ' walk', 'street', false)
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
