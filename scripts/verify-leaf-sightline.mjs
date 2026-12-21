/* global console,process,requestAnimationFrame,window,performance,document */
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 } })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.routeWebSocket('**/*', () => {})
  // Instrument only this test page. Draw identical moments with both paths.
  await page.route('**/src/world/naruto/main.js*', async (r) => {
    const response = await r.fetch()
    const body = (await response.text()).replace(
      'let running = false',
      `
    window.compareStreet = function(angle){
      const view=shown.view.clone()
      view.rotation.y += angle
      const gl = renderer.getContext()
      const w=gl.drawingBufferWidth, h=gl.drawingBufferHeight
      const read=()=>{
        render(scene,view)
        const buffer=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
        return buffer
      }
      const clock=performance.now.bind(performance),t=clock()
      performance.now=()=>t
      try{
        crowd(last*.001, camera.position, visitors.speaking)
        const full=read()
        forestVisibility.screen(view.position)
        sight.screen(view,portal.visible)
        crowd(last*.001, camera.position, visitors.speaking, sight.person)
        const limited=read()
        let mismatch=0,peak=0
        for(let k=0;k<full.length;k+=4){
          const d=Math.max(Math.abs(full[k]-limited[k]),Math.abs(full[k+1]-limited[k+1]),Math.abs(full[k+2]-limited[k+2]))
          if(d>1)mismatch++
          peak=Math.max(peak,d)
        }
        return {mismatch,peak,w,h}
      }finally{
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
    (process.env.VALLEY || 'http://localhost:5247/') + '?play=1&gate=leaf&traveler=male',
  )
  await page.waitForSelector('#waygate:visible')
  await page.waitForSelector('#crossing-veil', { state: 'detached' })
  await page.waitForTimeout(1200)
  console.log('Chrome', browser.version())
  for (const step of ['arrival', 's', 'w', 'return']) {
    const travel = step.length === 1
    if (travel) await page.keyboard.down(step)
    const sample = await page.evaluate(
      async (n) => {
        const gl = document.querySelector('body > canvas').getContext('webgl2'),
          times = []
        let previous = await new Promise(requestAnimationFrame)
        for (let i = 0; i < n; i++) {
          const t = await new Promise(requestAnimationFrame)
          times.push(t - previous)
          previous = t
        }
        times.sort((a, b) => a - b)
        return {
          gpu: gl.getParameter(
            gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
          ),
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
  for (const angle of [0, 0.6, -0.65, 1.37, 3.08]) {
    frames.push(
      await page.evaluate((angle) => {
        const result = window.compareStreet(angle)
        return result
      }, angle),
    )
  }
  console.log(frames)
  assert.deepEqual(errors, [])
  assert.ok(frames.every((f) => f.mismatch === 0))
} finally {
  await browser.close()
}
