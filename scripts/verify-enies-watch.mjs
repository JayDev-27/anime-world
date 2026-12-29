/* global process, document, console */
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'

const dir='references/sea/enies-watch'
await mkdir(dir, {recursive:true})
const browser = await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try {
  const p = await browser.newPage({viewport:{width:1280,height:720}})
  p.setDefaultTimeout(120000)
  const errors = []
  p.on('pageerror', e=>errors.push(e.message))
  await p.goto((process.env.SEA || 'http://localhost:5220/')+'?realm=water-seven&stop=enies-lobby&time=night&eniesDev=1')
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
  await travel('w',1,-1,-257.85)
  await travel('d',0,1,763.76)
  await p.keyboard.press('f')
  await p.waitForFunction(()=>Number(document.querySelector('body>canvas').dataset.escort)>7,null,{timeout:12000})
  await shot('escort')
  await go('Island Watch')
  await shot('watch')
  await travel('w',1,-1,-25)
  await travel('a',0,-1,756.6)
  await shot('approach')
  await p.locator('#hail').filter({hasText:/Brass/i}).waitFor({state:'visible',timeout:12000})
  await p.keyboard.press('t')
  await p.locator('.exchange').waitFor({state:'visible',timeout:15000})
  await p.waitForTimeout(900)
  await shot('brass')
  assert.match(await p.locator('.exchange').innerText(),/brass/i)
  await p.keyboard.press('Escape')
  if(process.env.EVENT){
    await go('Judicial Avenue')
    const phase=name=>p.waitForFunction(v=>document.querySelector('body>canvas').dataset.busterCall===v,name)
    await phase('normal')
    await p.keyboard.press('b')
    for(const name of ['warning','siege','damage','evacuation','aftermath']){
      await phase(name)
      await p.waitForTimeout(name==='damage'?8000:500)
      await shot(name)
      if(name==='siege'){
        await go('Cliff Garden')
        await shot('fleet')
        await go('Judicial Avenue')
      }
    }
    await p.reload()
    await p.locator('#launch').waitFor({state:'detached'})
    await phase('aftermath')
    await p.keyboard.press('r')
    await phase('normal')
    await p.waitForTimeout(600)
    await shot('reset')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
