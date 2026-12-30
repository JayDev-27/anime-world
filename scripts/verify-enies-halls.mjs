/* global process, document, console */
import assert from 'node:assert/strict'
import { chromium } from './chrome.mjs'
import { buildings } from '../src/world/one-piece/maps/enies/halls.js'
import { mkdir } from 'node:fs/promises'
const dir='references/sea/enies-halls'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try {
  const p=await browser.newPage({viewport:{width:1100,height:650}})
  p.setDefaultTimeout(140000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto((process.env.SEA||'http://localhost:5220/')+'?realm=water-seven&stop=enies-lobby')
  await p.locator('#launch').waitFor({state:'detached'})
  const read=()=>p.locator('body>canvas').evaluate(c=>[...c.dataset.position.split(',').map(Number),Number(c.dataset.height),c.dataset.surface])
  async function go(axis,value) {
    const start=(await read())[axis]
    const sign=Math.sign(value-start)
    if(Math.abs(value-start)<0.23) return
    const key=axis?(sign<0?'w':'s'):(sign<0?'a':'d')
    if(axis && sign<0) await p.keyboard.down('Shift')
    await p.keyboard.down(key)
    try {
      await p.waitForFunction(([i,s,n])=>s*(Number(document.querySelector('body>canvas').dataset.position.split(',')[i])-n)>-0.12,[axis,sign,value],{timeout:35000})
    } finally {
      await p.keyboard.up(key)
      await p.keyboard.up('Shift')
    }
  }
  for(const b of buildings.filter(b=>!process.env.HALL || b.id===process.env.HALL)) {
    const name=b.id==='tribunal'?'High Court Stairs':'Justice Stairs'
    await p.click('#route')
    await p.getByRole('button',{name,exact:true}).click()
    await p.waitForTimeout(450)
    try {
      for(const reverse of [false,true]) {
        for(let i=1;i<b.levels.length;i++) {
          const j=reverse?b.levels.length-1-i:i
          await go(0,reverse?770.95:768.15)
          await go(1,b.z-6.65)
          await go(0,reverse?768.15:770.95)
          await go(1,b.z+6.65)
          await go(0,j===0?760:764)
          const info=await read()
          console.log(name,j,info)
          assert.ok(Math.abs(info[2]-1.69-b.levels[j])<0.08)
          if(!reverse) await p.screenshot({path:dir+'/'+b.id+'-'+j+'.jpg',quality:87})
        }
      }
    } catch(e) {
      console.log('stopped',await read())
      await p.screenshot({path:dir+'/stopped.jpg'})
      throw e
    }
  }
  assert.deepEqual(errors,[])
}finally{ await browser.close() }
