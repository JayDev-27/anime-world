/* global document, localStorage, window, performance */
// Measure only actual game submissions. The dial deliberately freezes the
// renderer. Include input latency separately from continuous frame intervals.
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import { cpus } from 'node:os'
import { argv, env } from 'node:process'
import { URLSearchParams } from 'node:url'
import { chromium } from './chrome.mjs'
import { environment, stats } from './frame-sample.mjs'
import { storageKey, version } from '../src/entry/options.js'
import { realms, passageURL } from '../src/shared/realm-path.js'
import { expeditions, expeditionURL } from '../src/shared/expeditions.js'

const origin = (env.ORIGIN || 'http://127.0.0.1:5174').replace(/\/$/, '')
const out = env.SHOTS || 'references/clock-pacing'
const route = env.REALMS?.split(',') || [
  ...Object.keys(realms),
  ...Object.keys(expeditions).map((id) => id + '-outer'),
]
const laps = Number(env.LAPS || 1)
assert.ok(Number.isInteger(laps) && laps > 0)
const backend = argv.includes('--gl') ? 'webgl2' : 'webgpu'
const viewport = { width: 2560, height: 1440 }
const browser = await chromium.launch({
  executablePath: env.TEST_BROWSER,
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const report = {
  start: environment(), browser: browser.version(), cpu: cpus()[0].model,
  viewport, backend, quality: 'auto', origin, laps, route, visits: [],
}
function summarize(frames) {
  assert.ok(frames.length > 1, 'Missing game submissions')
  const times = frames.map((f) => f.t)
  const max = (field) => Math.max(...frames.map((f) => f[field]))
  return {
    ...stats(times),
    peakDraws: max('drawCalls'), peakTriangles: max('triangles'),
    trackedGpuMB: +(max('total') / 1e6).toFixed(2),
    phases: [...new Set(frames.map((f) => f.light))],
    intervalsMs: times.slice(1).map((t, i) => +(t - times[i]).toFixed(2)),
  }
}
function install([key, v]) {
  localStorage.setItem(key, JSON.stringify({
    version: v, values: { quality: 'auto', steady: false, mouseLook: false },
  }))
  const run = window.clockSample = { frames: [], wrongSize: false }
  window.addEventListener('realm-frame', ({ detail }) => {
    if (document.querySelector('#launch,#crossing-veil,dialog[open]')) return
    const { width, height, drawCalls, triangles, total } = detail
    if (width !== 2560 || height !== 1440) run.wrongSize = true
    const t = document.timeline.currentTime ?? detail.time
    if (run.frames.at(-1)?.t === t) run.frames.pop()
    run.frames.push({
      t, drawCalls, triangles, total, submitted: detail.time,
      light: document.querySelector('body > canvas')?.dataset.light,
      changing: !!document.getElementById('clock-passage'),
    })
  })
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && document.querySelector('#world-clock[open]')) {
      run.input = performance.now()
      run.frames.length = 0
    }
  }, true)
}
try {
  await mkdir(out, { recursive: true })
  // Reuse the browser's HTTP cache, with a fresh document for every entrance.
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' })
  await context.addInitScript(install, [storageKey, version])
  for (const name of route) {
    const outer = name.endsWith('-outer')
    const id = outer ? name.slice(0, -6) : name
    const path = outer ? expeditionURL(id, new URLSearchParams(), 'male') : passageURL(id, 'male')
    const page = await context.newPage()
    const row = { name, env: environment(), transitions: [], errors: [] }
    report.visits.push(row)
    page.setDefaultTimeout(90000)
    page.on('pageerror', (e) => row.errors.push(e.message.slice(0, 300)))
    page.on('console', (m) => {
      if (m.type() === 'error') row.errors.push(m.text().slice(0, 300))
    })
    const shot = async (label) => {
      if (argv.includes('--shots'))
        await page.screenshot({ path: out + '/' + name + '-' + label + '.jpg', quality: 90 })
    }
    const press = (key) => page.keyboard.press(key)
    try {
      await page.goto(origin + '/' + path + '&measure=1&backend=' + backend, { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => window.clockSample.frames.length >= 12)
      const canvas = page.locator('body > canvas')
      row.surface = await canvas.evaluate((c) => [c.dataset.backend, c.width, c.height, c.dataset.light, c.dataset.adapter])
      assert.deepEqual(row.surface.slice(0, 4), [backend, 2560, 1440, 'day'])
      await page.waitForTimeout(1250)
      await page.evaluate(() => { window.clockSample.frames.length = 0 })
      await page.waitForFunction(() => {
        const frames = window.clockSample.frames
        return frames.length > 4 && frames.at(-1).t - frames[0].t >= 1250
      })
      row.idle = summarize(await page.evaluate(() => window.clockSample.frames))
      await shot('arrival')
      for (let lap = 1; lap <= laps; lap++) {
        for (const phase of ['night', 'day']) {
          await press('Shift+Backquote')
          await page.locator('#companion[open]').waitFor()
          await press('ArrowUp')
          await press('Enter')
          const dial = page.locator('#world-clock[open] .wc-dial')
          await dial.waitFor()
          await page.waitForTimeout(300)
          const box = await dial.boundingBox()
          await page.mouse.click(box.x + box.width / 2, box.y + box.height * (phase === 'night' ? 0.85 : 0.15))
          const selected = await page.locator('#world-clock [data-time]').innerText()
          assert.equal(selected, phase === 'night' ? '00:00' : '12:00')
          await press('Enter')
          await page.waitForFunction((light) => {
            const { frames } = window.clockSample
            const last = frames.at(-1)
            return last && !last.changing && last.light === light &&
              !document.querySelector('dialog[open],#clock-passage')
          }, phase, { timeout: 30000 })
          // Keep several post-transition frames to catch delayed GPU work.
          await page.waitForFunction(() => window.clockSample.frames.length >= 8 &&
            window.clockSample.frames.slice(-6).every((f) => !f.changing))
          const data = await page.evaluate(() => window.clockSample)
          assert.equal(data.wrongSize, false)
          assert.ok(data.frames.some((f) => f.changing), 'The wait was instantaneous')
          const stop = data.frames.findLastIndex((f) => f.changing)
          const sample = summarize(data.frames.slice(0, stop + 2))
          assert.equal(sample.phases.at(-1), phase)
          const intermediate = phase === 'night' ? 'sunset' : 'morning'
          assert.ok(sample.phases.includes(intermediate), 'No rendered ' + intermediate + ' frames')
          row.transitions.push({
            lap, phase, firstSubmitMs: +(data.frames[0].submitted - data.input).toFixed(2),
            ...sample, resumed: stats(data.frames.slice(stop + 1).map((f) => f.t)),
          })
          if (lap === 1) await shot(phase)
        }
      }
      const cdp = await page.context().newCDPSession(page)
      row.heapMB = Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize / 1e6)
      await cdp.detach()
    } catch (e) {
      row.errors.push(e.message.slice(0, 440))
      await shot('fail').catch(() => {})
    } finally {
      await page.close()
      console.log(name, 'idle p95', row.idle?.p95,
        ...row.transitions.map((t) => [t.phase, t.median, t.p95, t.max, t.over60HzBudget + '/' + t.intervals]),
        row.errors)
      report.end = environment()
      await writeFile(out + '/report.json', JSON.stringify(report, null, 2) + '\n')
    }
  }
  assert.deepEqual(report.visits.flatMap((r) => r.errors), [])
  const missed = report.visits.filter((r) => r.transitions.some((s) =>
    s.over60HzBudget > 0 || s.resumed.over60HzBudget > 0,
  ))
  console.log('Routes with late transition or resume frames', missed.map((v) => v.name))
  if (argv.includes('--strict')) assert.equal(missed.length, 0)
} finally {
  await browser.close()
}
