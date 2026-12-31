/* global document, localStorage */
import assert from 'node:assert/strict'
import { URLSearchParams } from 'node:url'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from './chrome.mjs'
import { storageKey, version } from '../src/entry/options.js'
import { realms, passageURL } from '../src/shared/realm-path.js'
import { expeditions, expeditionURL } from '../src/shared/expeditions.js'

const out = process.env.SHOTS || 'references/clock'
const origin = process.env.ORIGIN || 'http://127.0.0.1:5174'
const all = process.env.REALMS?.split(',') ?? [
  ...Object.keys(realms),
  ...Object.keys(expeditions).map((id) => id + '-outer'),
]
const width = Number(process.env.WIDTH || 1600),
  height = Number(process.env.HEIGHT || Math.round((width * 9) / 16))
const touch = process.argv.includes('--touch')
const browser = await chromium.launch({
  executablePath: process.env.TEST_BROWSER,
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const reports = {}
await mkdir(out, { recursive: true })
try {
  for (const name of all) {
    const p = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      hasTouch: touch,
    })
    p.setDefaultTimeout(12000)
    const errors = []
    const report = (reports[name] = { errors })
    p.on('console', (m) => {
      if (m.type() === 'error' && errors.length < 6) errors.push(m.text().slice(0, 420))
    })
    p.on('pageerror', (e) => errors.push(String(e).slice(0, 420)))
    const shot = (view) => p.screenshot({ path: `${out}/${name}-${view}.jpg`, quality: 89 })
    const press = (key) => p.keyboard.press(key)
    const clock = p.locator('#world-clock[open]')
    const dial = clock.locator('.wc-dial')
    const menu = p.locator('#companion[open]')
    const entry = menu.locator('.companion-body [data-action=clock]')
    const showMenu = async (shift = false) => {
      if (touch) await p.locator('#companion-toggle').tap()
      else await press(shift ? 'Shift+Backquote' : 'Backquote')
      await menu.waitFor()
      await menu.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)))
      assert.equal(await clock.count(), 0, 'The clock replaced the traveler menu')
      assert.equal(await menu.locator('.companion-grid button').count(), 9)
      assert.match(await entry.locator('time').textContent(), /^[0-2]\d:[0-5]\d$/)
      assert.ok(
        await entry.evaluate((el) => {
          const box = el.getBoundingClientRect()
          return (
            box.top >= 0 &&
            box.bottom <= document.documentElement.clientHeight &&
            el.scrollWidth <= el.clientWidth + 1
          )
        }),
        'Clock button is clipped',
      )
    }
    const open = async (shift = false, keyboard = false) => {
      await showMenu(shift)
      const departure = await entry.locator('time').textContent()
      if (!shift && !keyboard && (name === all[0] || touch)) await shot('menu')
      if (touch) await entry.tap()
      else if (keyboard) {
        await press('ArrowUp')
        assert.ok(await entry.evaluate((el) => document.activeElement === el))
        await press('Enter')
      } else await entry.click()
      await clock.waitFor()
      assert.equal(await menu.count(), 0)
      assert.equal(await clock.locator('.wc-readings b').first().textContent(), departure)
      const overflow = await clock.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
      ])
      assert.ok(
        overflow.every((n) => n < 2),
        'Clock clipped by ' + overflow,
      )
      return departure
    }
    const target = async (dx, dy) => {
      const b = await dial.boundingBox()
      const x = b.x + b.width * (0.5 + dx * 0.355),
        y = b.y + b.height * (0.5 + dy * 0.355)
      if (touch) await p.touchscreen.tap(x, y)
      else await p.mouse.click(x, y)
    }
    const tapNearHand = async (offset) => {
      const [h, m] = (await clock.locator('[data-time]').textContent()).split(':').map(Number)
      const before = Number(await dial.getAttribute('aria-valuenow'))
      const angle = ((h * 60 + m + offset) / 720 - 1) * Math.PI
      await target(Math.sin(angle), -Math.cos(angle))
      const after = Number(await dial.getAttribute('aria-valuenow'))
      // One CSS pixel can span several minutes on the smallest touch layout.
      const tolerance = Math.ceil(650 / (await dial.boundingBox()).width)
      assert.ok(
        Math.abs(after - before - offset) <= tolerance,
        'Tap near hand moved the wait from ' + before + ' to ' + after,
      )
    }
    const submit = async (phase) => {
      if (touch) await clock.locator('[data-confirm]').tap()
      else await press('Enter')
      await clock.waitFor({ state: 'detached' })
      await p.waitForFunction(
        (light) =>
          document.querySelector('body>canvas')?.dataset.light === light &&
          !document.querySelector('#clock-passage'),
        phase,
      )
    }
    try {
      const [id, outer] = name.split('-')
      const path = outer ? expeditionURL(id, new URLSearchParams(), 'male') : passageURL(id, 'male')
      await p.addInitScript(
        ([key, v, steady]) =>
          localStorage.setItem(
            key,
            JSON.stringify({ version: v, values: { quality: 'auto', mouseLook: false, steady } }),
          ),
        [storageKey, version, touch],
      )
      await p.goto(
        origin +
          '/' +
          path +
          '&measure=1' +
          (process.argv.includes('--gl') ? '&backend=webgl2' : ''),
        { waitUntil: 'domcontentloaded' },
      )
      await p
        .locator('#launch,#crossing-veil')
        .first()
        .waitFor({ state: 'detached', timeout: 90000 })
      await p.waitForFunction(() => document.querySelector('body>canvas')?.dataset.light)
      await p.waitForTimeout(570)
      report.start = await p
        .locator('body>canvas')
        .evaluate((c) => [c.dataset.light, c.dataset.backend, c.width, c.height])
      await shot('start')
      assert.equal(report.start[0], 'day')
      assert.deepEqual(report.start.slice(2), [width, height])
      const departure = await open()
      // In the village one real second normally advances two game minutes.
      // Keep the dial open long enough to catch a running background clock.
      if (name === 'leaf') await p.waitForTimeout(1000)
      await tapNearHand(-12)
      if (touch && name === all[0]) {
        const selection = await dial.getAttribute('aria-valuenow')
        await p.setViewportSize({ width: height, height: width })
        const rotate = p.locator('#rotate[open]')
        await rotate.waitFor()
        for (const key of ['ArrowUp', 'Escape', 'Escape', 'Backquote']) {
          await press(key)
          assert.ok(await rotate.isVisible(), 'The portrait guard closed on ' + key)
        }
        await p.setViewportSize({ width, height })
        await rotate.waitFor({ state: 'detached' })
        assert.ok(await clock.isVisible(), 'Turned phone lost the open clock')
        assert.equal(await dial.getAttribute('aria-valuenow'), selection)
      }
      if (name === all[0]) {
        for (const hour of [6, 12, 18, 0]) {
          const preset = clock.locator('[data-hour="' + hour + '"]')
          if (touch) await preset.tap()
          else await preset.click()
          assert.equal(await clock.locator('[data-time]').textContent(), String(hour).padStart(2, '0') + ':00')
          assert.equal(await preset.getAttribute('aria-pressed'), 'true')
          if (!touch) await p.waitForTimeout(670)
          await shot('preset-' + hour)
        }
        await dial.focus()
      }
      await target(1, 0)
      const label = await clock.locator('[data-time]').textContent()
      assert.ok(['17:59', '18:00', '18:01'].includes(label), label)
      if (name === all[0] || touch) await shot('sunset-dial')
      if (name === all[0] && !touch) {
        // Drag through midnight, keep hold for another lap, then reverse one hour.
        const b = await dial.boundingBox()
        const point = (hour) => {
          const a = ((hour - 12) * Math.PI) / 12
          return [
            b.x + b.width * (0.5 + 0.42 * Math.sin(a)),
            b.y + b.height * (0.5 - 0.42 * Math.cos(a)),
          ]
        }
        await p.mouse.move(...point(18))
        await p.mouse.down()
        for (let hour = 19; hour <= 49; hour++) await p.mouse.move(...point(hour))
        await p.mouse.move(...point(48))
        await p.mouse.up()
        assert.match(
          await clock.locator('[data-phase]').textContent(),
          /Day after tomorrow · Night/,
        )
        const minutes = Number(await dial.getAttribute('aria-valuenow'))
        assert.ok(minutes > 1440 && minutes < 2880)
        await shot('drag')
        // Grab the right edge of the diamond at the 48-hour stop. Pointer
        // imprecision here must not throw away the two selected days.
        await press('End')
        const [h, m] = (await clock.locator('[data-time]').textContent()).split(':').map(Number)
        await p.mouse.move(...point(h + (m + 6) / 60))
        await p.mouse.down()
        assert.equal(await dial.getAttribute('aria-valuenow'), '2880')
        await p.mouse.move(...point(h + (m - 54) / 60))
        await p.mouse.up()
        assert.ok(Math.abs(Number(await dial.getAttribute('aria-valuenow')) - 2820) <= 2)
        await press('Home')
        assert.equal(await dial.getAttribute('aria-valuenow'), '0')
        assert.ok(await clock.locator('[data-confirm]').isDisabled())
        await press('Enter')
        assert.ok(await clock.isVisible())
      }
      if (touch) await clock.locator('.wc-close').tap()
      else await press('Escape')
      await clock.waitFor({ state: 'detached' })
      assert.equal(await p.locator('body>canvas').getAttribute('data-light'), 'day')
      await menu.waitFor()
      assert.equal(await entry.locator('time').textContent(), departure, 'Time drifted on cancel')
      assert.ok(
        await entry.evaluate((el) => document.activeElement === el),
        'Cancel must restore Clock focus',
      )
      if (touch) await menu.locator('[data-action=back]').tap()
      else await press('Backquote')
      await menu.waitFor({ state: 'hidden' })
      await open(true)
      await target(0, 1)
      if (!touch) {
        await press('ArrowRight')
        const adjusted = await clock.locator('[data-time]').textContent()
        assert.ok(['00:00', '00:01', '00:02'].includes(adjusted), adjusted)
        await press('PageUp')
      }
      assert.match(await clock.locator('[data-phase]').textContent(), /Tomorrow · Night/)
      if (name === all[0] || touch) await shot('night-dial')
      await submit('night')
      await p.waitForTimeout(300)
      await shot('night')
      await open(false, true)
      await target(0, -1)
      if (name === all[0]) {
        await clock.locator('[data-step="1440"]').click()
        assert.match(await clock.locator('[data-phase]').textContent(), /Tomorrow · Day/)
        await shot('day-dial')
        await tapNearHand(12)
        assert.match(await clock.locator('[data-phase]').textContent(), /Tomorrow · Day/)
        await dial.focus()
      }
      await submit('day')
      await p.waitForTimeout(250)
      if (name === all[0]) await shot('return')
      const pref = await p.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).values.timeOfDay,
        storageKey,
      )
      assert.equal(pref ?? 'cycle', 'cycle')
      assert.equal(await p.locator('dialog[open],#world-clock,#clock-passage').count(), 0)
    } catch (e) {
      errors.push(e.message.slice(0, 560))
      await shot('fail').catch(() => {})
    } finally {
      console.log(name, JSON.stringify(report))
      await writeFile(out + '/report.json', JSON.stringify(reports, null, 2))
      await p.close()
    }
  }
  assert.deepEqual(
    Object.values(reports).flatMap((r) => r.errors),
    [],
  )
} finally {
  await browser.close()
}
