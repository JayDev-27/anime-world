/* global document, innerWidth, innerHeight, localStorage, performance, requestAnimationFrame */
import assert from 'node:assert/strict'
import { URL } from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import process from 'node:process'
import console from 'node:console'
import {chromium} from './chrome.mjs'
import {realms} from '../src/shared/realm-path.js'
import {graphicsFor} from '../src/entry/realm-looks.js'

const dir=process.env.SHOTS??'references/auto-ui'
const origin=process.env.ORIGIN??'http://127.0.0.1:5174'
const gl=process.argv.includes('--gl')
const touch=process.argv.includes('--touch')
const sizes=[[1440,810],[1280,720],[1366,768],[1024,554],[709,715],[768,1024],[390,844],[320,568],[844,390],[667,320],[568,320],[2560,1440]]
const browser=await chromium.launch({channel:'chrome',executablePath:process.env.TEST_BROWSER,args:['--enable-gpu']})
const page=await browser.newPage({viewport:{width:1440,height:810},hasTouch:touch,deviceScaleFactor:1})
const report={browser:browser.version(),errors:[],layouts:[],places:[]}
const by=q=>page.locator(q)
const click=q=>touch?by(q).tap():by(q).click()
const key=k=>page.keyboard.press(k)
const shot=name=>page.screenshot({path:dir+'/'+name+'.jpg',quality:89})
const choose=v=>by('#pref-quality').selectOption(v)
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('aw:preferences:2')).values)
const dismiss=async()=>{
  if(touch)await click('#preferences .done')
  else await key('Escape')
  await by('#preferences').waitFor({state:'hidden'})
}
await mkdir(dir,{recursive:true})
page.on('console',m=>{if(m.type()==='error'||/passage error/.test(m.text()))report.errors.push(m.text().slice(0,380))})
page.on('pageerror',e=>report.errors.push(e.stack))
page.setDefaultTimeout(20000)
const save=()=>writeFile(dir+'/results.json',JSON.stringify(report,null,2))

async function layouts(label,selector,count) {
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height})
  await page.evaluate(async()=>{await document.fonts.ready; await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)})
  await page.waitForTimeout(195)
  // Portrait touch is the deliberate pause screen. It must stay mounted
  // across a gate and release the previous dialog when the device turns.
  if (touch && height>width) {
    await by('#rotate[open]').waitFor({timeout:3000})
    const r=await by('#rotate').boundingBox()
    assert.deepEqual([r.x,r.y,r.width,r.height],[0,0,width,height])
    await key('Escape')
    assert.ok(await by('#rotate').isVisible())
    report.layouts.push({label,width,height,paused:true})
    continue
  }
  await by('#rotate').waitFor({state:'hidden'})
  const info=await page.evaluate(({label,selector})=>{
    const items=[...document.querySelectorAll(selector)]
    const bad=items.filter(el=>{
       const r=el.getBoundingClientRect()
       return r.x<-.5||r.y<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.height<1||
         el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2||
         !el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    }).map(el=>el.textContent.trim())
    const containers=label==='list'?'#launch,#choose,#preview-note':'#companion,.companion-body,.gate-grid,.companion-grid'
    const moved=[...document.querySelectorAll(containers)]
      .filter(el=>el.scrollHeight>el.clientHeight+2||el.scrollTop||el.scrollLeft)
    return {bad,count:items.length,moved:moved.map(el=>[el.id||el.className,el.scrollHeight-el.clientHeight,el.scrollTop])}
  },{label,selector})
  const result={label,width,height,...info}
  report.layouts.push(result)
  await shot(label+'-'+width)
  if(info.bad.length||info.count!==count||info.moved.length){
    console.log(result)
    report.errors.push(result)
  }
 }
 await save()
 await page.setViewportSize(touch?{width:844,height:390}:{width:1440,height:810})
 await by('#rotate').waitFor({state:'hidden'})
}

async function gates(){
 await click('#companion-toggle')
 await by('#companion[open]').waitFor()
 // A soft crossing must bind the next clock without retaining the last dialog.
 const localTime=await by('.companion-clock time').textContent()
 await click('.companion-clock')
 await by('#world-clock[open]').waitFor()
 assert.equal(await by('.wc-readings b').first().textContent(),localTime)
 if(touch)await click('#world-clock .wc-close')
 else await key('Backquote')
 await by('#companion[open]').waitFor()
 assert.ok(await by('.companion-clock').evaluate(el=>document.activeElement===el))
 await click('#companion .companion-body [data-action="gates"]')
 await by('.gate-grid').waitFor()
 await page.waitForTimeout(300)
}

async function crossing(id){
 const veil=by('#crossing-veil')
 await veil.waitFor({state:'attached'})
 await page.waitForTimeout(325)
 const result=await veil.evaluate(el=>{
   const bounds=selector=>el.querySelector(selector).getBoundingClientRect()
   const hero=bounds('.destination-crest'),text=bounds('.travel-tip'),marks=bounds('.seals')
   return {id:el.dataset.destination,name:el.querySelector('strong').textContent,
     lit:el.querySelectorAll('.seals .lit').length,count:el.querySelectorAll('.seals span').length,
     within:hero.y>8 && hero.bottom<text.top && text.bottom<marks.top && marks.bottom<innerHeight-8 && marks.left>=0 && marks.right<=innerWidth}
 })
 await shot('crossing-'+id)
 assert.deepEqual(result,{id,name:realms[id][0],lit:1,count:Object.keys(realms).length+1,within:true})
 await ready()
}
async function ready(){
 await by('#launch').waitFor({state:'detached',timeout:100000})
 await by('#crossing-veil').waitFor({state:'detached',timeout:100000})
 await by('body>canvas').waitFor({state:'visible'})
 await page.waitForTimeout(500)
}
async function verify(id,auto=true){
 const info=await by('body>canvas').evaluate(c=>({
   context:performance.timeOrigin,adapter:c.dataset.adapter,backend:c.dataset.backend,
   width:c.width,height:c.height,slot:document.body.dataset.traveler,
 }))
 if(gl)assert.equal(info.backend,'webgl2')
 assert.equal(info.slot,'female')
 const view=page.viewportSize()
 assert.deepEqual([info.width,info.height],[view.width,view.height])
 await click('#preferences-toggle')
 await click('#tab-graphics')
 const state=await by('#preferences').evaluate(el=>{
   const value=key=>el.querySelector('#pref-'+key).value
   return {quality:value('quality'),name:el.querySelector('.realm').textContent,
     aa:value('antialias'),grade:value('grading'),gain:+value('exposure'),bloom:+value('bloom'),
     shadows:value('shadows'),time:value('timeOfDay'),sharpen:+value('sharpen'),
     note:el.querySelector('.auto-look').textContent}
 })
 console.log(id,info.backend,state.quality,state.note)
 report.places.push({id,info,state})
 await save()
 await shot(id+'-graphics')
 assert.equal(state.time,'morning')
 assert.equal(state.name,realms[id][0])
 if(auto){
   const look=graphicsFor({id})
   assert.equal(state.quality,'auto')
   assert.equal(state.aa,'8')
   assert.equal(state.shadows,'ultra')
   assert.ok(state.note.includes(state.name))
   assert.deepEqual([state.grade,state.gain,state.bloom,state.sharpen],[look.grading,look.exposure,look.bloom,look.sharpen])
   assert.equal((await saved()).quality,'auto')
 }else{
   assert.equal(state.quality,'custom')
   assert.equal(state.note,'')
 }
 return info.context
}

try{
 await page.goto(origin+'/?measure=1'+(gl?'&backend=webgl2':''))
 await by('#film-skip').waitFor({timeout:100000})
 if(process.argv.includes('--opening')){
   await page.waitForFunction(()=>document.querySelector('#opening.manual') || document.querySelector('#opening video').currentTime>.03)
   if(await by('#opening.manual').count()) await click('#film-play')
   await page.waitForFunction(()=>document.querySelector('#opening video').currentTime>.6)
   const film=by('#opening video')
   const duration=await film.evaluate(v=>v.duration)
   assert.ok(Number.isFinite(duration)&&duration>1)
   await shot('opening')
   // The player releases its media source on completion. Observe the
   // natural end in the capture phase before that cleanup runs.
   const ended=await Promise.race([
     film.evaluate(video=>new Promise(resolve=>{
          video.addEventListener('ended',()=>resolve(video.currentTime), {once:true,capture:true})
         video.addEventListener('error',()=>resolve(-1), {once:true})
     })),
     by('#realm-list').waitFor({timeout:Math.ceil(duration*1300)+16000}).then(()=>-1),
   ])
   report.opening={duration, ended}
   assert.ok(ended>=duration-.25,'The opening must run to its natural end')
 }else await click('#film-skip')
 await by('#realm-list').waitFor({timeout:90000})
 await page.waitForTimeout(800)
 await shot('start')
 await click('#slots .female')
 await click('#title-settings')
 await click('#tab-display')
 await by('#pref-timeOfDay').selectOption('morning')
 await by('#pref-grading').selectOption('warm dusk')
 await click('#tab-graphics')
 await choose('auto')
 assert.equal((await saved()).grading,'warm dusk')
 await shot('auto')
 await dismiss()
 await click('#realm-list')
 await layouts('list','#preview-note > *, #slots .slot, #customize',22)
 if(!touch){
   await key('ArrowDown')
   assert.ok(await by('#preview-note a').nth(3).evaluate(el=>document.activeElement===el))
   const last=by('#preview-note a').last()
   await last.focus()
   await key('ArrowDown')
   assert.ok(await by('#realms-back').evaluate(el=>document.activeElement===el))
   await key('ArrowUp')
   assert.ok(await last.evaluate(el=>document.activeElement===el))
   await key('ArrowDown')
   await key('ArrowDown')
   assert.ok(await by('#preview-note a[href*="realm=rain"]').evaluate(el=>document.activeElement===el))
   await key('Escape')
 }else await click('#realms-back')
 await click('#realm-list')
 await click('#preview-note a[href*="realm=bleach"]')
 await crossing('bleach')
 const first=await verify('bleach')
 assert.ok(await by('#pref-bleachReflections').isChecked())
 await dismiss()
 await click('#companion-toggle')
 await by('#companion[open]').waitFor()
 await page.waitForTimeout(300)
 await layouts('traveler','.companion-clock,.companion-grid button',10)
 await click('#companion .companion-body [data-action="gates"]')
 await by('.gate-grid').waitFor()
 await layouts('gates','.gate-grid button',Object.keys(realms).length)
 if(!touch){
   await key('ArrowLeft')
   assert.ok(await by('.gate-grid button').last().evaluate(el=>document.activeElement===el))
 }
 for(const id of ['castle','enies','jjk','rain','academy']){
    if(id!=='castle')await gates()
    await click('.gate-grid [data-gate="'+id+'"]')
    await crossing(id)
    assert.equal(await verify(id),first,'gate must not reload the page')
    if(id==='rain'){
      assert.equal(new URL(page.url()).searchParams.get('stop'),'assembly')
      assert.equal(await by('.expedition').textContent(),'← Hidden Leaf')
    }
    if(id==='academy')break
    await dismiss()
 }
 await choose('ultra')
 assert.equal(await by('#pref-grading').inputValue(),'warm dusk')
 await choose('auto')
 await click('#pref-haze')
 assert.equal(await by('#pref-quality').inputValue(),'custom')
 await dismiss()
 await gates()
 await click('.gate-grid [data-gate="alchemy"]')
 await crossing('alchemy')
 assert.equal(await verify('alchemy',false),first)
 assert.equal(await by('#pref-haze').isChecked(),false)
 await choose('auto')
 await dismiss()
 await page.reload({waitUntil:'domcontentloaded'})
 await ready()
 await verify('alchemy')
 await click('#preferences .reset')
 assert.equal(await by('#pref-quality').inputValue(),'high')
 await dismiss()
 assert.deepEqual(report.errors,[])
} catch(e){
 await shot('failure').catch(()=>{})
 report.errors.push(e.stack)
 throw e
} finally{
 await save()
 await browser.close()
}
