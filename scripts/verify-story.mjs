/* global document,performance,requestAnimationFrame */
import { chromium } from './chrome.mjs'
import { URL } from 'node:url'
import { preview } from 'vite'
import { beats, chapter, dialogue } from '../src/story/quest.js'
import { mkdir } from 'node:fs/promises'
import console from 'node:console'
import assert from 'node:assert/strict'
import { argv, env } from 'node:process'
const dir = env.SHOTS || 'docs/captures/episode'
const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', executablePath: env.TEST_BROWSER, args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 810 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.setDefaultTimeout(55000)
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const wait = (n) => p.waitForTimeout(n)
  const press = (k) => p.keyboard.press(k)
  const capture = async (id) => {
    if (!argv.includes('--capture')) return
    await mkdir(dir, { recursive: true })
    await p.screenshot({ path: dir + '/' + id + '.jpg', quality: 90 })
  }
  let first = true
  async function open() {
    await p.goto(url)
    if (first) await p.click('#film-skip')
    first = false
    await p.click('#enter')
    await p.waitForSelector('#launch', { state: 'detached' })
  }
  await open()
  for (const [i, b] of beats.entries()) {
    if (b.id === 'explore') break
    await p.locator('#mission[data-step="' + b.id + '"]').waitFor({ timeout: 13000 })
    console.log(b.id)
    if (b.id === 'sage-3') {
      await open()
      await p.locator('#mission[data-step="sage-3"]').waitFor()
    }
    await wait(300)
    if (b.line !== undefined)
      assert.equal(await p.locator('#mission p').textContent(), dialogue[chapter(i)][b.line][1])
    if (
      [
        'wake',
        'leap',
        'sage-0',
        'question-0',
        'question-2',
        'question-4',
        'question-8',
        'witness',
        'meeting-1',
        'titan-4',
        'titan-5',
        'unlocks',
        'title',
        'request-0',
      ].includes(b.id)
    ) {
      await wait(1100)
      await capture(b.id)
    }
    if (b.id === 'blast') continue
    if (b.fight) {
      await capture(b.id)
      // The first frames of a new stage compile its shaders. Play once it runs.
      await p.evaluate(
        () =>
          new Promise((done) => {
            let last = performance.now(),
              steady = 0
            const tick = (now) => {
              steady = now - last < 70 ? steady + 1 : 0
              last = now
              if (steady > 12) done()
              else requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
          }),
      )
      await p.keyboard.down('w')
      await wait(735)
      await press('Space')
      await wait(440)
      await p.keyboard.up('w')
      await p.keyboard.down('f')
      for (let strike = 0; strike < 85; strike++) {
        if ((await p.locator('#mission').getAttribute('data-step')) !== b.id) break
        await (strike % 4 === 0 ? press('q') : p.mouse.click(30, 300))
        await wait(310)
        if (strike === 6) await capture(b.id + '-strike')
      }
      await p.keyboard.up('f')
      assert.notEqual(await p.locator('#mission').getAttribute('data-step'), b.id)
      continue
    }
    if (b.id === 'focus')
      for (let n = 0; n < 2; n++) {
        await press('f')
        await wait(140)
      }
    if (b.face) await p.locator('#focus-row button').filter({ hasText: b.face }).click()
    else if (b.to) await p.click('#proceed')
    else if (b.id === 'leap') {
      await press('Space')
      await p.locator('#mission.impact').waitFor({ timeout: 2200 })
    } else await press('f')
  }
  await p.waitForSelector('#book-toggle')
  console.log('The Hokage has issued the ring assignment')
  const travel = async (site) => {
    await press('m')
    await p.click('[data-site="' + site + '"]')
    await wait(600)
  }
  await travel('memorial')
  await press('i')
  await wait(500)
  await travel('forest-road')
  await p.keyboard.down('w')
  await p.waitForFunction(
    () => document.querySelector('#objective').textContent.includes('Recover ring'),
    null,
    { timeout: 11000 },
  )
  await p.keyboard.up('w')
  await capture('ring')
  await press('i')
  await wait(500)
  await travel('field')
  await capture('kit')
  await press('i')
  await wait(500)
  await p.click('#book-toggle')
  await capture('missions')
  assert.match(await p.locator('#dispatch').innerText(), /1 \/ 10/)
  assert.ok(await p.locator('#bond-list button').filter({ hasText: 'Sakura' }).isEnabled())
  await p.locator('#bond-list button').filter({ hasText: 'Annie' }).click()
  await wait(600)
  assert.equal(await p.locator('#model-slot').inputValue(), '5')
  assert.equal(await p.locator('#techniques button').count(), 4)
  await press('1')
  await capture('annie-form')
  // Continue Story now opens Hidden Sand once the ring has been recovered.
  // Use the same Leaf resume path as the journal to check the timed form.
  await p.goto(new URL('?resume=male', url).href)
  await p.waitForSelector('#book-toggle')
  assert.equal(await p.locator('#model-slot').inputValue(), '5')
  await p.waitForFunction(() => document.querySelector('#model-slot').value === '-1', null, {
    timeout: 36000,
  })
  console.log('Annie expired after reload')
  await travel('ichiraku')
  await p.keyboard.down('w')
  await p.locator('#action').filter({ hasText: 'Talk' }).waitFor({ timeout: 4500 })
  await p.keyboard.up('w')
  await wait(250)
  await press('f')
  await p.locator('#conversation').waitFor()
  await press('f')
  await p.click('#book-toggle')
  await p.locator('#bond-list button').filter({ hasText: 'Naruto' }).click({ timeout: 16000 })
  await wait(700)
  await capture('bookmark')
  assert.equal(await p.locator('#model-slot').inputValue(), '0')
  // Continue Story now opens Hidden Sand once the ring has been recovered.
  // Use the same Leaf resume path as the journal to check the timed form.
  await p.goto(new URL('?resume=male', url).href)
  await p.waitForSelector('#book-toggle')
  assert.equal(await p.locator('#model-slot').inputValue(), '0')
  await p.waitForFunction(() => document.querySelector('#model-slot').value === '-1', null, {
    timeout: 52000,
  })
  await open()
  await p.waitForSelector('#canon .cb-cut')
  assert.match(p.url(), /realm=sand/)
  await capture('chapter-two')
  // The cinematic hides toolbar buttons, but the traveler's menu key
  // remains available to pause dialogue and return to the Leaf.
  await press('Backquote')
  await p.click('#companion [data-action="journal"]')
  await p.click('#companion [data-action="leaf"]')
  await p.waitForSelector('#book-toggle')
  assert.match(await p.locator('#dispatch').innerText(), /1 \/ 10/)
  assert.deepEqual(errors, [])
  console.log('Verified dialogue, both battles, ring, rewards, timed Bookmarks and the round trip to Chapter 2')
} finally {
  await browser.close()
  await server?.close()
}
