/* global console,process,requestAnimationFrame,window,performance,document,localStorage */
import { compareFrames } from './matched-frames.mjs'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const clock = process.argv.includes('--clock')
const browser = await chromium.launch({
  executablePath: process.env.TEST_BROWSER,
  channel: 'chrome',
  args: ['--enable-gpu'],
})
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  page.setDefaultTimeout(90000)
  if (clock) await page.addInitScript(() => {
    localStorage.setItem('aw:preferences:2', JSON.stringify({
      version: 2, values: { quality: 'auto', mouseLook: false, steady: false },
    }))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.routeWebSocket('**/*', () => {})
  // Instrument only this test page. Draw identical moments with both paths.
  await page.route('**/src/world/naruto/main.js*', async (r) => {
    const response = await r.fetch()
    const body = (await response.text())
      .replace(
        'function present(world, view) {',
        'function present(world, view) { window.testLens=view;',
      )
      .replace(
        'let running = false',
        `
    window.compareStreet = function(angle, phase){
      const view=window.testLens.clone()
      view.rotation.y += angle
      const surface=renderer.domElement
      const copy=document.createElement('canvas')
      copy.width=surface.width
      copy.height=surface.height
      const ctx=copy.getContext('2d',{willReadFrequently:true})
      const w=surface.width, h=surface.height
      const automatic=renderer.frameAutoUpdate
      renderer.frameAutoUpdate=false
      const counts = {}
      if (phase) lighting(...phase)
      const read=(key)=>{
        renderer.updateFrame(0)
        renderer.info.reset()
        if(phase) renderer.shadowMap.needsUpdate=true
        render(scene,view)
        counts[key]=renderer.info.render.triangles
        ctx.drawImage(surface,0,0)
        return ctx.getImageData(0,0,w,h).data
      }
      const clock=performance.now.bind(performance),t=clock()
      performance.now=()=>t
      try{
        const full=()=>{
          crowd(b.mat.breeze.value, camera.position, visitors.speaking)
          return read('full')
        }
        const limited=()=>{
          if (phase) {
            try{
              views.begin(view,portal.visible,true)
              return read('limited')
            }finally{
              views.end()
            }
          }
          forestVisibility.screen(view.position)
          sight.screen(view,portal.visible)
          try{
            crowd(b.mat.breeze.value, camera.position, visitors.speaking,sight.person)
            return read('limited')
          }finally{
            sight.restore()
            forestVisibility.restore()
          }
        }
        const compare=${compareFrames}
        // Let the new lens, lighting and any just-compiled materials settle.
        full()
        full()
        let baseline
        const result=compare(()=>{
          const pixels=full()
          baseline=counts.full
          return pixels
        },limited,()=>{
          view.rotation.y+=.15
          view.updateMatrixWorld()
          return full()
        })
        return {...result,w,h,angle,phase,baseline,limited:counts.limited}
      }finally{
        if (phase) renderer.shadowMap.needsUpdate=true
        renderer.frameAutoUpdate=automatic
        performance.now=clock
        sight.restore()
        forestVisibility.restore()
      }
    }
    let running = false`,
      )
    await r.fulfill({ response, body })
  })
  await page.goto(
    (process.env.VALLEY || 'http://localhost:5247/') +
      '?play=1&gate=leaf&traveler=male&measure&backend=' +
      (process.env.BACKEND || 'webgpu'),
  )
  await page.locator('#companion-toggle').waitFor()
  await page.waitForSelector('#crossing-veil', { state: 'detached' })
  await page.waitForTimeout(1200)
  const backend = await page.locator('body > canvas').getAttribute('data-backend')
  assert.equal(backend, process.env.BACKEND || 'webgpu')
  console.log('Chrome', browser.version(), backend)
  for (const step of clock ? [] : ['arrival', 's', 'w', 'return']) {
    const travel = step.length === 1
    if (travel) await page.keyboard.down(step)
    const sample = await page.evaluate(
      async (n) => {
        const surface = document.querySelector('body > canvas'),
          times = []
        let previous = await new Promise(requestAnimationFrame)
        for (let i = 0; i < n; i++) {
          const t = await new Promise(requestAnimationFrame)
          times.push(t - previous)
          previous = t
        }
        times.sort((a, b) => a - b)
        return {
          gpu: surface.dataset.adapter || surface.dataset.backend,
          frames: n,
          median: times[Math.floor(n / 2)],
          p95: times[Math.ceil(n * 0.95) - 1],
          max: times.at(-1),
          fps: Math.round((n * 10000) / times.reduce((a, b) => a + b, 0)) / 10,
          heap: performance.memory?.usedJSHeapSize,
        }
      },
      travel ? 34 : 180,
    )
    if (travel) await page.keyboard.up(step)
    console.log(step, JSON.stringify(sample))
  }
  const frames = []
  const angles = [0, 0.6, -0.65, 1.37, 3.08]
  const lighting = [[0, 0], [0.43, 0], [1, 0.32], [0.34, 0.91], [0, 1]]
  for (const [i, angle] of angles.entries()) {
    const phase = clock ? lighting[i] : undefined
    frames.push(await page.evaluate(([a, p]) => window.compareStreet(a, p), [angle, phase]))
  }
  console.log(frames)
  assert.deepEqual(errors, [])
  assert.ok(
    frames.every((f) => f.changed > 0.05),
    'Comparison reused a cached view',
  )
  assert.ok(frames.every((f) => f.mismatch === 0))
  if (clock) {
    assert.ok(frames.every((f) => f.w === 2560 && f.h === 1440))
    assert.ok(frames.every((f) => f.limited < f.baseline))
  }
} finally {
  await browser.close()
}
