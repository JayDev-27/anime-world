import test from 'node:test'
import assert from 'node:assert/strict'
import {campaign} from '../src/world/one-piece/maps/enies/campaign.js'
import {gateMotion} from '../src/world/one-piece/maps/enies/gate-motion.js'
import {bridgeMotion} from '../src/world/one-piece/maps/enies/crossing.js'
import {tides} from '../src/world/one-piece/maps/enies/tides.js'
import {security} from '../src/world/one-piece/maps/enies/security.js'
import {levels} from '../src/world/one-piece/maps/enies/levels.js'
import {breakables} from '../src/world/one-piece/maps/enies/damage.js'

function world(store){
  const entry=gateMotion(), bridge=bridgeMotion(), escape=tides(), damage=breakables(null,levels())
  const court={entry,bridge,escape,damage,security:security(entry,bridge,escape)}
  return {...court,event:campaign(court,store)}
}
const p={x:760,z:-50}
test('ordinary travel stays peaceful, explicit siege saves once and resets all collision',()=>{
  const records=new Map()
  const store={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)}
  let w=world(store)
  w.event.tick(999,true,p)
  assert.equal(w.event.state.phase,0)
  assert.ok(w.event.trigger())
  assert.ok(!w.event.trigger())
  w.event.tick(99,false,p)
  assert.equal(w.event.state.phase,1)
  for(const t of [7,12,10]) w.event.tick(t,true,p)
  assert.equal(w.event.state.phase,3)
  assert.ok(w.damage.pieces.some(part=>part.shape.disabled))
  w=world(store)
  assert.equal(w.event.state.phase,3)
  assert.ok(w.damage.pieces.some(part=>part.shape.disabled))
  w.event.tick(6,true,p)
  assert.equal(w.security.state.level,'evacuation')
  w.event.tick(16,true,p)
  assert.equal(w.security.state.level,'abandoned')
  records.set('aw:enies:world','{')
  w=world(store)
  assert.equal(w.event.state.phase,4)
  w.event.reset()
  assert.ok(w.damage.pieces.every(part=>!part.shape.disabled))
  assert.equal(world(store).event.state.phase,0)
})
test('future versions and denied storage cannot start a siege',()=>{
  const w=world({getItem:()=>'{"version":99,"phase":2}',setItem(){throw Error('quota')}})
  assert.equal(w.event.state.phase,0)
  assert.ok(w.event.trigger())
  w.event.reset()
  assert.equal(w.security.state.level,'normal')
})
