/* global console, performance, requestAnimationFrame, document */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const p = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto('http://localhost:5194/?realm=sand&drone&stats')
  const key = (k) => p.keyboard.press(k)
  await p.getByText(/^DRONE/).waitFor()
  await key('h')
  for (const [k, name] of [
    ['0', 'basin'],
    [']', 'avenue'],
    [']', 'merchant'],
    [']', 'counter'],
    [']', 'residential'],
    ['4', 'home'],
    ['Shift+9', 'bridge'],
    ['7', 'gate'],
    ['[', 'roof'],
    [']', 'terrace'],
  ]) {
    if (name === 'roof') {
      await key('.')
      for (let n = 0; n < 4; n++) await key('[')
    }
    await key(k)
    await p.waitForTimeout(1100)
    await p.screenshot({
      path: 'docs/captures/layers/' + name + '.jpg',
      quality: 90,
    })
    if (['avenue', 'residential', 'roof'].includes(name))
      console.log(
        name,
        await p.evaluate(async () => {
          const a = []
          let last = performance.now()
          for (let i = 0; i < 90; i++) {
            await new Promise(requestAnimationFrame)
            const t = performance.now()
            a.push(t - last)
            last = t
          }
          a.sort((x, y) => x - y)
          return [
            a[44],
            a[85],
            a[89],
            performance.memory.usedJSHeapSize,
            document.querySelector('body>canvas').dataset.street,
          ]
        }),
      )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
