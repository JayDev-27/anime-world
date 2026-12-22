/* global localStorage,sessionStorage,document,Event,performance */
// Chrome for the browser checks. The game hides the mouse while you play, so
// a check that mixes keys with toolbar clicks would lose its pointer. Pages
// opened here start with drag look. verify-cursor.mjs covers the hidden mouse.
import { chromium as chrome } from 'playwright-core'

function dragLook() {
  const key = 'aw:preferences:2'
  try {
    if (!localStorage.getItem(key))
      localStorage.setItem(key, JSON.stringify({ version: 2, values: { mouseLook: false } }))
    // The checks that hold a phone upright have already chosen to stay so.
    sessionStorage.setItem('anime-world:portrait', '1')
  } catch {
    /* about:blank has no storage */
  }
}
export const chromium = {
  async launch(options) {
    const browser = await chrome.launch(options)
    const { newContext, newPage } = browser
    browser.newContext = async (...args) => {
      const context = await newContext.apply(browser, args)
      await context.addInitScript(dragLook)
      return context
    }
    browser.newPage = async (...args) => {
      const page = await newPage.apply(browser, args)
      await page.addInitScript(dragLook)
      return page
    }
    return browser
  },
}
// A save in which the story has already brought every ally into the party.
export const unlockParty = (page) =>
  page.addInitScript(() => {
    const key = 'aw:arrival:male'
    try {
      if (localStorage.getItem(key)) return
      const ids = ['naruto', 'annie', 'sakura', 'sasuke', 'kakashi', 'itachi']
      const bonds = Object.fromEntries(ids.map((id) => [id, 2]))
      const save = { version: 2, step: 'explore', bonds, rings: [], errands: [] }
      localStorage.setItem(key, JSON.stringify(save))
      const party = ['male', 'naruto', 'sasuke', 'kakashi']
      localStorage.setItem('anime-world:party', JSON.stringify(party))
    } catch {
      /* about:blank has no storage */
    }
  })
// Play any unlocked hero in the Hidden Leaf, in the party or not, and wait for
// the switch to finish. No id returns to the traveler.
export async function become(page, id = 'traveler') {
  await page.evaluate(() => delete document.querySelector('#model-slot').dataset.asked)
  await page.waitForFunction((hero) => {
    const slot = document.querySelector('#model-slot')
    const wanted = [...slot.options].find((option) => option.text.toLowerCase() === hero).value
    if (slot.value === wanted) return true
    if (performance.now() - (slot.dataset.asked ?? 0) > 700) {
      slot.dataset.asked = performance.now()
      slot.value = wanted
      slot.dispatchEvent(new Event('change'))
    }
    return false
  }, id)
}
