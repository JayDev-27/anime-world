/* global document,requestAnimationFrame,localStorage */
import assert from 'node:assert/strict'
import console from 'node:console'
import { mkdir } from 'node:fs/promises'
import { env } from 'node:process'
import { chromium } from './chrome.mjs'
import { galleries } from '../src/shared/cast/roster.js'

const base = env.ORIGIN || 'http://127.0.0.1:5173'
const out = env.SHOTS || 'references/realm-cast'
const backend = env.BACKEND || 'webgpu'
const errors = []
const browser = await chromium.launch({
  executablePath: env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'],
})
try {
  await mkdir(out, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => { errors.push(e.message); console.warn(e.message) })
  page.on('console', (m) => {
    if (m.type() === 'error' || /cast unavailable|THREE.*warning/.test(m.text())) {
      errors.push(m.text())
      console.warn(m.text().slice(0, 320))
    }
  })
  const $ = (s) => page.locator(s)
  const shot = (name) => page.screenshot({ path: out + '/' + name + '.jpg', quality: 92 })
  const party = () => page.evaluate(() => localStorage.getItem('anime-world:party'))
  await page.goto(base + '/?realm=my-hero-academia&backend=' + backend)
  await $('#companion-toggle').waitFor({ timeout: 60000 })
  await $('#crossing-veil').waitFor({ state: 'detached' })
  await page.waitForTimeout(1500)
  await shot('arrival')
  const before = await party()
  await $('#companion-toggle').click()
  await $('#companion .companion-body [data-action=characters]').click()
  await $('#characters.ready').waitFor()
  await shot('party')
  await $('.open-cast').click()
  let count = 0
  for (const realm of galleries) {
    if (env.REALMS && !env.REALMS.split(',').includes(String(realm.number))) continue
    const { cast } = await realm.load()
    if (await $('.cast-page select').inputValue() !== realm.id)
      await $('.cast-page select').selectOption(realm.id)
    await page.waitForFunction((name) => document.querySelector('.cast-about h3')?.textContent === name, cast[0].name)
    await page.waitForFunction(() => {
      const sheet = document.querySelector('.cast-grid button:last-child canvas')
      return sheet && sheet.getContext('2d').getImageData(112, 112, 1, 1).data[3] > 0
    })
    await page.waitForTimeout(740)
    await shot(realm.id)
    const images = await $('.cast-grid canvas').evaluateAll((list) =>
      list.map((canvas) => canvas.toDataURL('image/webp', 0.6)))
    assert.equal(new Set(images).size, cast.length, realm.id + ' portrait count')
    for (const [n, entry] of cast.entries()) {
      await $('.cast-grid button').nth(n).click()
      assert.equal(await $('.cast-about h3').innerText(), entry.name)
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      if (entry.alternate) {
        await $('[data-form="1"]').click()
        assert.equal(await $('.cast-size strong').innerText(), entry.alternate.cm + ' cm')
        await page.waitForTimeout(750)
        await shot(entry.alternate.id)
        await $('[data-form="0"]').click()
        assert.equal(await $('.cast-size strong').innerText(), entry.cm + ' cm')
      }
      count++
    }
    console.log(realm.id, cast.length, 'portraits')
  }
  await $('[data-frame="1"]').click()
  await $('[data-spin="-1"]').click()
  await page.waitForTimeout(620)
  await shot('profile')
  await $('[data-frame="0"]').click()
  await $('[data-clip="2"]').click()
  await page.setViewportSize({ width: 852, height: 393 })
  await page.waitForTimeout(700)
  await shot('landscape')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.keyboard.press('Escape')
  await $('#characters:not(.browsing)').waitFor()
  await $('.open-cast').click()
  await $('.cast-grid button').first().click()
  await $('[data-back]').click()
  await $('#characters .leave').click()
  await $('#characters').waitFor({ state: 'detached' })
  assert.equal(await party(), before)
  assert.deepEqual(errors, [])
  console.log('Reviewed', count, 'characters on', backend)
} finally { await browser.close() }
