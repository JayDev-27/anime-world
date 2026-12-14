import { mkdir, writeFile } from 'node:fs/promises'
import { cpus, platform, release } from 'node:os'
import { chromium } from 'playwright-core'
import { build, preview } from 'vite'
import { verifyTerrain } from './verify-terrain.js'
import { verifyVillage } from './verify-village.js'

// Separate entry point keeps timing code out of the game and the release build.
const outDir = 'benchmarks/build'
await build({ build: { outDir, rolldownOptions: { input: 'scripts/profile.html' } } })
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
  const report = {
    date: new Date().toISOString(), platform: platform(), os: release(), cpu: cpus()[0]?.model,
    chrome: browser.version(), runs: []
  }
  const viewport = { width: 2560, height: 1440 }
  const folder = 'benchmarks/' + report.date.replace(/[:.]/g, '-')
  await mkdir(folder)
  async function withPage(run) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    await page.goto(server.resolvedUrls.local[0] + 'scripts/profile.html')
    await run(page, folder, report)
    if (errors.length) throw new Error(errors.join('\n'))
    await page.close()
  }

  async function measureVillage(page, material, shadowSize) {
    const result = await page.evaluate(options => window.measure(options), { material, shadowSize })
    if (result.resolution.join('x') !== '2560x1440') throw new Error('Unexpected drawing buffer size')
    // Capture only after the GPU query queue has drained. The same times
    // reproduce the same water, lighting and camera across configurations.
    const captures = { street: 5, lanterns: 10, crossing: 17.5, skyline: 25 }
    for (const [name, seconds] of Object.entries(captures)) {
      await page.evaluate(t => window.renderCapture(t), seconds)
      const path = `${folder}/${material}-${shadowSize}-${name}.jpg`
      await page.screenshot({ path, type: 'jpeg', quality: 94 })
    }
    report.runs.push(result)
    await writeFile(folder + '/results.json', JSON.stringify(report, null, 2) + '\n')
    console.log(folder, result)
  }

  if (process.argv.includes('--village')) {
    await withPage(verifyVillage)
  } else if (process.argv.includes('--terrain')) {
    await withPage(verifyTerrain)
  } else {
    for (const material of ['standard', 'lambert']) {
      for (const shadowSize of [2048, 1024]) {
        await withPage(page => measureVillage(page, material, shadowSize))
      }
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
