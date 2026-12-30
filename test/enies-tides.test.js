import assert from 'node:assert/strict'
import test from 'node:test'
import {tides,depths} from '../src/world/one-piece/maps/enies/tides.js'
import {footing,cellar} from '../src/world/one-piece/maps/enies/basement.js'
import {levels} from '../src/world/one-piece/maps/enies/levels.js'
import {aground,berths,steer} from '../src/world/one-piece/maps/merry-plan.js'
import {walkable} from '../src/world/one-piece/maps/route.js'
import {stroke,dive,swimmable} from '../src/world/one-piece/maps/swim.js'
const shore={x:760,z:-380}
test('the same strokes cross B1 and climb the submerged flight at both swimming depths',()=>{
  const index=levels()
  footing(null,index)
  const channel=tides(index)
  for(const level of [1,2,3,0]) {
    channel.toggle('sluice')
    channel.tick(10,shore)
    assert.equal(channel.state.depth,depths[level])
    if(level<2) continue
    const p={x:751,z:-255,yaw:0}
    const swimmer=dive(p,null,p)
    swimmer.allowed=(x,z)=>channel.wet(x,z)!==null
    stroke(p,swimmer,5.34,0,1,[])
    assert.equal(channel.wet(p.x,p.z),cellar)
    stroke(p,swimmer,0,-16,1,[])
    assert.ok(channel.water()-channel.wet(p.x,p.z)<0.94)
    assert.ok(p.z< -262)
  }
})
test('water, hull, current and gate interlocks share the opening',()=>{
  const channel=tides()
  assert.ok(swimmable(760,-460))
  assert.ok(!channel.sea(760,-460))
  const hull={x:760,z:-440,yaw:0,speed:13,rudder:0}
  for(let i=0;i<150;i++) steer(hull,{throttle:1,turn:0},1/30,channel)
  assert.ok(hull.z> -460)
  channel.toggle('gates')
  channel.tick(10,shore,hull)
  assert.ok(channel.sea(760,-460))
  assert.ok(channel.flow(shore,1).z===0 && channel.flow(hull,1).z<0)
  channel.toggle('gates')
  channel.tick(10,shore,{x:760,z:-460})
  assert.equal(channel.state.gap,25)
  for(let i=0;i<150;i++) steer(hull,{throttle:1,turn:0},1/30,channel)
  assert.ok(hull.z< -480)
  channel.tick(10,shore,hull)
  assert.equal(channel.state.gap,0)
})
test('transfer pier has a dry landing and a clear berth, span stops for occupied deck',()=>{
  const b=berths.at(-1)
  assert.equal(aground(b),0)
  for(let z=-375;z>=-400;z--) assert.ok(walkable(b.shore.x,z))
  const channel=tides()
  channel.toggle('span')
  channel.tick(5,{x:760,z:-295})
  assert.equal(channel.state.span,0)
  channel.tick(5,shore)
  assert.ok(!channel.pass(760,-295))
  channel.toggle('span')
  channel.tick(5,shore)
  assert.ok(channel.pass(760,-295))
})

import { Group } from 'three'
import { voyager } from '../src/world/one-piece/maps/voyage.js'
test('a traveler can moor, disembark and reboard at the transfer pier',()=>{
  const ship=new Group(), clock={value:0}
  const v=voyager(new Group(),{ship,animate(){},sails(){},moored(){}},clock,tides())
  const b=berths[0],dest=berths.at(-1)
  function walk(n,x=0,y=0) {
    for(let i=0;i<n;i++){
      clock.value+=1/60
      v.step(1/60,{x,y},v.position.yaw)
    }
  }
  v.board(b.shore)
  walk(150)
  walk(59,0,-1)
  walk(37,-1)
  assert.equal(v.prompt,'Set sail')
  v.act()
  walk(170)
  assert.ok(v.helming)
  // Isolate the new approach from long-distance steering.
  Object.assign(v.position,{x:dest.x+10,z:dest.z,yaw:dest.yaw})
  assert.equal(v.prompt,'Moor at Transfer Pier')
  v.act()
  walk(225)
  const shore=v.act()
  assert.ok(walkable(shore.x,shore.z))
  assert.ok(v.near(shore,false))
  v.board(shore)
  walk(150)
  assert.equal(v.prompt,'Go ashore')
  assert.ok(Math.abs(v.traveler.y-2.8)<0.6)
})

import { escort, march, end } from '../src/world/one-piece/character/transfer.js'
test('the escort waits on the bank, protects its crossing and reaches the ship on pavement',()=>{
  const party=escort(), t=tides()
  t.toggle('transfer')
  t.toggle('span')
  t.tick(5,shore)
  function move(n){
    for(let i=0;i<n;i++){
      march(party,t,1/30,null,null,t.pass)
      for(const g of party) assert.ok(walkable(760+g.x,g.z),g.x+' '+g.z)
    }
  }
  move(300)
  assert.ok(t.state.transfer>30 && t.state.transfer<32)
  t.toggle("span")
  t.tick(5,shore)
  move(50)
  t.toggle('span')
  assert.ok(!t.state.split)
  move(900)
  assert.equal(t.state.transfer,end)
  assert.ok(party.every(g=>g.x===14 && g.z< -394))
})
