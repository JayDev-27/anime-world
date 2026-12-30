/* global window,document,fetch,createImageBitmap,localStorage,sessionStorage */
import assert from 'node:assert/strict'
import console from 'node:console'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { argv, env } from 'node:process'
import { fileURLToPath } from 'node:url'
import { chromium } from './chrome.mjs'
import { preview } from 'vite'
import { dialogue } from '../src/story/quest.js'

// Use a temporary profile. These tests exercise real keys, native dialogs,
// saves, GPU readback and downloads without using an existing player's slot.
const backend = argv.includes('--gl') ? 'webgl2' : 'webgpu'
const save = argv.includes('--capture')
const dir = save ? 'docs/captures/realm-light' : 'references/realm-light'
await mkdir(dir, { recursive: true })
const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', executablePath: env.TEST_BROWSER, args: ['--enable-gpu'] })
const report = { browser: browser.version(), backend, checks: {}, errors: [] }
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    acceptDownloads: true,
  })
  page.setDefaultTimeout(90000)
  page.on('pageerror', (e) => report.errors.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') report.errors.push(e.text().slice(0, 400))
  })
  const find = (selector) => page.locator(selector)
  const press = (code) => page.keyboard.press(code)
  const click = (selector) => find(selector).click()
  const until = (selector) => find(selector).waitFor()
  const focus = async (selector) =>
    assert.ok(
      await find(selector).evaluate((el) => el === document.activeElement),
      'Expected focus on ' + selector,
    )
  const open = async (query) => {
    await page.goto(url + '?' + query + '&backend=' + backend)
    if (query === 'rehearse') await until('#enter')
    else await find('#launch').waitFor({ state: 'detached' })
    // The launch meadow owns #sky. The realm canvas mounts only after play.
    const canvas = query === 'rehearse' ? '#launch > canvas#sky' : 'body > canvas'
    await until(canvas)
    assert.equal(await find(canvas).getAttribute('data-backend'), backend)
    await page.addScriptTag({ path: fileURLToPath(import.meta.resolve('axe-core')) })
  }
  const audit = async (name) => {
    await page.evaluate(() => document.fonts.ready.then(() => true))
    if (save) await page.screenshot({ path: dir + '/' + name + '.jpg', quality: 91 })
    const issues = await page.evaluate(async () => {
      const { violations } = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      })
      return violations.map((rule) => ({
        rule: rule.id,
        impact: rule.impact,
        count: rule.nodes.length,
        examples: rule.nodes
          .slice(0, 6)
          .map((node) => ({ path: node.target.join(' '), reason: node.failureSummary })),
      }))
    })
    report.checks[name] = issues
    console.log(
      name,
      issues.map((issue) => issue.rule + ' × ' + issue.count).join(', ') || 'passed',
    )
  }
  const act = (key) => '#companion .companion-body [data-action=' + key + ']'
  const menu = async () => {
    await press('Backquote')
    await until('#companion[open]')
  }
  const close = async (id) => {
    await press('Escape')
    await find('#' + id).waitFor({ state: 'hidden' })
  }

  await open('rehearse')
  await audit('title')
  // Reduced motion freezes the meadow. Only changing the selected outfit
  // should repaint this area of the bank, well away from either radio.
  const bank = () => page.screenshot({ clip: { x: 1020, y: 416, width: 175, height: 240 } })
  const alex = await bank()
  await press('ArrowRight')
  await focus('#slots .female')
  assert.equal(await find('#slots .female').getAttribute('aria-checked'), 'true')
  assert.ok(!alex.equals(await bank()), 'The seated traveler did not update')
  if (save) await page.screenshot({ path: dir + '/title-alternate.jpg', quality: 92 })
  await click('#realm-list')
  await audit('title-realms')
  await press('Escape')
  await focus('#realm-list')
  await click('#title-settings')
  await until('#preferences[open]')
  await focus('#tab-graphics')
  await find('#pref-quality').selectOption('ultra')
  await audit('settings')
  await press('e')
  await until('#pref-exposure')
  await press('e')
  assert.equal(await find('#tab-interface').getAttribute('aria-selected'), 'true')
  await find('#pref-flashes').check()
  await click('#preferences .reset')
  assert.equal(await find('#pref-flashes').isChecked(), false)
  await find('#pref-contrast').check()
  await find('#pref-northUp').check()
  await find('#pref-subtitles').press('End')
  assert.equal(await find('#pref-subtitles').inputValue(), '170')
  await page.setViewportSize({ width: 390, height: 844 })
  await audit('settings-mobile')
  await close('preferences')
  await focus('#title-settings')
  await audit('title-mobile')
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('aw:preferences:2')).values,
  )
  assert.ok(
    saved.steady && saved.northUp && saved.contrast && saved.quality === 'ultra' && !saved.flashes,
  )
  await page.setViewportSize({ width: 1440, height: 810 })
  await page.evaluate(() => {
    sessionStorage.setItem('aw:opening', '1')
    localStorage.setItem('aw:arrival:female', JSON.stringify({ version: 2, step: 'sage-0' }))
  })
  await open('resume=female')
  const step = (key) => until('#mission[data-step="' + key + '"]')
  await step('sage-0')
  await audit('dialogue-large')
  await menu()
  assert.ok(await find(act('gates')).isDisabled())
  // A scripted scene owns its lighting until the traveler chooses a time.
  // The sky must finish the wait without advancing the story or blocking ~.
  const beforeWait = await page.evaluate(() => localStorage.getItem('aw:arrival:female'))
  assert.equal(await find(act('clock') + ' time').textContent(), '12:00')
  await click(act('clock'))
  await until('#world-clock[open]')
  await press('Home')
  for (let hour = 0; hour < 12; hour++) await press('PageUp')
  assert.equal(await find('#world-clock [data-time]').textContent(), '00:00')
  await press('Enter')
  await page.waitForFunction(
    () =>
      document.querySelector('body > canvas')?.dataset.light === 'night' &&
      !document.querySelector('#world-clock,#clock-passage'),
    undefined,
    { timeout: 15000 },
  )
  assert.equal(await find('#mission').getAttribute('data-step'), 'sage-0')
  assert.equal(await page.evaluate(() => localStorage.getItem('aw:arrival:female')), beforeWait)
  await menu()
  assert.match(await find(act('clock') + ' time').textContent(), /^00:/)
  await click(act('journal'))
  await audit('journal')
  await press('Escape')
  await focus(act('journal'))
  await close('companion')
  await find('#line-auto').press('Space')
  assert.equal(await find('#line-auto').getAttribute('aria-pressed'), 'true')
  await step('sage-1')
  await click('#line-log')
  await until('#story-log[open]')
  assert.equal(await find('#line-auto').getAttribute('aria-pressed'), 'false')
  const log = await find('#story-log').innerText()
  assert.ok(log.includes(dialogue[1][1][1]) && !log.includes(dialogue[1][2][1]))
  await audit('dialogue-log')
  await close('story-log')
  await focus('#line-log')
  await page.setViewportSize({ width: 844, height: 390 })
  const copy = find('#mission .quest-dialogue p')
  await page.waitForTimeout(250)
  await audit('dialogue-landscape')
  const pages = []
  for (let i = 0; i < 20 && (await find('#mission').getAttribute('data-step')) === 'sage-1'; i++) {
    const line = await copy.evaluate((el) => ({
      text: el.textContent,
      extra: el.scrollHeight - el.clientHeight,
      overflow: el.scrollWidth - el.clientWidth,
    }))
    assert.ok(line.extra <= 1 && line.overflow <= 1, JSON.stringify(line))
    pages.push(line.text)
    await press('f')
  }
  assert.equal(pages.join(' '), dialogue[1][1][1])
  await step('sage-2')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(250)
  await audit('dialogue-mobile')
  await click('#line-skip')
  await step('focus')
  await focus('#proceed')
  const checkpoint = await page.evaluate(() => localStorage.getItem('aw:arrival:female'))
  assert.deepEqual(JSON.parse(checkpoint).bonds, {})
  await page.setViewportSize({ width: 1440, height: 810 })
  await page.evaluate(() => {
    const key = 'aw:preferences:2'
    const prefs = JSON.parse(localStorage.getItem(key))
    Object.assign(prefs.values, { contrast: false, subtitles: 100 })
    localStorage.setItem(key, JSON.stringify(prefs))
  })
  await open('play&gate=leaf&traveler=female')
  await find('#crossing-veil').waitFor({ state: 'detached' })
  await page.keyboard.down('s')
  await until('#waygate')
  await page.keyboard.up('s')
  await audit('hud')
  await find('#companion-toggle').press('Enter')
  await until('#companion[open]')
  await focus(act('characters'))
  await audit('traveler-menu')
  await press('ArrowUp')
  await focus(act('clock'))
  await press('Enter')
  await until('#world-clock[open]')
  await focus('#world-clock .wc-dial')
  await audit('world-clock')
  await close('world-clock')
  await focus(act('clock'))
  await press('ArrowDown')
  await focus(act('characters'))
  await press('ArrowRight')
  await focus(act('gates'))
  await press('Enter')
  await until('#companion [data-gate=water]')
  await audit('destinations')
  await press('Escape')
  await focus(act('gates'))
  await close('companion')
  await focus('#companion-toggle')
  await press('m')
  await until('#atlas[open]')
  await audit('map')
  await press('/')
  await focus('#find-site')
  await find('#find-site').fill('tea')
  assert.ok((await find('#destinations [data-site]:visible').count()) > 0)
  const tea = find('#pins [data-pin="tea"]')
  await tea.focus()
  await press('Enter')
  await until('#pin-card')
  await find('#find-site').fill('no such destination')
  assert.ok(await find('#pin-card').isHidden())
  assert.ok(await find('#no-match').isVisible())
  await find('#find-site').fill('')
  await page.setViewportSize({ width: 390, height: 844 })
  await audit('map-mobile')
  await close('atlas')
  await menu()
  await audit('traveler-mobile')
  await page.setViewportSize({ width: 1440, height: 810 })
  await click(act('camera'))
  await until('#photo-studio[open]')
  await press('ArrowLeft')
  await press('ArrowUp')
  await find('#photo-studio [name=zoom]').press('ArrowRight')
  await find('#photo-studio [name=grid]').check()
  await find('#photo-studio select').selectOption({ index: 2 })
  await audit('photo')
  const download = page.waitForEvent('download')
  await click('#photo-studio [data-act=save]')
  const png = await download
  assert.match(png.suggestedFilename(), /^uncanon-\d+\.png$/)
  const bytes = await readFile(await png.path())
  assert.equal(bytes.readUInt32BE(16), 1440)
  assert.equal(bytes.readUInt32BE(20), 810)
  const pixels = await page.evaluate(async (encoded) => {
    const image = await createImageBitmap(
      await (await fetch('data:image/png;base64,' + encoded)).blob(),
    )
    const tiny = document.createElement('canvas')
    tiny.width = 128
    tiny.height = 72
    const ctx = tiny.getContext('2d')
    ctx.drawImage(image, 0, 0, 128, 72)
    image.close()
    return new Set(new Uint32Array(ctx.getImageData(0, 0, 128, 72).data.buffer)).size
  }, bytes.toString('base64'))
  assert.ok(pixels > 800, 'PNG must contain a rendered scene')
  report.photo = { bytes: bytes.length, colors: pixels }
  console.log('Photo saved', report.photo)
  await click('#photo-studio [data-act=hide]')
  await until('#photo-studio.collapsed')
  await close('photo-studio')
  await menu()
  await click(act('controls'))
  await click(act('input'))
  await focus('#tab-controls')
  await close('preferences')
  assert.equal(await page.evaluate(() => localStorage.getItem('aw:arrival:female')), checkpoint)
  assert.deepEqual(report.errors, [])
  const invalid = Object.entries(report.checks)
    .filter(([, issues]) => issues.length)
    .map(([scene]) => scene)
  assert.deepEqual(
    invalid,
    [],
    'Review accessibility checks in ' + dir + '/interface-' + backend + '.json',
  )
} finally {
  await writeFile(dir + '/interface-' + backend + '.json', JSON.stringify(report, null, 2) + '\n')
  await browser.close()
  await server?.close()
}
