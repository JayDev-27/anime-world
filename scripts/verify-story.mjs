/* global document */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { beats, chapter, dialogue } from '../src/story/quest.js'
import { mkdir } from 'node:fs/promises'
import console from 'node:console'
import assert from 'node:assert/strict'
import { argv, env } from 'node:process'
const dir = 'docs/captures/arrival'
const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = env.LAUNCH_URL || server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 810 },
    reducedMotion: 'reduce',
  })
  const errors = []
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
      ['wake', 'recognize', 'sage-0', 'focus', 'question-0', 'question-2', 'title'].includes(b.id)
    ) {
      await wait(1100)
      await capture(b.id)
    }
    if (b.id === 'silence') continue
    if (b.id === 'focus')
      for (let n = 0; n < 2; n++) {
        await press('e')
        await wait(140)
      }
    if (b.face) await p.locator('#focus-row button').filter({ hasText: b.face }).click()
    else if (b.to) await p.click('#proceed')
    else if (b.id === 'leap') {
      await press('Space')
      await p.locator('#mission.impact').waitFor({ timeout: 2200 })
    } else await press('e')
  }
  await p.waitForSelector('#book-toggle')
  await press('m')
  await p.click('[data-site="ichiraku"]')
  await p.keyboard.down('w')
  await p.locator('#action').filter({ hasText: 'Talk' }).waitFor({ timeout: 4500 })
  await p.keyboard.up('w')
  await wait(250)
  await press('e')
  await p.locator('#conversation').waitFor()
  await press('e')
  await press('j')
  await p.locator('#bond-list button').filter({ hasText: 'Naruto' }).click()
  await wait(700)
  await capture('bookmark')
  assert.equal(await p.locator('#model-slot').inputValue(), '0')
  await open()
  await p.waitForSelector('#book-toggle')
  assert.equal(await p.locator('#model-slot').inputValue(), '0')
  await p.waitForFunction(() => document.querySelector('#model-slot').value === '-1', null, {
    timeout: 36000,
  })
  assert.deepEqual(errors, [])
  console.log('Verified 22 lines, checkpoints and Bookmark')
} finally {
  await browser.close()
  await server?.close()
}
