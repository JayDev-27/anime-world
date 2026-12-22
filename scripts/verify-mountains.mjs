/* global console,window,process */
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from './chrome.mjs'
import { stops } from '../src/world/demon-slayer/maps/route.js'
const dir = 'references/demon-slayer/mountain-check'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1500, height: 880 } })
  const errors = [],
    shots = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  await p.goto((process.env.VALLEY || 'http://localhost:5247/') + '?realm=demon-slayer')
  await p.waitForFunction(() => window.valleyStats)
  async function capture(id) {
    const path = dir + '/' + id + '.jpg'
    await p.screenshot({ path, quality: 92 })
    const bytes = await readFile(path)
    assert.ok(!shots.some((image) => image.equals(bytes)), id + ' duplicated earlier image')
    shots.push(bytes)
    const { x, y, z } = await p.evaluate(() => window.valleyStats())
    console.log(id, x, y, z)
  }
  for (const [id, x, z, angle] of [
    ['west', -97, -7, Math.PI / 2],
    ['east', 97, -10, -Math.PI / 2],
    ['north', -20, -101, 0],
    ['south', -10, 178, Math.PI],
  ]) {
    const start = [x + 4 * Math.sin(angle), z + 4 * Math.cos(angle), angle]
    await p.evaluate((args) => window.valleyPose(...args), start)
    const axis = id === 'east' || id === 'west' ? 'x' : 'z'
    const old = Math.abs(axis === 'x' ? x : z)
    await p.waitForFunction(([key, v]) => Math.abs(window.valleyStats()[key]) < v, [axis, old])
    for (const key of ['w', 's']) {
      await p.keyboard.down('Shift')
      await p.keyboard.down(key)
      await p.waitForFunction(
        ([key, v, dir]) => (Math.abs(window.valleyStats()[key]) - v) * dir > 3,
        [axis, old, key === 'w' ? 1 : -1],
        { timeout: 7500 },
      )
      await p.keyboard.up(key)
      await p.keyboard.up('Shift')
      await capture(id + '-' + key)
    }
  }
  for (const stop of ['crown', 'overlook', 'village', 'summit', 'pass']) {
    const [, , x, z] = stops.find((s) => s[0] === stop)
    await p.click('#explorer .map')
    await p.click('[data-stop="' + stop + '"]')
    await p.waitForFunction(
      ([a, b]) => window.valleyStats().x === a && window.valleyStats().z === b,
      [x, z],
    )
    if (stop === 'village') await p.click('#storm')
    if (stop === 'pass') await p.click('#light')
    await p.waitForTimeout(1150)
    await capture(stop)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
