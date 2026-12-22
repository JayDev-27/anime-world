/* global console */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 810 } })
const key = (k) => p.keyboard.press(k)
const wait = (re) => p.getByText(re).first().waitFor({ timeout: 6500 })
const shot = (name) =>
  p.screenshot({ path: 'docs/captures/sand/' + name + '.jpg' })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
try {
  await p.goto('http://localhost:5194/?realm=sand')
  await p.waitForSelector('body > canvas')
  for (const [name, sequence, label] of [
    ['Practice Ring', 'xbxbx', 'training'],
    ['Joint Foundry', 'zxzxx', 'bench'],
    ['Guest House', '', 'room'],
    ['Date Pantry', 'zxxz', 'pantry'],
  ]) {
    await key('m')
    await key('d')
    await p.locator('#destinations button').filter({ hasText: name }).click()
    await p.keyboard.down('w')
    await wait(new RegExp('^' + name + ' +·'))
    await p.keyboard.up('w')
    await key('p')
    if (sequence) {
      await wait(/9 s|8 s/)
      await shot(label)
      for (const k of sequence) await key(k)
      await wait(/Earned one coin/)
    } else {
      await wait(/Rested/)
      await shot(label)
    }
  }
  await key('f')
  await key('h')
  await key('Shift+Digit6')
  for (const phase of ['morning', 'afternoon', 'evening', 'watch']) {
    await p.waitForTimeout(1800)
    await shot(phase)
    await key('j')
  }
  assert.deepEqual(errors, [])
  console.log('Room exercises and time of day passed')
} finally {
  await browser.close()
}
