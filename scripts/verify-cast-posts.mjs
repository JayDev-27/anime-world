/* global window,document */
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdir } from 'node:fs/promises'
import { env } from 'node:process'
import { chromium } from './chrome.mjs'
import { galleries } from '../src/shared/cast/roster.js'
import { realms } from '../src/shared/realm-path.js'

// Run against the dev server. Its camera helpers place the player, leaving
// collision, rendering, resident selection and all input in the game loop.
const base = env.ORIGIN || 'http://127.0.0.1:5173'
const out = env.SHOTS || 'references/cast-posts'
const backend = env.BACKEND || 'webgpu'
const browser = await chromium.launch({
  executablePath: env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'],
})
const errors = []
async function check({ number, id, load }) {
  const route = realms[id][4]
  const slug = route.slice(6)
  const key = number >= 7 ? 'roam' : id
  const page = await browser.newPage({ viewport: { width: 1536, height: 864 } })
  page.on('pageerror', (e) => errors.push(slug + ' ' + e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /Could not (prepare|load)|THREE.*warning/.test(m.text()))
      errors.push(slug + ' ' + m.text().slice(0, 320))
  })
  const shot = (name) => page.screenshot({ path: out + '/' + name + '.jpg', quality: 91 })
  try {
    await page.goto(base + '/?' + route + '&backend=' + backend)
    await page.waitForFunction(([key, id]) => key === 'roam' ? window.roamStats?.().id === id :
      !!window[key + 'Stats'], [key, id], { timeout: 90000 })
    await page.locator('#crossing-veil').waitFor({ state: 'detached' })
    const device = await page.locator('body>canvas').first().evaluate((c) => c.dataset.backend)
    assert.equal(device, backend)
    // Titan builds its street and wall collision in the browser.
    const people = await page.evaluate(async ([slug, key]) => {
      if (key !== 'roam') return (await import('/src/world/' + slug + '/character/encounters.js')).encounters
      const { world } = await import('/src/world/' + slug + '/maps/index.js')
      return world.people.filter((p) => typeof p[5] === 'string').map((p) => {
        const [name, x, z, text, y, design, angle] = p
        return [name, x, z, text, y ?? world.floor(x, z), design, angle]
      })
    }, [slug, key])
    assert.equal(people.length, (await load()).cast.length)
    for (const [i, row] of [...people, people[0]].entries()) {
      const [name, x, z, line, y, design, angle = 0] = row
      const label = design + (i === people.length ? '-return' : '')
      let ok = false
      for (const [side, range] of [[0, 1.9], [Math.PI, 1.45], [1.58, 1.15], [-1.58, 1.05]]) {
        const a = angle + side
        await page.evaluate(([key, x, z, yaw, y]) => {
          if (key === 'roam') window.roamPose(x, z, yaw, 0.12, y)
          else window[key + 'Pose'](x, z, yaw, 0.12)
        }, [key, x + Math.sin(a) * range, z + Math.cos(a) * range, a + 0.62, y])
        if (key !== 'bleach') {
          const prompt = page.locator('#ask').filter({ hasText: 'Talk to ' + name })
          if (!await prompt.waitFor({ timeout: i ? 850 : 3500 }).then(() => true, () => false)) continue
          await page.keyboard.press('f')
        }
        ok = await page.waitForFunction((text) => document.querySelector('#notice.shown')?.textContent === text,
          name + ' · ' + line, { timeout: key === 'bleach' ? 6800 : 1400 }).then(() => true, () => false)
        if (ok) break
      }
      await page.waitForTimeout(550)
      const state = await page.evaluate((key) => {
        const { x, y, z, draws, triangles, swim } = window[key + 'Stats']()
        return { x, y, z, draws, triangles, swim, action: document.querySelector('#ask')?.textContent,
          text: document.querySelector('#notice')?.textContent }
      }, key)
      if (!ok || state.swim || (Number.isFinite(y) && Math.abs(y - state.y) > 0.15)) {
        errors.push([label, y, state])
        console.error('FAIL', label, y, state)
      } else console.log(label, 'floor', state.y, state.draws, 'draws', state.triangles, 'triangles')
      await shot(label)
    }
  } catch (e) {
    console.error(slug, e.message)
    errors.push(slug + ' ' + e.message)
    await shot(slug + '-failure').catch(() => {})
  } finally { await page.close() }
}
try {
  await mkdir(out, { recursive: true })
  for (const realm of galleries) {
    if (realm.number < 5 || (env.REALMS && !env.REALMS.split(',').includes(String(realm.number)))) continue
    await check(realm)
  }
} finally { await browser.close() }
assert.deepEqual(errors, [])
console.log('All selected placements and return conversations passed on', backend)
