/* global document,console,process,requestAnimationFrame,performance,Image */
import { URL } from 'node:url'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
const out = 'references'
const fast = process.env.FAST === '1'
const slot = process.env.TRAVELER === 'male' ? 'male' : 'female'
const capture = process.env.CAPTURE === '1'
if (capture) await mkdir(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const page = await browser.newPage({
  viewport: { width: 2560, height: 1440 },
  reducedMotion: fast ? 'reduce' : 'no-preference',
})
const url = process.env.VALLEY || 'http://localhost:5247/'
const failures = []
let origin, started
async function warmChecks() {
  const state = await page.evaluate(() => ({
    origin: performance.timeOrigin,
    canvases: document.querySelectorAll('body > canvas').length,
  }))
  origin ??= state.origin
  assert.equal(state.origin, origin, 'the page must survive every portal')
  assert.equal(state.canvases, 1)
  return { milliseconds: Date.now() - started }
}
page.setDefaultTimeout(45000)
page.on('pageerror', (e) => {
  failures.push(e.message)
  console.log(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    failures.push(m.text())
    console.log(m.text().slice(0, 320))
  }
})
const reviewed = new Map()
const position = () => page.locator('body > canvas').getAttribute('data-position')
async function shot(id) {
  const where = await position()
  console.log(id, page.url(), where ?? '')
  if (!capture || reviewed.has(id)) return
  const jpg = await page.screenshot({ type: 'jpeg', quality: 89 })
  // Compare a small, blurred view of the scene. A new URL or a few moved
  // particles must not pass for a new camera angle.
  const pixels = await page.evaluate(async (data) => {
    const image = new Image()
    image.src = 'data:image/jpeg;base64,' + data
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 48
    canvas.height = 27
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, 48, 27)
    return Array.from(context.getImageData(0, 0, 48, 27).data)
  }, jpg.toString('base64'))
  for (const [name, previous] of reviewed) {
    const difference = pixels.reduce((n, c, i) => n + Math.abs(c - previous[i]), 0) / pixels.length
    assert.ok(difference > 4, 'Repeated view ' + name + ' → ' + id)
  }
  reviewed.set(id, pixels)
  await writeFile(out + '/portal-' + id + '.jpg', jpg)
}
const cdp = process.env.GC === '1' ? await page.context().newCDPSession(page) : null
async function measure(id) {
  await page.waitForTimeout(1200)
  console.log(
    id,
    await page.evaluate(async () => {
      const surface = document.querySelector('body > canvas')
      const times = []
      let last = await new Promise(requestAnimationFrame)
      for (let i = 0; i < 80; i++) {
        const t = await new Promise(requestAnimationFrame)
        times.push(t - last)
        last = t
      }
      times.sort((a, b) => a - b)
      return [
        surface.dataset.adapter || surface.dataset.backend,
        surface.width,
        surface.height,
        ...[39, 75, 79].map((i) => +times[i].toFixed(2)),
        performance.memory?.usedJSHeapSize,
      ]
    }),
  )
}
async function controls() {
  const map = page.locator('dialog[open]:not(#preferences), #ridge-atlas:not([hidden])')
  await page.keyboard.press('m')
  await map.waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  await map.waitFor({ state: 'hidden' })
  await page.locator('#preferences-toggle').click()
  await page.waitForSelector('#preferences[open]')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#preferences', { state: 'hidden' })
  if (cdp) {
    await cdp.send('HeapProfiler.collectGarbage')
    console.log('Live heap', (await cdp.send('Runtime.getHeapUsage')).usedSize)
  }
}
async function gate(id) {
  await page.waitForURL((u) => u.searchParams.get('gate') === id)
  await page.waitForSelector('#companion-toggle')
  await page.waitForSelector('#crossing-veil', { state: 'detached' })
  await page.waitForTimeout(1200)
  // Everyone comes out with their back to the portal and walks back to use it.
  assert.equal(await page.locator('#waygate:visible').count(), 0)
  await page.keyboard.down('s')
  await page.waitForSelector('#waygate[data-gate="' + id + '"]:visible')
  await page.keyboard.up('s')
  assert.equal(await page.evaluate(() => document.body.dataset.traveler), slot)
  assert.equal(await page.evaluate(() => document.body.dataset.travelerModel), slot + '-v2')
  console.log('Ready', id, await warmChecks())
  assert.equal(new URL(page.url()).searchParams.get('gate'), id)
  await shot(id)
  await measure(id)
  await controls()
  await page.waitForSelector('#waygate:visible')
}
async function back(id) {
  await page.waitForURL((u) => u.searchParams.get('gate') === id, { waitUntil: 'commit' })
  await page.waitForSelector('#companion-toggle')
  await page.waitForSelector('#crossing-veil', { state: 'detached' })
  await page.waitForTimeout(1200)
  await page.keyboard.down('s')
  await page.waitForSelector('#waygate[data-gate="' + id + '"]:visible')
  await page.keyboard.up('s')
}
async function through(next, method = 'walk') {
  started = Date.now()
  assert.equal(await page.getAttribute('#waygate', 'data-target'), next)
  if (method === 'walk') {
    await page.keyboard.down('s')
    try {
      // Reduced motion can complete the veil between two selector polls.
      await page.waitForURL((u) => u.searchParams.get('gate') === next, {
        waitUntil: 'commit',
        timeout: 12000,
      })
    } finally {
      await page.keyboard.up('s')
    }
  } else if (method === 'enter') await page.keyboard.press('Enter')
  else await page.getByRole('button', { name: 'Travel through portal' }).click()
  await page.waitForURL((u) => u.searchParams.get('gate') === next)
  await page.waitForSelector('body > canvas')
}
try {
  console.log(browser.version())
  started = Date.now()
  await page.goto(url + '?play=1&gate=leaf&traveler=' + slot)
  await gate('leaf')
  await page.keyboard.press('BracketRight')
  assert.equal(await page.getAttribute('#waygate', 'data-target'), 'water')
  await page.getByRole('button', { name: 'Previous destination' }).click()
  await through('ocean')
  await page.waitForSelector('canvas[data-view="rescue"]')
  await page.waitForSelector('#crossing-veil', { state: 'detached' })
  assert.equal(await position(), '-23.00,388.00')
  assert.equal(await page.evaluate(() => document.body.dataset.castawayModel), 'sailor-v2')
  console.log('Ready', 'ocean', await warmChecks())
  await shot('ocean')
  await measure('ocean')
  await controls()
  await page.keyboard.down('w')
  await page.waitForSelector('#travel:visible')
  await page.keyboard.up('w')
  const [x, z] = (await position()).split(',').map(Number)
  assert.ok(Math.hypot(x + 23, z - 380) <= 2.3)
  await shot('help')
  await page.keyboard.press('f')
  await page.waitForSelector('canvas[data-view="boarding"]')
  assert.equal(
    await page.locator('#voyage-line b').textContent(),
    slot === 'male' ? 'Alex' : 'Anya',
  )
  if (fast) await page.keyboard.press('f')
  else {
    await page.waitForTimeout(3200)
    await shot('boarding')
  }
  await page.waitForSelector('canvas[data-view="voyage"]')
  if (fast) await page.keyboard.press('f')
  else {
    await page.waitForTimeout(2900)
    await shot('voyage')
    const before = Number((await position()).split(',')[1])
    await page.waitForTimeout(6900)
    await shot('crew')
    assert.ok(Number((await position()).split(',')[1]) < before - 40)
  }
  await gate('water')
  // The gate check walks back a few steps, so only the quay is fixed.
  const [quayX, quayZ] = (await position()).split(',').map(Number)
  assert.ok(quayX === -23 && quayZ > 83 && quayZ < 88, quayX + ',' + quayZ)
  assert.equal(await page.locator('#voyage-line').isVisible(), false)
  await through('sand')
  await gate('sand')
  if (fast) {
    // An atlas shortcut in a portal visit keeps the same traveler and
    // browser history. Story expeditions still have a separate resume path.
    await page.keyboard.press('m')
    await page.locator('#forest-view').click()
    await back('leaf')
    await warmChecks()
    assert.equal(await page.evaluate(() => document.body.dataset.travelerModel), slot + '-v2')
    await page.goBack()
    await back('sand')
    await warmChecks()
  }
  await page.keyboard.press('r')
  await page.waitForTimeout(450)
  await shot('trail')
  await page.keyboard.press('r')
  await back('sand')
  await through('swordsmith', 'enter')
  await gate('swordsmith')
  await through('clover', 'enter')
  await gate('clover')
  await through('enies', 'click')
  await gate('enies')
  const [courtX, courtZ] = (await position()).split(',').map(Number)
  // Out of the arch on the pier corner, heading for the main gate.
  assert.ok(courtX > 772 && courtX < 780 && courtZ > 74 && courtZ < 81, courtX + ',' + courtZ)
  await through('leaf')
  await gate('leaf')
  assert.deepEqual(failures, [])
  console.log('Circuit passed', slot, reviewed.size, 'distinct captures')
} finally {
  await browser.close()
}
