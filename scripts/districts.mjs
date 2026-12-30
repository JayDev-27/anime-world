import { fixture } from './form-fixture.mjs'
import { buildings, sites } from '../src/world/naruto/maps/city.js'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { argv } from 'node:process'
import console from 'node:console'
import { become, chromium } from './chrome.mjs'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const expansion = argv.includes('--expansion')
const dir = argv.includes('--movement')
  ? 'docs/captures/motion'
  : expansion
    ? 'docs/captures/forest'
    : 'docs/captures/districts'
const additions = new Set([
  'ichiraku',
  'counter',
  'woods',
  'exam-tower',
  'inside-exam-tower',
  'roof-exam-tower',
  'canopy',
  'ravine',
  'south-bank',
  'old-growth',
  'forest-map',
  'forest-mobile',
  'gate-return',
  'village-map',
])
const save = argv.includes('--capture')
let browser
try {
  await mkdir(dir, { recursive: true })
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  const trackErrors = (target) => {
    target.on('pageerror', (e) => errors.push(e.message))
    target.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
  }
  trackErrors(page)
  const press = (k) => page.keyboard.press(k)
  const enter = page.locator('#action')
  const map = page.locator('#atlas')
  const shot = async (name) => {
    if (!save || (expansion && !additions.has(name))) return
    await page.waitForTimeout(220)
    await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 91 })
  }
  await page.goto(server.resolvedUrls.local[0] + '?view=skyline')
  await page.waitForSelector('body > canvas')
  await page.waitForTimeout(1400)
  await press('w')
  await become(page, 'naruto')
  await page.getByText('Market street', { exact: true }).waitFor()
  await press('b')
  await press('h')
  const costumes = ['Naruto', 'Sasuke Uchiha', 'Kakashi', 'Sakura', 'Itachi']
  for (const [i, name] of costumes.entries()) {
    if (i) await become(page, name.toLowerCase())
    assert.equal(await page.locator('#model-slot').inputValue(), String(i))
    if (save && !expansion) {
      await page.waitForTimeout(980)
      await shot('form-' + name.toLowerCase())
    }
  }
  await press('c')
  await page.locator('#motion').selectOption({ label: 'Invocation' })
  await press('Escape')
  await shot('gesture')
  await press('b')
  await become(page)
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForTimeout(960)
  await shot('sprint')
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await press('h')
  await press('m')
  await page.locator('#find-site').pressSequentially('ramen')
  await map.locator('[data-door="ichiraku"]').click()
  await enter.getByText('Enter Ichiraku Ramen').waitFor()
  await shot('counter')
  await press('f')
  await enter.getByText('Leave Ichiraku Ramen').waitFor()
  await become(page, 'naruto')
  await press('f')
  await enter.getByText('Enter Ichiraku Ramen').waitFor()
  await page.mouse.move(300, 300)
  await page.mouse.down()
  await page.mouse.move(1126, 300)
  await page.mouse.up()
  await press('u')
  await page.locator('#drop:not([hidden])').waitFor({ state: 'attached', timeout: 5500 })
  await become(page, 'sasuke uchiha')
  await page.waitForTimeout(900)
  await shot('form-on-roof')
  await page.mouse.move(600, 340)
  await page.mouse.down()
  await page.mouse.move(187, 340, { steps: 12 })
  await page.mouse.up()
  await shot('roof-camera')
  await become(page)
  assert.equal(await page.locator('#model-slot').inputValue(), '-1')
  console.log('Tested shinobi switching on the street, in a room and on a rooftop')
  const tested = []
  for (const a of buildings) {
    await press('m')
    await map.waitFor()
    await map.locator('[data-door="' + a.id + '"]').click()
    await enter.getByText('Enter ' + a.name).waitFor({ timeout: 3500 })
    await press('f')
    await enter.getByText('Leave ' + a.name).waitFor({ timeout: 3500 })
    if (
      [
        'tower',
        'ichiraku',
        'academy',
        'hospital',
        'apartment',
        'yamanaka',
        'aviary',
        'shrine',
        'dojo',
        'exam-tower',
      ].includes(a.id)
    ) {
      await shot('inside-' + a.id)
      await page.keyboard.down('w')
      await page.waitForTimeout(200)
      await page.keyboard.up('w')
    }
    await press('f')
    await enter.getByText('Enter ' + a.name).waitFor({ timeout: 3500 })
    tested.push(a.id)
  }
  console.log('Doorway round trips', tested.length)
  const roofs = []
  for (const id of ['hospital', 'academy', 'ichiraku', 'tower', 'apartment', 'exam-tower']) {
    const a = buildings.find((a) => a.id === id)
    await press('m')
    await map.locator('[data-door="' + id + '"]').click()
    await page.locator('#leap:not([hidden])').waitFor({ state: 'attached', timeout: 3500 })
    await press('u')
    await page.locator('#drop:not([hidden])').waitFor({ state: 'attached', timeout: 5500 })
    assert.equal(await page.locator('#place').textContent(), a.name + ' · Roof')
    await shot('roof-' + id)
    await press('o')
    await enter.getByText('Enter ' + a.name).waitFor({ timeout: 5500 })
    roofs.push(id)
  }
  console.log('Roof and door returns', roofs)
  const travel = []
  for (const site of sites) {
    await press('m')
    await map.waitFor()
    await map.locator('[data-site="' + site.id + '"]').click()
    assert.equal(await page.locator('#place').textContent(), site.name)
    if (site.market) await enter.waitFor({ state: 'hidden', timeout: 3200 })
    if (
      [
        'rock',
        'clan',
        'shrine',
        'river',
        'field',
        'academy',
        'hospital',
        'ichiraku',
        'arena',
        'apartment',
        'memorial',
        'woods',
        'canopy',
        'old-growth',
        'ravine',
        'south-bank',
        'exam-tower',
      ].includes(site.id)
    )
      await shot(site.id)
    if (site.id === 'rock') {
      await enter.getByText('Take summit trail').waitFor({ timeout: 3000 })
      await press('f')
      await enter.getByText('Return to Hokage Rock').waitFor({ timeout: 3000 })
      await page.keyboard.down('a')
      await page.waitForTimeout(410)
      await page.keyboard.up('a')
      assert.equal(await page.locator('#place').textContent(), 'Summit trail')
      await press('f')
      await enter.getByText('Take summit trail').waitFor({ timeout: 3000 })
    }
    travel.push(site.id)
  }
  // Pick an explicit anchor. New village destinations can follow the forest.
  await press('m')
  await map.locator('[data-site="canopy"]').click()
  await press('m')
  assert.equal(await page.locator('#forest-view').getAttribute('aria-pressed'), 'true')
  await shot('forest-map')
  await page.locator('#village-view').click()
  await shot(expansion ? 'village-map' : 'map')
  const chart = page.locator('#chart')
  assert.equal(await chart.locator('[data-lot]').count(), buildings.length)
  const svg = page.locator('#atlas-map')
  const fit = await svg.getAttribute('viewBox')
  await page.locator('#zoom-in').click()
  const magnified = await svg.getAttribute('viewBox')
  assert.notEqual(magnified, fit)
  const { x, y, width, height } = await svg.boundingBox()
  await page.mouse.move(x + width * 0.48, y + height * 0.5)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.74, y + height * 0.5, { steps: 6 })
  await page.mouse.up()
  assert.notEqual(await svg.getAttribute('viewBox'), magnified)
  assert.ok(await map.isVisible())
  await page.locator('#map-reset').click()
  assert.equal(await svg.getAttribute('viewBox'), fit)
  const house = buildings.find((a) => !a.market && !a.landmark)
  await map.locator('[data-lot="' + house.id + '"]').click()
  await enter.getByText('Enter ' + house.name).waitFor({ timeout: 3500 })
  // Go the long way in. Walk through the open gate, enter, exit facing
  // north and walk back through the fence without using a map shortcut.
  await press('m')
  await map.locator('[data-site="woods"]').click()
  const runTo = async (destination) => {
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    try {
      await destination.waitFor({ timeout: 35000 })
    } finally {
      await page.keyboard.up('w')
      await page.keyboard.up('Shift')
    }
  }
  await runTo(enter.getByText('Enter Central Exam Tower'))
  await press('f')
  await enter.getByText('Leave Central Exam Tower').waitFor({ timeout: 3000 })
  await press('f')
  // The return view is 18 m inside the north gate. Read the player's
  // world-space position from the existing map, independent of frame rate.
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForFunction(
    (here) => here.transform.baseVal.getItem(0).matrix.f <= 97,
    await page.locator('#here').elementHandle(),
    { timeout: 35000 },
  )
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await shot('gate-return')
  await runTo(page.locator('#place').filter({ hasText: /^Forest road$/ }))
  console.log('Walked from the gate into the tower hall and back to the village road')
  await press('Alt+Digit3')
  await press('c')
  await page.locator('#wardrobe summary').click()
  const picker = page.locator('#model-files')
  const slots = page.locator('#model-slot')
  await picker.setInputFiles([fixture('Amber'), fixture('Indigo')])
  await page.locator('#motion option[value="1"]').waitFor({ state: 'attached', timeout: 5000 })
  assert.equal(await slots.inputValue(), '0')
  await page.locator('#motion').selectOption({ label: 'Run' })
  await press('Escape')
  await press('i')
  assert.equal(await slots.inputValue(), '1')
  assert.equal(await page.locator('#motion').inputValue(), '-1')
  await press('c')
  await picker.setInputFiles({
    ...fixture('Broken'),
    buffer: fixture('Broken').buffer.subarray(0, 10),
  })
  await page
    .locator('#form-status')
    .getByText(/Could not load/)
    .waitFor({ timeout: 3500 })
  assert.equal(await slots.inputValue(), '1')
  await page.locator('#clear-forms').click()
  assert.equal(await slots.inputValue(), '-1')
  await press('Escape')
  console.log('Local form import, animation menu, switching, error recovery and release passed')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('.map').click()
  await page.locator('#forest-view').click()
  await shot('forest-mobile')
  await map.locator('[data-site="canopy"]').click()
  assert.equal(await page.locator('#place').textContent(), 'Forest of Death')
  await page.locator('.map').click()
  assert.equal(await page.locator('#forest-view').getAttribute('aria-pressed'), 'true')
  await page.locator('#village-view').click()
  await map.locator('[data-site="river"]').click()
  assert.equal(await page.locator('#place').textContent(), 'Naka River')
  await page.close()
  const touch = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  })
  trackErrors(touch)
  await touch.goto(server.resolvedUrls.local[0] + '?site=canopy')
  await touch.waitForSelector('body > canvas')
  const taps = []
  for (const id of ['exam-tower', 'ichiraku', 'academy', 'apartment']) {
    await touch.locator('.map').tap()
    await touch.locator('#atlas [data-door="' + id + '"]').tap()
    const prompt = touch.locator('#action')
    const { name } = buildings.find((a) => a.id === id)
    await prompt.getByText('Enter ' + name).waitFor({ timeout: 4500 })
    await prompt.tap()
    await prompt.getByText('Leave ' + name).waitFor({ timeout: 4500 })
    await prompt.tap()
    await prompt.getByText('Enter ' + name).waitFor({ timeout: 4500 })
    taps.push(id)
  }
  await touch.close()
  console.log('Touchscreen emulation at 844 by 390', taps)
  assert.deepEqual(errors, [])
  console.log('Visited all destinations and checked portrait navigation', travel.length)
  if (save)
    await writeFile(
      dir + '/checks.json',
      JSON.stringify(
        {
          browser: browser.version(),
          tested,
          travel,
          roofs,
          costumes,
          formFixture: true,
          forestWalkReturn: true,
          portraitMap: true,
          touchDoors: taps,
          errors,
        },
        null,
        2,
      ) + '\n',
    )
} finally {
  await browser?.close()
  await server.close()
}
