import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { argv } from 'node:process'
import console from 'node:console'
import { become, chromium, unlockParty } from './chrome.mjs'
import { preview } from 'vite'

const dir = 'docs/captures/motion'
const save = argv.includes('--capture')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  if (save) await mkdir(dir, { recursive: true })
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 2,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await unlockParty(page)
  const key = (k) => page.keyboard.press(k)
  const wait = (t) => page.waitForTimeout(t)
  const pos = () =>
    page.locator('#here').evaluate((node) => {
      const m = node.transform.baseVal.getItem(0).matrix
      return [m.e, m.f]
    })
  const location = () => page.locator('#place').textContent()
  // Action buttons show only on touch screens, so read the game's own
  // hidden flag rather than CSS visibility.
  const hop = page.locator('#jump:not([hidden])'),
    down = page.locator('#drop:not([hidden])')
  const shot = async (name) => {
    if (save) await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 90 })
  }
  const arrive = async (id, door = false) => {
    await key('m')
    const button = page.locator('#atlas [data-' + (door ? 'door' : 'site') + '="' + id + '"]')
    if (!(await button.count())) {
      await page.locator('#village-view').click()
      await page.locator('#atlas [data-lot="' + id + '"]').click()
    } else await button.click()
    await wait(340)
  }
  await page.goto(server.resolvedUrls.local[0] + '?view=market')
  await page.locator('#launch').waitFor({ state: 'detached', timeout: 30000 })
  await hop.waitFor({ state: 'attached' })
  const drawingBuffer = await page.locator('body > canvas').evaluate((c) => [c.width, c.height])
  assert.deepEqual(drawingBuffer, [2560, 1440])
  const start = await pos()
  await key('Space')
  await page.waitForSelector('#jump:disabled', { state: 'attached', timeout: 2000 })
  await page.waitForSelector('#jump:enabled', { state: 'attached', timeout: 2500 })
  assert.deepEqual(await pos(), start)
  assert.equal(await down.count(), 0)
  console.log('Free first person jump stayed on the street at 2x density')
  const tested = []
  for (const [i, name] of ['Naruto', 'Sasuke Uchiha', 'Kakashi', 'Sakura', 'Itachi'].entries()) {
    await key('Alt+Digit3')
    await become(page, name.toLowerCase())
    await wait(1020)
    assert.equal(await page.locator('#model-slot').inputValue(), String(i))
    if (i === 0) {
      await key('c')
      await page.locator('#motion').selectOption({ label: 'Invocation' })
      await key('Escape')
      await key('b')
    }
    await page.keyboard.down('w')
    await wait(540)
    assert.equal(await page.locator('#motion').inputValue(), '-1')
    assert.equal(await page.locator('#front').isChecked(), false)
    if (i === 0) await shot('walk')
    await page.keyboard.down('Shift')
    await wait(470)
    if (i === 1) await shot('sprint')
    await key('Space')
    await page.waitForSelector('#jump:disabled', { state: 'attached', timeout: 2000 })
    await wait(200)
    if (i === 2) await shot('jump')
    await page.keyboard.down('d')
    await wait(190)
    await page.keyboard.up('d')
    await page.keyboard.up('Shift')
    await page.keyboard.up('w')
    await page.waitForSelector('#jump:enabled', { state: 'attached', timeout: 3500 })
    await wait(450)
    assert.equal(await down.count(), 0)
    const [x, z] = await pos()
    assert.ok(z < start[1] - 2 && x > 0.08 && x < 4, name + ' did not steer')
    tested.push({ name, x, z })
  }
  console.log('Jump, midair steering and automatic movement', tested)
  await become(page)
  await arrive('hospital', true)
  await key('u')
  await down.waitFor({ state: 'attached', timeout: 4900 })
  assert.equal(await location(), 'Konoha Hospital · Roof')
  await become(page, 'naruto')
  await wait(950)
  await key('Space')
  await page.waitForSelector('#jump:disabled', { state: 'attached', timeout: 1700 })
  await down.waitFor({ state: 'attached', timeout: 3200 })
  await shot('hospital-roof')
  await page.keyboard.down('s')
  await page.waitForSelector('#jump[hidden]', { state: 'attached', timeout: 3500 })
  await page.keyboard.up('s')
  await hop.waitFor({ state: 'attached', timeout: 4500 })
  assert.equal(await down.count(), 0)
  await page.locator('#action').getByText('Enter Konoha Hospital').waitFor({ timeout: 2600 })
  assert.equal(await location(), 'Konoha Hospital')
  const exit = await pos()
  assert.ok(exit[1] > -55)
  await shot('land')
  console.log('Walked off a roof onto the street', exit)
  await key('Space')
  await key('Alt+Digit3')
  await wait(860)
  assert.deepEqual(await pos(), start)
  assert.ok(await hop.isEnabled())
  await become(page)
  await arrive('exam-tower', true)
  await key('u')
  await down.waitFor({ state: 'attached', timeout: 4900 })
  await shot('highlands')
  await key('o')
  await page.locator('#action').getByText('Enter Central Exam Tower').waitFor({ timeout: 4500 })
  await arrive('lot--1-2-5')
  await page.keyboard.down('s')
  await wait(2520)
  await page.keyboard.up('s')
  await wait(400)
  await page.mouse.move(700, 400)
  await page.mouse.down()
  await page.mouse.move(700, 327)
  await page.mouse.up()
  await shot('balcony')
  await page.close()
  const touch = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  await unlockParty(touch)
  touch.on('pageerror', (e) => errors.push(e.message))
  await touch.goto(server.resolvedUrls.local[0] + '?site=ichiraku&door')
  await touch.locator('#jump').tap()
  await touch.waitForSelector('#jump:disabled')
  await touch.waitForSelector('#jump:enabled')
  await touch.locator('#leap').tap()
  await touch.locator('#drop').waitFor()
  await touch.locator('#drop').tap()
  await touch.locator('#action').getByText('Enter Ichiraku Ramen').waitFor()
  assert.deepEqual(errors, [])
  if (save)
    await writeFile(
      dir + '/motion.json',
      JSON.stringify(
        { browser: browser.version(), drawingBuffer, start, tested, exit, touch: true, errors },
        null,
        2,
      ) + '\n',
    )
  console.log('Passed travel interruption and touch jump, roof and descent')
} finally {
  await browser?.close()
  await server.close()
}
