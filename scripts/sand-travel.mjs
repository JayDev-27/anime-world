import { URL } from 'node:url'
import process from 'node:process'
import console from 'node:console'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const base = process.argv[2] || 'http://127.0.0.1:5218/'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(base + '?realm=sand&traveler=female')
  await page.locator('.sand-tools button').first().click()
  await page.fill('#find-site', 'hospital')
  assert.match(await page.locator('#destinations button:visible').innerText(), /Hospital/)
  await page.fill('#find-site', 'unknown site')
  await page.locator('#no-match').waitFor()
  await page.click('#close-map')
  await page.locator('#atlas').waitFor({ state: 'hidden' })
  await page.keyboard.press('m')
  await page.locator('#atlas').waitFor()
  assert.equal(await page.inputValue('#find-site'), '')
  await page.keyboard.press('2')
  await page.locator('.sand-hint', { hasText: 'Sentry' }).waitFor()
  await page.keyboard.press('m')
  await page.click('#forest-view')
  await page.locator('body[data-traveler="female"] > canvas').first().waitFor()
  await page.locator('#launch').waitFor({ state: 'detached' })
  assert.equal(new URL(page.url()).searchParams.get('resume'), 'female')
  assert.deepEqual(errors, [])
  console.log('Sand search, gate travel and Leaf campaign return passed')
} finally {
  await browser.close()
}
