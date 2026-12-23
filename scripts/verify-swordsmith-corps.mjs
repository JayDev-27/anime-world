/* global window,console */
import process from 'node:process'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { corps, guests } from '../src/world/demon-slayer/character/corps.js'
import { stops, blocked } from '../src/world/demon-slayer/maps/route.js'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  p.setDefaultTimeout(16000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250))
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=training')
  await p.waitForFunction(() => window.valleyStats)
  try {
    for (const [id, [name]] of Object.entries(corps)) {
      const guest = guests.find(([k]) => k === id)
      const [, , x, z, yaw] = guest
        ? [
            id,
            name,
            guest[1] + (guest[1] < -20 ? 1.7 : -1.7),
            guest[2] + 0.3,
            guest[1] < -20 ? 1.4 : -1.4,
          ]
        : stops.find(([k]) => k === id)
      assert.ok(!blocked(x, z), id)
      await p.evaluate((a) => window.valleyPose(...a), [x, z, yaw])
      await p.waitForTimeout(320)
      await p.keyboard.press('f')
      await p.waitForFunction(() => window.valleyStats().conversation)
      const who = await p.evaluate(() => window.valleyStats().conversation)
      console.log(id, who)
      assert.equal(who, id)
      assert.ok((await p.textContent('#speech b')).startsWith(name))
      await p.waitForTimeout(650)
      await p.screenshot({ path: 'references/demon-slayer/corps-' + id + '.jpg', quality: 93 })
      await p.keyboard.press('1')
      await p.keyboard.press('Escape')
      await p.waitForFunction(() => !window.valleyStats().conversation)
      await p.locator('#spar').waitFor()
      // Escape freed the mouse. The first click only hides it again.
      await p.mouse.click(700, 300)
      await p.keyboard.press('b')
      await p.waitForFunction((id) => window.valleyStats().duel?.opponent === id, id)
      await p.waitForFunction(() => window.valleyStats().duel?.age > 1.03)
      await p.keyboard.press('k')
      await p.waitForFunction(() => window.valleyStats().duel?.stun > 0)
      await p.waitForTimeout(160)
      await p.mouse.click(700, 300)
      await p.waitForFunction(() => window.valleyStats().duel?.wins === 1)
      await p.keyboard.press('b')
      await p.waitForFunction(() => !window.valleyStats().duel)
      console.log(id, 'countered')
    }
  } catch (e) {
    console.log(errors, await p.evaluate(() => window.valleyStats?.()))
    throw e
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
