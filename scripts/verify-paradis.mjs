/* global document, localStorage, window */
import { chromium } from './chrome.mjs'
import { env, argv } from 'node:process'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { route, returned, sideTasks, reached } from '../src/story/canon/route.js'
import { paradisLines } from '../src/world/attack-on-titan/maps/canon/script.js'
import { goals } from '../src/world/attack-on-titan/maps/canon/sites.js'
import { encounters } from '../src/world/attack-on-titan/maps/canon/combat.js'
import { world } from '../src/world/attack-on-titan/maps/journeys.js'
import { journal } from '../src/story/quest.js'

const server = env.ORIGIN ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = env.ORIGIN ?? server.resolvedUrls.local[0]
const out = env.SHOTS || 'references/paradis-play'
const slot = env.SLOT || 'male'
const touch = argv.includes('--touch')
const high = argv.includes('--all-lines')
const backend = env.BACKEND ?? (argv.includes('--gl') ? 'webgl2' : 'webgpu')
const width = +(env.WIDTH || (touch ? 844 : 1440)), height = +(env.HEIGHT || (touch ? 390 : 810))
const browser = await chromium.launch({ channel: 'chrome', executablePath: env.TEST_BROWSER, args: ['--enable-gpu'] })
const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: touch ? 'reduce' : 'no-preference' })
page.setDefaultTimeout(45000)
const errors = [], seen = new Set(), shots = new Set(), phases = new Set()
let attempts = 0
page.on('pageerror', e => { if (errors.length < 10) errors.push(e.stack) })
page.on('console', e => {
  if (e.type() === 'error' && errors.length < 10) errors.push(e.text().slice(0, 500))
})
const wait = ms => page.waitForTimeout(ms)
const press = key => page.keyboard.press(key)
const stats = () => page.evaluate(() => window.canonStats?.())
const ready = () => page.waitForFunction(() => !document.querySelector('#launch') && window.canonStats?.()?.mode && window.canonStats().mode !== 'loading')
const shot = async name => {
  if (shots.has(name)) return
  shots.add(name)
  if (env.NO_CAPTURE) return
  await page.screenshot({ path: out + '/' + name + '.jpg', quality: 90 })
}
const use = button => touch ? page.locator(button).tap() : page.locator(button).click()
const events = []
const act = async () => {
  if (touch) await use('#canon [data-action=act]:visible')
  else await press('f')
  await wait(110)
}
const select = async (action,key) => {
  if (touch) await use('#canon [data-action='+action+']:visible')
  else await press(key)
  await wait(120)
}

const input = touch && await page.context().newCDPSession(page)
async function approach(point) {
  for (let n = 0; n < 32; n++) {
    const { near, player: p } = await stats()
    if (near === point.id) return
    const x = point.x - p.x, z = point.z - p.z
    const horizontal = x * Math.cos(p.yaw) - z * Math.sin(p.yaw)
    const vertical = -x * Math.sin(p.yaw) - z * Math.cos(p.yaw)
    const d = Math.hypot(horizontal, vertical)
    const ms = Math.max(80, Math.min(480, (d-1.6)*150))
    if (!touch) {
      const key = Math.abs(horizontal) > Math.abs(vertical) ? horizontal < 0 ? 'a' : 'd' : vertical < 0 ? 's' : 'w'
      await page.keyboard.down(key)
      await wait(ms)
      await page.keyboard.up(key)
    } else {
      const area = await page.locator('#stick').boundingBox()
      const u = area.x + area.width * 0.42, v = area.y + area.height * 0.55
      const send = (type, points) => input.send('Input.dispatchTouchEvent', { type, touchPoints: points })
      await send('touchStart', [{x:u, y:v}])
      try {
        await send('touchMove', [{ x: u+horizontal/d*69, y: v-vertical/d*69 }])
        await wait(ms)
      } finally { await send('touchEnd', []) }
    }
    await wait(70)
  }
  assert.fail('Unreachable objective ' + point.id)
}
const tasks = ['armin', 'mikasa', 'cable', 'supplies', 'shepherd', 'patrol']
async function field(s) {
  if (s.id === 'end') {
    if (!s.near) await select('travel','j')
    await act()
    await page.waitForURL(/realm=attack-on-titan/)
    await ready()
    return
  }
  const want = s.id === 'camp' ? tasks.find(id => !s.tasks.includes(id)) ?? 'camp' : s.active
  for (let i=0; (await stats()).active !== want; i++) {
    assert.ok(i < 8, 'Missing objective ' + want)
    await select('next',']')
  }
  const point = goals(s,world.floor).find(p => p.id === want)
  if (point.walk) await approach(point)
  else if ((await stats()).near !== want) await select('travel','j')
  assert.equal((await stats()).near,want)
  await shot('field-'+want)
  await act()
}
async function battle(s) {
  const f = s.fight, key = f.id+'-'+f.phase
  if (!phases.has(key)) {
    phases.add(key)
    console.log('Battle',key,f.name)
    await shot('fight-'+key)
  }
  if (f.away) return act()
  if (f.delay || f.pull) {
    if (f.pull) await shot('grapple-'+key)
    return wait(210)
  }
  if (f.action) return act()
  const keys = await page.locator('.kit .skill').evaluateAll(nodes => nodes.map(node => {
    if (node.disabled || node.offsetWidth < 1) return null
    const b = node.getBoundingClientRect()
    return [b.x+b.width/2,b.y+b.height/2]
  }))
  const i = [1,2,3,4,0].find(n => keys[n])
  if (i === undefined) return wait(90)
  if (touch) await page.touchscreen.tap(...keys[i])
  else if (i) await press(' qezx'[i])
  else await page.mouse.click(width*.5,height*.59)
  await wait(244)
}

try {
  await mkdir(out, { recursive: true })
  const storage = new Map()
  const opening = journal({ getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) }, slot)
  while (opening.advance(opening.data.step)) assert.ok(opening.saved)
  opening.investigate(slot === 'male' ? 'memorial' : 'river')
  opening.investigate('forest-road')
  const start = env.START || 'end'
  const seed = { version: 1, revision: 1, id: start, tasks: [] }
  if (reached(seed, 'works')) seed.tasks.push(...sideTasks.factions)
  if (reached(seed, 'relay')) seed.tasks.push(...sideTasks.insulation)
  for (const k of ['evacuate','camp','inspect']) {
    if (reached(seed, k) && seed.id !== k) seed.tasks.push(...sideTasks[k])
  }
  await page.addInitScript(({ storage, seed, slot }) => {
    for (const [key, value] of storage) if (!localStorage.getItem(key)) localStorage.setItem(key, value)
    const key = 'aw:canon:' + slot
    if (!localStorage.getItem(key) && seed.id !== 'storm') localStorage.setItem(key, JSON.stringify(seed))
  }, { storage: [...storage.entries()], slot, seed })
  await page.goto(origin + '/?measure=1&backend=' + backend)
  await page.locator('#film-skip:visible, #choose:not([hidden])').first().waitFor()
  if (await page.locator('#film-skip').isVisible()) await use('#film-skip')
  await use('.slot.' + slot)
  assert.equal(await page.locator('#enter').textContent(), 'Continue Story')
  await use('#enter')
  await ready()
  assert.equal((await stats()).id, start)
  let previous = ''
  for(let n=0;n<2000;n++){
    const s=await stats()
    if (!s || s.mode==='loading') { await wait(144); continue }
    assert.equal(errors.length,0,errors.join('\n'))
    const label = s.id+' '+s.mode
    if (label!==previous) {
      previous = label
      seen.add(s.id)
      console.log(label,s.tasks.length,s.saved)
      events.push({ id:s.id,mode:s.mode,at:s.player,age:s.age,tasks:s.tasks })
      assert.ok(s.saved)
      await wait(230)
      await shot(s.id+'-'+s.mode)
    }
    if (s.mode==='field' && s.id==='vigil') break
    if (s.mode==='field') await field(s)
    else if (s.mode==='fight') await battle(s)
    else if (s.mode==='traverse') await wait(197)
    else if (s.mode==='result') {
      if (s.fight?.failed) assert.ok(++attempts<4, 'Repeated failure')
      await act()
    } else if (s.mode==='scene') {
      if (s.prelude) {
        await shot(s.below ? 'vault-stairs' : 'camp-night')
        await wait(160)
        continue
      }
      if (high) {
        const subtitle = await page.locator('#canon .cb-sub p').textContent()
        if (slot==='male' || s.id!=='visitor') assert.equal(subtitle,paradisLines[s.id][s.line][1])
        if (s.id==='visitor' && s.line===7) assert.ok(s.hour>=20||s.hour<4)
        if (s.id==='invitation' && s.line===7) assert.ok(s.hour>5&&s.hour<12)
        if (s.id==='bells' && [2,11,12,17].includes(s.line) || ['arrival','visitor'].includes(s.id))
          await shot(s.id+'-'+s.line)
        if (s.id==='visitor' || s.id==='invitation') await wait(210)
        await act()
      } else { await use('#canon [data-action=skip]:visible'); await wait(150) }
    }
  }
  const final = await stats()
  assert.equal(final.id, 'vigil')
  assert.equal(final.mode, 'field')
  assert.equal(returned(final).length,3)
  for(const item of route) if (item.region==='titan' && reached(item,start)) {
    assert.ok(seen.has(item.id), item.id)
    for (const i of (encounters[item.id]??[]).keys()) assert.ok(phases.has(item.id+'-'+i))
  }
  if (reached({id:'camp'}, start)) for (const id of tasks) assert.ok(final.tasks.includes(id),id)
  await page.reload()
  await ready()
  assert.equal((await stats()).id,'vigil')
  assert.deepEqual((await stats()).tasks,final.tasks)
  assert.equal(errors.length,0,errors.join('\n'))
  console.log('Verified',slot,backend,phases.size,'encounters and chapter reload')
} catch (error) {
  console.error(error)
  console.log(page.url())
  console.log(JSON.stringify(await stats().catch(() => ({}))).slice(0,1900))
  console.log((await page.locator('body').innerText()).slice(0, 980))
  await shot('error')
  throw error
} finally {
  await writeFile(out + '/events.json', JSON.stringify({ errors, events, phases: [...phases], attempts }, null, 2))
  await browser.close()
  await server?.close()
}
