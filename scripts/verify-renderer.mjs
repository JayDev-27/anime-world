/* global URL, localStorage, performance, document, window */
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import { argv, env } from 'node:process'
import { platform, arch, cpus, loadavg } from 'node:os'
import { execFileSync } from 'node:child_process'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { presets, storageKey, version } from '../src/entry/options.js'

// Production browser run. Use one tab and one renderer at a time. Each timestamp
// corresponds to an animation frame which submitted the final composition.
const option = (name, fallback) =>
  argv.find((a) => a.startsWith('--' + name + '='))?.split('=')[1] ?? fallback
const backend = option('backend', 'webgpu')
const height = Number(option('height', 1080)),
  width = Math.round((height * 16) / 9)
const seconds = Number(option('seconds', 5))
const quality = option('quality', 'ultra')
const laps = Number(option('laps', 2))
const tag = option('tag', quality + '-' + backend + '-' + height)
const save = argv.includes('--capture')
const shots = save || argv.includes('--shots')
const out = save ? 'docs/captures/realm-light' : 'references/realm-light'
const route = option('route', 'street,water,swordsmith,sand,enies,ocean,leaf').split(',')
assert.ok(['webgpu', 'webgl2'].includes(backend))
assert.ok(Object.hasOwn(presets, quality))
assert.ok(
  Number.isFinite(height) && height > 0 && laps >= 1 && seconds >= 1 && /^[a-z0-9-]+$/.test(tag),
)
await mkdir(out, { recursive: true })
const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--enable-precise-memory-info'],
})
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
function environment() {
  const state = { time: new Date().toISOString(), load1m: +loadavg()[0].toFixed(2) }
  if (platform() === 'darwin') {
    try {
      const power = (mode) => execFileSync('/usr/bin/pmset', ['-g', ...mode], { encoding: 'utf8' })
      state.lowPower = power([]).match(/lowpowermode\s+([01])/)?.[1] === '1'
      state.source = power(['batt']).match(/drawing from '([^']+)'/)?.[1]
    } catch {
      /* Headless runners may not expose the energy policy. */
    }
  }
  return state
}
const result = {
  started: environment(),
  browser: browser.version(),
  os: platform() + ' ' + arch(),
  cpu: cpus()[0].model,
  backend,
  quality,
  viewport: [width, height],
  seconds,
  laps,
  route,
  sample:
    'Browser timeline timestamp of each submitted HDR frame after the launch or portal overlay clears. Startup latency, first visible second by submission time, traversal and post-GC heap reported separately.',
  errors: [],
  warnings: [],
  samples: [],
}
function stats(times) {
  if (times.length < 2) return null
  const delta = times.slice(1).map((t, i) => t - times[i])
  const sorted = delta.slice().sort((a, b) => a - b)
  const rank = (p) => +(sorted[Math.ceil(p * delta.length) - 1] ?? 0).toFixed(2)
  const duration = times.at(-1) - times[0]
  let worstSecond = null,
    lo = 0
  for (let i = 0; i < times.length; i++) {
    if (times[i] - times[0] < 999.5) continue
    while (lo + 1 < i && times[i] - times[lo + 1] >= 999.5) lo++
    const fps = ((i - lo) * 1000) / (times[i] - times[lo])
    worstSecond = +Math.min(worstSecond ?? Infinity, fps).toFixed(2)
  }
  return {
    intervals: delta.length,
    ms: +duration.toFixed(1),
    fps: +((1000 * delta.length) / duration).toFixed(2),
    worstSecond,
    median: rank(0.5),
    p95: rank(0.95),
    p99: rank(0.99),
    max: rank(1),
    over50: delta.filter((x) => x > 50.1).length,
    over100: delta.filter((x) => x > 100.1).length,
  }
}
const mb = (n) => +(n / 1e6).toFixed(2)
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  const cdp = await page.context().newCDPSession(page)
  page.setDefaultTimeout(60000)
  page.on('pageerror', (e) => result.errors.push(String(e).slice(0, 500)))
  page.on('console', (m) => {
    if (m.type() === 'error' && result.errors.length < 30)
      result.errors.push(m.text().slice(0, 500))
    if (m.type() === 'warning' && result.warnings.length < 20)
      result.warnings.push(m.text().slice(0, 500))
  })
  await page.addInitScript(
    ({ storageKey, version, quality }) => {
      localStorage.setItem(storageKey, JSON.stringify({ version, values: { quality } }))
      const record = (window.profileSample = { frames: [], hidden: 0 })
      window.addEventListener('realm-frame', (event) => {
        if (document.getElementById('launch') || document.getElementById('crossing-veil')) {
          record.hidden++
          return
        }
        // The document timeline has the same stamp as the current rAF.
        // A prime() submitted outside rAF can share a stamp with the next draw.
        const t = document.timeline.currentTime ?? event.detail.time
        if (record.frames.at(-1)?.[0] === t) record.frames.pop()
        record.frames.push([t, event.detail])
      })
    },
    { storageKey, version, quality },
  )
  const doc = await browser.newBrowserCDPSession()
  const system = await doc.send('SystemInfo.getInfo')
  result.gpu = system.gpu.devices.map((g) => g.deviceString || g.vendorString)
  await doc.detach()
  let origin = null
  for (let lap = 1; lap <= laps; lap++)
    for (const id of route) {
      const direct = {
        street: 'play',
        skyline: 'view=skyline',
        canal: 'view=canal',
        forest: 'site=forest-road',
        battle: 'resume=male',
        village: 'realm=demon-slayer',
        dunes: 'realm=sand',
        canals: 'realm=water-seven',
        wharf: 'view=quay',
        roof: 'view=roof',
        tea: 'site=tea&door',
        close: 'view=broth',
        trees: 'view=foliage',
        landing: 'play&gate=leaf&traveler=male',
        path: 'play&site=forest-road&traveler=male',
        market: 'view=market',
      }
      const load = Object.hasOwn(direct, id)
      // An initial street load seeds subsequent portal laps in the same tab.
      if (lap > 1 && id === 'street' && route.includes('leaf')) continue
      const start = Date.now()
      if (load) {
        await page.goto(url + '?' + direct[id] + '&measure&backend=' + backend, {
          waitUntil: 'domcontentloaded',
        })
        origin = await page.evaluate(() => performance.timeOrigin)
      } else {
        assert.ok(origin !== null, 'Begin the route with a direct view')
        await page.keyboard.press('Backquote')
        await page.locator('#companion [data-action=gates]').click()
        await page.evaluate(() => {
          window.profileSample.frames.length = 0
        })
        await page.locator('#companion [data-gate="' + id + '"]').click()
        await page.waitForURL((u) => u.searchParams.get('gate') === id)
        await page.evaluate(() => {
          window.profileSample.frames.length = 0
        })
      }
      // ElementHandle retains the detached canvas and its whole renderer until disposal.
      await page.locator('body > canvas:visible').waitFor()
      await page.locator('#launch,#crossing-veil').first().waitFor({ state: 'detached' })
      assert.equal(
        await page.evaluate(() => performance.timeOrigin),
        origin,
        'Portal started a new document',
      )
      const canvas = page.locator('body > canvas')
      assert.equal(await canvas.count(), 1)
      const surface = await canvas.evaluate((c) => ({
        backend: c.dataset.backend,
        adapter: c.dataset.adapter,
        width: c.width,
        height: c.height,
      }))
      assert.equal(surface.backend, backend, id + ' backend')
      assert.deepEqual(
        [surface.width, surface.height],
        [
          Math.floor((width * presets[quality].renderScale) / 100),
          Math.floor((height * presets[quality].renderScale) / 100),
        ],
      )
      const ready = Date.now() - start
      await page.waitForTimeout(1100)
      const cold = await page.evaluate(() => {
        const { frames, hidden } = window.profileSample
        window.profileSample.hidden = 0
        return { hidden, times: frames.splice(0).map(([, detail]) => detail.time) }
      })
      if (shots && lap === 1)
        await page.screenshot({ path: out + '/' + tag + '-' + id + '.jpg', quality: 92 })
      // Reset the observer after the screenshot, which may force a compositor readback.
      await page.waitForTimeout(200)
      const moving = ![
        'skyline',
        'battle',
        'canal',
        'market',
        'wharf',
        'roof',
        'close',
        'trees',
        'tea',
      ].includes(id)
      // Arrivals face a live portal. Strafe across the arch and back so that
      // the sample cannot accidentally include a second realm's compile.
      const trail = (load && id !== 'landing') || id === 'ocean' ? ['w', 's'] : ['a', 'd']
      const gate = await page.evaluate(() => new URL(window.location.href).searchParams.get('gate'))
      if (moving) await page.keyboard.down(trail[0])
      await page.evaluate(() => {
        window.profileSample.frames.length = 0
      })
      await page.waitForTimeout(seconds * 400)
      if (moving) {
        await page.keyboard.up(trail[0])
        await page.keyboard.down(trail[1])
      }
      await page.waitForTimeout(seconds * 400)
      if (moving) await page.keyboard.up(trail[1])
      await page.waitForTimeout(seconds * 200)
      assert.equal(
        await page.evaluate(() => new URL(window.location.href).searchParams.get('gate')),
        gate,
        'Route crossed the arch',
      )
      const data = await page.evaluate(() => window.profileSample.frames.splice(0))
      assert.ok(data.length > 4, 'No composition events for ' + id)
      const first = data[0][1]
      const totals = data.map(([, d]) => d.total)
      const maxCount = (field) => Math.max(...data.map(([, d]) => d[field]))
      const move = Math.max(...data.map(([, d]) => Math.hypot(d.x - first.x, d.z - first.z)))
      const times = data.map(([t]) => t)
      const ticks = stats(times)
      assert.ok(ticks)
      const sample = {
        lap,
        id,
        surface,
        load1m: +loadavg()[0].toFixed(2),
        readyMs: ready,
        loadingFrames: cold.hidden,
        cold: stats(cold.times),
        warm: ticks,
        peakDispatches: maxCount('dispatches'),
        peakDrawCalls: maxCount('drawCalls'),
        peakTriangles: maxCount('triangles'),
        geometries: maxCount('geometries'),
        textures: maxCount('textures'),
        trackedGpuMB: mb(Math.max(...totals)),
        cameraExcursion: +move.toFixed(2),
      }
      const heap = await cdp.send('Runtime.getHeapUsage')
      sample.heapMB = mb(heap.usedSize)
      await cdp.send('HeapProfiler.collectGarbage')
      const gc = await cdp.send('Runtime.getHeapUsage')
      sample.postGcMB = mb(gc.usedSize)
      sample.backingMB = mb(gc.backingStorageSize)
      result.samples.push(sample)
      console.log(
        lap,
        id,
        ticks.fps + ' fps',
        ticks.median,
        ticks.p95,
        'max',
        ticks.max,
        'stalls',
        ticks.over50,
        'heap',
        sample.postGcMB,
        'buffers',
        sample.backingMB,
        'GPU',
        sample.trackedGpuMB,
        'travel',
        sample.cameraExcursion,
      )
    }
  assert.deepEqual(result.errors, [])
} finally {
  result.finished = environment()
  await writeFile(out + '/' + tag + '.json', JSON.stringify(result, null, 2) + '\n')
  await browser.close()
  await server?.close()
}
