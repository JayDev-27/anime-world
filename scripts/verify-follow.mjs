/* global document,process,console */
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = 'references/sea/' + (process.env.DIR || 'third-reviewed')
await mkdir(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 864, height: 711 }, deviceScaleFactor: 1.5 })
  const errors = []
  p.on('pageerror', (e) => {
    console.log('ERROR', e.message)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text().slice(0, 520))
      console.log(m.text().slice(0, 520))
    }
  })
  const open = async (stop = '') => {
    await p.goto((process.env.SEA || 'http://localhost:5220/') + '?realm=water-seven' + stop)
    await p.waitForSelector('#seaway', { timeout: 60000 })
  }
  const canvas = p.locator('body>canvas')
  const go = async (name) => {
    await p.click('#route')
    await p.getByRole('button', { name, exact: true }).click()
    await p.waitForTimeout(450)
  }
  const capture = async (name) => {
    await p.waitForTimeout(315)
    const mode = await canvas.getAttribute('data-view')
    assert.equal(await canvas.getAttribute('data-third-person'), 'true', name)
    assert.equal(mode, { Room: 'room', Swim: 'swimming', Launch: 'boat' }[name] ?? 'street', name)
    console.log(name, await canvas.getAttribute('data-position'), mode)
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 95, scale: 'css' })
  }
  await open('&stop=enies-lobby')
  await capture('Gate')
  await go('Judicial Avenue')
  await capture('Street')
  await p.keyboard.down('w')
  await p.keyboard.press('Space')
  await capture('Jump')
  await p.keyboard.up('w')
  await go('Court Lookout')
  await capture('Falls')
  await go('Inner Gate')
  await capture('Inner-Gate')
  await go('Cliff Garden')
  await capture('Cliff')
  await p.keyboard.down('w')
  await p.waitForTimeout(680)
  await p.keyboard.up('w')
  await capture('Shrubs')
  await go('East Portico')
  await p.keyboard.down('w')
  await p.waitForTimeout(1260)
  await p.keyboard.up('w')
  await capture('Arcade')
  await go('Chart Bureau')
  await p.keyboard.press('e')
  await p.waitForSelector('canvas[data-view=room]')
  await p.waitForTimeout(700)
  await capture('Room')
  await open()
  await capture('Water')
  // There is no key for the water. The traveler jumps in and climbs out.
  await p.keyboard.down('w')
  await p.waitForTimeout(250)
  await p.keyboard.press('Space')
  await p.waitForFunction(() => document.querySelector('body>canvas').dataset.swimming === 'true')
  await p.waitForTimeout(1300)
  await capture('Swim')
  await p.keyboard.up('w')
  await p.keyboard.press('e')
  await capture('Return')
  await go('Harbour Launch')
  await p.keyboard.press('e')
  await capture('Launch')
  await p.keyboard.press('e')
  await go('Outer Jetty')
  await capture('Ocean')
  console.log(errors.length)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
