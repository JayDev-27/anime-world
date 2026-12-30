/* global window, document, navigator, performance, location */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { env } from 'node:process'
import console from 'node:console'
import { createServer } from 'vite'
import { chromium } from './chrome.mjs'
import { realms } from '../src/shared/realm-path.js'

// Observe the final camera after the view blend. Never move the player or
// override the simulation from the probe. Run on Vite's development server.
const server = env.ORIGIN ? null : await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
await server?.listen()
const origin = env.ORIGIN ?? server.resolvedUrls.local[0]
const out = env.SHOTS ?? 'references/flight-route'
await mkdir(out,{recursive:true})
const results = []
const browser = await chromium.launch({
  channel:'chrome',executablePath:env.TEST_BROWSER,args:['--enable-gpu','--enable-precise-memory-info']
})
const width = Number(env.WIDTH ?? 2560), height = Number(env.HEIGHT ?? 1440)
const ids = env.IDS?.split(',') ?? Object.keys(realms)
const view = `
  if (window.flightFrames) {
    const v = eye.clone()
    v.y -= .66
    const rel = v.project(camera)
    window.flightFrames.push({
      t: performance.now(), y, x, z, k,
      behind:camera.position.distanceTo(eye),
      nx: k>.1 ? null : rel.x, ny:k>.1 ? null : rel.y,
      roll:camera.rotation.order==='YXZ' ? camera.rotation.z : camera.matrixWorld.elements[1]
    })
  }`
async function visit(id) {
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(76000)
  const wait=ms=>page.waitForTimeout(ms)
  const key=k=>page.keyboard.press(k)
  const hold=async(k,ms)=>{
    await page.keyboard.down(k)
    await wait(ms)
    await page.keyboard.up(k)
  }
  const note=async label=>page.evaluate(label=>{
    window.marks[label]=window.flightFrames.length
  },label)
  const snap=name=>page.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:91})
  const shot=async name=>{ if(!env.NO_CAPTURE)await snap(name) }
  const tap=async ms=>{
    await key('Space')
    await wait(64)
    await hold('Space',ms)
  }
  await page.route('**/src/shared/view.js*',async route=>{
    const response=await route.fetch()
    const text=await response.text()
    const anchor='camera.updateMatrixWorld()'
    await route.fulfill({response,body:text.replace(anchor,anchor+view)})
  })
  try{
    const route = id==='paradis' ? 'realm=attack-on-titan&journey=outer&stop=paradis' :
      id==='overlook' ? 'play=1' : realms[id][4]
    const gate = id==='ocean'||id==='enies'?'&gate='+id:''
    await page.goto(origin+'/?'+route+gate+'&traveler=male&measure=1&backend='+(env.BACKEND??'webgpu'))
    await page.waitForSelector('#launch',{state:'detached'})
    await page.waitForSelector('#crossing-veil',{state:'detached'})
    await wait(800)
    if(id==='ocean'){
      await hold('w',2910)
      for(let i=0;i<3;i++){await key('f');await wait(530)}
      await page.waitForURL(/gate=water/)
    }
    if(id==='leaf') await key('Alt+3')
    const meta=await page.evaluate(()=>{
      window.flightFrames=[]
      window.marks={}
      const c=document.querySelector('body>canvas')
      return {backend:c.dataset.backend,adapter:c.dataset.adapter,pixels:[c.width,c.height],
        agent:navigator.userAgent,url:location.search}
    })
    await wait(1250)
    await shot('ground')
    await wait(475)
    await note('takeoff')
    await tap(870)
    await wait(510)
    await note('rise')
    await hold('w',480)
    await hold('s',470)
    await wait(280)
    await note('travel')
    await hold('c',236)
    await wait(450)
    await note('descent')
    await wait(Number(env.HOVER ?? 2150))
    await note('hover')
    await shot('hover')
    await page.mouse.move(width*.42,height*.51)
    await page.mouse.down()
    await page.mouse.move(width*.51,height*.28,{steps:7})
    await page.mouse.up()
    await wait(370)
    await note('pitch')
    await shot('pitch')
    await key('v')
    await wait(900)
    await note('first')
    await key('v')
    await wait(875)
    await note('third')
    await tap(0)
    await wait(id==='overlook'?3800:2350)
    await note('land')
    await shot('land')
    const data=await page.evaluate(()=>({ trace:window.flightFrames, at:window.marks,
      heap:performance.memory?.usedJSHeapSize, dialog:document.querySelector('dialog[open]')?.id }))
    const {trace,at,heap,dialog}=data
    const pt=label=>trace[at[label]-1]
    const movement=trace.slice(at.takeoff,at.hover)
    const stats=frames=>{
      if (frames.length<2) return {}
      const times=frames.slice(1).map((p,i)=>p.t-frames[i].t).sort((a,b)=>a-b)
      return { frames:times.length, median:+times[Math.floor(times.length/2)].toFixed(2),
        p95:+times[Math.ceil(times.length*.95)-1].toFixed(2),max:+times.at(-1).toFixed(1),
        fps:+(1000*times.length/(frames.at(-1).t-frames[0].t)).toFixed(2) }
    }
    const tip = ['takeoff','rise','travel','descent','pitch','first','third','land'].map(label=>pt(label))
    const summary={ id,...meta,errors,heap,dialog, movement:stats(movement),
      steady:stats(trace.slice(at.descent,at.hover)), heights:tip.map(v=>v && +v.y.toFixed(2)),
      framing:tip.map(v=>v && v.ny!==null?+v.ny.toFixed(2):null) }
    await writeFile(out+'/'+id+'.json',JSON.stringify({summary,...data}))
    results.push(summary)
    console.log(id,JSON.stringify(summary))
    assert.deepEqual(errors,[])
    assert.deepEqual(meta.pixels,[width,height])
    assert.ok(!dialog,'Input opened '+dialog)
    assert.ok(pt('rise') && pt('hover'),'Missing game frames')
    assert.ok(pt('rise').y>(pt('takeoff')?.y??0)+2,'Failed to leave ground')
    assert.ok(pt('descent').y<pt('travel').y-.4,'Failed to descend')
    for(const stage of ['rise','travel','descent','hover','pitch','third']){
      const sample=pt(stage)
      assert.ok(sample.k<.01 && Math.abs(sample.ny)<.49 && Math.abs(sample.nx)<.29,
        stage+' torso outside camera target')
    }
    assert.ok(pt('first').behind<.08 && pt('first').k>.98,'V did not reach first person')
    assert.ok(pt('land').y<pt('hover').y-1,'Double press did not exit flight')
    summary.pass=true
  }catch(error){
    console.error('Failed',id,error.message)
    if(results.at(-1)?.id!==id) results.push({id,errors})
    results.at(-1).failure=error.message
    await snap('failed').catch(()=>{})
  }finally{
    await writeFile(out+'/summary.json',JSON.stringify(results,null,2))
    await page.close()
  }
}
try {
  for(const id of ids) await visit(id)
  assert.ok(results.every(r=>r.pass),'Review failures in '+out+'/summary.json')
}finally{await browser.close();await server?.close()}
