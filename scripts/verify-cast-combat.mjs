/* global window,document,sessionStorage,localStorage */
import { chromium } from './chrome.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'
import { env } from 'node:process'
import console from 'node:console'
import assert from 'node:assert/strict'
import { castRealm } from '../src/shared/cast/techniques.js'
import { realms } from '../src/shared/realm-path.js'
import { castKits } from '../src/shared/combat/cast-kits.js'

const origin = env.ORIGIN || 'http://127.0.0.1:5173'
const backend = env.BACKEND || 'webgpu'
const pose = env.POSE?.split(',').map(Number)
const output = env.SHOTS || 'references/field-combat'
const browser = await chromium.launch({ executablePath: env.TEST_BROWSER, channel: 'chrome', args: ['--enable-gpu'] })
const page = await browser.newPage({ viewport: { width: 1584, height: 891 } })
const errors = []
page.setDefaultTimeout(16000)
page.on('pageerror', (e) => { errors.push(e.message); console.error(e.message) })
page.on('console', (m) => {
  if (m.type() === 'error' || /could not switch|could not load|unavailable|THREE.*warning/i.test(m.text())) {
    errors.push(m.text())
    console.warn(m.text().slice(0, 310))
  }
})
const $ = (s) => page.locator(s)
const shot = (id) => page.screenshot({ path: output + '/' + id + '.jpg', quality: 92 })
const skills = '.skills.kit'
async function open() {
  await $('#companion-toggle').click()
  await $('#companion .companion-body [data-action=characters]').click()
  await $('#characters.ready').waitFor()
}
async function inspect(id, via) {
  await open()
  if (via) {
    await $('.open-cast').click()
    if (via !== 'academy') await $('.cast-page select').selectOption(via)
    const first = $('.cast-grid button').first()
    await first.waitFor()
    const index = [...castRealm].filter(([, realm]) => realm === via).findIndex(([hero]) => hero === id)
    await $('.cast-grid button').nth(index).click()
    await $('[data-powers]').click()
    await $('#characters:not(.browsing)').waitFor()
  } else await $('#characters .people button[data-id="' + id + '"]').click()
  await page.waitForTimeout(640)
  await shot(id + '-party')
  assert.equal(await $('#characters .people button[aria-pressed=true]').getAttribute('data-id'), id)
  assert.deepEqual(await $('#characters .kit li span').allTextContents(), castKits[id].map((a) => a.name))
  if (await $('[data-act=join]').count()) {
    const out = await $('#characters .team .lead').getAttribute('data-member')
    await $('[data-act=join]').click()
    if (!await $('#characters .team [data-member="' + out + '"]').count())
      await page.waitForFunction((id) => sessionStorage.getItem('anime-world:ally') === id, id)
  }
  const play = $('[data-act=play]')
  await play.waitFor()
  if (await page.evaluate(() => sessionStorage.getItem('anime-world:ally')) !== id) await play.click()
  await page.waitForFunction((id) => sessionStorage.getItem('anime-world:ally') === id, id)
  await $('#characters .leave').click()
  await $('#characters').waitFor({ state: 'detached' })
  await $(skills + '[data-hero="' + id + '"]').waitFor()
  await page.waitForTimeout(1020)
}
async function cast(id) {
  await shot(id)
  const keys = ['Click', 'q', 'e', 'z', 'x']
  assert.deepEqual(await $(skills + ' [data-attack]').evaluateAll((list) => list.map((el) => el.dataset.attack)),
    castKits[id].map((a) => a.id))
  for (const [n, attack] of castKits[id].entries()) {
    const room = await page.evaluate(() => !!window.roamPose)
    const street = castRealm.get(id) === 'chainsaw' ? [-22, 22, 0.075, 0.16] : [0, 36, 0.12, 0.14]
    if (env.LOCATION && castRealm.get(id) === 'water') {
      await $('#route').click()
      await page.getByRole('button', { name: env.LOCATION, exact: true }).click()
      await page.waitForTimeout(420)
    }
    if (room) await page.evaluate((position) => window.roamPose(...position), pose || street)
    await page.waitForTimeout(180)
    if (!n) await page.mouse.click(796, 370)
    else await page.keyboard.press(keys[n])
    if (room) await page.waitForFunction(() => window.roamStats().casting, null, { timeout: 3000 })
    else if (n) await page.waitForFunction((id) =>
      document.querySelector('[data-attack="' + id + '"] b')?.textContent, attack.id)
    const lead = attack.overhead ? Math.round(attack.wind * 800) : 0
    if (lead) {
      await page.waitForTimeout(lead)
      await shot(attack.id + '-overhead')
    }
    // On a heavy map a second of wall time can represent less than a second
    // of gameplay. Follow the real cooldown clock for the release capture.
    const flight = attack.wind + attack.fly * 0.69
    if (n && env.CANVAS) {
      // Read the frame at presentation, before the compositor queues
      // another frame. Use only for appearance checks, never timing.
      const frame = await page.waitForFunction(({ key, progress }) => {
        const el = document.querySelector('[data-attack="' + key + '"]')
        const ready = Number(el?.style.getPropertyValue('--ready'))
        if (ready < progress || ready >= 1) return false
        return document.querySelector('body > canvas').toDataURL('image/jpeg', 0.94)
      }, { key: attack.id, progress: flight / attack.cool })
      const data = await frame.jsonValue()
      await frame.dispose()
      await writeFile(output + '/' + attack.id + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
    } else if (n) await page.waitForFunction(({ key, progress }) => {
      const el = document.querySelector('[data-attack="' + key + '"]')
      const ready = Number(el?.style.getPropertyValue('--ready'))
      return ready >= progress && ready < 1
    }, { key: attack.id, progress: Math.max(0.01, (flight - 0.056) / attack.cool) })
    else await page.waitForTimeout(Math.round(flight * 1000) - lead)
    if (!n || !env.CANVAS) await shot(attack.id)
    if (room) await page.waitForFunction(() => !window.roamStats().casting)
    await page.waitForTimeout(810)
    console.log('cast', attack.id)
  }
}
try {
  await mkdir(output, { recursive: true })
  const heroes = (env.HEROES || 'izuku-midoriya,shoto-todoroki').split(',')
  const home = castRealm.get(heroes[0])
  await page.goto(origin + '/?' + (env.MAP || realms[home][4]) + '&backend=' + backend)
  await $('#companion-toggle').waitFor({ timeout: 60000 })
  await $('#crossing-veil').waitFor({ state: 'detached' })
  assert.equal(await $('body > canvas').first().getAttribute('data-backend'), backend)
  await page.waitForTimeout(970)
  for (const [i, id] of heroes.entries()) {
    await inspect(id, i === 0 ? home : null)
    await cast(id)
    if (!i) {
      const before = await page.evaluate(() => JSON.parse(localStorage.getItem('anime-world:party')))
      assert.ok(before.includes(id) && before.length <= 4)
      await page.reload()
      await $(skills + '[data-hero="' + id + '"]').waitFor({ timeout: 60000 })
      await $('#crossing-veil').waitFor({ state: 'detached' })
      await page.waitForTimeout(860)
      await shot(id + '-return')
    }
  }
  assert.deepEqual(errors, [])
  console.log('Party, cast, moves and reload passed', backend)
} catch (error) {
  await shot('failure').catch(() => {})
  console.log((await $('body').innerText()).slice(-390))
  throw error
} finally { await browser.close() }
