import test from 'node:test'
import assert from 'node:assert/strict'
import { levels, walker, trimBoom } from '../src/world/one-piece/maps/enies/levels.js'
import { watchWalks } from '../src/world/one-piece/maps/enies/watch.js'
import { streetHeight, walkable } from '../src/world/one-piece/maps/route.js'

for(const side of [-1,1]) test('watch stair, guard rail, ceiling and underpass '+side,()=>{
  const grid=levels()
  watchWalks(grid)
  const w=walker(grid,streetHeight,walkable)
  const p={x:760+side*18,z:-13}
  const step=(x,z)=>w.stepFrame(p,x,z,1/60,0,0)
  const top=step(0,17)
  assert.ok(Math.abs(top.ground-7.94)<0.01)
  const x=p.x
  step(10,0)
  assert.ok(p.x-x<6)
  step(x-p.x,0)
  assert.equal(step(0,-17).id,'street')
  step(3*side,0)
  step(0,17)
  assert.equal(step(-3*side,0).ground,2.54)
  assert.ok(Math.abs(p.x-x)<0.01 && Math.abs(p.z-4)<0.01)
  const camera={position:{x,y:10,z:4,set(a,b,c){this.x=a;this.y=b;this.z=c}},rotation:{}}
  trimBoom(grid,camera,{...p,y:2.54})
  assert.ok(camera.position.y<7.31 && camera.position.y>6.9)
  step(0,-12)
  assert.ok(p.z>-6 && p.z<0)
  const jump=w.stepFrame(p,0,0,0.18,0,6.8)
  assert.ok(jump.y+1.86<=jump.ceiling && jump.speed<=0)
})

test('a swept fall cannot pass through the deck and steep slopes reject the walker',()=>{
  const grid=levels()
  grid.add('deck',0,0,6,6,7,0.5)
  grid.add('steep',6,0,2,2,2.54,0.5,3)
  const w=walker(grid,()=>2.54,()=>true)
  const p={x:760,z:0}
  const landing=w.stepFrame(p,0,0,0.5,9,-20)
  assert.equal(landing.y,7)
  assert.equal(landing.id,'deck')
  const fall=w.stepFrame(p,4,0,0.1,0,0)
  assert.ok(fall.y>2.54 && fall.y<7)
  w.stepFrame(p,0,0,1,fall.y-2.54,fall.speed)
  w.stepFrame(p,10,0,0.1,0,0)
  assert.ok(p.x<765)
})
