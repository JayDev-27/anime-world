/* global localStorage, window, performance, requestAnimationFrame */
import { chromium } from 'playwright-core'
import { argv, env } from 'node:process'
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import { storageKey, version } from '../src/entry/options.js'

// Development-only instrumentation. Each outer render gets its own timer.
// Count the passes nested inside the final quad as part of the lens.
// Never wait for a timestamp inside the game's frame loop.
function instrument(renderer, GPUTimer) {
  const rows = []
  window.passTimings = rows
  let depth = 0
  for (const method of ['render', 'compute']) {
    const submit = renderer[method].bind(renderer)
    renderer[method] = (...args) => {
      if (depth || !window.timePasses) return submit(...args)
      const target = renderer.getRenderTarget()
      const name =
        method === 'compute'
          ? 'compute'
          : !target
            ? 'lens'
            : target.texture.name === 'Realm · linear HDR'
              ? 'world'
              : args[1]?.isOrthographicCamera
                ? 'traveler'
                : 'reflection'
      const timer = new GPUTimer(renderer)
      const render = renderer.info.render
      const triangles = render.triangles
      const calls = render.drawCalls
      depth++
      timer.begin()
      const start = performance.now()
      try {
        return submit(...args)
      } finally {
        const cpu = performance.now() - start
        const draws = render.drawCalls - calls
        const faces = render.triangles - triangles
        rows.push(
          timer.end().then((result) => ({ name, cpu, draws, faces, gpu: result?.delta ?? null })),
        )
        depth--
      }
    }
  }
}

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const url = env.VALLEY || 'http://localhost:5247/'
const report = { browser: browser.version(), quality: 'ultra', views: [] }
try {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
  })
  const errors = []
  page.setDefaultTimeout(60000)
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 300))
  })
  await page.routeWebSocket('**/*', () => {})
  await page.addInitScript(
    ({ storageKey, version }) => {
      localStorage.setItem(storageKey, JSON.stringify({ version, values: { quality: 'ultra' } }))
    },
    { storageKey, version },
  )
  await page.route('**/src/render/device.ts*', async (request) => {
    const response = await request.fetch()
    const source = await response.text()
    const body = source
      .replace('import { PCFShadowMap', 'import { GPUTimer, PCFShadowMap')
      .replace(
        'await renderer.init();',
        `await renderer.init(); (${instrument})(renderer, GPUTimer);`,
      )
    await request.fulfill({ response, body })
  })
  const routes = {
    enies: 'realm=water-seven&gate=enies&traveler=male',
    street: 'play',
    forest: 'site=forest-road',
    water: 'realm=water-seven&gate=water&traveler=male',
    village: 'realm=demon-slayer',
  }
  for (const [id, query] of Object.entries(routes)) {
    if (env.VIEWS && !env.VIEWS.split(',').includes(id)) continue
    await page.goto(url + '?' + query + '&measure')
    const canvas = page.locator('body > canvas')
    await canvas.waitFor()
    await page.locator('#launch,#crossing-veil').first().waitFor({ state: 'detached' })
    const state = await canvas.evaluate((el) => [el.dataset.backend, el.width, el.height])
    assert.deepEqual(state, ['webgpu', 1920, 1080])
    await page.waitForTimeout(1000)
    await page.keyboard.down('a')
    const entries = await page.evaluate(async () => {
      window.timePasses = true
      for (let k = 0; k < 27; k++) await new Promise(requestAnimationFrame)
      window.timePasses = false
      return Promise.all(window.passTimings)
    })
    await page.keyboard.up('a')
    const rows = []
    const quantile = (values, q) => {
      const valid = values.filter(Number.isFinite).sort((a, b) => a - b)
      return valid.length ? Number(valid[Math.ceil(valid.length * q) - 1].toFixed(3)) : null
    }
    for (const name of new Set(entries.map((e) => e.name))) {
      const raw = entries.filter((e) => e.name === name)
      const metric = (key, q = 0.5) =>
        quantile(
          raw.map((e) => e[key]),
          q,
        )
      rows.push({
        name,
        count: raw.length,
        gpu: metric('gpu'),
        gpu95: metric('gpu', 0.95),
        cpu: metric('cpu'),
        cpu95: metric('cpu', 0.95),
        draws: metric('draws'),
        triangles: metric('faces'),
      })
    }
    assert.ok(rows.some((row) => row.name === 'world' && row.count >= 20))
    assert.ok(rows.some((row) => row.name === 'lens'))
    report.views.push({ id, rows })
    console.log(id, JSON.stringify(rows))
  }
  assert.deepEqual(errors, [])
  assert.ok(report.views.length > 0)
  const folder = argv.includes('--capture') ? 'docs/captures/realm-light' : 'references/realm-light'
  await mkdir(folder, { recursive: true })
  await writeFile(folder + '/passes.json', JSON.stringify(report, null, 2) + '\n')
} finally {
  await browser.close()
}
