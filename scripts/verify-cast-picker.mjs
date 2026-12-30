/* global document */
import assert from 'node:assert/strict'
import console from 'node:console'
import { env } from 'node:process'
import { chromium } from './chrome.mjs'
import { everyone } from '../src/shared/allies.js'
import { kitFor } from '../src/shared/combat/kits.js'

const origin = env.ORIGIN ?? 'http://127.0.0.1:5173'
const backend = env.BACKEND || 'webgpu'
const folder = env.SHOTS ?? 'references/cast-picker'
const browser = await chromium.launch({ executablePath: env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'] })

// Check the clickable controls in viewport space, including the party rail and
// the card centered by filtering. A button under another panel cannot be used.
function inspect() {
  const dialog = document.getElementById('characters')
  const problems = []
  const box = (selector) => dialog.querySelector(selector).getBoundingClientRect()
  const list = box('.people')
  const chosen = box('.people [aria-pressed=true]')
  const info = box('section')
  const team = box('.team')
  const lens = box('.party-view')
  if (chosen.top < list.top - 1 || chosen.bottom > list.bottom + 1 ||
    chosen.left < list.left - 1 || chosen.right > list.right + 1) problems.push('hidden selection')
  if (lens.height < 74 || lens.width < 92) problems.push('no space for the figure')
  if (info.bottom > team.top || list.bottom > team.top) problems.push('rail covers controls')
  const header = box('header')
  for (const el of dialog.querySelectorAll('.kit button,.team button,.acts button,.leave,.open-search,.open-cast')) {
    const r = el.getBoundingClientRect()
    if (!r.width) continue
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    if (hit !== el && !el.contains(hit)) problems.push('obscured ' + el.outerHTML.slice(0, 65))
    if (el.matches('.open-search,.open-cast') && r.left < header.right) problems.push('header clash')
    if (r.width < 24 || r.height < 24) problems.push('small ' + el.textContent)
  }
  return problems
}

async function verify(touch) {
  const name = touch ? 'touch' : 'desktop'
  const sizes = touch ? [[844, 390], [568, 320], [667, 375], [812, 375], [1024, 768]] :
    [[1280, 720], [940, 532], [690, 369], [320, 568], [390, 844], [546, 724], [768, 1024], [1440, 900]]
  const page = await browser.newPage({ viewport: { width: sizes[0][0], height: sizes[0][1] }, hasTouch: touch, isMobile: touch })
  const issues = []
  page.setDefaultTimeout(20000)
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /unavailable|could not switch|THREE.*warning/i.test(m.text())) {
      issues.push(m.text().slice(0, 200))
    }
  })
  const $ = (s) => page.locator(s)
  const click = (s) => touch ? $(s).tap() : $(s).click()
  const shot = (s) => page.screenshot({ path: folder + '/' + name + '-' + s + '.jpg', quality: 92 })
  const selected = () => $('.people [aria-pressed=true]').getAttribute('data-id')
  const party = () => $('.team button').evaluateAll((buttons) => buttons.map((b) => b.dataset.member))
  const field = $('.cast-filter input')
  const id = 'alex-louis-armstrong'
  try {
    await page.goto(origin + '/?realm=my-hero-academia&backend=' + backend)
    await $('#companion-toggle').waitFor({ timeout: 60000 })
    await $('#crossing-veil').waitFor({ state: 'detached' })
    await click('#companion-toggle')
    await click('#companion [data-action=characters]')
    await $('#characters.ready').waitFor()
    const before = await party()
    assert.equal(before.length, touch ? 2 : 4)
    await page.waitForTimeout(500)
    await shot('start')
    assert.deepEqual(await page.evaluate(inspect), [], name + ' at start')
    if (touch) await click('.open-search')
    else await page.keyboard.press('/')
    await field.waitFor()
    await field.pressSequentially('1234')
    await $('.no-hits').waitFor()
    assert.equal(await $('.people button:visible').count(), 0)
    assert.deepEqual(await party(), before)
    await field.fill('tōshirō bleach')
    assert.equal(await selected(), 'toshiro-hitsugaya')
    await field.fill('gojo JJK')
    assert.equal(await selected(), 'satoru-gojo')
    await field.fill('One Piece')
    assert.equal(await $('.people button:visible').count(), 9)
    await field.press('Enter')
    await page.keyboard.press('ArrowLeft')
    assert.equal(await selected(), 'jinbe')
    await page.keyboard.press('ArrowRight')
    assert.equal(await selected(), 'roronoa-zoro')
    await field.fill('Chidori Uchiha')
    assert.equal(await selected(), 'sasuke-uchiha')
    await field.fill('armstrong')
    await page.waitForTimeout(900)
    assert.equal(await selected(), id)
    await shot('filtered')
    if (touch) await click('.cast-filter [data-act=clear]')
    else await field.press('Escape')
    assert.equal(await $('.people button:visible').count(), everyone.length)
    assert.equal(await selected(), id)
    assert.deepEqual(await party(), before)
    if (touch) {
      // The global orientation gate suspends gameplay on upright phones.
      await page.setViewportSize({ width: 390, height: 844 })
      await $('#rotate[open]').waitFor()
      await page.keyboard.press('Escape')
      assert.ok(await $('#rotate[open]').isVisible())
      assert.equal(await selected(), id)
    }
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      if (touch) await $('#rotate').waitFor({ state: 'hidden' })
      await page.waitForTimeout(500)
      await shot(width)
      const problems = await page.evaluate(inspect)
      console.log(name, width, height, problems)
      issues.push(...problems.map((msg) => name + ' ' + width + ' ' + msg))
    }
    for (const [i, move] of kitFor(id).entries()) {
      await click('[data-ability="' + i + '"]')
      assert.equal(await $('.move-info strong').textContent(), move.name)
      assert.equal(await $('.move-info span').textContent(), move.note)
    }
    await shot('hint')
    await page.keyboard.press('Escape')
    await $('.move-info').waitFor({ state: 'hidden' })
    await click('[data-act=join]')
    assert.ok((await party()).includes(id))
    await click('.open-cast')
    await $('.cast-page [data-powers]').waitFor()
    assert.equal(await $('.cast-filter:visible').count(), 0)
    await click('.cast-page [data-powers]')
    assert.equal(await selected(), 'izuku-midoriya')
    await click('[data-seat="0"]')
    assert.equal(await selected(), (await party())[0])
    await click('#characters .leave')
    await $('#characters').waitFor({ state: 'detached' })
    assert.deepEqual(issues, [])
  } catch (error) {
    await shot('failure')
    console.error(name, issues)
    throw error
  } finally {
    await page.close()
  }
}
try {
  for (const touch of [true, false]) await verify(touch)
  console.log('Character search, movement details, party and gallery passed', backend)
} finally {
  await browser.close()
}
