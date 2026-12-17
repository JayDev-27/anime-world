/* global document, localStorage, sessionStorage, getComputedStyle */
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { env, argv } from 'node:process'
import console from 'node:console'

const server = env.LAUNCH_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  // Resume Anya in a disposable profile. verify-story covers the clean start.
  await page.addInitScript(() => {
    sessionStorage.setItem('aw:opening', '1')
    localStorage.setItem('aw:arrival:female', JSON.stringify({ version: 2, step: 'unlocks' }))
  })
  const shot = async id => {
    if (argv.includes('--capture'))
      await page.screenshot({ path: 'docs/captures/story-layout/' + id + '.jpg', quality: 90 })
  }
  const above = async (top, bottom) => {
    const a = await page.locator(top).boundingBox()
    const b = await page.locator(bottom).boundingBox()
    assert.ok(a && b && a.y >= 0 && a.y + a.height <= b.y &&
      b.y + b.height <= page.viewportSize().height, top + ' must fit above ' + bottom)
  }
  await page.goto(env.LAUNCH_URL || server.resolvedUrls.local[0])
  await page.locator('.slot.female').tap()
  await page.locator('#enter').tap()
  await page.waitForSelector('#mission[data-step="unlocks"]')
  for (const [width, height] of [[1440, 810], [390, 844], [568, 320], [844, 390]]) {
    await page.setViewportSize({ width, height })
    if (await page.locator('.quest-heading').isVisible()) await above('.quest-heading', '#award')
    await above('#award', '.quest-dialogue')
  }
  await shot('unlocks')
  for (const id of ['bookmark-0', 'bookmark-1', 'bookmark-2']) {
    await page.locator('#proceed').tap()
    await page.waitForSelector('#mission[data-step="' + id + '"]')
  }
  await page.waitForFunction(() => Number(document.querySelector('#blackout').style.opacity) > 0.9)
  assert.ok(await page.locator('.quest-dialogue').evaluate(el =>
    Number(getComputedStyle(el).zIndex) > (Number(getComputedStyle(document.querySelector('#blackout')).zIndex) || 0)))
  assert.equal(await page.locator('.quest-dialogue strong').textContent(), 'Anya')
  await shot('bookmark-2')
  for (const id of ['title', 'request-0', 'request-1']) {
    await page.locator('#proceed').tap()
    await page.waitForSelector('#mission[data-step="' + id + '"]')
  }
  await page.locator('#proceed').tap()
  await page.waitForSelector('#book-toggle')
  await above('#preferences-toggle', '#objective')
  await shot('free')
  await page.locator('#book-toggle').tap()
  await above('#book-toggle', '#bond-list')
  await page.locator('#book-toggle').tap()
  await page.waitForSelector('#objective')
  assert.deepEqual(errors, [])
  console.log('Anya passed unlock layout, delayed dialogue, title, assignment and Bookmark controls')
} finally {
  await browser.close()
  await server?.close()
}
