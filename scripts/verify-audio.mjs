/* global window, AudioBufferSourceNode, AudioNode, GainNode, localStorage, performance */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { env } from 'node:process'
import console from 'node:console'
import { preview } from 'vite'
import { chromium } from './chrome.mjs'

const server = env.ORIGIN ? null : await preview({preview:{host:'127.0.0.1',port:0}})
const origin = env.ORIGIN ?? server.resolvedUrls.local[0]
const out = env.SHOTS || 'references/audio-tour'
await mkdir(out, {recursive:true})
const browser = await chromium.launch({channel:'chrome',executablePath:env.TEST_BROWSER,args:['--enable-gpu']})
const p = await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
const errors = [], urls = []
p.on('pageerror',e=>errors.push(e.message))
p.on('response',e=>{
  if(e.url().includes('.mp3')) urls.push(e.url().split('/').at(-1))
})
p.setDefaultTimeout(75000)
await p.addInitScript(()=>{
  const connections = new WeakMap()
  const wire = AudioNode.prototype.connect
  AudioNode.prototype.connect = function(next,...args) {
    if (!connections.has(this)) connections.set(this,next)
    return wire.call(this,next,...args)
  }
  const play = AudioBufferSourceNode.prototype.start
  const scores=[],contact=[],buffers=new WeakMap()
  let token=0
  AudioBufferSourceNode.prototype.start = function(...args) {
    const duration = this.buffer?.duration ?? 0
    const gain = connections.get(this)
    if (this.loop && duration>40) {
      const bus = connections.get(gain)
      const index = scores.length
      scores.push({gain:bus, duration, end:false})
      this.addEventListener('ended',()=> {scores[index].end=true},{once:true})
    }
    if (!this.loop && Math.abs(duration-.32)<.001) {
      if(!buffers.has(this.buffer)) buffers.set(this.buffer, ++token)
      contact.push({ at:this.context.currentTime, variant:buffers.get(this.buffer),
        gain:gain instanceof GainNode ? gain.gain.value : -1 })
    }
    return play.apply(this,args)
  }
  window.audioTest=()=>({
    id:performance.timeOrigin,
    scores:scores.map(s=>({ duration:s.duration, gain:s.gain.gain.value, end:s.end})),
    contact,
    preferences: JSON.parse(localStorage.getItem('aw:preferences:2')||'{}').values,
  })
})
const read=()=>p.evaluate(()=>window.audioTest())
const wait=t=>p.waitForTimeout(t)
const press=k=>p.keyboard.press(k)
const screenshot=name=>p.screenshot({path:out+'/'+name+'.jpg',quality:91})
const ready=async()=>{
  await p.locator('#launch').waitFor({state:'detached'})
  await p.locator('#crossing-veil').waitFor({state:'detached'})
  await p.locator('body>canvas').waitFor()
  await wait(570)
}
async function cross(id) {
  await p.click('#companion-toggle')
  await p.click('#companion .companion-body [data-action="gates"]')
  await p.click('.gate-grid [data-gate="'+id+'"]')
  await p.locator('#crossing-veil').waitFor({state:'attached'})
  await ready()
  console.log('Gate',id,urls)
}
async function menu(open=true) {
  await press('Escape')
  await p.locator('#preferences').waitFor({state:open?'visible':'hidden'})
  if(open) await p.click('#tab-audio')
  await wait(240)
}
async function walk(key,ms=1690) {
  const start=(await read()).contact.length
  await p.keyboard.down(key)
  await wait(ms)
  await p.keyboard.up(key)
  await wait(440)
  return (await read()).contact.slice(start)
}
const score=async n=>{
  await p.waitForFunction(n=>window.audioTest().scores.length===n,n)
  await wait(1110)
  const state=await read()
  assert.equal(state.scores.filter(record=>!record.end).length,1)
  return state.scores.at(-1)
}
const range = async (id, value) => {
  const control = p.locator('#pref-'+id)
  await control.focus()
  await press('Home')
  for(let i=0;i<value;i+=5) await press('ArrowRight')
  assert.equal(await control.inputValue(),String(value))
  await wait(190)
}
try {
  await p.goto(origin+'/?play=1&view=market&traveler=male')
  await ready()
  await press('Alt+3')
  const first=await score(1)
  const {id}=await read()
  assert.ok(first.gain>0)
  const steps=await walk('w')
  console.log('Leaf footsteps',steps.length,'buffers',new Set(steps.map(v=>v.variant)).size)
  assert.ok(steps.length>=3 && steps.every(s=>s.gain>0))
  for(let i=1;i<steps.length;i++) {
    assert.notEqual(steps[i].variant,steps[i-1].variant)
    assert.ok(steps[i].at-steps[i-1].at>.087)
  }
  await menu()
  await range('musicVolume',55)
  await range('footstepVolume',0)
  await screenshot('audio-settings')
  const updated=await read()
  assert.ok(Math.abs(updated.scores[0].gain-updated.preferences.volume*.0055)<.001)
  await menu(false)
  assert.equal((await walk('s')).length,0)
  await menu()
  await range('footstepVolume',85)
  await p.click('#pref-muteEffects')
  await menu(false)
  assert.equal((await walk('w')).length,0)
  assert.ok((await read()).scores[0].gain>0)
  await menu()
  await p.click('#pref-muteEffects')
  await p.click('#pref-muteMusic')
  await menu(false)
  assert.equal((await read()).scores[0].gain,0)
  assert.ok((await walk('s')).length>2)
  await cross('rain')
  const silent=await read()
  assert.equal(silent.id,id)
  assert.equal(silent.scores.length,1)
  assert.equal(silent.scores[0].end,true)
  await menu()
  assert.ok(await p.isChecked('#pref-muteMusic'))
  await p.click('#pref-muteMusic')
  await menu(false)
  assert.ok((await score(2)).gain>0)
  await cross('leaf')
  await score(3)
  assert.equal((await read()).id,id)
  await p.reload()
  await ready()
  await menu()
  assert.equal(await p.inputValue('#pref-musicVolume'),'55')
  assert.equal(await p.inputValue('#pref-footstepVolume'),'85')
  assert.ok(!await p.isChecked('#pref-muteMusic'))
  await score(1)
  await range('volume',0)
  await menu(false)
  assert.equal((await read()).scores[0].gain,0)
  assert.equal((await walk('w',800)).length,0)
  assert.deepEqual(errors,[])
  console.log('Verified motion, three volume levels, both mute controls, gate release, crossfade and reload')
} catch(error) {
  await screenshot('error')
  console.error(urls,errors,await read())
  throw error
} finally {
  await writeFile(out+'/report.json',JSON.stringify({urls,errors,latest:await read()},null,2))
  await browser.close()
  await server?.close()
}
