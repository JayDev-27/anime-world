import { env } from 'node:process'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { avenues } from '../src/world/naruto/maps/sand/basin.js'
import { surveyViews } from '../src/world/naruto/maps/sand/drone.js'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(
    (env.SAND_URL || 'http://localhost:5194/') + '?realm=sand&drone&radial',
  )
  await page.getByText(/^DRONE/).waitFor()
  const key = (k) => page.keyboard.press(k)
  await key('h')
  const labels = [
    'Plan',
    'Overview',
    ...avenues.map((a) => a.name),
    'Government plaza',
    'Entrance',
    'Cross street',
    'Market',
    'Courtyard',
    'Hospital',
    'Observation deck',
    'Daytime shop',
    'Shaded lane',
    'Clay dome detail',
    'Shuttered shop at night',
  ]
  const frames = []
  for (let i = 0; i < surveyViews.length; i++) {
    await key(']')
    if (i === surveyViews.length - 1) {
      await key('.')
      await key('.')
      await key('.')
      await page.waitForTimeout(2200)
    }
    await page.waitForTimeout(270)
    const jpg = await page.screenshot({ type: 'jpeg', quality: 91 })
    frames.push(
      '<figure><img src="data:image/jpeg;base64,' +
        jpg.toString('base64') +
        '"><figcaption>' +
        labels[i] +
        '</figcaption></figure>',
    )
  }
  await key('h')
  await key('u')
  await key('m')
  await page.locator('#atlas').waitFor()
  await page.waitForTimeout(250)
  frames.push(
    '<figure><img src="data:image/jpeg;base64,' +
      (await page.screenshot({ type: 'jpeg', quality: 91 })).toString(
        'base64',
      ) +
      '"><figcaption>Atlas</figcaption></figure>',
  )
  assert.deepEqual(errors, [])
  const sheet = await browser.newPage({
    viewport: { width: 1920, height: 600 },
  })
  await sheet.setContent(
    '<style>body{margin:0;display:grid;grid-template-columns:repeat(4,1fr);background:#271e1a;color:#ffebce;font:18px system-ui}figure{margin:0}figure:nth-child(-n+2){grid-column:span 2}img{display:block;width:100%}figcaption{padding:6px 12px}</style>' +
      frames.join(''),
  )
  await sheet.screenshot({
    path: 'docs/captures/radial.jpg',
    fullPage: true,
    quality: 92,
  })
} finally {
  await browser.close()
}
