import assert from 'node:assert/strict'
import test from 'node:test'
import { Group } from 'three'
import { security } from '../src/world/one-piece/maps/enies/security.js'
import { gateMotion } from '../src/world/one-piece/maps/enies/gate-motion.js'
import { bridgeMotion } from '../src/world/one-piece/maps/enies/crossing.js'
import { tides } from '../src/world/one-piece/maps/enies/tides.js'
import { wardens } from '../src/world/one-piece/character/wardens.js'

test('lockdown expires without overwriting manual locks, evacuation opens the escape path',()=>{
  const entry=gateMotion(), bridge=bridgeMotion(), sea=tides(), watch=security(entry,bridge,sea)
  entry.doors[0].locked=true
  for(const state of ['suspicious','alert','lockdown']){
    watch.strike()
    assert.equal(watch.state.level,state)
  }
  const p={x:760,z:-31}
  entry.tick(3,p)
  assert.ok(entry.blocks(760,-36))
  sea.toggle('gates')
  assert.ok(!sea.state.open)
  for(let i=0;i<3;i++) watch.tick(20)
  entry.tick(3,p)
  assert.ok(!entry.blocks(760,-36))
  assert.ok(entry.doors[0].locked)
  watch.set('siege')
  assert.ok(bridge.state.locked)
  watch.set('evacuation')
  assert.ok(!bridge.state.locked && sea.state.open)
})
test('both giant patrols keep a clear centre lane, track visitors and leave in aftermath',()=>{
  const town=new Group(), update=wardens(town)
  for(const side of [-1,1]) {
    const p={x:760+side*4,z:-25.5}
    const g=update(1,p,{},0.1,'normal',true)
    assert.ok(g.head.rotation.x>0 && g.height>4)
    assert.ok(!update.free(g.x,g.z,p) && update.free(760,g.z,p))
    assert.ok(!update(2,p,{},0.1,'abandoned',true))
    assert.ok(update.free(g.x,g.z,p))
  }
})
