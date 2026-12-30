import assert from 'node:assert/strict'
import test from 'node:test'
import {levels,walker} from '../src/world/one-piece/maps/enies/levels.js'
import {townRoofs,climbRoute} from '../src/world/one-piece/maps/enies/roofs.js'
import {gateMotion} from '../src/world/one-piece/maps/enies/gate-motion.js'
import {streetHeight,walkable,points} from '../src/world/one-piece/maps/route.js'
for (const i of [0,1]) test('gate '+i+' stops at its current leaf and cannot close over a traveler',()=>{
  const {doors,blocks,tick}=gateMotion()
  const d=doors[i], z=d.plane
  assert.ok(blocks(760,z))
  tick(0.5,{x:760,z:z+7})
  assert.equal(d.phase,'opening')
  assert.ok(!blocks(760,z) && blocks(764,z))
  tick(1,{x:760,z:z+6})
  assert.equal(d.phase,'open')
  d.locked=true
  tick(2,{x:764,z})
  assert.ok(!blocks(764,z))
  tick(0.5,{x:760,z:z-6})
  assert.equal(d.phase,'closing')
  tick(2,{x:760,z:z-6})
  assert.equal(d.phase,'locked')
  d.damaged=true
  tick(2,{x:760,z:z-6})
  assert.equal(d.phase,'damaged')
})
test('climb a service ladder and cross two roof flights in each direction',()=>{
  const grid=levels()
  townRoofs(grid)
  const w=walker(grid,streetHeight,walkable)
  const p={...points.find(a=>a.name==='Dispatch Ladder')}
  assert.ok(walkable(p.x,p.z))
  const up=climbRoute(p,2.54)
  assert.ok(up && !up.down)
  const q=up.at(up.duration)
  Object.assign(p,q)
  w.place(p,q.y)
  const step=(x,z)=>w.stepFrame(p,x,z,1/60,0,0)
  step(801.2-p.x,0)
  assert.equal(step(0,-44).id,'roof-19')
  assert.ok(Math.abs(p.z+100)<0.01)
  assert.equal(step(0,44).id,'roof-13')
  step(q.x-p.x,0)
  const down=climbRoute(p,w.state.ground)
  assert.ok(down.down)
  assert.equal(down.at(down.duration).y,2.54)
  const ridge=grid.landing(18,-58,40,2.54)
  assert.ok(ridge>grid.landing(22,-58,40,2.54)+1.5)
})
