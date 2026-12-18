/* global process,document,console,Image, sessionStorage,requestAnimationFrame,performance */
import { chromium } from 'playwright-core'
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = process.env.CAPTURE_DIR || 'references/sea/passage-review'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await p.goto((process.env.SEA || 'http://localhost:5218/') + '?realm=water-seven')
  await p.waitForSelector('#seaway', { timeout: 18000 })
  const go = async (name) => {
    await p.click('#route')
    await p.getByRole('button', { name, exact: true }).click()
  }
  const walk = async (key, test, timeout = 6500) => {
    await p.keyboard.down(key)
    try {
      await p.waitForFunction(test, null, { timeout })
    } finally {
      await p.keyboard.up(key)
    }
  }
  const E = () => p.keyboard.press('e')
  const frames = []
  async function shot(name, title) {
    await p.waitForTimeout(420)
    const state = await p.locator('body>canvas').evaluate((el) => ({
      ...el.dataset,
      title: document.querySelector('#seaway h1').textContent,
    }))
    assert.match(state.title, title)
    const jpg = await p.screenshot({ type: 'jpeg', quality: 94, scale: 'css' })
    const hash = createHash('sha256').update(jpg).digest('hex').slice(0, 12)
    // Compare the scene itself. A changed timer or speech bubble is insufficient.
    const url = 'data:image/jpeg;base64,' + jpg.toString('base64')
    const rgb = await p.evaluate(async (src) => {
      const i = new Image()
      i.src = src
      await i.decode()
      const c = document.createElement('canvas')
      c.width = 28
      c.height = 14
      const ctx = c.getContext('2d')
      ctx.drawImage(i, 80, 96, 1120, 446, 0, 0, 28, 14)
      return Array.from(ctx.getImageData(0, 0, 28, 14).data)
    }, url)
    for (const f of frames) {
      const difference = rgb.reduce((a, v, i) => a + Math.abs(f.rgb[i] - v), 0) / rgb.length
      assert.ok(hash !== f.hash && difference > 5, 'repeated view ' + name + ' / ' + f.name)
    }
    const path = name + '-' + hash + '.jpg'
    await writeFile(dir + '/' + path, jpg)
    console.log(name, state.title, state.position, hash)
    frames.push({ name, state, hash, path, url, rgb })
  }
  async function measure(name) {
    const sample = await p.evaluate(async () => {
      const t = []
      for (let i = 0; i <= 120; i++) t.push(await new Promise(requestAnimationFrame))
      const a = t
        .slice(1)
        .map((v, i) => v - t[i])
        .sort((a, b) => a - b)
      return {
        median: a[59],
        p95: a[113],
        max: a[119],
        stalls: a.filter((v) => v > 100).length,
        heap: Math.round(performance.memory.usedJSHeapSize / 1048576),
      }
    })
    console.log(name, sample)
    await writeFile(dir + '/' + name + '.json', JSON.stringify(sample))
  }
  if (process.env.CIVIC) {
    await p.evaluate(() => sessionStorage.setItem('aw:sea-stop', '1'))
    await p.reload()
    await p.waitForSelector('#seaway')
    await go('Main Gate')
    await shot('gatehouse', /Enies Lobby/)
    await go('Judicial Avenue')
    await shot('boulevard', /Enies Lobby/)
    await p.keyboard.down('w')
    await measure('avenue')
    await p.keyboard.up('w')
    for (const n of [
      'Chart Bureau',
      'Dispatch',
      'Watch Mess',
      'Quartermaster',
      'Reading Room',
      'Night Watch',
      'High Court',
      'Records Hall',
      'Tower Council',
      'Signal Office',
    ]) {
      await go(n)
      await p.waitForFunction(
        (name) => document.querySelector('#travel').textContent.includes('Enter ' + name),
        n,
        { timeout: 4000 },
      )
      const pos = await p.locator('body>canvas').getAttribute('data-position')
      await E()
      await shot(n.replaceAll(' ', '-'), new RegExp(n))
      if (n === 'High Court') {
        await walk('w', () => !document.querySelector('#hail').hidden, 11000)
        await p.click('#hail')
        await shot('clerk', /High Court/)
        await p.keyboard.press('1')
        assert.match(await p.locator('.exchange p').innerText(), /bell calls/)
        await p.keyboard.press('Escape')
      }
      await E()
      await p.waitForFunction(() => document.querySelector('body>canvas').dataset.room === '')
      assert.equal(await p.locator('body>canvas').getAttribute('data-position'), pos)
    }
    await go('Court Lookout')
    await shot('falls', /Enies Lobby/)
    await go('Tower of Justice')
    await shot('bridge', /Enies Lobby/)
    await p.keyboard.down('Shift')
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < -266,
      24000,
    )
    await p.keyboard.up('Shift')
    await shot('hesitation', /Enies Lobby/)
    await p.keyboard.down('w')
    await measure('crossing')
    await p.keyboard.up('w')
    await p.keyboard.down('Shift')
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < -316.8,
      15000,
    )
    await shot('gates', /Enies Lobby/)
    await walk(
      's',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) > -248,
      24000,
    )
    await p.keyboard.up('Shift')
    await shot('gallery', /Enies Lobby/)
    await p.click('#vista')
    await shot('island', /Enies Lobby/)
  } else {
    await shot('01-bridge', /Water Seven/)
    await walk('w', () => document.querySelector('body>canvas').dataset.swimming === 'true')
    await p.waitForTimeout(950)
    await p.keyboard.down('w')
    await shot('02-swimmer', /Swimming/)
    await p.keyboard.up('w')
    await go('East Canal')
    await E()
    await shot('03-tow', /Canal launch/)
    await go('Fountain Quay')
    await E()
    await p.waitForTimeout(2730)
    await shot('04-lift', /Water Lift/)
    await p.waitForFunction(() =>
      document.querySelector('#seaway h1').textContent.includes('Terrace'),
    )
    await shot('05-terrace', /Terrace/)
    await go('Canal Café')
    await E()
    await shot('06-cafe', /café/i)
    await p.click('#hail')
    await shot('07-proprietor', /café/i)
    await p.keyboard.press('Escape')
    await E()
    await go('Dock One')
    await p.waitForFunction(
      () => document.querySelector('body>canvas').dataset.position === '-45.00,88.00',
    )
    await walk(
      'w',
      () =>
        document.querySelector('#travel').textContent.includes('Shipwright') &&
        Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < 80,
    )
    await E()
    await shot('08-yard', /shipwright/i)
    await p.click('#hail')
    await shot('09-carpenter', /shipwright/i)
    await p.keyboard.press('Escape')
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.inside.split(',')[1]) < 2.13,
    )
    await walk(
      'a',
      () => Number(document.querySelector('body>canvas').dataset.inside.split(',')[0]) < -0.87,
    )
    await p.click('#hail')
    await p.keyboard.press('1')
    await p.waitForFunction(
      () => document.querySelector('.exchange p')?.textContent.includes('I work with'),
      null,
      { timeout: 3500 },
    )
    await shot('09-apprentice', /shipwright/i)
    await p.keyboard.press('Escape')
    await E()
    // Judicial route. Use the actual train and walk the courthouse axis without warps.
    await go('Blue Station')
    await E()
    await p.waitForFunction(
      () => document.querySelector('body>canvas').dataset.stop === '1',
      null,
      {
        timeout: 85000,
      },
    )
    await shot('10-station', /Enies Lobby/)
    await p.keyboard.down('Shift')
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < 40,
    )
    await shot('11-main-gate', /Enies Lobby/)
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < 23,
    )
    await p.click('#hail', { timeout: 3900 })
    await shot('12-watch', /Enies Lobby/)
    await p.keyboard.press('Escape')
    await p.keyboard.up('Shift')
    await p.keyboard.down('Shift')
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < -60,
      19000,
    )
    await shot('13-avenue', /Enies Lobby/)
    await walk(
      'w',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) < -242,
      38000,
    )
    await shot('14-justice', /Enies Lobby/)
    await walk(
      's',
      () => Number(document.querySelector('body>canvas').dataset.position.split(',')[1]) > 85,
      65000,
    )
    await p.keyboard.up('Shift')
    await go('Courthouse')
    await shot('15-court', /Enies Lobby/)
    await go('Tower of Justice')
    await shot('16-tower', /Enies Lobby/)
    await go('Court Lookout')
    await shot('17-lookout', /Enies Lobby/)
    await p.click('#vista')
    await shot('18-panorama', /Enies Lobby/)
    await p.mouse.move(652, 375)
    await p.mouse.wheel(0, -290)
    await shot('19-zoom', /Enies Lobby/)
    await E()
    await go('Judicial Pier')
    await E()
    await p.waitForFunction(
      () => document.querySelector('body>canvas').dataset.stop === '0',
      null,
      {
        timeout: 85000,
      },
    )
  }
  assert.deepEqual(errors, [])
  const rows = Math.ceil(frames.length / 3)
  const sheet = await browser.newPage({ viewport: { width: 1440, height: rows * 304 } })
  await sheet.setContent(
    '<body style="margin:0;background:#0b1e2c;color:white;display:grid;grid-template-columns:repeat(3,480px);font:16px system-ui">' +
      frames
        .map(
          ({ url, name, state }) =>
            '<div><img style="display:block" width="480" src="' +
            url +
            '"><div style="padding:5px 15px">' +
            name +
            ' · ' +
            state.title +
            '</div></div>',
        )
        .join(''),
  )
  await sheet.screenshot({ path: dir + '/route.jpg', quality: 94 })
  await writeFile(
    dir + '/captures.json',
    JSON.stringify(
      frames.map(({ name, state, hash, path }) => ({ name, state, hash, path })),
      null,
      2,
    ),
  )
} finally {
  await browser.close()
}
