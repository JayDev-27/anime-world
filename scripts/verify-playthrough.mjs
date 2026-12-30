/* global window, document, history, localStorage, location, URL, URLSearchParams, requestAnimationFrame, performance, innerWidth, innerHeight */
import assert from 'node:assert/strict'
import {mkdir, writeFile} from 'node:fs/promises'
import console from 'node:console'
import process from 'node:process'
import {chromium} from './chrome.mjs'
import {destination, destinationName, graphicsFor} from '../src/entry/realm-looks.js'
import {realms} from '../src/shared/realm-path.js'

// Navigate through the actual title links in a single tab. Preserve the
// opening, exit controls and selected graphics profile across destinations.
const out=process.env.SHOTS ?? 'references/playthrough'
const origin=process.env.ORIGIN ?? 'http://127.0.0.1:4319/'
const quality=process.env.LEVEL ?? 'ultra'
const filter=process.env.REALMS?.split(',')
const viewport={width:2560,height:1440}
const frames=Number(process.env.FRAMES ?? 100)
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.TEST_BROWSER,channel:'chrome',args:['--enable-gpu']})
const report={quality,browser:browser.version(),viewport,frames,menu:[],runs:[],errors:[]}
const save=()=>writeFile(out+'/results.json',JSON.stringify(report,null,2))
const p=await browser.newPage({viewport,deviceScaleFactor:1})
p.setDefaultTimeout(20000)
const press=k=>p.keyboard.press(k)
const wait=ms=>p.waitForTimeout(ms)
const shot=async tag=>p.screenshot({path:out+'/'+tag+'.jpg',quality:87,timeout:30000})
const error=text=>{report.errors.push(text);console.error(text.slice(0,450))}
p.on('pageerror',e=>error(e.stack??e.message))
p.on('console',m=>{if(m.type()==='error'||/passage error/.test(m.text()))error(m.text().slice(0,650))})
p.on('response',r=>{ if(r.status()>=400)error(r.status()+' '+r.url()) })
await p.addInitScript(q=>{
  localStorage.setItem('aw:preferences:2',JSON.stringify({version:2,values:{quality:q,mouseLook:false}}))
  // The same opt-in switch as a measured direct visit. Keep all link
  // destinations, browser history and event handlers under game control.
  if(location.protocol.startsWith('http')) {
    const url = new URL(location.href)
    url.searchParams.set('measure','1')
    history.replaceState(null,'',url)
  }
},quality)
async function choose(){
  await p.locator('#realm-list').click({timeout:110000})
  await p.locator('#preview-note').waitFor()
  await wait(180)
}
async function scene(){
 return p.locator('body>canvas').evaluate(async canvas=>{
  const el=document.createElement('canvas')
  el.width=el.height=64
  const ctx=el.getContext('2d')
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
  ctx.drawImage(canvas,0,0,64,64)
  const data=new Uint32Array(ctx.getImageData(0,0,64,64).data.buffer)
  return {colors:new Set(data).size,width:canvas.width,height:canvas.height,backend:canvas.dataset.backend,adapter:canvas.dataset.adapter}
 })
}
async function sample(){
 await p.keyboard.down('w')
 try{
  return await p.evaluate(async count=>{
    const marks=[],times=[]
    const frame=e=>marks.push(e.detail)
    window.addEventListener('realm-frame',frame)
    for(let i=0;i<=count;i++)times.push(await new Promise(requestAnimationFrame))
    window.removeEventListener('realm-frame',frame)
    const metric=array=>{
      if(array.length<2)return null
      const ms=array.slice(1).map((t,i)=>t-array[i]).sort((a,b)=>a-b)
      const percentile=q=>+ms[Math.ceil(ms.length*q)-1].toFixed(2)
      return {median:percentile(.5),p95:percentile(.95),max:percentile(1),over20:ms.filter(m=>m>20).length}
    }
    const first=marks[0],last=marks.at(-1)
    const travel=last?Math.hypot(last.x-first.x,last.z-first.z):null
    return {raf:metric(times),submitted:metric(marks.map(m=>m.time)),distance:travel,frames:marks.length,last,heapMB:performance.memory?.usedJSHeapSize/1e6}
  },frames)
 }finally{await p.keyboard.up('w')}
}
async function visit(id){
 const result={id}
 report.runs.push(result)
 const started=Date.now()
 await p.locator('#preview-note a').nth(id.index).click()
 await p.locator('#launch').waitFor({state:'detached',timeout:110000})
 await p.locator("#crossing-veil").waitFor({state:"detached",timeout:110000})
 await p.locator('body>canvas:visible').first().waitFor()
 result.launchMs=Date.now()-started
 await wait(680)
 result.url=await p.evaluate(()=>location.search)
 result.title=await p.title()
 assert.match(result.title,/^Uncanon · .+/,id.name+' page title')
 result.scene=await scene()
 assert.equal(result.scene.width,viewport.width,id.name+' width')
 assert.equal(result.scene.height,viewport.height,id.name+' height')
 assert.ok(result.scene.colors>52,id.name+' empty frame')
 await shot(id.slug+'-start')
 result.walk=await sample()
 console.log(id.name,result.launchMs,result.scene.backend,result.walk.raf,result.walk.frames,result.walk.distance)
 assert.ok(result.walk.frames>=frames-2,id.name+' missing submissions')
 await press('Space')
 await wait(330)
 await shot(id.slug+'-play')
 await wait(570)
 await press('q')
 await wait(470)
 await press('v')
 await wait(350)
 await press('v')
 await wait(360)
 await press('m')
 const map=p.locator('dialog[open]:not(#preferences), #ridge-atlas:not([hidden])').first()
 await map.waitFor({state:'visible',timeout:5500})
 result.map=await map.getAttribute('id')
 await wait(220)
 await shot(id.slug+'-map')
 await press('Escape')
 await map.waitFor({state:'hidden',timeout:5000})
 await p.locator('#preferences-toggle').click({timeout:5500})
 await p.locator('#preferences[open]').waitFor({timeout:4400})
 result.settings=true
 if (quality === 'auto') {
   const here=destination(new URLSearchParams(result.url))
   result.profile=await p.locator('#preferences').evaluate(d=>{
     const get=key=>d.querySelector('#pref-'+key).value
     return {name:d.querySelector('.realm').textContent, quality:get('quality'),grading:get('grading'),
       scale:get('renderScale'), shadows:get('shadows'), sharp:+get('sharpen'),bloom:+get('bloom'),exposure:+get('exposure')}
   })
   const look=graphicsFor(here)
   assert.deepEqual(result.profile,{name:destinationName(here),quality,grading:look.grading,scale:'100',shadows:'ultra',sharp:look.sharpen,bloom:look.bloom,exposure:look.exposure})
   await shot(id.slug+'-auto')
 }
 await press('Escape')
 await p.locator('#preferences[open]').waitFor({state:'hidden',timeout:5000})
 const exit=p.locator('a[aria-label="Exit to title"]:visible, a[title="Exit to title"]:visible, a[href="?"]:visible').first()
 if(await exit.isVisible()){
   await exit.click({timeout:4500})
   result.exit='exit'
 }else{
   await p.goBack({waitUntil:'domcontentloaded'})
   result.exit='browser'
 }
 await p.locator('#realm-list').waitFor({timeout:110000})
 assert.equal(await p.title(),'Uncanon')
 result.back=true
 await save()
}
try{
 const started=Date.now()
 await p.goto(origin)
 await p.locator('#film-skip').click({timeout:110000})
 await p.locator('#realm-list').waitFor({timeout:110000})
 report.titleMs=Date.now()-started
 await wait(850)
 await shot('title')
 await p.locator('#title-settings').click()
 await p.locator('#preferences[open]').waitFor()
 await press('Escape')
 await choose()
 await shot('realms')
 report.menu=await p.locator('#preview-note a').evaluateAll(as=>as.map((a,index)=>{
   const rect=a.getBoundingClientRect()
   return {name:a.textContent,slug:new URL(a.href).searchParams.get('realm')||'leaf',index,within:rect.x>=0 && rect.y>=0 && rect.right<=innerWidth && rect.bottom<=innerHeight}
 }))
 console.log('menu',report.titleMs,report.menu.map(a=>a.slug+(a.within?'':'!')).join(','))
 await save()
 // Enies Lobby and Open Sea share the Water Seven entry. Compare the
 // actual links with every distinct title route, detecting duplicates too.
 const slugs=new Set(Object.values(realms).map(realm=>new URLSearchParams(realm[4]).get('realm')||'leaf'))
 assert.deepEqual(report.menu.map(a=>a.slug).sort(),[...slugs].sort())
 assert.ok(report.menu.every(a=>a.within))
 let first=true
 for(const id of report.menu){
  if(filter&&!filter.includes(id.slug))continue
  if(!first)await choose()
  first=false
  try{ await visit(id) }
  catch(e){
    error(id.name+' '+e.message)
    await shot(id.slug+'-failure').catch(()=>{})
    await save()
    await p.goto(origin)
  }
 }
 assert.deepEqual(report.errors,[])
}finally{await save();await browser.close()}
