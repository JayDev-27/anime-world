/* global document,console,window,process,performance,requestAnimationFrame */
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { stops } from '../src/world/demon-slayer/maps/route.js'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const p = await b.newPage({ viewport: { width: 1500, height: 880 } })
const errors = []
p.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 300))
})
const dir = 'references/demon-slayer/level-check'
await mkdir(dir, { recursive: true })
const shot = (name) => p.screenshot({ path: dir + '/' + name + '.jpg' })
p.setDefaultTimeout(13000)
try {
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  await p.evaluate(() => window.valleyDoor(0))
  await p.click('#threshold')
  await p.waitForSelector('#upstairs:visible')
  for (const level of [1, 2, 1, 0]) {
    const up = (await p.evaluate(() => window.valleyStats().level)) < level
    await p.click(up ? '#upstairs' : '#downstairs')
    await p.waitForFunction(() => window.valleyStats().stairs)
    await p.waitForTimeout(950)
    if (level === 2) await shot('climb')
    await p.waitForFunction(
      (n) => window.valleyStats().level === n && !window.valleyStats().stairs,
      level,
    )
    await p.keyboard.down('w')
    await p.waitForFunction(() => window.valleyStats().z < 3.8)
    await p.keyboard.up('w')
    if (up) await shot('landing-' + level)
    console.log('reached', level)
  }
  await p.click('#threshold')
  await p.waitForFunction(
    () => !window.valleyStats().crossing && window.valleyStats().room === null,
  )
  await p.evaluate(() => window.valleyDoor(2))
  await p.click('#talk')
  await p.waitForSelector('#speech:visible')
  const initial = await p.textContent('#speech p')
  await p.keyboard.press('1')
  assert.notEqual(await p.textContent('#speech p'), initial)
  await shot('talk')
  await p.keyboard.press('Escape')
  assert.equal(await p.isVisible('#speech'), false)
  const results = []
  for (const [id, , x, z] of stops) {
    await p.click('#route')
    const result = await p.evaluate(
      async ({ id, x, z }) => {
        const frame = () => new Promise((r) => requestAnimationFrame(r))
        await frame()
        let start = performance.now(),
          last = start,
          first = 0,
          max = 0
        document.querySelector('[data-stop="' + id + '"]').click()
        for (let i = 0; i < 50; i++) {
          await frame()
          const now = performance.now()
          if (i === 0) first = now - start
          max = Math.max(max, now - last)
          last = now
          const s = window.valleyStats()
          if (s.x === x && s.z === z && !s.pending && i > 2)
            return {
              id,
              first: Math.round(first),
              max: Math.round(max),
              settled: Math.round(now - start),
            }
        }
        throw Error('Unsettled ' + id)
      },
      { id, x, z },
    )
    results.push(result)
    console.log(result)
  }
  assert.deepEqual(errors, [])
} finally {
  console.log(errors.slice(0, 2))
  await b.close()
}
