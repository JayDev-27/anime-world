/* global console */
import { chromium } from 'playwright-core'
import { venues } from '../src/world/naruto/maps/sand/districts.js'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const p = await browser.newPage({ viewport: { width: 1440, height: 810 } })
const key = (k) => p.keyboard.press(k)
const shot = (name) =>
  p.screenshot({ path: 'docs/captures/sand/' + name + '.jpg' })
const wait = (text) => p.getByText(text).first().waitFor({ timeout: 14000 })
const travel = async (n, d = false) => {
  await key('m')
  if (d) await key('d')
  await key(String(n))
}
try {
  p.on('pageerror', console.error)
  await p.goto('http://localhost:5194/?realm=sand')
  await p.waitForSelector('body > canvas')
  await travel(2)
  await wait(/Speak with Sentry/)
  await key('e')
  for (const i of [2, 1, 3, 4, 5, 6, 7, 8, 2]) {
    const { role } = venues[i - 1]
    if (i === 1) {
      await key('m')
      await key('d')
      await p.waitForTimeout(400)
      await shot('atlas')
      await key('1')
    } else await travel(i, true)
    await p.keyboard.down('w')
    await p.waitForTimeout(1080)
    if (i === 1 || i === 3 || i === 5) await shot(role + '-room')
    await wait(new RegExp('Speak with ' + role))
    await p.keyboard.up('w')
    await key('e')
    await p.waitForTimeout(200)
    await shot(role)
    console.log(role)
    await p.keyboard.down('s')
    await p.waitForTimeout(2200)
    await p.keyboard.up('s')
  }
  await travel(1)
  await p.keyboard.down('d')
  await wait(/Raider +5/)
  await p.keyboard.up('d')
  await shot('pursuit')
  await p.keyboard.down('x')
  await wait(/Return the map/)
  await p.keyboard.up('x')
  await travel(2, true)
  await p.keyboard.down('w')
  await wait(/Speak with Captain/)
  await p.keyboard.up('w')
  await key('e')
  await wait(/Route secured/)
  await travel(3)
  await key('t')
  await key('t')
  await key(',')
  await p.waitForTimeout(1800)
  await shot('storm')
  await key('c')
  await p.reload()
  await wait(/Route secured/)
  await wait(/Speak with Courier/)
  console.log('Pursuit, mission and reload passed')
} catch (e) {
  await shot('debug')
  throw e
} finally {
  await browser.close()
}
