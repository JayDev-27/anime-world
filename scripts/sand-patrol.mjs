/* global document, requestAnimationFrame, performance */
import { chromium } from 'playwright-core'
import process from 'node:process'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'

const base = process.argv[2] || 'http://127.0.0.1:5218/'
const folder = process.argv[3] || 'references/sand-profile'
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1440 },
    deviceScaleFactor: 1,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-500))
  })
  await page.goto(base + '?realm=sand&stats')
  await page.locator('.sand-status').waitFor()
  const wait = (ms) => page.waitForTimeout(ms)
  const key = async (k, ms = 450) => {
    await page.keyboard.press(k)
    await wait(ms)
  }
  const snap = (name) =>
    page.screenshot({ path: folder + '/' + name + '.jpg', quality: 89 })
  const samples = []
  async function profile(name, count = 240) {
    const result = await page.evaluate(async (frames) => {
      const canvas = document.querySelector('body > canvas')
      const gl = canvas.getContext('webgl2')
      const gpu = gl.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
      )
      const values = []
      let last = await new Promise(requestAnimationFrame)
      for (let i = 0; i < frames; i++) {
        const now = await new Promise(requestAnimationFrame)
        values.push(now - last)
        last = now
      }
      values.sort((a, b) => a - b)
      const ms = (f) =>
        Math.round(100 * values[Math.ceil(frames * f) - 1]) / 100
      return {
        gpu,
        width: canvas.width,
        height: canvas.height,
        frames,
        median: ms(0.5),
        p95: ms(0.95),
        max: ms(1),
        over25: values.filter((n) => n > 25).length,
        heap: performance.memory.usedJSHeapSize,
        stats: JSON.parse(canvas.dataset.street),
      }
    }, count)
    samples.push({ name, ...result })
    process.stdout.write(JSON.stringify(samples.at(-1)) + '\n')
  }
  await wait(2200)
  await snap('home')
  await profile('home', 150)
  await key('m')
  await key('3', 950)
  const hint = page.locator('.sand-hint')
  const field = page.locator('.sand-field')
  assert.match(await field.innerText(), /Raider/)
  await snap('market')
  await key('3', 580)
  await snap('hawk')
  await wait(920)
  assert.match(await hint.innerText(), /defeated/)
  await wait(650)
  await page.keyboard.down('ArrowRight')
  await wait(747)
  await page.keyboard.up('ArrowRight')
  assert.match(await field.innerText(), /Target/)
  await key('4', 915)
  await snap('titan')
  await wait(840)
  await snap('fracture')
  await wait(810)
  await snap('subsidence')
  assert.match(await hint.innerText(), /collapsed/)
  await profile('debris', 120)
  await page.keyboard.down('w')
  await profile('crossing', 135)
  await page.keyboard.up('w')
  await snap('ruins')
  await key('o', 900)
  await snap('residence')
  await key('e')
  await snap('hall')
  await key('q')
  await key('m')
  await page.fill('#find-site', 'Amber Well')
  await page.locator('#destinations button:visible').first().click()
  await wait(800)
  await snap('well')
  await page.keyboard.down('w')
  await wait(2100)
  await page.keyboard.up('w')
  await page.keyboard.down('ArrowDown')
  await wait(460)
  await page.keyboard.up('ArrowDown')
  await snap('water')
  await profile('well', 120)
  for (const n of ['2', '3', '1', '3']) {
    await key('m')
    await key(n)
  }
  await profile('backtracking', 150)
  await Promise.all([profile('meteor', 120), key('2')])
  await Promise.all([profile('hawk flight', 135), key('3')])
  await Promise.all([profile('titan strike', 150), key('4')])
  // Fresh encounter with no lingering cooldowns or ruined shops.
  await page.reload()
  await page.locator('.sand-status').waitFor()
  await wait(1200)
  await key('m')
  await key('3', 380)
  await page.keyboard.down('b')
  for (const [name, label] of [
    ['barrage', 'Amber barrage'],
    ['scorpion', 'Ember scorpion'],
    ['cobra', 'Glass cobra'],
  ]) {
    await page.waitForFunction(
      (text) =>
        document.querySelector('.sand-field small')?.textContent.includes(text),
      label,
      { timeout: 30000 },
    )
    await wait(name === 'barrage' ? 360 : 635)
    await snap(name)
    await profile(name, 32)
  }
  await profile('intact street', 90)
  await page.keyboard.up('b')
  await wait(260)
  assert.match(await field.innerText(), /HP [89]\d/)
  await writeFile(
    folder + '/profile.json',
    JSON.stringify({ browser: browser.version(), samples, errors }, null, 2) +
      '\n',
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
