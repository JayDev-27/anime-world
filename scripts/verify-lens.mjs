/* global window, console, process */
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { screeObstacle } from '../src/world/demon-slayer/maps/scree.js'
import { ground } from '../src/world/demon-slayer/maps/route.js'

// Use the development pose selector, then real input and final interpolated
// camera coordinates. The movement and lens under test are the game code.
const backend = process.env.BACKEND ?? 'webgpu'
const server = process.env.VALLEY
  ? null
  : await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } })
await server?.listen()
const base = process.env.VALLEY ?? server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const folder = 'references/realm-light/lens'
await mkdir(folder, { recursive: true })
try {
  const errors = []
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  await page.routeWebSocket('**/*', () => {})
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 320))
  })
  await page.addInitScript(() => {
    window.framesSeen = []
    window.addEventListener('realm-frame', ({ detail: { x, y, z } }) => {
      if (window.valleyStats) {
        const player = window.valleyStats()
        window.framesSeen.push({ x, y, z, px: player.x, pz: player.z })
      }
    })
  })
  await page.goto(base + '?realm=demon-slayer&measure&backend=' + backend)
  await page.waitForFunction(() => window.valleyStats && !window.valleyStats().pending)
  assert.equal(await page.locator('body > canvas').getAttribute('data-backend'), backend)
  const pose = async (x, z, angle) => {
    await page.evaluate((args) => window.valleyPose(...args), [x, z, angle])
    await page.waitForTimeout(250)
    await page.waitForFunction(() => !window.valleyStats().pending)
    await page.evaluate(() => {
      window.framesSeen.length = 0
    })
  }
  const samples = () => page.evaluate(() => window.framesSeen.splice(0))
  const inspect = (frames) => {
    assert.ok(frames.length > 2)
    for (const { x, y, z, px, pz } of frames) {
      assert.ok(!screeObstacle(px, pz), 'Feet touched a ledge at ' + [px, pz])
      assert.ok(!screeObstacle(x, z, 0.12), 'Lens crossed a ledge at ' + [x, y, z])
      assert.ok(y > ground(x, z) + 0.23, 'Lens under terrain at ' + [x, y, z])
    }
  }
  let total = 0
  for (const [dx, dz] of [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ]) {
    const startX = -160 + dx * 2.1,
      startZ = -56 + dz * 2.1
    const angle = Math.atan2(dx, dz)
    await pose(startX, startZ, angle)
    await page.keyboard.down('w')
    await page.waitForTimeout(830)
    await page.keyboard.up('w')
    const approach = await samples()
    inspect(approach)
    const { px, pz } = approach.at(-1)
    const moved = Math.hypot(px - startX, pz - startZ)
    assert.ok(moved > 0.05 && moved < 2.1, 'Stopped short of the test shelf, or went through it')
    assert.ok(screeObstacle(px - dx * 0.1, pz - dz * 0.1), 'Another solid blocked the approach')
    // Reverse the yaw so the rock lies between the traveler and the ideal eye.
    await pose(startX, startZ, angle + Math.PI)
    await page.waitForTimeout(400)
    const turn = await samples()
    inspect(turn)
    const lens = turn.at(-1)
    const arm = Math.hypot(lens.x - startX, lens.z - startZ)
    assert.ok(arm < 2.1 && arm > 0.01, 'Expected arm retraction')
    await page.screenshot({
      path: folder + '/' + backend + '-' + dx + '-' + dz + '.jpg',
      quality: 90,
    })
    await page.keyboard.down('w')
    await page.waitForTimeout(520)
    await page.keyboard.up('w')
    const retreat = await samples()
    inspect(retreat)
    const last = retreat.at(-1)
    const recovery = Math.hypot(last.x - last.px, last.z - last.pz)
    assert.ok(recovery > arm, 'Arm failed to recover')
    console.log(backend, [dx, dz], { moved, arm, recovery })
    total += approach.length + turn.length + retreat.length
  }
  await pose(48, -155, 0)
  await page.keyboard.down('Shift')
  for (const key of ['w', 's']) {
    await page.keyboard.down(key)
    await page.waitForFunction(
      (k) => (k === 'w' ? window.valleyStats().z < -175 : window.valleyStats().z > -147),
      key,
    )
    await page.keyboard.up(key)
    const frames = await samples()
    inspect(frames)
    total += frames.length
  }
  await page.keyboard.up('Shift')
  assert.deepEqual(errors, [])
  console.log(backend, 'shelf, approach, lens recovery and both crossings', total, 'frames')
} finally {
  await browser.close()
  await server?.close()
}
