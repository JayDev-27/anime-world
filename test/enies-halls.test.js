import assert from 'node:assert/strict'
import test from 'node:test'
import {buildings,circulation} from '../src/world/one-piece/maps/enies/halls.js'
import {walker,levels} from '../src/world/one-piece/maps/enies/levels.js'
import {streetHeight,walkable} from '../src/world/one-piece/maps/route.js'
for(const b of buildings) test(b.id+' all landings in both directions',()=>{
  const index=levels()
  if(b.id==="justice") footing(null,index)
  circulation(index,null,b)
  const p={x:760,z:b.z+6.9}, w=walker(index,streetHeight,walkable)
  function go(x,z,y){
    const a=w.stepFrame(p,760+x-p.x,b.z+z-p.z,1/60,0,0)
    assert.ok(Math.abs(p.x-760-x)<0.01 && Math.abs(p.z-b.z-z)<0.01 && Math.abs(a.ground-y)<0.035,JSON.stringify({x,z,y,a}))
  }
  for(let i=1;i<b.levels.length;i++){
    const last=b.levels[i-1],y=b.levels[i],mid=(last+y)/2
    go(8.15,6.9,last)
    go(8.15,-6.9,mid)
    go(10.95,-6.9,mid)
    go(10.95,6.9,y)
    go(4,6.9,y)
  }
  for(let i=b.levels.length-1;i>0;i--){
    const last=b.levels[i-1],y=b.levels[i],mid=(last+y)/2
    go(10.95,6.9,y)
    go(10.95,-6.9,mid)
    go(8.15,-6.9,mid)
    go(8.15,6.9,last)
  }
  go(0,6.9,2.54)
})

import {footing,cellar} from '../src/world/one-piece/maps/enies/basement.js'
test('the B1 transfer route passes beneath the tower and emerges on the bridge',()=>{
  const index=levels()
  footing(null,index)
  circulation(index,null,buildings[1])
  const p={x:760,z:-240.1}, w=walker(index,streetHeight,walkable)
  const route=[[-9,-240.1,2.54],[-9,-255,cellar],[-3.66,-255,cellar],[-3.66,-260,cellar],[-3.66,-277,2.54]]
  for(const [x,z,y] of [...route,...route.toReversed(),[0,-240.1,2.54]]) {
    const a=w.stepFrame(p,760+x-p.x,z-p.z,1/60,0,0)
    assert.ok(Math.abs(p.x-760-x)<0.01 && Math.abs(p.z-z)<0.01 && Math.abs(a.ground-y)<0.04,JSON.stringify({x,z,y,a}))
  }
})

import { interior } from '../src/world/one-piece/maps/enies/halls.js'
test('tower fixtures leave a clear stair door and an opening between paired arenas',()=>{
  const index=levels(), b=buildings[1]
  circulation(index,null,b)
  const stub=new Proxy({}, {get:()=>()=>{}})
  for(let i=1;i<b.levels.length-1;i++) {
    interior(stub,index,b,i)
    const clear=(x,v)=>index.sample({},x,b.z+v,b.levels[i],2.54)
    for(let x=4;x<11;x+=0.1) assert.ok(clear(x,6.9),b.names[i]+' '+x)
    if(i===4||i===5) {
      const divider=i===4?-2.4:-3
      assert.ok(clear(divider,0))
      assert.ok(!clear(divider,5))
    }
  }
})

test('roof finials do not seal the landing when a sprint ends against the parapet',()=>{
  for(const b of buildings) {
    const index=levels()
    circulation(index,null,b)
    for(let x=4;x<11;x+=0.08) assert.ok(index.sample({},x,b.z+8.14,b.levels.at(-1),2.54))
  }
})

import { breakables } from '../src/world/one-piece/maps/enies/damage.js'
test('an impact only breaks masonry on its own storey and clears the same collision',()=>{
  const index=levels()
  const d=breakables(null,index)
  const point={x:752,z:-252}
  const clear=()=>index.sample({},-8,-252,50,50)
  d.hit(point,3,41)
  assert.equal(clear(),false)
  d.hit(point,3,50)
  assert.equal(clear(),false)
  for(let i=0;i<3;i++) d.hit(point,3,50)
  assert.equal(clear(),true)
  d.set(d.pieces.find(p=>p.id==='masonry'),0)
  assert.equal(clear(),false)
})
