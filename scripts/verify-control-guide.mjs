/* global document, localStorage, getComputedStyle */
import { strict as assert } from 'node:assert'
import { URLSearchParams } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import console from 'node:console'
import { chromium } from './chrome.mjs'
import { storageKey, version } from '../src/entry/options.js'
import { realms, passageURL } from '../src/shared/realm-path.js'
import { expeditions, expeditionURL } from '../src/shared/expeditions.js'

const out = process.env.SHOTS || 'references/guides'
const origin = (process.env.ORIGIN || 'http://127.0.0.1:5174').replace(/\/$/, '')
const all = process.env.REALMS?.split(',') ?? [
  ...Object.keys(realms),
  ...Object.keys(expeditions).map(id => id + '-outer'),
]
const touch = process.argv.includes('--touch')
const width = Number(process.env.WIDTH || (touch ? 844 : 1440))
const height = Number(process.env.HEIGHT || (touch ? 390 : 810))
const browser = await chromium.launch({
  executablePath: process.env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'],
})
const report = {}
await mkdir(out, { recursive: true })

function inspect() {
  const row = document.querySelector('#control-guide')
  const rect = row.getBoundingClientRect()
  const css = getComputedStyle(row)
  const overlaps = []
  for (const other of document.querySelectorAll(
    '#cursor-tip, .skills button, #special-actions button, .sand-hint, .sand-field strong, .sand-field small, #awakening, #leaf-drill, #ask, #travel, #pad, #jump, .rail button'
  )) {
    if (!other.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue
    const r = other.getBoundingClientRect()
    if (r.width && r.height && r.top < rect.bottom && r.bottom > rect.top && r.left < rect.right && r.right > rect.left)
      overlaps.push([other.id || other.className, other.innerText, r.left, r.top, r.right, r.bottom])
  }
  return {
    mode: row.dataset.mode, text: row.innerText.trim(),
    color: css.color, background: css.backgroundColor, image: css.backgroundImage,
    box: [rect.x, rect.y, rect.right, rect.bottom], overlaps,
    previous: document.querySelectorAll('#valley footer, #seaway .guides, #hud footer, #control-guide kbd').length,
  }
}

try {
  for (const name of all) {
    const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch })
    p.setDefaultTimeout(9000)
    const errors = []
    const result = report[name] = { errors }
    p.on('pageerror', e => errors.push(String(e).slice(0, 400)))
    p.on('console', m => {
      if (m.type() === 'error' && errors.length < 5) errors.push(m.text().slice(0, 360))
    })
    try {
      const [id, outer] = name.split('-')
      const path = outer ? expeditionURL(id, new URLSearchParams(), 'male') : passageURL(id, 'male')
      await p.addInitScript(([key, v]) => localStorage.setItem(key, JSON.stringify({
        version: v, values: { quality: 'auto', mouseLook: true, hints: true },
      })), [storageKey, version])
      await p.goto(origin + '/' + path + '&measure=1' + (process.argv.includes('--gl') ? '&backend=webgl2' : ''), { waitUntil: 'domcontentloaded' })
      await p.locator('#launch,#crossing-veil').first().waitFor({ state: 'detached', timeout: 90000 })
      await p.waitForFunction(() => document.querySelector('body>canvas')?.dataset.light)
      const guide = p.locator('#control-guide')
      await p.waitForTimeout(500)
      if (name === 'ocean') await p.waitForFunction(() => document.querySelector('body>canvas')?.dataset.view === 'rescue', null, { timeout: 24000 })
      await guide.waitFor()
      Object.assign(result, await p.evaluate(inspect))
      await p.screenshot({ path: out + '/' + name + '.jpg', quality: 91 })
      assert.equal(await guide.count(), 1)
      assert.equal(result.previous, 0)
      assert.equal(result.color, 'rgb(255, 255, 255)')
      assert.equal(result.background, 'rgba(0, 0, 0, 0)')
      assert.equal(result.image, 'none')
      assert.deepEqual(result.overlaps, [])
      const [x, y, right, bottom] = result.box
      assert.ok(x >= 0 && right <= width && y > height * 0.78 && bottom <= height)
      assert.ok(Math.abs(x + right - width) <= 2)
      if (touch) {
        assert.doesNotMatch(result.text, /WASD|Shift|~ Menu/)
        assert.ok(result.text.length)
      } else {
        assert.match(result.text, /WASD/)
        if (name !== 'ocean') assert.match(result.text, /~ Menu/)
      }
      if (touch) await p.locator('#companion-toggle').tap()
      else await p.keyboard.press('Backquote')
      await p.locator('#companion[open]').waitFor()
      await guide.waitFor({ state: 'hidden' })
      if (touch) await p.locator('#companion[open] [data-action=back]').tap()
      else await p.keyboard.press('Escape')
      await guide.waitFor()
    } catch (error) {
      errors.push(String(error).slice(0, 600))
      await p.screenshot({ path: out + '/' + name + '-fail.jpg', quality: 91 }).catch(() => {})
    } finally {
      await p.close()
    }
    console.log(name, result.mode, result.text, errors)
    await writeFile(out + '/checks.json', JSON.stringify(report, null, 2))
  }
} finally {
  await browser.close()
}
assert.deepEqual(Object.keys(report).filter(key => report[key].errors.length), [])
