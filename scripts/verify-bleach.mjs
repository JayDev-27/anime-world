/* global window,performance,requestAnimationFrame */
import process from 'node:process'
import console from 'node:console'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { barracks, districtHouses, districts } from '../src/world/bleach/maps/plan.js'

const site = process.env.BLEACH_URL || 'http://localhost:5175/'
const shots = process.env.SHOTS || 'docs/captures/bleach'
fs.mkdirSync(shots, { recursive: true })

const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const errors = []
const open = async (query, viewport = { width: 1600, height: 900 }) => {
  const p = await b.newPage({ viewport })
  p.setDefaultTimeout(25000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(site + query)
  return p
}
const ready = (p) => p.waitForFunction(() => !!window.bleachStats, null, { timeout: 60000 })
const shot = (p, name) => p.screenshot({ path: `${shots}/${name}.jpg`, quality: 88 })
const pose = (p, x, z, yaw, pitch = 0.08, dist = 5.5) =>
  p.evaluate(
    ([x, z, yaw, pitch, dist]) => window.bleachPose(x, z, yaw, pitch, dist),
    [x, z, yaw, pitch, dist],
  )

async function measure(p, label) {
  await p.waitForTimeout(800)
  const ms = await p.evaluate(
    () =>
      new Promise((done) => {
        const list = []
        let last = performance.now()
        const step = (now) => {
          list.push(now - last)
          last = now
          if (list.length < 90) requestAnimationFrame(step)
          else done(list.slice(5).sort((a, b) => a - b))
        }
        requestAnimationFrame(step)
      }),
  )
  const st = await p.evaluate(() => window.bleachStats())
  console.log(
    `${label}: median ${ms[Math.floor(ms.length * 0.5)].toFixed(1)}ms  p95 ${ms[Math.floor(ms.length * 0.95)].toFixed(1)}ms  draws=${st.draws}  tris=${st.triangles}`,
  )
}

try {
  const p = await open('?realm=bleach&stop=gate')
  await ready(p)
  await p.waitForTimeout(1600)

  // 1. North gate looking south straight down the grand avenue into Seireitei
  await shot(p, 'north-gate')
  await measure(p, 'north-gate')

  // Also capture looking NORTH from inside the city straight through the North Gate at Soul King Palace!
  await pose(p, 0, -372, 0, -0.06, 6.5)
  await p.waitForTimeout(900)
  await shot(p, 'gate-palace')

  // 2. Sōkyoku Hill & Senzaikyū from the south plaza
  await pose(p, 32, 142, 0.22, -0.14, 7.5)
  await p.waitForTimeout(900)
  await shot(p, 'hill-prison')

  // 3. Senkaimon from back on the avenue so the entire colossal gate & roof are framed
  await pose(p, 150, -82, 0.0, -0.22, 8.5)
  await p.waitForTimeout(900)
  await shot(p, 'senkaimon')

  // 4. First Division barracks row from the avenue at eye height
  await pose(p, 0, -252, 0.0, 0.02, 6.0)
  await p.waitForTimeout(900)
  await shot(p, 'barracks-1')

  // 5. Central 46 from its east gate
  await pose(p, -80, -134, Math.PI / 2, 0.02, 6.0)
  await p.waitForTimeout(900)
  await shot(p, 'central-46')

  // 6. Kuchiki Manor west gate + koi pond & moon bridge garden view
  await pose(p, 82, 134, -Math.PI / 2, 0.02, 6.0)
  await p.waitForTimeout(900)
  await shot(p, 'kuchiki')
  await pose(p, 160, 129, 0.38, 0.14, 5.0)
  await p.waitForTimeout(900)
  await shot(p, 'kuchiki-pond')

  // 7. Shin'ō Academy
  await pose(p, -170, 294, Math.PI, -0.04, 6.5)
  await p.waitForTimeout(900)
  await shot(p, 'academy')

  // 8. Rukongai District 1 open street yard & roofed well
  const d1 = districts[0]
  await pose(p, d1.x + 12, d1.z + 18, 0.65, 0.04, 5.5)
  await p.waitForTimeout(900)
  await shot(p, 'rukongai')
  await pose(p, 0, 960, 0.0, 0.02, 6.5)
  await p.waitForTimeout(900)
  await shot(p, 'rukongai-edge')

  // 9. Division 12 Research Institute with observation spire
  const b12 = barracks[11]
  await pose(p, b12.x + 38, b12.z + 18, Math.atan2(38, 18), -0.08, 6.0)
  await p.waitForTimeout(900)
  await shot(p, 'barracks-12')

  // 10. Verify pressing M opens the real Field Atlas map and fast-travels!
  await p.keyboard.press('KeyM')
  await p.waitForSelector('#ridge-atlas:not([hidden])', { timeout: 5000 })
  await p.waitForTimeout(400)
  await shot(p, 'map-atlas')
  await p.click('[data-stop="kuchiki"]')
  await p.waitForSelector('#ridge-atlas[hidden]', { state: 'attached', timeout: 5000 })
  const afterTp = await p.evaluate(() => window.bleachStats())
  assert.ok(Math.hypot(afterTp.x - 82, afterTp.z - 134) < 2, `M-map fast travel failed: ${afterTp.x}, ${afterTp.z}`)

  // 11. Walk through a Rukongai machiya doorway into its furnished tatami/irori interior!
  const hs = districtHouses.find((h) => h.district === districts[0].id && h.inner)
  const worldOf = (h, lx, lz) => [
    h.x + lx * Math.cos(h.yaw) + lz * Math.sin(h.yaw),
    h.z - lx * Math.sin(h.yaw) + lz * Math.cos(h.yaw),
  ]
  const [doorOutX, doorOutZ] = worldOf(hs, 0, hs.d / 2 + 4.5)
  const faceInYaw = Math.atan2(-(hs.x - doorOutX), -(hs.z - doorOutZ))
  await pose(p, doorOutX, doorOutZ, faceInYaw, 0.04, 5.2)
  await p.waitForTimeout(800)
  await shot(p, 'rukongai-door')

  // Actually press W to walk straight through the open front doorway onto the raised doma/tatami floor!
  await p.keyboard.down('KeyW')
  await p.waitForTimeout(1600)
  await p.keyboard.up('KeyW')
  await p.waitForTimeout(600)
  const inside = await p.evaluate(() => window.bleachStats())
  assert.ok(inside.y > 0.15, `expected raised interior floor inside ${hs.id}, got y=${inside.y}`)
  await shot(p, 'rukongai-interior')

  // Verify an outer-district rustic minka house interior too!
  const mk = districtHouses.find((h) => !h.inner)
  const [mkX, mkZ] = worldOf(mk, 0, mk.d / 2 - 2.2)
  const mkYaw = Math.atan2(-(mk.x - mkX), -(mk.z - mkZ))
  await pose(p, mkX, mkZ, mkYaw, 0.08, 3.2)
  await p.waitForTimeout(800)
  await shot(p, 'rukongai-minka')

  // 12. Verify walking into the solid side wall of the house is BLOCKED (cannot pass through!)
  const [wallOutX, wallOutZ] = worldOf(hs, -hs.w / 2 - 2.0, 0)
  const wallYaw = Math.atan2(-(hs.x - wallOutX), -(hs.z - wallOutZ))
  await pose(p, wallOutX, wallOutZ, wallYaw, 0.04, 5.0)
  await p.waitForTimeout(300)
  const beforeWall = await p.evaluate(() => window.bleachStats())
  await p.keyboard.down('ShiftLeft')
  await p.keyboard.down('KeyW')
  await p.waitForTimeout(1000)
  await p.keyboard.up('KeyW')
  await p.keyboard.up('ShiftLeft')
  const afterWall = await p.evaluate(() => window.bleachStats())
  assert.ok(
    Math.hypot(afterWall.x - hs.x, afterWall.z - hs.z) >= hs.w / 2 - 0.1,
    `passed through solid side wall of ${hs.id}: before=(${beforeWall.x},${beforeWall.z}) after=(${afterWall.x},${afterWall.z})`,
  )

  // 13. Walk forward test from north gate into the city
  await pose(p, 0, -418, Math.PI, 0.08, 5.5)
  await p.waitForTimeout(400)
  const before = await p.evaluate(() => window.bleachStats())
  await p.keyboard.down('ShiftLeft')
  await p.keyboard.down('KeyW')
  await p.waitForTimeout(1000)
  await p.keyboard.up('KeyW')
  await p.keyboard.up('ShiftLeft')
  const after = await p.evaluate(() => window.bleachStats())
  assert.ok(after.z > before.z + 3, `walk forward from north gate failed: ${before.z} -> ${after.z}`)

  if (errors.length) {
    console.error('Console/page errors:', errors)
    process.exitCode = 1
  } else {
    console.log('BLEACH VERIFY OK — zero console/page errors!')
  }
  await p.close()
} finally {
  await b.close()
}
