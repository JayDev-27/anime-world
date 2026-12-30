/* global document */
// The party of four in every realm: number keys, the Characters screen, a
// party with neither traveler, and portraits that follow the creator.
import assert from 'node:assert/strict'
import console from 'node:console'
import { env } from 'node:process'
import { chromium, unlockParty } from './chrome.mjs'

const base = env.SEA ?? 'http://localhost:5174/'
const realms = {
  leaf: '?play&site=gate',
  sand: '?realm=sand',
  sea: '?realm=water-seven',
  valley: '?realm=demon-slayer',
  clover: '?realm=black-clover',
  castle: '?realm=infinity-castle',
}
const only = env.ONLY?.split(',') ?? Object.keys(realms)
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const errors = []
try {
  for (const realm of only) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
    page.setDefaultTimeout(15000)
    page.on('pageerror', (e) => errors.push(realm + ': ' + e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(realm + ': ' + m.text()))
    await unlockParty(page)
    const open = async () => {
      await page.goto(base + realms[realm])
      await page.locator('#companion-toggle').waitFor({ timeout: 60000 })
      await page.waitForFunction(() => document.querySelectorAll('.rail img').length === 4)
      await page.waitForTimeout(900)
    }
    const rail = () => page.$$eval('.rail button', (all) => all.map((b) => b.dataset.slot))
    const leads = (id) =>
      page.waitForFunction(
        (slot) => document.querySelector('.rail [aria-pressed=true]')?.dataset.slot === slot,
        id,
      )
    await open()
    assert.deepEqual(await rail(), ['male', 'naruto', 'sasuke-uchiha', 'kakashi'])
    for (const [key, id] of [
      ['2', 'naruto'],
      ['4', 'kakashi'],
      ['1', 'male'],
      ['3', 'sasuke-uchiha'],
    ]) {
      await page.keyboard.press(key)
      await leads(id)
      await page.waitForTimeout(250)
    }
    // Attacks stay inside the left half and never sit on the party.
    const boxes = await page.$$eval('.skills .skill', (all) =>
      all
        .filter((b) => b.checkVisibility({ visibilityProperty: true }))
        .map((b) => b.getBoundingClientRect().toJSON()),
    )
    for (const box of boxes)
      assert.ok(box.left >= 0 && box.right < 560 && box.bottom <= 810, JSON.stringify(box))

    const button = (query) => page.locator('#characters ' + query)
    const characters = async () => {
      await page.locator('#companion-toggle').click()
      await page.locator('[data-action=characters]').click()
      await page.locator('#characters.ready').waitFor()
    }
    await characters()
    // Swap Annie in for Alex with a number key, then replace nobody by moving.
    await button('[data-id=annie]').click()
    await page.keyboard.press('1')
    await page.waitForFunction(
      () => document.querySelector('#characters [data-seat="0"]').dataset.member === 'annie',
    )
    await button('[data-id=itachi]').click()
    await button('[data-seat="1"]').click()
    await button('[data-id=itachi]').click()
    await button('[data-act=join]').click()
    await button('.leave').click()
    const anime = await rail()
    assert.equal(anime.length, 4)
    assert.ok(!anime.includes('male') && !anime.includes('female'), anime.join())
    await page.keyboard.press('1')
    await leads(anime[0])

    // The valley's fighters join from the same page and bring their own attacks.
    for (const [seat, id, attack] of [
      ['1', 'tanjiro', 'Water Surface Slash'],
      ['2', 'stone', 'Stone Skin'],
    ]) {
      await characters()
      await button(`[data-id=${id}]`).click()
      await page.keyboard.press(seat)
      await page.waitForFunction(
        ([n, who]) =>
          document.querySelector(`#characters [data-seat="${n}"]`).dataset.member === who,
        [seat - 1, id],
      )
      await button('.leave').click()
      await page.keyboard.press(seat)
      await leads(id)
      await page.waitForFunction(
        ([who, name]) =>
          document
            .querySelector(`[data-hero=${who}] .skill`)
            ?.getAttribute('aria-label')
            .startsWith(name),
        [id, attack],
      )
    }

    if (realm === 'sea') {
      // A new hair colour reaches the portrait.
      await characters()
      await button('[data-id=female]').click()
      await page.keyboard.press('2')
      const face = () =>
        page.evaluate(() => document.querySelector('.rail [data-slot=female] img')?.src)
      await page.waitForFunction(() => document.querySelector('.rail [data-slot=female] img'))
      const before = await face()
      await button('[data-act=customize]').click()
      await page.locator('#creator').getByRole('button', { name: 'Randomize' }).click()
      await page.locator('#creator').getByRole('button', { name: 'Save look' }).click()
      await page.locator('#characters.ready').waitFor()
      await page.waitForFunction(
        (old) => document.querySelector('.rail [data-slot=female] img').src !== old,
        before,
      )
      await page.waitForFunction(() =>
        [
          ...document.querySelectorAll(
            '#characters [data-id=female] img, .rail [data-slot=female] img',
          ),
        ]
          .map((img) => img.src)
          .every((src, _, all) => src === all[0]),
      )
      await button('.leave').click()
    }
    const kept = await rail()
    await open()
    assert.deepEqual(await rail(), kept, 'the party survives a reload')
    assert.ok(
      kept.includes(
        await page.evaluate(() => document.querySelector('.rail [aria-pressed=true]').dataset.slot),
      ),
    )
    console.log(realm, 'ok', kept.join(' '), boxes.length + ' attack buttons')
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
