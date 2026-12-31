/* global window, document, requestAnimationFrame */
import fs from 'node:fs'
import process from 'node:process'
import console from 'node:console'
import assert from 'node:assert/strict'
import { districtWells } from '../src/world/bleach/maps/plan.js'
import { chromium } from './chrome.mjs'

const out = process.env.SHOTS || 'references/sweep'
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', executablePath: process.env.TEST_BROWSER, args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 1 })
  await p.routeWebSocket('**/*', () => {})
  p.setDefaultTimeout(90000)
  const errors = []
  p.on('pageerror', (e) => { errors.push(e.message); console.error(e.message) })
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await p.goto((process.env.BLEACH_URL || 'http://localhost:5174/') + '?realm=bleach&stop=gate')
  await p.waitForFunction(() => !!window.bleachSurface)
  const audit = await p.evaluate(async () => {
    const plan = await import('/src/world/bleach/maps/plan.js')
    const { fly } = await import('/src/world/bleach/maps/flight.js')
    const surface = window.bleachSurface
    const canvas = document.querySelector('body > canvas')
    const result = { width: canvas.width, height: canvas.height, probes: {}, failures: [], rings: [] }
    function probe(group, x, z, y, expected = null) {
      const state = { y, landing: true, vy: 0 }
      let at
      for (let i = 0; i < 320; i++) {
        at = fly(state, x, z, 0, 0, 0, 1 / 30, surface)
        if (at.landed) break
      }
      result.probes[group] = (result.probes[group] || 0) + 1
      if (!at.landed || (expected !== null && Math.abs(state.y - expected) > 0.05))
        result.failures.push({ group, x, z, end: state.y, expected, landed: at.landed })
    }
    for (const d of plan.districts) probe('courts', d.x, d.z, 30, 0)
    for (const s of plan.stops) probe('stops', s.x, s.z, 100, plan.footing(s.x, s.z))
    for (const g of plan.gates) probe('underpass', g.x, g.z, 6, 0)
    for (const c of [...plan.barracks, ...plan.compounds]) {
      const [u, v] = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[c.gate]
      probe('estate', c.x + u * c.w / 2, c.z + v * c.d / 2, 2.6, 0)
    }
    for (const h of [...plan.districtHouses, ...plan.cityResidences]) {
      const x = h.x + Math.sin(h.yaw) * 2.5, z = h.z + Math.cos(h.yaw) * 2.5
      probe('roofs', x, z, 28, surface.height(x, z))
    }
    for (let i = 0; i < 360; i++) {
      const a = i * Math.PI / 180, x = Math.cos(a), z = Math.sin(a)
      probe('border', x * (plan.edge - 1), z * (plan.edge - 1), 10, 0)
      const at = fly({ y: 160, vy: 0 }, x * 1058, z * 1058, 8 * x, 8 * z, 0, 1 / 60, surface)
      if (Math.hypot(at.x, at.z) > plan.edge) throw Error('border leak')
    }
    for (const x of [-65, -70, -75, -80, -85]) probe('bridge', x, 0, 55, 40 + (x + 58) * 24 / 33)
    probe('terrace', -104, 20, 55, 16.6)
    probe('summit', 0, 0, 60, plan.courtY)
    probe('senkaimon', 150, -156, 35, 26.225)
    // Advance the same collision solver around each ring at 32 metres/s.
    for (const r of [75, 150, 210, 300, 390, 440, 500, 620, 740, 860, 980, 1057]) {
      const steps = Math.ceil(2 * Math.PI * r * 60 / 32)
      const state = { y: 155, vy: 0 }
      let at = { x: r, z: 0 }
      for (let i = 1; i <= steps; i++) {
        const a = i * 2 * Math.PI / steps
        at = fly(state, at.x, at.z, r * Math.cos(a) - at.x, r * Math.sin(a) - at.z, 0, 1 / 60, surface)
        if (Math.abs(Math.hypot(at.x, at.z) - r) > 0.01) throw Error('flight blocked at ' + r)
      }
      result.rings.push({ r, steps })
    }
    return result
  })
  fs.writeFileSync(out + '/audit.json', JSON.stringify(audit, null, 2))
  console.log(audit.width, audit.height, audit.probes, audit.failures.length, audit.failures.slice(0, 4))
  assert.deepEqual([audit.width, audit.height], [2560, 1440])
  const view = async (x, z, yaw, pitch, altitude, shot, distance = 8) => {
    await p.evaluate(async (args) => {
      window.bleachPose(...args)
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }, [x, z, yaw, pitch, distance, altitude])
    if (shot) await p.screenshot({ path: out + '/' + shot + '.jpg', quality: 87 })
  }
  for (const r of [1057, 110, 300, 440, 500, 620, 740, 860, 980]) {
    for (let i = 0; i < 16; i++) {
      const a = (i + (r >= 500 && r < 1057 ? 0.5 : 0)) * Math.PI / 8
      const yaw = Math.PI / 2 - a + (r === 1057 ? Math.PI : 0)
      await view(r * Math.cos(a), r * Math.sin(a), yaw, 0.58, r === 110 ? 150 : 75,
        i % 4 === 0 ? 'ring-' + r + '-' + i : null)
    }
    console.log('Rendered ring', r)
  }
  for (const well of [districtWells[0], districtWells[8]]) {
    for (const angle of [0.15, 1.02]) {
      const yaw = well.a + angle
      const label = well.inner ? 'roofed' : 'rustic'
      await view(well.x + 3 * Math.sin(yaw), well.z + 3 * Math.cos(yaw), yaw, 0.18, null,
        'well-' + label + '-' + angle, 3.2)
    }
  }
  await view(-72, 12, 0, 0.7, 39, 'bridge')
  await view(0, 1053, Math.PI, 0.13, 3, 'border')
  for (const [name, x, z] of [['deck', -72, 0], ['terrace', -104, 20], ['border', 1058, 0]]) {
    await view(x, z, 0, 0.25, 54)
    // Dispatch both taps in-page so host scheduling cannot exceed the gesture window.
    await p.evaluate(() => {
      for (const type of ['keydown', 'keyup', 'keydown', 'keyup'])
        document.body.dispatchEvent(new window.KeyboardEvent(type, { code: 'Space', bubbles: true }))
    })
    await p.waitForFunction(() => !window.bleachStats().flying)
    await p.screenshot({ path: out + '/land-' + name + '.jpg', quality: 88 })
  }
  assert.deepEqual(errors, [])
  assert.deepEqual(audit.failures, [])
} finally {
  await browser.close()
}
