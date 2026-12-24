/* global window,performance,requestAnimationFrame */
import process from 'node:process'
import console from 'node:console'
// Plays the Infinity Castle: arrive, walk, climb, ride, fall, leave and return.
// PART=walk|climb|fall|views|gallery|ride|gates|phone runs one part alone.
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { ferries, stops } from '../src/world/demon-slayer/maps/infinity-castle/plan.js'

const shots = process.env.SHOTS
const site = process.env.LOOM || 'http://localhost:5174/'
const part = process.env.PART
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const errors = []
const open = async (options, query) => {
  const p = await b.newPage(options)
  p.setDefaultTimeout(20000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(site + query)
  return p
}
const ready = (p, name = 'castleStats') =>
  p.waitForFunction((n) => !!window[n], name, { timeout: 60000 })
const stats = (p) => p.evaluate(() => window.castleStats())
const pose = (p, ...a) => p.evaluate((a) => window.castlePose(...a), a)
const shot = (p, name) => shots && p.screenshot({ path: `${shots}/${name}.jpg`, quality: 86 })
const hold = async (p, keys, ms) => {
  for (const k of keys) await p.keyboard.down(k)
  await p.waitForTimeout(ms)
  for (const k of keys) await p.keyboard.up(k)
}
/** Frame time once the place has settled. */
async function time(p, name, at, settle) {
  await pose(p, ...at, 0.1)
  await p.waitForTimeout(settle)
  const ms = await p.evaluate(
    () =>
      new Promise((done) => {
        const list = []
        let last = performance.now()
        const step = (now) => {
          list.push(now - last)
          last = now
          if (list.length < 150) requestAnimationFrame(step)
          else done(list.slice(5).sort((a, b) => a - b))
        }
        requestAnimationFrame(step)
      }),
  )
  console.log(name, 'median', ms[72].toFixed(1), 'p95', ms[137].toFixed(1), 'ms')
}
const parts = {
  async walk() {
    const p = await open(
      { viewport: { width: 1600, height: 900 } },
      '?realm=infinity-castle&gate=loom&traveler=male',
    )
    await ready(p)
    await p.waitForTimeout(1200)
    const start = await stats(p)
    assert.ok(start.z < 127, 'arrives in front of the gate')
    await shot(p, 'arrival')
    await hold(p, ['KeyW'], 1200)
    assert.ok((await stats(p)).z < start.z - 3, 'forward leads away from the portal')

    // Nobody lives here.
    assert.equal(await p.locator('#talk, #speech').count(), 0)
    await p.close()
  },
  async climb() {
    const p = await open({ viewport: { width: 1600, height: 900 } }, '?realm=infinity-castle')
    await ready(p)
    // Climb every ramp on foot, and come down again.
    for (const [name, from, to, y] of [
      ['warp', 51, 20, 8],
      ['cloth', -20, -57, 18],
      ['weights', -80, -113, 30],
    ]) {
      await pose(p, name === 'warp' ? 0.4 : 1.6, from, 0, 0.1)
      const low = (await stats(p)).y
      await p.keyboard.down('ShiftLeft')
      await p.keyboard.down('KeyW')
      await p
        .waitForFunction((z) => window.castleStats().z < z, to, { timeout: 9000 })
        .catch(async () => assert.fail(`${name} up stopped at ${JSON.stringify(await stats(p))}`))
      await p.keyboard.up('KeyW')
      assert.ok(Math.abs((await stats(p)).y - y) < 0.1, `${name} reaches ${y}`)
      await p.keyboard.down('KeyS')
      await p
        .waitForFunction((z) => window.castleStats().z > z, from, { timeout: 9000 })
        .catch(async () => assert.fail(`${name} down stopped at ${JSON.stringify(await stats(p))}`))
      await p.keyboard.up('KeyS')
      await p.keyboard.up('ShiftLeft')
      assert.ok(Math.abs((await stats(p)).y - low) < 0.1, `${name} returns to ${low}`)
    }
    // Also climb westward up Doma's grand crimson staircase into Doma's Lotus Hall and back out.
    await pose(p, -138, 6, Math.PI / 2, 0.08)
    await p.keyboard.down('ShiftLeft')
    await p.keyboard.down('KeyW')
    await p
      .waitForFunction(() => window.castleStats().x < -165, null, { timeout: 10000 })
      .catch(async () => assert.fail(`domaStair up stopped at ${JSON.stringify(await stats(p))}`))
    await p.keyboard.up('KeyW')
    assert.ok(Math.abs((await stats(p)).y - 15.6) < 0.1, 'domaStair reaches 15.6')
    await p.keyboard.down('KeyS')
    await p
      .waitForFunction(() => window.castleStats().x > -138, null, { timeout: 10000 })
      .catch(async () => assert.fail(`domaStair down stopped at ${JSON.stringify(await stats(p))}`))
    await p.keyboard.up('KeyS')
    await p.keyboard.up('ShiftLeft')
    assert.ok(Math.abs((await stats(p)).y - 8) < 0.1, 'domaStair returns to 8')
    await p.close()
  },
  async fall() {
    const p = await open({ viewport: { width: 1600, height: 900 } }, '?realm=infinity-castle')
    await ready(p)
    // A rail holds a runner. A jump clears it, and the thread catches the fall.
    await pose(p, 12, 19, Math.PI)
    await hold(p, ['ShiftLeft', 'KeyW'], 1200)
    const held = await stats(p)
    assert.equal(held.y, 8, 'the rail holds')
    await p.keyboard.down('KeyW')
    await p.keyboard.press('Space', { delay: 60 })
    await p.waitForFunction(() => window.castleStats().y < 2)
    await p.keyboard.up('KeyW')
    await p.waitForFunction(() => window.castleStats().caught > 0, null, { timeout: 6000 })
    const back = await stats(p)
    assert.ok(back.y === 8 && !back.aloft, 'set down on the last deck')

    // Standing against a lamp on a ramp, a sideways step stays on the ramp.
    await pose(p, 2.6, 36, -Math.PI / 2)
    await hold(p, ['KeyW'], 1200)
    const ramp = await stats(p)
    assert.ok(ramp.y > 3 && !ramp.aloft, 'the ramp holds: ' + JSON.stringify(ramp))
    await p.close()
  },
  async views() {
    const p = await open({ viewport: { width: 1600, height: 900 } }, '?realm=infinity-castle')
    await ready(p)
    // Eye view, map, then every stop by day and night.
    await p.keyboard.press('v', { delay: 60 })
    await p.waitForTimeout(900)
    await shot(p, 'eyes')
    await p.keyboard.press('v', { delay: 60 })
    await p.keyboard.press('m', { delay: 60 })
    await p.waitForTimeout(900)
    await shot(p, 'map')
    await p.keyboard.press('Escape', { delay: 60 })
    for (const s of stops) {
      await pose(p, s.x, s.z, s.yaw, 0.12)
      await p.waitForTimeout(900)
      await shot(p, 'stop-' + s.id)
    }
    await p.close()
  },
  async gallery() {
    const p = await open({ viewport: { width: 2560, height: 1440 } }, '?realm=infinity-castle')
    await ready(p)
    // From the attic's door, around the house and into the gallery.
    await pose(p, 12, -122, 0, 0.1)
    await hold(p, ['ShiftLeft', 'KeyW'], 2600)
    await pose(p, 0, -147, 0, 0.05)
    await p.keyboard.down('ShiftLeft')
    await p.keyboard.down('KeyW')
    await p.waitForFunction(() => window.castleStats().z < -165, null, { timeout: 9000 })
    await p.keyboard.up('KeyW')
    await shot(p, 'gallery')
    // Run past the turn. Height, heading and light must not change.
    await pose(p, 0.5, -330, 0, 0.05)
    await p.waitForTimeout(900)
    await p.keyboard.down('KeyW')
    await p.waitForFunction(() => window.castleStats().z < -337)
    await shot(p, 'gallery-before')
    await p.waitForFunction(() => window.castleStats().laps === 1, null, { timeout: 9000 })
    await shot(p, 'gallery-after')
    await p.keyboard.up('KeyW')
    const s = await stats(p)
    assert.ok(s.y === 30 && !s.aloft && s.z > -262 && s.z < -230, JSON.stringify(s))
    // A second lap, and then the walls hold.
    await pose(p, 0, -336, 0, 0.05)
    await hold(p, ['KeyW'], 1500)
    assert.equal((await stats(p)).laps, 2)
    await p.keyboard.up('ShiftLeft')
    await pose(p, 0, -200, Math.PI / 2, 0.05)
    await hold(p, ['KeyW'], 1800)
    assert.ok(Math.abs((await stats(p)).x) < 3.8, 'the wall holds')
    for (const [name, ...at] of [
      ['gallery', 0, -200, 0],
      ['gate', 0, 118, 0],
      ['loom', 0, 19, 0],
      ['garden', 80, 22, 0.3],
    ])
      await time(p, name + ' 1440p', at, 3000)
    await p.close()
  },
  async ride() {
    const p = await open({ viewport: { width: 1280, height: 720 } }, '?realm=infinity-castle')
    await ready(p)
    for (const [i, f] of ferries.entries()) {
      // Step aboard while it waits, ride, and end on the other deck's level.
      await p.waitForFunction(
        ([i, y]) => {
          const c = window.castleStats().carriers[i]
          return Math.abs(c.y - y) < 0.01
        },
        [i, f.from[1]],
        { timeout: 70000 },
      )
      await pose(p, f.from[0], f.from[2], 0, 0.1, f.from[1] + 0.2)
      await p.evaluate(() => 0)
      await p.waitForFunction((i) => window.castleStats().aboard === i, i, { timeout: 3000 })
      await p.waitForFunction((y) => Math.abs(window.castleStats().y - y) < 0.01, f.to[1], {
        timeout: 70000,
      })
      const s = await stats(p)
      assert.equal(s.aboard, i, f.name + ' keeps its rider')
      await shot(p, 'shuttle-' + f.id)
    }
    await p.close()
  },
  async gates() {
    // Through the torn banner, into the house, and back out to the ruin.
    const p = await open(
      { viewport: { width: 1280, height: 720 } },
      '?realm=demon-slayer&stop=castlegate&traveler=female',
    )
    await ready(p, 'valleyStats')
    await p.waitForTimeout(1000)
    await shot(p, 'ruin')
    await p.evaluate(() => window.valleyPose(-46, 27.6, Math.PI))
    await p.keyboard.down('KeyW')
    await ready(p)
    await p.keyboard.up('KeyW')
    await p.waitForTimeout(1500)
    assert.match(p.url(), /realm=infinity-castle/)
    assert.match(p.url(), /traveler=female/)
    await pose(p, 0, 125, Math.PI)
    await p.keyboard.down('KeyW')
    await ready(p, 'valleyStats')
    await p.keyboard.up('KeyW')
    await p.waitForTimeout(800)
    const s = await p.evaluate(() => window.valleyStats())
    assert.ok(Math.hypot(s.x + 46, s.z - 16) < 6, `returns to the ruin, not ${s.x}, ${s.z}`)
    await p.close()
  },
  // Three round trips between the ruin and the castle: every renderer left
  // behind must be freed, and the same place must not keep growing.
  async memory() {
    const p = await b.newPage({ viewport: { width: 960, height: 600 } })
    p.setDefaultTimeout(30000)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.routeWebSocket('**/*', () => {})
    await p.route('**/src/shared/realm-life.js*', async (route) => {
      const response = await route.fetch()
      const body = (await response.text()).replace(
        'renderer.setAnimationLoop(null)',
        ';(window.abandoned ??= []).push(new WeakRef(renderer))\n    renderer.setAnimationLoop(null)',
      )
      await route.fulfill({ response, body })
    })
    const cdp = await p.context().newCDPSession(p)
    await p.goto(site + '?realm=demon-slayer&stop=castlegate&traveler=male')
    const first = {}
    const arrive = async (realm, hook) => {
      await ready(p, hook)
      await p.waitForSelector('#crossing-veil', { state: 'detached' })
      await p.waitForTimeout(1500)
      await cdp.send('HeapProfiler.collectGarbage')
      const heap = await cdp.send('Runtime.getHeapUsage')
      const alive = await p.evaluate(() => window.abandoned?.filter((r) => r.deref()).length ?? 0)
      const backing = heap.backingStorageSize / 1e6
      console.log(
        realm,
        Math.round(heap.usedSize / 1e6),
        'MB heap',
        Math.round(backing),
        'MB backing',
      )
      assert.ok(alive <= 1, `${alive} renderers are still held`)
      if (first[realm]) assert.ok(backing < first[realm] + 200, `${realm} keeps ${backing} MB`)
      else first[realm] = backing
    }
    const walk = async (hook, at) => {
      await p.evaluate(([name, a]) => window[name](...a), [hook, at])
      await p.keyboard.down('KeyW')
      await p.waitForSelector('#crossing-veil', { state: 'attached' })
      await p.keyboard.up('KeyW')
    }
    await arrive('valley', 'valleyStats')
    for (let trip = 0; trip < 3; trip++) {
      await walk('valleyPose', [-46, 27.6, Math.PI])
      await arrive('castle', 'castleStats')
      await walk('castlePose', [0, 125, Math.PI, 0.1])
      await arrive('valley', 'valleyStats')
    }
    await p.close()
  },
  async phone() {
    const p = await open(
      { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
      '?realm=infinity-castle&time=night',
    )
    await ready(p)
    await p.waitForTimeout(1500)
    await shot(p, 'phone')
    await p.close()
  },
}
try {
  for (const [name, run] of Object.entries(parts))
    if (!part || part === name) {
      await run()
      console.log(name, 'passed')
    }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
