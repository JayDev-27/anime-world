/* global window,localStorage */
import { compareFrames } from './matched-frames.mjs'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { env, argv } from 'node:process'
import console from 'node:console'
import { storageKey, version } from '../src/entry/options.js'

const backend = argv.includes('--gl') ? 'webgl2' : 'webgpu'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } })
  page.setDefaultTimeout(90000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  await page.routeWebSocket('**/*', () => {})
  await page.addInitScript(
    ({ storageKey, version }) => {
      localStorage.setItem(storageKey, JSON.stringify({ version, values: { quality: 'ultra' } }))
    },
    { storageKey, version },
  )
  // Compare both paths in one animation callback with identical simulation
  // state and the same lens. Only the mirror scissor and culling change.
  await page.route('**/src/world/naruto/maps/water.js*', async (r) => {
    const response = await r.fetch()
    const body = (await response.text())
      .replace(
        'if (!cadence.due(view,',
        'if(window.trial)cadence.invalidate(); if (!cadence.due(view,',
      )
      .replace(
        'const ripples',
        `if(window.trial){
        uniforms.rings.value[0].set(100,6,uniforms.clock.value-.29,window.trial.ripple?1.36:0)
        impulses=window.trial.ripple?1.36:0
      }
      const ripples`,
      )
      .replace(/if\s*\(coverage\)\s*\{/, 'if(window.trial?.full){}else if(coverage) {')
      .replace(
        'renderer.render(scene, mirror)',
        `renderer.render(scene, mirror)
       if(window.trial)window.trial.coverage=target.scissorTest?target.scissor.z*target.scissor.w/(target.width*target.height):1`,
      )
    await r.fulfill({ response, body })
  })
  await page.route('**/src/world/naruto/main.js*', async (r) => {
    const response = await r.fetch()
    const body = (await response.text()).replace(
      'let running = false',
      `
    window.compareRiver=([x,y,z,u,v,w,ripple])=>{
      const lens=camera.clone()
      lens.position.set(x,y,z)
      lens.lookAt(u,v,w)
      lens.updateMatrixWorld()
      const surface=renderer.domElement
      const copy=document.createElement('canvas')
      copy.width=surface.width
      copy.height=surface.height
      const ctx=copy.getContext('2d',{willReadFrequently:true})
      const now=performance.now.bind(performance),stamp=now()
      performance.now=()=>stamp
      const automatic=renderer.frameAutoUpdate
      renderer.frameAutoUpdate=false
      const read=full=>{
        // r188 RTTNode normally reuses the graded image within a frame.
        // Begin a new render frame at the identical simulation time.
        renderer.updateFrame(0)
        window.trial={full,ripple}
        water.reflect(lens)
        render(scene,lens)
        ctx.drawImage(surface,0,0)
        return ctx.getImageData(0,0,copy.width,copy.height).data
      }
      try{
        // Warm the new camera and depth-dependent effects before comparing.
        // A first render may include a newly compiled lighting pipeline.
        read(true)
        let coverage
        const compare=${compareFrames}
        const result=compare(()=>read(true),()=>{
          const pixels=read(false)
          coverage=window.trial.coverage
          return pixels
        },()=>{
          lens.rotation.y+=.15
          lens.updateMatrixWorld()
          return read(true)
        })
        return {...result,coverage}
      }finally{
        renderer.frameAutoUpdate=automatic
        performance.now=now
        window.trial=null
      }
    }
    let running = false`,
    )
    await r.fulfill({ response, body })
  })
  await page.goto((env.VALLEY || 'http://localhost:5247/') + '?view=canal&backend=' + backend)
  const canvas = page.locator('body > canvas')
  await canvas.waitFor({ timeout: 60000 })
  assert.equal(await canvas.getAttribute('data-backend'), backend)
  await page.waitForFunction(() => !!window.compareRiver)
  const results = []
  for (const sample of [
    [100.45, 1.09, 12.1, 99.15, 1.46, -1, false],
    [100.45, 1.09, 12.1, 99.15, 1.46, -1, true],
    [90, 1.7, 9, 100, 0, 3, false],
    [110, 2.2, 16, 99, -0.1, 4, false],
    [103, 0.3, 8, 99, 0.21, 3, true],
  ]) {
    const result = await page.evaluate((s) => window.compareRiver(s), sample)
    results.push(result)
    console.log(backend, sample.slice(0, 3), result)
  }
  assert.deepEqual(errors, [])
  assert.ok(results.every((r) => r.coverage > 0 && r.coverage <= 1))
  assert.ok(results.some((r) => r.coverage < 0.8))
  assert.ok(
    results.every((r) => r.changed > 0.05),
    'Comparison reused a cached view',
  )
  assert.ok(results.every((r) => r.mismatch === 0))
} finally {
  await browser.close()
}
