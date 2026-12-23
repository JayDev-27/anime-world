/* global document,window,innerWidth,innerHeight,getComputedStyle */
// Plays every realm on a phone held sideways, with real touches.
// ONLY=leaf,sea limits it to those realms. SEA sets the server.
// SIZE=667x375 sets the screen and SHOTS=<folder> saves pictures.
import assert from 'node:assert/strict'
import console from 'node:console'
import process from 'node:process'
import { chromium, unlockParty } from './chrome.mjs'

const base = process.env.SEA ?? 'http://localhost:5174/'
const [width, height] = (process.env.SIZE ?? '844x390').split('x').map(Number)
const only = process.env.ONLY?.split(',')
const realms = {
  leaf: { query: '?play&site=ichiraku', attacks: 5 },
  sea: { query: '?realm=water-seven', attacks: 5 },
  sand: { query: '?realm=sand', attacks: 5 },
  valley: { query: '?realm=demon-slayer', attacks: 5 },
}
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
let failed = 0

// Everything a thumb can press: on the screen, large enough and not covered.
const audit = () => {
  // A menu makes everything behind it inert.
  const front = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document
  const list = [...front.querySelectorAll('button,a[href],select,input,[role=button]')]
    .filter((e) => {
      const s = getComputedStyle(e),
        r = e.getBoundingClientRect()
      return (
        r.width &&
        r.height &&
        s.visibility !== 'hidden' &&
        +s.opacity > 0.05 &&
        s.pointerEvents !== 'none' &&
        e.checkVisibility() &&
        !e.closest('[inert]')
      )
    })
    .map((e) => ({
      e,
      r: e.getBoundingClientRect(),
      name:
        e.id || e.getAttribute('aria-label') || e.textContent.trim().slice(0, 20) || e.className,
    }))
  const issues = []
  for (const { e, r, name } of list) {
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight)
      issues.push(name + ' leaves the screen')
    if (Math.min(r.width, r.height) < 38) issues.push(`${name} is ${r.width | 0}x${r.height | 0}`)
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    if (!e.contains(top))
      issues.push(`${name} is under ${top?.id || top?.className || top?.tagName}`)
  }
  for (const [i, a] of list.entries())
    for (const b of list.slice(i + 1)) {
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left),
        h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
      if (w > 3 && h > 3) issues.push(`${a.name} overlaps ${b.name}`)
    }
  return issues
}

async function phone(id, query, play) {
  if (only && !only.includes(id)) return
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await unlockParty(page)
  const cdp = await context.newCDPSession(page)
  const fingers = new Map()
  const send = (type) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: [...fingers].map(([n, [x, y]]) => ({ id: n, x, y })),
    })
  const wait = (ms) => page.waitForTimeout(ms)
  const kit = {
    page,
    wait,
    send,
    audit: async (when) => {
      const issues = await page.evaluate(audit)
      assert.deepEqual(issues, [], `${id}, ${when}`)
    },
    shot: (name) =>
      process.env.SHOTS &&
      page.screenshot({
        path: `${process.env.SHOTS}/${id}-${name}.jpg`,
        type: 'jpeg',
        quality: 85,
      }),
    down: (n, x, y) => (fingers.set(n, [x, y]), send('touchStart')),
    move: async (n, x, y, steps = 6) => {
      const [a, b] = fingers.get(n)
      for (let i = 1; i <= steps; i++) {
        fingers.set(n, [a + ((x - a) * i) / steps, b + ((y - b) * i) / steps])
        await send('touchMove')
        await wait(16)
      }
    },
    up: (n) => (fingers.delete(n), send(fingers.size ? 'touchMove' : 'touchEnd')),
    spot: async (selector) => {
      const r = await page.locator(selector).first().boundingBox()
      return [r.x + r.width / 2, r.y + r.height / 2]
    },
  }
  try {
    await page.goto(base + query)
    await page.locator('#companion-toggle').waitFor({ timeout: 60000 })
    await page.waitForFunction(() => !document.querySelector('#launch'), null, { timeout: 60000 })
    await wait(4500)
    await play(kit)
    assert.deepEqual(errors, [])
    console.log(id, 'ok')
  } catch (error) {
    failed++
    await page
      .screenshot({ path: `${process.env.SHOTS ?? 'references'}/${id}-failed.jpg` })
      .catch(() => {})
    console.log(id, 'FAILED', error.message, errors)
  }
  await context.close()
}

// Held upright, nothing plays: the screen asks for landscape and the realm waits.
await phone('upright', '?play&site=ichiraku', async ({ page, wait, shot }) => {
  await page.setViewportSize({ width: height, height: width })
  await page.locator('#rotate[open]').waitFor()
  assert.equal(await page.locator('#rotate').getByText('portrait').count(), 0)
  const box = await page.locator('#rotate').boundingBox()
  assert.deepEqual([box.x, box.y, box.width, box.height], [0, 0, height, width])
  await wait(400)
  const still = () => page.evaluate(() => document.querySelector('#mini').getAttribute('transform'))
  const before = await still()
  await page.keyboard.down('w')
  await wait(900)
  await page.keyboard.up('w')
  assert.equal(await still(), before, 'the realm moves behind the rotate screen')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#rotate').isVisible(), 'Escape skips the rotate screen')
  await shot('rotate')
  await page.setViewportSize({ width, height })
  await page.locator('#rotate').waitFor({ state: 'hidden' })
  await wait(600)
  await page.keyboard.down('w')
  await wait(900)
  await page.keyboard.up('w')
  assert.notEqual(await still(), before, 'the realm stays paused in landscape')
})
for (const [id, { query, attacks }] of Object.entries(realms))
  await phone(id, query, async ({ page, wait, audit, shot, down, move, up, spot }) => {
    await audit('standing')
    await shot('stand')
    const map = () =>
      page.evaluate(() => {
        const c = document.querySelector('#explorer .map canvas')
        return c ? c.toDataURL() : document.querySelector('#mini').getAttribute('transform')
      })
    const heading = () =>
      page.evaluate(
        () =>
          document.querySelector('#explorer .map canvas')?.style.rotate ??
          document.querySelector('#mini').style.rotate,
      )
    const first = await map(),
      north = await heading()
    const [sx, sy] = await spot('#stick > div')
    // Walk with one thumb, then turn the view with the other at the same time.
    await down(1, sx, sy)
    await move(1, sx, sy - 60)
    assert.ok(await page.locator('#stick.fast').count(), 'a full push runs')
    await wait(900)
    await down(2, width * 0.55, height * 0.4)
    await move(2, width * 0.72, height * 0.42)
    await wait(300)
    await shot('run')
    assert.notEqual(await heading(), north, 'dragging turns the view')
    assert.notEqual(await map(), first, 'the stick moves the traveler')
    await up(2)
    // Jump while running.
    const [jx, jy] = await spot('.thumb.jump:not([hidden])')
    await down(3, jx, jy)
    await wait(60)
    await up(3)
    await wait(220)
    await shot('jump')
    await up(1)
    assert.equal(await page.locator('#stick.held').count(), 0)
    await wait(1500)
    const skills = await page.locator('.skills.kit .skill:visible').count()
    assert.equal(skills, attacks, 'attack buttons')
    if (attacks) {
      await page.locator('.skills.kit .skill:visible').first().tap()
      await wait(350)
      await shot('attack')
    }
    // Change character by tapping a portrait.
    const rail = page.locator('.rail button')
    await rail.nth(1).tap()
    await page.waitForFunction(
      () => document.querySelectorAll('.rail button')[1].getAttribute('aria-pressed') === 'true',
    )
    await wait(1400)
    await shot('ally')
    await audit('as an ally')
    // Every menu opens and closes by touch.
    await page.locator('#companion-toggle').tap()
    await wait(500)
    await shot('menu')
    await audit('traveler menu')
    await page.locator('#companion [data-action=back]').tap()
    await wait(300)
    await page.locator('#preferences-toggle').tap()
    await wait(500)
    await shot('settings')
    await page.locator('#preferences .done').tap()
    await wait(300)
    await page.locator(':is(#hud, #explorer) .map:visible').tap()
    await wait(1200)
    await shot('map')
    assert.equal(await page.evaluate(() => window.scrollY + window.scrollX), 0)
  })

await browser.close()
if (failed) process.exitCode = 1
