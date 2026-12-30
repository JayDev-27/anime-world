/* global window, document, navigator, performance, location, localStorage */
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
const origin = (env.ORIGIN ?? server.resolvedUrls.local[0]).replace(/\/$/, '')
const out = env.SHOTS ?? 'references/flight-route'
await mkdir(out,{recursive:true})
const results = []
const browser = await chromium.launch({
  channel:'chrome',executablePath:env.TEST_BROWSER,args:['--enable-gpu','--enable-precise-memory-info']
})
const width = Number(env.WIDTH ?? 2560), height = Number(env.HEIGHT ?? 1440)
const ids = env.IDS?.split(',') ?? [...Object.keys(realms), 'overlook', 'paradis', 'roof']
const view = `
  if (window.flightFrames) {
    const v = eye.clone()
    v.y -= .66
    const rel = v.project(camera)
    const boots = eye.clone()
    boots.y -= window.flightEye
    window.flightFrames.push({
      t: performance.now(), y, x, z, k,
      angle: Math.asin(Math.max(-1,Math.min(1,-camera.matrixWorld.elements[9]))),
      behind:camera.position.distanceTo(eye),
      bottom:k>.1 ? null : boots.project(camera).y,
      nx: k>.1 ? null : rel.x, ny:k>.1 ? null : rel.y,
      roll:camera.rotation.order==='YXZ' ? camera.rotation.z : camera.matrixWorld.elements[1]
    })
  }`
async function visit(id) {
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'})
  const errors = []
  if (env.FOV) await page.addInitScript(fov=>{
    localStorage.setItem('aw:preferences:2',JSON.stringify({version:2,values:{fov}}))
  },Number(env.FOV))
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
    window.drawMarks[label]=window.draws.length
  },label)
  const snap=name=>page.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:91})
  const shot=async name=>{ if(!env.NO_CAPTURE)await snap(name) }
  const tap=async ms=>{
    await key('Space')
    await wait(64)
    await hold('Space',ms)
  }
  // The fixed clock can advance several times per RAF. Count presentations
  // independently from camera samples, including RAFs with no simulation tick.
  await page.route('**/src/render/timeline.ts*',async route=>{
    const response = await route.fetch()
    const text = await response.text()
    const anchor = 'screen.draw(alpha)'
    assert.ok(text.includes(anchor))
    await route.fulfill({response,body:text.replace(anchor,
      anchor+'; window.draws?.push({t:performance.now()})')})
  })
  await page.route('**/src/shared/view.js*',async route=>{
    const response=await route.fetch()
    const text=await response.text()
    const anchor='camera.updateMatrixWorld()'
    await route.fulfill({response,body:text.replace(anchor,anchor+view)})
  })
  try{
    const route = id==='paradis' ? 'realm=attack-on-titan&journey=outer&stop=paradis' :
      id==='overlook' ? 'play=1' : id==='roof' ? 'play=1&site=hospital&door=1' : realms[id][4]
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
    const hospital = async () => {
      await page.waitForFunction(()=> document.getElementById('place').value === 'Konoha Hospital · Roof',
        null, { timeout: 6000 })
    }
    if(id==='roof') {
      await key('u')
      await hospital()
    }
    const meta=await page.evaluate(id=>{
      window.flightEye = ['leaf','overlook','roof'].includes(id) ? 1.65 :
        ['ocean','enies','water'].includes(id) ? 1.69 : 1.56
      window.flightFrames=[]
      window.taps=[]
      window.addEventListener('keydown',e=>{
        if (e.code==='Space'&&!e.repeat) window.taps.push(e.timeStamp)
      },true)
      window.marks={}
      window.draws=[]
      window.drawMarks={}
      window.addEventListener('realm-frame', e => { window.flightReport=e.detail })
      const c=document.querySelector('body>canvas')
      return {backend:c.dataset.backend,adapter:c.dataset.adapter,pixels:[c.width,c.height],
        agent:navigator.userAgent,url:location.search}
    },id)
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
    await tap(id==='clover'?180:0)
    await wait(id==='overlook'?3900:2550)
    await note('land')
    await shot('land')
    const data=await page.evaluate(()=>({ trace:window.flightFrames, at:window.marks, taps:window.taps,
      draws:window.draws, drawMarks:window.drawMarks,
      report:window.flightReport, heap:performance.memory?.usedJSHeapSize, dialog:document.querySelector('dialog[open]')?.id }))
    const {trace,at,heap,dialog,draws,drawMarks,report}=data
    const pt=label=>trace[at[label]-1]
    const movement=draws.slice(drawMarks.takeoff,drawMarks.hover)
    const stats=frames=>{
      if (frames.length<2) return {}
      const times=frames.slice(1).map((p,i)=>p.t-frames[i].t).sort((a,b)=>a-b)
      return { frames:times.length, median:+times[Math.floor(times.length/2)].toFixed(2),
        p95:+times[Math.ceil(times.length*.95)-1].toFixed(2),max:+times.at(-1).toFixed(1),
        fps:+(1000*times.length/(frames.at(-1).t-frames[0].t)).toFixed(2) }
    }
    const tip = ['takeoff','rise','travel','descent','pitch','first','third','land'].map(label=>pt(label))
    const summary={ id,...meta,errors,heap,dialog, movement:stats(movement),
      tapGaps:[1,3].map(i=>Math.round(data.taps[i]-data.taps[i-1])),
      pitch:tip.map(v=>v && +v.angle.toFixed(3)),
      movingOnly:stats(draws.slice(drawMarks.takeoff,drawMarks.descent)),
      fov:report?.fov,draws:report?.drawCalls,triangles:report?.triangles, gpuBytes:report?.total,
      lowestBoot:Math.min(...trace.slice(at.third,at.land).map(p=>p.bottom)),
      steady:stats(draws.slice(drawMarks.descent,drawMarks.hover)), heights:tip.map(v=>v && +v.y.toFixed(2)),
      framing:tip.map(v=>v && v.ny!==null?+v.ny.toFixed(2):null) }
    await writeFile(out+'/'+id+'.json',JSON.stringify({summary,...data}))
    results.push(summary)
    console.log(id,JSON.stringify(summary))
    assert.deepEqual(errors,[])
    assert.ok(movement.length>2,'No rendered frames captured')
    assert.deepEqual(meta.pixels,[width,height])
    assert.ok(!dialog,'Input opened '+dialog)
    assert.ok(summary.tapGaps.every(g=>g>=0 && g<=320),'Space presses outside double-tap window')
    assert.ok(pt('rise') && pt('hover'),'Missing game frames')
    // The starting overlook is a fixed landscape view without a traveler.
    const base = id === 'overlook' ? trace[0] : pt('takeoff')
    assert.ok(base && pt('rise').y>base.y+2,'Failed to leave ground')
    assert.ok(pt('descent').y<pt('travel').y-.4,'Failed to descend')
    for(const stage of ['rise','travel','descent','hover','pitch','third']){
      const sample=pt(stage)
      assert.ok(sample.k<.01 && Math.abs(sample.ny)<.49 && Math.abs(sample.nx)<.29,
        stage+' torso outside camera target')
    }
    if ((id==='swordsmith'||id==='castle') && height>=740) {
      assert.ok(pt('pitch').angle>.4 && pt('third').angle>.4,'Walking limit reset the flight angle')
      const falling = trace.slice(at.third,at.land).filter(p=>p.y>base.y+6)
      assert.ok(falling.length && falling.every(p=>p.angle>.4),'Lost pitch during free fall')
    }
    assert.ok(pt('first').behind<.08 && pt('first').k>.98,'V did not reach first person')
    assert.ok(pt('land').y<pt('hover').y-1,'Double press did not exit flight')
    const landing=trace.slice(at.third,at.land)
    assert.ok(landing.every(p=>p.k<.01 && Math.abs(p.ny)<.74 && Math.abs(p.nx)<.35),
      'Lost traveler during descent or landing')
    assert.ok(Math.abs(pt('land').ny)<.49,'Keep the traveler visible when landing')
    assert.ok(trace.slice(at.takeoff,at.land).every(p=>Math.abs(p.roll)<.015),'Unexpected camera roll')
    if (['leaf','overlook','roof'].includes(id)) {
      assert.ok(summary.lowestBoot>-.98,'Cropped feet during fall')
    }
    if (id==='roof') {
      assert.ok(Math.abs(pt('land').y-pt('takeoff').y)<.04,'Dropped through the roof')
      assert.ok(pt('land').bottom>-.94,'Cropped feet on roof')
      await hospital()
      await tap(550)
      await wait(420)
      await hold('c',1970)
      await hospital()
      await shot('roof-down')
      await key('o')
      await page.waitForFunction(()=>window.flightFrames.at(-1)?.y < 2 &&
        ['Konoha Hospital','Street'].includes(document.getElementById('place').value),
        null, { timeout: 6500 })
      assert.ok(await page.evaluate(()=>window.flightFrames.at(-1).y < 2),'Failed to return to street')
      assert.deepEqual(errors,[])
    }
    if (id==='swordsmith'||id==='castle') {
      const travel=async stop=>{
        await key('m')
        await page.locator('[data-stop="'+stop+'"]').click({timeout:4800})
        await page.waitForURL(url=>url.searchParams.get('stop')===stop,{timeout:5000})
        await wait(560)
      }
      const last=()=>page.evaluate(()=>window.flightFrames.at(-1))
      await travel(id==='castle'?'court':'training')
      await travel(id==='castle'?'gate':'village')
      await tap(1330)
      await wait(850)
      assert.ok((await last()).y>base.y+8,'Failed second lift')
      if (id==='swordsmith') {
        // The riverbed is lower than the road. Its depth should never
        // affect the traveler, the camera, or the swim pose in flight.
        await note('bank')
        await page.keyboard.down('d')
        try {
          await page.waitForFunction(()=>window.flightFrames.at(-1).x>=31,null,{timeout:8000})
        } finally {
          await page.keyboard.up('d')
        }
        const river=await page.evaluate(()=>{
          const frames=window.flightFrames.slice(window.marks.bank)
          const heights=frames.map(v=>v.y)
          return {
            crossed:frames.some(p=>p.x>=30 && p.x<=34 && Math.abs(p.z-38)<.1),
            drift:Math.max(...heights)-Math.min(...heights),
            swim:window.valleyStats().swim,
          }
        })
        summary.river=river
        assert.ok(river.crossed && river.drift<.06 && river.swim===0,'Camera dipped above river')
        await shot('river')
      }
      await travel(id==='castle'?'dye':'training')
      const arrival=await last()
      await hold('Space',395)
      await wait(1530)
      assert.ok(Math.abs((await last()).y-arrival.y)<.04,'Atlas kept flight active')
      await travel(id==='castle'?'gate':'village')
      assert.ok(Math.abs((await last()).y-base.y)<.04,'Missed return deck')
      await shot('return')
      assert.deepEqual(errors,[])
    }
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
