/* global AudioNode, AudioBufferSourceNode, OscillatorNode, DynamicsCompressorNode, GainNode, document, window, navigator, localStorage, performance */
import assert from 'node:assert/strict'
import console from 'node:console'
import { argv, env } from 'node:process'
import { chromium } from './chrome.mjs'
import { preview } from 'vite'
import { explorationFov, storageKey } from '../src/entry/options.js'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const autoFallback = argv.includes('--no-gpu')
const backend = autoFallback || argv.includes('--gl') ? 'webgl2' : 'webgpu'
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1336, height: 752 } })
  page.setDefaultTimeout(90000)
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  await page.addInitScript((noGpu) => {
    if (noGpu) Object.defineProperty(navigator, 'gpu', { value: undefined })
    // Listen to the actual graph without muting the computer, requesting a
    // microphone, or replacing the synthesis/audio clock with a mock.
    const state = (window.measureMix = {
      voices: 0,
      loops: 0,
      ends: 0,
      steps: 0,
      outputs: [],
      frame: null,
      submissions: 0,
    })
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...rest) {
      // The master volume runs through a limiter on its way out.
      if (target instanceof DynamicsCompressorNode && this instanceof GainNode)
        state.outputs.push(this)
      return connect.call(this, target, ...rest)
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) {
        ++state.loops
        this.addEventListener('ended', () => state.ends++, { once: true })
      } else ++state.steps
      return start.apply(this, args)
    }
    const bell = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      state.voices++
      return bell.apply(this, args)
    }
    window.addEventListener('realm-frame', (e) => {
      state.frame = e.detail
      state.submissions++
    })
  }, autoFallback)
  const click = (sel) => page.locator(sel).click()
  const key = (k) => page.keyboard.press(k)
  const visible = (sel) => page.locator(sel).waitFor()
  const active = async () => {
    await page.locator('#launch,#crossing-veil').first().waitFor({ state: 'detached' })
    await visible('body > canvas')
    assert.equal(await page.locator('body > canvas').getAttribute('data-backend'), backend)
  }
  const mix = () =>
    page.evaluate(() => {
      const { outputs, loops, ends, voices, steps, frame } = window.measureMix
      return {
        gains: outputs.map((o) => +o.gain.value.toFixed(3)),
        loops,
        ends,
        voices,
        steps,
        fov: frame?.fov,
        shadows: frame?.shadows,
      }
    })
  const frame = async (fov, shadows) => {
    await page.waitForFunction(
      ({ fov, shadows }) => {
        const f = window.measureMix.frame
        return f && Math.abs(f.fov - fov) < 0.1 && f.shadows === shadows
      },
      { fov, shadows },
      { timeout: 10000 },
    )
  }
  const settings = async () => {
    await click('#preferences-toggle')
    await visible('#preferences[open]')
  }
  const gate = async (id) => {
    await key('Backquote')
    await click('#companion [data-action=gates]')
    await click('#companion [data-gate=' + id + ']')
    await page.waitForURL((u) => u.searchParams.get('gate') === id)
    await active()
  }
  await page.goto(url + '?realm=sand&measure' + (autoFallback ? '' : '&backend=' + backend))
  await active()
  const origin = await page.evaluate(() => performance.timeOrigin)
  await frame(69, true)
  assert.deepEqual((await mix()).gains, [], 'Must wait for user activation')
  await key('n')
  await page.waitForFunction(() => window.measureMix.loops === 1)
  await page.keyboard.down('d')
  try {
    await page.waitForFunction(() => window.measureMix.steps > 0 && window.measureMix.outputs.length, undefined, { timeout: 6000 })
  } finally {
    await page.keyboard.up('d')
  }
  const first = await mix()
  console.log(backend, autoFallback ? 'automatic fallback' : 'requested', first)
  assert.deepEqual(first.gains, [0.7])
  await settings()
  await click('#tab-audio')
  const submissions = () => page.evaluate(() => window.measureMix.submissions)
  await page.waitForTimeout(500)
  const parked = await submissions()
  await page.waitForTimeout(400)
  assert.equal(await submissions(), parked, 'The paused world kept submitting frames')
  await page.locator('#pref-volume').press('Home')
  await page.waitForFunction((at) => window.measureMix.submissions > at, parked)
  await page.waitForFunction(() => window.measureMix.outputs[0].gain.value === 0)
  await key('Escape')
  await key('n')
  await key('n')
  assert.deepEqual((await mix()).gains, [0])
  await settings()
  await click('#tab-audio')
  await page.locator('#pref-volume').press('End')
  await page.waitForFunction(() => window.measureMix.outputs[0].gain.value > 0.999)
  await click('#tab-graphics')
  await page.locator('#pref-shadows').selectOption('off')
  await click('#tab-display')
  await page.locator('#pref-fov').press('Home')
  await key('Escape')
  await frame(explorationFov(40, 'sand'), false)
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).values, storageKey)
  assert.equal(saved.volume, 100)
  assert.equal(saved.fov, 40)
  assert.equal(saved.shadows, 'off')
  const before = await mix()
  assert.ok(before.voices > 0, 'The settings must produce sound after unmuting')
  await gate('leaf')
  console.log('Arrival lens', await mix())
  // The landing widens for the arch until the traveler is nine metres away.
  await page.keyboard.down('w')
  try {
    await frame(40, false)
  } finally {
    await page.keyboard.up('w')
  }
  await page.waitForFunction(() => window.measureMix.ends === 1)
  assert.equal(await page.evaluate(() => performance.timeOrigin), origin)
  const after = await mix()
  assert.deepEqual(after.gains, [1])
  assert.ok(after.voices > before.voices, 'Transfer should sound on the same bus')
  console.log('Gate transfer', after)
  await settings()
  await click('#tab-graphics')
  await page.locator('#pref-shadows').selectOption('high')
  await key('Escape')
  await frame(40, true)
  await key('m')
  await visible('#atlas[open]')
  const clusters = page.locator('#atlas-map .pin.cluster:visible')
  const scale = () => page.locator('#atlas-map').evaluate((e) => e.viewBox.baseVal.width)
  const beforeZoom = await scale()
  const target = clusters.first()
  assert.match(await target.getAttribute('aria-label'), /^Zoom to (?:[2-9]|\d{2,}) places near /)
  await target.focus()
  await key('Enter')
  assert.ok((await scale()) < beforeZoom, 'Cluster zoom ignored keyboard activation')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'atlas-map')
  await key('/')
  await page.locator('#find-site').fill('Tea')
  assert.ok((await page.locator('#atlas-map .pin.unmatched').count()) > 0)
  assert.equal(await page.locator('#atlas-map .pin.unmatched:visible').count(), 0)
  await page.locator('#find-site').fill('')
  assert.equal(await page.locator('#atlas-map .pin.unmatched').count(), 0)
  await key('Escape')
  await gate('swordsmith')
  await frame(explorationFov(40, 'demon-slayer'), true)
  await gate('water')
  await frame(explorationFov(40, 'water-seven'), true)
  assert.equal(await page.evaluate(() => performance.timeOrigin), origin)
  assert.deepEqual((await mix()).gains, [1])
  console.log(
    'FOV, live sun shadows, audio disposal, clustered map and keyboard focus passed',
    await mix(),
  )
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.log(errors.slice(0, 5))
  await browser.close()
  await server?.close()
}
