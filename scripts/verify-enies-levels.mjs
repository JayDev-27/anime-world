/* global process, document, console */
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'

const dir = 'references/sea/enies-levels'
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
    const data = await p.locator('body>canvas').evaluate(c=>[c.dataset.position,c.dataset.surface,c.dataset.height])
    console.log(name,data)
    await p.screenshot({path:dir+'/'+name+'.jpg',quality:91})
    return data
  }
  async function travel(key,axis,sign,end) {
    await p.keyboard.down(key)
    try {
      await p.waitForFunction(([i,s,v])=>s*Number(document.querySelector('body>canvas').dataset.position.split(',')[i])>=s*v,[axis,sign,end],{timeout:16000})
    } finally {
      await p.keyboard.up(key)
      await p.waitForTimeout(240)
    }
  }
  await go('East Watch Stairs')
  await shot('start')
  await travel('w',1,1,-4)
  assert.equal((await shot('ascent'))[1],'east-watch-stairs')
  await travel('w',1,1,4)
  const top=await shot('landing')
  assert.equal(top[1],'east-watch')
  assert.ok(Math.abs(Number(top[2])-9.63)<0.02)
  await travel('s',1,-1,-12)
  assert.equal((await shot('return'))[1],'street')
  await travel('a',0,1,781)
  await travel('w',1,1,4)
  await travel('d',0,-1,778)
  const under=await shot('under')
  assert.equal(under[1],'street')
  assert.ok(Math.abs(Number(under[2])-4.23)<0.02)
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
