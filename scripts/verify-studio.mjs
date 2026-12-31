/* global document, localStorage */
import { chromium } from './chrome.mjs'
import { env } from 'node:process'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import console from 'node:console'

const out = env.SHOTS || 'references/review-uncanon/studio'
await mkdir(out, { recursive: true })
const origin = (env.ORIGIN ?? 'http://localhost:5174').replace(/\/$/, '')
const browser = await chromium.launch({ channel: 'chrome', executablePath: env.TEST_BROWSER, args: ['--enable-gpu'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
const errors = []
page.on('pageerror', e => errors.push(e.stack))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 320)) })
const get = selector => page.locator('#creator ' + selector)
const click = selector => get(selector).first().click()
const shot = async name => {
  await page.waitForTimeout(640)
  await page.screenshot({ path: out + '/' + name + '.jpg', quality: 92 })
  console.log('Captured', name)
}
const look = () => page.evaluate(() => JSON.parse(localStorage.getItem('anime-world:look')))
const act = name => click('[data-act=' + name + ']')
const tab = name => click('[data-tab=' + name + ']')
const ready = () => page.locator('#creator.ready').waitFor()
const samples = async (part, n) => {
  await page.waitForFunction(({ part, n }) =>
    document.querySelectorAll('#creator [data-part="' + part + '"] label:not([hidden]) canvas[data-ready]').length === n, { part, n })
  const count = await get('[data-part=' + part + '] label:not([hidden]) canvas').evaluateAll(tiles =>
    new Set(tiles.map(el => el.toDataURL())).size)
  assert.equal(count, n, 'Duplicate or blank previews for ' + part)
}
const select = (name, value) => click('[name="look-' + name + '"][value="' + value + '"]')
const selected = name => get('[name="look-' + name + '"]:checked').inputValue()
try {
  await page.goto(origin + '/?play&site=ichiraku&backend=' + (env.BACKEND ?? 'webgpu'))
  await page.locator('#companion-toggle').waitFor()
  await page.locator('#crossing-veil').waitFor({ state: 'detached' })
  await page.locator('#companion-toggle').click()
  await page.locator('#companion [data-action=characters]').click()
  const customize = () => page.locator('#characters.ready [data-act=customize]').first().click()
  await customize()
  await ready()
  const saved = await look()
  await shot('face')
  await tab('extras')
  await samples('extra', 8)
  await shot('extras')
  await select('extra', 'round')
  await select('extraColor', '#a93f45')
  await shot('glasses')
  await act('undo')
  assert.equal(await selected('extraColor'), '#d9a441')
  await act('redo')
  assert.equal(await selected('extraColor'), '#a93f45')
  await click('[data-slot=female]')
  await ready()
  assert.equal(await selected('extra'), 'none')
  await samples('extra', 8)
  await select('extra', 'halo')
  await shot('halo')
  await tab('outfit')
  await samples('topStyle', 6)
  await samples('bottomStyle', 4)
  await select('topStyle', 'stripes')
  await shot('outfit')
  await tab('hair')
  await samples('style', 14)
  await select('style', 'crop')
  await samples('fringe', 6)
  await select('style', 'bob')
  await samples('fringe', 5)
  assert.equal(await selected('fringe'), 'blunt')
  await shot('hair')
  await click('[data-slot=male]')
  await tab('extras')
  await samples('extra', 8)
  assert.equal(await selected('extra'), 'round')
  await select('extra', 'flower')
  await click('[data-pose=walk]')
  await click('[data-turn="-0.6"]')
  await shot('turned')
  await act('center')
  await click('[data-pose=idle]')
  await tab('outfit')
  await samples('topStyle', 6)
  await samples('bottomStyle', 4)
  await shot('hoodie')
  await tab('extras')
  await samples('extra', 8)
  for (const [width,height] of [[867,405],[390,844],[768,1024],[320,640],[667,375],[1366,650]]) {
    await page.setViewportSize({ width,height })
    await shot(width+'x'+height)
    const bad = await page.locator('#creator').evaluate(dialog => {
      const area = dialog.getBoundingClientRect()
      const buttons = [...dialog.querySelectorAll('button')]
      return buttons.filter(el => {
        const r = el.getBoundingClientRect()
        return r.left < -1 || r.right > area.width + 1 || r.bottom > area.height + 1 ||
          r.top < -1 || !el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2)) ||
          el.scrollWidth > el.clientWidth + 1
      }).map(el => el.outerHTML.slice(0,105))
    })
    assert.deepEqual(bad, [], 'Buttons clipped or covered at '+width+'x'+height)
  }
  await act('cancel')
  assert.deepEqual(await look(), saved)
  await customize()
  await ready()
  await tab('extras')
  await select('extra','headband')
  await act('done')
  await page.locator('#creator').waitFor({ state: 'detached' })
  assert.equal((await look()).male.extra,'headband')
  await customize()
  await ready()
  await tab('extras')
  assert.equal(await selected('extra'),'headband')
  await act('cancel')
  assert.deepEqual(errors, [])
  console.log('Verified both travelers, real preview shapes, fit, history, cancel and save/reopen.')
} catch (e) {
  console.error(errors)
  await shot('failed')
  throw e
} finally {
  await browser.close()
}
