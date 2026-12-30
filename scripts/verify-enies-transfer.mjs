/* global process, document, console */
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'

const flood=!!process.env.FLOOD
const dir = 'references/sea/enies-'+(flood?'flood':'transfer')
await mkdir(dir, {recursive:true})
const browser = await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try {
  const p = await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', e=>errors.push(e.message))
  await p.goto((process.env.SEA || 'http://localhost:5220/')+'?realm=water-seven&stop=enies-lobby&time=night')
  await p.locator('#launch').waitFor({state:'detached'})
  const go = async name => {
    await p.click('#route')
    await p.getByRole('button',{name,exact:true}).click()
    await p.waitForTimeout(500)
  }
  async function shot(name) {
    const data = await p.locator('body>canvas').evaluate(c=>[c.dataset.position,c.dataset.surface,c.dataset.height,c.dataset.swimming,c.dataset.flood,c.dataset.seaGate])
    console.log(name,data)
    await p.screenshot({path:dir+'/'+name+'.jpg',quality:91})
    return data
  }
  async function travel(key,axis,sign,end) {
    await p.keyboard.down(key)
    try {
      await p.waitForFunction(([i,s,v])=>s*Number(document.querySelector('body>canvas').dataset.position.split(',')[i])>=s*v,[axis,sign,end],{timeout:30000})
    } finally {
      await p.keyboard.up(key)
      await p.waitForTimeout(240)
    }
  }
  await go('Justice Stairs')
  await travel('a',0,-1,751.12)
  await shot('west-entry')
  if(flood) {
    for(const name of ['shallow','partial','flooded']){
      await p.keyboard.press('f')
      await p.waitForFunction(v=>document.querySelector('body>canvas').dataset.flood===v,name)
    }
    await p.waitForTimeout(6700)
  }
  await travel('w',1,-1,-254.8)
  const bottom=await shot('basement')
  if(flood) assert.equal(bottom[3],'true')
  else assert.equal(bottom[1],'B1')
  await travel('d',0,1,756.22)
  await shot('vault')
  await travel('w',1,-1,-276)
  assert.equal((await shot('bridge'))[1],'street')
  if(flood){
    await travel('w',1,-1,-286.3)
    await travel('d',0,1,763.95)
    for(const end of ['1.00','0.00']){
      await p.keyboard.press('f')
      await p.waitForFunction(v=>document.querySelector('body>canvas').dataset.hesitation===v,end,{timeout:20000})
      await shot('span-'+end)
    }
    await travel('a',0,-1,756.55)
    await travel('w',1,-1,-303)
  }
  await travel('s',1,1,-255.1)
  await travel('a',0,-1,751.12)
  await travel('s',1,1,-240.35)
  await travel('d',0,1,760)
  assert.equal((await shot('return'))[3],'false')
  if(flood) {
    await go('Keep Shore')
    await shot('closed')
    await p.keyboard.press('f')
    await p.waitForFunction(()=>document.querySelector('body>canvas').dataset.seaGate==='25.00')
    await shot('open')
    await p.keyboard.press('f')
    await p.waitForFunction(()=>document.querySelector('body>canvas').dataset.seaGate==='0.00')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
