/* global console, document, MediaRecorder, Blob, FileReader, window */
import { chromium } from 'playwright-core'
import { writeFile } from 'node:fs/promises'
import { Buffer } from 'node:buffer'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const dir = 'docs/captures/sand/'
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  p.on('pageerror', console.error)
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text())
  })
  await p.goto('http://localhost:5194/?realm=sand&drone')
  await p.getByText(/^DRONE/).waitFor()
  const key = (k) => p.keyboard.press(k)
  await key('h')
  const shot = async (name) => {
    await p.waitForTimeout(300)
    await p.screenshot({ path: dir + name + '.jpg' })
  }
  for (const [i, name] of [
    'overview',
    'apron',
    'pass',
    'alley',
    'shop',
    'ruins',
    'cave',
    'avenue',
    'skyline',
    'plaster',
  ].entries()) {
    await key(String(i))
    await shot(name)
  }
  await key('7')
  for (const name of ['sunset', 'night']) {
    await key('l')
    await p.waitForTimeout(2300)
    await shot(name)
  }
  await key('l')
  await key('0')
  await p.waitForTimeout(2400)
  await p.evaluate(() => {
    const stream = document.querySelector('body > canvas').captureStream(24)
    const rec = new MediaRecorder(stream, {
      mimeType: 'video/webm',
      videoBitsPerSecond: 3200000,
    })
    const parts = []
    rec.ondataavailable = (e) => parts.push(e.data)
    window.stopCapture = () =>
      new Promise((resolve) => {
        rec.onstop = () => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.readAsDataURL(new Blob(parts))
          stream.getTracks().forEach((t) => t.stop())
        }
        rec.stop()
      })
    rec.start()
  })
  await p.keyboard.down('w')
  await p.keyboard.down('q')
  await p.waitForTimeout(3200)
  await p.keyboard.up('q')
  await p.keyboard.up('w')
  const clip = await p.evaluate(() => window.stopCapture())
  await writeFile(
    dir + 'flight.webm',
    Buffer.from(clip.split(',')[1], 'base64'),
  )
  await key('h')
  await key('f')
  await p.keyboard.down('Shift')
  await p.keyboard.down('a')
  await p.getByText(/Inspect cache/).waitFor({ timeout: 30000 })
  await p.keyboard.up('a')
  await p.keyboard.up('Shift')
  await key('e')
  await p.getByText(/Recovered three/).waitFor()
  await key('n')
  await p.getByText(/Wind audio on/).waitFor()
  await key('n')
  await p.getByText(/Wind audio muted/).waitFor()
  console.log('Views, video, cache, audio and mute passed')
} finally {
  await browser.close()
}
