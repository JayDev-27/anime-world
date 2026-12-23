import { doorway } from './swordsmith-walk.mjs'
/* global window, process, console, document */
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from './chrome.mjs'
import { walkers, smithId } from '../src/world/demon-slayer/character/conversation.js'
import { flight, walk, stats } from './swordsmith-walk.mjs'
import { doors } from '../src/world/demon-slayer/maps/interiors.js'

const dir = 'references/demon-slayer/story'
await mkdir(dir, { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, hasTouch: true })
p.setDefaultTimeout(15000)
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 500))
})
const shot = (name) => p.screenshot({ path: dir + '/' + name + '.jpg', quality: 92 })
const key = (code) => p.keyboard.press(code)
const line = () => p.textContent('#speech p')
const smiths = doors.filter((d) => d.building.kind === 'forge')
async function approach(id) {
  const smith = smiths.find((d) => smithId(d.building) === id)
  await p.evaluate(
    ({ id, index }) => {
      if (index != null) window.valleyDoor(index)
      else {
        const { x, z } = window.valleySpeaker(id)
        window.valleyPose(x - 1.6 * Math.sign(x), z, (-Math.sign(x) * Math.PI) / 2)
      }
    },
    { id, index: smith?.index },
  )
  await p.waitForFunction((id) => {
    const btn = document.querySelector('#talk')
    return !btn.hidden && btn.textContent.toLowerCase().includes(id)
  }, id)
}
async function speak(id, touch = false) {
  // A walker keeps going, so press the button in the page itself.
  if (touch) await p.evaluate(() => document.querySelector('#talk').click())
  else await key('f')
  await p.waitForFunction((id) => window.valleyStats().conversation === id, id)
  await p.waitForTimeout(570)
  await shot(id)
  await key('m')
  await key('r')
  await key('e')
  assert.equal(await p.isVisible('#valley aside'), false)
  assert.equal(await p.evaluate(() => window.valleyStats().conversation), id)
}
try {
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  for (const id of [...walkers, 'uta', 'suzu', 'gen', 'jin']) {
    await approach(id)
    await speak(id, true)
    const initial = await line()
    await p.tap('#speech button')
    assert.notEqual(await line(), initial)
    await key('2')
    console.log(id, await line())
    await p.tap('#speech button:last-child')
    assert.equal(await p.isVisible('#speech'), false)
  }
  await doorway(p)
  await p.waitForFunction(() => window.valleyStats().room != null && !window.valleyStats().crossing)
  await flight(p, 1)
  await key('f')
  assert.equal(await p.isVisible('#speech'), false)
  await walk(p, 'w', 1.53)
  await speak('ledger')
  assert.match(await line(), /dated tomorrow/)
  await key('g')
  assert.equal(await p.evaluate(() => window.valleyStats().stairs), false)
  await key('Escape')
  await walk(p, 's', (await stats(p)).depth + 1)
  await flight(p, -1)
  await key('f')
  assert.equal(await p.isVisible('#speech'), false)
  await doorway(p, false)
  await p.waitForFunction(
    () => !window.valleyStats().crossing && window.valleyStats().room === null,
  )
  await speak('jin')
  assert.match(await line(), /unsigned blade/)
  await key('Escape')
  await p.tap('#explorer .map')
  await p.tap('[data-stop="bridge"]')
  await key('f')
  assert.equal(await p.isVisible('#speech'), false)
  await approach('gen')
  await speak('gen')
  assert.match(await line(), /forge cold/)
  await key('Escape')
  await speak('gen', true)
  assert.match(await line(), /forge cold/)
  await key('3')
  await p.tap('#storm')
  await p.tap('#light')
  await p.evaluate(() => window.valleyPose(0, 38, 0))
  await p.waitForTimeout(3700)
  await shot('rain-dusk')
  await p.evaluate(() => window.valleyPose(0, -30, 0))
  await p.waitForTimeout(450)
  await shot('inn-rain')
  await p.tap('#light')
  await p.waitForTimeout(3000)
  await shot('inn-shower')
  await approach('mio')
  await speak('mio', true)
  await shot('umbrella')
  await key('Escape')
  await p.tap('#storm')
  await p.waitForTimeout(2600)
  await p.evaluate(() => window.valleyPose(5.31, -8.24, -Math.PI / 2))
  await p.mouse.wheel(0, -850)
  await p.waitForTimeout(400)
  await shot('cat')
  await p.setViewportSize({ width: 844, height: 390 })
  const cdp = await p.context().newCDPSession(p)
  // The left thumb puts the stick anywhere on the left and pushes it.
  const ways = { KeyW: [0, -70], KeyA: [-70, 0], KeyD: [70, 0] }
  async function hold(way, until) {
    const [x, y] = ways[way]
    const push = (type, k) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: [{ x: 150 + x * k, y: 280 + y * k }],
      })
    await push('touchStart', 0)
    for (const k of [0.4, 0.8, 1]) await push('touchMove', k)
    try {
      await p.waitForFunction(until)
    } finally {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
  }
  await hold('KeyW', () => window.valleyStats().room === 12 && !window.valleyStats().crossing)
  await hold('KeyD', () => window.valleyStats().tread > 6)
  await p.waitForTimeout(300)
  const paused = await stats(p)
  assert.ok(paused.stairs)
  await shot('phone-climb')
  assert.equal((await stats(p)).y, paused.y)
  await hold('KeyA', () => window.valleyStats().x < -2.86)
  assert.equal((await stats(p)).level, 0)
  await hold('KeyD', () => window.valleyStats().tread > 4)
  await p.tap('#explorer .map')
  await p.tap('[data-stop="bridge"]')
  await p.waitForFunction(() => window.valleyStats().room === null && window.valleyStats().x === 31)
  assert.equal((await stats(p)).stairs, false)
  assert.deepEqual(errors, [])
  console.log('Ledger, repeat dialogue, travel and weather passed')
} finally {
  console.log(errors)
  await b.close()
}
