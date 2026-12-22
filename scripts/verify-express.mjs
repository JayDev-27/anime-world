/* global console,process,document */
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = 'references/sea/' + (process.env.DIR || 'express')
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log(m.text().slice(-260))
    }
  })
  await p.goto((process.env.SEA || 'http://localhost:5220/') + '?realm=water-seven')
  await p.waitForSelector('#seaway', { timeout: 70000 })
  const canvas = p.locator('body>canvas')
  const shot = async (name, mode = 'street', third = true) => {
    assert.equal(await canvas.getAttribute('data-view'), mode)
    assert.equal(await canvas.getAttribute('data-third-person'), String(third))
    await p.screenshot({ path: dir + '/' + name + '.jpg', quality: 95, scale: 'css' })
    console.log(
      name,
      await canvas.getAttribute('data-train'),
      await canvas.getAttribute('data-aisle'),
    )
  }
  const phase = async (value) =>
    p.waitForFunction((v) => document.querySelector('body>canvas').dataset.train === v, value, {
      timeout: 80000,
    })
  await p.click('#route')
  await p.getByRole('button', { name: 'Blue Station', exact: true }).click()
  await p.waitForTimeout(600)
  await shot('station')
  const seated = (value) =>
    p.waitForFunction(
      (v) => document.querySelector('body>canvas').dataset.seated === String(v),
      value,
      { timeout: 5000 },
    )
  for (const side of ['east', 'west']) {
    await p.keyboard.press('e')
    await phase('Boarding')
    await p.waitForTimeout(570)
    await shot(side + '-boarding', 'train')
    await phase('Departing')
    await shot(side + '-coach', 'train')
    // The traveler takes a seat without being asked. E stands up.
    await phase('At sea')
    await seated(true)
    await p.keyboard.press('e')
    await seated(false)
    await p.keyboard.down('w')
    await p.waitForTimeout(960)
    await p.keyboard.up('w')
    assert.ok(Math.abs(Number(await canvas.getAttribute('data-aisle'))) > 0.5)
    await phase('At sea')
    await p.keyboard.press('c')
    await phase('exterior')
    await p.waitForTimeout(660)
    await shot(side + '-steam', 'train', false)
    await p.mouse.move(340, 318)
    await p.mouse.down()
    await p.mouse.move(551, 295, { steps: 9 })
    await p.mouse.up()
    await p.waitForTimeout(1350)
    await shot(side + '-broadside', 'train', false)
    await p.click('#coach-view')
    await phase('At sea')
    await p.waitForTimeout(410)
    await shot(side + '-aisle', 'train')
    // Walk along the aisle to a free seat.
    await p.keyboard.down('d')
    await p.waitForFunction(() => document.querySelector('#travel').textContent.includes('window seat'))
    await p.keyboard.up('d')
    await p.keyboard.press('e')
    await seated(true)
    await shot(side + '-window', 'train')
    if (side === 'east') await p.click('#travel')
    else await phase('Braking')
    await seated(false)
    await phase('Arriving')
    await phase('')
    await p.waitForTimeout(350)
    assert.equal(await canvas.getAttribute('data-stop'), side === 'east' ? '1' : '0')
    await shot(side + '-arrival')
  }
  await p.reload()
  await p.waitForSelector('#seaway', { timeout: 60000 })
  await p.waitForSelector('body>canvas[data-stop="0"]')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
