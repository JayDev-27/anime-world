/* global window */
// Start Vite and run REALMS=15,14 node scripts/verify-cast-actions.mjs.
// With the same camera and hit time per ability, comparisons don't depend
// on page capture latency or the size of a shader's compilation pause.
import { chromium } from './chrome.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { env } from 'node:process'
import console from 'node:console'
import assert from 'node:assert/strict'
import { galleries } from '../src/shared/cast/roster.js'
import { castKits } from '../src/shared/combat/cast-kits.js'

const origin = env.ORIGIN || 'http://127.0.0.1:5173'
const backend = env.BACKEND || 'webgpu'
const out = env.SHOTS || 'references/cast-actions'
const browser = await chromium.launch({ executablePath: env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'] })
const page = await browser.newPage({ viewport: { width: Number(env.WIDTH || 792), height: Number(env.HEIGHT || 462) } })
const errors = [], log = []
const add = (msg) => { if (!errors.includes(msg)) { errors.push(msg); console.error(msg.slice(0, 349)) } }
page.on('pageerror', (e) => add(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' || /validation error|shader error|invalid|device lost|nan\b/i.test(m.text())) add(m.text())
})
const route = origin + '/action-studio?' + backend
try {
  await mkdir(out, { recursive: true })
  await page.route(route, (r) => r.fulfill({ contentType: 'text/html',
    body: '<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><script type="module" src="/scripts/cast-studio.js"></script>' }))
  await page.goto(route)
  await page.waitForFunction(() => window.studio)
  assert.equal(await page.evaluate(() => window.studio.backend), backend)
  for (const g of galleries) {
    if (env.REALMS && !env.REALMS.split(',').includes(String(g.number))) continue
    for (const { id } of (await g.load()).cast) {
      if (env.HEROES && !env.HEROES.split(',').includes(id)) continue
      await page.evaluate((id) => window.studio.change(id), id)
      for (const attack of castKits[id]) {
        if (env.SLOTS && !env.SLOTS.split(',').includes(String(attack.slot))) continue
        for (const view of (env.VIEWS || 'side').split(',')) {
          for (const beat of (env.BEATS || 'action').split(',')) {
            const step = attack.slot ? 0 : Math.min(Number(env.STEP ?? 2), attack.move.length - 1)
            const result = await page.evaluate((args) => window.studio.run(...args), [attack.slot, view, step, beat])
            const key = [g.number, id, attack.slot, view, beat].join('-')
            assert.ok(result.visible > 0, key + ' no effects')
            assert.ok(result.tip.every(Number.isFinite) && result.hand.every(Number.isFinite), key)
            log.push({ key, ...result })
            if (!env.NO_SHOTS) await page.screenshot({ path: out + '/' + key + '.jpg', quality: 92 })
          }
        }
      }
      console.log('Captured', g.number, id, log.length)
      assert.equal(errors.length, 0)
    }
  }
  await page.evaluate(() => window.studio.close())
  await writeFile(out + '/results.json', JSON.stringify(log))
  assert.ok(log.length)
  assert.deepEqual(errors, [])
  console.log('Action renders', backend, log.length)
} finally { await browser.close() }
