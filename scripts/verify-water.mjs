/* global document,performance,requestAnimationFrame */
import { mkdir, writeFile } from 'node:fs/promises'
import { argv } from 'node:process'
import assert from 'node:assert/strict'
import console from 'node:console'
import { become, chromium, unlockParty } from './chrome.mjs'
import { preview } from 'vite'
import { cast } from '../src/world/naruto/character/shinobi.js'

const save = argv.includes('--capture'),
  dir = 'docs/captures/river'
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  if (save) await mkdir(dir, { recursive: true })
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
  await unlockParty(page)
  page.setDefaultTimeout(11000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const key = (k) => page.keyboard.press(k),
    wait = (t) => page.waitForTimeout(t)
  const shot = async (name) => {
    if (save) await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 91 })
  }
  const canvas = page.locator('body > canvas')
  const state = (k, v) =>
    page.waitForFunction(
      ([k, v]) => document.querySelector('body > canvas').dataset[k] === v,
      [k, v],
    )
  const reach = (axis, sign, value) =>
    page.waitForFunction(
      ([axis, sign, value]) => {
        const here = document.getElementById('here').transform.baseVal.getItem(0).matrix
        return sign * here[axis] >= sign * value
      },
      [axis, sign, value],
    )
  const travel = async (id) => {
    await key('m')
    await page.locator('#atlas [data-site="' + id + '"]').click()
    await wait(320)
  }
  const hold = async (k, fast = true) => {
    if (fast) await page.keyboard.down('Shift')
    await page.keyboard.down(k)
  }
  const release = async (k) => {
    await page.keyboard.up(k)
    await page.keyboard.up('Shift')
  }
  await page.goto(server.resolvedUrls.local[0] + '?view=gate&hero=naruto')
  await canvas.waitFor({ timeout: 30000 })
  await page.locator('#launch').waitFor({ state: 'detached', timeout: 60000 })
  await state('mainGate', 'shut')
  await wait(1450)
  await key('h')
  await shot('gate')
  for (const [gate, s, end, back] of [
    ['mainGate', -1, 32, 74],
    ['forestGate', 1, 98, 64],
  ]) {
    if (s === 1) await travel('woods')
    await state(gate, 'shut')
    await hold('w')
    await state(gate, 'moving')
    await wait(s === 1 ? 470 : 750)
    await shot(gate)
    await state(gate, 'open')
    await reach('f', s, end)
    await release('w')
    await state(gate, 'shut')
    await shot(s === 1 ? 'woods' : 'market')
    await hold('s')
    await state(gate, 'open')
    await reach('f', -s, back)
    await release('s')
    await state(gate, 'shut')
    console.log(gate, 'opened, crossed, shut and returned')
  }
  await key('h')
  await page.setViewportSize({ width: 909, height: 711 })
  await travel('tower')
  await state('residence', 'shut')
  await hold('w')
  await state('residence', 'moving')
  await reach('f', -1, -43.1)
  await release('w')
  await state('residence', 'open')
  await wait(280)
  await shot('residence-steps')
  await hold('w', false)
  await reach('f', -1, -49)
  await shot('threshold')
  await reach('f', -1, -54)
  await release('w')
  await page.getByText('Leave Hokage Residence', { exact: false }).waitFor()
  await wait(300)
  await shot('office')
  await key('f')
  await page.getByText('Enter Hokage Residence', { exact: false }).waitFor()
  await shot('porch')
  await page.locator('#action').click()
  await page.getByText('Leave Hokage Residence', { exact: false }).waitFor()
  await hold('s')
  await reach('f', 1, -37)
  await release('s')
  await state('residence', 'shut')
  console.log('Walked into the office, took the guided exit, entered by button and backed out')
  await travel('forest-road')
  await shot('road')
  await hold('w', false)
  await reach('f', 1, 78)
  await shot('border')
  await page.keyboard.down('Shift')
  await reach('f', 1, 107)
  await release('w')
  await wait(350)
  await shot('outskirts')
  await hold('s')
  await reach('f', -1, 65)
  await release('s')
  console.log('Crossed the previous southern limit in both directions at 909 by 711')
  await page.setViewportSize({ width: 1600, height: 900 })
  await travel('river')
  await shot('arrival')
  await key('f')
  await page.locator('#conversation').waitFor()
  await shot('conversation')
  await key('f')
  await key('h')
  await shot('shore')
  await hold('w', false)
  await state('water', 'wading')
  await state('water', 'swimming')
  await wait(2600)
  await shot('crossing')
  await release('w')
  await wait(450)
  await key('b')
  await wait(510)
  await shot('treading')
  await key('Space')
  await state('water', 'wet')
  await state('water', 'swimming')
  await shot('splash')
  await hold('w', false)
  await state('water', 'wading')
  await reach('e', 1, 107)
  await release('w')
  await state('water', 'wet')
  await wait(380)
  await key('b')
  await wait(330)
  await shot('wet')
  await key('b')
  console.log('Entered the river, swam, jumped, surfaced and reached the far bank')
  await key('h')
  const meetings = ['ichiraku', 'river', 'academy', 'hospital', 'uchiha']
  const met = []
  for (const [i, site] of meetings.entries()) {
    const hero = cast[i]
    await become(page)
    await travel(site)
    await page.waitForSelector('#conversation[data-nearby~="' + hero.id + '"]', {
      state: 'attached',
    })
    if (site !== 'river') {
      await hold('w', false)
      await page
        .locator('#action')
        .filter({ hasText: 'Talk to ' + hero.name })
        .waitFor()
      await release('w')
      await wait(250)
    }
    await key('f')
    await page.locator('#conversation').waitFor()
    await wait(180)
    await shot(hero.id)
    await key('f')
    await page.locator('#conversation').waitFor({ state: 'hidden' })
    await become(page, hero.id)
    await page.waitForSelector('#conversation[data-nearby~="' + hero.id + '"]', {
      state: 'detached',
    })
    met.push(hero.name)
    console.log('Talked to', hero.name, 'at', site, 'and switched without a duplicate')
  }
  await travel('ravine')
  await shot('bridge')
  assert.ok(!['swimming', 'wading'].includes(await canvas.getAttribute('data-water')))
  await key('Alt+Digit3')
  await page.waitForFunction(
    () => document.querySelector('body > canvas').dataset.water === 'dry',
    null,
    { timeout: 28000 },
  )
  await key('b')
  await wait(310)
  await shot('dry')
  await key('b')
  await key('Alt+Digit1')
  await wait(470)
  await shot('skyline')
  await page.setViewportSize({ width: 2172, height: 724 })
  await page.waitForFunction(() => document.querySelector('body > canvas').width === 2172)
  await key('h')
  await key('Alt+Digit7')
  await wait(550)
  await shot('panorama')
  await key('h')
  await key('Alt+Digit3')
  await page.setViewportSize({ width: 2560, height: 1440 })
  await become(page, 'naruto')
  await wait(1700)
  const device = await canvas.evaluate((c) => {
    const surface = c
    return {
      gpu: surface.dataset.adapter || surface.dataset.backend,
      size: [c.width, c.height],
    }
  })
  const heap = [],
    samples = [],
    visits = []
  for (let i = 0; i < 3; i++) {
    for (const site of ['village-gate', 'forest-road', 'river', 'canopy', 'ichiraku']) {
      await travel(site)
      const elapsed = await page.evaluate(async () => {
        const stamps = []
        for (let j = 0; j <= 45; j++) stamps.push(await new Promise(requestAnimationFrame))
        return stamps.slice(1).map((v, j) => v - stamps[j])
      })
      samples.push(...elapsed)
      visits.push({ site, trip: i + 1, ...report(elapsed) })
    }
    heap.push(await page.evaluate(() => performance.memory?.usedJSHeapSize))
  }
  function report(values) {
    const sorted = values.slice().sort((a, b) => a - b)
    const q = (k) => Number(sorted[Math.ceil(k * sorted.length) - 1].toFixed(2))
    return {
      samples: sorted.length,
      medianMs: q(0.5),
      p95Ms: q(0.95),
      maxMs: q(1),
      over50ms: sorted.filter((x) => x > 50.1).length,
    }
  }
  const result = {
    browser: 'Chrome ' + browser.version(),
    ...device,
    met,
    errors,
    heap,
    steady: report(samples),
    visits,
  }
  console.log(result.browser, device, heap, result.steady)
  assert.deepEqual(errors, [])
  if (save) await writeFile(dir + '/checks.json', JSON.stringify(result, null, 2) + '\n')
  if (argv.includes('--detail')) {
    await mkdir('docs/captures/detail', { recursive: true })
    await writeFile('docs/captures/detail/checks.json', JSON.stringify(result, null, 2) + '\n')
  }
} finally {
  await browser?.close()
  await server.close()
}
