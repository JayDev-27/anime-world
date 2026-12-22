/* global window,console */
import process from 'node:process'
import { chromium } from './chrome.mjs'
import assert from 'node:assert/strict'
import { courts } from '../src/world/demon-slayer/character/practice.js'
import { stats, doorway } from './swordsmith-walk.mjs'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1420, height: 816 }, hasTouch: true })
  p.setDefaultTimeout(6500)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const snap = async (n) =>
    p.screenshot({ path: 'references/demon-slayer/lesson-' + n + '.jpg', quality: 92 })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer&stop=sound')
  await p.waitForFunction(() => window.valleyStats)
  for (const b of courts) {
    const id = b.id
    await p.click('#explorer .map')
    await p.click('[data-stop="' + id + '"]')
    await p.waitForSelector('#train:visible')
    await p.keyboard.press('f')
    await p.waitForFunction((id) => window.valleyStats().conversation === id, id)
    if (['wind', 'mist'].includes(id)) await snap(id + '-talk')
    await p.keyboard.press('1')
    await p.keyboard.press('Escape')
    const tap = () => (id === 'butterfly' ? p.tap('#train') : p.keyboard.press('t'))
    await p.waitForSelector('#train:visible')
    await tap()
    await p.waitForFunction(() => window.valleyStats().practice)
    if (id === 'sound') {
      await tap()
      await p.waitForFunction(() => window.valleyStats().practice.message.includes('early'))
    }
    let state = (await stats(p)).practice
    await snap(id)
    while (!state.done) {
      if (!state.walk) {
        await p.waitForFunction(() => window.valleyStats().practice.phase > 0.69)
        await tap()
        await p.waitForFunction((i) => window.valleyStats().practice.i > i, state.i)
      } else {
        for (let k = 0; k < 10; k++) {
          const s = await stats(p)
          if (s.practice.i > state.i) break
          const angle = s.yaw - Math.atan2(s.x - state.target.x, s.z - state.target.z)
          const key =
            Math.abs(Math.cos(angle)) > 0.707
              ? Math.cos(angle) > 0
                ? 'w'
                : 's'
              : Math.sin(angle) > 0
                ? 'd'
                : 'a'
          await p.keyboard.down(key)
          await p.waitForFunction(
            ([i, key]) => {
              const s = window.valleyStats()
              if (s.practice.i !== i) return true
              const dx = s.practice.target.x - s.x,
                dz = s.practice.target.z - s.z
              const proj = 'ws'.includes(key)
                ? dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw)
                : dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)
              return Math.abs(proj) < 0.26
            },
            [state.i, key],
          )
          await p.keyboard.up(key)
        }
        assert.ok((await stats(p)).practice.i > state.i)
      }
      state = (await stats(p)).practice
    }
    console.log(id, state.i)
  }
  await snap('all')
  await p.keyboard.press('t')
  await p.click('#explorer .map')
  await p.click('[data-stop="bell"]')
  await p.waitForFunction(() => window.valleyStats().x === 48 && !window.valleyStats().practice)
  await p.evaluate(() => window.valleyPose(-20, -120, -Math.PI / 2))
  await p.keyboard.down('Shift')
  for (const key of ['w', 's']) {
    await p.keyboard.down(key)
    await p.waitForFunction(
      (k) => (k === 'w' ? window.valleyStats().x > 54 : window.valleyStats().x < -18),
      key,
      { timeout: 25000 },
    )
    await p.keyboard.up(key)
    await snap('ridge-' + key)
  }
  await p.keyboard.up('Shift')
  console.log('Ridge both ways')
  for (let i = 27; i < 35; i++) {
    await p.evaluate((i) => window.valleyDoor(i), i)
    await doorway(p)
    await p.keyboard.down('w')
    await p.waitForFunction(() => window.valleyStats().z < 2.8)
    await p.keyboard.up('w')
    if ((await stats(p)).x < -2) {
      await p.keyboard.down('d')
      await p.waitForFunction(() => window.valleyStats().x > -0.4)
      await p.keyboard.up('d')
    }
    await snap('room-' + i)
    console.log('inside', i)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
