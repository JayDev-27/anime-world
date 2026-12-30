/* global process, document, console */
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { mkdir } from 'node:fs/promises'

const dir = 'references/sea/enies-roofs'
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
  await go('Dispatch Ladder')
  const climb = async () => {
    await p.keyboard.press('f')
    await p.waitForSelector('body>canvas[data-view=climbing]')
    await p.waitForSelector('body>canvas[data-view=street]')
  }
  await shot('ladder')
  await climb()
  assert.equal((await shot('roof'))[1],'roof-13')
  await travel('w',0,-1,801.4)
  await travel('d',1,-1,-78)
  assert.equal((await shot('middle'))[1],'roof-16')
  await travel('d',1,-1,-100)
  assert.equal((await shot('high'))[1],'roof-19')
  await travel('s',0,1,804.9)
  await climb()
  assert.equal((await shot('street'))[1],'street')
  await go('Main Gate')
  await travel('w',1,-1,24)
  await p.waitForTimeout(1500)
  const gates = async () => (await p.locator('body>canvas').getAttribute('data-judicial-gates')).split(',')
  assert.equal((await gates())[0],'open')
  await shot('main-open')
  await travel('w',1,-1,-31)
  await p.waitForTimeout(1500)
  assert.equal((await gates())[1],'open')
  await shot('island-open')
  await travel('w',1,-1,-46)
  await go('Courthouse')
  await shot('courthouse')
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
