/* global document, localStorage, window */
import { chromium } from './chrome.mjs'
import { env, argv } from 'node:process'
import console from 'node:console'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { route, returned, sideTasks, reached } from '../src/story/canon/route.js'
import { fights } from '../src/story/canon/encounters.js'
import { lines } from '../src/story/canon/blocking.js'
import { journal } from '../src/story/quest.js'

const server = env.ORIGIN ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const origin = env.ORIGIN ?? server.resolvedUrls.local[0]
const out = env.SHOTS || 'references/canon-play'
const slot = env.SLOT || 'male'
const touch = argv.includes('--touch')
const high = argv.includes('--all-lines')
const backend = env.BACKEND ?? (argv.includes('--gl') ? 'webgl2' : 'webgpu')
const width = +(env.WIDTH || (touch ? 844 : 1440)), height = +(env.HEIGHT || (touch ? 390 : 810))
const browser = await chromium.launch({ channel: 'chrome', executablePath: env.TEST_BROWSER, args: ['--enable-gpu'] })
const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, reducedMotion: touch ? 'reduce' : 'no-preference' })
page.setDefaultTimeout(45000)
const errors = [], events = [], seen = new Set(), shots = new Set(), phases = new Set()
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
const act = async () => {
  if (touch) await use('#canon [data-action="act"]:visible')
  else await press('f')
  await wait(80)
}
const button = async (action, key) => {
  if (touch) await use('#canon [data-action="' + action + '"]:visible')
  else await press(key)
  await wait(120)
}
async function approach() {
  await button('travel', 'j')
  await page.waitForFunction(() => !!window.canonStats().near, null, { timeout: 3500 })
}

async function scene(s) {
  const id = s.id
  if (id === 'storm' && !seen.has('log')) {
    seen.add('log')
    await use('#canon [data-action=log]')
    assert.match(await page.locator('#canon dialog[open] ol').innerText(), /Sage/)
    await press('Escape')
    await wait(86)
  }
  const target = high ? lines[id].length : 1
  if (s.line < target) {
    const cue = lines[id][s.line][2]
    const settle = ['storm-god','send','ring','bump','shatter','fall'].includes(cue) ? 742 : high ? 270 : 413
    await wait(settle)
    await shot(id + '-' + String(s.line).padStart(2, '0') + (cue ? '-' + cue : ''))
    if (high) return act()
  }
  await use('#canon [data-action=skip]:visible')
}

// Steer with the active input method. A real touch drag exercises the same
// capture, dead zone and release handling as movement on a phone.
const input = touch && await page.context().newCDPSession(page)
async function move(key, until) {
  if (!touch) {
    await page.keyboard.down('Shift')
    await page.keyboard.down(key)
    try { await until() }
    finally {
      await page.keyboard.up(key)
      await page.keyboard.up('Shift')
    }
    return
  }
  const area = await page.locator('#stick').boundingBox()
  const x = area.x + area.width * 0.45, y = area.y + area.height * 0.57
  const send = (type, points) => input.send('Input.dispatchTouchEvent', { type, touchPoints: points })
  await send('touchStart', [{x, y}])
  try {
    await send('touchMove', [{ x: x + (key === 'a' ? -78 : key === 'd' ? 78 : 0), y: y - (key === 'w' ? 78 : 0) }])
    await until()
  } finally { await send('touchEnd', []) }
}

async function field(s) {
  const { id } = s
  if (id === 'collapse') {
    assert.ok(!s.near)
    await shot('collapse')
    await move('w', () => page.waitForFunction(() => window.canonStats().near === 'collapse', null, { timeout: 17000 }))
    await shot('tower-rescue')
  } else if (id === 'wind' && !env.MAIN_ONLY) {
    const left = sideTasks.wind.filter(tag => !s.tasks.includes(tag))
    const desired = left[0] ?? 'wind'
    for (let i = 0; (await stats()).active !== desired; i++) {
      assert.ok(i < 12)
      await button('next', ']')
    }
    if ((await stats()).near !== desired) await approach()
    assert.equal((await stats()).near, desired)
    await shot('wind-' + desired)
  } else {
    if (!s.near) await approach()
    await shot('field-' + (await stats()).near)
  }
  await act()
  if (id === 'border') await ready()
}

async function battle(s, tick) {
  const f = s.fight
  const id = f.id, phase = id + '-' + f.phase + '-' + f.rule
  if (f.ready) {
    await shot(id + '-recall')
    return act()
  }
  if (f.away) return act()
  if (!phases.has(phase) && f.age > 0.77) {
    phases.add(phase)
    await shot('battle-' + phase)
    console.log('battle', phase, 'hp', f.hp)
  }
  if (f.open && !shots.has('ally-' + phase)) await shot('ally-' + phase)
  if (f.rule === 'dome' && !f.open && f.warnings.some(([, left]) => left > 0.56)) {
    return move(s.player.x > s.origin.x ? 'a' : 'd', () => wait(715))
  }
  if (['shelter', 'extraction'].includes(f.rule)) return wait(233)
  if (['clash','water','conduct','thunder','shear','counter','dome','armor'].includes(f.rule) && !f.open) return wait(151)
  if (f.rule === 'domain' && !f.open && !f.warnings.length) return wait(134)
  const available = await page.locator('.kit .skill').evaluateAll(nodes => nodes.map(node => !node.disabled))
  const order = f.rule === 'paths' ? [3, 2, 1] : [1, 2, 3, 4]
  const special = order.find(i => available[i])
  const slot = special && (tick % 2 || f.rule === 'thunder' && !f.mark || f.rule === 'soul' && !f.mark) ? special : 0
  if (touch) {
    // Recheck the live controls every beat. Waiting for a disabled attack
    // can skip the entire opening, or wait on a bar removed by defeat.
    const target = await page.locator('.kit .skill').evaluateAll((keys, slot) => {
      const key = keys[slot]
      if (!key || key.disabled) return
      const r = key.getBoundingClientRect()
      return [r.left + r.width / 2, r.top + r.height / 2]
    }, slot)
    if (!target) return wait(38)
    await page.touchscreen.tap(...target)
  } else if (slot) await press(' qezx'[slot])
  else await page.mouse.click(width * 0.52, height * 0.56)
  await wait(249)
}

try {
  await mkdir(out, { recursive: true })
  const storage = new Map()
  const opening = journal({ getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) }, slot)
  while (opening.advance(opening.data.step)) assert.ok(opening.saved)
  opening.investigate(slot === 'male' ? 'memorial' : 'river')
  opening.investigate('forest-road')
  const start = env.START || 'storm'
  const seed = { version: 1, revision: 1, id: start, tasks: [] }
  if (reached(seed, 'works')) seed.tasks.push(...sideTasks.factions)
  if (reached(seed, 'relay')) seed.tasks.push(...sideTasks.insulation)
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
  let previous
  let tick = 0
  for (let n = 0; n < 2500; n++) {
    const s = await stats()
    assert.equal(errors.length, 0, errors.join('\n'))
    if (!s || s.mode === 'loading') { await wait(131); continue }
    const { id, mode } = s
    assert.equal(s.slot, slot)
    assert.ok(s.saved)
    if (previous !== id + mode) {
      console.log(id, mode, s.tasks.length, 'tasks')
      events.push({ id, mode, time: new Date().toISOString() })
      previous = id + mode
    }
    seen.add(id)
    if (mode === 'field' && id === 'end' || id === env.STOP) {
      await shot('arrival-' + id)
      break
    }
    if (mode === 'scene') await scene(s)
    else if (mode === 'field') await field(s)
    else if (mode === 'result') {
      const title = await page.locator('.cb-result strong').innerText()
      await shot('result-' + id + '-' + s.tasks.length)
      if (/Catch|tower fell/.test(title)) assert.ok(++attempts <= 2, title)
      assert.doesNotMatch(title, /Unable|conflict/i)
      await act()
    } else if (mode === 'fight') {
      assert.ok(s.age < 96, 'Stalled battle ' + JSON.stringify(s.fight))
      await battle(s, tick++)
    }
    await wait(45)
  }
  const final = await stats()
  const record = await page.evaluate(slot => JSON.parse(localStorage.getItem('aw:canon:' + slot)), slot)
  assert.equal(final.id, env.STOP || 'end')
  assert.equal(record.id, final.id)
  for (const item of route) {
    if (!reached(record, item.id) || !reached(item, start)) continue
    assert.ok(seen.has(item.id), item.id)
    if (item.mode === 'fight' && item.id !== env.STOP) for (const [i, phase] of fights[item.id].phases.entries())
      assert.ok(phases.has(item.id + '-' + i + '-' + phase[3]), item.id + '-' + i)
  }
  if (final.id === 'end') assert.equal(returned(record).length, 3)
  await page.reload()
  await ready()
  assert.equal((await stats()).id, record.id)
  assert.equal(errors.length, 0, errors.join('\n'))
  console.log('Verified', slot, backend, record.id, phases.size, 'combat phases and checkpoint reload')
} catch (error) {
  console.error(error)
  console.log(page.url())
  console.log(JSON.stringify(await stats().catch(() => ({}))))
  console.log((await page.locator('body').innerText()).slice(0, 980))
  await shot('error')
  throw error
} finally {
  await writeFile(out + '/events.json', JSON.stringify({ errors, events, phases: [...phases], attempts }, null, 2))
  await browser.close()
  await server?.close()
}
